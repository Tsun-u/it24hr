// tests/classroom-eigen.test.js（node --test）：線性代數小教室「特徵值與特徵向量」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.eigen;
const box = page.sandbox;
const { MOVES, apply, stretchOf, eigenvalues } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('特徵值：四個變換的特徵值；轉 90 度沒有實數的', () => {
  assert.deepStrictEqual(eigenvalues(MOVES.stretch.m), [2, 1]);
  assert.deepStrictEqual(eigenvalues(MOVES.mix.m), [3, 1]);
  assert.deepStrictEqual(eigenvalues(MOVES.shear.m), [1, 1]);
  assert.strictEqual(eigenvalues(MOVES.rotate.m), null);
  assert.deepStrictEqual(eigenvalues([[4, 1], [2, 3]]), [5, 2]);   // 試試看第 1 題
});

test('特徵向量：被搬動之後還在同一條線上，倍數就是特徵值；同一條線上的都算', () => {
  const m = MOVES.mix.m;
  assert.strictEqual(stretchOf(m, [1, 1]), 3);
  assert.strictEqual(stretchOf(m, [2, 2]), 3);
  assert.strictEqual(stretchOf(m, [1, -1]), 1);
  assert.strictEqual(stretchOf(m, [0, 2]), null);
  assert.strictEqual(stretchOf(MOVES.stretch.m, [0, 2]), 1);
  assert.strictEqual(stretchOf(MOVES.shear.m, [-2, 0]), 1);
  for (let x = -2; x <= 2; x += 1) for (let y = -2; y <= 2; y += 1) if (x || y) assert.strictEqual(stretchOf(MOVES.rotate.m, [x, y]), null);   // 轉 90 度：每個方向都被轉走
});

test('特徵值沙盒：換變換時 v 不變；拖 v 吸到整數格、夾在 −2～2；每個位置的 Av 都還在 −7～7 的圖裡', () => {
  assert.deepStrictEqual(box.init(), { kind: 'stretch', v: [2, 1] });
  assert.deepStrictEqual(run(['mix']), { kind: 'mix', v: [2, 1] });
  assert.deepStrictEqual(run([['drag', 5, -0.6]]).v, [2, -1]);
  for (const { m } of Object.values(MOVES)) for (let x = -2; x <= 2; x += 1) for (let y = -2; y <= 2; y += 1) for (const n of apply(m, [x, y])) assert.ok(Math.abs(n) <= 6);
  assert.strictEqual(box.label(null, run([['drag', 0, 0]])), '橫向拉寬兩倍：v = (0, 0)\n零向量不算特徵向量，把 v 拖離原點');
});

test('特徵值分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('linear', 'eigen', page.frames).map(f => f.label), [
    '斜著拉長：v = (2, 1) 被搬到 Av = (5, 4)\nAv 離開了 v 所在的那條線，v 不是特徵向量',
    '斜著拉長：v = (1, 1) 被搬到 Av = (3, 3)\nAv = 3v：還在同一條線上，v 是特徵向量，特徵值 3',
    '斜著拉長：v = (1, −1) 被搬到 Av = (1, −1)\nAv = 1v：還在同一條線上，v 是特徵向量，特徵值 1',
    '逆時針轉 90 度：v = (1, −1) 被搬到 Av = (1, 1)\nAv 離開了 v 所在的那條線，v 不是特徵向量',
    '往右推斜：v = (1, −1) 被搬到 Av = (0, −1)\nAv 離開了 v 所在的那條線，v 不是特徵向量',
    '往右推斜：v = (2, 0) 被搬到 Av = (2, 0)\nAv = 1v：還在同一條線上，v 是特徵向量，特徵值 1',
  ]);
});

test('特徵值的例題、範例程式和試試看的數字對得起來', () => {
  const [stretch, mix] = [MOVES.stretch.m, MOVES.mix.m];
  assert.deepStrictEqual([apply(stretch, [1, 0]), apply(stretch, [0, 1]), apply(stretch, [1, 1])], [[2, 0], [0, 1], [2, 1]]);
  assert.deepStrictEqual([apply(mix, [1, 1]), apply(mix, [1, -1])], [[3, 3], [1, -1]]);
  let v = [1, 1]; for (let i = 0; i < 5; i += 1) v = apply(mix, v);
  assert.deepStrictEqual(v, [243, 243]);   // 例題 3：連做 5 次
  assert.deepStrictEqual([apply(mix, [1, 0]), apply(mix, [1, 2]), apply(mix, [2, 2])], [[2, 1], [4, 5], [6, 6]]);
  const line = (name, m) => { const found = eigenvalues(m); return found ? `${name}: ${found[0].toFixed(2)} and ${found[1].toFixed(2)}` : `${name}: no real eigenvalues`; };
  assert.strictEqual(page.code.output, [line('[[2, 1], [1, 2]]', mix), line('[[2, 0], [0, 1]]', stretch), line('[[0, -1], [1, 0]]', MOVES.rotate.m)].join('\n'));
});
