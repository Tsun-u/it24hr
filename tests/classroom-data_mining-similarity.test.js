// tests/classroom-data_mining-similarity.test.js（node --test）：資料探勘小教室「相似度與距離」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.similarity;
const box = page.sandbox;
const { YOU, MEI, TIMES, hua, distance, cosine } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} 應該是 ${b}`);
const two = (v) => (Math.round(v * 100) / 100).toFixed(2);

test('相似度沙盒：換量法不動小華看的量；多看、少看到頭會說到頭了', () => {
  assert.deepStrictEqual(box.init(), { mode: 'distance', at: 2 });
  assert.deepStrictEqual(TIMES.map(hua), [[2, 1], [4, 2], [8, 4]]);
  assert.deepStrictEqual(run(['cosine']), { mode: 'cosine', at: 2 });
  assert.deepStrictEqual(run(['less', 'less']), { mode: 'distance', at: 0 });
  assert.deepStrictEqual(run(['less', 'less', 'less']), { mode: 'distance', at: 0, error: 'least' });
  assert.deepStrictEqual(run(['more']), { mode: 'distance', at: 2, error: 'most' });
  assert.deepStrictEqual(run(['cosine', 'less', 'start']), box.init());
  assert.ok(box.errors.most && box.errors.least);
});

test('相似度：小華不管看幾倍，方向的相似度都是 1；距離跟著變大', () => {
  for (const k of TIMES) near(cosine(YOU, hua(k)), 1);
  near(cosine(YOU, MEI), 0.8);
  assert.deepStrictEqual(TIMES.map(k => two(distance(YOU, hua(k)))), ['0.00', '2.24', '6.71']);
  assert.strictEqual(two(distance(YOU, MEI)), '1.41');
});

test('相似度分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'similarity', page.frames).map(f => f.label), [
    '小華 (8, 4)：離你 6.71\n小美 (1, 2)：離你 1.41\n量距離：小美比較近，小華看得多',
    '小華 (4, 2)：離你 2.24\n小美 (1, 2)：離你 1.41\n量距離：小美比較近，小華看得多',
    '小華 (2, 1)：離你 0\n小美 (1, 2)：離你 1.41\n量距離：這時候小華跟你一模一樣',
    '小華 (2, 1)：相似度 1\n小美 (1, 2)：相似度 0.8\n量方向：小華最像，看多看少都一樣',
    '小華 (4, 2)：相似度 1\n小美 (1, 2)：相似度 0.8\n量方向：小華最像，看多看少都一樣',
    '小華 (8, 4)：相似度 1\n小美 (1, 2)：相似度 0.8\n量方向：小華最像，看多看少都一樣',
  ]);
});

test('相似度的開場、例題、試試看和範例程式的數字對得起來', () => {
  assert.ok(page.summary.includes('1.41') && page.summary.includes('6.71') && page.summary.includes('0.8'));
  near(distance([2, 1], [8, 4]) ** 2, 45); near(distance([2, 1], [1, 2]) ** 2, 2);                 // 例題 1
  assert.deepStrictEqual([2 * 8 + 1 * 4, 8 * 8 + 4 * 4, 2 * 1 + 1 * 2], [20, 80, 4]);             // 例題 2
  const mine = ['牛奶', '麵包', '雞蛋']; const friend = ['麵包', '雞蛋', '啤酒', '洋芋片'];
  const both = mine.filter(x => friend.includes(x)).length; const either = new Set([...mine, ...friend]).size;
  assert.deepStrictEqual([both, either, both / either], [2, 5, 0.4]);                               // 例題 3
  assert.strictEqual(two(distance([2, 1], [16, 8])), '15.65'); near(cosine([2, 1], [16, 8]), 1);   // 試試看 1
  near(cosine([3, 0], [0, 4]), 0); near(distance([3, 0], [0, 4]), 5);                              // 試試看 2
  assert.strictEqual(page.code.output, `hua: distance ${two(distance(YOU, hua(4)))}, cosine ${two(cosine(YOU, hua(4)))}\nmei: distance ${two(distance(YOU, MEI))}, cosine ${two(cosine(YOU, MEI))}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
