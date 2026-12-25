// tests/classroom-stay_updated.test.js（node --test）：資訊安全小教室「人類也要更新」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.stay_updated;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));
const ASK = ['who', 'when', 'mine', 'todo'];

test('看消息沙盒：四個問題問完才能決定，沒問完會提醒', () => {
  assert.strictEqual(run(['who', 'now']).error, 'early');
  assert.strictEqual(run([...ASK, 'skip']).decided, 'skip');
  assert.strictEqual(run(['who', 'who']).error, 'asked');
  for (const error of ['early', 'asked']) assert.ok(box.errors[error]);
});

test('看消息沙盒：讀者自己決定，合適的說對，不合適的請他再想想；看完繞回第一則', () => {
  const fit = [0, 1, 2, 3].map(k => ['now', 'check', 'skip'].filter(op => label([...Array(k).fill('next'), ...ASK, op]).startsWith('對，')));
  assert.deepStrictEqual(fit, [['check', 'skip'], ['now'], ['check'], ['skip']]);
  assert.match(label([...ASK, 'now']), /^再想想：不要點/);
  assert.strictEqual(run(Array(4).fill('next')).at, 0);
});

test('看消息沙盒：換一則就從頭問起；分格圖把第一則從頭問到決定', () => {
  assert.deepStrictEqual(run([...ASK, 'skip', 'next']).asked, []);
  assert.ok(CR.replay('security', 'stay_updated', page.frames).every(f => f.state.error === null));
  assert.match(label(page.frames), /^對，/);
});

test('先猜猜看：答案是查一查現在的說法；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '查一查現在的說法，再決定要不要照做');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
