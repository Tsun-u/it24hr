// tests/classroom-probability-normal.test.js（node --test）：機率統計小教室「連續分布與常態分布」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.normal;
const box = page.sandbox;
const { MEAN, SD, density, below, between, RANGES } = page.math;
const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
// 切細、取每條中點的面積，當成對照
const area = (from, to, n = 10000) => { const w = (to - from) / n; let sum = 0; for (let i = 0; i < n; i += 1) sum += density(from + (i + 0.5) * w) * w; return sum; };

test('常態分布沙盒：近似式算的面積跟切細加起來的一樣；整條曲線底下是 1；每個範圍畫得進圖裡', () => {
  near(area(MEAN - 10 * SD, MEAN + 10 * SD, 40000), 1, 1e-6); near(below(0), 0.5, 1e-7);
  for (const { from, to } of Object.values(RANGES)) near(between(from, to), area(from, to === Infinity ? MEAN + 10 * SD : to), 1e-6);
  assert.deepStrictEqual(Object.keys(RANGES).map(k => Number(between(RANGES[k].from, RANGES[k].to).toFixed(3))), [0.066, 0.683, 0.954, 0.997, 0.023]);
  assert.strictEqual(density(MEAN).toFixed(3), '0.066');
  assert.deepStrictEqual(box.init(), { range: 'narrow' });
  assert.deepStrictEqual(box.apply({ range: 'narrow' }, 'two'), { range: 'two' });
  assert.deepStrictEqual(box.apply({ range: 'two' }, 'start'), { range: 'narrow' });
});

test('常態分布分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'normal', page.frames).map(f => f.label), [
    '身高 169.5 到 170.5 公分（量到整數會記成 170 公分的人）\n曲線底下這一段的面積 ≈ 0.066\n大約 6.6% 的人',
    '身高 164 到 176 公分（平均左右 1 個標準差）\n曲線底下這一段的面積 ≈ 0.683\n大約 68.3% 的人',
    '身高 158 到 182 公分（平均左右 2 個標準差）\n曲線底下這一段的面積 ≈ 0.954\n大約 95.4% 的人',
    '身高 152 到 188 公分（平均左右 3 個標準差）\n曲線底下這一段的面積 ≈ 0.997\n大約 99.7% 的人',
    '身高 182 公分以上（比平均高 2 個標準差以上）\n曲線底下這一段的面積 ≈ 0.023\n大約 2.3% 的人',
  ]);
});

test('常態分布的例題、試試看、用途和範例程式的數字對得起來', () => {
  assert.strictEqual(Math.round(300 * 0.066), 20); assert.strictEqual(Math.round(300 * 0.683), 205); assert.strictEqual(Math.round(300 * 0.023), 7);   // 例題 1、2、3
  near(1 - below(1), 0.16, 0.002);                                    // 例題 4：最高的 16%
  near(below(2), 0.977, 0.0005); assert.strictEqual((130 - 100) / 15, 2); assert.strictEqual((80 - 60) / 10, 2);   // 試試看 2、用途
  near(1 - between(MEAN - 3 * SD, MEAN + 3 * SD), 0.003, 0.0004);     // 常見誤解：3 個標準差以外大約 0.3%
  assert.strictEqual(page.code.output, [1, 2, 3].map(k => `within ${k} sd: ${area(MEAN - SD * k, MEAN + SD * k).toFixed(3)}`).join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
