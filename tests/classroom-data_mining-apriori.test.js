// tests/classroom-data_mining-apriori.test.js（node --test）：資料探勘小教室「找出常一起出現的組合」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.apriori;
const box = page.sandbox;
const { RECEIPTS, ITEMS, ALL, count, combos, layer, counted, countedSoFar } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const kept = (min, level) => layer(min, level).filter(c => c.state === 'keep').map(c => c.items.join('+'));

test('Apriori：發票跟關聯規則那一頁是同一份；組合數 5、10、10、5、1', () => {
  assert.deepStrictEqual(RECEIPTS, CR.PAGES.data_mining.association.math.RECEIPTS);
  assert.deepStrictEqual([1, 2, 3, 4, 5].map(size => combos(size).length), [5, 10, 10, 5, 1]);
  assert.strictEqual(ALL, 31);
  assert.deepStrictEqual(ITEMS.map(item => count([item])), [5, 5, 9, 5, 3]);
});

test('Apriori 沙盒：門檻 4 張時每一層留下的組合、數了幾種；跳過的組合真的都不夠多', () => {
  assert.deepStrictEqual(kept(4, 1), ['飯糰', '茶', '袋子', '咖啡']);
  assert.deepStrictEqual(kept(4, 2), ['飯糰+茶', '飯糰+袋子', '茶+袋子', '袋子+咖啡']);
  assert.deepStrictEqual(kept(4, 3), ['飯糰+茶+袋子']);
  assert.deepStrictEqual([1, 2, 3, 4].map(level => counted(layer(4, level))), [5, 6, 1, 0]);
  assert.deepStrictEqual([3, 4, 5].map(min => countedSoFar(min, 5)), [16, 12, 11]);
  for (const min of [3, 4, 5]) for (let level = 1; level <= 5; level += 1) for (const cell of layer(min, level)) {
    if (cell.state === 'skip') assert.ok(count(cell.items) < min, `門檻 ${min}：${cell.items} 被跳過，但它其實有 ${count(cell.items)} 張`);
    else assert.strictEqual(cell.times, count(cell.items));
  }
});

test('Apriori 沙盒：往上到沒有候選就停；換門檻從第 1 層重新開始', () => {
  assert.deepStrictEqual(run(['up', 'up', 'up']), { min: 4, level: 4 });
  assert.deepStrictEqual(run(['up', 'up', 'up', 'up']), { min: 4, level: 4, error: 'done' });
  assert.deepStrictEqual(run(['up', 'up', ['min', 3]]), { min: 3, level: 1 });
  assert.deepStrictEqual(run(['up', ['min', 5], 'start']), box.init());
  assert.ok(box.errors.done);
});

test('Apriori 分格圖：四格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'apriori', page.frames).map(f => f.label), [
    '第 1 層：一樣東西共 5 種，全部都數\n夠多的（至少 4 張）有 4 種\n不夠的那一樣，含它的組合也不會夠',
    '第 2 層：兩樣一組共 10 種，只數 6 種\n夠多的（至少 4 張）有 4 種\n省下 4 種：裡面有上一層就不夠的',
    '第 3 層：三樣一組共 10 種，只數 1 種\n夠多的（至少 4 張）有 1 種\n省下 9 種：裡面有上一層就不夠的',
    '第 4 層：四樣一組共 5 種，只數 0 種\n沒有候選了，到這裡結束\n一共數了 12 種，全部有 31 種',
  ]);
});

test('Apriori 的開場、例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([1000 * 999 / 2, 1000 * 999 * 998 / 6], [499500, 166167000]);                    // 開場、例題 1
  assert.ok(2 ** 20 - 1 > 1e6); assert.strictEqual(String(2n ** 100n - 1n).length, 31);                     // 核心觀念：20 樣超過一百萬、100 樣是 31 位數
  assert.deepStrictEqual([['飯糰', '茶'], ['飯糰', '袋子'], ['飯糰', '咖啡'], ['茶', '袋子'], ['茶', '咖啡'], ['袋子', '咖啡'], ['袋子', '麵包']].map(count), [4, 5, 1, 5, 0, 4, 2]);   // 例題 2、常見誤解
  assert.strictEqual(count(['飯糰', '茶', '袋子']), 4);
  assert.strictEqual(counted(layer(5, 2)), 6);                                                             // 試試看 1
  const left = ['AB', 'AC', 'BC', 'BD']; const ok = (trio) => [...trio].every(x => left.includes(trio.replace(x, '')));
  assert.deepStrictEqual(['ABC', 'ABD', 'ACD', 'BCD'].map(ok), [true, false, false, false]);               // 例題 3、試試看 3
  assert.strictEqual(page.code.output, `${[1, 2, 3].map(level => `level ${level}: counted ${counted(layer(4, level))}, frequent ${kept(4, level).length}`).join('\n')}\ntotal counted: ${countedSoFar(4, 5)} of ${ALL}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
