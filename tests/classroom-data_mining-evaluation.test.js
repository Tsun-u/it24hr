// tests/classroom-data_mining-evaluation.test.js（node --test）：資料探勘小教室「找到的規律是真的嗎」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.evaluation;
const box = page.sandbox;
const { TRAIN, TEST, MODELS, grade } = page.math;
const two = (v) => (Math.round(v * 100) / 100).toFixed(2);

test('評估：練習的十封每一種字數剛好一封（才背得起來）；兩批信各有幾封垃圾信', () => {
  assert.deepStrictEqual(TRAIN.map(m => m.words), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.deepStrictEqual([TRAIN.filter(m => m.spam).length, TEST.filter(m => m.spam).length, TEST.length], [6, 5, 10]);
  for (const mail of TEST) assert.ok(TRAIN.some(t => t.words === mail.words));
});

test('評估沙盒：四種做法在練習過的和沒看過的信上各答對幾封；背起來的練習滿分、考試最差', () => {
  const of = (model) => [grade(model, TRAIN).right, grade(model, TEST).right];
  assert.deepStrictEqual(Object.keys(MODELS).map(of), [[6, 5], [8, 9], [7, 6], [10, 6]]);
  const cells = (model) => { const g = grade(model, TEST); return [g.hit, g.alarm, g.miss, g.pass]; };
  assert.deepStrictEqual(cells('always'), [5, 5, 0, 0]);
  assert.deepStrictEqual(cells('four'), [5, 1, 0, 4]);
  assert.deepStrictEqual(cells('seven'), [2, 1, 3, 4]);
  assert.deepStrictEqual(cells('memorize'), [4, 3, 1, 2]);
  assert.deepStrictEqual(box.init(), { model: 'memorize' });
  assert.deepStrictEqual(box.apply({ model: 'memorize' }, 'four'), { model: 'four' });
  assert.deepStrictEqual(box.apply({ model: 'four' }, 'start'), box.init());
});

test('評估分格圖：四格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'evaluation', page.frames).map(f => f.label), [
    '練習過的答對 6/10，沒看過的答對 5/10\n沒看過的：精確率 5/10，召回率 5/5\n全部都擋，垃圾信一封不漏，正常信也全擋了',
    '練習過的答對 7/10，沒看過的答對 6/10\n沒看過的：精確率 2/3，召回率 2/5\n擋得很少：不太誤擋，但漏掉一大半垃圾信',
    '練習過的答對 8/10，沒看過的答對 9/10\n沒看過的：精確率 5/6，召回率 5/5\n練習沒滿分，換一批信卻最準：學到的是規律',
    '練習過的答對 10/10，沒看過的答對 6/10\n沒看過的：精確率 4/7，召回率 4/5\n練習滿分，換一批只剩六成：背的是答案',
  ]);
});

test('評估的例題、試試看和範例程式的數字對得起來', () => {
  const four = grade('four', TEST); const memo = grade('memorize', TEST); const always = grade('always', TEST);
  assert.deepStrictEqual([four.right / 10, two(four.precision), four.recall], [0.9, '0.83', 1]);            // 例題 1
  assert.deepStrictEqual([memo.right / 10, two(memo.precision), memo.recall], [0.6, '0.57', 0.8]);          // 例題 2
  assert.deepStrictEqual([always.right / 10, always.precision, always.recall], [0.5, 0.5, 1]);              // 例題 3
  assert.deepStrictEqual([15 / 30, 15 / 20, (15 + 70) / 100], [0.5, 0.75, 0.85]);                           // 試試看 2
  const line = (name, model) => { const g = grade(model, TEST); return `${name}: train ${grade(model, TRAIN).right}/10, test ${g.right}/10, precision ${two(g.precision)}, recall ${two(g.recall)}`; };
  assert.strictEqual(page.code.output, [line('always spam', 'always'), line('threshold', 'four'), line('memorize', 'memorize')].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
