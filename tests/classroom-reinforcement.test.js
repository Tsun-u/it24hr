// tests/classroom-reinforcement.test.js（node --test）：人工智慧概論小教室「強化學習」頁的便當店沙盒、分格圖與文字裡的分數
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.reinforcement;
const box = page.sandbox;
const { average, favorite, total } = page.lunch;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('便當店沙盒：只去最好的永遠是甲店；試過幾次別家之後，最好的變成乙店', () => {
  assert.deepStrictEqual(run(Array(8).fill('best')).visits, [8, 0, 0]);
  const tried = run(page.frames);
  assert.deepStrictEqual([tried.visits, favorite(tried)], [[2, 3, 1], 1]);
  assert.match(box.label('best', tried), /^第 6 天去乙店，8 分\n目前平均最高的是乙店，6\.7 分$/);
  assert.strictEqual(average(box.init(), 0), 0);
});

test('強化學習：核心觀念寫的分數、範例程式的輸出，都跟沙盒的規則算出來一樣', () => {
  const scores = [0, 5, 2].map(explore => total(60, explore));
  assert.deepStrictEqual(page.code.output.match(/\d+(?=\n|$)/g).map(Number), scores);
  assert.ok(page.concept.some(t => typeof t === 'string' && scores.every(n => t.includes(`${n} 分`))));
});

test('強化學習分格圖：六格，依序去甲、甲、乙、丙、乙、乙', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'reinforcement', page.frames).map(f => f.state.shop), [0, 0, 1, 2, 1, 1]);
});
