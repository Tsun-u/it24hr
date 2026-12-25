// tests/classroom-ai_attacks.test.js（node --test）：資訊安全小教室「AI 讓攻擊變多了嗎」頁的比速度沙盒、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.ai_attacks;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('比速度沙盒：攻擊的人用 AI 之後慢 7 天，防守的人也用 AI 剩 2 天，自動更新追得回來', () => {
  assert.match(label(['attack']), /慢了 7 天/);
  assert.match(label(['attack', 'defend']), /慢了 2 天/);
  assert.match(label(['attack', 'defend', 'auto']), /先補好了/);
  assert.match(label(['attack', 'auto']), /先補好了/);
});

test('比速度沙盒：慢了一步時，兩步驟驗證是第二道門；沒有慢也多一層', () => {
  assert.match(label(['attack', 'two']), /慢了 7 天，但密碼被偷也登不進去/);
  assert.match(label(['two']), /還有第二道門/);
  assert.strictEqual(run(['two', 'two']).error, 'on');
  assert.ok(box.errors.on);
});

test('比速度分格圖：四格依序打開四項，沒有一格是錯誤', () => {
  const frames = CR.replay('security', 'ai_attacks', page.frames);
  assert.deepStrictEqual(page.frames, ['attack', 'defend', 'auto', 'two']);
  assert.ok(frames.every(f => f.state.error === null));
});

test('先猜猜看：答案是更快、更大量；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '把原本就有的手法，做得更快、更大量');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
