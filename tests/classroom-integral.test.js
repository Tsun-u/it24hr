// tests/classroom-integral.test.js（node --test）：微積分小教室「定積分與黎曼和」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.integral;
const box = page.sandbox;
const { SCENES, COUNTS, riemann } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
// 切得很細、取每段中點的黎曼和，當成定積分的對照
const integral = (f, a, b, n = 200000) => { const w = (b - a) / n; let sum = 0; for (let i = 0; i < n; i += 1) sum += f(a + (i + 0.5) * w) * w; return sum; };

test('定積分沙盒：切得越細，黎曼和越靠近定積分；兩個情境寫的定積分是對的', () => {
  for (const [kind, scene] of Object.entries(SCENES)) {
    near(integral(scene.f, scene.from, scene.to), scene.exact, 1e-4);
    const gaps = COUNTS.map(n => Math.abs(riemann(kind, n) - scene.exact));
    for (let i = 1; i < gaps.length; i += 1) assert.ok(gaps[i] < gaps[i - 1], `${kind} 第 ${i} 步`);
  }
  assert.deepStrictEqual(COUNTS.map(n => riemann('drive', n)), [187.5, 196.875, 199.21875, 199.951171875]);
  assert.deepStrictEqual(COUNTS.map(n => riemann('back', n)), [50, 25, 12.5, 3.125]);
  near(SCENES.drive.f(10), 15); near(15 * 3.6, 54);   // 最快每秒 15 公尺，時速 54 公里
});

test('定積分沙盒：切到底會說已經很細；換情境回到 4 段', () => {
  assert.deepStrictEqual(box.init(), { kind: 'drive', step: 0 });
  assert.deepStrictEqual(run(['finer', 'finer', 'finer', 'finer']), { kind: 'drive', step: 3, error: 'finest' });
  assert.deepStrictEqual(run(['finer', 'back']), { kind: 'back', step: 0 });
  assert.deepStrictEqual(run(['back', 'finer', 'drive']), { kind: 'drive', step: 0 });
  assert.deepStrictEqual(run(['back', 'finer', 'start']), { kind: 'drive', step: 0 });
});

test('定積分分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'integral', page.frames).map(f => f.label), [
    '切成 4 段，每段 5 秒，各用開頭的車速算\n4 個長條的面積加起來：187.5 公尺\n切得越細，越靠近 200 公尺',
    '切成 8 段，每段 2.5 秒，各用開頭的車速算\n8 個長條的面積加起來：196.875 公尺\n切得越細，越靠近 200 公尺',
    '切成 16 段，每段 1.25 秒，各用開頭的車速算\n16 個長條的面積加起來：199.2188 公尺\n切得越細，越靠近 200 公尺',
    '切成 64 段，每段 0.3125 秒，各用開頭的車速算\n64 個長條的面積加起來：199.9512 公尺\n切得越細，越靠近 200 公尺',
    '切成 4 段，每段 5 秒，各用開頭的車速算\n橫軸下面的長條算負的，加起來：50 公尺\n切得越細，越靠近 0：車子回到原地',
    '切成 8 段，每段 2.5 秒，各用開頭的車速算\n橫軸下面的長條算負的，加起來：25 公尺\n切得越細，越靠近 0：車子回到原地',
  ]);
});

test('定積分的例題、試試看和範例程式的數字對得起來', () => {
  const v = SCENES.drive.f;
  assert.deepStrictEqual([0, 5, 10, 15].map(v), [0, 11.25, 15, 11.25]); assert.strictEqual((0 + 11.25 + 15 + 11.25) * 5, 187.5);   // 例題 1
  near(integral(x => x / 2 + 1, 0, 4), 8, 1e-4);                                                    // 例題 2
  near(integral(t => 10 - t, 0, 10), 50, 1e-4); near(integral(t => Math.abs(10 - t), 0, 20), 100, 1e-4);   // 例題 3
  near(integral(t => 2 * t, 0, 10), 100, 1e-4);                                                     // 試試看 1
  near(integral(x => x * x, 0, 2), 8 / 3, 1e-4);                                                    // 試試看 2 的錯誤選項：真正的定積分
  near(integral(x => x - 3, 0, 6), 0, 1e-4); near(integral(x => x - 3, 3, 6), 4.5, 1e-4);           // 試試看 3
  const loop = (n) => { const width = 20 / n; let sum = 0; for (let i = 0; i < n; i += 1) sum += v(i * width) * width; return sum; };
  assert.strictEqual(page.code.output, [4, 8, 16, 64, 1000].map(n => `n = ${n}: ${loop(n).toFixed(3)}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
