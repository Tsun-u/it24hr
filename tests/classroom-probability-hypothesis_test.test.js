// tests/classroom-probability-hypothesis_test.test.js（node --test）：機率統計小教室「假設檢定與 p 值」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.hypothesis_test;
const box = page.sandbox;
const { TOSSES, ALPHA, choose, fair, pValue } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-12) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);

test('假設檢定沙盒：公平硬幣的機率加起來是 1；p 值兩邊對稱，偏得越多越小，剛好一半時是 1', () => {
  let total = 0; for (let k = 0; k <= TOSSES; k += 1) total += fair(k); near(total, 1);
  for (let k = 0; k <= TOSSES; k += 1) near(pValue(k), pValue(TOSSES - k));
  for (let k = 11; k <= TOSSES; k += 1) assert.ok(pValue(k) < pValue(k - 1), `第 ${k} 次`);
  assert.strictEqual(pValue(10), 1);
  assert.deepStrictEqual([13, 14, 15, 16, 18].map(k => pValue(k).toFixed(3)), ['0.263', '0.115', '0.041', '0.012', '0.000']);
  assert.ok(pValue(15) < ALPHA && pValue(14) > ALPHA);   // 門檻落在 14 和 15 次之間
});

test('假設檢定沙盒：從 15 次正面開始；只看 10 到 20 次', () => {
  assert.deepStrictEqual(box.init(), { heads: 15 });
  assert.deepStrictEqual(run(['fewer', 'fewer']), { heads: 13 });
  assert.deepStrictEqual(run([['heads', 10], 'fewer']), { heads: 10, error: 'edge' });
  assert.deepStrictEqual(run([['heads', 20], 'more']), { heads: 20, error: 'edge' });
  assert.deepStrictEqual(run(['more', 'start']), { heads: 15 });
});

test('假設檢定分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'hypothesis_test', page.frames).map(f => f.label), [
    '丟 20 次，出現 15 次正面\n公平的硬幣偏成這樣或更偏的機率 p ≈ 0.041\n比 0.05 小：不太像運氣，懷疑硬幣不公平',
    '丟 20 次，出現 14 次正面\n公平的硬幣偏成這樣或更偏的機率 p ≈ 0.115\n沒有比 0.05 小：公平的硬幣也常這樣',
    '丟 20 次，出現 13 次正面\n公平的硬幣偏成這樣或更偏的機率 p ≈ 0.263\n沒有比 0.05 小：公平的硬幣也常這樣',
    '丟 20 次，出現 16 次正面\n公平的硬幣偏成這樣或更偏的機率 p ≈ 0.012\n比 0.05 小：不太像運氣，懷疑硬幣不公平',
    '丟 20 次，出現 18 次正面\n公平的硬幣偏成這樣或更偏的機率 p 不到 0.001\n比 0.05 小：不太像運氣，懷疑硬幣不公平',
  ]);
});

test('假設檢定的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([15, 16, 17, 18, 19, 20].map(k => choose(20, k)), [15504, 4845, 1140, 190, 20, 1]); assert.strictEqual(choose(20, 14), 38760);
  assert.strictEqual(15504 + 4845 + 1140 + 190 + 20 + 1, 21700); assert.strictEqual(2 ** 20, 1048576);
  assert.deepStrictEqual([(21700 / 1048576).toFixed(4), ((38760 + 21700) / 1048576).toFixed(4)], ['0.0207', '0.0577']);     // 例題 1、2
  assert.strictEqual(Math.sqrt(100 * 0.5 * 0.5), 5); assert.strictEqual((1 - 0.954).toFixed(3), '0.046');                     // 例題 3
  assert.strictEqual(pValue(12) > 0.5, true);                                                                                 // 例題 3 的「12 次完全不稀奇」
  assert.strictEqual(pValue(5).toFixed(3), '0.041'); assert.strictEqual(20 * 0.05, 1);                                        // 試試看 1、3
  assert.deepStrictEqual([Math.round(1 / pValue(15)), Math.round(1 / pValue(14))], [24, 9]);                                  // 總結的「每 25 次」、例題 2 的「每 9 次」
  // 範例程式的算法：組合數乘完再除 20 次 2
  const loop = (k) => { let r = 1; for (let i = 0; i < k; i += 1) r = r * (20 - i) / (i + 1); for (let i = 0; i < 20; i += 1) r /= 2; return r; };
  const p = (heads) => { let sum = 0; for (let k = 0; k <= 20; k += 1) if (Math.abs(k - 10) >= Math.abs(heads - 10)) sum += loop(k); return sum; };
  assert.strictEqual(page.code.output, [13, 14, 15, 16].map(h => `${h} heads: p = ${p(h).toFixed(3)}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
