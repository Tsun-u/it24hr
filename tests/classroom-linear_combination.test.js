// tests/classroom-linear_combination.test.js（node --test）：線性代數小教室「線性組合與生成」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.linear_combination;
const box = page.sandbox;
const { A, B, LIMIT, combine, at } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('線性組合沙盒：從 1a + 0b 開始，每按一次倍數加減一；超過 −2～2 回報 limit、倍數不變，下一步就清掉', () => {
  assert.deepStrictEqual(at(box.init()), [2, 1]);
  assert.deepStrictEqual(at(run(['a+', 'b-'])), [5, 0]);
  const stuck = run(['a+', 'a+']);
  assert.strictEqual(stuck.error, 'limit'); assert.strictEqual(stuck.s, LIMIT);
  assert.strictEqual(box.apply(stuck, 'b+').error, undefined);
  assert.strictEqual(run(['b-', 'b-', 'b-']).t, -LIMIT);
});

test('線性組合沙盒：b 換方向之後跟 a 在同一條線上，怎麼組合都在那條線上', () => {
  assert.strictEqual(B.same[0] * A[1], B.same[1] * A[0]);   // 同一條線：交叉相乘相等
  assert.notStrictEqual(B.apart[0] * A[1], B.apart[1] * A[0]);
  for (let s = -LIMIT; s <= LIMIT; s += 1) for (let t = -LIMIT; t <= LIMIT; t += 1) {
    const [x, y] = combine(s, A, t, B.same);
    assert.strictEqual(x * A[1], y * A[0]);
  }
  assert.strictEqual(run(['swap', 'swap']).same, false);
});

test('線性組合的圖：倍數在範圍裡的每個位置都還在 −8～8 的圖上', () => {
  for (const b of [B.apart, B.same]) for (let s = -LIMIT; s <= LIMIT; s += 1) for (let t = -LIMIT; t <= LIMIT; t += 1) {
    for (const n of combine(s, A, t, b)) assert.ok(Math.abs(n) <= 7);
  }
});

test('線性組合分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('linear', 'linear_combination', page.frames).map(f => f.label), [
    '1a + 1b = 1 × (2, 1) + 1 × (−1, 2) = (1, 3)',
    '2a + 1b = 2 × (2, 1) + 1 × (−1, 2) = (3, 4)',
    '2a + 0b = 2 × (2, 1) + 0 × (−1, 2) = (4, 2)',
    '2a + (−1)b = 2 × (2, 1) + (−1) × (−1, 2) = (5, 0)',
    '2a + (−1)b = 2 × (2, 1) + (−1) × (−1, −0.5) = (5, 2.5)\nb 跟 a 在同一條線上，怎麼組合都離不開這條線',
  ]);
  assert.strictEqual(box.label('a-', run(['a-', 'a-', 'a-'])), '−2a + 0b = (−2) × (2, 1) + 0 × (−1, 2) = (−4, −2)');
});

test('線性組合的例題、內文、範例程式和試試看的數字對得起來', () => {
  assert.deepStrictEqual(combine(3, [2, 1], -2, [-1, 2]), [8, -1]);
  assert.deepStrictEqual(combine(2, [2, 1], -1, [-1, 2]), [5, 0]);
  assert.deepStrictEqual(combine(3, [2, 1], 2, [-1, 2]), [4, 7]);
  assert.strictEqual(Math.round(0.6 * 255), 153);
  assert.strictEqual(page.code.output, '3a - 2b = (8, -1)\norange = (255, 153, 0)');
  const [first, , third] = page.tryit;
  assert.strictEqual(first.options[first.answer], `$(${combine(2, [1, 3], -1, [2, -1]).join(', ')})$`);
  assert.deepStrictEqual(combine(4, [1, 1], 3, [1, -1]), [7, 1]);
  assert.match(third.options[third.answer], /^\$4\\vec\{a\} \+ 3\\vec\{b\}\$$/);
});
