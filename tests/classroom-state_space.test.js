// tests/classroom-state_space.test.js（node --test）：人工智慧概論小教室「把問題變成狀態空間」頁的展開沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.state_space;
const box = page.sandbox;
const { GOAL, SOLVABLE, SWAPPED, neighbors, ring } = page.puzzle;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const expand = (n) => Array(n).fill('expand');

test('2 × 2 推盤：24 種擺法分成兩圈，各 12 種；兩塊顛倒的那個跟目標不在同一圈', () => {
  const solvable = ring(SOLVABLE), swapped = ring(SWAPPED);
  assert.deepStrictEqual([new Set(solvable).size, new Set(swapped).size], [12, 12]);
  assert.strictEqual(new Set([...solvable, ...swapped]).size, 24);
  assert.ok(solvable.includes(GOAL) && !swapped.includes(GOAL));
  for (const boards of [solvable, swapped]) boards.forEach((b, i) => assert.ok(neighbors(b).includes(boards[(i + 1) % 12])));
});

test('狀態空間沙盒：從三步的盤面出發，看到第 6 種就是目標，之後不能再展開', () => {
  const done = run(expand(6));
  assert.deepStrictEqual([done.looked.length, done.looked.at(-1), done.found], [6, GOAL, true]);
  assert.match(box.label('expand', done), /是目標，找到了$/);
  assert.strictEqual(run(['expand'], done).error, 'found');
});

test('狀態空間沙盒：兩塊顛倒的盤面看完 12 種，清單空了，目標不在裡面', () => {
  const done = run(['swapped', ...expand(12)]);
  assert.deepStrictEqual([done.looked.length, done.waiting.length, done.found], [12, 0, false]);
  assert.match(box.label('expand', done), /走得到的 12 種都看過，目標不在裡面$/);
  assert.strictEqual(run(['expand'], done).error, 'empty');
  for (const error of ['found', 'empty']) assert.ok(box.errors[error]);
});

test('狀態空間分格圖：六格，最後一格找到目標', () => {
  const frames = CR.replay('ai_intro', 'state_space', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.looked.length), [1, 2, 3, 4, 5, 6]);
  assert.strictEqual(frames.at(-1).state.found, true);
});

test('狀態空間範例程式的輸出跟沙盒一樣：三步、看 6 種；沒有解、看 12 種', () => {
  assert.strictEqual(page.code.output, `${SOLVABLE}: solved in 3 moves (6 boards checked)\n${SWAPPED}: no solution (12 boards checked)`);
});

test('狀態空間頁的前後測：第一題接回複習，四個選項只有答案推得回目標', () => {
  const [first] = page.tryit;
  assert.strictEqual(first.extends, 'review');
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  const boards = ['132_', '321_', '31_2', '_123'], reachable = ring(GOAL);
  assert.deepStrictEqual(boards.map(b => reachable.includes(b)), first.options.map((_, i) => i === first.answer));
});

test('狀態空間課外補充：3 × 3 走得到的盤面有 181,440 種', () => {
  const push = (board) => {
    const i = board.indexOf('_'), x = i % 3;
    return [x > 0 && i - 1, x < 2 && i + 1, i > 2 && i - 3, i < 6 && i + 3].filter(j => j !== false).map(j => {
      const cells = [...board]; [cells[i], cells[j]] = [cells[j], cells[i]]; return cells.join('');
    });
  };
  const seen = new Set(['12345678_']);
  for (const board of seen) for (const next of push(board)) seen.add(next);   // 走 Set 的時候新加的也會走到
  assert.strictEqual(seen.size, 181440);
  assert.ok(!seen.has('12345687_'));
});
