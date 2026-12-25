// tests/classroom-reuse.test.js（node --test）：資訊安全小教室「一組密碼用到底」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.reuse;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('外洩沙盒：共用一組密碼時，小論壇外洩會打開其他四個帳號', () => {
  assert.strictEqual(label(['leak']), '同一組密碼被打開：購物網站、社群、網路銀行、電子信箱');
});

test('外洩沙盒：購物和社群換了專用密碼，信箱沒換，還是會從信箱被重設', () => {
  assert.strictEqual(label(['leak', 'own_shop', 'own_bank']), '同一組密碼被打開：電子信箱\n從信箱重設被打開：購物網站、社群');
  assert.match(label(['leak', 'own_bank', 'own_shop', 'own_email']), /^只剩小論壇自己/);
});

test('外洩沙盒：換密碼的先後不影響最後的結果', () => {
  const orders = [['own_email', 'own_shop', 'own_bank', 'leak'], ['leak', 'own_bank', 'own_shop', 'own_email']];
  for (const ops of orders) assert.match(label(ops), /^只剩小論壇自己/);
});

test('外洩沙盒：還沒外洩時沒有門打開；重複按有各自的說明', () => {
  assert.match(label(['own_bank']), /還沒有網站外洩/);
  assert.strictEqual(run(['leak', 'leak']).error, 'leaked');
  assert.strictEqual(run(['own_bank', 'own_bank']).error, 'done');
  for (const error of ['leaked', 'done']) assert.ok(box.errors[error]);
});

test('外洩分格圖：四格依序是外洩、換銀行、換購物和社群、換信箱', () => {
  assert.deepStrictEqual(CR.replay('security', 'reuse', page.frames).map(f => f.op), ['leak', 'own_bank', 'own_shop', 'own_email']);
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '別的網站外洩了，有人拿同一組帳密來這裡試');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
