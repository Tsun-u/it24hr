// tests/classroom-digital-before_share.test.js（node --test）：數位素養小教室「按下轉傳之前」頁：雞蛋的時間順序，以及公告圖的日期跟練習的答案對得上
const test = require('node:test'); const assert = require('node:assert');
const page = require('../classroom.js').PAGES.digital.before_share;
const wordsIn = (name) => { const words = []; const skip = () => {}; page.scenes[name]({ box: skip, circle: skip, line: skip, text: (x, y, s) => words.push(s), cells: (cells) => cells.forEach(([title, body]) => words.push(title, body)) }); return words; };

test('雞蛋的四格照時間排，最後一格是今天', () => {
  const dates = wordsIn('eggs').filter((_, i) => i % 2 === 0);
  assert.deepStrictEqual(dates, ['2023 年 2 月', '2023 年 8 月', '2024 年 6 月', '今天']);
  page.zoom.views.forEach(({ say }, i) => assert.ok(say.startsWith(dates[i])));
});

test('公告的日期過了就先查一下，還沒到就可以轉', () => {
  const day = (s) => { const [, month, date] = /(\d+) 月 (\d+) 日/.exec(s); return Number(month) * 100 + Number(date); };
  for (const { scene, best } of page.practice.items.filter(item => item.scene)) {
    const [, today, posted] = wordsIn(scene);
    assert.strictEqual(best, day(posted) < day(today) ? 1 : 0, scene);
  }
});
