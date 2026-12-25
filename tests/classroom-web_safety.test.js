// tests/classroom-web_safety.test.js（node --test）：資訊安全小教室「寫網站的人怎麼防」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.web_safety;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('輸入沙盒：沒有防護時標籤、單引號、別人的訂單都出事，一般的字沒事', () => {
  assert.match(label(['bold']), /結果：變成粗體字/);
  assert.match(label(['quote']), /結果：查詢壞掉了/);
  assert.match(label(['order']), /結果：看到別人的訂單/);
  assert.match(label(['hello']), /一般的字/);
});

test('輸入沙盒：打開防護後原封不動顯示、查得到、擋下別人的訂單；再按一次會關掉', () => {
  assert.match(label(['guard', 'bold']), /結果：<b>大家好<\/b>/);
  assert.match(label(['guard', 'quote']), /結果：找到 O'Brien/);
  assert.match(label(['guard', 'order']), /結果：沒有權限/);
  assert.strictEqual(run(['guard', 'guard']).guarded, false);
});

test('輸入分格圖：先看三種沒有防護的結果，再打開防護比一次', () => {
  assert.deepStrictEqual(CR.replay('security', 'web_safety', page.frames).map(f => f.state.guarded), [false, false, false, true, true, true]);
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '你的網站把他打的字當成網頁的指令來執行');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
