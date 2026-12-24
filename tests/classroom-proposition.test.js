// tests/classroom-proposition.test.js（node --test）：離散數學小教室「命題與真值表」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.proposition;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('命題沙盒：從 P、Q 都是真開始，切換只反過來按的那一個', () => {
  assert.deepStrictEqual([box.init().p, box.init().q], [true, true]);
  const s = run(['q']); assert.deepStrictEqual([s.p, s.q], [true, false]);
  const back = run(['p', 'p']); assert.deepStrictEqual([back.p, back.q], [true, true]);
});

test('命題沙盒：說明寫現在是第幾列和三個式子的值', () => {
  const s = run(['q']);
  assert.strictEqual(box.label('q', s), 'Q 改成 F：第 2 列（P=T、Q=F）\n¬P=F　P∧Q=F　P∨Q=T');
  assert.match(box.label('p', run(['q', 'p'])), /第 4 列（P=F、Q=F）\n¬P=T　P∧Q=F　P∨Q=F/);
});

test('命題分格圖：四格把真值表的四列各走過一次', () => {
  const rows = CR.replay('discrete', 'proposition', page.frames).map(f => f.label.match(/第 (\d) 列/)[1]);
  assert.deepStrictEqual([...rows].sort(), ['1', '2', '3', '4']);
});

test('命題例題 1 的真值表跟範例程式的輸出一樣：¬(P∧Q) 和 ¬P∨¬Q 都是 F、T、T、T', () => {
  const column = (step) => step.line.slice(1).map(line => line.trim().split(/\s+/).pop());
  const [, left, right] = page.examples[0].steps;
  assert.deepStrictEqual(column(left), ['F', 'T', 'T', 'T']);
  assert.deepStrictEqual(column(right), ['F', 'T', 'T', 'T']);
  const printed = page.code.output.split('\n').slice(0, 4).map(line => line.split(' -> ')[1]);
  assert.deepStrictEqual(printed, ['F F', 'T T', 'T T', 'T T']);
});
