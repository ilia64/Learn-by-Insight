import { test } from 'node:test';
import assert from 'node:assert/strict';
import attention from './attention.js';
const {calculate,softmax,mix,project} = attention;
const near = (x,y) => assert(Math.abs(x-y)<1e-9, x+' != '+y);

test('7.1–7.4: different values can give different outputs at identical weights', () => {
  assert.deepEqual(calculate({manual:.75}).a.output[1], [7,1]);
  assert.deepEqual(calculate({manual:.75,field:true}).a.output[1], [1,7]);
  const normal = calculate(), field = calculate({field:true});
  assert.deepEqual(normal.a.weights[1],field.a.weights[1]);
  assert.deepEqual(calculate({field:true,query:[0,1]}).a.raw[1],[2,1]);
  assert.deepEqual(mix([[8,4],[4,4]],[.75,.25]),[7,4]);
});

test('Softmax stays finite for large offsets and respects equal logits', () => {
  near(softmax([10002,10000])[0],softmax([2,0])[0]);
  assert.deepEqual(softmax([5,5]),[.5,.5]);
  assert.equal(Math.round(100*softmax([0,1.1])[0]),25);
  assert.throws(() => softmax([-Infinity,-Infinity]));
});

test('7.5–7.8: projections, scaling and normalized rows', () => {
  assert.deepEqual(project([1,1]),{q:[1,1],k:[1.56,1],v:[12,4]});
  const {a} = calculate({causal:false});
  assert.deepEqual(a.raw,[[0,1],[1.56,0]]);
  near(a.logits[1][0],1.56/Math.sqrt(2));
  for (const [x,y] of a.weights) near(x+y,1);
  assert(calculate({scale:false}).a.weights[1][0] > a.weights[1][0]);
});

test('7.9–7.11: mask blocks future information and RoPE rotates Q and K', () => {
  assert.deepEqual(calculate({inputs:[[1,0],[4,9]]}).a.output[0],[8,0]);
  assert.deepEqual(mix([[8],[4]],[.75,.25]),mix([[4],[8]],[.25,.75]));
  near(calculate({angle:90}).a.raw[1][0],0);
  near(calculate({angle:90}).a.raw[1][1],0);
  assert.deepEqual(calculate({angle:90}).v,calculate().v);
});

test('7.12–7.14: head order, output projection and C++ reference', () => {
  const {a,concat,projected} = calculate();
  near(a.output[1][0],7.00335196248);
  near(a.output[1][1],.99664803752);
  near(concat[0],a.output[1][0]);
  near(projected[0],6);
  near(projected[1],2.00670392496);
  assert.deepEqual(calculate({query:[0,0]}).a.output[1],[6,2]);
});

test('7.15: three sources, leak with a zero logit, and transfer exercise', () => {
  const values = [[6,0],[0,4],[100,100]];
  const x = 2/Math.sqrt(2);
  assert.deepEqual(mix(values,softmax([x,x,-Infinity])), [3,2]);
  assert(mix(values,softmax([x,x,0]))[0]>3);
  assert.deepEqual(mix([[6,0],[0,4],[3,2]],softmax([0,0,0])),[3,2]);
});
