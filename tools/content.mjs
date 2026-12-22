import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const json = file => JSON.parse(readFileSync(file, 'utf8'));
const slug = /^[a-z]+[a-z0-9]*(?:-[a-z0-9]+)*$/;
const identifier = /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/;

function uniqueId(set, value, context, pattern = identifier) {
  assert.match(value, pattern, context);
  assert(!set.has(value), context + ': duplicate ' + value);
  set.add(value);
}

function list(value, context) {
  assert(Array.isArray(value) && value.length, 'Expected non-empty array: ' + context);
  return value;
}

function readCourseV1(folder, course, locales, sources = join(folder, '../../context/courses', course.id, 'lessons'), register) {
  const chapters = new Set(), lessons = new Set(), routes = new Map();
  for (const chapter of list(course.chapters, course.id)) {
    uniqueId(chapters, chapter.id, course.id);
    for (const id of list(chapter.lessons, chapter.id)) {
      uniqueId(lessons, id, course.id, slug);
      const lesson = json(join(folder, id, 'lesson.json'));
      assert.equal(lesson.schemaVersion, 1, 'Unknown lesson schema: ' + id);
      assert.equal(lesson.id, id);
      assert(Number.isSafeInteger(lesson.revision) && lesson.revision > 0, 'Invalid revision: ' + id);
      assert(typeof lesson.status === 'string' && lesson.status.trim(), 'Missing status: ' + id);
      const prefix = locales.get(lesson.sourceLocale);
      assert(prefix, 'Unknown locale: ' + lesson.sourceLocale);
      const blocks = new Set();
      for (const block of list(lesson.blocks, id)) uniqueId(blocks, block, id);
      const route = prefix + ['courses', course.id, chapter.id, id].join('/') + '/';
      if (lesson.sourceFile !== undefined) {
        assert.match(lesson.sourceFile, /^[a-z0-9][a-z0-9-]*[.]md$/);
        const source = join(sources, lesson.sourceFile);
        checkBlocks(blocks, readFileSync(source, 'utf8'), route);
      }
      register?.({key:course.id + '/' + id, locale:lesson.sourceLocale, chapter:chapter.id,
        route, blocks:[...blocks], source:lesson.sourceFile && 'context/courses/' + course.id + '/lessons/' + lesson.sourceFile});
      routes.set(route, blocks);
    }
  }
  for (const entry of readdirSync(folder)) {
    if (existsSync(join(folder, entry, 'lesson.json'))) assert(lessons.has(entry), 'Unlisted lesson: ' + entry);
  }
  return routes;
}

const readers = new Map([[1, readCourseV1]]);

function readLocales(root) {
  const locales = new Map(), paths = new Set();
  for (const {tag, path, dir} of json(join(root, 'context/portal/locales.json'))) {
    assert.match(path, /^\/[a-z0-9-]+\/$/);
    assert(typeof tag === 'string' && tag && !locales.has(tag) && !paths.has(path), 'Duplicate or missing locale: ' + tag);
    assert(['ltr', 'rtl'].includes(dir), tag);
    locales.set(tag, path);
    paths.add(path);
  }
  return locales;
}

// Validate an editorial chapter in isolation. Its routes never enter readRoutes.
export function checkDraft(root, folder, courseId, chapterId) {
  const content = join(folder, 'content');
  const course = json(join(content, 'course.json'));
  assert.equal(course.id, courseId);
  assert.equal(course.chapters.length, 1);
  assert.equal(course.chapters[0].id, chapterId);
  const reader = readers.get(course.schemaVersion);
  assert(reader, 'Unknown draft schema: ' + course.id);
  reader(content, course, readLocales(root), folder);
}

export function readRoutes(root, register) {
  const locales = readLocales(root), routes = new Map();
  const content = join(root, 'content');
  for (const entry of readdirSync(content, {withFileTypes:true})) {
    if (!entry.isDirectory()) continue;
    const folder = join(content, entry.name);
    const course = json(join(folder, 'course.json'));
    assert.match(course.id, slug);
    assert.equal(course.id, entry.name);
    const reader = readers.get(course.schemaVersion);
    assert(reader, 'Unknown course schema: ' + course.id);
    for (const [route, blocks] of reader(folder, course, locales, undefined, register)) {
      assert(!routes.has(route), 'Route collision: ' + route);
      routes.set(route, blocks);
    }
  }
  return routes;
}

export function checkAnchors(routes, route, html) {
  assert(routes.has(route), 'Unknown route: ' + route);
  checkBlocks(routes.get(route),html,route);
}

function checkBlocks(blocks, html, route) {
  const ids = [...html.matchAll(/\sid\s*=\s*["']([^"']+)["']/gi)].map(match => match[1]);
  for (const block of blocks) {
    assert.equal(ids.filter(id => id === block).length, 1, 'Missing or repeated anchor: ' + route + '#' + block);
  }
}
