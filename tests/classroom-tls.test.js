// tests/classroom-tls.test.js（node --test）：計算機網路小教室「HTTPS 與 TLS」頁的沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.tls;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { P, G, MY_SECRET, SERVER_SECRET, MY_PUBLIC, SERVER_PUBLIC, MY_KEY, SERVER_KEY, powerMod } = page.model;

test('Diffie–Hellman：兩邊各自算出同一把鑰匙，鑰匙不等於任何一個公開傳過的數字', () => {
  assert.deepStrictEqual([P, G, MY_SECRET, SERVER_SECRET], [23, 5, 6, 15]);
  assert.deepStrictEqual([MY_PUBLIC, SERVER_PUBLIC], [8, 19]);
  assert.deepStrictEqual([MY_KEY, SERVER_KEY], [2, 2]);
  assert.ok(![P, G, MY_PUBLIC, SERVER_PUBLIC].includes(MY_KEY));
  // 試試看第一題：祕密數字 3，送出 10，對方送來 19，鑰匙是 5
  assert.deepStrictEqual([powerMod(5, 3, 23), powerMod(19, 3, 23), powerMod(10, 15, 23)], [10, 5, 5]);
});

test('交握沙盒：打招呼之後，算鑰匙和檢查憑證誰先都可以，兩件都做了才能送出卡號', () => {
  assert.strictEqual(run(['hello', 'key', 'verify', 'send']).sent, true);
  assert.strictEqual(run(['hello', 'verify', 'key', 'send']).sent, true);
  assert.match(box.label('hello', run(['hello'])), /附上公開數字 8\n伺服器回：它的公開數字 19，還有它的憑證。隔壁桌的人全聽到了。\n還沒做的：算出鑰匙、檢查憑證、送出卡號。接下來做哪一步？$/);
  assert.match(box.label('key', run(['hello', 'key'])), /^你算 19 的 6 次方除以 23 的餘數，是 2；伺服器算 8 的 15 次方除以 23 的餘數，也是 2\n/);
  assert.match(box.label('verify', run(['hello', 'key', 'verify'])), /還沒做的：送出卡號。接下來做哪一步？$/);
});

test('交握沙盒：還沒打招呼、沒有鑰匙、沒確認對方就送，或重複做同一步，都不前進', () => {
  assert.strictEqual(run(['key']).error, 'noHello');
  assert.strictEqual(run(['verify']).error, 'noHello');
  assert.strictEqual(run(['send']).error, 'noKey');
  assert.strictEqual(run(['hello', 'send']).error, 'noKey');
  assert.strictEqual(run(['hello', 'verify', 'send']).error, 'noKey');
  assert.deepStrictEqual([run(['hello', 'key', 'send']).error, run(['hello', 'key', 'send']).sent], ['noCheck', false]);
  assert.strictEqual(run(['hello', 'hello']).error, 'already');
  assert.strictEqual(run(['hello', 'key', 'key']).error, 'already');
  for (const error of ['noHello', 'noKey', 'noCheck', 'already', 'end']) assert.ok(box.errors[error]);
  assert.ok(box.hint);
});

test('交握沙盒：卡號送到有一句結論，之後不再前進', () => {
  const done = run(['hello', 'key', 'verify', 'send']);
  assert.match(box.label('send', done), /隔壁桌的人收到的是一串亂碼。\n四步都走完了：先各自算出同一把鑰匙，再確認對方是誰，然後才送祕密。$/);
  assert.strictEqual(run(['send'], done).error, 'end');
  assert.strictEqual(run(['hello'], done).error, 'end');
});

test('TLS 分格圖：四格是打招呼、算出鑰匙、檢查憑證、送出卡號', () => {
  assert.deepStrictEqual(page.frames, ['hello', 'key', 'verify', 'send']);
  const frames = CR.replay('network', 'tls', page.frames);
  assert.ok(frames.every(f => !f.state.error));
  assert.strictEqual(frames[frames.length - 1].state.sent, true);
});

test('TLS 頁範例程式的輸出跟沙盒用的數字一樣', () => {
  assert.strictEqual(page.code.output, 'public 8 19\nkey 2 2');
});

test('TLS 頁：複習標出目標那一句；試試看第一題接回複習', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /先各自算出同一把鑰匙/);
});
