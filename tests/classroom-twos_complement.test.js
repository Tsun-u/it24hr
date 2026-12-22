// tests/classroom-twos_complement.test.js（node --test）：計算機組織小教室「2 的補數」頁的 8 位元暫存器沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.co.twos_complement;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const at = (value) => ({ ...box.init(), value });

test('2 的補數沙盒：00000000 減 1 是 11111111，再加 1 回到 0（進位丟掉）', () => {
  const minusOne = run(['dec']);
  assert.strictEqual(minusOne.value, 0b11111111);
  assert.deepStrictEqual(minusOne.changed, Array(8).fill(true));
  assert.strictEqual(run(['inc'], minusOne).value, 0);
});

test('2 的補數沙盒：取負數是反相加一，5 變成 11111011；0 和 -128 取負數還是自己', () => {
  const five = at(5);
  const minusFive = box.apply(five, 'neg');
  assert.strictEqual(minusFive.last.flipped, 0b11111010);
  assert.strictEqual(minusFive.value, 0b11111011);
  assert.strictEqual(box.apply(minusFive, 'neg').value, 5);
  assert.strictEqual(box.apply(at(0), 'neg').value, 0);
  assert.strictEqual(box.apply(at(0b10000000), 'neg').value, 0b10000000);
});

test('2 的補數沙盒：127 加 1 和 -128 減 1 的說明寫溢位，其他的加減不寫', () => {
  const over = run(['max', 'inc']);
  assert.strictEqual(over.value, 0b10000000);
  assert.match(box.label('inc', over), /溢位/);
  assert.match(box.label('dec', box.apply(over, 'dec')), /溢位/);
  assert.doesNotMatch(box.label('inc', run(['inc'])), /溢位/);
  assert.doesNotMatch(box.label('inc', run(['dec', 'inc'])), /溢位/);
});

test('2 的補數沙盒：算出來的 -5 和 127 + 1 跟範例程式的輸出一樣', () => {
  const minusFive = box.apply(at(5), 'neg').value.toString(2);
  const wrapped = box.label('inc', run(['max', 'inc'])).match(/→ (-?\d+)/)[1];
  assert.strictEqual(page.code.output, `5 -> 00000101 / -5 -> ${minusFive} / 127 + 1 -> ${wrapped}`);
});

test('2 的補數分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('co', 'twos_complement', page.frames).map(f => f.label), [
    '00000000 + 1 = 00000001：0 → 1',
    '反相 11111110，加一 11111111：1 → -1',
    '跳到 01111111：127，8 個位元存得下的最大值',
    '01111111 + 1 = 10000000：127 → -128\n正數加 1 卻變成負數：溢位（overflow）',
    '反相 01111111，加一 10000000：-128 → -128\n-128 沒有對應的 +128，取負數還是它自己',
  ]);
});
