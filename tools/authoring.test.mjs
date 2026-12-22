import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, renameSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createCourse, createLesson, checkAuthoring } from './authoring.mjs';
import { checkLessonIndexes } from './lesson-index.mjs';
import { courseDigest, lessonDigest } from './authoring/review.mjs';
import { checkTarget } from './experiment-target.mjs';
import { readRoutes } from './content.mjs';

const base = 'context/courses/demo/';
const chapter = base + 'lessons-wip/start/';
const file = base + 'review.json';

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'editor-'));
  t.after(() => rmSync(root, {recursive:true, force:true}));
  const read = path => readFileSync(join(root, path), 'utf8');
  function put(path, content) {
    mkdirSync(dirname(join(root, path)), {recursive:true});
    writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content));
  }
  put('README.md', '<!-- courses:start -->\n| [Existing](context/courses/example/README.md) | Pilot |\n<!-- courses:end -->\n');
  put('context/workflows/pilot.json', {});
  put('catalog/sample.json', {groups:[{id:'one', courses:[]}]});
  put('context/portal/locales.json', [{tag:'ru', path:'/ru/', dir:'ltr'}]);
  mkdirSync(join(root, 'content'));
  createCourse(root, 'demo', 'sample/one', 'Пробный курс');
  createLesson(root, 'demo', 'start', 'first', 'Первый урок');
  const review = JSON.parse(read(file));
  function finish() {
    for (const name of [base + 'README.md', chapter + 'first.md', chapter + 'keys.md']) {
      put(name, read(name).replace(/<!-- WIP: .*? -->/g, 'Пример готов'));
    }
  }
  return {root, read, put, review, finish};
}

test('Shared scaffold registers course, chapter, lesson and WIP indexes', t => {
  const {root, read} = fixture(t);
  createLesson(root, 'demo', 'start', 'second', 'Второй');
  createLesson(root, 'demo', 'extra', 'third', 'Третий');
  assert.deepEqual(JSON.parse(read('catalog/sample.json')).groups[0].courses, ['demo']);
  assert.deepEqual(JSON.parse(read(chapter + 'content/course.json')).chapters[0].lessons, ['first','second']);
  checkAuthoring(root);
  checkLessonIndexes(root);
  assert.equal(readRoutes(root).size, 0);
});

test('Reject conflicting names, path traversal and missing standard directories', t => {
  const {root, read} = fixture(t);
  const old = read(file);
  assert.throws(() => createLesson(root, 'demo', 'start', 'other', 'Почему?'), /lesson topic/);
  assert.throws(() => createCourse(root, 'demo', 'sample/one', 'Other'), /Existing/);
  assert.throws(() => createLesson(root, 'demo', 'extra', 'first', 'Other'), /Existing/);
  assert.throws(() => createLesson(root, 'demo', '../outside', 'other', 'Other'), /kebab/);
  assert.throws(() => createLesson(root, 'demo', 'start', '01-name', 'Other'), /kebab/);
  assert.equal(read(file), old);
  rmSync(join(root, base, 'planning/README.md'));
  assert.throws(() => checkAuthoring(root), /Missing course section/);
});

test('TEST requires completed content and evidence matching the lesson revision', t => {
  const {root, review, put, finish} = fixture(t);
  const item = review.lessons.first;
  item.stage = 'test';
  put(file, review);
  assert.throws(() => checkAuthoring(root), /stale test/);
  item.test = {revision:1, result:'passed', summary:'Проверены оба ответа'};
  put(file, review);
  assert.throws(() => checkAuthoring(root), /Unfinished scaffold/);
  finish();
  item.test.digest = lessonDigest(join(root,chapter), join(root,chapter,'content'), 'first', true);
  put(file, review);
  checkAuthoring(root);
  item.test.revision = 2;
  put(file, review);
  assert.throws(() => checkAuthoring(root), /stale test/);
  item.test.revision = 1;
  item.stage = 'approved';
  put(file, review);
  assert.throws(() => checkAuthoring(root), /Missing author approval/);
});

test('Main path requires both decisions. Stale approval and unlisted lessons fail', t => {
  const {root, review, put, finish} = fixture(t);
  finish();
  const digest = lessonDigest(join(root,chapter), join(root,chapter,'content'), 'first', true);
  const passed = {revision:1, result:'passed', summary:'Проверка пройдена', digest};
  const decision = {by:'author', revision:1, digest, date:'2026-03-01'};
  const approved = {stage:'approved', test:passed, approval:decision};
  review.lessons.first = {stage:'test', test:passed};
  put(file, review);
  put(base + 'practice/first.md', 'Пример готов');
  renameSync(join(root, chapter, 'content'), join(root, 'content/demo'));
  renameSync(join(root, chapter, 'first.md'), join(root, base, 'lessons/first.md'));
  rmSync(join(root, chapter), {recursive:true});
  put(base + 'lessons-wip/README.md', 'Нет черновиков');
  put(base + 'lessons/README.md', '| [1. Первый урок](first.md) |');
  assert.throws(() => checkAuthoring(root), /Course awaiting/);
  const route = ['first'];
  const plan = courseDigest(join(root,base),route);
  review.course = {revision:1, stage:'approved', test:{...passed, route, digest:plan}, approval:{...decision,digest:plan}};
  put(file, review);
  assert.throws(() => checkAuthoring(root), /Wrong review stage/);
  review.lessons.first = approved;
  put(file, review);
  checkAuthoring(root);
  checkLessonIndexes(root);
  assert.equal(readRoutes(root).size, 1);
  createLesson(root, 'demo', 'start', 'first', 'Новая версия', true);
  checkAuthoring(root);
  checkLessonIndexes(root);
  assert.equal(readRoutes(root).size, 1);
  review.revisions = {first:{stage:'wip',baseRevision:1}};
  review.lessons.first = {...approved, approval:{...decision, revision:2}};
  put(file, review);
  assert.throws(() => checkAuthoring(root), /Missing author approval/);
  review.lessons.first = approved;
  put(file, review);
  put(base + 'lessons/extra.md', '[Index](README.md)');
  assert.throws(() => checkAuthoring(root), /outside manifest/);
});

test('Changing the text or erasing an answer invalidates a successful check', t => {
  const {root, review, put, finish, read} = fixture(t);
  finish();
  const digest = lessonDigest(join(root,chapter), join(root,chapter,'content'), 'first', true);
  review.lessons.first = {stage:'test', test:{revision:1, result:'passed', summary:'review',digest}};
  put(file,review);
  const source = read(chapter + 'first.md');
  put(chapter + 'first.md', source + 'Changed');
  assert.throws(() => checkAuthoring(root), /Changed lesson/);
  put(chapter + 'first.md', source);
  put(chapter + 'keys.md', '### [First](first.md#practice)');
  assert.throws(() => checkAuthoring(root), /Empty or unfinished key/);
});

test('A course cannot be approved with only an unfinished draft', t => {
  const {root,review,put,finish} = fixture(t);
  finish();
  const route = ['first'];
  const digest = courseDigest(join(root,base),route);
  review.course = {stage:'approved',revision:1,
    test:{route,digest,revision:1,result:'passed',summary:'review'},
    approval:{by:'author',revision:1,date:'2026-03-01',digest}};
  put(file,review);
  assert.throws(() => checkAuthoring(root), /Unreviewed lesson/);
});

test('Experiment targets are checked against the selected edition only', t => {
  const {root} = fixture(t);
  const target = {courseId:'demo',lessonId:'first',lessonRevision:1,locale:'ru',blocks:['practice']};
  checkTarget(root,target,'start');
  assert.throws(() => checkTarget(root,target), /ENOENT/);
  assert.throws(() => checkTarget(root,{...target,lessonRevision:2},'start'), /revision/);
  assert.throws(() => checkTarget(root,{...target,blocks:['unknown']},'start'), /block/);
});
