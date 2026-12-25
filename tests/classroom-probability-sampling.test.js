// tests/classroom-probability-sampling.test.js（node --test）：機率統計小教室「抽樣與中央極限定理」頁的模擬、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.sampling;
const box = page.sandbox;
const { next, SUPPORT, SETUPS, repeat, theory } = page.math;
const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);

test('抽樣模擬：每種做法的結果都落在圖的格子裡；平均靠近母體的值，標準差靠近「母體標準差 ÷ √n」，人越多越集中', () => {
  const stats = Object.fromEntries(Object.keys(SETUPS).map(k => [k, repeat(k)]));
  for (const [k, r] of Object.entries(stats)) {
    near(r.bars.reduce((a, b) => a + b, 0), 1, 1e-9); assert.ok(Math.max(...r.bars) < (r.kind === 'poll' ? 0.57 : 0.4), k);
    near(r.mean, r.kind === 'poll' ? SUPPORT : 3.5, r.kind === 'poll' ? 0.02 : 0.05); near(r.sd / theory(k), 1, 0.08);
  }
  assert.ok(stats.p10.sd > stats.p100.sd && stats.p100.sd > stats.p1000.sd && stats.d1.sd > stats.d2.sd && stats.d2.sd > stats.d10.sd);
  assert.deepStrictEqual(repeat('p100').results.slice(0, 5), repeat('p100').results.slice(0, 5));   // 種子固定，重跑結果一樣
  // 十顆骰子取平均：中間的長條比兩邊高（鐘形）；一顆的時候六根差不多高（平的）
  const ten = stats.d10.bars; const peak = ten.indexOf(Math.max(...ten)); assert.ok(peak > 7 && peak < 13 && ten[2] < 0.01 && ten[18] < 0.01);
  const one = stats.d1.bars.filter(b => b > 0); assert.strictEqual(one.length, 6); assert.ok(Math.max(...one) - Math.min(...one) < 0.03);
});

test('抽樣沙盒：按哪一顆就換成那種做法', () => {
  assert.deepStrictEqual(box.init(), { setup: 'p10' });
  assert.deepStrictEqual(box.apply({ setup: 'p10' }, 'd2'), { setup: 'd2' });
  assert.deepStrictEqual(box.apply({ setup: 'd2' }, 'start'), { setup: 'p10' });
  assert.deepStrictEqual(box.ops.map(o => o.op), Object.keys(SETUPS));
});

test('抽樣分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'sampling', page.frames).map(f => f.label), [
    '一次民調問 10 人，重複做 400 次\n400 個結果的平均 0.409，標準差 0.16\n大約 95% 的結果落在 0.09 到 0.71',
    '一次民調問 100 人，重複做 400 次\n400 個結果的平均 0.403，標準差 0.048\n大約 95% 的結果落在 0.3 到 0.5',
    '一次民調問 1000 人，重複做 400 次\n400 個結果的平均 0.4，標準差 0.016\n大約 95% 的結果落在 0.37 到 0.43',
    '一次擲 1 顆骰子，重複 2000 次\n2000 個結果的平均 3.53，標準差 1.71\n六種點數差不多一樣多，是平的',
    '一次擲 2 顆骰子取平均，重複 2000 次\n2000 個結果的平均 3.53，標準差 1.2\n顆數越多越集中，形狀越像一座鐘',
    '一次擲 10 顆骰子取平均，重複 2000 次\n2000 個結果的平均 3.5，標準差 0.54\n顆數越多越集中，形狀越像一座鐘',
  ]);
});

test('抽樣的例題、試試看和範例程式的數字對得起來', () => {
  assert.strictEqual(Math.sqrt(0.24 / 1000).toFixed(4), '0.0155'); assert.strictEqual((2 * Math.sqrt(0.24 / 1000)).toFixed(3), '0.031');   // 例題 1
  assert.strictEqual(Math.sqrt(0.24 / 100).toFixed(3), '0.049'); assert.strictEqual(Math.sqrt(10).toFixed(1), '3.2');                   // 例題 2
  assert.strictEqual((Math.sqrt(35 / 12) / Math.sqrt(10)).toFixed(2), '0.54');                                                        // 例題 3
  near(Math.sqrt(0.24 / 4000) * 2, Math.sqrt(0.24 / 1000), 1e-12);                                                                    // 例題 4：四倍的人，一半的誤差
  near(Math.sqrt(0.25 / 400), 0.025, 1e-12); near(Math.sqrt(0.25 / 100), 0.05, 1e-12);                                                // 試試看 2
  // 範例程式：三種人數接著用同一串亂數
  let x = 9; const ask = () => { x = next(x); return (x >> 16) % 100 < 40 ? 1 : 0; };
  const spread = (size) => { let sum = 0; let squares = 0; for (let run = 0; run < 400; run += 1) { let yes = 0; for (let i = 0; i < size; i += 1) yes += ask(); const share = yes / size; sum += share; squares += share * share; } const mean = sum / 400; return Math.sqrt(squares / 400 - mean * mean); };
  assert.strictEqual(page.code.output, [10, 100, 1000].map(n => `n = ${n}: sd ${spread(n).toFixed(3)}, theory ${Math.sqrt(0.4 * 0.6 / n).toFixed(3)}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
