// tests/classroom-inverse.test.js（node --test）：線性代數小教室「反矩陣」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.inverse;
const box = page.sandbox;
const { MOVES, SHAPE, apply, multiply, det, inverse, shown } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const I = [[1, 0], [0, 1]];

test('反矩陣：乘回去是單位矩陣（左右都是）；行列式是 0 就沒有', () => {
  for (const { m } of Object.values(MOVES)) {
    if (det(m) === 0) { assert.strictEqual(inverse(m), null); continue; }
    assert.deepStrictEqual(multiply(inverse(m), m), I);
    assert.deepStrictEqual(multiply(m, inverse(m)), I);
  }
  assert.deepStrictEqual(Object.keys(MOVES).filter(k => !inverse(MOVES[k].m)), ['flat']);
});

test('反矩陣沙盒：倒回去之後圖形回到原位；壓扁倒不回去；倒過了再按會說已經倒回去', () => {
  assert.deepStrictEqual(box.init(), { kind: 'shear', undone: false });
  const back = run(['undo']);
  for (const p of SHAPE) assert.deepStrictEqual(apply(shown(back), p), p);
  assert.deepStrictEqual(run(['undo', 'undo']), { kind: 'shear', undone: true, error: 'done' });
  assert.deepStrictEqual(run(['flat', 'undo']), { kind: 'flat', undone: false, error: 'stuck' });
  assert.deepStrictEqual(run(['undo', 'rotate']), { kind: 'rotate', undone: false });
  assert.deepStrictEqual(box.apply(run(['flat', 'undo']), 'scale'), { kind: 'scale', undone: false });
});

test('反矩陣分格圖：五格的圖說；每一格的 L 形都還在 −5～5 的圖裡', () => {
  const frames = CR.replay('linear', 'inverse', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '往右推斜：e₁ 到 (1, 0)、e₂ 到 (1, 1)，行列式 1',
    '再做反矩陣：e₁ 到 (1, 0)、e₂ 到 (−1, 1)\n兩個接著做，每個點都回到原位',
    '放大兩倍：e₁ 到 (2, 0)、e₂ 到 (0, 2)，行列式 4',
    '再做反矩陣：e₁ 到 (0.5, 0)、e₂ 到 (0, 0.5)\n兩個接著做，每個點都回到原位',
    '壓扁：e₁ 到 (2, 1)、e₂ 到 (1, 0.5)，行列式 0\n不同的點被壓到同一個位置',
  ]);
  for (const f of frames) for (const p of SHAPE) for (const n of apply(shown(f.state), p)) assert.ok(Math.abs(n) <= 4.5);
});

test('反矩陣的例題、範例程式和試試看的數字對得起來', () => {
  const A = [[2, 1], [1, 1]];
  assert.deepStrictEqual(inverse(A), [[1, -1], [-1, 2]]);
  assert.deepStrictEqual(apply(inverse(A), [5, 3]), [2, 1]);
  const B = [[2, 4], [1, 2]];
  assert.strictEqual(inverse(B), null);
  assert.deepStrictEqual(apply(B, [2, 0]), apply(B, [0, 1]));
  assert.deepStrictEqual(apply(B, [2, 0]), [4, 2]);
  assert.strictEqual(page.code.output, 'inverse = [[1, -1], [-1, 2]]\nx = 2, y = 1\n[[2, 4], [1, 2]] has no inverse');
  assert.deepStrictEqual(inverse([[3, 1], [5, 2]]), [[2, -1], [-5, 3]]);
  assert.deepStrictEqual([[[0, 1], [1, 0]], [[1, 2], [2, 4]], [[1, 2], [0, 1]], [[-1, 0], [0, -1]]].map(m => inverse(m) === null), [false, true, false, false]);
  // (AB) 的反矩陣是 B 的反矩陣乘 A 的反矩陣
  const C = [[3, 1], [5, 2]];
  assert.deepStrictEqual(inverse(multiply(A, C)), multiply(inverse(C), inverse(A)));
});
