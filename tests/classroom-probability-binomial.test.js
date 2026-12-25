// tests/classroom-probability-binomial.test.js（node --test）：機率統計小教室「二項分布」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.binomial;
const box = page.sandbox;
const { SHOTS, RATES, choose, chance, shape } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const fixed = (x, digits = 3) => x.toFixed(digits);

test('二項分布沙盒：每一種設定的機率加起來是 1，期望值是 np，標準差是 √(np(1−p))，長條畫得進圖裡', () => {
  SHOTS.forEach((n, shots) => Object.entries(RATES).forEach(([rate, p]) => {
    const s = shape({ shots, rate });
    near(s.bars.reduce((a, b) => a + b, 0), 1); near(s.bars.reduce((a, b, k) => a + k * b, 0), n * p, 1e-9);
    near(s.bars.reduce((a, b, k) => a + (k - n * p) ** 2 * b, 0), s.sd ** 2, 1e-9);
    assert.ok(Math.max(...s.bars) < 0.42, `${n} ${p}`);
  }));
  assert.deepStrictEqual([choose(10, 7), choose(10, 9), choose(5, 3)], [120, 10, 10]);
});

test('二項分布沙盒：從投 10 球、命中率七成開始；換命中率不改球數；球數到頭會說只準備了四種', () => {
  assert.deepStrictEqual(box.init(), { shots: 1, rate: 'p7' });
  assert.deepStrictEqual(run(['p5', 'more']), { shots: 2, rate: 'p5' });
  assert.deepStrictEqual(run(['fewer', 'fewer']), { shots: 0, rate: 'p7', error: 'edge' });
  assert.deepStrictEqual(run(['more', 'more', 'more']), { shots: 3, rate: 'p7', error: 'edge' });
  assert.deepStrictEqual(run(['more', 'p3', 'start']), { shots: 1, rate: 'p7' });
});

test('二項分布分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'binomial', page.frames).map(f => f.label), [
    '投 10 球，每球命中率 0.7\n最可能進 7 球，機率 0.267\n平均進 10 × 0.7 = 7 球，標準差 1.45 球',
    '投 10 球，每球命中率 0.5\n最可能進 5 球，機率 0.246\n平均進 10 × 0.5 = 5 球，標準差 1.58 球',
    '投 10 球，每球命中率 0.3\n最可能進 3 球，機率 0.267\n平均進 10 × 0.3 = 3 球，標準差 1.45 球',
    '投 10 球，每球命中率 0.7\n最可能進 7 球，機率 0.267\n平均進 10 × 0.7 = 7 球，標準差 1.45 球',
    '投 20 球，每球命中率 0.7\n最可能進 14 球，機率 0.192\n平均進 20 × 0.7 = 14 球，標準差 2.05 球',
    '投 40 球，每球命中率 0.7\n最可能進 28 球，機率 0.137\n平均進 40 × 0.7 = 28 球，標準差 2.9 球',
  ]);
});

test('二項分布的例題、常見誤解、試試看和範例程式的數字對得起來', () => {
  const p = (k) => chance(10, 0.7, k);
  assert.deepStrictEqual([fixed(p(7)), fixed(p(9)), fixed(p(10)), fixed(p(9) + p(10))], ['0.267', '0.121', '0.028', '0.149']);   // 例題 1、2
  assert.deepStrictEqual([fixed(0.7 ** 7, 4), fixed(0.7 ** 7 * 0.3 ** 3, 5)], ['0.0824', '0.00222']);
  assert.deepStrictEqual([fixed(p(6), 2), fixed(p(8), 2), fixed(p(7) + p(8) + p(9) + p(10), 2), fixed(chance(40, 0.7, 28), 2)], ['0.20', '0.23', '0.65', '0.14']);   // 常見誤解
  assert.strictEqual(Math.sqrt(2.1).toFixed(2), '1.45');                                                    // 例題 3
  assert.deepStrictEqual([fixed(0.5 ** 6, 4), fixed(0.5 ** 7, 4)], ['0.0156', '0.0078']);                   // 例題 4
  assert.deepStrictEqual([fixed(chance(5, 0.7, 3)), fixed(0.7 ** 3 * 0.3 ** 2)], ['0.309', '0.031']); assert.strictEqual(20 * 0.25, 5);   // 試試看 1、2
  // 範例程式的算法：組合數和次方都用迴圈乘
  const loop = (n, q, k) => { let r = 1; for (let i = 0; i < k; i += 1) r = r * (n - i) / (i + 1); for (let i = 0; i < k; i += 1) r *= q; for (let i = 0; i < n - k; i += 1) r *= 1 - q; return r; };
  let mean = 0; for (let k = 0; k <= 10; k += 1) mean += k * loop(10, 0.7, k);
  assert.strictEqual(page.code.output, `P(X = 7) = ${loop(10, 0.7, 7).toFixed(3)}\nP(X >= 9) = ${(loop(10, 0.7, 9) + loop(10, 0.7, 10)).toFixed(3)}\nmean = ${mean.toFixed(2)}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
