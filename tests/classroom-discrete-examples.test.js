// tests/classroom-discrete-examples.test.js（node --test）：離散數學每頁三題例題（基本 → 變化 → 反過來問），第三題的數字驗算
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const pages = CR.PAGES.discrete;

test('離散數學：每一頁有三題例題', () => {
  for (const [id, page] of Object.entries(pages)) assert.strictEqual(page.examples.length, 3, `${id} 的例題不是三題`);
});

test('離散數學第三題例題的數字', () => {
  // 歸納法：2ⁿ > n² 在 1 成立、2 到 4 不成立、5 之後成立
  const holds = (n) => 2 ** n > n * n;
  assert.deepStrictEqual([1, 2, 3, 4, 5].map(holds), [true, false, false, false, true]);
  for (let n = 5; n <= 60; n += 1) { assert.ok(holds(n)); assert.ok(2 * n * n > (n + 1) ** 2); }
  // 關係：{1, 2} 和 {3, 4, 5} 兩堆共 13 對
  assert.strictEqual(2 * 2 + 3 * 3, 13);
  // 函數：4 個元素之間一對一且映成的函數有 4! 個
  assert.strictEqual(4 * 3 * 2 * 1, 24);
  // 鴿籠：10 顆球，3 箱保證 4 顆、4 箱只保證 3 顆
  assert.deepStrictEqual([Math.ceil(10 / 3), Math.ceil(10 / 4)], [4, 3]);
  // 排列組合：C(10, 2) = 45
  assert.strictEqual(pages.counting.numbers.combinations(10, 2), 45);
  // 排容：三群至少勾一個的 29 人，跟沙盒走完三步的數字一樣
  assert.strictEqual(pages.inclusion_exclusion.numbers.runningTotal('three', 3), 29);
  // 遞迴關係：2、5、11、23、47 符合 a(n) = 2a(n - 1) + 1 和 3 × 2ⁿ⁻¹ - 1
  const terms = [2, 5, 11, 23, 47];
  terms.forEach((a, i) => { assert.strictEqual(a, 3 * 2 ** i - 1); if (i) assert.strictEqual(a, 2 * terms[i - 1] + 1); });
  // 一筆畫：田字加上 B–D、F–H 兩條線之後沒有奇數的點
  const { GRAPHS, oddVertices } = pages.euler_path.graphs;
  assert.deepStrictEqual(oddVertices({ ...GRAPHS.tian, edges: [...GRAPHS.tian.edges, 'BD', 'FH'] }), []);
});
