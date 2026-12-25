// tests/classroom-probability-data_summary.test.js（node --test）：機率統計小教室「一組資料怎麼描述」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.data_summary;
const box = page.sandbox;
const { STAFF, BOSS, PAY, mean, median, people } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('資料描述沙盒：平均數和中位數的算法；老闆加薪只動平均數', () => {
  assert.deepStrictEqual([mean(STAFF), median(STAFF), mean([...STAFF, BOSS]), median([...STAFF, BOSS])], [4, 4, 8, 4]);
  assert.deepStrictEqual([median([5, 1, 3]), median([4, 1, 3, 2]), median([7])], [3, 2.5, 7]);
  assert.deepStrictEqual(Object.keys(PAY).map(boss => [mean(people({ boss })), median(people({ boss }))]), [[5, 4], [6, 4], [8, 4]]);
  assert.strictEqual(mean([...STAFF, 84]), 12);   // 例題 2：老闆加薪到 84 萬
});

test('資料描述沙盒：一開始不算老闆；按哪一顆就換成那個月薪', () => {
  assert.deepStrictEqual(box.init(), { boss: null });
  assert.deepStrictEqual(run(['high']), { boss: 'high' });
  assert.deepStrictEqual(run(['high', 'low']), { boss: 'low' });
  assert.deepStrictEqual(run(['high', 'without']), { boss: null });
  assert.deepStrictEqual(run(['mid', 'start']), { boss: null });
});

test('資料描述分格圖：四格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'data_summary', page.frames).map(f => f.label), [
    '9 位員工，不算老闆\n平均數 4 萬，中位數 4 萬\n9 個人裡有 3 個人低於平均',
    '10 個人，老闆月薪 14 萬\n平均數 5 萬，中位數 4 萬\n10 個人裡有 7 個人低於平均',
    '10 個人，老闆月薪 24 萬\n平均數 6 萬，中位數 4 萬\n10 個人裡有 8 個人低於平均',
    '10 個人，老闆月薪 44 萬\n平均數 8 萬，中位數 4 萬\n10 個人裡有 9 個人低於平均',
  ]);
});

test('資料描述的例題、試試看和範例程式的數字對得起來', () => {
  assert.strictEqual(STAFF.reduce((a, b) => a + b, 0), 36); assert.strictEqual((400 - 40) / 400, 0.9);          // 例題 1、3
  assert.deepStrictEqual([6 * 5 - (3 + 4 + 4 + 5), median([3, 4, 4, 5, 14])], [14, 4]);                        // 例題 4
  const eleven = [...STAFF, BOSS, 4]; assert.strictEqual(mean(eleven).toFixed(2), '7.64'); assert.strictEqual(median(eleven), 4);   // 試試看 1
  assert.deepStrictEqual([mean([2, 4, 4, 5, 10]), median([2, 4, 4, 5, 10])], [5, 4]);                          // 試試看 2
  const line = (name, data) => `${name}: mean ${mean(data).toFixed(2)}, median ${median(data).toFixed(2)}`;
  assert.strictEqual(page.code.output, [line('without boss', STAFF), line('with boss', [...STAFF, BOSS])].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
