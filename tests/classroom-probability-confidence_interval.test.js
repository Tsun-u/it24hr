// tests/classroom-probability-confidence_interval.test.js（node --test）：機率統計小教室「信賴區間」頁的模擬、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.confidence_interval;
const box = page.sandbox;
const { next, TRUTH, POLLS, SIZES, WIDTHS, polls, intervals } = page.math;
const near = (a, b, eps) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);
const hits = (size, width) => intervals({ size, width }).filter(i => i.hit).length;

test('信賴區間模擬：區間越寬蓋到的越多；每一條的中心是那一次的結果、半寬是幾個標準誤；人多區間就窄', () => {
  for (const size of Object.keys(SIZES)) {
    assert.ok(hits(size, 'k1') < hits(size, 'k2') && hits(size, 'k2') <= hits(size, 'k3'), size);
    polls(SIZES[size]).forEach(({ share, error }, k) => { const i = intervals({ size, width: 'k2' })[k]; near((i.low + i.high) / 2, share, 1e-12); near((i.high - i.low) / 2, 2 * error, 1e-12); });
  }
  assert.deepStrictEqual([hits('n1000', 'k1'), hits('n1000', 'k2'), hits('n1000', 'k3'), hits('n100', 'k2')], [28, 38, 40, 38]);
  assert.strictEqual(polls(1000).length, POLLS); assert.deepStrictEqual(WIDTHS, { k1: 1, k2: 2, k3: 3 });
  const width = (size) => intervals({ size, width: 'k2' }).reduce((sum, i) => sum + i.high - i.low, 0); assert.ok(width('n100') > 3 * width('n1000'));
  for (const i of intervals({ size: 'n100', width: 'k3' })) assert.ok(i.low > 0.1 && i.high < 0.7, '區間要畫得進數線');
});

test('信賴區間沙盒：換寬度不改人數，換人數不改寬度', () => {
  assert.deepStrictEqual(box.init(), { size: 'n1000', width: 'k2' });
  assert.deepStrictEqual(box.apply({ size: 'n1000', width: 'k2' }, 'k3'), { size: 'n1000', width: 'k3' });
  assert.deepStrictEqual(box.apply({ size: 'n1000', width: 'k3' }, 'n100'), { size: 'n100', width: 'k3' });
  assert.deepStrictEqual(box.apply({ size: 'n100', width: 'k3' }, 'start'), { size: 'n1000', width: 'k2' });
});

test('信賴區間分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'confidence_interval', page.frames).map(f => f.label), [
    '每次問 1000 人，區間取結果 ± 2 個標準誤\n40 條裡有 38 條蓋到 0.4（信心水準 95%）\n區間平均是結果 ± 0.031',
    '每次問 1000 人，區間取結果 ± 1 個標準誤\n40 條裡有 28 條蓋到 0.4（信心水準 68%）\n區間平均是結果 ± 0.015',
    '每次問 1000 人，區間取結果 ± 3 個標準誤\n40 條裡有 40 條蓋到 0.4（信心水準 99.7%）\n區間平均是結果 ± 0.046',
    '每次問 1000 人，區間取結果 ± 2 個標準誤\n40 條裡有 38 條蓋到 0.4（信心水準 95%）\n區間平均是結果 ± 0.031',
    '每次問 100 人，區間取結果 ± 2 個標準誤\n40 條裡有 38 條蓋到 0.4（信心水準 95%）\n區間平均是結果 ± 0.098',
  ]);
});

test('信賴區間的例題、試試看、用途和範例程式的數字對得起來', () => {
  const margin = (z, p, n) => z * Math.sqrt(p * (1 - p) / n);
  assert.deepStrictEqual([Math.sqrt(0.24 / 1000).toFixed(4), margin(1.96, 0.4, 1000).toFixed(3), margin(2.58, 0.4, 1000).toFixed(3)], ['0.0155', '0.030', '0.040']);   // 例題 1、2
  assert.strictEqual(((1.96 / 0.03) ** 2 * 0.25).toFixed(1), '1067.1'); assert.ok(margin(1.96, 0.5, 1068) <= 0.03 && margin(1.96, 0.5, 1067) > 0.03);              // 例題 4
  assert.deepStrictEqual([Math.sqrt(0.25 / 400), margin(1.96, 0.5, 400).toFixed(3)], [0.025, '0.049']);                                                          // 試試看 1
  assert.deepStrictEqual([(1 / Math.sqrt(2)).toFixed(2), (1 / Math.sqrt(8)).toFixed(2)], ['0.71', '0.35']);                                                      // 試試看 3
  assert.strictEqual(margin(1.96, 0.92, 1000).toFixed(3), '0.017');                                                                                             // 用途
  let x = 5; let covered = 0;
  for (let poll = 0; poll < 1000; poll += 1) { let yes = 0; for (let i = 0; i < 1000; i += 1) { x = next(x); yes += (x >> 16) % 100 < 40 ? 1 : 0; } const share = yes / 1000.0; const m = 1.96 * Math.sqrt(share * (1 - share) / 1000); if (share - m <= 0.4 && 0.4 <= share + m) covered += 1; }
  assert.strictEqual(page.code.output, `margin for 40% of 1000: ${margin(1.96, 0.4, 1000).toFixed(3)}\ncovered: ${covered} of 1000`);
  assert.strictEqual(page.tryit[0].extends, 'review'); assert.strictEqual(TRUTH, 0.4);
});
