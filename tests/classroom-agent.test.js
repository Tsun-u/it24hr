// tests/classroom-agent.test.js（node --test）：人工智慧概論小教室「代理人」頁的掃地機器人沙盒、分格圖與範例程式
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.agent;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const step = (n) => Array(n).fill('step');

test('代理人沙盒：只看眼前的機器人三步掃乾淨，之後一直白走', () => {
  assert.deepStrictEqual(run(step(3)).dirty, [false, false]);
  const later = run(step(8));
  assert.deepStrictEqual([later.steps, later.wasted, later.error], [8, 5, null]);
  assert.match(box.label('step', later), /它還在走，白走 5 次$/);
});

test('代理人沙盒：記得看過的機器人三個動作之後停下來，停了不能再走', () => {
  const done = run(['swap', ...step(4)]);
  assert.deepStrictEqual([done.action, done.steps, done.wasted], ['停', 3, 0]);
  assert.match(box.label('step', done), /兩間都記得是乾淨的，一共 3 個動作$/);
  assert.strictEqual(run(['step'], done).error, 'stopped');
  assert.strictEqual(run(['swap'], done).memory, false);
});

test('代理人分格圖：六格，範例程式的次數跟沙盒走八步一樣', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'agent', page.frames).map(f => f.state.action), ['吸', '往右', '吸', '往左', '往右', '往左']);
  const s = run(step(8));
  assert.strictEqual(page.code.output, `reflex: ${s.steps - s.wasted} useful, ${s.wasted} wasted\nmemory: 3 useful, 0 wasted`);
});
