// tests/classroom-security-hashing.test.js（node --test）：資訊安全小教室「網站不知道你的密碼」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert'); const crypto = require('node:crypto');
const CR = require('../classroom.js');
const page = CR.PAGES.security.hashing;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

const sha = (text) => crypto.createHash('sha256').update(text).digest('hex').slice(0, 8);

test('雜湊沙盒：頁上的雜湊值跟真的 SHA-256 算出來的一樣', () => {
  assert.match(label(['login']), new RegExp(sha('mango2026')));
  assert.match(label(['typo']), new RegExp(`${sha('mango2027')}[^]*${sha('mango2026')}`));
  assert.match(label(['salt', 'login']), new RegExp(sha('k3f8mango2026')));
  assert.match(label(['salt', 'typo']), new RegExp(`${sha('k3f8mango2027')}[^]*${sha('k3f8mango2026')}`));
});

test('雜湊沙盒：沒加鹽時兩個人用同一組會一模一樣，加了鹽就看不出來', () => {
  assert.match(label(['change', 'same']), /一模一樣/);
  assert.match(label(['salt', 'change', 'same']), /看不出/);
  assert.notStrictEqual(sha('k3f8mango2026'), sha('x9d2mango2026'));
});

test('雜湊沙盒：重複按有各自的說明', () => {
  assert.strictEqual(run(['salt', 'salt']).error, 'salted');
  assert.strictEqual(run(['same']).error, 'same');
  assert.strictEqual(run(['change', 'change']).error, 'changed');
  for (const error of ['salted', 'same', 'changed']) assert.ok(box.errors[error]);
});

test('雜湊分格圖：五格沒有一格是錯誤', () => {
  assert.ok(CR.replay('security', 'hashing', page.frames).every(f => f.state.error === null));
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '它也不知道你的密碼是什麼');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
