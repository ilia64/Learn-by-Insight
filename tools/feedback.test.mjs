import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { checkFeedback, cleanup } from './feedback.mjs';

const item = {topic:'intro',observation:'Missed a space',nextStep:'Repeat',status:'verified',
  destination:'context/example.md',excerpt:'visible space',evidence:'Second example correct'};

test('Unverified feedback cannot be closed with a missing result', () => {
  assert.throws(() => checkFeedback('.', {...item,evidence:''}), /evidence/);
  assert.throws(() => checkFeedback('.', {...item,destination:'../outside.md'}));
  assert.throws(() => checkFeedback('.', {...item,status:'rejected'}), /reason/);
});

test('Removal is opt-in and requires clean committed evidence', t => {
  const root = mkdtempSync(join(tmpdir(),'feedback-'));
  t.after(() => rmSync(root,{recursive:true,force:true}));
  const git = (...args) => execFileSync('git',args,{cwd:root,stdio:'ignore'});
  const folder = join(root,'context/courses/demo/research/feedback');
  mkdirSync(folder,{recursive:true});
  const file = join(folder,'spaces.json');
  writeFileSync(file,JSON.stringify(item));
  writeFileSync(join(root,item.destination),item.excerpt);
  git('init','-q');
  git('add','.');
  git('-c','user.name=Fixture','-c','user.email=fixture@example.invalid','-c','commit.gpgsign=false','commit','-qm','Fixture');
  assert.equal(cleanup(root,'demo','spaces').removed,false);
  assert(existsSync(file));
  writeFileSync(file,JSON.stringify({...item,nextStep:'Changed'}));
  assert.throws(() => cleanup(root,'demo','spaces',true), /Commit/);
  writeFileSync(file,JSON.stringify(item));
  cleanup(root,'demo','spaces',true);
  assert(!existsSync(file));
  assert(existsSync(join(root,item.destination)));
});
