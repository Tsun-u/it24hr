// tests/classroom-radix_sort.test.js（node --test）：基數排序頁講義裡寫到的數字都算得出來
const test = require('node:test'); const assert = require('node:assert');
const page = require('../classroom/algorithms/radix_sort.js');

const digit = (x, place) => Math.floor(x / place) % 10;
// 照 place 那一位穩定地排一趟；stable = false 時同一格的前後對調
const pass = (xs, place, stable = true) => [...Array(10).keys()]
  .flatMap(d => { const same = xs.filter(x => digit(x, place) === d); return stable ? same : same.reverse(); });

test('圖解和核心觀念：21、13、31、10 照個位是 10、21、31、13，再照十位是 10、13、21、31', () => {
  const first = pass([21, 13, 31, 10], 1);
  assert.deepStrictEqual(first, [10, 21, 31, 13]);
  assert.deepStrictEqual(pass(first, 10), [10, 13, 21, 31]);
});

test('追蹤器的兩組輸入是同一批號碼的第一趟和第二趟，各 39 步', () => {
  const [first, second] = page.trace.inputs;
  const runs = page.trace.runs;
  assert.strictEqual(runs[first.label].at(-1).out, '10 21 31 13\n');
  assert.strictEqual(second.values.data, '10, 21, 31, 13');
  assert.strictEqual(runs[second.label].at(-1).out, '10 13 21 31\n');
  for (const steps of Object.values(runs)) assert.ok(steps.length <= 40);
});

test('常見誤解：從最高位開始會排錯、取十位數、合併排序的比較次數', () => {
  assert.deepStrictEqual(pass(pass([21, 13], 10), 1), [21, 13]);
  assert.strictEqual(472 % 100, 72);
  assert.strictEqual(digit(472, 10), 7);
  assert.strictEqual(digit(7, 10), 0);
  // 合併排序最差的比較次數：n × ⌈log₂ n⌉ − 2^⌈log₂ n⌉ + 1
  const worst = (n) => { const h = Math.ceil(Math.log2(n)); return n * h - 2 ** h + 1; };
  assert.strictEqual(worst(2000), 19953);
  assert.strictEqual(worst(1e6), 18951425);
  assert.strictEqual(8 * (2 * 2000 + 10), 32080);
  assert.strictEqual(8 * (2 * 1e6 + 10), 16000080);
});

test('跑幾步：一趟 4010 步、8 趟 32080 步；兩位一組 4 趟 16400 步', () => {
  assert.ok(page.cost.note.text.includes('2 × 2000 + 10 = 4010'));
  assert.ok(page.cost.note.text.includes('32080'));
  assert.strictEqual(4 * (4000 + 100), 16400);
});

test('試試看：第一題錯的選項各對到一種做錯的方法，第二題填 10、1000、3 得到 2、4、5', () => {
  const a = [52, 17, 41, 32];
  assert.deepStrictEqual(pass(a, 1), [41, 52, 32, 17]);
  assert.deepStrictEqual(pass(a, 1, false).slice(1, 3), [32, 52]);
  assert.deepStrictEqual([...a].sort((x, y) => x - y).slice(1, 3), [32, 41]);
  assert.deepStrictEqual(a.slice(1, 3), [17, 41]);
  assert.deepStrictEqual([100, 10, 1000, 3].map(place => digit(4725, place)), [7, 2, 4, 5]);
  assert.deepStrictEqual(page.tryit[2].options, [2010, 6 * 2010, 6 * 1000 * 10, 6 * 1000].map(String));
});
