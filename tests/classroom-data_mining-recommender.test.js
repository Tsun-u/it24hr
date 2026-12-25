// tests/classroom-data_mining-recommender.test.js（node --test）：資料探勘小教室「推薦系統」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.recommender;
const box = page.sandbox;
const { YOU, OTHERS, TRUTH, RANKED, ASKS, BEST, cosine, asked, predict } = page.math;
const two = (v) => (Math.round(v * 100) / 100).toFixed(2);

test('推薦系統：每個人跟你的相似度；由高到低的順序（相鄰兩位不能一樣高，不然「最像的幾位」會看順序）', () => {
  assert.deepStrictEqual(OTHERS.map(o => [o.name, two(cosine(YOU, o.seen))]), [['小華', '0.98'], ['小美', '0.57'], ['阿傑', '0.98'], ['小玲', '0.68']]);
  assert.deepStrictEqual(RANKED.map(p => p.name), ['小華', '阿傑', '小玲', '小美']);
  for (let i = 1; i < RANKED.length; i += 1) assert.ok(RANKED[i - 1].alike - RANKED[i].alike > 1e-6);
});

test('推薦系統沙盒：三種問法各問到誰、預測幾分、差幾分；最準的是問最像的 2 位', () => {
  assert.deepStrictEqual(Object.keys(ASKS).map(ask => [asked(ask).map(p => p.name).join(''), predict(ask), Math.abs(predict(ask) - TRUTH)]), [['小華阿傑小玲小美', 3, 1], ['小華', 5, 1], ['小華阿傑', 4.5, 0.5]]);
  assert.strictEqual(BEST, 'two');
  assert.deepStrictEqual(box.init(), { ask: 'all' });
  assert.deepStrictEqual(box.apply({ ask: 'all' }, 'two'), { ask: 'two' });
  assert.deepStrictEqual(box.apply({ ask: 'two' }, 'start'), box.init());
});

test('推薦系統分格圖：三格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'recommender', page.frames).map(f => f.label), [
    '四個人給新片 5、4、2、1 分，平均 3\n你後來看了，給 4 分：差 1 分\n口味相反的人把分數拉低了',
    '小華給新片 5 分，平均 5\n你後來看了，給 4 分：差 1 分\n只聽一個人，他特別愛這部',
    '小華、阿傑給新片 5、4 分，平均 4.5\n你後來看了，給 4 分：差 0.5 分\n三種問法裡最準',
  ]);
});

test('推薦系統的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([25 + 16 + 1 + 4, 25 + 20 + 1 + 2, 25 + 25 + 1 + 1, 5 + 8 + 5 + 8, 46 * 52], [46, 48, 52, 26, 2392]);   // 例題 1
  assert.deepStrictEqual([(5 + 1 + 4 + 2) / 4, (5 + 4) / 2], [3, 4.5]);                                                          // 例題 2
  assert.deepStrictEqual([two((0.25 + 4 + 0) / 3), two(Math.sqrt((0.25 + 4 + 0) / 3))], ['1.42', '1.19']);                        // 例題 3
  assert.deepStrictEqual([two((5 + 4 + 2) / 3), two(4 - (5 + 4 + 2) / 3)], ['3.67', '0.33']);                                     // 試試看 1
  const names = { 小華: 'hua', 小美: 'mei', 阿傑: 'jie', 小玲: 'ling' };
  assert.strictEqual(page.code.output, [...OTHERS.map(o => `${names[o.name]}: similarity ${two(cosine(YOU, o.seen))}`), `ask everyone: ${two(predict('all'))}`, `ask top 2: ${two(predict('two'))}`].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});

test('推薦系統：引用真實事件的地方都有來源；來源都有被引用', () => {
  const cited = new Set([...page.concept, ...page.traps, ...page.extra].flatMap(part => part.cite || []));
  assert.deepStrictEqual([...cited].sort(), page.sources.map(s => s.id).sort());
  for (const s of page.sources) assert.match(s.url, /^https:\/\//);
});
