// tests/classroom-determinant.test.js（node --test）：線性代數小教室「行列式」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.determinant;
const box = page.sandbox;
const { PRESETS, det, eliminate, round } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} 應該是 ${b}`);

test('行列式沙盒：五顆鈕的行列式是 1、2、1、−1、0', () => {
  assert.deepStrictEqual(Object.keys(PRESETS), ['identity', 'copier', 'shear', 'flip', 'flat']);
  assert.deepStrictEqual(Object.values(PRESETS).map(p => round(det(p.m))), [1, 2, 1, -1, 0]);
  assert.strictEqual(det(box.init().m), 1);
});

test('行列式沙盒：拖箭頭端改矩陣的那一行；拖到兩行同一條線上，行列式是 0', () => {
  const s = run([['drag', 1, 2, 1], ['drag', 2, -2.2, -0.8]]);
  assert.deepStrictEqual(s.m, [[2, -2], [1, -1]]);
  assert.strictEqual(det(s.m), 0);
  assert.strictEqual(box.label(null, s), '你拖出來的變換：e₁ 到 (2, 1)、e₂ 到 (−2, −1)\n行列式 = 2 × (−1) − (−2) × 1 = 0\n整張平面被壓成一條線（或一個點），面積是 0');
  assert.deepStrictEqual(run([['drag', 1, 9, -9]]).m, [[2, 0], [-2, 1]]);   // 夾在 −2～2
  assert.match(box.label(null, run([['drag', 1, 2, 0], ['drag', 2, 1, -1]])), /行列式 = 2 × \(−1\) − 1 × 0 = −2\n面積是原本的 2 倍，而且翻面了$/);
});

test('行列式分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('linear', 'determinant', page.frames).map(f => f.label), [
    '不動：e₁ 到 (1, 0)、e₂ 到 (0, 1)\n行列式 = 1 × 1 − 0 × 0 = 1\n面積跟原本一樣',
    '影印機 141%：e₁ 到 (1.41, 0)、e₂ 到 (0, 1.41)\n行列式 = 1.41 × 1.41 − 0 × 0 = 2\n面積變成原本的 2 倍',
    '往右推斜：e₁ 到 (1, 0)、e₂ 到 (1, 1)\n行列式 = 1 × 1 − 1 × 0 = 1\n面積跟原本一樣',
    '左右鏡射：e₁ 到 (−1, 0)、e₂ 到 (0, 1)\n行列式 = (−1) × 1 − 0 × 0 = −1\n面積跟原本一樣，但是翻面了',
    '壓扁：e₁ 到 (2, 1)、e₂ 到 (1, 0.5)\n行列式 = 2 × 0.5 − 1 × 1 = 0\n整張平面被壓成一條線（或一個點），面積是 0',
  ]);
});

test('行列式的例題、內文、範例程式和試試看的數字對得起來；消去法算的跟 ad − bc 一樣', () => {
  near(det([[1.41, 0], [0, 1.41]]), 1.9881);
  assert.strictEqual(det([[1, 2], [3, 4]]), -2);
  assert.strictEqual(det([[2, 6], [1, 3]]), 0);   // 例題 3：k = 6
  assert.strictEqual(det([[2, 4], [1, 2]]), 0);
  assert.strictEqual(det([[2, 0], [0, 2]]), 4);   // 兩個單位矩陣相加
  assert.strictEqual(det([[4, 2], [1, 3]]), 10);
  for (const m of [[[1.41, 0], [0, 1.41]], [[1, 2], [3, 4]], [[4, 2], [1, 3]], [[0, 1], [1, 0]], [[2, 4], [1, 2]]]) near(eliminate(m), det(m));
  const cube = [[2, 0, 1], [1, 3, 2], [1, 1, 4]];
  near(eliminate(cube), 2 * (3 * 4 - 2 * 1) - 0 * (1 * 4 - 2 * 1) + 1 * (1 * 1 - 3 * 1));   // 沿第一列展開
  const line = (name, m) => `${name}: ${eliminate(m).toFixed(2)}`;
  assert.strictEqual(page.code.output, [line('copier', [[1.41, 0], [0, 1.41]]), line('flip and stretch', [[1, 2], [3, 4]]), line('3 by 3', cube)].join('\n'));
  // AB 的行列式是兩個行列式相乘
  const A = [[1, 2], [3, 4]], B = [[4, 2], [1, 3]];
  const AB = A.map(row => [0, 1].map(j => row[0] * B[0][j] + row[1] * B[1][j]));
  assert.strictEqual(det(AB), det(A) * det(B));
});
