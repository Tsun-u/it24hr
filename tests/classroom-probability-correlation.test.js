// tests/classroom-probability-correlation.test.js（node --test）：機率統計小教室「相關與迴歸直線」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.correlation;
const box = page.sandbox;
const { TEMP, ICE, DROWN, HOT, SETS, mean, cross, fit } = page.math;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} 應該是 ${b}`);

test('相關沙盒：最貼近的直線真的讓誤差平方和最小、通過兩個平均；四組資料的相關係數；點都畫得進圖裡', () => {
  for (const { x, y, box: view } of Object.values(SETS)) {
    const { r, slope, intercept } = fit(x, y);
    assert.ok(r >= -1 && r <= 1); near(intercept + slope * mean(x), mean(y));
    const error = (a, b) => x.reduce((sum, value, k) => sum + (y[k] - a - b * value) ** 2, 0);
    for (const [da, db] of [[0.1, 0], [-0.1, 0], [0, 0.01], [0, -0.01]]) assert.ok(error(intercept + da, slope + db) > error(intercept, slope));
    x.forEach((value, k) => assert.ok(value > view[0] && value < view[2] && y[k] < view[1] && y[k] > view[3], '點要畫得進圖裡'));
  }
  assert.deepStrictEqual([fit(TEMP, ICE), fit(ICE, DROWN), fit(TEMP, DROWN), fit(TEMP, HOT), fit(SETS.shoe.x, SETS.shoe.y)].map(f => f.r.toFixed(2)), ['0.98', '0.96', '0.94', '-0.98', '0.03']);
});

test('相關沙盒：畫直線的鈕是開關；換資料不改有沒有畫直線', () => {
  assert.deepStrictEqual(box.init(), { set: 'ice', line: false });
  assert.deepStrictEqual(box.apply({ set: 'ice', line: false }, 'line'), { set: 'ice', line: true });
  assert.deepStrictEqual(box.apply({ set: 'ice', line: true }, 'line'), { set: 'ice', line: false });
  assert.deepStrictEqual(box.apply({ set: 'ice', line: true }, 'shoe'), { set: 'shoe', line: true });
  assert.deepStrictEqual(box.apply({ set: 'shoe', line: true }, 'start'), { set: 'ice', line: false });
});

test('相關分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'correlation', page.frames).map(f => f.label), [
    '氣溫和冰淇淋銷量：r = 0.98，很強的正相關\n氣溫越高的日子，冰淇淋銷量也越高',
    '氣溫和冰淇淋銷量：r = 0.98，很強的正相關\n直線：冰淇淋銷量 = 0.5 × 氣溫 − 8.5\n氣溫每多 1 度，冰淇淋銷量平均多 0.5 百支',
    '冰淇淋銷量和溺水通報：r = 0.96，很強的正相關\n直線：溺水通報 = 0.5 × 冰淇淋銷量 − 0.5\n冰淇淋沒有造成溺水：兩個都跟著氣溫變',
    '氣溫和熱飲銷量：r = −0.98，很強的負相關\n直線：熱飲銷量 = −0.54 × 氣溫 + 22.04\n氣溫每多 1 度，熱飲銷量平均少 0.54 百杯',
    '鞋號和考試分數：r = 0.03，幾乎沒有直線關係\n直線：考試分數 = 0.13 × 鞋號 + 69.31\n直線幾乎是平的：知道鞋號，對估計分數沒有幫助',
  ]);
});

test('相關的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([mean(TEMP), mean(ICE), cross(TEMP, ICE), cross(TEMP, TEMP)], [29, 6, 84, 168]);   // 例題 2
  const { slope, intercept, r } = fit(TEMP, ICE); assert.deepStrictEqual([slope, intercept], [0.5, -8.5]);
  assert.deepStrictEqual([slope * 31 + intercept, (9 - intercept) / slope, slope * 10 + intercept, slope * 0 + intercept], [7, 35, -3.5, -8.5]);   // 例題 3、4，試試看 3，常見誤解
  assert.strictEqual(page.code.output, `slope ${slope.toFixed(2)}\nintercept ${intercept.toFixed(2)}\nr ${r.toFixed(3)}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
