// tests/classroom-ai_ethics.test.js（node --test）：人工智慧概論小教室「人工智慧的責任與法規」頁的案例沙盒、分格圖與查證日期
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.ai_ethics;
const box = page.sandbox;
const { LINKS, ROLES, CASES } = page.cases;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const answer = (c) => ROLES.find(r => r.link === c.who).op;

test('責任沙盒：自己找出誰負責才能看下一個，猜錯可以再找，五個找完有結論', () => {
  assert.strictEqual(run(['next']).error, 'left');
  assert.match(box.label('maker', run(['maker'])), /不是找.*\n再找找看$/);
  assert.match(box.label('server', run(['maker', 'server'])), new RegExp(`^找到了：${LINKS[2]}\n`));
  assert.strictEqual(run(['server', 'maker']).error, 'found');
  const all = run(CASES.flatMap((c, i) => (i ? ['next', answer(c)] : [answer(c)])));
  assert.strictEqual(all.at, CASES.length - 1);
  assert.match(box.label('nobody', all), /^沒錯，沒有人受罰\n/);
  assert.strictEqual(run(['next'], all).error, 'done');
  for (const error of ['left', 'found', 'done']) assert.ok(box.errors[error]);
});

test('責任分格圖：第一個案例先猜錯再找到，後兩個直接找到；試試看有一題接回複習', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'ai_ethics', page.frames).map(f => [f.state.at, f.state.tried.length]), [[0, 1], [0, 2], [1, 0], [1, 1], [2, 0], [2, 1]]);
  assert.strictEqual(page.tryit.filter(q => q.extends === 'review').length, 1);
});

test('法規頁最上面提醒變動很快、僅供參考、請查最新資料，並寫明最後更新日期', () => {
  for (const word of ['變動很快', '僅供參考', '最新資料']) assert.ok(page.notice.text.includes(word), word);
  assert.match(page.notice.updated, /^\d{4}-\d{2}-\d{2}$/);
});
