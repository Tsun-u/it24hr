// tests/classroom-fundamental_theorem.test.js（node --test）：微積分小教室「微積分基本定理」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.fundamental_theorem;
const box = page.sandbox;
const { speed, odometer, SPOTS, WIDTHS, extra } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);
const integral = (f, a, b, n = 200000) => { const w = (b - a) / n; let sum = 0; for (let i = 0; i < n; i += 1) sum += f(a + (i + 0.5) * w) * w; return sum; };

test('基本定理沙盒：里程表的函數微分是車速，也等於切細加起來的面積；綠條越窄，面積增加的速度越靠近曲線的高度', () => {
  for (const t of [0, 3, 5, 10, 15, 20]) { near(slope(odometer, t), speed(t), 1e-4); near(integral(speed, 0, t), odometer(t), 1e-4); }
  assert.deepStrictEqual([5, 10, 15, 20].map(odometer), [31.25, 100, 168.75, 200]);
  SPOTS.forEach((t, at) => {
    const gaps = WIDTHS.map((_, step) => Math.abs(extra({ at, step }).rate - speed(t)));
    for (let i = 1; i < gaps.length; i += 1) assert.ok(gaps[i] < gaps[i - 1], `第 ${t} 秒第 ${i} 步`);
    assert.ok(t + WIDTHS[0] <= 20, '綠條不能超出這一趟的時間');
  });
});

test('基本定理沙盒：綠條窄到底會說已經很窄；左右走不改綠條的寬，走到頭會說只看這三個時刻', () => {
  assert.deepStrictEqual(box.init(), { at: 0, step: 0 });
  assert.deepStrictEqual(run(['thinner', 'thinner', 'thinner', 'thinner']), { at: 0, step: 3, error: 'thinnest' });
  assert.deepStrictEqual(run(['thinner', 'forward']), { at: 1, step: 1 });
  assert.deepStrictEqual(run(['back']), { at: 0, step: 0, error: 'edge' });
  assert.deepStrictEqual(run(['forward', 'forward', 'forward']), { at: 2, step: 0, error: 'edge' });
  assert.deepStrictEqual(run(['thinner', 'forward', 'start']), { at: 0, step: 0 });
});

test('基本定理分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'fundamental_theorem', page.frames).map(f => f.label), [
    '到第 5 秒，橘色的面積是 31.25\n再多 2 秒，面積多 25.1，等於每秒 12.55\n綠條越窄，越靠近這裡的高度 11.25',
    '到第 5 秒，橘色的面積是 31.25\n再多 1 秒，面積多 11.95，等於每秒 11.95\n綠條越窄，越靠近這裡的高度 11.25',
    '到第 5 秒，橘色的面積是 31.25\n再多 0.4 秒，面積多 4.62，等於每秒 11.54\n綠條越窄，越靠近這裡的高度 11.25',
    '到第 5 秒，橘色的面積是 31.25\n再多 0.1 秒，面積多 1.13，等於每秒 11.32\n綠條越窄，越靠近這裡的高度 11.25',
    '到第 10 秒，橘色的面積是 100\n再多 0.1 秒，面積多 1.5，等於每秒 15\n綠條越窄，越靠近這裡的高度 15',
    '到第 15 秒，橘色的面積是 168.75\n再多 0.1 秒，面積多 1.12，等於每秒 11.17\n綠條越窄，越靠近這裡的高度 11.25',
  ]);
});

test('基本定理的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([1.5 * 400, 0.05 * 8000, odometer(20) - odometer(0)], [600, 400, 200]);            // 例題 1
  near(integral(x => x * x, 1, 3), 26 / 3, 1e-4); assert.strictEqual((26 / 3).toFixed(2), '8.67');         // 例題 2
  near(integral(Math.exp, 0, 1), Math.E - 1, 1e-4); assert.strictEqual((Math.E - 1).toFixed(3), '1.718');  // 例題 3
  assert.strictEqual(speed(10), 15);                                                                       // 例題 4
  assert.deepStrictEqual([1.5 * 100, 0.05 * 1000, odometer(10) - odometer(0)], [150, 50, 100]);            // 試試看 1
  near(integral(x => 3 * x * x, 0, 2), 8, 1e-4);                                                           // 試試看 2
  near(slope(r => Math.PI * r * r, 3), 2 * Math.PI * 3, 1e-4);                                             // 用途：圓面積對半徑微分是圓周長
  const width = (15 - 5) / 1000; let sum = 0; for (let i = 0; i < 1000; i += 1) sum += speed(5 + i * width) * width;
  assert.strictEqual(page.code.output, `riemann: ${sum.toFixed(3)}\nformula: ${(odometer(15) - odometer(5)).toFixed(3)}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
