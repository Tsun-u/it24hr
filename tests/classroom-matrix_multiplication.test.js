// tests/classroom-matrix_multiplication.test.js（node --test）：線性代數小教室「矩陣乘法」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.matrix_multiplication;
const box = page.sandbox;
const { MOVES, PAIRS, SHAPE, apply, multiply, combined, commutes } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const R = MOVES.rotate.m, M = MOVES.reflect.m;

test('矩陣乘法：乘積作用在一個點上，等於先做右邊再做左邊', () => {
  for (const p of SHAPE) assert.deepStrictEqual(apply(multiply(M, R), p), apply(M, apply(R, p)));
  assert.deepStrictEqual(multiply(M, R), [[0, 1], [1, 0]]);
  assert.deepStrictEqual(multiply(R, M), [[0, -1], [-1, 0]]);
  assert.deepStrictEqual(multiply(R, M), multiply(M, R).map(row => row.map(v => 0 - v)));   // 兩種順序差半圈
});

test('矩陣乘法沙盒：從先轉再鏡射開始；交換先後換的是哪個先做，換組會回到沒交換', () => {
  assert.deepStrictEqual(combined(box.init()), multiply(M, R));
  assert.deepStrictEqual(combined(run(['swap'])), multiply(R, M));
  assert.deepStrictEqual(run(['swap', 'shearturn']), { pair: 'shearturn', swapped: false });
  assert.deepStrictEqual(run(['swap', 'swap']), box.init());
});

test('矩陣乘法沙盒：三組裡只有「轉 90 度＋放大」換順序結果一樣', () => {
  assert.deepStrictEqual(Object.keys(PAIRS).filter(commutes), ['turnscale']);
  assert.deepStrictEqual(combined(run(['turnscale'])), combined(run(['turnscale', 'swap'])));
});

test('矩陣乘法分格圖：六格的圖說；每一格的 L 形都還在 −5～5 的圖裡', () => {
  const frames = CR.replay('linear', 'matrix_multiplication', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '先逆時針轉 90 度，再左右鏡射\n合起來：e₁ 到 (0, 1)、e₂ 到 (1, 0)\n換個順序，結果不一樣',
    '先左右鏡射，再逆時針轉 90 度\n合起來：e₁ 到 (0, −1)、e₂ 到 (−1, 0)\n換個順序，結果不一樣',
    '先往右推斜，再逆時針轉 90 度\n合起來：e₁ 到 (0, 1)、e₂ 到 (−1, 1)\n換個順序，結果不一樣',
    '先逆時針轉 90 度，再往右推斜\n合起來：e₁ 到 (1, 1)、e₂ 到 (−1, 0)\n換個順序，結果不一樣',
    '先逆時針轉 90 度，再放大兩倍\n合起來：e₁ 到 (0, 2)、e₂ 到 (−2, 0)\n這一組換順序，結果一樣',
    '先放大兩倍，再逆時針轉 90 度\n合起來：e₁ 到 (0, 2)、e₂ 到 (−2, 0)\n這一組換順序，結果一樣',
  ]);
  for (const f of frames) for (const p of SHAPE) for (const n of apply(combined(f.state), p)) assert.ok(Math.abs(n) <= 4);
});

test('矩陣乘法的例題、範例程式和試試看的數字對得起來', () => {
  assert.deepStrictEqual(multiply([[0, 1], [-1, 0]], R), [[1, 0], [0, 1]]);   // 例題 3：順時針轉回去
  assert.strictEqual(page.code.output, `flip after turn = ${JSON.stringify(multiply(M, R)).replace(/,/g, ', ')}\nturn after flip = ${JSON.stringify(multiply(R, M)).replace(/,/g, ', ')}`);
  const A = [[1, 2], [0, 1]], B = [[3, 0], [1, 2]];
  assert.deepStrictEqual(multiply(A, B), [[5, 4], [1, 2]]);
  assert.deepStrictEqual(multiply(B, A), [[3, 6], [1, 4]]);
  const first = page.tryit[0];
  assert.ok(first.options[first.answer].includes('5 & 4 \\\\ 1 & 2'));
  assert.ok(first.options[1].includes('3 & 6 \\\\ 1 & 4'));
});

test('矩陣乘法的 L 形不對稱：每一組做完之後都跟原本的樣子不重疊，兩種順序的結果也不重疊（換順序一樣的那組除外）', () => {
  const key = (m) => SHAPE.map(p => apply(m, p).join(',')).sort().join(' ');
  const original = key([[1, 0], [0, 1]]);
  for (const pair of Object.keys(PAIRS)) {
    const [one, other] = [combined({ pair, swapped: false }), combined({ pair, swapped: true })];
    assert.notStrictEqual(key(one), original, pair);
    assert.notStrictEqual(key(other), original, pair);
    assert.strictEqual(key(one) === key(other), commutes(pair), pair);
  }
});
