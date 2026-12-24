// tests/classroom-counting.test.js（node --test）：離散數學小教室「排列與組合」頁的沙盒、分格圖與內文引用的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.counting;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { permutations, combinations, count } = page.numbers;

test('排列組合沙盒：四種規則各是 16、12、6、10 種', () => {
  assert.strictEqual(count(box.init()), 16);
  assert.strictEqual(count(run(['repeat'])), 12);
  assert.strictEqual(count(run(['repeat', 'order'])), 6);
  assert.strictEqual(count(run(['order'])), 10);
});

test('排列組合沙盒：說明寫現在的規則、從幾種變成幾種、怎麼算', () => {
  assert.strictEqual(box.label('repeat', run(['repeat'])), '順序有差、不能重複：16 種變成 12 種\n4 × 3 = 12 種（排列）');
  assert.strictEqual(box.label('order', run(['repeat', 'order'])), '順序沒差、不能重複：12 種變成 6 種\n4 × 3 ÷ 2 = 6 種（組合）');
});

test('排列組合分格圖：四格走過排列、組合、可重複的組合，再回到全部', () => {
  assert.deepStrictEqual(CR.replay('discrete', 'counting', page.frames).map(f => count(f.state)), [12, 6, 10, 16]);
});

test('排列組合頁：內文、例題、試試看和範例程式的數字', () => {
  assert.strictEqual(permutations(10, 4), 5040);
  assert.strictEqual(combinations(5, 2), 10);
  assert.strictEqual(combinations(49, 6), 13983816);          // 大樂透
  assert.strictEqual(combinations(52, 5), 2598960);           // 撲克牌 5 張
  assert.strictEqual(permutations(10, 10), 3628800);          // 10 個東西的排列
  assert.ok(permutations(15, 15) > 1e12);
  assert.strictEqual(Math.round(62 ** 8 / 1e12), 218);        // 62⁸ 大約 218 兆
  assert.strictEqual(permutations(8, 3), 336);
  assert.strictEqual(combinations(6, 2), 15);
  assert.strictEqual(26 ** 3 * 10 ** 4, 175760000);
  assert.strictEqual(page.code.output, `pick 2 of 4: 16 12 10 6\nsuitcase lock: 10000, all different: 5040\nC(5, 2) = 10, C(49, 6) = 13983816`);
});
