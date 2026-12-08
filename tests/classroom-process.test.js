// tests/classroom-process.test.js（node --test）：作業系統小教室「行程」頁的沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.os.process;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('行程沙盒：照五狀態圖走，每個事件只在對的狀態才換', () => {
  assert.strictEqual(box.init().state, 'new');
  assert.strictEqual(run(['admit']).state, 'ready');
  assert.strictEqual(run(['admit', 'dispatch']).state, 'running');
  assert.strictEqual(run(['admit', 'dispatch', 'timeout']).state, 'ready');
  assert.strictEqual(run(['admit', 'dispatch', 'wait']).state, 'waiting');
  assert.strictEqual(run(['admit', 'dispatch', 'wait', 'wake']).state, 'ready');
  assert.strictEqual(run(['admit', 'dispatch', 'exit']).state, 'terminated');
});

test('行程沙盒：狀態不對的事件不會動，錯誤是那個事件的說明；結束之後全部擋下', () => {
  const waiting = run(['admit', 'dispatch', 'wait']);
  const refused = box.apply(waiting, 'dispatch');
  assert.strictEqual(refused.state, 'waiting');
  assert.strictEqual(refused.error, 'dispatch');
  assert.ok(box.errors.dispatch.includes('I/O'));
  assert.strictEqual(box.apply(box.init(), 'exit').error, 'exit');
  const done = run(['admit', 'dispatch', 'exit']);
  for (const { op } of box.ops) assert.strictEqual(box.apply(done, op).error, 'done');
  for (const { op } of box.ops) assert.ok(box.errors[op], `${op} 沒有說明`);
});

test('行程沙盒：走成功的那一步記在 last（圖上那條箭頭），擋下來的不記', () => {
  assert.strictEqual(run(['admit']).last, 'admit');
  assert.strictEqual(run(['admit', 'wake']).last, null);
});

test('行程分格圖：六格的圖說照決定表，最後停在結束', () => {
  const frames = CR.replay('os', 'process', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '允許進入：新產生 → 就緒', '排到 CPU：就緒 → 執行', '等 I/O：執行 → 等待',
    'I/O 完成：等待 → 就緒', '排到 CPU：就緒 → 執行', '結束：執行 → 結束',
  ]);
  assert.ok(frames.every(f => !f.state.error));
  assert.strictEqual(frames.at(-1).state.state, 'terminated');
});
