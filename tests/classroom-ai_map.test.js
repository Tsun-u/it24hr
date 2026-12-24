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

test('地圖沙盒：七個依序放完；還沒有重疊的東西時不能看重疊', () => {
  assert.strictEqual(run(['next', 'overlap']).error, 'none');
  const all = run(Array(7).fill('next'));
  assert.strictEqual(run(['next'], all).error, 'done');
  assert.strictEqual(box.label('overlap', run(['overlap'], all)), '下棋：搜尋加學習\n擋垃圾信：推理加學習');
  for (const error of ['done', 'none']) assert.ok(box.errors[error]);
});

test('地圖分格圖：七格，一格放一個', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'ai_map', page.frames).map(f => f.state.step), [1, 2, 3, 4, 5, 6, 7]);
  assert.strictEqual(page.tryit.filter(q => q.extends === 'review').length, 1);
});
