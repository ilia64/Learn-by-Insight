import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateCatalog, visibleCatalog } from './catalog.mjs';

const item = id => ({id, title:{ru:id}});
const fixture = () => [
  {...item('design'), schemaVersion:1, groups:[
    {...item('ui'), courses:['sample']},
    {...item('figma'), courses:[], related:['sample']}
  ]},
  {...item('math'), schemaVersion:1, groups:[{...item('geometry'), courses:['draft']}]}
];
const validate = families => validateCatalog(families,new Set(['sample','draft']),new Set(['ru']));

test('Same course in two groups has one primary path and one family count', () => {
  const families = fixture();
  assert.equal(validate(families).get('sample'), 'design/ui');
  const view = visibleCatalog(families,'ru',new Set(['sample']));
  assert.equal(view.length,1);
  assert.equal(view[0].groups.length,2);
  assert.equal(view[0].count,1);
});

test('No empty sections, unpublished courses or implicit language fallback', () => {
  assert.deepEqual(visibleCatalog(fixture(),'ru',new Set()),[]);
  assert.deepEqual(visibleCatalog(fixture(),'en',new Set(['sample'])),[]);
});

test('A cross-family listing preserves the primary path', () => {
  const families = fixture();
  families[1].groups[0].related = ['sample'];
  assert.equal(validate(families).get('sample'),'design/ui');
  assert.equal(visibleCatalog(families,'ru',new Set(['sample'])).length,2);
});

for (const [label, change, error] of [
  ['dangling reference',g => g[0].related = ['missing'],/Missing course/],
  ['missing primary group',g => g[0].courses = [],/Unassigned/],
  ['multiple primary groups',g => g.push({...item('ux'),courses:['sample']}),/Multiple primary/],
  ['duplicate card',g => g[0].related = ['sample'],/Repeated card/],
  ['duplicate group',g => g[1].id = 'ui',/Duplicate ID/]
]) {
  test('Reject ' + label, () => {
    const families = fixture();
    change(families[0].groups);
    assert.throws(() => validate(families),error);
  });
}
