// tests/classroom-floating_point.test.js（node --test）：計算機組織小教室「浮點數」頁的三段位元沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.co.floating_point;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const last = (ops) => box.label(ops[ops.length - 1], run(ops));

test('浮點數沙盒：還沒挑數字就按下一步、三段填好再按下一步，各有一句說明，狀態不變', () => {
  assert.strictEqual(run(['next']).error, 'pick');
  const done = run(['n575', 'next', 'next']);
  assert.strictEqual(done.stage, 2);
  const again = box.apply(done, 'next');
  assert.strictEqual(again.error, 'done');
  assert.strictEqual(again.stage, 2);
  assert.strictEqual(box.apply(again, 'n01').stage, 0);
});

test('浮點數沙盒：5.75 和 0.1 填好的三段，跟範例程式印的一樣', () => {
  const fields = (key) => last([key, 'next', 'next']).match(/符號 ([01])（.*?）、指數 ([01]{8})/).slice(1);
  assert.deepStrictEqual(fields('n575'), ['0', '10000001']);
  assert.deepStrictEqual(fields('n01'), ['0', '01111011']);
  assert.strictEqual(page.code.output, '0.1 + 0.2 == 0.3 -> false / 5.75 -> 0 10000001 01110000000000000000000 / 0.1 -> 0 01111011 10011001100110011001101');
  assert.strictEqual(0.1 + 0.2 === 0.3, false);
});

test('浮點數沙盒：-5.75 只有符號跟 5.75 不同；存得下的寫「剛好」，0.1 寫比它多一點點', () => {
  assert.match(last(['nm575']), /^-5\.75 是負數，先看 5\.75：二進位是 101\.11$/);
  assert.match(last(['nm575', 'next', 'next']), /^符號 1（負數）、指數 10000001，.*\n存進去的值剛好是 -5\.75$/);
  assert.match(last(['n01', 'next', 'next']), /比 0\.1 多一點點$/);
  assert.ok(Math.fround(0.1) > 0.1);
});

test('浮點數分格圖：六格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('co', 'floating_point', page.frames).map(f => f.label), [
    '5.75 的二進位是 101.11',
    '小數點往左移 2 位：1.0111 × 2 的 2 次方\n指數 2 加上偏移值 127 = 129，二進位 10000001',
    '符號 0（正數）、指數 10000001，小數部分填小數點後面的 0111、不夠 23 格補 0\n存進去的值剛好是 5.75',
    '0.1 的二進位是 0.000110011001100…，0011 一直重複，寫不完',
    '小數點往右移 4 位：1.100110011… × 2 的 -4 次方\n指數 -4 加上偏移值 127 = 123，二進位 01111011',
    '符號 0（正數）、指數 01111011，小數部分只有 23 格，後面的捨入\n存進去的值是 0.100000001490116…，比 0.1 多一點點',
  ]);
});
