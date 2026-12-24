// tests/classroom-gradient.test.js（node --test）：微積分小教室「偏導數與梯度」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.gradient;
const box = page.sandbox;
const { height, gradient, LIMIT, place } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const partial = (f, x, y, h = 1e-5) => [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)];   // 一次只動一個變數，估兩個偏導數

test('梯度沙盒：寫的梯度跟高度函數對得起來；梯度跟等高線垂直；位置的說法', () => {
  for (let x = -LIMIT; x <= LIMIT; x += 1) for (let y = -LIMIT; y <= LIMIT; y += 1) {
    const [east, north] = gradient(x, y); const [dx, dy] = partial(height, x, y);
    near(east, dx); near(north, dy);
    // 沿著等高線的方向是 (−north, east)：往那邊走一小步，高度幾乎不變
    const len = Math.hypot(east, north);
    if (len > 0) near(height(x - north / len * 1e-4, y + east / len * 1e-4), height(x, y), 1e-6);
  }
  assert.deepStrictEqual([place(2, 1), place(-2, -1), place(3, 0), place(0, -2), place(0, 0)], ['東 2、北 1', '西 2、南 1', '東 3', '南 2', '正中央']);
});

test('梯度沙盒：從東 2、北 1 開始；按鈕走一格，拖曳直接到那一格；出界會說圖只畫到這裡', () => {
  assert.deepStrictEqual(box.init(), { x: 2, y: 1 });
  assert.deepStrictEqual(run(['east', 'north']), { x: 3, y: 2 });
  assert.deepStrictEqual(run(['west', 'south', 'south']), { x: 1, y: -1 });
  assert.deepStrictEqual(run(['east', 'east']), { x: 3, y: 1, error: 'edge' });
  assert.deepStrictEqual(run([['go', -3, 3]]), { x: -3, y: 3 });
  assert.deepStrictEqual(run([['go', -3, 3], 'north']), { x: -3, y: 3, error: 'edge' });
  assert.deepStrictEqual(run([['go', 0, 0], 'start']), { x: 2, y: 1 });
});

test('梯度分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'gradient', page.frames).map(f => f.label), [
    '站在東 2、北 1：高度 6\n往東走的坡度 4，往北走的坡度 4\n梯度 (4, 4)：照紅色箭頭走，上坡最陡',
    '站在東 3：高度 9\n往東走的坡度 6，往北走的坡度 0\n梯度 (6, 0)：照紅色箭頭走，上坡最陡',
    '站在北 2：高度 8\n往東走的坡度 0，往北走的坡度 8\n梯度 (0, 8)：照紅色箭頭走，上坡最陡',
    '站在西 2、南 1：高度 6\n往東走的坡度 −4，往北走的坡度 −4\n梯度 (−4, −4)：照紅色箭頭走，上坡最陡',
    '站在正中央：高度 0\n往東、往北的坡度都是 0\n梯度 (0, 0)：每個方向都是平的，這裡是谷底',
  ]);
});

test('梯度的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual(gradient(2, 1), [4, 4]); assert.strictEqual(Math.hypot(4, 4).toFixed(2), '5.66');   // 例題 1
  const [fx, fy] = partial((x, y) => x * x * y + 3 * y, 2, 1); near(fx, 4); near(fy, 7);                     // 例題 2
  const g = (x, y) => (x - 1) ** 2 + 2 * (y + 2) ** 2; const [gx, gy] = partial(g, 1, -2); near(gx, 0); near(gy, 0); assert.strictEqual(g(1, -2), 0);   // 例題 3
  assert.strictEqual(4 * 1 + 4 * -1, 0);                                                                      // 例題 4：內積是 0
  assert.deepStrictEqual([gradient(1, 2), height(1, 2)], [[2, 8], 9]);                                        // 試試看 1
  const [tx, ty] = partial((x, y) => 3 * x * x * y, 1.5, 2); near(tx, 6 * 1.5 * 2); near(ty, 3 * 1.5 ** 2);   // 試試看 2
  assert.strictEqual(Math.hypot(3, 4), 5); assert.strictEqual(Math.SQRT1_2.toFixed(2), '0.71');               // 試試看 3、常見誤解
  const step = 0.000001; const east = (height(2 + step, 1) - height(2, 1)) / step; const north = (height(2, 1 + step) - height(2, 1)) / step;
  assert.strictEqual(page.code.output, `dh/dx: ${east.toFixed(3)}\ndh/dy: ${north.toFixed(3)}\nsteepest slope: ${Math.sqrt(east * east + north * north).toFixed(3)}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
