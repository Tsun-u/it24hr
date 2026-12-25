// tests/classroom-vector.test.js（node --test）：線性代數小教室「向量」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.vector;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('向量沙盒：從 a = (3, 1)、b = (1, 2) 相加開始；拖箭頭端會吸到整數格、夾在 −3～3', () => {
  assert.deepStrictEqual(box.init(), { a: [3, 1], b: [1, 2], view: 'sum', k: 1 });
  assert.deepStrictEqual(run([['drag', 'b', -1.6, 2.4]]).b, [-2, 2]);
  assert.deepStrictEqual(run([['drag', 'a', 9, -9]]).a, [3, -3]);
  assert.deepStrictEqual(run([['drag', 'a', 2, 2]]).b, [1, 2]);   // 拖 a 不動到 b
});

test('向量沙盒：說明照現在看的是相加還是伸縮來寫，拖完也是', () => {
  assert.strictEqual(box.label(null, box.init()), 'a + b = (3, 1) + (1, 2) = (4, 3)\n相加：先走 a，再接著走 b，各格的數字分開加');
  const dragged = run([['drag', 'b', -3, 1]]);
  assert.strictEqual(box.label(null, dragged), 'a + b = (3, 1) + (−3, 1) = (0, 2)\n相加：先走 a，再接著走 b，各格的數字分開加');
  assert.strictEqual(box.label(null, run([['scale', 0.5]])), '½a = ½ × (3, 1) = (1.5, 0.5)\n伸縮：方向不變，長度剩一半');
  assert.strictEqual(box.label(null, run([['drag', 'a', -2, 0], ['show', 'one']])), 'a = (−2, 0)：往左 2 格');
  assert.strictEqual(box.label(null, run([['drag', 'a', 0, 0], ['show', 'one']])), 'a = (0, 0)：留在原地');
});

test('向量分格圖：一枝、兩枝、相加、乘 2、乘 −1', () => {
  assert.deepStrictEqual(CR.replay('linear', 'vector', page.frames).map(f => f.label), [
    'a = (3, 1)：往右 3 格、往上 1 格',
    'a = (3, 1)、b = (1, 2)',
    'a + b = (3, 1) + (1, 2) = (4, 3)\n相加：先走 a，再接著走 b，各格的數字分開加',
    '2a = 2 × (3, 1) = (6, 2)\n伸縮：方向不變，長度變 2 倍',
    '−a = −1 × (3, 1) = (−3, −1)\n伸縮：乘負數，方向反過來',
  ]);
});

test('向量沙盒的每顆鈕按下去，箭頭都還在圖的範圍裡', () => {
  const { add, times } = page.math;
  for (const a of [[3, 3], [-3, -3]]) for (const { op } of box.ops) {
    const s = run([['drag', 'a', ...a], ['drag', 'b', ...a], op]);
    for (const n of [...add(s.a, s.b), ...times(s.k, s.a)]) assert.ok(Math.abs(n) <= 6);
  }
});

test('向量的例題、範例程式和內文的數字對得起來', () => {
  const { add, times, length } = page.math;
  assert.strictEqual(length([-16, 12]), 20);
  assert.deepStrictEqual(times(3, [-16, 12]), [-48, 36]);
  assert.strictEqual(length([-48, 36]), 60);
  assert.deepStrictEqual(add([3, 1], [1, 2]), [4, 3]);
  assert.strictEqual(length([4, 3]), 5);
  assert.strictEqual(page.code.output, 'a + b = (4, 3)\n2a = (6, 2)\n|a + b| = 5.00');
  assert.ok(Math.abs(length([3, 1]) - 3.16) < 0.005 && Math.abs(length([1, 2]) - 2.24) < 0.005);   // 常見誤解裡的 3.16、2.24、5.40
  assert.ok(Math.abs(length([3, 1]) + length([1, 2]) - 5.40) < 0.005);
});

test('向量的試試看：答案算得出來', () => {
  const { add, times, length } = page.math;
  const [sum, len, opposite] = page.tryit;
  assert.strictEqual(sum.options[sum.answer], `$(${add([2, -1], [-3, 4]).join(', ')})$`);
  assert.strictEqual(len.options[len.answer], `$${length([6, 8])}$`);
  assert.strictEqual(opposite.options[opposite.answer], `$(${times(-3, [2, 1]).join(', ')})$`);
});
