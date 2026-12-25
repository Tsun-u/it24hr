// tests/classroom-gaussian_elimination.test.js（node --test）：線性代數小教室「線性方程組與高斯消去法」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.linear.gaussian_elimination;
const box = page.sandbox;
const { START, SOLUTION, STEPS, addMultiple, scale, solve } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} 應該是 ${b}`);

test('高斯消去法沙盒：四步的矩陣；每一步的每一列，答案 (2, 1) 代進去都成立（列運算不改變答案）', () => {
  assert.deepStrictEqual(STEPS.map(s => s.rows), [
    [[1, 2, 4], [2, 1, 5]],
    [[1, 2, 4], [0, -3, -3]],
    [[1, 2, 4], [0, 1, 1]],
    [[1, 0, 2], [0, 1, 1]],
  ]);
  for (const { rows } of STEPS) for (const [a, b, c] of rows) assert.strictEqual(a * SOLUTION[0] + b * SOLUTION[1], c);
});

test('高斯消去法沙盒：三顆鈕是三個列運算，照由上往下的順序才做得下去；順序不對會說為什麼', () => {
  const [first, second, third] = box.ops.map(o => o.op);
  assert.deepStrictEqual(box.ops.map(o => o.label), ['第 2 列 − 2 × 第 1 列', '第 2 列 ÷ (−3)', '第 1 列 − 2 × 第 2 列']);
  assert.strictEqual(run([first, second, third]).step, 3);
  assert.deepStrictEqual(run([second]), { step: 0, error: 'scale_early' });
  assert.deepStrictEqual(run([third]), { step: 0, error: 'back_early' });
  assert.deepStrictEqual(run([first, third]), { step: 1, error: 'back_before_scale' });
  assert.deepStrictEqual(run([first, first]), { step: 1, error: 'done' });
  assert.deepStrictEqual(run([first, second, third, first]), { step: 3, error: 'end' });
  assert.deepStrictEqual(run([first, second, 'start']), { step: 0 });
  assert.strictEqual(box.apply(run([second]), first).error, undefined);
  for (const key of ['end', 'done', 'scale_early', 'back_early', 'back_before_scale']) assert.ok(box.errors[key], key);
  // 提示裡說的算式是真的：第 1 列減 2 倍的第 2 列（原本的）是 −3x = −6；第 1 列減 2 倍的 −3y = −3 是 x + 8y = 10
  assert.deepStrictEqual(addMultiple(START, 0, 1, -2)[0], [-3, 0, -6]);
  assert.deepStrictEqual(addMultiple(STEPS[1].rows, 0, 1, -2)[0], [1, 8, 10]);
});

test('高斯消去法分格圖：四格從原本的式子走到答案', () => {
  const labels = CR.replay('linear', 'gaussian_elimination', page.frames).map(f => f.label);
  assert.strictEqual(labels.length, 4);
  assert.match(labels[0], /^第 0 步／共 3 步\n原本的兩條式子：x \+ 2y = 4、2x \+ y = 5。\n兩條線交在 \(2, 1\)$/);
  assert.match(labels[1], /第 2 列減掉 2 倍的第 1 列/);
  assert.match(labels[3], /^第 3 步／共 3 步\n第 1 列減掉 2 倍的第 2 列/);
});

test('列運算：加上另一列的倍數、乘上一個數，都回傳新的矩陣', () => {
  assert.deepStrictEqual(addMultiple([[1, 2, 5], [3, 4, 11]], 1, 0, -3), [[1, 2, 5], [0, -2, -4]]);   // 試試看第 1 題
  assert.deepStrictEqual(scale([[1, 2, 4], [0, -3, -3]], 1, -1 / 3), [[1, 2, 4], [0, 1, 1]]);
  assert.deepStrictEqual(START, [[1, 2, 4], [2, 1, 5]]);
});

test('高斯消去法解得出開頭的飲料：50、25、30；例題 1 的每一步矩陣同一組答案都成立', () => {
  const orders = [[1, 1, 1, 105], [2, 1, 3, 215], [1, 3, 2, 185]];
  solve(orders).forEach((v, i) => near(v, [50, 25, 30][i]));
  assert.deepStrictEqual(orders[1], [2, 1, 3, 215]);   // 不改到傳進來的矩陣
  const step1 = addMultiple(addMultiple(orders, 1, 0, -2), 2, 0, -1);
  assert.deepStrictEqual(step1, [[1, 1, 1, 105], [0, -1, 1, 5], [0, 2, 1, 80]]);
  assert.deepStrictEqual(addMultiple(step1, 2, 1, 2), [[1, 1, 1, 105], [0, -1, 1, 5], [0, 0, 3, 90]]);
  solve(START).forEach((v, i) => near(v, SOLUTION[i]));
  assert.strictEqual(page.code.output, 'milk tea = 50\nblack tea = 25\ngreen tea = 30');
  assert.deepStrictEqual(addMultiple([[1, 2, 4], [2, 4, 9]], 1, 0, -2)[1], [0, 0, 1]);   // 例題 2：無解
  assert.deepStrictEqual(addMultiple([[1, 2, 4], [2, 4, 8]], 1, 0, -2)[1], [0, 0, 0]);   // 例題 3：k = 8
});
