// tests/classroom-data_mining-preprocessing.test.js（node --test）：資料探勘小教室「資料前處理」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.preprocessing;
const box = page.sandbox;
const { PEOPLE, MODES, gap, range } = page.math;

test('資料前處理沙盒：四種比法各自的差距；換單位會換答案，調成 0 到 1 之後是阿明比較近', () => {
  assert.deepStrictEqual(Object.keys(MODES), ['yuan', 'wan', 'shiwan', 'scaled']);
  assert.deepStrictEqual([gap('yuan', 'ming'), gap('yuan', 'chen')], [{ age: 1, income: 300000, total: 300001 }, { age: 30, income: 10000, total: 10030 }]);
  assert.deepStrictEqual([gap('wan', 'ming').total, gap('wan', 'chen').total], [31, 31]);
  assert.deepStrictEqual([gap('shiwan', 'ming'), gap('shiwan', 'chen')], [{ age: 1, income: 3, total: 4 }, { age: 30, income: 0.1, total: 30.1 }]);
  assert.deepStrictEqual([gap('scaled', 'ming'), gap('scaled', 'chen')], [{ age: 0.025, income: 0.3, total: 0.325 }, { age: 0.75, income: 0.01, total: 0.76 }]);
  assert.deepStrictEqual([range('age'), range('income')], [{ min: 20, max: 60 }, { min: 30, max: 130 }]);
  assert.deepStrictEqual(box.init(), { mode: 'yuan' });
  assert.deepStrictEqual(box.apply({ mode: 'yuan' }, 'scaled'), { mode: 'scaled' });
  assert.deepStrictEqual(box.apply({ mode: 'scaled' }, 'start'), { mode: 'yuan' });
});

test('資料前處理分格圖：四格的圖說，結論跟算出來的大小一致', () => {
  const labels = CR.replay('data_mining', 'preprocessing', page.frames).map(f => f.label);
  assert.deepStrictEqual(labels, [
    '阿明：年齡 1 + 收入 300000 = 300001\n老陳：年齡 30 + 收入 10000 = 10030\n老陳比較近：年齡幾乎沒被算到',
    '阿明：年齡 1 + 收入 30 = 31\n老陳：年齡 30 + 收入 1 = 31\n一樣近：只換了單位，答案就變了',
    '阿明：年齡 1 + 收入 3 = 4\n老陳：年齡 30 + 收入 0.1 = 30.1\n阿明比較近：這次換年齡說了算',
    '阿明：年齡 0.025 + 收入 0.3 = 0.325\n老陳：年齡 0.75 + 收入 0.01 = 0.76\n阿明比較近：兩欄一樣重，不看單位',
  ]);
  for (const [k, mode] of Object.keys(MODES).entries()) {
    const [ming, chen] = [gap(mode, 'ming').total, gap(mode, 'chen').total]; const verdict = labels[k].split('\n')[2];
    assert.ok(verdict.startsWith(ming === chen ? '一樣近' : ming < chen ? '阿明比較近' : '老陳比較近'), `${mode}：${verdict}`);
  }
});

test('資料前處理的開場、例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([PEOPLE.you, PEOPLE.ming, PEOPLE.chen].map(p => [p.age, p.income]), [[28, 60], [29, 90], [58, 61]]);
  assert.ok(page.summary.includes('0.325') && page.summary.includes('0.76'));
  const scale = (v, lo, hi) => (v - lo) / (hi - lo);
  assert.deepStrictEqual([28, 29, 58].map(v => scale(v, 20, 60)), [0.2, 0.225, 0.95]);                    // 例題 2
  assert.deepStrictEqual([60, 90, 61].map(v => Math.round(scale(v, 30, 130) * 100) / 100), [0.3, 0.6, 0.31]);
  assert.deepStrictEqual([1 + 300, 30 + 10], [301, 40]);                                                    // 試試看 1：用千元記
  assert.strictEqual(scale(30, 10, 50), 0.5);                                                               // 試試看 2
  const hot = { month: [1, 0, 0], year: [0, 1, 0], once: [0, 0, 1] }; const far = (a, b) => a.reduce((sum, v, k) => sum + Math.abs(v - b[k]), 0);
  assert.deepStrictEqual([far(hot.month, hot.year), far(hot.month, hot.once), far(hot.year, hot.once)], [2, 2, 2]);   // 例題 3
  assert.strictEqual(page.code.output, `raw: ming ${gap('yuan', 'ming').total}, chen ${gap('yuan', 'chen').total}\nscaled: ming ${gap('scaled', 'ming').total.toFixed(3)}, chen ${gap('scaled', 'chen').total.toFixed(3)}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
