// tests/classroom-sorting_lower_bound.test.js（node --test）：演算法進階篇「比較排序的下界」的沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.algorithms.sorting_lower_bound;
const box = page.sandbox;
const press = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('下界沙盒：4 個包裹從 24 種可能的順序開始，每秤一次只留下跟答案對得上的', () => {
  assert.strictEqual(box.all.length, 24);
  assert.strictEqual(new Set(box.all).size, 24);
  assert.deepStrictEqual(box.pick(box.all), ['A', 'B']);
  const s = press(['left']);
  assert.strictEqual(s.left.length, 12);
  assert.ok(s.left.every(o => o.indexOf('A') < o.indexOf('B')));
  assert.ok(press(['right']).left.every(o => o.indexOf('B') < o.indexOf('A')));
});

test('下界沙盒：24 條路都排得出唯一的順序，8 條秤 4 次、16 條秤 5 次，沒有比下界少的', () => {
  const ends = [];
  const walk = (s) => {
    if (!box.pick(s.left)) { ends.push(s); return; }
    walk(box.apply(s, 'left')); walk(box.apply(s, 'right'));
  };
  walk(box.init());
  assert.ok(ends.every(s => s.left.length === 1));
  assert.deepStrictEqual(ends.map(s => s.left[0]).sort(), [...box.all].sort());
  assert.deepStrictEqual([4, 5].map(n => ends.filter(s => s.times === n).length), [8, 16]);
  assert.strictEqual(Math.max(...ends.map(s => s.times)), box.lowerBound(4).times);
});

test('下界沙盒：排好之後再秤會說已經排好了，狀態不變', () => {
  const done = press(page.frames), again = box.apply(done, 'left');
  assert.strictEqual(again.error, 'sorted');
  assert.deepStrictEqual([again.left, again.times], [done.left, done.times]);
  assert.ok(box.errors.sorted);
});

test('下界：n 個東西有 n! 種順序，至少要比到 2 的次方裝得下', () => {
  const table = [[3, 6, 3], [4, 24, 5], [8, 40320, 16], [10, 3628800, 22], [12, 479001600, 29]];
  for (const [n, kinds, times] of table) assert.deepStrictEqual(box.lowerBound(n), { kinds, times }, `n = ${n}`);
});

test('下界分格圖：24 種 → 12 → 6 → 3 → 2 → 1，最差的一條路秤 5 次', () => {
  const frames = CR.replay('algorithms', 'sorting_lower_bound', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '第 1 次：A 和 B 秤，A 比 B 輕，還剩 12 種可能',
    '第 2 次：C 和 D 秤，D 比 C 輕，還剩 6 種可能',
    '第 3 次：A 和 D 秤，A 比 D 輕，還剩 3 種可能',
    '第 4 次：B 和 C 秤，B 比 C 輕，還剩 2 種可能',
    '第 5 次：B 和 D 秤，B 比 D 輕，只剩 1 種，排好了：A B D C',
  ]);
});
