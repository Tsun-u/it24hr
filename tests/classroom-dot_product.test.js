// tests/classroom-dot_product.test.js（node --test）：線性代數小教室「內積、正交與投影」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.dot_product;
const box = page.sandbox;
const { PRESETS, dot, length, project } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const sub = (u, v) => u.map((x, i) => x - v[i]);

test('內積沙盒：四顆鈕的內積是正、正、0、負；投影減掉之後剩下的部分跟 b 垂直', () => {
  assert.deepStrictEqual(Object.values(PRESETS).map(p => dot(p.a, p.b)), [12, 10, 0, -12]);
  for (const { a, b } of Object.values(PRESETS)) assert.ok(Math.abs(dot(sub(a, project(a, b)), b)) < 1e-9);
  assert.deepStrictEqual(project(PRESETS.same.a, PRESETS.same.b), PRESETS.same.a);   // 同方向：影子就是自己
  assert.deepStrictEqual(box.init(), { a: [4, 3], b: [3, 0] });
});

test('內積沙盒：拖箭頭端吸到整數格、夾在 −4～4；b 拖到原點時不投影', () => {
  assert.deepStrictEqual(run([['drag', 'a', 9, -2.4]]), { a: [4, -2], b: [3, 0] });
  assert.strictEqual(box.label(null, run([['drag', 'b', 0, 0]])), 'a · b = 4 × 0 + 3 × 0 = 0\nb 沒有方向，沒辦法投影');
  assert.strictEqual(box.label(null, run([['drag', 'a', 1, 3], ['drag', 'b', 2, 2]])), 'a · b = 1 × 2 + 3 × 2 = 8\na 在 b 上的投影是 (2, 2)，長度 2.83\n內積是正的：影子落在 b 的方向上');
});

test('內積分格圖：四格的圖說', () => {
  assert.deepStrictEqual(CR.replay('linear', 'dot_product', page.frames).map(f => f.label), [
    'a · b = 4 × 3 + 3 × 0 = 12\na 在 b 上的投影是 (4, 0)，長度 4\n內積是正的：影子落在 b 的方向上',
    'a · b = 2 × 4 + 1 × 2 = 10\na 在 b 上的投影是 (2, 1)，長度 2.24\n內積是正的：影子落在 b 的方向上',
    'a · b = (−2) × 4 + 4 × 2 = 0\na 在 b 上的投影是 (0, 0)，長度 0\n內積是 0：兩枝垂直，a 在 b 的方向上沒有影子',
    'a · b = (−3) × 4 + 1 × 0 = −12\na 在 b 上的投影是 (−3, 0)，長度 3\n內積是負的：影子落在 b 的反方向',
  ]);
});

test('內積的例題、內文、範例程式和試試看的數字對得起來', () => {
  assert.strictEqual(dot([4, 3], [1, 0]), 4);
  assert.strictEqual(length([4, 3]), 5);
  assert.deepStrictEqual(project([3, 4], [2, 1]), [4, 2]);
  assert.deepStrictEqual(sub([3, 4], [4, 2]), [-1, 2]);
  assert.strictEqual(dot([-1, 2], [2, 1]), 0);
  assert.strictEqual(dot([2, 6], [3, -1]), 0);
  assert.strictEqual(dot([2, 3], [3, -2]), 0);
  assert.strictEqual(dot([1, 0], [100, 100]), 100);
  assert.strictEqual(dot([1, 2, 3], [4, -5, 6]), 12);
  assert.deepStrictEqual(project([2, 6], [3, 0]), [2, 0]);
  assert.deepStrictEqual([dot([1, 1], [1, 2]), dot([2, 0], [1, 1]), dot([1, 2], [2, 4])], [3, 2, 10]);
  assert.strictEqual(page.code.output, 'F . d = 4\nshare of force = 0.80\nprojection = (4.00, 2.00)');
});
