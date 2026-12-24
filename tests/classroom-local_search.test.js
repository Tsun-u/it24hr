// tests/classroom-local_search.test.js（node --test）：人工智慧概論小教室「局部搜尋」頁的山坡沙盒、分格圖與試試看
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.local_search;
const box = page.sandbox;
const { HEIGHTS, TOP } = page.land;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const until = (op, s) => { while (!s.error) s = box.apply(s, op); return s; };

test('爬山沙盒：第一個起點卡在高度 6，第二個走到最高點 10，第三個又卡住', () => {
  const ends = [0, 1, 2].map(n => HEIGHTS[until('climb', run(Array(n).fill('next'))).at]);
  assert.deepStrictEqual(ends, [6, TOP, 6]);
  assert.strictEqual(until('climb', box.init()).error, 'peak');
  assert.strictEqual(run(['next', 'next', 'next']).start, 0);
});

test('退火沙盒：中間接受過變差的步，最後停在最高點，降到底就不能再走', () => {
  let s = box.init(), worse = 0, steps = 0;
  while (true) { const n = box.apply(s, 'anneal'); if (n.error) { assert.strictEqual(n.error, 'cold'); break; } if (n.move.change < 0 && n.move.accept) worse++; s = n; steps++; }
  assert.deepStrictEqual([HEIGHTS[s.at], steps, worse > 0], [TOP, 16, true]);
  assert.match(box.label('anneal', s), /溫度降到底，停在高度 10$/);
  for (const error of ['peak', 'cold']) assert.ok(box.errors[error]);
});

test('局部搜尋分格圖：六格都沒有出錯，第二格卡在 6、最後一格到 10', () => {
  const frames = CR.replay('ai_intro', 'local_search', page.frames);
  assert.ok(frames.every(f => !f.state.error));
  assert.deepStrictEqual([HEIGHTS[frames[1].state.at], HEIGHTS[frames[5].state.at]], [6, TOP]);
});

test('局部搜尋的核心觀念寫的趟數，跟範例程式的輸出一樣', () => {
  const [, fast, slow] = page.code.output.split('\n').map(line => line.match(/: (\d+)/)[1]);
  assert.ok(page.concept.some(t => typeof t === 'string' && t.includes(`只有 ${fast} 趟`) && t.includes(`有 ${slow} 趟`)));
});
