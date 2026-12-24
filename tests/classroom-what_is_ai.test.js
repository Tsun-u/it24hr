// tests/classroom-what_is_ai.test.js（node --test）：人工智慧概論小教室「什麼算是人工智慧」頁的三把尺沙盒、分格圖、前後測與來源
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.what_is_ai;
const box = page.sandbox;
const { RULERS, THINGS } = page.table;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const measure = Array(THINGS.length).fill('next');

test('三把尺沙盒：六樣依序量完，之後才能換尺；三把尺各剩 5、2、2 樣', () => {
  assert.strictEqual(run(['ruler']).error, 'early');
  const all = run(measure);
  assert.strictEqual(run(['next'], all).error, 'done');
  const counts = RULERS.map((_, i) => box.label('ruler', run(Array(i + 1).fill('ruler'), all)).match(/有 (\d) 樣算/)[1]);
  assert.deepStrictEqual(counts, ['5', '2', '2']);
  assert.strictEqual(run(Array(4).fill('ruler'), all).ruler, 0);
  for (const error of ['done', 'early']) assert.ok(box.errors[error]);
});

test('三把尺分格圖：六格，一格量一樣', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'what_is_ai', page.frames).map(f => f.state.step), [1, 2, 3, 4, 5, 6]);
});

test('「什麼算是人工智慧」頁的試試看有一題接回複習；引用的代號都在資料來源裡，來源都有用到', () => {
  assert.strictEqual(page.tryit.filter(q => q.extends === 'review').length, 1);
  const ids = page.sources.map(s => s.id);
  const cited = [...page.uses, ...page.concept, ...page.traps, ...page.extra].flatMap(t => t.cite || []);
  assert.deepStrictEqual([...new Set(cited)].sort(), [...ids].sort());
});
