// tests/classroom-paging.test.js（node --test）：作業系統小教室「分頁」頁的載入、位址換算沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.os.paging;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('分頁沙盒：三頁依序放進編號最小的空頁框 1、2、4，跳過別的程式佔的 0、3', () => {
  const s = run(['load', 'load', 'load']);
  assert.deepStrictEqual(s.table, [1, 2, 4]);
  assert.strictEqual(box.apply(s, 'load').error, 'full');
});

test('分頁沙盒：載入後換算 6、11、20 三個位址，跟範例程式的輸出一樣', () => {
  const s = run(['load', 'load', 'load']);
  const physical = ['a6', 'a11', 'a20'].map(op => box.apply(s, op).last.physical);
  assert.deepStrictEqual(physical, [14, 19, 36]);
  assert.strictEqual(page.code.output, '6 -> 14 / 11 -> 19 / 20 -> 36 / 27 -> out of range');
});

test('分頁沙盒：那一頁還沒載入是分頁錯誤；位址 27 在第 3 頁，超出程式的範圍', () => {
  const s = run(['load']);
  assert.strictEqual(box.apply(s, 'a6').error, null);
  assert.strictEqual(box.apply(s, 'a11').error, 'fault');
  assert.strictEqual(box.apply(run(['load', 'load', 'load']), 'a27').error, 'range');
});

test('分頁分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('os', 'paging', page.frames).map(f => f.label), [
    '第 0 頁放進頁框 1（編號最小的空位）',
    '第 1 頁放進頁框 2（編號最小的空位）',
    '第 2 頁放進頁框 4（編號最小的空位）',
    '位址 6 ÷ 8 = 0 餘 6：頁號 0、偏移量 6\n第 0 頁在頁框 1 → 1 × 8 + 6 = 14',
    '位址 20 ÷ 8 = 2 餘 4：頁號 2、偏移量 4\n第 2 頁在頁框 4 → 4 × 8 + 4 = 36',
  ]);
});
