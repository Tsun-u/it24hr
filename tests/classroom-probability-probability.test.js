// tests/classroom-probability.test.js（node --test）：機率統計小教室「機率是什麼」頁的模擬、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.probability;
const box = page.sandbox;
const { SEED, next, isHeads, LIMIT, toss } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('機率模擬：種子固定所以結果固定；丟得越多比例越靠近 0.5，但正反的差距沒有縮小；五連正之後的下一次大約一半一半', () => {
  assert.deepStrictEqual(toss(10).heads, toss(10).heads);
  const at = [20, 120, 1120, 2120, 10000, 20000].map(toss);
  assert.deepStrictEqual(at.map(r => [r.heads, r.tails]), [[12, 8], [70, 50], [588, 532], [1097, 1023], [5052, 4948], [10059, 9941]]);
  const ratioGap = at.slice(1).map(r => Math.abs(r.heads / r.n - 0.5)); const countGap = at.slice(1).map(r => Math.abs(r.heads - r.tails));
  for (let i = 1; i < ratioGap.length; i += 1) { assert.ok(ratioGap[i] < ratioGap[i - 1], `比例第 ${i} 步`); assert.ok(countGap[i] > countGap[i - 1], `差距第 ${i} 步`); }
  const after = toss(LIMIT).afterStreak; assert.ok(after.heads + after.tails > 500 && Math.abs(after.heads / (after.heads + after.tails) - 0.5) < 0.02);
  assert.deepStrictEqual(toss(2120).afterStreak, { heads: 35, tails: 35 });
  const big = toss(LIMIT); assert.ok(big.trail.length <= 241 && big.trail[big.trail.length - 1][0] === LIMIT);
  let x = SEED; let heads = 0; for (let i = 0; i < 10; i += 1) { x = next(x); heads += isHeads(x) ? 1 : 0; } assert.strictEqual(heads, toss(10).heads);
});

test('機率沙盒：從 10 次開始，三顆按鈕各多丟 10、100、1000 次；丟滿會說夠了', () => {
  assert.deepStrictEqual(box.init(), { n: 10 });
  assert.deepStrictEqual(run(['ten', 'hundred', 'thousand']), { n: 1120 });
  assert.deepStrictEqual(run(Array(20).fill('thousand')), { n: 19010, error: 'enough' });
  assert.deepStrictEqual(run(['hundred', 'start']), { n: 10 });
});

test('機率分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'probability', page.frames).map(f => f.label), [
    '丟了 10 次：正面 9 次，比例 0.9\n正面比反面多 8 次\n連五次正面之後的下一次：正面 2 回、反面 1 回',
    '丟了 20 次：正面 12 次，比例 0.6\n正面比反面多 4 次\n連五次正面之後的下一次：正面 2 回、反面 1 回',
    '丟了 120 次：正面 70 次，比例 0.583\n正面比反面多 20 次\n連五次正面之後的下一次：正面 3 回、反面 4 回',
    '丟了 1120 次：正面 588 次，比例 0.525\n正面比反面多 56 次\n連五次正面之後的下一次：正面 13 回、反面 18 回',
    '丟了 2120 次：正面 1097 次，比例 0.517\n正面比反面多 74 次\n連五次正面之後的下一次：正面 35 回、反面 35 回',
  ]);
});

test('機率的例題、試試看、用途和範例程式的數字對得起來', () => {
  const dice = []; for (let a = 1; a <= 6; a += 1) for (let b = 1; b <= 6; b += 1) dice.push([a, b]);
  const count = (ok) => dice.filter(ok).length;
  assert.deepStrictEqual([count(([a, b]) => a + b === 7), count(([a, b]) => a === 6 || b === 6), count(([a, b]) => a + b === 2), count(([a, b]) => a + b === 3)], [6, 11, 1, 2]);   // 例題 2、3，試試看 2
  assert.strictEqual((11 / 36).toFixed(3), '0.306'); assert.strictEqual(2 ** 6, 64); assert.strictEqual(20 * 0.3, 6);   // 例題 1、3、4
  assert.strictEqual((520 + 500) / 2000, 0.51); assert.strictEqual(1 - 1 / 8, 7 / 8);                                 // 試試看 1、3
  assert.strictEqual(Math.round((1 - 0.99 ** 100) * 100), 63);                                                         // 用途：抽卡
  assert.strictEqual(page.code.output, [10, 100, 1000, 10000].map(n => `n = ${n}: heads ${toss(n).heads}, ratio ${(toss(n).heads / n).toFixed(3)}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
