// tests/classroom-a_star.test.js（node --test）：人工智慧概論小教室「啟發式與 A* 搜尋」頁的地圖沙盒、分格圖與範例程式
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.a_star;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('A* 沙盒：沒有估計看 32 格、有估計看 11 格，走的都是 8 格', () => {
  const plain = run(['run']), guided = run(['swap', 'run']);
  assert.deepStrictEqual([plain.looked.length, plain.path.length - 1], [32, 8]);
  assert.deepStrictEqual([guided.looked.length, guided.path.length - 1], [11, 8]);
  assert.strictEqual(page.code.output, 'no estimate: 8 steps, 32 cells looked at\nA*: 8 steps, 11 cells looked at');
});

test('A* 沙盒：一格一格展開跟一口氣走完一樣；找到之後不能再展開', () => {
  const byHand = run(['swap', ...Array(11).fill('expand')]);
  assert.deepStrictEqual(byHand.looked, run(['swap', 'run']).looked);
  assert.strictEqual(run(['expand'], byHand).error, 'found');
  assert.match(box.label('expand', run(['swap', 'expand'])), /分數 0 \+ 4 = 4/);
  assert.ok(box.errors.found);
});

test('A* 分格圖：先看沒有估計的結果，再切換成有估計走一遍', () => {
  const frames = CR.replay('ai_intro', 'a_star', page.frames);
  assert.deepStrictEqual(frames.map(f => [f.state.guided, f.state.looked.length]), [[false, 32], [true, 0], [true, 1], [true, 2], [true, 3], [true, 11]]);
  assert.ok(frames.every(f => !f.state.error));
});

test('A* 試試看：答案是四個路口裡加起來最小的', () => {
  const sums = page.tryit[0].options.map(o => o.match(/\d+/g).map(Number).reduce((a, b) => a + b));
  assert.strictEqual(sums.indexOf(Math.min(...sums)), page.tryit[0].answer);
});
