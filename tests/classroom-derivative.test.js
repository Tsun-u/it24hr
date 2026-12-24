// tests/classroom-derivative.test.js（node --test）：微積分小教室「導數」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.derivative;
const box = page.sandbox;
const { height, slopeAt, GAPS, SPOTS, average } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);

test('導數沙盒：第二個點越靠近，平均坡度越靠近那一點的坡度', () => {
  for (const at of SPOTS) {
    const gaps = GAPS.map((_, step) => Math.abs(average({ at, step }) - slopeAt(at)));
    for (let i = 1; i < gaps.length; i += 1) assert.ok(gaps[i] < gaps[i - 1], `${at} 公尺處第 ${i} 步`);
    assert.ok(gaps[gaps.length - 1] < 0.005, `${at} 公尺處最後一步`);
    near(average({ at, step: 0 }), (2 * at + GAPS[0]) / 2000);   // 例題的式子 (2x + h) ÷ 2000
  }
});

test('導數沙盒：靠近到底會說已經很近；往前往回走不改第二個點的距離，走到頭會說步道只畫到這裡', () => {
  assert.deepStrictEqual(box.init(), { at: 100, step: 0 });
  assert.deepStrictEqual(run(['closer', 'closer', 'closer', 'closer']), { at: 100, step: 3, error: 'closest' });
  assert.deepStrictEqual(run(['closer', 'forward']), { at: 150, step: 1 });
  assert.deepStrictEqual(run(['forward', 'forward', 'forward']), { at: 200, step: 0, error: 'edge' });
  assert.deepStrictEqual(run(['back', 'back']), { at: 50, step: 0, error: 'edge' });
  assert.deepStrictEqual(run(['closer', 'forward', 'start']), { at: 100, step: 0 });
  assert.deepStrictEqual(run(['back', 'back', 'forward']), { at: 100, step: 0 });   // 上一步的錯誤不會留到下一步
});

test('導數分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'derivative', page.frames).map(f => f.label.split('\n').slice(1).join('｜')), [
    '上升 15 ÷ 前進 100 = 15%｜綠色虛線：100 公尺處的坡度 10%',
    '上升 6.25 ÷ 前進 50 = 12.5%｜綠色虛線：100 公尺處的坡度 10%',
    '上升 2.2 ÷ 前進 20 = 11%｜綠色虛線：100 公尺處的坡度 10%',
    '上升 0.5125 ÷ 前進 5 = 10.25%｜綠色虛線：100 公尺處的坡度 10%',
    '上升 0.7625 ÷ 前進 5 = 15.25%｜綠色虛線：150 公尺處的坡度 15%',
  ]);
  assert.match(box.label(null, box.init()), /^橘線：從 100 公尺到 200 公尺的平均坡度\n/);
});

test('導數的例題、試試看和範例程式的數字對得起來', () => {
  near(slopeAt(100), 0.1); near(slopeAt(150), 0.15); near(slopeAt(200), 0.2);   // 例題 1、3，試試看 1
  for (const h of [1, 0.01]) for (const x of [50, 100, 200]) near((height(x + h) - height(x)) / h, (2 * x + h) / 2000);   // 例題 2
  near(height(200), 20); near(height(200) / 200, 0.1);                           // 常見誤解的「高度 20 公尺」、試試看 1 的錯誤選項「整段平均 10%」
  for (const h of [0.1, 0.001]) near(((-3 + h) ** 2 - 9) / h, -6 + h);           // 試試看 2
  assert.strictEqual(page.code.output, ['20', '2', '0.2', '0.02'].map(h => `h = ${h}: ${((height(100 + Number(h)) - height(100)) / Number(h)).toFixed(4)}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
