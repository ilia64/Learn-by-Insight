import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const api = JSON.parse(read('contracts/experiments.openapi.json'));
const doc = read('context/portal/experiments-api.md');
const prefix = '/experiments/{experimentId}/versions/{version}';
const assignment = api.paths[prefix + '/assignment'].put;
const events = api.paths[prefix + '/events/{eventId}'].put;
const results = api.paths[prefix + '/results'].get;
const json = message => message.content['application/json'];
const target = json(assignment.requestBody).example;
const assigned = json(assignment.responses['201']).example;
const {exposure:{value:shown},attempt:{value:answered}} = json(events.requestBody).examples;
const report = json(results.responses['200']).example;
const resolve = ref => ref.slice(2).split('/').reduce((value,key) => value[key],api);

test('All local references, path parameters, error types and cache policies resolve', () => {
  for (const [,ref] of JSON.stringify(api).matchAll(/"\$ref":"([^"]+)"/g)) assert(resolve(ref));
  for (const [path, item] of Object.entries(api.paths)) {
    assert.deepEqual([...path.matchAll(/\{(\w+)\}/g)].map(m=>m[1]),item.parameters.map(p=>p.name));
    for (const p of item.parameters) assert(p.required && p.in === 'path');
    for (const [code,r] of Object.entries((item.put || item.get).responses)) {
      const response = r.$ref ? resolve(r.$ref) : r;
      assert.equal(response.headers['Cache-Control'].schema.const,'private, no-store');
      if (+code >= 400) assert(response.content['application/problem+json']);
      if (code === '204') assert(!response.content);
    }
  }
});

test('Protocol examples use a consistent target and assignment', () => {
  assert(Number.isSafeInteger(target.lessonRevision) && target.lessonRevision > 0);
  for (const value of [shown, answered, report.target]) {
    for (const key of ['lessonRevision','locale','courseId','lessonId']) {
      assert.equal(value[key], target[key]);
    }
    assert(value.blockId);
  }
  assert.equal(shown.blockId,target.blockId);
  assert.equal(shown.assignmentId,assigned.assignmentId);
  assert.equal(answered.assignmentId,assigned.assignmentId);
  assert(shown.sequence < answered.sequence);
  for (const [name,value] of [['Exposure',shown],['Attempt',answered]]) {
    const schema = api.components.schemas[name];
    assert.equal(schema.additionalProperties,false);
    assert.deepEqual(Object.keys(value).sort(),[...schema.required].sort());
    assert(!('variant' in schema.properties));
  }
});

test('Participant operations are idempotent and reports are editor-only', () => {
  for (const op of [assignment,events]) {
    assert.deepEqual(op.security,[{Participant:[]}]);
    for (const status of [201,204,409]) assert(op.responses[status]);
  }
  assert.deepEqual(results.security,[{Editor:[]}]);
  assert(results.responses[401] && results.responses[403]);
  assert.deepEqual(report.arms.map(a=>a.variant).sort(),['A','B']);
  for (const a of report.arms) {
    assert(a.exposed >= a.matured && a.matured >= a.attempted && a.attempted >= a.independentFirstCorrect);
  }
});

test('Examples in the guide match OpenAPI', () => {
  const blocks = [...doc.matchAll(/\x60{3}(?:http|json)\n([\s\S]*?)\n\x60{3}/g)];
  const bodies = blocks.map(match=>JSON.parse(match[1].split('\n\n').at(-1)));
  assert.deepEqual(bodies,[target,assigned,shown,answered,report]);
});
