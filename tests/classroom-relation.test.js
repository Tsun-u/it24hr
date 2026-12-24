// tests/classroom-relation.test.js（node --test）：離散數學小教室「關係與等價關係」頁的補箭頭沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.relation;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const sorted = (s) => [...s.pairs].sort();

test('關係沙盒：一開始只有 1→2、2→3，三個性質都沒有', () => {
  assert.deepStrictEqual(box.init().pairs, ['1,2', '2,3']);
  assert.match(box.label('transitive', run(['transitive'])), /^遞移還缺 1→3，補上了\n現在有：遞移$/);
});

test('關係沙盒：補反身加四個圈，補對稱加反方向的箭頭，再按一次不用補', () => {
  const r = run(['reflexive']);
  assert.deepStrictEqual(r.added, ['1,1', '2,2', '3,3', '4,4']);
  const rs = run(['symmetric'], r);
  assert.deepStrictEqual(rs.added, ['2,1', '3,2']);
  assert.match(box.label('symmetric', run(['symmetric'], rs)), /^對稱需要的箭頭都在，不用補/);
});

test('關係沙盒：三個都補完是等價關係，分成 {1, 2, 3} 和 {4}；順序不同結果一樣', () => {
  const a = run(['reflexive', 'symmetric', 'transitive']);
  assert.match(box.label('transitive', a), /三個性質都有，是等價關係：分成 \{1, 2, 3\} 和 \{4\}$/);
  const b = run(['transitive', 'symmetric', 'reflexive', 'transitive']);
  assert.deepStrictEqual(sorted(a), sorted(b));
  assert.strictEqual(a.pairs.length, 10);   // {1,2,3} 之間 9 對，加上 4 自己
});

test('關係沙盒：對稱加遞移之後 4 還是沒有指回自己的圈（跟常見誤解寫的一樣）', () => {
  const s = run(['symmetric', 'transitive', 'transitive']);
  assert.ok(!s.pairs.includes('4,4'));
  assert.match(box.label('transitive', s), /現在有：對稱、遞移$/);
});

test('關係分格圖：四格，最後一格是等價關係', () => {
  const frames = CR.replay('discrete', 'relation', page.frames);
  assert.strictEqual(frames.length, 4);
  assert.deepStrictEqual(frames[0].state.added, ['1,3']);
  assert.match(frames.at(-1).label, /^遞移需要的箭頭都在，不用補\n三個性質都有，是等價關係/);
});
