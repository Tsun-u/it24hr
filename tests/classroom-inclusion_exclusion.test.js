// tests/classroom-inclusion_exclusion.test.js（node --test）：離散數學小教室「排容原理」頁的沙盒、分格圖與內文的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.inclusion_exclusion;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { runningTotal, timesCounted, regionsOf } = page.numbers;

test('排容沙盒：兩群三步是 18、33、25，最後每一塊恰好算 1 次', () => {
  assert.deepStrictEqual([1, 2, 3].map(step => runningTotal('two', step)), [18, 33, 25]);
  assert.strictEqual(timesCounted('two', 2, 'AB'), 2);
  assert.deepStrictEqual(regionsOf('two').map(r => timesCounted('two', 3, r)), [1, 1, 1]);
  assert.strictEqual(box.label('add', run(['add', 'add'])), '加上勾燒肉的 15 人：目前 33\n重疊的地方被算了不只一次\n輪到兩個都勾的 8 人：要加上去，還是扣掉？');
  assert.strictEqual(box.label('sub', run(['add', 'add', 'sub'])), '扣掉兩個都勾的 8 人：目前 25\n每個人恰好算 1 次\n算完了：至少勾一個的有 25 人。');
});

test('排容沙盒：三群相加後中間算 3 次，扣掉兩兩之後變 0 次，加回來變 1 次', () => {
  assert.deepStrictEqual([1, 2, 3].map(step => timesCounted('three', step, 'ABC')), [3, 0, 1]);
  assert.deepStrictEqual([1, 2, 3].map(step => runningTotal('three', step)), [45, 26, 29]);
  assert.deepStrictEqual(regionsOf('three').map(r => timesCounted('three', 3, r)), Array(7).fill(1));
  assert.match(box.label('sub', run(['three', 'add', 'sub'])), /目前 26\n三個都勾的人被扣光了，變成 0 次\n輪到三個都勾的 3 人：要加上去，還是扣掉？$/);
});

test('排容沙盒：三群的七塊人數都不是負的，加起來是 29', () => {
  const only = { ABC: 3 }; only.AB = 8 - 3; only.AC = 6 - 3; only.BC = 5 - 3;
  only.A = 18 - only.AB - only.AC - 3; only.B = 15 - only.AB - only.BC - 3; only.C = 12 - only.AC - only.BC - 3;
  assert.ok(Object.values(only).every(n => n >= 0));
  assert.strictEqual(Object.values(only).reduce((a, b) => a + b, 0), 29);
});

test('排容沙盒：挑情境回到還沒開始；該扣的按成加、該加的按成扣都不前進；算完再按不動', () => {
  assert.deepStrictEqual([run(['add', 'three']).scene, run(['add', 'three']).step], ['three', 0]);
  assert.match(box.label('three', run(['three'])), /^火鍋、燒肉、甜點三群，還沒開始算。\n輪到三群各自的人數 18、15、12：要加上去，還是扣掉？$/);
  assert.deepStrictEqual([run(['sub']).step, run(['sub']).error], [0, 'shouldAdd']);
  assert.deepStrictEqual([run(['add', 'add', 'add']).step, run(['add', 'add', 'add']).error], [2, 'shouldSub']);
  assert.strictEqual(run(['three', 'add', 'sub', 'sub']).error, 'shouldAdd');
  const end = run(['add', 'add', 'sub', 'add']);
  assert.deepStrictEqual([end.step, end.error], [3, 'done']);
  for (const error of ['shouldAdd', 'shouldSub', 'done']) assert.ok(box.errors[error]);
  assert.ok(box.hint);
});

test('排容分格圖：七格，前三格是兩群、後四格是三群', () => {
  const frames = CR.replay('discrete', 'inclusion_exclusion', page.frames);
  assert.deepStrictEqual(frames.map(f => `${f.state.scene}${f.state.step}`), ['two1', 'two2', 'two3', 'three0', 'three1', 'three2', 'three3']);
});

test('排容頁：例題、試試看和範例程式的數字', () => {
  const count = (limit, ...ks) => Array.from({ length: limit }, (_, i) => i + 1).filter(n => ks.some(k => n % k === 0)).length;
  assert.strictEqual(count(100, 2, 3), 67);
  assert.strictEqual(count(100, 2, 3, 5), 74);
  assert.strictEqual(count(60, 4, 6), 20);
  assert.strictEqual(page.code.output, '2 or 3: counted 67, formula 67\n2 or 3 or 5: counted 74, formula 74');
});
