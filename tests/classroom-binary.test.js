// tests/classroom-binary.test.js（node --test）：計算機概論小教室「二進位」頁的卡片沙盒、分格圖，以及內文提到的每個換算
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.binary;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const value = (s) => parseInt(s.on.map(Number).join(''), 2);

test('猜數字卡片：每個 0～31 指出的卡片都不一樣，左上角加起來就是那個數字', () => {
  const { WEIGHTS, cardNumbers } = page.cards;
  const answers = new Set();
  for (let n = 0; n < 32; n++) {
    const picked = WEIGHTS.filter(w => cardNumbers(w).includes(n));
    assert.strictEqual(picked.reduce((a, b) => a + b, 0), n);
    answers.add(picked.join());
  }
  assert.strictEqual(answers.size, 32);
  for (const w of WEIGHTS) assert.strictEqual(cardNumbers(w)[0], w);   // 份量就是卡片上的第一個數字
});

test('二進位沙盒：按一次是有、再按一次是沒有；五張都有是 31', () => {
  assert.strictEqual(value(run(['16', '4', '2'])), 22);
  assert.strictEqual(value(run(['16', '4', '2', '4'])), 18);
  assert.strictEqual(value(run(['16', '8', '4', '2', '1'])), 31);
});

test('二進位分格圖：五格的圖說從 16 湊到 31', () => {
  assert.deepStrictEqual(CR.replay('intro', 'binary', page.frames).map(f => f.label), [
    '16 那張改成「有」\n10000 ＝ 16',
    '4 那張改成「有」\n10100 ＝ 16＋4 ＝ 20',
    '2 那張改成「有」\n10110 ＝ 16＋4＋2 ＝ 22',
    '8 那張改成「有」\n11110 ＝ 16＋8＋4＋2 ＝ 30',
    '1 那張改成「有」\n11111 ＝ 16＋8＋4＋2＋1 ＝ 31',
  ]);
});

test('二進位試試看：答案跟實際換算一致', () => {
  const [cards, read, write] = page.tryit;
  const least = Math.ceil(Math.log2(100));   // 分得開 100 個數字的最少張數
  assert.strictEqual(cards.options[cards.answer], `${least} 張`);
  assert.strictEqual(Number(read.options[read.answer]), parseInt('10011', 2));
  assert.strictEqual(parseInt(write.options[write.answer], 2), 13);
  assert.deepStrictEqual(write.options.map(o => parseInt(o, 2)), [11, 22, 13, 14]);
  assert.strictEqual(page.guess.options[page.guess.answer], `${2 ** 5} 種`);
});

test('課外補充：廠商的 1TB 換成 2 的 30 次方一個單位，大約是 931', () => {
  assert.strictEqual(Math.round(1e12 / 2 ** 30), 931);
  assert.strictEqual(2 ** 30, 1073741824);
});
