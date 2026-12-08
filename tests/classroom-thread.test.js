// tests/classroom-thread.test.js（node --test）：作業系統小教室「執行緒」頁的沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.os.thread;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('執行緒沙盒：共用變數只有一份，每條改的都是同一個 count', () => {
  const s = run(['spawn', 'write', 'switch', 'write', 'switch', 'write']);
  assert.strictEqual(s.count, 3);
  assert.deepStrictEqual(s.threads.map(t => t.id), [1, 2]);
});

test('執行緒沙盒：堆疊各算各的，呼叫函式只長正在跑的那條', () => {
  const s = run(['spawn', 'call', 'call', 'switch', 'call']);
  assert.deepStrictEqual(s.threads.map(t => t.depth), [3, 2]);
  assert.strictEqual(run(['call', 'ret']).threads[0].depth, 1);
});

test('執行緒沙盒：上限與擋下來的情況', () => {
  assert.strictEqual(box.apply(box.init(), 'switch').error, 'alone');
  assert.strictEqual(box.apply(box.init(), 'ret').error, 'base');
  assert.strictEqual(box.apply(box.init(), 'exit').error, 'main');
  assert.strictEqual(run(['spawn', 'spawn', 'spawn', 'spawn']).error, 'full');
  assert.strictEqual(run(['call', 'call', 'call', 'call']).error, 'deep');
  for (const key of ['full', 'alone', 'deep', 'base', 'main']) assert.ok(box.errors[key], `${key} 沒有說明`);
});

test('執行緒沙盒：結束一條之後，換剩下的接著跑', () => {
  const s = run(['spawn', 'spawn', 'switch', 'exit']);
  assert.deepStrictEqual(s.threads.map(t => t.id), [1, 3]);
  assert.strictEqual(s.threads[s.running].id, 3);
  assert.deepStrictEqual(s.last, { op: 'exit', tid: 2 });
});

test('執行緒分格圖：六格的圖說照決定表，T1 改的時候看到 T2 改過的值', () => {
  const frames = CR.replay('os', 'thread', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '新增執行緒 T2', 'T1 呼叫函式：自己的堆疊 2 層', '換 T2 執行',
    'T2 改共用變數：count = 1', '換 T1 執行', 'T1 改共用變數：count = 2',
  ]);
  assert.ok(frames.every(f => !f.state.error));
});
