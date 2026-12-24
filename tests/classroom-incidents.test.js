// tests/classroom-incidents.test.js（node --test）：資訊安全小教室「那些讓大家學會防備的事件」頁的時間順序、每件事留下的習慣與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.incidents;

test('事件頁：六件事照時間排，每一件都有來源，也都寫了留下的習慣', () => {
  const years = page.story.map(s => Number(s.when.match(/\d{4}/)[0]));
  assert.deepStrictEqual(years, [...years].sort((a, b) => a - b));
  assert.strictEqual(page.story.length, 6);
  for (const s of page.story) assert.ok(s.cite.length && s.text.includes('留下的習慣'), s.title);
});

test('事件頁：先猜的答案是倫敦分行的主機，試試看有一題是它的延伸', () => {
  assert.match(page.guess.options[page.guess.answer], /倫敦分行/);
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
