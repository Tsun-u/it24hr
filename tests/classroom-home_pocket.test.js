// tests/classroom-home_pocket.test.js（node --test）：計算機概論小教室「走進家裡和口袋」頁，故事的順序、延伸題與資料來源
const test = require('node:test'); const assert = require('node:assert');
const page = require('../classroom.js').PAGES.intro.home_pocket;
const years = (when) => when.match(/\d{4}/g).map(Number);

test('走進家裡和口袋：故事頁有五到七段，每一段的結尾都不早於前一段', () => {
  assert.strictEqual(page.layout, 'story');
  assert.ok(page.story.length >= 5 && page.story.length <= 7);
  const ends = page.story.map(part => Math.max(...years(part.when)));
  assert.deepStrictEqual(ends, [...ends].sort((a, b) => a - b));
});

test('走進家裡和口袋：先猜的那一題有延伸，而且不是同一題再問一次', () => {
  const next = page.tryit.find(q => q.extends === 'guess');
  assert.notStrictEqual(next.prompt, page.guess.prompt);
  assert.notStrictEqual(next.options[next.answer], page.guess.options[page.guess.answer]);
});

test('走進家裡和口袋：外部連結只放在資料來源，網址不重複', () => {
  const { sources, ...rest } = page;
  assert.ok(!/https?:/.test(JSON.stringify(rest)));
  assert.strictEqual(new Set(sources.map(s => s.url)).size, sources.length);
});
