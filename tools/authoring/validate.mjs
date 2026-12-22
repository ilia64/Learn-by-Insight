import assert from 'node:assert/strict';
import { checkResearch } from '../feedback.mjs';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { read, json, coursePath, sections, chapters, dirs, slug, pilot } from './common.mjs';
import { checkStage, lessonDigest, courseDigest } from './review.mjs';

export function checkAuthoring(root) {
  const initial = pilot(root);
  for (const id of dirs(join(root, 'context/courses'))) {
    slug(id);
    const base = coursePath(root, id);
    const home = read(join(base, 'README.md'));
    assert(read(join(root, 'README.md')).includes('](context/courses/' + id + '/README.md)'), 'Missing course in catalog: ' + id);
    const record = json(join(base, 'review.json'));
    assert.equal(record.schemaVersion, 1);
    assert(record.lessons && !Array.isArray(record.lessons) && typeof record.lessons === 'object');
    const legacy = Object.hasOwn(initial, id);
    checkStage(record.course, record.course?.revision, id, legacy);
    if (['test','approved'].includes(record.course.stage)) {
      assert(!home.includes('<!-- WIP:'), 'Unfinished course: ' + id);
      assert(Object.keys(record.lessons).length, 'Empty course: ' + id);
    }
    for (const key of [...Object.keys(sections).map(dir => dir + '/README.md'), 'review.json']) {
      assert(existsSync(join(base, key)) && home.includes('](' + key + ')'), 'Missing course section: ' + id + '/' + key);
    }
    checkResearch(root, id);
    const seen = new Set(), active = new Map(), pending = new Set();
    const revisions = record.revisions ?? {};

    function checkPackage(folder, content, draft) {
      const manifest = join(content, 'course.json');
      const files = new Set(readdirSync(folder).filter(name => name.endsWith('.md') &&
        name !== 'README.md' && !(draft && ['keys.md','sources.md'].includes(name))));
      if (draft) {
        for (const name of ['keys.md','hints.json','sources.md','content/course.json']) {
          assert(existsSync(join(folder, name)), 'Missing draft file: ' + join(folder, name));
        }
      }
      if (!draft && (files.size || existsSync(manifest))) {
        assert(['approved','pilot'].includes(record.course.stage), 'Course awaiting approval: ' + id);
      }
      const parts = existsSync(manifest) ? json(manifest).chapters : [];
      for (const chapter of parts) {
        for (const key of chapter.lessons) {
          slug(key);
          const label = id + '/' + key;
          const lesson = json(join(content, key, 'lesson.json'));
          assert(lesson.sourceFile === key + '.md' && files.delete(lesson.sourceFile), 'Missing lesson source: ' + label);
          const revision = draft && active.has(key);
          if (draft) {
            assert(!pending.has(key), 'Duplicate draft: ' + label);
            pending.add(key);
          } else active.set(key, lesson.revision);
          if (revision) {
            assert(revisions[key]?.baseRevision === active.get(key) && lesson.revision > active.get(key),
              'Missing or stale base revision: ' + label);
          } else seen.add(key);
          const item = revision ? revisions[key] : record.lessons[key];
          if (!draft && legacy && initial[id].includes(lesson.sourceFile) && lesson.revision === 1 && !item) continue;
          checkStage(item, lesson.revision, label);
          assert(draft || item.stage === 'approved', 'Wrong review stage for folder: ' + label);
          if (item.stage !== 'wip') {
            assert.equal(item.test.digest, lessonDigest(folder, content, key, draft), 'Changed lesson: ' + label);
          }
          if (draft) {
            const keys = read(join(folder, 'keys.md')).split(/(?=^### )/m);
            const keyText = keys.find(text => text.includes('](' + lesson.sourceFile + '#practice)'));
            assert(keyText, 'Missing exercise key link: ' + label);
            assert(item.stage === 'wip' || !keyText.includes('<!-- WIP:'), 'Unfinished key: ' + label);
          }
        }
      }
      assert(!files.size, 'Lesson outside manifest: ' + id + '/' + [...files].join(', '));
    }
    checkPackage(join(base, 'lessons'), join(root, 'content', id), false);
    for (const chapter of dirs(join(base, chapters))) {
      const folder = join(base, chapters, chapter);
      checkPackage(folder, join(folder, 'content'), true);
    }
    for (const key of Object.keys(revisions)) {
      assert(active.has(key) && pending.has(key), 'Orphan revision: ' + key);
    }
    if (['approved','test'].includes(record.course.stage)) {
      const {route, digest} = record.course.test;
      assert(Array.isArray(route) && route.length && new Set(route).size === route.length, 'Missing course route');
      for (const key of route) {
        const stage = record.lessons[key]?.stage;
        assert(seen.has(key) && (stage === 'approved' || (record.course.stage === 'test' && stage === 'test')),
          'Unreviewed lesson on route: ' + key);
      }
      assert.equal(digest, courseDigest(base, route), 'Course plan changed');
      if (active.size) assert.deepEqual([...active.keys()], route, 'Course route changed');
    }

    for (const key of Object.keys(record.lessons)) assert(seen.has(key), 'Orphan review: ' + id + '/' + key);
  }
}
