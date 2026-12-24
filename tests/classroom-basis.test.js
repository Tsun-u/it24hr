// tests/classroom-basis.test.js（node --test）：線性代數小教室「線性獨立、基底與維度」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.basis;
const box = page.sandbox;
const { ARROWS, dimension, independent, isBasis, cross } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('基底沙盒：c 是 a + b、d 是 2a；按名字選進來，再按一次拿掉，順序固定', () => {
  const { a, b, c, d } = ARROWS;
  assert.deepStrictEqual(c, [a[0] + b[0], a[1] + b[1]]);
  assert.deepStrictEqual(d, [2 * a[0], 2 * a[1]]);
  assert.deepStrictEqual(box.init().on, ['a']);
  assert.deepStrictEqual(run(['c', 'b']).on, ['a', 'b', 'c']);
  assert.deepStrictEqual(run(['c', 'b', 'a']).on, ['b', 'c']);
  assert.deepStrictEqual(run(['a']).on, []);
});

test('基底沙盒：十六種選法的維度、獨立、基底判斷', () => {
  const subsets = (keys) => keys.reduce((all, k) => [...all, ...all.map(s => [...s, k])], [[]]);
  const basis = subsets(Object.keys(ARROWS)).filter(isBasis).map(s => s.join(''));
  assert.deepStrictEqual(basis.sort(), ['ab', 'ac', 'bc', 'bd', 'cd']);   // 兩枝、不在同一條線上
  assert.strictEqual(dimension([]), 0);
  assert.strictEqual(dimension(['a', 'd']), 1);
  assert.strictEqual(independent(['a', 'd']), false);
  assert.strictEqual(independent(['a']), true);
  assert.strictEqual(isBasis(['a']), false);
  for (const s of subsets(Object.keys(ARROWS)).filter(x => x.length >= 3)) assert.strictEqual(independent(s), false);   // 平面上三枝以上一定相依
});

test('基底分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('linear', 'basis', page.frames).map(f => f.label), [
    '選了 a、b：線性獨立，生成整個平面，是平面的一組基底',
    '選了 a、b、c：線性相依（c = a + b，是多的），生成的還是整個平面',
    '選了 a、c：線性獨立，生成整個平面，是平面的一組基底',
    '選了 a：線性獨立，但只生成一條線，還不夠當平面的基底',
    '選了 a、d：線性相依（d = 2a，是多的），只生成一條線',
  ]);
  assert.strictEqual(box.label('a', run(['a'])), '一枝都沒選：哪裡都去不了，只有原點');
  assert.match(box.label('d', run(['a', 'b', 'c', 'd'])), /選了 b、c、d：線性相依（d = 2c − 2b，是多的）/);
  const { b, c, d } = ARROWS;
  assert.deepStrictEqual(d, [2 * c[0] - 2 * b[0], 2 * c[1] - 2 * b[1]]);
});

test('基底的例題、範例程式和試試看的數字對得起來', () => {
  assert.strictEqual(cross([2, 1], [-1, 2]), 5);
  assert.strictEqual(cross([3, 1], [1, 3]), 8);
  assert.strictEqual(cross([1, 2], [2, 4]), 0);
  const [a, b, target] = [[2, 1], [-1, 2], [4, 7]];
  assert.deepStrictEqual([cross(target, b) / cross(a, b), cross(a, target) / cross(a, b)], [3, 2]);
  assert.deepStrictEqual([3 * a[0] + 2 * b[0], 3 * a[1] + 2 * b[1]], target);
  assert.strictEqual(page.code.output, 'a, b: basis\n(4, 7) = 3a + 2b\na, d: not a basis');
  assert.strictEqual(page.tryit[0].options[page.tryit[0].answer], '$(3, 1)$、$(1, 3)$');
});
