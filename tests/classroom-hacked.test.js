// tests/classroom-hacked.test.js（node --test）：資訊安全小教室「帳號被盜了，先做什麼」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.hacked;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('處理順序沙盒：沒換密碼就登出，對方會回來，洞沒有補到', () => {
  const s = run(['logout']);
  assert.strictEqual(s.error, 'back');
  assert.deepStrictEqual(s.fixed, []);
  assert.strictEqual(run(['password', 'logout']).error, null);
});

test('處理順序沙盒：四個洞都補好才算完成', () => {
  assert.match(label(['password', 'logout', 'tell']), /還有 1 個洞/);
  assert.match(label(['password', 'logout', 'tell', 'others']), /四個洞都補好了/);
});

test('處理順序沙盒：刪掉 App 不會補到任何洞；重複做有說明', () => {
  assert.strictEqual(run(['wipe']).error, 'wipe');
  assert.deepStrictEqual(run(['password', 'wipe']).fixed, ['password']);
  assert.strictEqual(run(['tell', 'tell']).error, 'done');
  for (const error of ['back', 'wipe', 'done']) assert.ok(box.errors[error]);
});

test('處理順序分格圖：第一格示範順序錯了，後面照順序補完', () => {
  const frames = CR.replay('security', 'hacked', page.frames);
  assert.match(frames[0].label, /先換密碼/);
  assert.match(frames.at(-1).label, /四個洞都補好了/);
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '換掉密碼，再把不認識的裝置登出');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
