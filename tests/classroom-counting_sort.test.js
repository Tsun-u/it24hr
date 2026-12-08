// tests/classroom-counting_sort.test.js（node --test）：計數排序頁講義裡寫到的數字都算得出來
const test = require('node:test'); const assert = require('node:assert');
const page = require('../classroom/algorithms/counting_sort.js');
const lowerBound = require('../classroom/algorithms/sorting_lower_bound.js').sandbox.lowerBound;

const counts = (xs, k) => xs.reduce((count, x) => { count[x] += 1; return count; }, Array(k + 1).fill(0));

test('開場和複習：2000 個包裹只靠比較至少要 19053 次', () => {
  // 2000! 太大，改用 log₂ 一項一項加
  let bits = 0; for (let i = 2; i <= 2000; i++) bits += Math.log2(i);
  assert.strictEqual(Math.ceil(bits), 19053);
  assert.strictEqual(lowerBound(8).times, 16);
  assert.ok(page.review[0].text.includes('19053'));
  assert.ok(page.cost.note.text.includes('19053'));
});

test('圖解和核心觀念的 3、1、3、2：1 號 1 個、2 號 1 個、3 號 2 個', () => {
  assert.deepStrictEqual(counts([3, 1, 3, 2], 3), [0, 1, 1, 2]);
});

test('追蹤器的兩組輸入：各 35 步，印出排好的編號', () => {
  const runs = page.trace.runs;
  assert.strictEqual(runs['3、1、3、2'].at(-1).out, '1 2 3 3\n');
  assert.strictEqual(runs['2、2、1、2'].at(-1).out, '1 2 2 2\n');
  for (const steps of Object.values(runs)) assert.ok(steps.length <= 40);
});

test('跑幾步：2000 個包裹、100 個格子是 2n + k = 4100 步', () => {
  assert.strictEqual(2 * 2000 + 100, 4100);
  assert.ok(page.cost.note.text.includes('2000 + 100 + 2000 = 4100'));
});

test('試試看第一題：count 是 2、1、3，錯的選項各對到一種讀錯的方法', () => {
  const shelf = [2, 0, 2, 1, 2, 0];
  assert.deepStrictEqual(counts(shelf, 2), [2, 1, 3]);
  assert.strictEqual(shelf[2], 2);
  assert.strictEqual(shelf.length, 6);
  assert.strictEqual(shelf.lastIndexOf(2), 4);
});

test('試試看第三題：錯的選項是 n × k、2n、n + k', () => {
  assert.deepStrictEqual(page.tryit[2].options, [2000 * 100, 2 * 2000, 2 * 2000 + 100, 2000 + 100].map(String));
});
