import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { submit, listIdeas } from './ideas.mjs';

const proposal = {status:'proposed',target:{},source:'editor',title:'Question',problem:'Long text',
  proposal:'Break into steps',benefit:'One task at a time',risk:'Extra clicks',validation:'Measure completion'};
function fixture(t) {
  const root = mkdtempSync(join(tmpdir(),'idea-'));
  t.after(() => rmSync(root,{recursive:true,force:true}));
  const course = join(root,'context/courses/demo');
  const pkg = join(course,'lessons-wip/start/content/intro');
  mkdirSync(pkg,{recursive:true});
  writeFileSync(join(course,'README.md'),'Demo');
  writeFileSync(join(pkg,'lesson.json'),JSON.stringify({revision:2,blocks:['intro']}));
  return root;
}

test('Submission is append-only and cannot approve an idea', t => {
  const root = fixture(t);
  submit(root,'one',proposal);
  assert.throws(() => submit(root,'one',proposal), /EEXIST/);
  assert.throws(() => submit(root,'two',{...proposal,status:'approved'}));
  assert.throws(() => submit(root,'../outside',proposal));
  assert.equal(listIdeas(root,'portal').length,1);
});

test('Select an individual WIP block, excluding portal and course ideas', t => {
  const root = fixture(t);
  const target = {courseId:'demo',lessonId:'intro',revision:2,blockId:'intro'};
  submit(root,'one',proposal);
  submit(root,'two',{...proposal,target:{courseId:'demo'}});
  submit(root,'three',{...proposal,target});
  assert.equal(listIdeas(root,'demo').length,2);
  assert.deepEqual(listIdeas(root,'demo/intro/intro').map(x => x.id),['three']);
  assert.throws(() => submit(root,'four',{...proposal,target:{...target,blockId:'missing'}}));
  assert.throws(() => submit(root,'five',{...proposal,target:{...target,revision:1}}));
});
