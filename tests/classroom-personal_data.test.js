// tests/classroom-personal_data.test.js（node --test）：資訊安全小教室「你的資料怎麼流出去的」頁的沙盒規則、分格圖、最重要的那一句與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.personal_data;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('照片沙盒：原本的照片四件事都看得出來', () => {
  assert.deepStrictEqual(page.known(box.init()), ['住在哪裡', '念哪間學校', '家裡這幾天沒人', '條碼裡的資料']);
});

test('照片沙盒：門牌和照片附的位置要兩個都處理，「住在哪裡」才看不出來；先後順序不影響結果', () => {
  for (const [first, second] of [['plate', 'location'], ['location', 'plate']]) {
    assert.ok(page.known(run([first])).includes('住在哪裡'));
    assert.match(label([first]), /可是/);
    assert.ok(!page.known(run([first, second])).includes('住在哪裡'));
    assert.match(label([first, second]), /「住在哪裡」看不出來了/);
  }
});

test('照片沙盒：學校、機票、貼文時間各管一件事', () => {
  for (const [op, fact] of [['school', '念哪間學校'], ['ticket', '條碼裡的資料'], ['timing', '家裡這幾天沒人']]) {
    const left = page.known(run([op]));
    assert.strictEqual(left.length, 3); assert.ok(!left.includes(fact));
  }
});

test('照片沙盒：同一項按兩次會說處理過了，狀態不變', () => {
  const s = run(['plate', 'plate']);
  assert.strictEqual(s.error, 'done'); assert.ok(box.errors.done);
  assert.deepStrictEqual(s.hidden, ['plate']);
  assert.strictEqual(run(['plate', 'plate', 'school']).error, null);
});

test('照片分格圖：五格依序處理五個地方，最後四件事都看不出來', () => {
  assert.deepStrictEqual([...page.frames].sort(), [...page.CLUES].sort());
  const lines = CR.replay('security', 'personal_data', page.frames).map(f => f.label.split('\n')[1]);
  assert.deepStrictEqual(lines, [
    '還有 4 件事看得出來', '還有 3 件事看得出來', '還有 2 件事看得出來', '還有 1 件事看得出來', '四件事都看不出來了，好心情還在',
  ]);
});

test('這一頁最重要的一句在核心觀念、總結都講到，而且附了來源', () => {
  const key = page.concept.find(p => p.text.includes('對方說得出你的資料，不代表他是真的客服'));
  assert.deepStrictEqual(key.cite, ['acsleak']);
  assert.match(page.summary, /只證明他有你的資料，不證明他是誰/);
});

test('先猜猜看：答案是身分還不知道，試試看有一題是它的延伸，答案位置都不同', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '他手上有你的訂單資料，但他是誰還不知道');
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
  assert.strictEqual(new Set(page.tryit.map(q => q.answer)).size, page.tryit.length);
});
