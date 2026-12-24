// tests/classroom-ai_ethics.test.js（node --test）：人工智慧概論小教室「人工智慧的責任與法規」頁的案例沙盒、分格圖與查證日期
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.ai_ethics;
const box = page.sandbox;
const { LINKS, CASES } = page.cases;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('責任沙盒：先看案例才能問誰負責，五個看完就沒有下一個', () => {
  assert.strictEqual(run(['who']).error, 'first');
  assert.strictEqual(run(['next', 'who', 'who']).error, 'shown');
  const all = run(CASES.flatMap(() => ['next', 'who']));
  assert.deepStrictEqual([all.at, all.shown], [4, true]);
  assert.strictEqual(run(['next'], all).error, 'done');
  assert.match(box.label('who', all), /^沒有人受罰\n/);
  assert.match(box.label('who', run(['next', 'who'])), new RegExp(`^${LINKS[2]}\n`));
  for (const error of ['done', 'first', 'shown']) assert.ok(box.errors[error]);
});

test('責任分格圖：三個案例各兩格；試試看有一題接回複習', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'ai_ethics', page.frames).map(f => [f.state.at, f.state.shown]), [[0, false], [0, true], [1, false], [1, true], [2, false], [2, true]]);
  assert.strictEqual(page.tryit.filter(q => q.extends === 'review').length, 1);
});

test('法規頁最上面提醒變動很快、僅供參考、請查最新資料，並寫明最後更新日期', () => {
  for (const word of ['變動很快', '僅供參考', '最新資料']) assert.ok(page.notice.text.includes(word), word);
  assert.match(page.notice.updated, /^\d{4}-\d{2}-\d{2}$/);
});
