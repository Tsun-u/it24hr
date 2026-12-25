// tests/classroom-data_mining-association.test.js（node --test）：資料探勘小教室「關聯規則」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.association;
const box = page.sandbox;
const { RECEIPTS, RULES, count, measure } = page.math;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} 應該是 ${b}`);
const two = (v) => (Math.round(v * 100) / 100).toFixed(2);

test('關聯規則沙盒：十張發票每樣東西各幾張；五條規則的支持度、信賴度、提升度', () => {
  assert.strictEqual(RECEIPTS.length, 10); assert.ok(RECEIPTS.every(r => r.length >= 2 && r.length <= 3));
  assert.deepStrictEqual(['飯糰', '茶', '袋子', '咖啡', '麵包'].map(item => count(item)), [5, 5, 9, 5, 3]);
  const of = (key) => { const m = measure(...RULES[key]); return [m.both, two(m.support), two(m.confidence), two(m.lift)]; };
  assert.deepStrictEqual(of('onigiri_bag'), [5, '0.50', '1.00', '1.11']);
  assert.deepStrictEqual(of('onigiri_tea'), [4, '0.40', '0.80', '1.60']);
  assert.deepStrictEqual(of('bread_coffee'), [3, '0.30', '1.00', '2.00']);
  assert.deepStrictEqual(of('coffee_bread'), [3, '0.30', '0.60', '2.00']);
  assert.deepStrictEqual(of('onigiri_coffee'), [1, '0.10', '0.20', '0.40']);
  near(measure('麵包', '咖啡').lift, measure('咖啡', '麵包').lift);   // 提升度不分方向
  assert.deepStrictEqual(box.apply({ rule: 'onigiri_tea' }, 'start'), box.init());
});

test('關聯規則分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'association', page.frames).map(f => f.label), [
    '支持度 5/10 = 0.5，信賴度 5/5 = 1\n有袋子的本來佔 0.9，提升度 1.11\n跟平常差不多：袋子本來就很常見',
    '支持度 4/10 = 0.4，信賴度 4/5 = 0.8\n有茶的本來佔 0.5，提升度 1.6\n高出很多：這一條值得告訴老闆',
    '支持度 3/10 = 0.3，信賴度 3/3 = 1\n有咖啡的本來佔 0.5，提升度 2\n高出很多，但一起出現才 3 張',
    '支持度 3/10 = 0.3，信賴度 3/5 = 0.6\n有麵包的本來佔 0.3，提升度 2\n高出很多，但一起出現才 3 張',
    '支持度 1/10 = 0.1，信賴度 1/5 = 0.2\n有咖啡的本來佔 0.5，提升度 0.4\n比平常還低：買了飯糰反而少買咖啡',
  ]);
});

test('關聯規則的開場、例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([count('飯糰'), count('飯糰', '袋子'), count('飯糰', '茶')], [5, 5, 4]);          // 開場、複習
  near(measure('茶', '飯糰').confidence, 0.8);                                                              // 試試看 1
  near(0.9 / 0.9, 1);                                                                                       // 試試看 2
  assert.deepStrictEqual([15 / 100, 15 / 20, (15 / 20) / (50 / 100)], [0.15, 0.75, 1.5]);                  // 試試看 3
  const line = (name, from, to) => { const m = measure(from, to); return `${name}: support ${two(m.support)}, confidence ${two(m.confidence)}, lift ${two(m.lift)}`; };
  assert.strictEqual(page.code.output, [line('onigiri->bag', '飯糰', '袋子'), line('onigiri->tea', '飯糰', '茶'), line('bread->coffee', '麵包', '咖啡'), line('coffee->bread', '咖啡', '麵包')].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
