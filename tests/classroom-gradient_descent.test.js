// tests/classroom-gradient_descent.test.js（node --test）：微積分小教室「梯度下降」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.gradient_descent;
const box = page.sandbox;
const { height, gradient, START, RATES, MAX_STEPS, EDGE, stepFrom } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const last = (s) => s.path[s.path.length - 1];
const heights = (s) => s.path.map(p => height(...p));

test('梯度下降沙盒：一步是往梯度的反方向走「學習率 × 梯度」；三種步伐的走法', () => {
  const [x, y] = stepFrom([3, 2], 0.2); near(x, 1.8); near(y, 0.4);
  assert.deepStrictEqual(gradient(3, 2), [6, 8]);
  const good = heights(run(['step', 'step', 'step', 'step', 'step']));
  for (let i = 1; i < good.length; i += 1) assert.ok(good[i] < good[i - 1], '步伐剛好：每一步都往下');
  assert.ok(good[5] < 0.1);
  const small = heights(run([['walk', 'small', MAX_STEPS]]));
  for (let i = 1; i < small.length; i += 1) assert.ok(small[i] < small[i - 1], '步伐太小：每一步都往下');
  assert.ok(small[MAX_STEPS] > 4, '步伐太小：走滿了還離谷底很遠');
  const big = heights(run([['walk', 'big', 3]]));
  assert.ok(big[1] < big[0] && big[2] > big[1] && big[3] > big[0], '步伐太大：三步之後比出發的地方還高');
});

test('梯度下降沙盒：換步伐回到出發點；走滿會說換一種步伐；步伐太大會說下一步走出地圖', () => {
  assert.deepStrictEqual(box.init(), { rate: 'good', path: [START] });
  assert.strictEqual(run(['step', 'step']).path.length, 3);
  assert.deepStrictEqual(run(['step', 'step', 'small']), { rate: 'small', path: [START] });
  assert.deepStrictEqual(run(['step', 'start']), { rate: 'good', path: [START] });
  const full = run(Array(MAX_STEPS + 1).fill('step')); assert.strictEqual(full.error, 'enough'); assert.strictEqual(full.path.length, MAX_STEPS + 1);
  const lost = run(['big', ...Array(MAX_STEPS).fill('step')]); assert.strictEqual(lost.error, 'lost');
  assert.strictEqual(lost.path.length, 6); assert.ok(lost.path.every(([x, y]) => Math.abs(x) <= EDGE && Math.abs(y) <= EDGE));   // 走了五步，第六步會出界
  const before = run(['step']); const kept = JSON.stringify(before); run(['step'], before); assert.strictEqual(JSON.stringify(before), kept);   // 不改到上一個狀態
});

test('梯度下降分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'gradient_descent', page.frames).map(f => f.label), [
    '站在 (3, 2)，高度 17\n梯度 (6, 8)，往反方向走\n步伐 0.2：越近谷底坡越緩，步子跟著變小',
    '第 1 步走到 (1.8, 0.4)\n高度從 17 降到 3.56\n步伐 0.2：越近谷底坡越緩，步子跟著變小',
    '第 2 步走到 (1.08, 0.08)\n高度從 3.56 降到 1.18\n步伐 0.2：越近谷底坡越緩，步子跟著變小',
    '第 3 步走到 (0.65, 0.02)\n高度從 1.18 降到 0.42\n步伐 0.2：越近谷底坡越緩，步子跟著變小',
    '第 3 步走到 (2.65, 1.56)\n高度從 13.38 降到 11.9\n步伐 0.02：方向對，但一步只走一點點',
    '第 3 步走到 (0, −3.46)\n高度從 16.59 升到 23.89\n步伐 0.55：跨過谷底，落在對面更高的地方',
  ]);
});

test('梯度下降的例題、試試看和範例程式的數字對得起來', () => {
  near(height(1.8, 0.4), 3.56); assert.strictEqual(height(3, 2), 17);                                   // 例題 1
  const walk1 = (x, rate, n) => Array.from({ length: n }, () => (x -= rate * 2 * x));                    // f(x) = x² 走 n 步
  walk1(4, 0.1, 3).forEach((x, k) => near(x, [3.2, 2.56, 2.048][k]));                                    // 例題 2
  walk1(4, 1.1, 3).forEach((x, k) => near(x, [-4.8, 5.76, -6.912][k]));                                  // 例題 3
  near(walk1(4, 1, 1)[0], -4); near(walk1(7, 0.5, 1)[0], 0);                                             // 例題 3 的來回、例題 4
  const [x, y] = stepFrom([2, 1], 0.25); near(x, 1); near(y, 0); assert.deepStrictEqual([height(2, 1), height(1, 0)], [6, 1]);   // 試試看 1
  near(walk1(3, 0.1, 1)[0], 2.4);                                                                        // 試試看 2
  let px = 3; let py = 2; const lines = [`step 0: x = ${px.toFixed(4)}, y = ${py.toFixed(4)}, height = ${height(px, py).toFixed(4)}`];
  for (let step = 1; step <= 5; step += 1) { const east = 2 * px; const north = 4 * py; px -= 0.2 * east; py -= 0.2 * north; lines.push(`step ${step}: x = ${px.toFixed(4)}, y = ${py.toFixed(4)}, height = ${height(px, py).toFixed(4)}`); }
  assert.strictEqual(page.code.output, lines.join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review'); assert.deepStrictEqual(RATES, { small: 0.02, good: 0.2, big: 0.55 });
});
