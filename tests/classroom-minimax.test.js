// tests/classroom-minimax.test.js（node --test）：人工智慧概論小教室「對弈：極小極大」頁的棋局沙盒、分格圖與試試看
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.minimax;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const back = (n) => Array(n).fill('back');

test('極小極大沙盒：對手各挑 5、2、3，我挑最大的 5；直接挑最大的只拿到 2', () => {
  assert.deepStrictEqual([page.tree.REPLIES, page.tree.BEST], [[5, 2, 3], 5]);
  assert.match(box.label('back', run(back(4))), /走甲，最差也有 5 分$/);
  assert.match(box.label('greedy', run(['greedy'])), /你只拿到 2 分$/);
  assert.strictEqual(run(back(5)).error, 'done');
  assert.strictEqual(run(['greedy', 'back']).solved, 1);
  assert.ok(box.errors.done);
});

test('極小極大分格圖：先看直接挑最大的，再從對手那一層往回算', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'minimax', page.frames).map(f => f.state.solved), [0, 1, 2, 3, 4]);
});

test('極小極大試試看：答案是最差的結果最好的那一個；用途寫的局面數跟範例程式一樣', () => {
  const [first] = page.tryit;
  const worst = first.options.slice(0, 3).map(o => Math.min(...o.match(/\d+/g).map(Number)));
  assert.strictEqual(worst.indexOf(Math.max(...worst)), first.answer);
  const count = Number(page.code.output.match(/\((\d+) positions\)/)[1]);
  assert.ok(page.uses[0].includes(count.toLocaleString('en-US')));
});
