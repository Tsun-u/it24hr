// tests/classroom-rank.test.js（node --test）：線性代數小教室「秩與零空間」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.rank;
const box = page.sandbox;
const { PRESETS, rank, nullity, columnDirection, nullDirection } = page.math;
const apply = (m, v) => m.map(row => row.reduce((sum, a, i) => sum + a * v[i], 0));

test('秩沙盒：四個變換的秩是 2、1、1、0；秩加零度都是 2', () => {
  assert.deepStrictEqual(Object.values(PRESETS).map(p => rank(p.m)), [2, 1, 1, 0]);
  for (const { m } of Object.values(PRESETS)) assert.strictEqual(rank(m) + nullity(m), 2);
  assert.deepStrictEqual(box.init(), { kind: 'full' });
  assert.deepStrictEqual(box.apply(box.init(), 'zero'), { kind: 'zero' });
});

test('秩是 1 的變換：零空間方向的點被搬到原點，每個輸出都在行空間的方向上', () => {
  for (const kind of ['flat', 'diagonal']) {
    const { m } = PRESETS[kind]; const out = columnDirection(m);
    assert.deepStrictEqual(apply(m, nullDirection(m)), [0, 0]);
    for (const v of [[1, 0], [0, 1], [3, -2]]) { const [x, y] = apply(m, v); assert.strictEqual(x * out[1], y * out[0]); }
  }
  assert.deepStrictEqual(nullDirection(PRESETS.flat.m), [-2, 1]);
  assert.deepStrictEqual(columnDirection(PRESETS.flat.m), [2, 1]);
});

test('秩分格圖：四格的圖說', () => {
  assert.deepStrictEqual(CR.replay('linear', 'rank', page.frames).map(f => f.label), [
    '沒有壓扁：秩 2，輸出還是整個平面\n零空間只有原點：只有 (0, 0) 被搬到原點\n秩 2 + 零度 0 = 2',
    '壓成一條線：秩 1，輸出只剩 (2, 1) 方向的一條線\n零空間是一條線：(−2, 1) 的倍數都被搬到原點\n秩 1 + 零度 1 = 2',
    '換一條線壓：秩 1，輸出只剩 (1, 1) 方向的一條線\n零空間是一條線：(−1, 1) 的倍數都被搬到原點\n秩 1 + 零度 1 = 2',
    '全部壓到原點：秩 0，輸出只剩原點\n零空間是整個平面：每個點都被搬到原點\n秩 0 + 零度 2 = 2',
  ]);
});

test('秩的例題、範例程式和試試看的數字對得起來', () => {
  const orders = [[1, 1, 1], [2, 1, 3], [3, 2, 4]];
  assert.deepStrictEqual(orders[2], orders[0].map((v, i) => v + orders[1][i]));   // 第三天是前兩天相加
  assert.strictEqual(105 + 215, 320);
  assert.deepStrictEqual([rank(orders), nullity(orders)], [2, 1]);
  assert.deepStrictEqual(apply(orders, [-2, 1, 1]), [0, 0, 0]);   // 例題 2：零空間
  assert.deepStrictEqual([rank([...orders, [1, 0, 0]]), rank([...orders, [1, 2, 0]])], [3, 2]);   // 例題 3
  assert.deepStrictEqual([1, 2, 0], orders[0].map((v, i) => 3 * v - orders[1][i]));
  assert.strictEqual(page.code.output, 'three days: rank = 2, nullity = 1\none more order: rank = 3, nullity = 0');
  assert.strictEqual(rank([[1, 2], [2, 4]]), 1);
  assert.strictEqual(rank([[1, 1], [1, 1]]), 1);
  assert.strictEqual(rank([[1, 0, 2, 0, 1], [0, 1, 3, 0, 1], [0, 0, 0, 1, 1]]), 3);   // 3 列 5 行、秩 3，零度 2
});
