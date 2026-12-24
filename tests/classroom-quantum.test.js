// tests/classroom-quantum.test.js（node --test）：資訊安全小教室「量子電腦來了，鎖還鎖得住嗎」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.quantum;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('時間沙盒：換完加上保密的年數超過假設的那一年，就有幾年藏不住', () => {
  assert.match(label(['keep_more']), /來得及/);              // 5 + 10 ＝ 15，剛好
  assert.match(label(['keep_more', 'keep_more']), /最後 5 年藏不住/);
  assert.match(label(['keep_more', 'keep_more', 'move_more']), /最後 10 年藏不住/);
  assert.match(label(['keep_more', 'keep_more', 'q_later']), /來得及/);
});

test('時間沙盒：三個年數都有上下限，到底了狀態不變', () => {
  for (const op of box.ops.map(o => o.op)) {
    const s = run(Array(10).fill(op));
    assert.strictEqual(s.error, 'limit');
    assert.ok([s.move, s.keep, s.quantum].every(y => y >= 5));
    assert.ok(s.move + s.keep <= 40 && s.quantum <= 40);     // 時間線畫到第 40 年
  }
});

test('時間分格圖：五格沒有一格是錯誤，最後一格來得及', () => {
  const frames = CR.replay('security', 'quantum', page.frames);
  assert.ok(frames.every(f => f.state.error === null));
  assert.match(frames.at(-1).label, /來得及/);
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '今晚照常用，但銀行和網站現在就該開始換');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
