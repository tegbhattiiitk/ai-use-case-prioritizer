import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { recommend } from '../lib/prioritize.js';

const d = JSON.parse(readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'sample-data', 'proposals.json'), 'utf8'));
const get = (res, id) => res.rows.find((r) => r.id === id);

test('acceptance: a high-value idea without approved data goes to investigation', () => {
  const c = get(recommend(d.proposals, d.weights, d.budget), 'C');
  assert.equal(c.value, 5);
  assert.equal(c.recommendation, 'investigate');
});

test('an investigate item never becomes the pilot even when value alone would rank it first', () => {
  const res = recommend(d.proposals, { value: 1, feasibility: 0, cost: 0, risk: 0 }, d.budget);
  assert.ok(['B', 'C'].includes(res.rows[0].id));
  assert.notEqual(res.topEligibleId, 'C');
});

test('default weights: exactly one pilot, and it is proposal A', () => {
  const res = recommend(d.proposals, d.weights, d.budget);
  assert.equal(res.rows.filter((r) => r.recommendation === 'pilot').length, 1);
  assert.equal(res.topEligibleId, 'A');
});

test('acceptance: giving cost more weight changes the top eligible pilot', () => {
  assert.equal(recommend(d.proposals, d.weights, d.budget).topEligibleId, 'A');
  assert.equal(recommend(d.proposals, { ...d.weights, cost: 0.6 }, d.budget).topEligibleId, 'D');
});

test('a smaller budget defers a proposal that no longer fits', () => {
  const b = get(recommend(d.proposals, d.weights, 50000), 'B');
  assert.equal(b.recommendation, 'defer');
  assert.match(b.reason, /budget/);
});

test('if nothing is eligible there is no pilot', () => {
  const res = recommend(d.proposals, d.weights, 1000);
  assert.equal(res.topEligibleId, null);
  assert.ok(res.rows.every((r) => r.recommendation !== 'pilot'));
});
