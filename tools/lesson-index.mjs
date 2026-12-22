import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { lessonTitle } from './lesson-title.mjs';
import { checkDraft } from './content.mjs';
import { checkAuthoring } from './authoring.mjs';

const read = file => readFileSync(file, 'utf8');
const targets = text => [...text.matchAll(/\]\(([^)#?]+)/g)].map(match => match[1]);
const links = file => targets(read(file));
const directories = folder => readdirSync(folder, {withFileTypes:true})
  .filter(entry => entry.isDirectory()).map(entry => entry.name);

function checkIndex(folder, manifest, ids) {
  const text = read(join(folder, 'README.md'));
  // Ignore shortcuts above the table, e.g. a second link to the first lesson.
  const rows = text.split(/\r?\n/).filter(line => /^\s*\|/.test(line));
  const toc = targets(rows.length ? rows.join('\n') : text);
  const files = readdirSync(folder).filter(name =>
    name.endsWith('.md') && !['README.md', 'keys.md', 'sources.md'].includes(name));
  assert(!files.some(name => name.toLowerCase() === 'index.md'), 'Use README.md: ' + folder);
  for (const file of files) {
    assert(toc.includes(file), 'Missing lesson in ' + folder + '/README.md: ' + file);
    assert(links(join(folder, file)).includes('README.md'), 'Missing return link: ' + file);
  }
  if (!existsSync(manifest)) return;
  const order = [];
  for (const chapter of JSON.parse(read(manifest)).chapters) {
    for (const id of chapter.lessons) {
      assert(!ids.has(id), 'Lesson in multiple chapters: ' + id);
      ids.add(id);
      const lesson = JSON.parse(read(join(dirname(manifest), id, 'lesson.json')));
      if (lesson.sourceFile) order.push(lesson.sourceFile);
    }
  }
  for (const [i, name] of order.entries()) {
    const body = read(join(folder, name));
    for (const [,label,href] of body.matchAll(/\[([^\]\n]*[←→][^\]\n]*)\]\(([^)#?]+\.md)(?:[?#][^)]*)?\)/g)) {
      const expected = order[i + (label.includes('←') ? -1 : 1)];
      if (expected || files.includes(href)) assert.equal(href, expected, 'Wrong neighbour: ' + name);
    }
  }
  assert.deepEqual(toc.filter(link => order.includes(link)), order, 'Lesson order: ' + folder);
  const labels = new Map([...rows.join('\n').matchAll(/\[([^\]\n]+)\]\(([^)]+\.md)\)/g)]
    .map(([,label,file]) => [file, label.replace(/^\d+(?:\.\d+)*\.\s+/, '')]));
  for (const file of order) {
    const path = join(folder, file);
    assert.equal(labels.get(file), lessonTitle(read(path), path), 'Lesson title mismatch: ' + path);
  }
}

export function checkLessonIndexes(root) {
  const courses = join(root, 'context/courses');
  for (const id of directories(courses)) {
    const course = join(courses, id);
    const home = links(join(course, 'README.md'));
    const main = join(course, 'lessons'), wip = join(course, 'lessons-wip');
    const ids = new Set();
    if (existsSync(main)) {
      assert(home.includes('lessons/README.md'), 'Missing lesson index link: ' + id);
      checkIndex(main, join(root, 'content', id, 'course.json'), ids);
    }
    if (!existsSync(wip)) continue;
    assert(home.includes('lessons-wip/README.md'), 'Missing draft index link: ' + id);
    const chapters = links(join(wip, 'README.md'));
    const draftIds = new Set();
    const review = join(course, 'review.json');
    const revisions = new Set(existsSync(review) ? Object.keys(JSON.parse(read(review)).revisions ?? {}) : []);
    for (const chapter of directories(wip)) {
      assert(chapters.includes(chapter + '/README.md'), 'Unlisted draft: ' + chapter);
      const folder = join(wip, chapter);
      const manifest = join(folder, 'content/course.json');
      if (existsSync(manifest)) checkDraft(root, folder, id, chapter);
      checkIndex(folder, manifest, draftIds);
    }
    for (const key of draftIds) assert(!ids.has(key) || revisions.has(key), 'Lesson in multiple chapters: ' + key);
  }
}

if (import.meta.main) {
  checkLessonIndexes(process.cwd());
  checkAuthoring(process.cwd());
}
