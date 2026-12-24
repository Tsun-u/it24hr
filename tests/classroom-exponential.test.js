// tests/classroom-exponential.test.js（node --test）：微積分小教室「常數 e、指數與對數的微分」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.exponential;
const box = page.sandbox;
const { TIMES, EVERY, BASES, grown } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const slope = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);   // 用很小的 h 從兩邊估導數

test('常數 e 沙盒：利息算得越密，一年後越多、越靠近 e，但不會超過；每個底的斜率是高度的 ln a 倍', () => {
  const values = TIMES.map(grown);
  for (let i = 1; i < values.length; i += 1) assert.ok(values[i] > values[i - 1] && values[i] < Math.E, `第 ${i} 步`);
  assert.deepStrictEqual(values.slice(0, 3).map(v => Number(v.toFixed(5))), [2, 2.25, 2.61304]);
  near(values[values.length - 1], Math.E, 1e-6);
  assert.strictEqual(TIMES.length, EVERY.length); assert.strictEqual(365 * 24, TIMES[4]); assert.strictEqual(365 * 24 * 3600, TIMES[5]);
  for (const { a } of BASES) for (const x of [0, 1]) near(slope(t => a ** t, x), a ** x * Math.log(a));
  assert.deepStrictEqual(BASES.map(({ a }) => Number(Math.log(a).toFixed(3))), [0.693, 1, 1.099]);
});

test('常數 e 沙盒：兩顆按鈕各管一個情境，不在那個情境就先切過去；算到每秒會說已經很密；底輪流換', () => {
  assert.deepStrictEqual(box.init(), { kind: 'interest', step: 0, base: 0 });
  assert.deepStrictEqual(run(['more', 'more']), { kind: 'interest', step: 2, base: 0 });
  assert.deepStrictEqual(run(['more', 'base']), { kind: 'slope', step: 1, base: 0 });          // 第一次按只切情境，底還是 2
  assert.deepStrictEqual(run(['more', 'base', 'base']), { kind: 'slope', step: 1, base: 1 });
  assert.deepStrictEqual(run(['base', 'base', 'base', 'base']), { kind: 'slope', step: 0, base: 0 });   // 2 → e → 3 → 2
  assert.deepStrictEqual(run(['more', 'base', 'more']), { kind: 'interest', step: 1, base: 0 });         // 切回來不多走一步
  assert.deepStrictEqual(run(['more', 'more', 'more', 'more', 'more', 'more']), { kind: 'interest', step: 5, base: 0, error: 'closest' });
  assert.deepStrictEqual(run(['base', 'base', 'start']), { kind: 'interest', step: 0, base: 0 });
});

test('常數 e 分格圖：七格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'exponential', page.frames).map(f => f.label), [
    '每年算一次利息，一年算 1 次\n(1 + 1/1) 連乘 1 次 = 2 倍\n算得越密，越靠近 2.71828…',
    '每半年算一次利息，一年算 2 次\n(1 + 1/2) 連乘 2 次 = 2.25 倍\n算得越密，越靠近 2.71828…',
    '每個月算一次利息，一年算 12 次\n(1 + 1/12) 連乘 12 次 = 2.61304 倍\n算得越密，越靠近 2.71828…',
    '每天算一次利息，一年算 365 次\n(1 + 1/365) 連乘 365 次 = 2.71457 倍\n算得越密，越靠近 2.71828…',
    '底是 2：斜率永遠是高度的 0.693 倍\nx = 0：高度 1，斜率 0.693\nx = 1：高度 2，斜率 1.386',
    '底是 e：斜率永遠等於高度\nx = 0：高度 1，斜率 1\nx = 1：高度 2.718，斜率 2.718',
    '底是 3：斜率永遠是高度的 1.099 倍\nx = 0：高度 1，斜率 1.099\nx = 1：高度 3，斜率 3.296',
  ]);
  assert.match(box.label(null, run(['more', 'more', 'more', 'more', 'more'])), /^每秒算一次利息，一年算 31536000 次\n.* = 2\.71828 倍\n/);
});

test('常數 e 的複習、例題、試試看和範例程式的數字對得起來', () => {
  near((2 ** 1e-7 - 1) / 1e-7, 0.6931, 1e-3); near((3 ** 1e-7 - 1) / 1e-7, 1.0986, 1e-3);     // 複習的兩個數
  assert.strictEqual(Math.exp(0.5).toFixed(3), '1.649'); assert.strictEqual((0.05 * Math.exp(0.5)).toFixed(3), '0.082');   // 例題 2
  for (const x of [-1, 0.5, 2]) {
    near(slope(t => Math.exp(0.05 * t), x), 0.05 * Math.exp(0.05 * x));                       // 例題 2
    near(slope(t => Math.log(t * t + 1), x), 2 * x / (x * x + 1));                            // 例題 3
    near(slope(t => 2 ** t, x), 2 ** x * Math.log(2));                                        // 試試看 1
    near(slope(t => Math.exp(3 * t), x), 3 * Math.exp(3 * x), 1e-2);                          // 試試看 2
  }
  near(slope(Math.log, 5), 1 / 5);                                                            // 試試看 3
  assert.strictEqual(Math.log(2).toFixed(3), '0.693'); assert.strictEqual((Math.log(2) * 12).toFixed(1), '8.3');   // 例題 4
  assert.strictEqual((Math.log(2) / 0.03).toFixed(0), '23');                                  // 用途：年利率 3% 連續複利翻倍
  const loop = (n) => { let money = 1; for (let i = 0; i < n; i += 1) money *= 1 + 1 / n; return money; };
  assert.strictEqual(page.code.output, [1, 12, 365, 1000000].map(n => `n = ${n}: ${loop(n).toFixed(5)}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
