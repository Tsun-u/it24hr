// tests/classroom-two_step.test.js（node --test）：資訊安全小教室「兩步驟驗證」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.two_step;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('兩道門沙盒：只有密碼時，密碼外流就進得去；打開第二步就擋住', () => {
  assert.match(label(['pw']), /對方進來了/);
  assert.match(label(['on', 'pw']), /對方進不來/);
  assert.match(label(['pw', 'on']), /沒有你的手機/);
});

test('兩道門沙盒：密碼外流又把驗證碼給人，兩道門都開；換掉密碼就關上', () => {
  assert.match(label(['pw', 'on', 'code']), /兩道門都開了/);
  const s = run(['pw', 'on', 'code', 'change']);
  assert.deepStrictEqual([s.known, s.given], [false, false]);
});

test('兩道門沙盒：密碼沒外流時把驗證碼給人，還是提醒不要給', () => {
  assert.match(label(['on', 'code']), /一樣不要給/);
});

test('兩道門沙盒：密碼金鑰沒有驗證碼可以給；沒打開第二步時也沒有', () => {
  assert.strictEqual(run(['passkey', 'code']).error, 'noCode');
  assert.strictEqual(run(['code']).error, 'noCode');
  assert.match(label(['passkey', 'pw']), /裝置解鎖/);
  assert.strictEqual(run(['on', 'on']).error, 'on');
  assert.strictEqual(run(['pw', 'pw']).error, 'known');
  for (const error of ['known', 'on', 'noCode']) assert.ok(box.errors[error]);
});

test('兩道門分格圖：五格依序是外流、打開、給出去、換密碼、改用密碼金鑰', () => {
  assert.deepStrictEqual(CR.replay('security', 'two_step', page.frames).map(f => f.op), ['pw', 'on', 'code', 'change', 'passkey']);
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '登入或接管你的帳號');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
