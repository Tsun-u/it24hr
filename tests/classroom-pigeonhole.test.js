// tests/classroom-pigeonhole.test.js（node --test）：離散數學小教室「鴿籠原理」頁的格子沙盒、分格圖、例題與範例程式的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.pigeonhole;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('鴿籠沙盒：盡量分開放，前四個一格一個，第五個一定擠', () => {
  const four = run(Array(4).fill('spread'));
  assert.deepStrictEqual(four.holes, [1, 1, 1, 1]);
  assert.match(box.label('spread', four), /4 個東西、4 個格子：還可以一格一個$/);
  const five = run(['spread'], four);
  assert.strictEqual(box.label('spread', five), '第 5 個放進第 1 格，最多的一格有 2 個\n5 個東西、4 個格子：不管怎麼放，一定有一格至少 2 個');
});

test('鴿籠沙盒：第九個盡量分開放也一定有一格 3 個，放滿之後不再放', () => {
  const nine = run(Array(9).fill('spread'));
  assert.deepStrictEqual(nine.holes, [3, 2, 2, 2]);
  assert.match(box.label('spread', nine), /9 個東西、4 個格子：不管怎麼放，一定有一格至少 3 個$/);
  const more = run(['spread'], nine);
  assert.strictEqual(more.error, 'full');
  assert.deepStrictEqual(more.holes, nine.holes);
});

test('鴿籠沙盒：疊在同一格，東西還沒比格子多就擠了', () => {
  const two = run(['pile', 'pile']);
  assert.deepStrictEqual(two.holes, [2, 0, 0, 0]);
  assert.match(box.label('pile', two), /2 個還不保證會擠，可是這種放法已經擠了$/);
});

test('鴿籠分格圖：五格，最後一格是第五個東西', () => {
  const frames = CR.replay('discrete', 'pigeonhole', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.holes.reduce((a, b) => a + b, 0)), [1, 2, 3, 4, 5]);
  assert.match(frames.at(-1).label, /一定有一格至少 2 個$/);
});

test('鴿籠頁：例題、總結和範例程式的數字都是「每格差一個，再多一個」', () => {
  assert.strictEqual(page.worstCase(2, 2), 3);
  assert.strictEqual(page.worstCase(3, 3), 7);
  assert.strictEqual(page.worstCase(12, 2), 13);
  assert.strictEqual(page.worstCase(4, 2), 5);       // 試試看第 2 題
  assert.strictEqual(page.worstCase(366, 2), 367);   // 用途和常見誤解的同一天生日
  assert.strictEqual(page.code.output, '2 colors, 2 of a kind: 3\n3 colors, 3 of a kind: 7\n12 months, 2 in the same month: 13');
  assert.match(page.summary, /^三隻。/);
  assert.match(page.examples[1].answer, /^至少 7 隻。/);
});
