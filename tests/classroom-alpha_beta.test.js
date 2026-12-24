// tests/classroom-alpha_beta.test.js（node --test）：人工智慧概論小教室「α-β 剪枝」頁的沙盒、三種順序與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.alpha_beta;
const minimax = CR.PAGES.ai_intro.minimax;
const box = page.sandbox;
const { ORDERS, TRACES } = page.orders;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('α-β 剪枝：三種順序是同樣九個分數，分別看 6、5、9 個，答案都跟極小極大一樣', () => {
  const sorted = ORDERS.map(o => o.leaves.flat().sort((a, b) => a - b).join());
  assert.strictEqual(new Set(sorted).size, 1);
  assert.deepStrictEqual(ORDERS[0].leaves, minimax.tree.LEAVES);
  assert.deepStrictEqual(TRACES.map(t => t.length), [6, 5, 9]);
  assert.ok(TRACES.every(t => t.at(-1).alpha === minimax.tree.BEST));
  assert.match(page.traps[2].right, /只要看 5 個，差的先看 9 個/);
});

test('α-β 沙盒：看乙的 2 之後剪掉兩個；看完就不能再看，換順序從頭來', () => {
  assert.match(box.label('next', run(Array(4).fill('next'))), /看走乙的 2：不比保底的 5 好\n後面 2 個不用看$/);
  const done = run(Array(6).fill('next'));
  assert.match(box.label('next', done), /一共看了 6 個$/);
  assert.strictEqual(run(['next'], done).error, 'done');
  assert.deepStrictEqual([run(['order'], done).order, run(['order'], done).step], [1, 0]);
  assert.strictEqual(run(['order', 'order', 'order']).order, 0);
  assert.ok(box.errors.done);
});

test('α-β 分格圖六格；用途寫的局面數跟範例程式一樣', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'alpha_beta', page.frames).map(f => f.state.step), [1, 2, 3, 4, 5, 6]);
  for (const [, n] of page.code.output.matchAll(/\((\d+) positions\)/g)) assert.ok(page.uses[1].includes(Number(n).toLocaleString('en-US')));
});
