// tests/classroom-data_mining-data_quality.test.js（node --test）：資料探勘小教室「資料長什麼樣子」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.data_quality;
const box = page.sandbox;
const { AGES, mean, median, summary } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} 應該是 ${b}`);
const one = (v) => (Math.round(v * 10) / 10).toFixed(1);

test('資料長什麼樣子沙盒：三個決定各自可以打開、關上；每一種組合的筆數、平均、中位數', () => {
  assert.strictEqual(AGES.length, 12);
  const of = (ops) => { const s = summary(run(ops)); return [s.count, Math.round(s.mean * 10) / 10, s.median]; };
  assert.deepStrictEqual(of([]), [12, 42.9, 29]);
  assert.deepStrictEqual(of(['zero']), [10, 51.5, 31]);
  assert.deepStrictEqual(of(['typo']), [11, 28.6, 28]);
  assert.deepStrictEqual(of(['zero', 'typo']), [9, 35, 30]);
  assert.deepStrictEqual(of(['zero', 'typo', 'old']), [8, 28.8, 29]);
  assert.deepStrictEqual(run(['zero', 'zero']), box.init());           // 同一顆再按一次是放回來
  assert.deepStrictEqual(run(['zero', 'typo', 'start']), box.init());
  near(mean([1, 2, 6]), 3); assert.strictEqual(median([5, 1, 3]), 3); assert.strictEqual(median([4, 1, 3, 2]), 2.5);
});

test('資料長什麼樣子沙盒：每一種決定都有一句結論；拿掉 85 歲的時候說它是真的', () => {
  const last = (ops) => box.label(null, run(ops)).split('\n').slice(1).join('｜');
  assert.strictEqual(last([]), '兩個 0 歲是沒填，200 歲是打錯｜全算進去，跟櫃檯看到的對不上');
  assert.strictEqual(last(['zero']), '沒填的不算了，200 歲還在｜一筆打錯的，就把平均拉到 51.5 歲');
  assert.strictEqual(last(['zero', 'typo']), '剩下 9 筆都是真的會員｜85 歲少見但是真的，所以留著');
  for (const ops of [['old'], ['old', 'zero'], ['zero', 'typo', 'old']]) assert.strictEqual(last(ops), '85 歲的會員是真的，不該拿掉｜少見的值先問怎麼來的，再決定');
});

test('資料長什麼樣子分格圖：四格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'data_quality', page.frames).map(f => f.label), [
    '用 12 筆算：平均 42.9 歲，中位數 29 歲\n兩個 0 歲是沒填，200 歲是打錯\n全算進去，跟櫃檯看到的對不上',
    '用 11 筆算：平均 28.6 歲，中位數 28 歲\n200 歲拿掉了，沒填的 0 歲還在\n看起來合理，其實是被 0 拉低的',
    '用 9 筆算：平均 35 歲，中位數 30 歲\n剩下 9 筆都是真的會員\n85 歲少見但是真的，所以留著',
    '用 8 筆算：平均 28.8 歲，中位數 29 歲\n85 歲的會員是真的，不該拿掉\n少見的值先問怎麼來的，再決定',
  ]);
});

test('資料長什麼樣子的開場、例題、試試看和範例程式的數字對得起來', () => {
  const sum = AGES.reduce((a, b) => a + b, 0); const clean = AGES.filter(age => age !== 0 && age <= 120);
  assert.deepStrictEqual([sum, sum - 200, clean.length, mean(clean)], [515, 315, 9, 35]);                 // 例題 1
  assert.ok(page.analogy.includes('42.9') && page.summary.includes('35 歲'));
  assert.deepStrictEqual([30 / 200, 150 / 200], [0.15, 0.75]);                                             // 例題 3
  assert.deepStrictEqual([median(clean), median(AGES.filter(age => age !== 200)), median(AGES)], [30, 28, 29]);   // 試試看 1 的三個選項
  near((19 * 5 + 500) / 20, 29.75);                                                                        // 試試看 3：19 個人平均 5 萬，加上 500 萬大約 30 萬
  assert.strictEqual(page.code.output, `all: mean ${one(mean(AGES))}, median ${one(median(AGES))}\nclean: mean ${one(mean(clean))}, median ${one(median(clean))}\nmissing: ${AGES.filter(age => age === 0).length}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
