// tests/classroom-cve.test.js（node --test）：資訊安全小教室「新聞裡的 CVE 是什麼」頁的排序沙盒、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.cve;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('排順序沙盒：只看分數先補甲，結果是沒在用的軟體', () => {
  assert.match(label(['score']), /第一個是甲/);
  assert.match(label(['score', 'patch']), /白忙一場/);
});

test('排順序沙盒：加上有沒有在用，先補丙；再加上有沒有遭利用，才輪到乙', () => {
  assert.match(label(['score', 'mine']), /第一個是丙/);
  assert.match(label(['score', 'mine', 'patch']), /乙已經有人在攻擊/);
  assert.match(label(['score', 'mine', 'used']), /第一個是乙/);
  assert.deepStrictEqual(run(['score', 'mine', 'used', 'patch', 'patch', 'patch']).patched, ['乙', '丙', '甲']);
});

test('排順序沙盒：條件加上去的先後不影響結果；重複按和補完都有說明', () => {
  assert.match(label(['used', 'mine', 'score']), /第一個是乙/);
  assert.strictEqual(run(['score', 'score']).error, 'on');
  assert.strictEqual(run(['patch', 'patch', 'patch', 'patch']).error, 'done');
  assert.match(label(['patch', 'patch', 'patch', 'score']), /三個都補好了/);
  for (const error of ['on', 'done']) assert.ok(box.errors[error]);
});

test('排順序分格圖：三個條件都看過，再照順序補兩個；最後你在用的都補好了', () => {
  const frames = CR.replay('security', 'cve', page.frames);
  assert.ok(frames.every(f => f.state.error === null));
  assert.match(frames.at(-1).label, /你在用的都補好了/);
});

test('先猜猜看：答案是漏洞的身分證字號；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '漏洞的身分證字號');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
