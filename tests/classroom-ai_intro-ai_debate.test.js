// tests/classroom-ai_intro-ai_debate.test.js（node --test）：人工智慧概論小教室「為什麼要發展AI？」頁的三個問題沙盒、兩邊的篇幅與利害關係的揭露
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.ai_debate;
const box = page.sandbox;
const CARDS = page.voices;
const ASK = ['who', 'when', 'stake'];
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('三個問題沙盒：順序隨意，問完才能換下一句，也才看得到可以怎麼聽', () => {
  assert.strictEqual(run(['next']).error, 'left');
  assert.strictEqual(run(['who', 'who']).error, 'asked');
  assert.strictEqual(run(['stake', 'who', 'next']).error, 'left');
  assert.deepStrictEqual(run(['stake', 'who', 'when', 'next']), { at: 1, asked: [], last: { op: 'next' }, error: null });
  assert.ok(!box.label('when', run(['who', 'when'])).includes(CARDS[0].so));
  assert.ok(box.label('stake', run(ASK)).includes(CARDS[0].so));
  const all = run(CARDS.flatMap((_, i) => (i ? ['next', ...ASK] : ASK)));
  assert.strictEqual(all.at, CARDS.length - 1);
  assert.strictEqual(run(['next'], all).error, 'done');
  for (const error of ['asked', 'left', 'done']) assert.ok(box.errors[error]);
});

test('每一句：三個問題都有答案、日期寫到月份；主張放慢和主張繼續的句數一樣，也有第三種聲音', () => {
  for (const c of CARDS) assert.ok(/^\d{4} 年 \d+ 月$/.test(c.when[0]) && c.who.length && c.stake.length && c.so, c.words[0]);
  const count = (names) => CARDS.filter(c => names.some(n => c.who[0].startsWith(n))).length;
  assert.strictEqual(count(['班吉歐', '阿莫戴']), count(['吳恩達', '黃仁勳']));
  assert.strictEqual(count(['班德', '李飛飛']), 2);
});

test('頁首寫明 Claude 參與寫作、是 Anthropic 做的；圖解把同一句話的三個問題問完再換一句；試試看有一題接回複習', () => {
  assert.match(page.notice.text, /Claude.*Anthropic/);
  assert.deepStrictEqual(CR.replay('ai_intro', 'ai_debate', page.frames).map(f => [f.state.at, f.state.asked.length]), [[0, 1], [0, 2], [0, 3], [1, 0]]);
  assert.strictEqual(page.tryit.filter(q => q.extends === 'review').length, 1);
});
