import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
const states = ['new','analyzing','accepted','implemented','verified','rejected'];
const read = file => readFileSync(file, 'utf8');
const filled = value => typeof value === 'string' && value.trim().length > 0;
const queue = course => 'context/courses/' + course + '/research/feedback';

export function checkFeedback(root, item) {
  assert(states.includes(item.status), 'Invalid feedback status');
  for (const key of ['topic','observation','nextStep']) assert(filled(item[key]), 'Missing ' + key);
  if (item.status === 'rejected') assert(filled(item.reason), 'Missing rejection reason');
  if (item.status !== 'verified') return;
  assert(filled(item.evidence) && filled(item.excerpt), 'Missing evidence or excerpt');
  assert.match(item.destination, /^(context|content)\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\.(md|json)$/);
  assert(!/\/(research\/feedback|feedback|private|raw)\/|\/(progress\.md|review\.json)$/i.test(item.destination),
    'Choose a durable destination');
  assert(read(join(root,item.destination)).includes(item.excerpt), 'Missing result in destination');
}

export function checkResearch(root, course) {
  const base = join(root, 'context/courses', course, 'research');
  const index = read(join(base, 'README.md'));
  for (const path of ['progress.md','feedback/README.md','experiments/README.md','findings/README.md']) {
    assert(index.includes('](' + path + ')') && read(join(base,path)).trim(), 'Missing research entry: ' + path);
  }
  for (const name of readdirSync(join(root,queue(course)))) {
    if (name === 'README.md') continue;
    assert(name.endsWith('.json') && slug.test(name.slice(0,-5)), 'Unexpected feedback file: ' + name);
    checkFeedback(root, JSON.parse(read(join(root,queue(course),name))));
  }
}

export function cleanup(root, course, id, apply = false) {
  assert.match(course, slug);
  assert.match(id, slug);
  const git = (...args) => execFileSync('git', args, {cwd:root, encoding:'utf8'});
  const file = queue(course) + '/' + id + '.json';
  const item = JSON.parse(read(join(root,file)));
  assert.equal(item.status,'verified','Only verified feedback can be removed');
  checkFeedback(root,item);
  for (const path of [file,item.destination]) {
    assert(lstatSync(join(root,path)).isFile());
    git('cat-file','-e','HEAD:' + path);
    assert(!git('status','--porcelain','--',path), 'Commit the record and result first: ' + path);
  }
  for (const path of git('ls-files','-z','--','*.md').split('\0').filter(Boolean)) {
    for (const [,link] of read(join(root,path)).matchAll(/\]\(([^)#?]+)/g)) {
      if (link.startsWith('http')) continue;
      assert(join(root,dirname(path),link) !== join(root,file), 'Update reference in ' + path);
    }
  }
  if (apply) git('rm','--',file);
  return {file, destination:item.destination, evidence:item.evidence, excerpt:item.excerpt, removed:apply};
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  assert(args.length === 2 || (args.length === 3 && args[2] === '--apply'), 'Expected COURSE ID [--apply]');
  console.log(cleanup(process.cwd(),args[0],args[1],args[2] === '--apply'));
}
