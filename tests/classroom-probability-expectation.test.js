// tests/classroom-probability-expectation.test.js（node --test）：機率統計小教室「隨機變數與期望值」頁的模擬、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.expectation;
const box = page.sandbox;
const { PRICE, PRIZES, EXPECTED, SEED, next, prizeOf, LIMIT, play } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);

test('期望值模擬：100 支籤的期望值是 37 元；亂數抽到每種籤的比例跟籤數對得上；玩得越多平均越靠近期望值', () => {
  assert.deepStrictEqual([PRICE, EXPECTED, PRIZES.reduce((n, p) => n + p.count, 0)], [50, 37, 100]);
  const seen = { 1000: 0, 200: 0, 10: 0 }; let x = SEED; for (let i = 0; i < LIMIT; i += 1) { x = next(x); seen[prizeOf(x)] += 1; }
  for (const { worth, count } of PRIZES) near(seen[worth] / LIMIT, count / 100, 0.01);
  const gaps = [20, 120, 1120, 10000, LIMIT].map(n => Math.abs(play(n).average - EXPECTED));
  assert.ok(gaps[0] > 10 && gaps[1] > 1 && gaps.slice(2).every(gap => gap < 1), gaps.join(' '));   // 次數少的時候離很遠，上千次之後都在 1 元以內
  assert.ok(play(LIMIT).trail.length <= 241); assert.strictEqual(play(10).spent, 500);
});

test('期望值沙盒：從 10 次開始，三顆按鈕各多玩 10、100、1000 次；玩滿會說夠了', () => {
  assert.deepStrictEqual(box.init(), { n: 10 });
  assert.deepStrictEqual(run(['ten', 'hundred', 'thousand']), { n: 1120 });
  assert.deepStrictEqual(run(Array(20).fill('thousand')), { n: 19010, error: 'enough' });
  assert.deepStrictEqual(run(['hundred', 'start']), { n: 10 });
});

test('期望值分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'expectation', page.frames).map(f => f.label), [
    '玩了 10 次，花了 500 元\n拿回值 290 元的東西，平均每次 29 元\n玩得越多，平均越靠近 37 元',
    '玩了 20 次，花了 1000 元\n拿回值 390 元的東西，平均每次 19.5 元\n玩得越多，平均越靠近 37 元',
    '玩了 120 次，花了 6000 元\n拿回值 4280 元的東西，平均每次 35.67 元\n玩得越多，平均越靠近 37 元',
    '玩了 1120 次，花了 56000 元\n拿回值 41350 元的東西，平均每次 36.92 元\n玩得越多，平均越靠近 37 元',
    '玩了 2120 次，花了 106000 元\n拿回值 79720 元的東西，平均每次 37.6 元\n玩得越多，平均越靠近 37 元',
  ]);
});

test('期望值的例題、試試看和範例程式的數字對得起來', () => {
  near(1000 * 0.01 + 200 * 0.09 + 10 * 0.9, 37); near(21 / 6, 3.5); near(200000 * 0.01 - 3000, -1000);   // 例題 1、2、3
  assert.strictEqual((2300 + 200 * 9 + 10 * 90) / 100, 50);                                              // 例題 4
  near(2000 * 0.01 + 200 * 0.09 + 10 * 0.9, 47);                                                         // 試試看 1
  let sum = 0; for (let a = 1; a <= 6; a += 1) for (let b = 1; b <= 6; b += 1) sum += a + b; assert.strictEqual(sum / 36, 7);   // 試試看 2
  let x = SEED; let won = 0; const lines = [];
  for (let i = 1; i <= 100000; i += 1) { x = next(x); won += prizeOf(x); if ([100, 10000, 100000].includes(i)) lines.push(`n = ${i}: average ${(won / i).toFixed(2)}`); }
  assert.strictEqual(page.code.output, [...lines, 'expected: 37.00'].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
