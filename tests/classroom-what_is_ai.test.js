// tests/classroom-what_is_ai.test.js（node --test）：人工智慧概論小教室「什麼算是人工智慧」頁的三把尺沙盒、分格圖、前後測與來源
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.what_is_ai;
const box = page.sandbox;
const { RULERS, THINGS } = page.table;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const ALL = RULERS.map(r => r.op);

test('三把尺沙盒：順序隨意，三把尺各有 5、2、2 樣算；三把都用過才說出結論', () => {
  assert.deepStrictEqual(ALL.map(op => box.label(op, run([op])).match(/有 (\d) 樣算/)[1]), ['5', '2', '2']);
  assert.strictEqual(run(['human', 'human']).error, 'same');
  assert.ok(!box.label('learn', run(['brain', 'learn'])).includes('變的是你用哪一把尺'));
  assert.ok(box.label('brain', run(['human', 'learn', 'brain'])).includes('變的是你用哪一把尺'));
  assert.ok(box.errors.same);
});

test('三把尺分格圖：同一張表，一格換一把尺', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'what_is_ai', page.frames).map(f => f.state.ruler), [0, 1, 2]);
});

test('「什麼算是人工智慧」頁的試試看有一題接回複習；引用的代號都在資料來源裡，來源都有用到', () => {
  assert.strictEqual(page.tryit.filter(q => q.extends === 'review').length, 1);
  const ids = page.sources.map(s => s.id);
  const cited = [...page.uses, ...page.concept, ...page.traps, ...page.extra].flatMap(t => t.cite || []);
  assert.deepStrictEqual([...new Set(cited)].sort(), [...ids].sort());
});
