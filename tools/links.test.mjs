import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registry, checkExperiment, migrations, redirectHtml } from './links/registry.mjs';
import { inspect } from './links/external.mjs';
import { unreachable } from './links/graph.mjs';
import { scan } from '../site/markdown.mjs';
import experiments from '../context/courses/ai-internals/lessons-wip/attention/content/attention-playground/interactive/experiments.js';

test('Public keys resolve only in a shipped locale and cannot expose WIP', () => {
  const reg = registry(process.cwd());
  const path = reg.resolve('ai-internals/tokens#practice');
  assert.match(path,/\/tokens\/#practice$/);
  assert.throws(() => reg.resolve('ai-internals/tokens','unknown'));
  assert.throws(() => reg.resolve('ai-internals/tokens#missing'));
  assert.throws(() => reg.resolve('ai-internals/softmax'));
  assert.throws(() => reg.validate(reg.config.base+'missing/'));
  assert.throws(() => reg.validate(reg.config.base+'ru/labs/attention/?experiment=missing'));
});

test('Legacy bookmarks and named experiments select the same operation', () => {
  const ui = readFileSync('context/courses/ai-internals/lessons-wip/attention/content/attention-playground/interactive/ui.js','utf8');
  const ids = [...ui.matchAll(/^  \['([a-z-]+)','/gm)].map(m => m[1]);
  assert.deepEqual(ids.sort(),[...experiments.legacy].sort());
  assert.equal(checkExperiment('?step=2'),'softmax');
  assert.equal(checkExperiment('?experiment=softmax'),'softmax');
  assert.throws(() => checkExperiment('?step=1000'));
  assert.throws(() => checkExperiment('?step=1&experiment=softmax'));
});

test('Moves must preserve all old blocks and resolve directly to a published page', () => {
  const old = '/ru/old/';
  const history = {[old]:{key:'a/b',blocks:['old']}};
  const items = [{route:'/ru/new/',key:'a/b',blocks:['intro']}];
  assert.throws(() => migrations(history,{},items));
  assert.throws(() => migrations(history,{[old]:{to:'a/b'}},items));
  const map = migrations(history,{[old]:{to:'a/b',anchors:{old:'intro'}}},items);
  const html = redirectHtml(old,map.get(old));
  assert.match(html,/\.\.\/new\//);
  assert.match(html,/location.search/);
  assert.match(html,/"old":"intro"/);
});

test('Markdown understands references and nested parentheses, ignores code', () => {
  const doc = scan('[page][ref]\n\n[ref]: https://example.org/a(b)\n\n~~~\n[x](missing)\n~~~');
  assert.deepEqual(doc.links,['https://example.org/a(b)']);
});

test('An isolated cycle is unreachable', () => {
  assert.deepEqual(unreachable(['home','a','b'],[{from:'a',to:'b'},{from:'b',to:'a'}],['home']),['a','b']);
});

test('External redirects stay on reviewed hosts and outages are reported', async () => {
  const url = 'https://example.org/';
  const hosts = ['example.org'];
  const result = await inspect(url,hosts,async () => Response.redirect('https://other.example/'));
  assert.equal(result.status,'unapproved host');
  assert.equal((await inspect(url,hosts,async () => new Response(null,{status:503}))).status,503);
});
