// tests/classroom-extrema.test.js（node --test）：微積分小教室「極值與最佳化」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.extrema;
const box = page.sandbox;
const { COST, sold, profit, SCENES, where, kindOf } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const slope = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);   // 用很小的 h 從兩邊估導數

test('極值沙盒：每個情境寫的導函數、二階導函數跟曲線對得起來；每個位置判斷成上坡、下坡、極大、極小', () => {
  for (const [kind, scene] of Object.entries(SCENES)) scene.spots.forEach((x) => { near(scene.df(x), slope(scene.f, x), 1e-3); near(scene.ddf(x), slope(scene.df, x), 1e-3); });
  const kinds = (kind) => SCENES[kind].spots.map((_, at) => kindOf({ kind, at }));
  assert.deepStrictEqual(kinds('shop'), ['up', 'up', 'up', 'up', 'max', 'down', 'down', 'down', 'down']);
  assert.deepStrictEqual(kinds('cubic'), ['up', 'max', 'down', 'min', 'up']);
  assert.deepStrictEqual([4, -4].map(SCENES.cubic.f), [16, -16]);   // 圖說的「x 超過 4 之後還有更高的」「x 小於 −4 之後還有更低的」
});

test('極值沙盒：從定價 30 元開始；走到頭會說圖只畫到這裡；換情境站到那個情境的起點', () => {
  assert.deepStrictEqual(box.init(), { kind: 'shop', at: 2 }); assert.strictEqual(where(box.init()), 30);
  assert.deepStrictEqual(run(['back', 'back', 'back']), { kind: 'shop', at: 0, error: 'edge' });
  assert.deepStrictEqual(run(['forward', 'forward', 'forward', 'forward', 'forward', 'forward', 'forward']), { kind: 'shop', at: 8, error: 'edge' });
  assert.deepStrictEqual(run(['forward', 'cubic']), { kind: 'cubic', at: 1 }); assert.strictEqual(where(run(['cubic'])), -2);
  assert.deepStrictEqual(run(['cubic', 'forward', 'shop']), { kind: 'shop', at: 2 });
  assert.deepStrictEqual(run(['cubic', 'forward', 'start']), { kind: 'shop', at: 2 });
});

test('極值分格圖：七格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'extrema', page.frames).map(f => f.label), [
    '定價 30 元：每杯賺 10 元，一天賣 150 杯\n一天賺 10 × 150 = 1500 元\n切線往上（斜率 100）：再漲一點會更賺',
    '定價 35 元：每杯賺 15 元，一天賣 125 杯\n一天賺 15 × 125 = 1875 元\n切線往上（斜率 50）：再漲一點會更賺',
    '定價 40 元：每杯賺 20 元，一天賣 100 杯\n一天賺 20 × 100 = 2000 元\n切線是平的（斜率 0）：這裡賺最多',
    '定價 45 元：每杯賺 25 元，一天賣 75 杯\n一天賺 25 × 75 = 1875 元\n切線往下（斜率 −50）：降一點會更賺',
    'x = −2：高度 16，切線斜率 0\n左邊上坡、右邊下坡：這裡是極大值\n只是附近最高；x 超過 4 之後還有更高的',
    'x = 0：高度 0，切線斜率 −12\n切線往下：還在下坡',
    'x = 2：高度 −16，切線斜率 0\n左邊下坡、右邊上坡：這裡是極小值\n只是附近最低；x 小於 −4 之後還有更低的',
  ]);
});

test('極值的開場、例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([COST, sold(30), sold(50), profit(30), profit(50)], [20, 150, 50, 1500, 1500]);           // 開場
  assert.deepStrictEqual([30, 35, 40, 45].map(profit), [1500, 1875, 2000, 1875]);                                  // 複習
  for (const p of [20, 33.3, 47]) near(profit(p), -5 * p * p + 400 * p - 6000);                                    // 例題 1 乘開的式子
  for (let p = 20; p <= 60; p += 0.5) assert.ok(profit(p) <= profit(40), `定價 ${p} 元不該比 40 元賺`);
  assert.strictEqual(SCENES.shop.df(35), 50);                                                                      // 例題 3、常見誤解
  const raised = (p) => (p - 30) * sold(p);                                                                        // 試試看 1：成本 30 元
  assert.deepStrictEqual([40, 45, 50, 60].map(raised), [1000, 1125, 1000, 0]); near(slope(raised, 45), 0, 1e-3);
  for (let p = 30; p <= 60; p += 0.5) assert.ok(raised(p) <= raised(45));
  assert.deepStrictEqual([2, 0].map(x => x * x - 4 * x + 7), [3, 7]);                                              // 試試看 3
  assert.strictEqual(2 * 3 + -6, 0);                                                                               // 例題 4：b = −6
  assert.strictEqual(page.code.output, [...[39, 40, 41].map(p => `price ${p}: profit ${profit(p)}, slope ${-10 * p + 400}`), 'best price: 40'].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
