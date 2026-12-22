import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const load = path => JSON.parse(readFileSync(path, 'utf8'));

// An optional readiness check for a concrete experiment, independent of OpenAPI examples.
export function checkTarget(root, target, chapter) {
  const {courseId, lessonId, lessonRevision, locale, blocks} = target;
  for (const id of [courseId, lessonId]) assert.match(id, /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/);
  if (chapter !== undefined) assert.match(chapter, /^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
  const base = chapter === undefined ? join(root,'content',courseId) :
    join(root,'context/courses',courseId,'lessons-wip',chapter,'content');
  const course = load(join(base,'course.json'));
  assert(course.id === courseId && course.chapters.some(c => c.lessons.includes(lessonId)), 'Unknown target');
  const lesson = load(join(base,lessonId,'lesson.json'));
  assert(lesson.id === lessonId && lesson.revision === lessonRevision && lesson.sourceLocale === locale,
    'Wrong target revision or source locale');
  assert(Array.isArray(blocks) && blocks.length && blocks.every(block => lesson.blocks.includes(block)),
    'Missing target block');
}

if (import.meta.main) {
  const [file, chapter] = process.argv.slice(2);
  checkTarget(process.cwd(), load(file), chapter);
}
