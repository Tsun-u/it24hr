// tests/classroom-set.test.js（node --test）：離散數學小教室「集合」頁的文氏圖沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.set;
const box = page.sandbox;
const said = (op) => box.label(op, box.apply(box.init(), op));

test('集合沙盒：四種運算各列出算在裡面的元素和個數', () => {
  assert.strictEqual(said('intersect'), 'A ∩ B = {3, 4}\n兩邊都在的，2 個元素');
  assert.strictEqual(said('union'), 'A ∪ B = {1, 2, 3, 4, 5, 6}\n至少在一邊的，6 個元素');
  assert.strictEqual(said('difference'), 'A − B = {1, 2}\n在 A 但不在 B 的，2 個元素');
  assert.strictEqual(said('complement'), 'A′ = {5, 6, 7, 8}\n不在 A 的（宇集裡其他的），4 個元素');
});

test('集合沙盒：一開始沒有選運算，按了才記下是哪一個', () => {
  assert.strictEqual(box.init().op, null);
  assert.strictEqual(box.apply(box.apply(box.init(), 'union'), 'difference').op, 'difference');
});

test('集合分格圖：四格各是一種運算', () => {
  assert.deepStrictEqual(CR.replay('discrete', 'set', page.frames).map(f => f.state.op), ['intersect', 'union', 'difference', 'complement']);
});

test('集合例題 1 和範例程式的輸出跟沙盒算的一樣', () => {
  const lines = page.examples[0].steps.map(step => step.line);
  assert.strictEqual(lines[0], said('union').split('\n')[0]);
  assert.match(lines[2], /^A′ = \{5, 6, 7, 8\}/);
  const printed = page.code.output.split('\n');
  assert.strictEqual(printed[0], 'A | B: 1 2 3 4 5 6');
  assert.strictEqual(printed[1], 'A & B: 3 4');
  assert.strictEqual(printed[2], 'A - B: 1 2');
});
