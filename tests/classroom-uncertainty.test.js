// tests/classroom-uncertainty.test.js（node --test）：人工智慧概論小教室「不確定的推理」頁的證據沙盒、分格圖與文字裡的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.uncertainty;
const box = page.sandbox;
const { chance } = page.mail;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('證據沙盒：40% → 免費 87% → 聯絡人 31% → 連結 73%，跟範例程式一樣', () => {
  const values = [[], ['free'], ['free', 'friend'], ['free', 'friend', 'link']].map(chance);
  assert.deepStrictEqual(values, page.code.output.match(/\d+(?=%)/g).map(Number));
  assert.match(box.label('free', run(['free'])), /一萬封裡，符合的有垃圾信 2,000 封、正常信 300 封$/);
});

test('證據沙盒：再按一次拿掉；加進來的順序不影響結果', () => {
  assert.deepStrictEqual(run(['free', 'free']).seen, []);
  assert.strictEqual(chance(['link', 'free', 'friend']), chance(['free', 'friend', 'link']));
  assert.match(box.label('friend', run(['friend', 'friend'])), /^拿掉：/);
});

test('不確定的推理：分格圖四格；試試看工廠那題的答案算得出來', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'uncertainty', page.frames).map(f => chance(f.state.seen)), [87, 31, 73, 98]);
  const bad = 10 * 0.9, good = 990 * 0.1;
  assert.strictEqual(`${Math.round(bad / (bad + good) * 100)}%`, page.tryit[1].options[page.tryit[1].answer]);
});
