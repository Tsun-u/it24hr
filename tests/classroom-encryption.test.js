// tests/classroom-encryption.test.js（node --test）：資訊安全小教室「加密：鑰匙怎麼交給對方」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.encryption;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('寄盒子沙盒：鑰匙一起寄，路上的人打得開', () => {
  assert.match(label(['same']), /打得開/);
});

test('寄盒子沙盒：要照鎖、盒子、打開、寄信的順序走，跳步驟會說明缺什麼', () => {
  assert.strictEqual(run(['box']).error, 'box');
  assert.strictEqual(run(['lock', 'open']).error, 'open');
  assert.strictEqual(run(['lock', 'box', 'both']).error, 'both');
  assert.strictEqual(run(['lock', 'box', 'open', 'both']).error, null);
  for (const error of ['box', 'open', 'both']) assert.ok(box.errors[error]);
});

test('寄盒子沙盒：共用鑰匙寄過去之後，可以一直用它寄信；試過鑰匙一起寄，還是能從頭來', () => {
  assert.strictEqual(run(['lock', 'box', 'open', 'both', 'both']).error, null);
  assert.strictEqual(run(['same', 'box']).error, 'box');
  assert.strictEqual(run(['same', 'lock']).step, 'lock');
});

test('寄盒子分格圖：五格沒有一格是錯誤', () => {
  assert.ok(CR.replay('security', 'encryption', page.frames).every(f => f.state.error === null));
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '請他先寄一個打開的鎖給你，你用它鎖上再寄回去');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
