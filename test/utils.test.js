import test from 'node:test';
import assert from 'node:assert/strict';
import { capitalize, slugify, unique, uniqueBy, chunk, clamp, debounce } from '../src/index.js';

test('capitalize preserves suffix and handles supplementary letters', () => {
  assert.equal(capitalize('javaScript'), 'JavaScript');
  assert.equal(capitalize('\u{10428}x'), '\u{10400}x');
});

test('non-string and empty inputs', () => {
  for (const input of ['', null, 42]) {
    assert.equal(capitalize(input), '');
    assert.equal(slugify(input), '');
  }
});

test('existing ASCII links stay stable', () => {
  assert.equal(slugify(' --A/B__ C++!  '), 'ab-c');
  assert.equal(slugify('---'), '');
  assert.equal(slugify('Café'), 'caf');
});

test('Unicode preserves Tamil marks and normalizes accents', () => {
  assert.equal(slugify('தமிழ் Cafe\u0301', { unicode: true }), 'தமிழ்-café');
});

test('unique uses Set equality and preserves references', () => {
  const a = {}, b = {};
  const result = unique(Object.freeze([a, NaN, a, NaN, b]));
  assert.equal(result.length, 3);
  assert.equal(result[0], a);
  assert.ok(Number.isNaN(result[1]));
  assert.equal(result[2], b);
});

test('first record wins even for prototype-like keys', () => {
  const rows = Object.freeze([{id:'__proto__'}, {id:1}, {id:'__proto__'}]);
  const result = uniqueBy(rows, row => row.id);
  assert.deepEqual(result, rows.slice(0, 2));
  assert.equal(result[0], rows[0]);
  assert.throws(() => uniqueBy([], null), TypeError);
});

test('non-arrays return empty arrays', () => {
  assert.deepEqual(unique(null), []);
  assert.deepEqual(uniqueBy(null, String), []);
  assert.deepEqual(chunk('ab', 2), []);
});

test('invalid sizes cannot cause fractional or stalled loops', () => {
  for (const size of [0, -1, 0.5, '2', NaN, Infinity, undefined, 2 ** 53]) {
    assert.deepEqual(chunk([1, 2], size), []);
  }
});

test('chunks round-trip with only the last batch possibly short', () => {
  for (let n = 0; n < 40; n++) {
    const input = Object.freeze(Array.from({length:n}, (_, i) => i));
    for (let size = 1; size <= 41; size++) {
      const parts = chunk(input, size);
      assert.deepEqual(parts.flat(), input);
      assert.equal(parts.length, Math.ceil(n / size));
      parts.forEach((part, i) => assert.equal(part.length, Math.min(size, n - i * size)));
    }
  }
});

test('clamp preserves interior values and bounds both ends', () => {
  assert.deepEqual([-1, 0, 0.5, 1, 2].map(x => clamp(x, 0, 1)), [0, 0, 0.5, 1, 1]);
  assert.ok(Number.isNaN(clamp(NaN, 0, 1)));
});

test('debounce restarts default delay with latest receiver and arguments', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const calls = [];
  const run = debounce(function (a, b) { calls.push([this.id, a, b]); });
  run.call({id:1}, 'old');
  t.mock.timers.tick(200);
  run.call({id:2}, 'new', 3);
  t.mock.timers.tick(299);
  assert.deepEqual(calls, []);
  t.mock.timers.tick(1);
  assert.deepEqual(calls, [[2, 'new', 3]]);
});

test('cancel and flush leave no delayed duplicate', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let count = 0;
  const run = debounce(() => ++count, 0);
  run();
  run.cancel();
  t.mock.timers.tick(1);
  assert.equal(count, 0);
  run();
  assert.equal(run.flush(), 1);
  assert.equal(run.flush(), undefined);
  t.mock.timers.tick(1);
  assert.equal(count, 1);
});

test('recursive scheduling survives flush', t => {
  t.mock.timers.enable({apis:['setTimeout']});
  const seen = [];
  const run = debounce(x => {
    seen.push(x);
    if (x === 1) run(2);
  }, 10);
  run(1);
  run.flush();
  t.mock.timers.tick(10);
  assert.deepEqual(seen, [1, 2]);
});

test('bad callbacks and out-of-range delays fail immediately', () => {
  assert.throws(() => debounce(null), TypeError);
  for (const ms of [-1, 1.5, Infinity, 2 ** 31]) {
    assert.throws(() => debounce(String, ms), RangeError);
  }
});

test('slugify works as a map callback and tolerates null options', () => {
  assert.deepEqual(['A B', 'C D'].map(slugify), ['a-b', 'c-d']);
  assert.equal(slugify('A B', null), 'a-b');
});
