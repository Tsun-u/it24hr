// tests/classroom-master_theorem.test.js（node --test）：演算法進階篇「遞迴式與主定理」的沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.algorithms.master_theorem;
const box = page.sandbox;
const works = (a, d) => box.levels(a, d).map(r => r.work);
const total = (a, d) => works(a, d).reduce((t, w) => t + w, 0);

test('主定理沙盒：n = 16、每次切一半，第 i 層有 a 的 i 次方個小問題、大小 16 / 2^i', () => {
  assert.deepStrictEqual(box.levels(3, 1).map(r => [r.count, r.size]), [[1, 16], [3, 8], [9, 4], [27, 2], [81, 1]]);
  assert.deepStrictEqual(works(1, 0), [1, 1, 1, 1, 1]);
  assert.deepStrictEqual(works(2, 0), [1, 2, 4, 8, 16]);
  assert.deepStrictEqual(works(2, 1), [16, 16, 16, 16, 16]);
  assert.deepStrictEqual(works(3, 1), [16, 24, 36, 54, 81]);
  assert.deepStrictEqual(works(1, 2), [256, 64, 16, 4, 1]);
  assert.deepStrictEqual(works(4, 2), [256, 256, 256, 256, 256]);
});

test('主定理沙盒：十二種組合的總和、哪一層最重、答案', () => {
  const table = [
    [1, 0, 5, 'same', 'log n'], [2, 0, 31, 'bottom', 'n'], [3, 0, 121, 'bottom', 'n^1.58'], [4, 0, 341, 'bottom', 'n²'],
    [1, 1, 31, 'top', 'n'], [2, 1, 80, 'same', 'n log n'], [3, 1, 211, 'bottom', 'n^1.58'], [4, 1, 496, 'bottom', 'n²'],
    [1, 2, 341, 'top', 'n²'], [2, 2, 496, 'top', 'n²'], [3, 2, 781, 'top', 'n²'], [4, 2, 1280, 'same', 'n² log n'],
  ];
  for (const [a, d, sum, heavy, theta] of table) {
    assert.strictEqual(total(a, d), sum, `a = ${a}、d = ${d} 的總和`);
    const v = box.verdict(a, d);
    assert.deepStrictEqual([v.heavy, v.theta.text], [heavy, theta], `a = ${a}、d = ${d}`);
    // 判定跟實際畫出來的長條對得上：最重的那層在說的那一頭
    const w = works(a, d), max = Math.max(...w);
    if (heavy === 'bottom') assert.strictEqual(w[4], max);
    if (heavy === 'top') assert.strictEqual(w[0], max);
    if (heavy === 'same') assert.ok(w.every(x => x === max));
  }
});

test('主定理沙盒：a 的鈕只改 a、f 的鈕只改 f，從猜數字（a = 1、f = 1）開始', () => {
  let s = box.init();
  assert.deepStrictEqual([s.a, s.d], [1, 0]);
  s = box.apply(s, 'a3'); assert.deepStrictEqual([s.a, s.d], [3, 0]);
  s = box.apply(s, 'fn2'); assert.deepStrictEqual([s.a, s.d], [3, 2]);
  s = box.apply(s, 'a2'); assert.deepStrictEqual([s.a, s.d], [2, 2]);
  assert.deepStrictEqual(box.ops.map(o => o.op), ['a1', 'a2', 'a3', 'a4', 'f1', 'fn', 'fn2']);
});

test('主定理分格圖：猜數字 → 淘汰賽 → 合併排序 → 最上層最重 → 做四個小的，三種情況都出現', () => {
  const frames = CR.replay('algorithms', 'master_theorem', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    'a = 1、f(n) = 1（猜數字）：每層一樣重，Θ(log n)',
    'a = 2、f(n) = 1（淘汰賽）：最底層最重，Θ(n)',
    'a = 2、f(n) = n（合併排序）：每層一樣重，Θ(n log n)',
    'a = 1、f(n) = n：最上層最重，Θ(n)',
    'a = 4、f(n) = n（乘法切四塊）：最底層最重，Θ(n²)',
  ]);
});
