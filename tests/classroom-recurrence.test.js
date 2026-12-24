// tests/classroom-recurrence.test.js（node --test）：離散數學小教室「遞迴關係」頁的展開沙盒、分格圖與內文的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.recurrence;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { byRecurrence, byFormula, compound } = page.numbers;

test('遞迴關係沙盒：一項一項算是 1、3、7、15、31、63、127，到第 7 項為止', () => {
  assert.deepStrictEqual([1, 2, 3, 4, 5, 6, 7].map(byRecurrence), [1, 3, 7, 15, 31, 63, 127]);
  const end = run(Array(6).fill('next'));
  assert.strictEqual(end.n, 7);
  const more = run(['next'], end);
  assert.deepStrictEqual([more.n, more.error], [7, 'end']);
});

test('遞迴關係沙盒：說明寫出代進去的那一步；公式那一列打開時多一行', () => {
  assert.strictEqual(box.label('next', run(['next', 'next'])), 'T(3) = 2 × T(2) + 1 = 2 × 3 + 1 = 7');
  assert.strictEqual(box.label('next', run(['formula', 'next', 'next'])), 'T(3) = 2 × T(2) + 1 = 2 × 3 + 1 = 7\n公式：2 的 3 次方減 1 = 8 - 1 = 7');
  assert.match(box.label('formula', run(['next', 'formula'])), /到第 2 項為止，兩列每一格都一樣$/);
});

test('遞迴關係分格圖：展開三項、打開公式、再展開一項', () => {
  const frames = CR.replay('discrete', 'recurrence', page.frames);
  assert.deepStrictEqual(frames.map(f => [f.state.n, f.state.formula]), [[2, false], [3, false], [4, false], [4, true], [5, true]]);
});

test('遞迴關係頁：公式和遞迴關係每一項都一樣；定存 30 年和範例程式的輸出', () => {
  for (let n = 1; n <= 20; n += 1) assert.strictEqual(byRecurrence(n), byFormula(n));
  assert.ok(byFormula(20) > 1000000);                               // 常見誤解：n = 20 超過一百萬
  assert.strictEqual(Math.round(compound(100000, 0.02, 30)), 181136);
  assert.ok(Math.abs(1.02 ** 30 - 1.8114) < 0.00005);                // 例題 1 寫的 1.8114
  assert.strictEqual(page.code.output, 'T(10) = 1023, T(n) = 2^n - 1 for n = 1..20: yes\nafter 30 years: 181136');
});
