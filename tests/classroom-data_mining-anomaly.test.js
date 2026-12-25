// tests/classroom-data_mining-anomaly.test.js（node --test）：資料探勘小教室「異常偵測」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.anomaly;
const box = page.sandbox;
const { HISTORY, NEW, LIMITS, MEAN, SD, score, judge } = page.math;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} 應該是 ${b}`);

test('異常偵測：過去 12 筆的平均 500、標準差 100；五筆新交易各離平常幾個標準差', () => {
  assert.strictEqual(HISTORY.length, 12); assert.strictEqual(MEAN, 500); assert.strictEqual(SD, 100);
  assert.deepStrictEqual(NEW.map(t => score(t.amount)), [1.2, 1.8, 2.2, 3.2, 10]);
  assert.deepStrictEqual(NEW.filter(t => t.fraud).map(t => t.amount), [720, 1500]);
  for (const t of NEW) for (const limit of LIMITS) assert.ok(Math.abs(score(t.amount) - limit) > 0.1, '分數不要剛好落在門檻上');
});

test('異常偵測沙盒：四個門檻各抓到幾筆、漏掉幾筆、誤擋幾筆；沒有一個門檻兩邊都顧到', () => {
  const of = (limit) => { const j = judge(limit); return [j.caught, j.missed, j.alarms]; };
  assert.deepStrictEqual(LIMITS.map(of), [[2, 0, 3], [2, 0, 1], [1, 1, 1], [1, 1, 0]]);
  assert.ok(LIMITS.every(limit => judge(limit).missed + judge(limit).alarms > 0));
  assert.deepStrictEqual(box.init(), { limit: 2 });
  assert.deepStrictEqual(box.apply({ limit: 2 }, ['limit', 4]), { limit: 4 });
  assert.deepStrictEqual(box.apply({ limit: 4 }, 'start'), { limit: 2 });
});

test('異常偵測分格圖：四格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'anomaly', page.frames).map(f => f.label), [
    '門檻 1 個標準差：超過 600 元就警告\n盜刷 2 筆：抓到 2 筆，漏掉 0 筆\n本人刷的 3 筆：誤擋 3 筆',
    '門檻 2 個標準差：超過 700 元就警告\n盜刷 2 筆：抓到 2 筆，漏掉 0 筆\n本人刷的 3 筆：誤擋 1 筆',
    '門檻 3 個標準差：超過 800 元就警告\n盜刷 2 筆：抓到 1 筆，漏掉 1 筆\n本人刷的 3 筆：誤擋 1 筆',
    '門檻 4 個標準差：超過 900 元就警告\n盜刷 2 筆：抓到 1 筆，漏掉 1 筆\n本人刷的 3 筆：誤擋 0 筆',
  ]);
});

test('異常偵測的例題、試試看和範例程式的數字對得起來', () => {
  near((820 - 500) / 100, 3.2); near((720 - 500) / 100, 2.2);                                              // 例題 1
  assert.deepStrictEqual(judge(2).flagged.map(t => t.amount), [720, 820, 1500]);                           // 例題 2
  assert.deepStrictEqual([10000 - 5, 9995 / 10000], [9995, 0.9995]);                                       // 例題 3
  assert.deepStrictEqual(judge(3).flagged.map(t => t.name), ['聚餐', '國外網站']);                          // 試試看 1
  near((95 - 60) / 10, 3.5);                                                                               // 試試看 2
  const names = ['supermarket', 'gas', 'unknown site', 'dinner', 'overseas site'];
  assert.strictEqual(page.code.output, [`mean ${MEAN.toFixed(1)}, sd ${SD.toFixed(1)}`, ...NEW.map((t, k) => `${names[k]} ${t.amount}: z ${score(t.amount).toFixed(1)}`),
    ...[2, 3].map(limit => `threshold ${limit}: caught ${judge(limit).caught}, false alarms ${judge(limit).alarms}`)].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
