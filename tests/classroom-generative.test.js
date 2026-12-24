// tests/classroom-generative.test.js（node --test）：人工智慧概論小教室「生成式人工智慧在哪裡」頁的接詞沙盒、分格圖與試試看
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.generative;
const box = page.sandbox;
const { FOLLOWS } = page.model;
const until = (op) => { let s = box.init(); while (true) { const next = box.apply(s, op); if (next.error) return s; s = next; assert.ok(s.words.length < 12, '句子接不完'); } };

test('接詞沙盒：一直接最常見的、一直接第二常見的，都寫得完一句話，而且兩句不一樣', () => {
  const [top, second] = ['top', 'second'].map(op => until(op).words.join(''));
  assert.ok(top.endsWith('。') && second.endsWith('。') && top !== second);
  assert.strictEqual(box.apply(until('top'), 'top').error, 'done');
  assert.ok(box.errors.done);
});

test('接詞沙盒：每個詞的選項照次數排，最多四種、句子畫得下', () => {
  for (const options of Object.values(FOLLOWS)) {
    assert.ok(options.length <= 4);
    options.reduce((a, b) => { assert.ok(a.count >= b.count); return b; });
    assert.ok(104 + options[0].count * 56 <= 320);
  }
});

test('生成式分格圖：五格，最後一格接到句號', () => {
  const frames = CR.replay('ai_intro', 'generative', page.frames);
  assert.ok(frames.every(f => !f.state.error));
  assert.strictEqual(frames.at(-1).state.words.at(-1), '。');
});
