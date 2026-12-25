// tests/classroom-routing.test.js（node --test）：計算機網路小教室「路由」頁的沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.routing;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { ROUTES, PACKETS, best, matches } = page.table;
const RIGHT = PACKETS.map(packet => best(packet).id);

test('最長前綴比對：同時符合時挑前綴最長的；都不符合就走預設路由', () => {
  assert.deepStrictEqual(PACKETS.map(packet => best(packet).to), ['B', 'A', 'ISP', 'B', 'ISP']);
  assert.deepStrictEqual(ROUTES.filter(route => matches(route, '10.1.2.7')).map(route => route.id), ['a', 'b', 'isp']);
  assert.strictEqual(best('10.1.2.99').to, 'B');     // 試試看第一題
  assert.strictEqual(best('172.16.5.5').to, 'ISP');  // 試試看第二題
});

test('路由沙盒：讀者選對下一站才前進，說明寫為什麼是這一列和下一個封包', () => {
  assert.strictEqual(box.label('b', run(['b'])), '第 1 個：目的位址 10.1.2.7\n10.1.0.0/16、0.0.0.0/0 也符合，但 /24 最長，往 B（機房）\n下一個的目的位址是 10.1.9.4，往哪裡送？');
  assert.match(box.label('a', run(['b', 'a'])), /^第 2 個：目的位址 10\.1\.9\.4\n符合 10\.1\.0\.0\/16，往 A（總公司）\n/);
  assert.match(box.label('isp', run(['b', 'a', 'isp'])), /前兩列都不符合，只剩預設路由，往 ISP（預設）\n/);
});

test('路由沙盒：選到不符合的、或有更精確的卻選比較粗的，都不前進', () => {
  assert.deepStrictEqual([run(['a']).count, run(['a']).error], [0, 'longer']);
  assert.strictEqual(run(['isp']).error, 'longer');
  assert.strictEqual(run(['b', 'b']).error, 'noMatch');
  assert.strictEqual(run(['b', 'a', 'a']).error, 'noMatch');
  for (const error of ['noMatch', 'longer', 'end']) assert.ok(box.errors[error]);
  assert.ok(box.hint);
});

test('路由沙盒：五個都送完有一句結論，之後不再前進', () => {
  const done = run(RIGHT);
  assert.strictEqual(done.count, 5);
  assert.match(box.label('isp', done), /五個都送完了：你每一次只決定了下一站，沒有看過完整的路線。$/);
  assert.strictEqual(run(['a'], done).error, 'end');
});

test('路由分格圖：五格是五個封包各自送往對的下一站', () => {
  assert.deepStrictEqual(page.frames, RIGHT);
  const frames = CR.replay('network', 'routing', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.count), [1, 2, 3, 4, 5]);
  assert.ok(frames.every(f => !f.state.error));
});

test('路由頁範例程式的輸出跟沙盒五個封包的答案一樣', () => {
  assert.strictEqual(page.code.output, PACKETS.map(packet => best(packet).to).join(' '));
});

test('路由頁：複習標出目標那一句；試試看第一題接回複習', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /每一站只管下一步/);
});
