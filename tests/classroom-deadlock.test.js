// tests/classroom-deadlock.test.js（node --test）：作業系統小教室「死結」頁的哲學家用餐沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.os.deadlock;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const ALL = ['p1', 'p2', 'p3', 'p4', 'p5'];

test('死結沙盒：大家先拿左手邊，五個人各拿一支之後誰都拿不到第二支：死結', () => {
  const s = run(ALL);
  assert.deepStrictEqual(s.owner, [0, 1, 2, 3, 4]);
  for (const op of ALL) assert.strictEqual(box.apply(s, op).error, 'deadlock');
});

test('死結沙盒：還沒繞成一圈時拿不到只是等（busy）；吃飽放下，旁邊的人就拿得到', () => {
  let s = run(['p1', 'p2']);
  assert.strictEqual(box.apply(s, 'p1').error, 'busy');
  s = run(['p2', 'p2']);   // P2 拿到筷子 2、3，開始吃
  assert.strictEqual(s.stage[1], 2);
  assert.strictEqual(box.label('p2', s), 'P2 拿起右手邊的筷子 3，開始吃');
  s = box.apply(s, 'p2');  // 吃飽放下
  assert.deepStrictEqual(s.owner, [null, null, null, null, null]);
  assert.strictEqual(s.meals[1], 1);
});

test('死結沙盒：換成先拿編號小的，五個人照順序伸手也不會死結，P4 拿得到兩支', () => {
  let s = run(['rule', ...ALL]);
  assert.strictEqual(s.rule, 'ordered');
  assert.strictEqual(s.owner[0], 0);                      // P5 想先拿筷子 1，被 P1 拿走了，手上空著
  assert.strictEqual(s.stage[4], 0);
  s = box.apply(s, 'p4');
  assert.strictEqual(s.stage[3], 2);                      // P4 拿到筷子 4、5，開始吃
  assert.notStrictEqual(box.apply(run(['rule', ...ALL]), 'p1').error, 'deadlock');
});

test('死結分格圖：六格的圖說照決定表，最後一格是死結', () => {
  assert.deepStrictEqual(CR.replay('os', 'deadlock', page.frames).map(f => f.label), [
    'P1 拿起左手邊的筷子 1',
    'P2 拿起左手邊的筷子 2',
    'P3 拿起左手邊的筷子 3',
    'P4 拿起左手邊的筷子 4',
    'P5 拿起左手邊的筷子 5',
    'P1 想拿筷子 2，可是在 P2 手上\n五個人都在等另一支：死結！',
  ]);
});
