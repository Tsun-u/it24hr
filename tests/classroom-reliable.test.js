// tests/classroom-reliable.test.js（node --test）：計算機網路小教室「可靠傳輸」頁的沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.reliable;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { nextWanted, transmissions } = page.model;

test('可靠傳輸沙盒：照順序送到，回報的是下一個要的那一段', () => {
  assert.strictEqual(box.label('send', run(['send'])), '第 1 段送到\n接收端回報：下一個要第 2 段');
  assert.strictEqual(box.label('send', run(['send', 'send', 'send', 'send'])), '第 4 段送到\n接收端回報：4 段都收齊了');
});

test('可靠傳輸沙盒：中間掉一段，後面先到的留著，回報停在缺的那一段', () => {
  const s = run(['send', 'lose', 'send']);
  assert.deepStrictEqual(s.got, [1, 3]);
  assert.strictEqual(nextWanted(s.got), 2);
  assert.strictEqual(box.label('send', s), '第 3 段送到\n接收端回報：下一個要第 2 段（第 3 段先留著，前面還缺）');
  assert.match(box.label('lose', run(['send', 'lose'])), /^第 2 段送出去，在路上掉了/);
});

test('可靠傳輸沙盒：逾時重送缺的那一段，回報一口氣跳到最後；總共送了 5 次', () => {
  const s = run(['send', 'lose', 'send', 'send', 'timeout']);
  assert.strictEqual(nextWanted(s.got), 5);
  assert.deepStrictEqual(s.sent, [1, 2, 1, 1]);
  assert.strictEqual(transmissions(s), 5);
  assert.match(box.label('timeout', s), /^一直沒等到第 2 段的確認，重送第 2 段\n接收端回報：4 段都收齊了/);
});

test('可靠傳輸沙盒：沒有缺的不能重送；四段都送過不能再送新的', () => {
  assert.strictEqual(run(['send', 'timeout']).error, 'nothingLost');
  assert.strictEqual(run(['send', 'send', 'send', 'send', 'send']).error, 'allSent');
  assert.strictEqual(run(['timeout']).error, 'nothingLost');
  for (const error of ['allSent', 'nothingLost']) assert.ok(box.errors[error]);
});

test('可靠傳輸分格圖：五格，第二段掉了、逾時重送後收齊', () => {
  const frames = CR.replay('network', 'reliable', page.frames);
  assert.deepStrictEqual(frames.map(f => nextWanted(f.state.got)), [2, 2, 2, 2, 5]);
  assert.ok(frames.every(f => !f.state.error));
});

test('可靠傳輸頁範例程式的輸出跟分格圖走的一樣：回報 2、2、2、5，四段送了五次', () => {
  const frames = CR.replay('network', 'reliable', page.frames);
  const acks = frames.filter(f => f.op !== 'lose').map(f => nextWanted(f.state.got));
  assert.strictEqual(page.code.output, `acks: ${acks.join(' ')}\nsent ${transmissions(frames.at(-1).state)} times for 4 segments`);
});

test('可靠傳輸頁：複習標出目標那一句；試試看第一題接回複習的十頁合約', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /十頁的合約/);
});
