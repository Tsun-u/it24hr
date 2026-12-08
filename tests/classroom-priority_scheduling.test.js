// tests/classroom-priority_scheduling.test.js（node --test）：作業系統小教室「優先權排程與飢餓」頁的沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.os.priority_scheduling;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('優先權沙盒：沒有老化，16 格全是急件，L 一次都沒輪到', () => {
  const s = run(['skip:4', 'skip:4', 'skip:4', 'skip:4']);
  assert.strictEqual(s.gantt.join(' '), 'H1 H1 H2 H2 H3 H3 H4 H4 H5 H5 H6 H6 H7 H7 H8 H8');
  assert.strictEqual(s.jobs[0].finish, undefined);
});

test('優先權沙盒：老化每等 2 格升 1 級，L 第 8 格升到 1、比 H5 先到，第 9 格做完', () => {
  const s = run(['aging', 'skip:4', 'skip:4', 'skip:4', 'skip:4']);
  assert.strictEqual(s.gantt.join(' '), 'H1 H1 H2 H2 H3 H3 H4 H4 L H5 H5 H6 H6 H7 H7 H8');
  assert.strictEqual(s.jobs[0].finish, 9);
  assert.ok(page.code.output.endsWith('with aging L done at 9'));
});

test('優先權沙盒：一格一格跑的說明寫出誰進來、誰用 CPU；16 格之後擋下；老化開關從頭來', () => {
  let s = run(['tick']);
  assert.strictEqual(box.label('tick', s), '第 0～1 格：H1 進來，H1 用 CPU');
  s = box.apply(s, 'tick');
  assert.strictEqual(box.label('tick', s), '第 1～2 格：H1 用 CPU，H1 做完');
  const end = run(['skip:4', 'skip:4', 'skip:4', 'skip:4']);
  assert.strictEqual(box.apply(end, 'tick').error, 'end');
  const on = box.apply(end, 'aging');
  assert.strictEqual(on.aging, true); assert.strictEqual(on.t, 0);
  assert.strictEqual(box.apply(on, 'aging').aging, false);
});

test('優先權分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('os', 'priority_scheduling', page.frames).map(f => f.label), [
    '沒有老化，跑到第 8 格：L 等了 8 格，還沒輪到',
    '沒有老化，跑到第 16 格：L 等了 16 格，還沒輪到',
    '打開老化：從第 0 格重來',
    '老化，跑到第 8 格：L 等了 8 格，優先權升到 1',
    '第 8～9 格：H5 進來，L 用 CPU，L 做完',
  ]);
});
