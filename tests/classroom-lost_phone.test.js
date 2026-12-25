// tests/classroom-lost_phone.test.js（node --test）：資訊安全小教室「手機掉了」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.lost_phone;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));
const bad = (ops) => page.status(run(ops)).filter(row => row.bad).map(row => row.id);

test('手機掉了沙盒：什麼都沒開，四格都對你不利', () => {
  assert.deepStrictEqual(bad([]), ['inside', 'notice', 'sim', 'remote']);
});

test('手機掉了沙盒：只有螢幕鎖，通知和 SIM 卡都還擋不住', () => {
  assert.deepStrictEqual(bad(['lock']), ['notice', 'sim', 'remote']);
  assert.match(label(['lock']), /跳在外面的通知還是讀得到/);
});

test('手機掉了沙盒：隱藏通知要搭配螢幕鎖才有用', () => {
  assert.ok(bad(['hide']).includes('notice'));
  assert.ok(!bad(['lock', 'hide']).includes('notice'));
  assert.match(label(['hide']), /還沒有螢幕鎖/);
});

test('手機掉了沙盒：沒有先開尋找裝置，就不能標示為遺失', () => {
  const s = run(['lock', 'hide', 'mark']);
  assert.strictEqual(s.error, 'noFind');
  assert.strictEqual(s.marked, false);
});

test('手機掉了沙盒：標示為遺失會鎖上手機、不再跳通知，SIM 卡要停話才擋得住', () => {
  assert.deepStrictEqual(bad(['find', 'mark']), ['sim']);
  assert.deepStrictEqual(bad(['find', 'mark', 'stop']), []);
  assert.match(label(['find', 'mark', 'stop']), /四格都顧到了/);
  assert.match(label(['find', 'stop', 'mark']), /要連得到 Wi-Fi/);
});

test('手機掉了沙盒：掉了之後設定來不及改，重複做有說明', () => {
  assert.strictEqual(run(['stop', 'lock']).error, 'late');
  assert.strictEqual(run(['stop', 'lock']).lock, false);
  assert.strictEqual(run(['lock', 'lock']).error, 'done');
  assert.strictEqual(run(['stop', 'stop']).error, 'done');
  for (const error of ['late', 'noFind', 'done']) assert.ok(box.errors[error]);
});

test('手機掉了分格圖：五格，先開三個設定，再標示為遺失、停話', () => {
  const frames = CR.replay('security', 'lost_phone', page.frames);
  assert.strictEqual(frames.length, 5);
  assert.ok(frames.every(f => !f.state.error));
  assert.match(frames.at(-1).label, /四格都顧到了/);
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸，答案位置不重複', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '用「尋找」功能，把手機標示為遺失');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
  assert.strictEqual(new Set(page.tryit.map(q => q.answer)).size, page.tryit.length);
});
