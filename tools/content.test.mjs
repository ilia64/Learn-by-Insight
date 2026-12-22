import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { readRoutes, checkAnchors } from './content.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'course-contract-'));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  function put(path, data) {
    const dest = join(root, path);
    mkdirSync(dirname(dest), {recursive:true});
    writeFileSync(dest, JSON.stringify(data));
  }
  put('context/portal/locales.json', [
    {tag:'en', path:'/en/', dir:'ltr'}, {tag:'zh-Hans', path:'/zh-hans/', dir:'ltr'}
  ]);
  function add(id, changes = {}, courseChanges = {}) {
    put('content/' + id + '/course.json', {
      schemaVersion:1, id, chapters:[{id:'start', lessons:['intro']}], ...courseChanges
    });
    put('content/' + id + '/intro/lesson.json', {
      schemaVersion:1, revision:1, id:'intro', status:'draft', sourceLocale:'en',
      blocks:['example','practice'], ...changes
    });
  }
  add('first');
  return {root,add};
}

test('Two packages can share lesson IDs and use distinct locale paths', t => {
  const {root,add} = fixture(t);
  add('second', {sourceLocale:'zh-Hans'});
  const routes = readRoutes(root);
  assert(routes.has('/en/courses/first/start/intro/'));
  assert(routes.has('/zh-hans/courses/second/start/intro/'));
  assert.equal(routes.size,2);
});

test('Optional HTML requires precisely one anchor for every declared block', t => {
  const routes = readRoutes(fixture(t).root);
  const path = '/en/courses/first/start/intro/';
  const html = '<p id="example"></p><p id="practice"></p>';
  checkAnchors(routes,path,html);
  assert.throws(() => checkAnchors(routes,path,html+html), /repeated anchor/);
  assert.throws(() => checkAnchors(routes,path,''), /Missing/);
});

for (const [label,lesson,course,reason] of [
  ['lesson slug',{}, {chapters:[{id:'start',lessons:['first_look']}]}, /second/],
  ['numbered lesson',{}, {chapters:[{id:'start',lessons:['01-intro']}]}, /second/],
  ['locale',{sourceLocale:'missing'}, {}, /Unknown locale/],
  ['revision',{revision:0}, {}, /Invalid revision/],
  ['duplicate block',{blocks:['x','x']}, {}, /duplicate/],
  ['duplicate lesson',{}, {chapters:[{id:'start',lessons:['intro','intro']}]}, /duplicate/],
  ['unsupported schema',{}, {schemaVersion:99}, /Unknown course schema/]
]) {
  test('Reject invalid ' + label, t => {
    const {root,add} = fixture(t);
    add('second',lesson,course);
    assert.throws(() => readRoutes(root),reason);
  });
}

test('Lesson source must be local and contain each declared anchor', t => {
  const {root,add} = fixture(t);
  add('first',{sourceFile:'../private.md'});
  assert.throws(() => readRoutes(root),/match/);
  const dir = join(root,'context/courses/first/lessons');
  mkdirSync(dir,{recursive:true});
  add('first',{sourceFile:'intro.md'});
  writeFileSync(join(dir,'intro.md'),'<a id="example"></a>');
  assert.throws(() => readRoutes(root),/Missing or repeated anchor/);
  writeFileSync(join(dir,'intro.md'),'<a id="example"></a><a id="practice"></a>');
  assert.equal(readRoutes(root).size,1);
});
