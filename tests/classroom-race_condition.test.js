// tests/classroom-race_condition.test.js（node --test）：作業系統小教室「競爭情況與互斥鎖」頁的沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.os.race_condition;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('競爭情況沙盒：沒有鎖、三步交錯，兩條都讀到 1 張，最後一張賣了兩次', () => {
  const s = run(['t1', 't2', 't1', 't2', 't1', 't2']);
  assert.deepStrictEqual(s.sold, [0, 1]);
  assert.strictEqual(s.tickets, 0);
});

test('競爭情況沙盒：沒有鎖但一條走完才換另一條，第二條讀到 0 張、不賣', () => {
  const s = run(['t1', 't1', 't1', 't2', 't2', 't2']);
  assert.deepStrictEqual(s.sold, [0]);
  assert.strictEqual(box.label('t2', s), 'T2：跟客人說賣完了\n結果：賣出 1 張、剩 0 張');
});

test('競爭情況沙盒：有鎖時另一條要等，等到解鎖才讀得到，讀到的是 0 張', () => {
  let s = run(['lock', 't1', 't1']);
  assert.strictEqual(s.holder, 0);
  assert.strictEqual(box.apply(s, 't2').error, 'wait');
  s = run(['lock', 't1', 't1', 't1', 't1', 't2', 't2', 't2', 't2']);
  assert.deepStrictEqual(s.sold, [0]);
  assert.strictEqual(s.holder, null);
  assert.strictEqual(s.threads[1].seen, 0);
});

test('競爭情況沙盒：做完的那條再按擋下；鎖的開關從頭來', () => {
  const done = run(['t1', 't1', 't1']);
  assert.strictEqual(box.apply(done, 't1').error, 'done');
  const on = box.apply(done, 'lock');
  assert.strictEqual(on.locked, true); assert.strictEqual(on.tickets, 1); assert.deepStrictEqual(on.sold, []);
  for (const key of ['wait', 'done']) assert.ok(box.errors[key]);
});

test('競爭情況分格圖：六格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('os', 'race_condition', page.frames).map(f => f.label), [
    'T1 讀剩餘票數：看到 1 張',
    'T2 讀剩餘票數：看到 1 張',
    'T1 檢查：還有票，準備賣',
    'T2 檢查：還有票，準備賣',
    'T1 寫回：剩 0 張，出票給 T1 的客人',
    'T2 寫回：剩 0 張，出票給 T2 的客人\n結果：賣出 2 張，最後一張賣了兩次！',
  ]);
});
