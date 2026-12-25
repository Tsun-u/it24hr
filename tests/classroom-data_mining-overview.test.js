// tests/classroom-data_mining-overview.test.js（node --test）：資料探勘小教室「資料探勘在做什麼」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.overview;
const box = page.sandbox;
const { RECEIPTS, PAIRS, count } = page.math;
const where = (...items) => RECEIPTS.map((r, k) => (items.every(i => r.includes(i)) ? k + 1 : 0)).filter(Boolean);

test('資料探勘概觀沙盒：十張發票，每一組一起出現的張數；每張最多三樣（畫得進一格）', () => {
  assert.strictEqual(RECEIPTS.length, 10); assert.ok(RECEIPTS.every(r => r.length >= 2 && r.length <= 3));
  assert.deepStrictEqual(Object.keys(PAIRS).map(p => count(p).both), [4, 3, 3, 2, 2]);
  assert.deepStrictEqual(count('diaper_beer'), { a: '尿布', b: '啤酒', withA: 4, withB: 4, both: 3 });
  assert.deepStrictEqual(box.init(), { pair: 'diaper_beer' });
  assert.deepStrictEqual(box.apply({ pair: 'diaper_beer' }, 'milk_bread'), { pair: 'milk_bread' });
  assert.deepStrictEqual(box.apply({ pair: 'milk_bread' }, 'start'), { pair: 'diaper_beer' });
});

test('資料探勘概觀分格圖：五格的圖說', () => {
  // 每一格：買了第一樣的人裡有多少也買第二樣、第二樣本來有多常見、比出來的結論
  assert.deepStrictEqual(CR.replay('data_mining', 'overview', page.frames).map(f => f.label.split('\n').join('｜')), [
    '有尿布的 4 張裡，3 張也有啤酒（75%）｜全部 10 張裡，有啤酒的是 4 張（40%）｜高出很多：值得再查為什麼',
    '有牛奶的 6 張裡，4 張也有麵包（67%）｜全部 10 張裡，有麵包的是 5 張（50%）｜只高一點：可能只是碰巧',
    '有麵包的 5 張裡，3 張也有雞蛋（60%）｜全部 10 張裡，有雞蛋的是 3 張（30%）｜高出很多：值得再查為什麼',
    '有啤酒的 4 張裡，2 張也有洋芋片（50%）｜全部 10 張裡，有洋芋片的是 2 張（20%）｜高出很多：值得再查為什麼',
    '有牛奶的 6 張裡，2 張也有尿布（33%）｜全部 10 張裡，有尿布的是 4 張（40%）｜沒有比較高：不算常一起買',
  ]);
});

test('資料探勘概觀的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([where('尿布'), where('尿布', '啤酒')], [[3, 5, 7, 10], [3, 5, 7]]);                 // 例題 2
  assert.deepStrictEqual([where('牛奶'), where('牛奶', '尿布')], [[1, 2, 4, 7, 8, 10], [7, 10]]);             // 例題 3
  assert.deepStrictEqual([where('牛奶', '麵包'), where('麵包').length], [[1, 2, 4, 8], 5]);                    // 試試看 1
  assert.strictEqual(1000 * 999 / 2, 499500);                                                                  // 核心觀念：一千種商品兩兩一組將近五十萬種
  assert.strictEqual(page.code.output, `milk+bread: ${count('milk_bread').both}\ndiaper+beer: ${count('diaper_beer').both}\nmilk+diaper: ${count('milk_diaper').both}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
