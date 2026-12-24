// tests/classroom-induction.test.js（node --test）：離散數學小教室「數學歸納法」頁的骨牌沙盒、分格圖與公式
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.induction;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('歸納法沙盒：沒推第一張，按倒下一張不會動', () => {
  const s = run(['step', 'step']);
  assert.strictEqual(s.fallen, 0);
  assert.match(box.label('step', s), /沒有人推第一張/);
});

test('歸納法沙盒：推了第一張之後一張一張倒，說明裡的總和跟公式一樣', () => {
  const s = run(['base', 'step', 'step', 'step']);
  assert.strictEqual(s.fallen, 4);
  assert.strictEqual(box.label('step', s), '歸納步驟：第 3 張撞倒第 4 張。\n1 + 2 + 3 + 4 = 10 = 4 × 5 ÷ 2');
  assert.strictEqual(box.label('base', run(['base'])), '基底：第 1 張倒了。n = 1 時 1 = 1，公式成立');
});

test('歸納法沙盒：抽掉第 5 張就停在第 4 張；放回去可以繼續；已經倒了抽不掉', () => {
  const stuck = run(['base', 'remove', 'step', 'step', 'step', 'step', 'step']);
  assert.strictEqual(stuck.fallen, 4);
  assert.match(box.label('step', stuck), /撞不到第 5 張/);
  assert.strictEqual(run(['remove', 'step'], stuck).fallen, 5);
  const late = run(['base', 'step', 'step', 'step', 'step', 'remove']);
  assert.strictEqual(late.gap, false);
  assert.match(box.label('remove', late), /抽不掉/);
});

test('歸納法沙盒：8 張都倒了之後再按不會超過', () => {
  const s = run(['base', ...Array(9).fill('step')]);
  assert.strictEqual(s.fallen, 8);
  assert.match(box.label('step', s), /8 張都倒了/);
});

test('歸納法分格圖：沒推倒不了、推了往下倒、抽掉第 5 張停在第 4 張', () => {
  const frames = CR.replay('discrete', 'induction', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.fallen), [0, 1, 2, 3, 3, 4, 4]);
  assert.match(frames.at(-1).label, /撞不到第 5 張/);
});

test('歸納法頁：例題的兩個公式和常見誤解裡那個錯的公式', () => {
  let sum = 0, odd = 0;
  for (let n = 1; n <= 200; n += 1) { sum += n; odd += 2 * n - 1; assert.strictEqual(sum, n * (n + 1) / 2); assert.strictEqual(odd, n * n); }
  // 錯的公式 f(n) = n(n + 1) / 2 + 1：歸納步驟 f(k) + (k + 1) = f(k + 1) 過得了，基底 1 ≠ f(1) = 2
  const f = (n) => n * (n + 1) / 2 + 1;
  for (let k = 1; k <= 50; k += 1) assert.strictEqual(f(k) + k + 1, f(k + 1));
  assert.strictEqual(f(1), 2);
});
