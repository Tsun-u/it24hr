// tests/classroom-captcha.test.js（node --test）：資訊安全小教室「我不是機器人」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.captcha;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('圖形驗證沙盒：四代各有一句靠什麼分辨', () => {
  for (const gen of ['text', 'image', 'check', 'score']) assert.match(label([gen]), /^靠什麼分辨：.+\n.+/);
});

test('圖形驗證沙盒：兩個搭檔可以加在任何一代上面，換一代不會消失', () => {
  const s = run(['limit', 'two', 'score']);
  assert.deepStrictEqual([s.gen, s.help], ['score', ['limit', 'two']]);
  assert.strictEqual(run(['limit', 'limit']).error, 'on');
  assert.ok(box.errors.on);
});

test('圖形驗證分格圖：照四代的順序，再加上兩個搭檔', () => {
  assert.deepStrictEqual(CR.replay('security', 'captcha', page.frames).map(f => f.op), ['text', 'image', 'check', 'score', 'limit', 'two']);
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '機器人');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
