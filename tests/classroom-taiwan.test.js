// tests/classroom-taiwan.test.js（node --test）：計算機概論故事頁「台灣和電腦」的故事、先猜與延伸題、資料來源
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.taiwan;

test('台灣和電腦：故事七段，依時間排，資料來源不重複', () => {
  assert.strictEqual(page.story.length, 7);
  const years = page.story.map(p => Number(p.when.match(/\d{4}/)?.[0] ?? 9999));   // 「今天」排在最後
  assert.deepStrictEqual(years, [...years].sort((a, b) => a - b));
  assert.strictEqual(new Set(page.sources.map(s => s.url)).size, page.sources.length);
});

test('台灣和電腦：先猜的答案和延伸題的答案', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '一所大學');
  const next = page.tryit.find(q => q.extends === 'guess');
  assert.strictEqual(next.options[next.answer], '裡面的積體電路還是別人做的');
});
