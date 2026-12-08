// tests/classroom-cpu_scheduling.test.js（node --test）：作業系統小教室「CPU 排程」頁的沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.os.cpu_scheduling;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('CPU 排程沙盒：三種排法的甘特圖照決定表', () => {
  assert.strictEqual(run(['finish']).gantt.join(''), 'AAAAAABBCCCCD');
  assert.strictEqual(run(['sjf', 'finish']).gantt.join(''), 'DBBCCCCAAAAAA');
  assert.strictEqual(run(['rr', 'finish']).gantt.join(''), 'AABBCCDAACCAA');
});

test('CPU 排程沙盒：等待時間＝做完的時間－需要的時間，加總和範例程式一樣', () => {
  const wait = (s) => ['A', 'B', 'C', 'D'].map((n, i) => s.finish[n] - [6, 2, 4, 1][i]);
  assert.deepStrictEqual(wait(run(['finish'])), [0, 6, 8, 12]);
  assert.deepStrictEqual(wait(run(['sjf', 'finish'])), [7, 1, 3, 0]);
  assert.deepStrictEqual(wait(run(['rr', 'finish'])), [7, 2, 7, 6]);
  assert.strictEqual(page.code.output, 'FCFS 26 SJF 11 RR 22');
});

test('CPU 排程沙盒：一格一格跑，RR 時間片用完排回隊尾；換排法從第 0 格重來；做完再按擋下', () => {
  let s = run(['rr', 'tick', 'tick']);
  assert.deepStrictEqual(s.last, { who: 'A', finished: false, preempted: true });
  assert.deepStrictEqual(s.queue, ['B', 'C', 'D', 'A']);
  assert.strictEqual(box.label('tick', s), '第 1～2 格：A 用 CPU，時間片用完排回隊尾');
  s = box.apply(s, 'sjf');
  assert.strictEqual(s.t, 0); assert.deepStrictEqual(s.gantt, []);
  s = box.apply(s, 'tick');
  assert.strictEqual(box.label('tick', s), '第 0～1 格：D 用 CPU，D 做完');
  const done = run(['finish']);
  assert.strictEqual(box.apply(done, 'tick').error, 'done');
  assert.strictEqual(box.apply(done, 'finish').error, 'done');
});

test('CPU 排程分格圖：四格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('os', 'cpu_scheduling', page.frames).map(f => f.label), [
    '四個工作同時到：A 6、B 2、C 4、D 1 格',
    'FCFS 跑完：等待時間加總 26，平均 6.5 格',
    'SJF 跑完：等待時間加總 11，平均 2.75 格',
    'RR 跑完：等待時間加總 22，平均 5.5 格',
  ]);
});
