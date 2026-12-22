import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const read = file => JSON.parse(readFileSync(file, 'utf8'));
const folder = root => join(root, 'context/ideas/records');
const idPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const fields = ['title','source','problem','proposal','benefit','risk','validation'];
const states = ['proposed','reviewing','deferred','approved','rejected','implemented'];
const filled = value => typeof value === 'string' && value.trim().length > 0;
const open = item => !['rejected','implemented'].includes(item.status);

function validate(root, id, item) {
  assert.match(id,idPattern);
  assert(states.includes(item.status), 'Unknown status: ' + id);
  for (const field of fields) assert(filled(item[field]), id + ': missing ' + field);
  const target = item.target;
  assert(target && typeof target === 'object' && !Array.isArray(target));
  const {courseId,lessonId,revision,blockId} = target;
  assert(Object.keys(target).every(k => ['courseId','lessonId','revision','blockId'].includes(k)));
  if (['approved','rejected','deferred','implemented'].includes(item.status)) {
    assert(item.decision?.by === 'author' && filled(item.decision.reason), 'Missing author decision: ' + id);
  } else assert(!item.decision, 'Unexpected decision: ' + id);
  if (item.status !== 'implemented') assert(!item.result, 'Unexpected result: ' + id);
  if (item.status === 'implemented') assert(filled(item.result), 'Missing result: ' + id);
  if (courseId === undefined) {
    assert(!Object.keys(target).length, 'Missing courseId');
    return;
  }
  assert.match(courseId,idPattern);
  const course = join(root,'context/courses',courseId);
  if (open(item)) assert(existsSync(join(course,'README.md')), 'Unknown course: ' + courseId);
  if (lessonId === undefined) {
    assert(revision === undefined && blockId === undefined, 'Missing lessonId');
    return;
  }
  assert.match(lessonId,idPattern);
  assert(Number.isSafeInteger(revision) && revision > 0, 'Missing lesson revision');
  if (blockId !== undefined) assert.match(blockId,/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
  if (!open(item)) return;
  const wip = join(course,'lessons-wip');
  const packages = [join(root,'content',courseId), ...readdirSync(wip,{withFileTypes:true})
    .filter(e => e.isDirectory()).map(e => join(wip,e.name,'content'))];
  const lessons = packages.map(dir => join(dir,lessonId,'lesson.json')).filter(existsSync).map(read);
  assert(lessons.length, 'Unknown lesson: ' + lessonId);
  const version = lessons.find(l => l.revision === revision);
  if (!version) return 'пересмотреть редакцию';
  if (blockId) assert(version.blocks.includes(blockId), 'Unknown block: ' + blockId);
}

export function submit(root,id,item) {
  assert(item.status === 'proposed' && !item.decision && !item.result, 'Only new proposals');
  assert(Object.keys(item).every(k => [...fields,'status','target'].includes(k)), 'Unexpected proposal fields');
  assert(!validate(root,id,item), 'Use the current lesson revision');
  mkdirSync(folder(root), {recursive:true});
  writeFileSync(join(folder(root), id + '.json'), JSON.stringify(item,null,2) + '\n',{flag:'wx'});
}

export function listIdeas(root, scope = 'all', status = 'open') {
  assert(['open','all',...states].includes(status), 'Unknown filter');
  if (!existsSync(folder(root))) return [];
  return readdirSync(folder(root)).sort().flatMap(name => {
    assert(name.endsWith('.json'), name);
    const id = name.slice(0,-5);
    const item = read(join(folder(root),name));
    const warning = validate(root,id,item);
    const {courseId,lessonId,blockId} = item.target;
    const path = [courseId ?? 'portal',lessonId,blockId].filter(Boolean).join('/');
    if (scope !== 'all' && path !== scope && !path.startsWith(scope + '/')) return [];
    if (status === 'open' ? !open(item) : status !== 'all' && status !== item.status) return [];
    return [{id,path,status:item.status,source:item.source,title:item.title,warning}];
  });
}

if (import.meta.main) {
  const [action = 'list', a, b] = process.argv.slice(2);
  if (action === 'add') {
    const item = read(b);
    submit(process.cwd(),a,item);
    console.log(a, item.status);
  }
  else if (action === 'list') console.table(listIdeas(process.cwd(),a,b));
  else if (action === 'check') listIdeas(process.cwd(),'all','all');
  else throw Error('Expected list [scope] [status], add ID FILE or check');
}
