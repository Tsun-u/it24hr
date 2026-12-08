// tests/classroom-amortized.test.js（node --test）：演算法進階篇「攤銷分析」的沙盒、分格圖和講義裡的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.algorithms.amortized;
const box = page.sandbox;
const press = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('開場和總結：買到第 1025 本，大一倍一共搬 2047 本，多一格搬 524800 本', () => {
  assert.strictEqual(box.totalMoves(1025, 'double'), 2047);
  assert.strictEqual(box.totalMoves(1025, 'plus'), 524800);
  assert.strictEqual(box.totalMoves(1024, 'double'), 1023);   // 第 1025 本那一次搬 1024 本
  assert.strictEqual((1024 * 1025) / 2, 524800);
  // 第 513 本搬完以後，第 514 到第 1024 本連續 511 本都不用搬
  assert.strictEqual(box.totalMoves(1024, 'double') - box.totalMoves(513, 'double'), 0);
  assert.strictEqual(1024 - 513, 511);
});

test('攤銷沙盒：大一倍的書櫃只在第 2、3、5、9 本搬書，多一格的每一本都搬', () => {
  let s = box.init(); const double = [], plus = [];
  for (let k = 1; k <= 9; k++) { s = box.apply(s, 'buy'); double.push(s.double.moved); plus.push(s.plus.moved); }
  assert.deepStrictEqual(double, [0, 1, 2, 0, 4, 0, 0, 0, 8]);
  assert.deepStrictEqual(plus, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepStrictEqual([s.double.cap, s.double.total, s.plus.cap, s.plus.total], [16, 15, 9, 36]);
});

test('攤銷沙盒：買 4 本等於買四次一本；最多 16 本，再買就說放不下、狀態不變', () => {
  const four = press(['buy', 'buy4']), ones = press(['buy', 'buy', 'buy', 'buy', 'buy']);
  assert.deepStrictEqual([four.double.size, four.double.cap, four.double.total, four.plus.total],
    [ones.double.size, ones.double.cap, ones.double.total, ones.plus.total]);
  const full = press(['buy4', 'buy4', 'buy4', 'buy4']);
  assert.deepStrictEqual([full.double.size, full.double.total, full.plus.total], [16, 15, 120]);
  const more = box.apply(full, 'buy');
  assert.strictEqual(more.error, 'full');
  assert.strictEqual(more.double.size, 16);
  assert.strictEqual(box.apply(press(['buy4', 'buy4', 'buy4', 'buy']), 'buy4').error, 'full');
});

test('怎麼算：記帳法每本收 3 元，存款是 2、3、3、5、3、5、7、9、3，從來不是負的', () => {
  let balance = 0, before = 0; const rows = [];
  for (let k = 1; k <= 9; k++) {
    const total = box.totalMoves(k, 'double');
    balance += 3 - 1 - (total - before); before = total; rows.push(balance);
  }
  assert.deepStrictEqual(rows, [2, 3, 3, 5, 3, 5, 7, 9, 3]);
  for (const b of rows) assert.ok(page.howto[2].code.includes(String(b)));
});

test('怎麼算：二進位計數器從 0 數到 16，一共改 31 個位元', () => {
  let flips = 0;
  for (let x = 0; x < 16; x++) flips += ((x ^ (x + 1)).toString(2).match(/1/g) || []).length;
  assert.strictEqual(flips, 31);
  assert.strictEqual(16 + 8 + 4 + 2 + 1, 31);
});

test('攤銷分格圖：一本一本買到第 5 本，再買 4 本到第 9 本', () => {
  const frames = CR.replay('algorithms', 'amortized', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '買第 1 本：大一倍的書櫃還有空位，不用搬（累計 0 本）；多一格的也不用搬（累計 0 本）',
    '買第 2 本：大一倍的書櫃換成 2 格、搬 1 本（累計 1 本）；多一格的搬 1 本（累計 1 本）',
    '買第 3 本：大一倍的書櫃換成 4 格、搬 2 本（累計 3 本）；多一格的搬 2 本（累計 3 本）',
    '買第 4 本：大一倍的書櫃還有空位，不用搬（累計 3 本）；多一格的搬 3 本（累計 6 本）',
    '買第 5 本：大一倍的書櫃換成 8 格、搬 4 本（累計 7 本）；多一格的搬 4 本（累計 10 本）',
    '再買 4 本，到第 9 本：大一倍的書櫃換成 16 格、搬 8 本（累計 15 本）；多一格的搬 26 本（累計 36 本）',
  ]);
});
