import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { checkLessonIndexes } from './lesson-index.mjs';
import { readRoutes } from './content.mjs';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'lesson-index-'));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  function put(file, value) {
    const path = join(root, file);
    mkdirSync(dirname(path), {recursive:true});
    writeFileSync(path, typeof value === 'string' ? value : JSON.stringify(value));
  }
  const course = 'context/courses/demo/';
  const main = course + 'lessons/';
  const wip = course + 'lessons-wip/draft/';
  put('context/portal/locales.json', [{tag:'en', path:'/en/', dir:'ltr'}]);
  put(course + 'README.md', '[Main](lessons/README.md) [Drafts](lessons-wip/README.md)');
  put(course + 'lessons-wip/README.md', '[Draft](draft/README.md)');
  function chapter(folder, content, chapterId, lessons) {
    put(content + 'course.json', {schemaVersion:1, id:'demo', chapters:[{id:chapterId, lessons}]});
    put(folder + 'README.md', '[Start](' + lessons[0] + '.md)\n' +
      lessons.map(id => '| [' + id + '](' + id + '.md) |').join('\n'));
    for (const id of lessons) {
      put(folder + id + '.md', '# ' + id + '\n[Index](README.md)\n<a id="intro"></a>');
      put(content + id + '/lesson.json', {schemaVersion:1, id, revision:1, status:'preview',
        sourceLocale:'en', blocks:['intro'], sourceFile:id + '.md'});
    }
  }
  chapter(main, 'content/demo/', 'first', ['one', 'two']);
  chapter(wip, wip + 'content/', 'draft', ['three']);
  return {root, main, wip, put, chapter};
}

test('Draft manifests validate independently and never contribute main routes', t => {
  const {root, wip, put} = fixture(t);
  checkLessonIndexes(root);
  assert.deepEqual([...readRoutes(root).keys()], ['/en/courses/demo/first/one/', '/en/courses/demo/first/two/']);
  put(wip + 'three.md', '[Index](README.md)');
  assert.throws(() => checkLessonIndexes(root), /anchor/);
  assert.equal(readRoutes(root).size, 2);
});

test('Reject missing README, incorrect order and missing return link', t => {
  const {root, main, put} = fixture(t);
  rmSync(join(root, main, 'README.md'));
  assert.throws(() => checkLessonIndexes(root), /README.md/);
  put(main + 'README.md', '[Two](two.md) [One](one.md)');
  assert.throws(() => checkLessonIndexes(root), /Lesson order/);
  put(main + 'README.md', '[One](one.md) [Two](two.md)');
  put(main + 'two.md', '<a id="intro"></a>');
  assert.throws(() => checkLessonIndexes(root), /return link/);
});

test('Reject reusing a lesson ID across the main course and drafts', t => {
  const {root, wip, chapter} = fixture(t);
  chapter(wip, wip + 'content/', 'draft', ['three', 'one']);
  assert.throws(() => checkLessonIndexes(root), /multiple chapters/);
});

test('A forward arrow must follow the manifest even when the wrong file exists', t => {
  const {root,main,put} = fixture(t);
  put(main + 'one.md', '[Index](README.md) [Next →](one.md)');
  assert.throws(() => checkLessonIndexes(root), /Wrong neighbour/);
});

test('Lesson topics match the index and keep questions in the body', t => {
  const {root, main, put} = fixture(t);
  const write = title => put(main + 'one.md', '# ' + title + '\n[Index](README.md)\nWhat changed?');
  write('one');
  checkLessonIndexes(root);
  for (const title of ['Why?', '为什么？', '7.1. one']) {
    write(title);
    assert.throws(() => checkLessonIndexes(root), /lesson topic/);
  }
  write('renamed');
  assert.throws(() => checkLessonIndexes(root), /title mismatch/);
});
