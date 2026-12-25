// tests/classroom-probability-bayes.test.js（node --test）：機率統計小教室「貝氏定理」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.bayes;
const box = page.sandbox;
const { PEOPLE, PREVALENCE, TEST, crowd } = page.math;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const bayes = (prior, hit, miss) => hit * prior / (hit * prior + miss * (1 - prior));

test('貝氏沙盒：十萬人分成四群的人數都是整數，而且數人頭的答案跟貝氏定理的式子一樣', () => {
  for (const prev of Object.keys(PREVALENCE)) for (const kind of Object.keys(TEST)) {
    const c = crowd({ prev, test: kind }); const { rate } = PREVALENCE[prev]; const { hit, miss } = TEST[kind];
    near(c.sick, PEOPLE * rate, 1e-6); near(c.truePositive, c.sick * hit, 1e-6); near(c.falsePositive, c.well * miss, 1e-6);
    near(c.posterior, bayes(rate, hit, miss)); assert.strictEqual(c.sick + c.well, PEOPLE);
  }
  assert.deepStrictEqual(crowd({ prev: 'mid', test: 'sharp' }), { sick: 1000, well: 99000, truePositive: 990, falsePositive: 990, positive: 1980, posterior: 0.5 });
  assert.deepStrictEqual(box.init(), { prev: 'mid', test: 'sharp' });
  assert.deepStrictEqual(box.apply({ prev: 'mid', test: 'sharp' }, 'weak'), { prev: 'mid', test: 'weak' });
  assert.deepStrictEqual(box.apply({ prev: 'mid', test: 'weak' }, 'rare'), { prev: 'rare', test: 'weak' });
  assert.deepStrictEqual(box.apply({ prev: 'rare', test: 'weak' }, 'start'), { prev: 'mid', test: 'sharp' });
});

test('貝氏分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'bayes', page.frames).map(f => f.label), [
    '十萬人裡 1000 人有病，用準確度 99% 的檢驗\n陽性 1980 人：有病 990 人，沒病 990 人\n陽性的人真的有病：990 ÷ 1980 = 0.5',
    '十萬人裡 100 人有病，用準確度 99% 的檢驗\n陽性 1098 人：有病 99 人，沒病 999 人\n陽性的人真的有病：99 ÷ 1098 ≈ 0.09',
    '十萬人裡 10000 人有病，用準確度 99% 的檢驗\n陽性 10800 人：有病 9900 人，沒病 900 人\n陽性的人真的有病：9900 ÷ 10800 ≈ 0.917',
    '十萬人裡 1000 人有病，用準確度 99% 的檢驗\n陽性 1980 人：有病 990 人，沒病 990 人\n陽性的人真的有病：990 ÷ 1980 = 0.5',
    '十萬人裡 1000 人有病，用準確度 90% 的檢驗\n陽性 10800 人：有病 900 人，沒病 9900 人\n陽性的人真的有病：900 ÷ 10800 ≈ 0.083',
  ]);
});

test('貝氏的例題、試試看和範例程式的數字對得起來', () => {
  near(0.99 * 0.01 + 0.01 * 0.99, 0.0198); near(bayes(0.01, 0.99, 0.01), 0.5);          // 例題 2
  near(bayes(0.5, 0.99, 0.01), 0.99);                                                   // 例題 3
  assert.deepStrictEqual([1000 - 990, 99000 - 990, 10 + 98010], [10, 98010, 98020]); assert.strictEqual((10 / 98020).toFixed(4), '0.0001');   // 例題 4
  assert.strictEqual((99 / (99 + 999)).toFixed(2), '0.09');                             // 試試看 1
  near(0.2 * 0.6 / (0.2 * 0.6 + 0.8 * 0.05), 0.75); assert.strictEqual((0.6 / 0.65).toFixed(2), '0.92');   // 試試看 2
  assert.strictEqual(page.code.output, [0.001, 0.01, 0.1].map(p => `prior ${p.toFixed(3)}: ${bayes(p, 0.99, 0.01).toFixed(3)}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
