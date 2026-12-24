// tests/classroom-passwords.test.js（node --test）：資訊安全小教室「密碼怎麼設」頁的沙盒規則、分格圖、頁上寫的數字與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.passwords;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('密碼沙盒：8 個字全混用，輸給 12 個和 15 個隨機小寫字母', () => {
  assert.ok(94 ** 8 > 26 ** 8);
  assert.ok(26 ** 12 > 94 ** 8);
  assert.match(label(['mixed']), /8 個字.*\n要試的組合：大約 6 後面接 15 個 0/);
  assert.match(label(['lower', 'longer', 'longer']), /15 個字.*\n要試的組合：大約 2 後面接 21 個 0/);
});

test('密碼沙盒：換種類時長度的段數不變，六個隨機的詞比 15 個小寫字母多', () => {
  assert.match(label(['longer', 'longer', 'phrase']), /6 個詞/);
  assert.ok(7776 ** 6 > 26 ** 15);
});

test('密碼沙盒：照習慣改的那一組不報組合數，也不能靠加長變安全', () => {
  assert.doesNotMatch(label(['habit']), /要試的組合/);
  assert.strictEqual(run(['habit', 'longer']).error, 'habit');
  assert.strictEqual(run(['habit', 'lower', 'longer']).error, null);
});

test('密碼沙盒：加到最長、縮到最短時停住，狀態不變', () => {
  const longest = run(['longer', 'longer', 'longer']);
  assert.strictEqual(box.apply(longest, 'longer').error, 'longest');
  assert.strictEqual(box.apply(longest, 'longer').size, longest.size);
  assert.strictEqual(run(['shorter', 'shorter']).error, 'shortest');
  for (const error of ['longest', 'shortest', 'habit']) assert.ok(box.errors[error]);
});

test('密碼分格圖：六格依序是全混用、照習慣改、小寫 8、12、15 個字、六個詞', () => {
  const heads = CR.replay('security', 'passwords', page.frames).map(f => f.label.split('\n')[0]);
  assert.deepStrictEqual(heads, [
    '8 個字，隨機的大小寫、數字、符號', '大寫、數字、符號都有，卻是大家都會做的改法',
    '8 個字，隨機的小寫字母', '12 個字，隨機的小寫字母', '15 個字，隨機的小寫字母', '6 個詞，隨機抽的詞',
  ]);
});

test('頁上寫的數字：8 碼和 15 碼小寫的組合數、甲乙差二十幾萬倍', () => {
  assert.strictEqual((26 ** 8).toExponential(0), '2e+11');
  assert.strictEqual((26 ** 15).toExponential(0), '2e+21');
  assert.strictEqual((94 ** 8).toExponential(0), '6e+15');
  const times = 26 ** 15 / 94 ** 8;
  assert.ok(times > 200000 && times < 300000);
  assert.strictEqual(6 ** 5, 7776);
});

test('先猜猜看：答案是六個隨機的詞，試試看有一題是它的延伸；引用的來源都在清單裡', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '換成六個隨機抽出來、彼此沒有關係的詞');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
  const ids = page.sources.map(s => s.id);
  const cited = [...page.concept, ...page.traps, ...page.extra].flatMap(part => part.cite ?? []);
  assert.deepStrictEqual([...new Set(cited)].sort(), [...ids].sort());
});

test('密碼短語：圖上和正文用同一組英文詞，任何密碼欄都打得進去；注音的例子真的是「我的密碼」', () => {
  const words = 'umbrella tunnel mango tire chorus ice';
  assert.ok(page.concept.some(p => typeof p === 'string' && p.includes(words)));
  const ZHUYIN = { j: 'ㄨ', i: 'ㄛ', 3: 'ˇ', 2: 'ㄉ', k: 'ㄜ', 7: '˙', a: 'ㄇ', u: 'ㄧ', 4: 'ˋ', 8: 'ㄚ' };
  assert.strictEqual([...'ji32k7au4a83'].map(c => ZHUYIN[c]).join(''), 'ㄨㄛˇㄉㄜ˙ㄇㄧˋㄇㄚˇ');
  assert.ok(page.traps.some(t => t.right.includes('ji32k7au4a83')));
});
