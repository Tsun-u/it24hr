// tests/classroom-chain_rule.test.js（node --test）：微積分小教室「連鎖律」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.chain_rule;
const box = page.sandbox;
const { SCENES, chain } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-4) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const slope = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);   // 用很小的 h 從兩邊估導數

test('連鎖律沙盒：兩段的倍率就是兩個函數在那個位置的導數，合起來等於合成函數的導數；線段畫得進數線', () => {
  for (const [kind, scene] of Object.entries(SCENES)) scene.spots.forEach((x, at) => {
    const c = chain({ kind, at });
    near(c.inner, slope(scene.g, x)); near(c.outer, slope(scene.f, c.u)); near(c.total, slope(t => scene.f(scene.g(t)), x));
    for (const end of [x + scene.span, c.u + scene.span * c.inner, c.y + scene.span * c.total]) assert.ok(end <= scene.max, `${kind} ${x} 的線段超出數線`);
  });
  assert.deepStrictEqual(SCENES.price.spots.map((_, at) => chain({ kind: 'price', at }).total), [6, 6, 6]);       // 開頭的例子：走到哪裡都是 6
  assert.deepStrictEqual(SCENES.curve.spots.map((_, at) => chain({ kind: 'curve', at }).total), [1, 2, 3, 4]);    // 倍率會變的：合起來剛好是 x
});

test('連鎖律沙盒：走到頭會說數線只畫到這裡；換情境回到第一個位置', () => {
  assert.deepStrictEqual(box.init(), { kind: 'price', at: 0 });
  assert.deepStrictEqual(run(['back']), { kind: 'price', at: 0, error: 'edge' });
  assert.deepStrictEqual(run(['forward', 'forward', 'forward']), { kind: 'price', at: 2, error: 'edge' });
  assert.deepStrictEqual(run(['forward', 'curve']), { kind: 'curve', at: 0 });
  assert.deepStrictEqual(run(['curve', 'forward', 'back', 'forward']), { kind: 'curve', at: 1 });
  assert.deepStrictEqual(run(['curve', 'forward', 'start']), { kind: 'price', at: 0 });
});

test('連鎖律分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'chain_rule', page.frames).map(f => f.label), [
    '油價漲的第 1 元\n運費多 3 元（× 3），菜價多 6 元（× 2）\n合起來 3 × 2 = 6 倍，走到哪裡都一樣',
    '油價漲的第 2 元\n運費多 3 元（× 3），菜價多 6 元（× 2）\n合起來 3 × 2 = 6 倍，走到哪裡都一樣',
    'x = 1：u = 2 × 1 = 2，y = 2² ÷ 8 = 0.5\nx 到 u 是 2 倍，u 到 y 在這裡是 0.5 倍\n合起來 2 × 0.5 = 1 倍',
    'x = 2：u = 2 × 2 = 4，y = 4² ÷ 8 = 2\nx 到 u 是 2 倍，u 到 y 在這裡是 1 倍\n合起來 2 × 1 = 2 倍',
    'x = 3：u = 2 × 3 = 6，y = 6² ÷ 8 = 4.5\nx 到 u 是 2 倍，u 到 y 在這裡是 1.5 倍\n合起來 2 × 1.5 = 3 倍',
    'x = 4：u = 2 × 4 = 8，y = 8² ÷ 8 = 8\nx 到 u 是 2 倍，u 到 y 在這裡是 2 倍\n合起來 2 × 2 = 4 倍',
  ]);
});

test('連鎖律的例題、試試看和範例程式的數字對得起來', () => {
  for (const x of [-1, 0.5, 2]) {
    near(slope(t => (3 * t + 1) ** 2, x), 18 * x + 6);                                   // 複習、例題 2
    near(slope(t => (3 * t + 1) ** 10, x / 10), 30 * (3 * x / 10 + 1) ** 9, 1e-3);       // 試試看 1
    near(slope(t => (t * t + 1) ** 3, x), 6 * x * (x * x + 1) ** 2, 1e-3);               // 試試看 2
  }
  near(slope(t => Math.PI * (2 * t) ** 2, 3), 24 * Math.PI); assert.strictEqual((24 * Math.PI).toFixed(1), '75.4');   // 例題 3
  near(4 * Math.PI * 10 ** 2 * 0.5, 200 * Math.PI);                                      // 試試看 3：球體積對半徑的變化率 4πr²
  assert.strictEqual(72 * 1000 / 3600, 20); near(48 / 16 * 2.1, 6.3);                    // 用途
  const estimate = (Math.PI * (2 * (3 + 1e-6)) ** 2 - Math.PI * 6 ** 2) / 1e-6;
  assert.strictEqual(page.code.output, `estimate ${estimate.toFixed(3)}\nformula ${(24 * Math.PI).toFixed(3)}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
