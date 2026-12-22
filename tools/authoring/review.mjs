import assert from 'node:assert/strict';
import { join } from 'node:path';
import { read, json, coursePath, chapters, slug, dirs } from './common.mjs';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const normalize = text => text.replaceAll('\r\n', '\n').trim();
function resources(folder) {
  return readdirSync(folder, {recursive:true, withFileTypes:true})
    .filter(file => file.isFile() && file.name !== 'lesson.json')
    .map(file => {
      const path = join(file.parentPath, file.name);
      return [path.slice(folder.length + 1).replaceAll('\\', '/'), digest(readFileSync(path))];
    }).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
}

export function lessonDigest(folder, content, id, draft) {
  const pkg = join(content, id);
  const {status, ...manifest} = json(join(pkg, 'lesson.json'));
  const lesson = read(join(folder, id + '.md')).replaceAll('\r\n', '\n');
  const keys = draft ? read(join(folder,'keys.md')).split(/(?=^### )/m)
    .find(text => text.includes('](' + id + '.md#practice)')) :
    read(join(folder, '../practice', id + '.md'));
  const answer = normalize((keys ?? '').replace(/^#+ .*$/gm,'').replace(/^\[Home\].*$/gm,'')
    .replace(/<!--[\s\S]*?-->/g, ''));
  assert(!lesson.includes('<!-- WIP:'), 'Unfinished scaffold: ' + id);
  assert(answer && !keys.includes('<!-- WIP:'), 'Empty or unfinished key: ' + id);
  const body = normalize(lesson.replace(/^\[Home\].*$/gm,'')
    .replace(/^.*\[Оглавление\]\(README\.md\).*$/gm,'').replace(/\n---\s*$/, ''));
  return digest([manifest,body,answer,resources(pkg)]);
}

export function courseDigest(base, route) {
  return digest([normalize(read(join(base,'planning/README.md'))), route]);
}

export function printFingerprint(root, course, id, ...route) {
  slug(course);
  const base = coursePath(root, course);
  if (!id) throw Error('Specify lesson ID or --course followed by the proposed route');
  if (id === '--course') {
    assert(route.length);
    return console.log(courseDigest(base, route));
  }
  slug(id);
  const wip = join(base, chapters);
  const chapter = dirs(wip).find(name => existsSync(join(wip,name,id + '.md')));
  const folder = chapter ? join(wip,chapter) : join(base,'lessons');
  console.log(lessonDigest(folder, chapter ? join(folder,'content') : join(root,'content',course), id, !!chapter));
}

// Approval is the author's decision. This validates its record, never grants it.
export function checkStage(record, revision, label, legacy = false) {
  assert(Number.isSafeInteger(revision) && revision > 0, 'Invalid revision: ' + label);
  assert(record && ['wip','test','approved', ...(legacy ? ['pilot'] : [])].includes(record.stage),
    'Missing or invalid review: ' + label);
  if (record.stage === 'wip' || record.stage === 'pilot') {
    assert(!record.test && !record.approval, 'Remove stale review: ' + label);
    return;
  }
  const {test, approval} = record;
  assert(test?.revision === revision && test.result === 'passed' &&
    typeof test.summary === 'string' && test.summary.trim(), 'Missing or stale test: ' + label);
  if (record.stage === 'test') {
    assert(!approval, 'Unexpected approval: ' + label);
    return;
  }
  const date = approval?.date;
  assert(approval?.revision === revision && approval.by === 'author' && approval.digest === test.digest &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(Date.parse(date)) &&
    new Date(date).toISOString().startsWith(date), 'Missing author approval: ' + label);
}
