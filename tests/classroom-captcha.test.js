// tests/classroom-captcha.test.js（node --test）：資訊安全小教室「我不是機器人」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.captcha;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('登入頁沙盒：圖形驗證只擋得住一部分機器人，擋不住拿到密碼的人', () => {
  assert.match(label(['bot']), /進去了/);
  assert.match(label(['captcha', 'bot']), /只擋住一部分/);
  assert.match(label(['captcha', 'human']), /進去了/);
  assert.match(label(['captcha', 'limit', 'bot']), /擋下來了/);
  assert.match(label(['captcha', 'limit', 'human']), /進去了/);
  assert.match(label(['captcha', 'two', 'human']), /擋下來了/);
});

test('登入頁沙盒：防護可以加上再拿掉，改了防護就要重新派人來試', () => {
  assert.deepStrictEqual(run(['captcha', 'captcha']).layers, []);
  assert.deepStrictEqual(run(['bot', 'human']).tried, ['bot', 'human']);
  assert.deepStrictEqual(run(['bot', 'limit']).tried, []);
});

test('圖形驗證分格圖：照四代的順序，各有一句靠什麼分辨', () => {
  const frames = CR.replay('security', 'captcha', page.frames);
  assert.deepStrictEqual(frames.map(f => f.op), ['text', 'image', 'check', 'score']);
  for (const f of frames) assert.match(f.label, /^靠什麼分辨：.+\n.+/);
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '機器人');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
