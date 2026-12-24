// tests/classroom-limit.test.js（node --test）：微積分小教室「極限」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.calculus.limit;
const box = page.sandbox;
const { STEPS, SCENES, where, limitOf } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);

test('極限沙盒：三個情境的極限是 2、4、不存在；越靠近，函數值離左右極限越近', () => {
  assert.deepStrictEqual(['speed', 'smooth', 'jump'].map(limitOf), [2, 4, null]);
  for (const [kind, scene] of Object.entries(SCENES)) for (const side of [-1, 1]) {
    const gaps = STEPS.map((_, step) => Math.abs(scene.f(where({ kind, side, step })) - (side < 0 ? scene.left : scene.right)));
    for (let i = 1; i < gaps.length; i += 1) assert.ok(gaps[i] <= gaps[i - 1], `${kind} ${side}`);
    assert.ok(gaps[gaps.length - 1] < 0.05, `${kind} ${side}`);
  }
});

test('極限沙盒：再靠近一點到底會說已經很近；換邊不改步數；換情境回到右邊第 0 步', () => {
  assert.deepStrictEqual(box.init(), { kind: 'speed', side: 1, step: 0 });
  assert.deepStrictEqual(run(['closer', 'closer', 'closer', 'closer']), { kind: 'speed', side: 1, step: 3, error: 'closest' });
  assert.deepStrictEqual(run(['closer', 'left']), { kind: 'speed', side: -1, step: 1 });
  assert.deepStrictEqual(run(['closer', 'left', 'jump']), { kind: 'jump', side: 1, step: 0 });
  near(where(run(['closer', 'left'])), -0.25);
});

test('極限分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('calculus', 'limit', page.frames).map(f => f.label.split('\n')[0]), [
    '間隔 h = 0.5 秒：平均速度 = 2.5 公尺／秒',
    '間隔 h = 0.25 秒：平均速度 = 2.25 公尺／秒',
    '間隔 h = 0.1 秒：平均速度 = 2.1 公尺／秒',
    '間隔 h = 0.01 秒：平均速度 = 2.01 公尺／秒',
    '停 1.5 小時：停車費 60 元',
    '停 0.5 小時：停車費 30 元',
  ]);
  assert.match(box.label(null, run(['left'])), /^間隔 h = −0\.5 秒：平均速度 = 1\.5 公尺／秒\n/);
});

test('極限的例題、試試看和範例程式的數字對得起來', () => {
  const average = (t, h) => ((t + h) ** 2 - t ** 2) / h;   // s(t) = t² 在 t 之後 h 秒內的平均速度
  for (const h of [0.5, 0.1, 0.01]) { near(average(1, h), 2 + h); near(average(5, h), 10 + h); near(SCENES.speed.f(h), average(1, h)); }
  for (const x of [0.9, 1.1, 1.001]) near((x * x - 1) / (x - 1), x + 1);       // 例題 2
  for (const x of [2.9, 3.1, 3.001]) near((x * x - 9) / (x - 3), x + 3);       // 試試看 2
  assert.strictEqual(2 + 2, 2 * 2);   // 例題 3：k = 2 時左極限 2 + k 等於右極限 4
  assert.strictEqual(page.code.output, [1, 0.1, 0.01, 0.001].map(h => `h = ${h}: ${average(1, h).toFixed(3)}`).join('\n'));
});
