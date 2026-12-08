// tests/classroom-randomized.test.js（node --test）：演算法進階篇「隨機化與期望時間」的沙盒、分格圖和講義裡的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.algorithms.randomized;
const box = page.sandbox;
const press = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('隨機化沙盒：排好的 1～8 每次挑第一個，切 7 層、比 7 + 6 + … + 1 = 28 次，按幾次都一樣', () => {
  const s = press(['first']);
  assert.deepStrictEqual([s.rows.length, s.comps], [7, 28]);
  assert.deepStrictEqual(s.rows.map(row => row[0].pivot), [1, 2, 3, 4, 5, 6, 7]);
  assert.strictEqual(press(['first', 'first']).comps, 28);
  assert.strictEqual((8 * 7) / 2, 28);
});

test('隨機化沙盒：丟骰子挑的每一次都把 8 個排完，比 13 到 28 次，很多次的平均靠近期望值 16.92', () => {
  let s = box.init(), least = Infinity, most = 0;
  for (let i = 0; i < 20000; i++) {
    s = box.apply(s, 'dice');
    // 每一層的基準都在自己那一段裡，所有基準加上只剩 1 個的，剛好是 8 個
    const pivots = s.rows.flat().map(seg => { assert.ok(seg.pivot >= seg.lo && seg.pivot <= seg.hi); return seg.pivot; });
    assert.strictEqual(new Set(pivots).size, pivots.length);
    least = Math.min(least, s.comps); most = Math.max(most, s.comps);
  }
  assert.deepStrictEqual([least, most], [13, 28]);
  assert.ok(Math.abs(s.total / s.rolls - box.expected(8)) < 0.1);
});

test('隨機化沙盒：骰子從固定的種子算，重來以後順序一樣；挑第一個不會用掉骰子', () => {
  const runs = (ops) => { let s = box.init(); return ops.map(op => (s = box.apply(s, op)).comps); };
  assert.deepStrictEqual(runs(['dice', 'dice', 'dice']), runs(['dice', 'dice', 'dice']));
  assert.deepStrictEqual(runs(['first', 'dice', 'first', 'dice']).filter((_, i) => i % 2), runs(['dice', 'dice']));
});

test('期望值：3 個是 8/3、8 個是 16.92；一對一對加、照基準平均，兩種算法一樣', () => {
  assert.ok(Math.abs(box.expected(3) - 8 / 3) < 1e-9);
  assert.strictEqual(box.expected(8).toFixed(2), '16.92');
  let pairs = 0;
  for (let i = 1; i <= 8; i++) for (let j = i + 1; j <= 8; j++) pairs += 2 / (j - i + 1);
  assert.ok(Math.abs(pairs - box.expected(8)) < 1e-9);
  const cost = [0, 0];
  for (let n = 2; n <= 8; n++) {
    let total = 0; for (let k = 1; k <= n; k++) total += cost[k - 1] + cost[n - k];
    cost.push(n - 1 + total / n);
  }
  assert.ok(Math.abs(cost[8] - box.expected(8)) < 1e-9);
  // 一顆骰子的期望值
  assert.strictEqual((1 + 2 + 3 + 4 + 5 + 6) / 6, 3.5);
});

test('常見誤解：8 個數每次都挑到那一段最小或最大的機率大約千分之三', () => {
  // 剩 m 個的時候有 2 個會切得最歪：2/8 × 2/7 × … × 2/2
  let chance = 1; for (let m = 8; m >= 2; m--) chance *= 2 / m;
  assert.strictEqual(chance.toFixed(4), '0.0032');
});

test('隨機化分格圖：挑第一個 28 次 → 丟三次骰子 → 再挑第一個還是 28 次', () => {
  const frames = CR.replay('algorithms', 'randomized', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '每次挑第一個：基準依序是 1、2、3、4、5、6、7，比了 28 次',
    '丟骰子挑（第 1 次）：第一個基準抽到 7，比了 15 次；丟了 1 次，平均 15.0 次',
    '丟骰子挑（第 2 次）：第一個基準抽到 8，比了 19 次；丟了 2 次，平均 17.0 次',
    '丟骰子挑（第 3 次）：第一個基準抽到 4，比了 16 次；丟了 3 次，平均 16.7 次',
    '每次挑第一個：基準依序是 1、2、3、4、5、6、7，比了 28 次',
  ]);
});
