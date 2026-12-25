// tests/classroom-ai_map.test.js（node --test）：人工智慧概論小教室「人工智慧的地圖」頁的三個圈、沙盒、分格圖與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.ai_map;
const box = page.sandbox;
const { CIRCLES, PROBLEMS } = page.map;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('地圖：每個問題畫的位置，剛好在它屬於的那幾圈裡、不在別的圈裡', () => {
  for (const p of PROBLEMS) {
    const inside = CIRCLES.filter(c => Math.hypot(p.at[0] - c.at[0], p.at[1] - c.at[1]) < 84).map(c => c.id);
    assert.deepStrictEqual(inside, p.in, p.name);
  }
});

test('地圖：放在哪一圈，由兩件事的答案決定', () => {
  for (const p of PROBLEMS) {
    const by = [p.many === '要' && 'search', p.many !== '要' && p.rule !== '說不出來' && 'infer', p.rule !== '說得出來' && 'learn'].filter(Boolean);
    assert.deepStrictEqual(by, p.in, p.name);
  }
});

test('地圖沙盒：兩件事都問完才放進圈裡、才能換下一個，七個放完有結論', () => {
  assert.strictEqual(run(['next']).error, 'left');
  assert.strictEqual(run(['rule', 'rule']).error, 'asked');
  assert.match(box.label('rule', run(['rule'])), /還有一件事要問$/);
  assert.match(box.label('rule', run(['many', 'rule'])), /^導航找路放在「搜尋」\n/);
  const all = run(PROBLEMS.flatMap((_, i) => (i ? ['next', 'rule', 'many'] : ['rule', 'many'])));
  assert.strictEqual(all.at, 6);
  assert.strictEqual(run(['next'], all).error, 'done');
  for (const error of ['asked', 'left', 'done']) assert.ok(box.errors[error]);
});

test('地圖分格圖：導航找路問完放好，再換辨認貓；試試看有一題接回複習', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'ai_map', page.frames).map(f => [f.state.at, f.state.asked.length]), [[0, 1], [0, 2], [1, 0], [1, 1], [1, 2]]);
  assert.strictEqual(page.tryit.filter(q => q.extends === 'review').length, 1);
});
