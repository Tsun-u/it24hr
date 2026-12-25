// tests/classroom-probability-likelihood.test.js（node --test）：機率統計小教室「最大概似估計」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.likelihood;
const box = page.sandbox;
const { DATA, GUESSES, choose, likelihood, best } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);

test('概似沙盒：兩批資料的概似都在正面的比例（0.7）最大，而且畫得進圖裡；資料多的山峰比較尖', () => {
  for (const data of Object.keys(DATA)) {
    assert.strictEqual(best(data), 0.7);
    for (let p = 0.01; p < 1; p += 0.01) assert.ok(likelihood(data, p) <= likelihood(data, 0.7) + 1e-15, `${data} ${p}`);
    assert.ok(likelihood(data, 0.7) < { d10: 0.3, d100: 0.1 }[data]);
  }
  const ratio = (data) => likelihood(data, 0.6) / likelihood(data, 0.7);
  assert.ok(ratio('d100') < ratio('d10')); assert.strictEqual(choose(10, 7), 120);
  // 用很小的 h 估對數概似的斜率：在 0.7 是 0，式子是 7/p − 3/(1 − p)
  const slope = (p, h = 1e-6) => (Math.log(likelihood('d10', p + h)) - Math.log(likelihood('d10', p - h))) / (2 * h);
  near(slope(0.7), 0, 1e-5); near(slope(0.4), 7 / 0.4 - 3 / 0.6, 1e-5);
});

test('概似沙盒：從猜 0.5 開始；換資料不改猜測；猜到頭會說範圍', () => {
  assert.deepStrictEqual(box.init(), { data: 'd10', guess: 4 }); assert.strictEqual(GUESSES[4], 0.5);
  assert.deepStrictEqual(run(['higher', 'd100']), { data: 'd100', guess: 5 });
  assert.deepStrictEqual(run(['lower', 'lower', 'lower', 'lower', 'lower']), { data: 'd10', guess: 0, error: 'edge' });
  assert.deepStrictEqual(run(['higher', 'higher', 'higher', 'higher', 'higher']), { data: 'd10', guess: 8, error: 'edge' });
  assert.deepStrictEqual(run(['d100', 'higher', 'start']), { data: 'd10', guess: 4 });
});

test('概似分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'likelihood', page.frames).map(f => f.label), [
    '猜正面的機率是 0.5\n這種硬幣丟 10 次出現 7 次正面的機率：0.117\n猜 0.7 的時候最大：0.267',
    '猜正面的機率是 0.6\n這種硬幣丟 10 次出現 7 次正面的機率：0.215\n猜 0.7 的時候最大：0.267',
    '猜正面的機率是 0.7\n這種硬幣丟 10 次出現 7 次正面的機率：0.267\n這是所有猜測裡最大的',
    '猜正面的機率是 0.8\n這種硬幣丟 10 次出現 7 次正面的機率：0.201\n猜 0.7 的時候最大：0.267',
    '猜正面的機率是 0.8\n這種硬幣丟 100 次出現 70 次正面的機率：0.005\n猜 0.7 的時候最大：0.087',
    '猜正面的機率是 0.7\n這種硬幣丟 100 次出現 70 次正面的機率：0.087\n這是所有猜測裡最大的',
  ]);
});

test('概似的例題、試試看和範例程式的數字對得起來', () => {
  const L = (p) => likelihood('d10', p); const big = (p) => likelihood('d100', p);
  assert.deepStrictEqual([L(0.5), L(0.6), L(0.7), L(0.8), L(0.9)].map(v => v.toFixed(3)), ['0.117', '0.215', '0.267', '0.201', '0.057']);   // 例題 1、總結
  assert.deepStrictEqual([(L(0.6) / L(0.7)).toFixed(2), big(0.6).toFixed(4), big(0.7).toFixed(4), (big(0.6) / big(0.7)).toFixed(2)], ['0.81', '0.0100', '0.0868', '0.12']);   // 例題 3
  assert.ok(big(0.7) / big(0.6) > 8 && big(0.7) / big(0.6) < 9);   // 「差了八倍多」
  assert.strictEqual(20 * 0.25, 5); assert.strictEqual(12 / 20, 0.6); assert.strictEqual(0.5 ** 3, 1 / 8);   // 例題 4、試試看 1、常見誤解
  const ll = (p) => 7 * Math.log(p) + 3 * Math.log(1 - p); let top = 0.01;
  for (let i = 1; i <= 99; i += 1) { const p = i / 100.0; if (ll(p) > ll(top)) top = p; }
  assert.strictEqual(page.code.output, `best p: ${top.toFixed(2)}\nlikelihood at 0.5: ${(120 * Math.exp(ll(0.5))).toFixed(3)}\nlikelihood at 0.7: ${(120 * Math.exp(ll(0.7))).toFixed(3)}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
