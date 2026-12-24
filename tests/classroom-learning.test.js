// tests/classroom-learning.test.js（node --test）：人工智慧概論小教室「從例子學」頁的最近鄰沙盒、分格圖與試試看
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.learning;
const box = page.sandbox;
const { EXAMPLES, NEWCOMERS, nearest, correct } = page.animals;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('從例子學沙盒：小型狗一開始被猜成貓，給到第六個例子才猜對', () => {
  const guesses = [2, 3, 4, 5, 6, 7, 8].map(n => nearest(NEWCOMERS[0], n)[2]);
  assert.deepStrictEqual(guesses, ['貓', '貓', '貓', '貓', '狗', '狗', '狗']);
  assert.match(box.label('add', run(['add'])), /可是它其實是狗$/);
  const full = run(Array(6).fill('add'));
  assert.strictEqual(run(['add'], full).error, 'full');
  assert.strictEqual(run(['swap', 'swap', 'swap'], full).who, 0);
  assert.ok(box.errors.full);
});

test('從例子學：範例程式的答對數跟沙盒一樣；分格圖最後三隻都猜對', () => {
  assert.deepStrictEqual([2, 5, 8].map(n => `${n} examples: ${correct(n)} of 3 correct`).join('\n'), page.code.output);
  assert.deepStrictEqual(CR.replay('ai_intro', 'learning', page.frames).map(f => [f.state.count, f.state.who]), [[3, 0], [4, 0], [5, 0], [6, 0], [6, 1], [6, 2]]);
});

test('從例子學的試試看：離貓比較近', () => {
  const d = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  assert.deepStrictEqual([d([7, 3], [4, 2]), d([7, 3], [7, 7]), d([7, 3], [9, 8])], [10, 16, 29]);
  assert.strictEqual(EXAMPLES.length, 8);
});
