// tests/classroom-linear_transformation.test.js（node --test）：線性代數小教室「線性變換與矩陣」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.linear_transformation;
const box = page.sandbox;
const { PRESETS, SAMPLE, column, apply } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('線性變換沙盒：從不動開始；每顆鈕換成那個變換的矩陣，矩陣的兩行是 e₁、e₂ 的新位置', () => {
  assert.deepStrictEqual(box.init().m, [[1, 0], [0, 1]]);
  assert.deepStrictEqual(box.ops.map(o => o.op), ['identity', 'rotate', 'scale', 'shear', 'reflect']);
  const m = run(['rotate']).m;
  assert.deepStrictEqual([column(m, 1), column(m, 2)], [[0, 1], [-1, 0]]);
  assert.deepStrictEqual(apply(m, [1, 0]), column(m, 1));
  assert.deepStrictEqual(apply(m, [0, 1]), column(m, 2));
});

test('線性變換沙盒：拖 e₁ 或 e₂ 的箭頭端只改矩陣的那一行，吸到整數格、夾在 −2～2', () => {
  const s = run(['shear', ['drag', 1, 2.4, -9]]);
  assert.deepStrictEqual([column(s.m, 1), column(s.m, 2)], [[2, -2], [1, 1]]);
  const t = run([['drag', 2, -1, 2]]);
  assert.deepStrictEqual(t.m, [[1, -1], [0, 2]]);
  assert.match(box.label(null, t), /^你拖出來的變換：e₁ 到 \(1, 0\)、e₂ 到 \(−1, 2\)\n\(2, 1\) 被搬到 2 × \(1, 0\) \+ 1 × \(−1, 2\) = \(1, 2\)$/);
  assert.match(box.label(null, run([['drag', 1, 0, 1], ['drag', 2, -1, 0]])), /^逆時針轉 90 度/);   // 拖成跟某顆鈕一樣的矩陣，就叫那個名字
});

test('線性變換分格圖：五格的圖說，(2, 1) 的去向是 2 倍的第一行加 1 倍的第二行', () => {
  const labels = CR.replay('linear', 'linear_transformation', page.frames).map(f => f.label);
  assert.deepStrictEqual(labels, [
    '不動：e₁ 到 (1, 0)、e₂ 到 (0, 1)\n(2, 1) 被搬到 2 × (1, 0) + 1 × (0, 1) = (2, 1)',
    '逆時針轉 90 度：e₁ 到 (0, 1)、e₂ 到 (−1, 0)\n(2, 1) 被搬到 2 × (0, 1) + 1 × (−1, 0) = (−1, 2)',
    '放大兩倍：e₁ 到 (2, 0)、e₂ 到 (0, 2)\n(2, 1) 被搬到 2 × (2, 0) + 1 × (0, 2) = (4, 2)',
    '往右推斜：e₁ 到 (1, 0)、e₂ 到 (1, 1)\n(2, 1) 被搬到 2 × (1, 0) + 1 × (1, 1) = (3, 1)',
    '左右鏡射：e₁ 到 (−1, 0)、e₂ 到 (0, 1)\n(2, 1) 被搬到 2 × (−1, 0) + 1 × (0, 1) = (−2, 1)',
  ]);
  for (const { m } of Object.values(PRESETS)) for (const n of apply(m, SAMPLE)) assert.ok(Math.abs(n) <= 4);   // 都還在 −5～5 的圖裡
});

test('線性變換的例題、範例程式和試試看的數字對得起來', () => {
  assert.deepStrictEqual(apply(PRESETS.shear.m, [2, 3]), [5, 3]);
  assert.deepStrictEqual(apply(PRESETS.rotate.m, [3, 2]), [-2, 3]);
  assert.deepStrictEqual(apply([[2, -1], [1, 1]], [2, 1]), [3, 3]);
  assert.strictEqual(page.code.output, 'rotate (3, 2) -> (-2, 3)\nshear (2, 3) -> (5, 3)');
  const [first, second] = page.tryit;
  assert.strictEqual(first.options[first.answer], `$(${apply([[3, 0], [1, 2]], [1, 2]).join(', ')})$`);
  assert.ok(second.options[second.answer].includes('-1 & 0 \\\\ 0 & 1'));
  assert.deepStrictEqual(PRESETS.reflect.m, [[-1, 0], [0, 1]]);
});
