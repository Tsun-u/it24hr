// tests/classroom-probability-variance.test.js（node --test）：機率統計小教室「變異數與標準差」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.variance;
const box = page.sandbox;
const { JOBS, mean, variance, deviation } = page.math;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const stats = (values, probs) => { const job = { values, probs }; return [mean(job), variance(job), deviation(job)]; };

test('變異數沙盒：五份工作的機率加起來都是 1、平均都是 5 萬，標準差一份比一份大', () => {
  const jobs = Object.values(JOBS);
  for (const job of jobs) { near(job.probs.reduce((a, b) => a + b, 0), 1); near(mean(job), 5); }
  assert.deepStrictEqual(jobs.map(variance), [0, 1, 2, 9, 25]);
  assert.deepStrictEqual(box.init(), { job: 'fixed' });
  assert.deepStrictEqual(box.apply({ job: 'fixed' }, 'freelance'), { job: 'freelance' });
  assert.deepStrictEqual(box.apply({ job: 'wild' }, 'start'), { job: 'fixed' });
});

test('變異數分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'variance', page.frames).map(f => f.label), [
    '固定月薪：5 萬（一定）\n平均 5 萬，離平均的距離平方再平均 = 0\n標準差 = √0 = 0 萬',
    '小幅浮動：4 萬（一半）、6 萬（一半）\n平均 5 萬，離平均的距離平方再平均 = 1\n標準差 = √1 = 1 萬',
    '三種可能：3 萬（四分之一）、5 萬（一半）、7 萬（四分之一）\n平均 5 萬，離平均的距離平方再平均 = 2\n標準差 = √2 ≈ 1.41 萬',
    '接案：2 萬（一半）、8 萬（一半）\n平均 5 萬，離平均的距離平方再平均 = 9\n標準差 = √9 = 3 萬',
    '全有或全無：0 萬（一半）、10 萬（一半）\n平均 5 萬，離平均的距離平方再平均 = 25\n標準差 = √25 = 5 萬',
  ]);
});

test('變異數的例題、試試看和範例程式的數字對得起來', () => {
  const dice = stats([1, 2, 3, 4, 5, 6], Array(6).fill(1 / 6)); near(dice[1], 35 / 12); assert.strictEqual(dice[1].toFixed(2), '2.92'); assert.strictEqual(dice[2].toFixed(2), '1.71');   // 例題 2
  const draw = stats([1000, 200, 10], [0.01, 0.09, 0.9]); near(draw[0], 37, 1e-9); near(draw[1], 12321, 1e-6); near(draw[2], 111, 1e-9);   // 例題 3
  near(1000 ** 2 * 0.01 + 200 ** 2 * 0.09 + 10 ** 2 * 0.9, 13690, 1e-6); assert.strictEqual(37 ** 2, 1369);
  near(stats([3, 7], [0.5, 0.5])[2], 2);                                                    // 例題 4
  assert.strictEqual(Math.sqrt(2).toFixed(2), '1.41'); assert.strictEqual(Math.sqrt(18).toFixed(2), '4.24');   // 試試看 1、常見誤解
  const line = (name, values, probs) => { const [m, , sd] = stats(values, probs); return `${name}: mean ${m.toFixed(2)}, sd ${sd.toFixed(2)}`; };
  assert.strictEqual(page.code.output, [line('fixed', [5], [1]), line('freelance', [2, 8], [0.5, 0.5]), line('draw', [1000, 200, 10], [0.01, 0.09, 0.9])].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
