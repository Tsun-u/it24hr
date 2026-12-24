// tests/classroom-differentiation_rules.test.js（node --test）：微積分小教室「微分公式」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.differentiation_rules;
const box = page.sandbox;
const { GROW, SECONDS, SIDES, WINDOWS, RATE, parts, added, rate, exact } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);

test('微分公式沙盒：多出來的面積 = 兩條邊 + 角落，而且等於新面積減舊面積；除下來越來越靠近公式的答案', () => {
  for (const kind of ['square', 'rect']) for (const size of [0, 1]) {
    const gaps = GROW.map((_, step) => {
      const s = { kind, size, step }; const { u, v, du, dv } = parts(s); const a = added(s);
      near(a.total, (u + du) * (v + dv) - u * v); near(a.strips + a.corner, a.total);
      return rate(s) - exact(s);
    });
    for (let i = 1; i < gaps.length; i += 1) assert.ok(gaps[i] > 0 && gaps[i] < gaps[i - 1], `${kind} ${size} 第 ${i} 步`);
  }
  assert.deepStrictEqual(SIDES.map((_, size) => exact({ kind: 'square', size })), [20, 60]);          // 2x
  assert.deepStrictEqual(WINDOWS.map((_, size) => exact({ kind: 'rect', size })), [40, 70]);          // 寬 × 高的導數 + 高 × 寬的導數
  assert.strictEqual(GROW.length, SECONDS.length); assert.deepStrictEqual(RATE, [2, 1]);
});

test('微分公式沙盒：少到底會說已經很少；換大小不改步數；換情境回到第一個大小、第 0 步', () => {
  assert.deepStrictEqual(box.init(), { kind: 'square', size: 0, step: 0 });
  assert.deepStrictEqual(run(['closer', 'closer', 'closer', 'closer']), { kind: 'square', size: 0, step: 3, error: 'closest' });
  assert.deepStrictEqual(run(['closer', 'other']), { kind: 'square', size: 1, step: 1 });
  assert.deepStrictEqual(run(['closer', 'other', 'other']), { kind: 'square', size: 0, step: 1 });
  assert.deepStrictEqual(run(['closer', 'other', 'rect']), { kind: 'rect', size: 0, step: 0 });
  assert.deepStrictEqual(run(['rect', 'closer', 'start']), { kind: 'square', size: 0, step: 0 });
});

test('微分公式分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'differentiation_rules', page.frames).map(f => f.label), [
    '邊長 10 多 5 公分：面積多 125\n橘色 2 × 10 × 5 = 100，綠色 25\n125 ÷ 5 = 25，靠近 2 × 10 = 20',
    '邊長 10 多 2 公分：面積多 44\n橘色 2 × 10 × 2 = 40，綠色 4\n44 ÷ 2 = 22，靠近 2 × 10 = 20',
    '邊長 10 多 1 公分：面積多 21\n橘色 2 × 10 × 1 = 20，綠色 1\n21 ÷ 1 = 21，靠近 2 × 10 = 20',
    '邊長 10 多 0.5 公分：面積多 10.25\n橘色 2 × 10 × 0.5 = 10，綠色 0.25\n10.25 ÷ 0.5 = 20.5，靠近 2 × 10 = 20',
    '邊長 30 多 0.5 公分：面積多 30.25\n橘色 2 × 30 × 0.5 = 30，綠色 0.25\n30.25 ÷ 0.5 = 60.5，靠近 2 × 30 = 60',
    '過 2 秒：寬多 4、高多 2，面積多 88\n橘色 20 × 2 + 10 × 4 = 80，綠色 8\n88 ÷ 2 = 44，靠近 20 × 1 + 10 × 2 = 40',
  ]);
});

test('微分公式的例題、試試看和範例程式的數字對得起來', () => {
  const slope = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);   // 用很小的 h 從兩邊估導數
  const close = (a, b) => near(a, b, 1e-4);
  assert.deepStrictEqual([11 ** 2 - 10 ** 2, 31 ** 2 - 30 ** 2], [21, 61]);                               // 例題 1、總結
  for (const x of [-2, 0.5, 3]) {
    close(slope(t => 3 * t ** 4 - 5 * t ** 2 + 7 * t - 2, x), 12 * x ** 3 - 10 * x + 7);                  // 例題 2
    close(slope(t => (20 + 2 * t) * (10 + t), x), 40 + 4 * x);                                            // 例題 3
    close(slope(t => t ** 3 - 12 * t, x), 3 * x * x - 12);                                                // 例題 4
    close(slope(t => (t * t + 1) * (t - 3), x), 3 * x * x - 6 * x + 1);                                   // 試試看 2
    close(slope(t => t / (t + 1), x), 1 / (x + 1) ** 2);                                                  // 試試看 3
  }
  close(slope(t => t ** 10, 1.2), 10 * 1.2 ** 9);                                                         // 試試看 1
  assert.deepStrictEqual([-2, 2].map(x => x ** 3 - 12 * x), [16, -16]);                                   // 例題 4 的兩個點
  near((27 / 24) ** 2, 1.265625);                                                                         // 用途：24 吋換 27 吋，面積多約 27%
  assert.strictEqual(page.code.output, [1, 2, 3].map(x => `x = ${x}: estimate ${(((x + 1e-6) ** 3 - x ** 3) / 1e-6).toFixed(3)}, formula ${3 * x * x}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
