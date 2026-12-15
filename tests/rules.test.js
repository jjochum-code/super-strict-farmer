'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./harness');

const { SSF } = load();
const R = SSF.rules;
const res = (o) => ({ wood: 0, stone: 0, grain: 0, food: 0, vp: 0, ...o });

test('Essen: erst Nahrung, dann Getreide, dann Siegpunkte, sonst verhungern', () => {
  assert.deepEqual({ ...R.feedPlan(3, res({ food: 3 })) }, { need: 3, food: 3, grain: 0, vp: 0, starve: 0, status: 'ok' });
  assert.equal(R.feedPlan(3, res({ food: 1, grain: 2 })).status, 'grain');
  const p = R.feedPlan(4, res({ food: 1, grain: 1, vp: 1 }));
  assert.deepEqual([p.food, p.grain, p.vp, p.starve, p.status], [1, 1, 1, 1, 'starve']);
  assert.equal(R.feedPlan(2, res({ vp: 5 })).status, 'vp');
});

test('Essen: die Ernte zählt schon mit', () => {
  const p = R.feedPlan(2, res({ food: 0 }), 2);
  assert.deepEqual([p.grain, p.starve], [2, 0]);
});

test('Endwertung: 4 Nahrung, 3 Getreide, 2 Schafe, 1 Rind je Siegpunkt', () => {
  assert.deepEqual([...R.finalBonus(res({ food: 9, grain: 8 }), 5, 2)], [2, 2, 2, 2]);
  assert.deepEqual([...R.finalBonus(res({ food: 3, grain: 2 }), 1, 0)], [0, 0, 0, 0]);
});

test('Gleichstand: Siegpunkte, Tiere, Getreide, Nahrung, Holz+Stein', () => {
  const k = (o, an = 0) => R.scoreKey(res(o), an);
  assert.equal(R.winner([k({ vp: 5 }), k({ vp: 6 })]), 1);
  assert.equal(R.winner([k({ vp: 5 }, 3), k({ vp: 5 }, 2)]), 0);
  assert.equal(R.winner([k({ vp: 5, grain: 1 }), k({ vp: 5, grain: 2 })]), 1);
  assert.equal(R.winner([k({ vp: 5, food: 4 }), k({ vp: 5, food: 3 })]), 0);
  assert.equal(R.winner([k({ vp: 5, wood: 1 }), k({ vp: 5, stone: 2 })]), 1);
});
