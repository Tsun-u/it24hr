// tests/classroom-open_url.test.js（node --test）：計算機概論小教室「按下網址之後」頁的排除沙盒、分格圖與先猜題
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.open_url;
const box = page.sandbox;
const run = (ops, s = box.init()) => ops.reduce((state, op) => box.apply(state, op), s);
const faultAt = (n) => run(Array(n).fill('next'));

test('網址沙盒：還沒檢查時四站都有嫌疑；三種檢查都做完，剩下的那一站就是壞的那一站', () => {
  assert.strictEqual(page.suspects(box.init()).length, 4);
  for (let n = 0; n < 4; n++) {
    const s = run(['mobile', 'other', 'device'], faultAt(n)), left = page.suspects(s);
    assert.strictEqual(left.length, 1);
    assert.ok(box.label('reveal', box.apply(s, 'reveal')).includes(`「${left[0]}」`));
  }
});

test('網址沙盒：開場那一題改用行動網路就打得開，嫌疑只剩手機和家裡網路', () => {
  const s = run(['mobile']);
  assert.deepStrictEqual([...page.suspects(s)].sort(), ['家裡網路', '手機'].sort());
  assert.match(box.label('mobile', s), /打得開/);
});

test('網址沙盒：別的網站打得開、行動網路打不開，嫌疑是網址和網站（試試看第 1 題）', () => {
  const s = run(['mobile', 'other'], faultAt(1));
  assert.deepStrictEqual([...page.suspects(s)].sort(), ['網站', '網址'].sort());
});

test('網址沙盒：同一種檢查按兩次不會重複記；換一題回到四站都有嫌疑，四題輪完回到第一題', () => {
  assert.deepStrictEqual(run(['other', 'other']).checked, ['other']);
  const next = run(['mobile', 'reveal', 'next']);
  assert.strictEqual(next.shown, false); assert.strictEqual(page.suspects(next).length, 4);
  assert.strictEqual(faultAt(4).fault, 0);
});

test('網址分格圖：六格的圖說，先解開場那一題，再解網站壞掉的那一題', () => {
  assert.deepStrictEqual(CR.replay('intro', 'open_url', page.frames).map(f => f.label), [
    '改用行動網路，開同一頁：打得開\n還有嫌疑：家裡網路、手機',
    '同一個 Wi-Fi，換一台開：打不開\n只剩「家裡網路」有嫌疑',
    '壞的是「家裡網路」\n家裡的網路斷了，重新啟動路由器',
    '換了一個故障\n四站又都有嫌疑了',
    '同一支手機，開別的網站：打得開\n還有嫌疑：網站、網址',
    '同一個 Wi-Fi，換一台開：打不開\n只剩「網站」有嫌疑',
  ]);
});

test('網址先猜題：答案是改用行動網路再開一次', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '關掉手機的 Wi-Fi，改用行動網路再開一次');
});
