// tests/classroom-ports.test.js（node --test）：計算機概論小教室「接頭和周邊」頁的沙盒規則、分格圖與先猜題
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.ports;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('接頭沙盒：手機充電線接螢幕只有電力和資料，換成螢幕附的線才有影像', () => {
  assert.deepStrictEqual(page.connect(run(['cable'])).works, ['電力', '資料']);
  assert.deepStrictEqual(page.connect(run(['cable', 'cable'])).works, ['電力', '資料', '影像']);
});

test('接頭沙盒：線對了，插到不傳影像的孔還是沒有畫面，說明指出是哪一樣做不到', () => {
  const s = run(['cable', 'cable', 'port']);
  assert.deepStrictEqual(page.connect(s).works, ['電力', '資料']);
  assert.match(box.label('port', s), /右邊的孔不傳影像/);
});

test('接頭沙盒：形狀對不上就全部不通', () => {
  const start = page.connect(box.init());
  assert.ok(start.blocked); assert.deepStrictEqual(start.works, []);
  const phone = page.connect(run(['port', 'port', 'device']));   // HDMI 線插 HDMI 孔，另一頭是只有 USB-C 的隨身碟
  assert.match(phone.blocked, /隨身碟沒有 HDMI 孔/);
});

test('接頭沙盒：結果通的事，孔、線、裝置三樣都做得到（全部組合）', () => {
  for (let cable = 0; cable < 3; cable++) for (let port = 0; port < 3; port++) for (let device = 0; device < 2; device++) {
    const s = { ...box.init(), cable, port, device }, { blocked, works } = page.connect(s);
    if (blocked) assert.deepStrictEqual(works, []); else assert.ok(works.length > 0);
    assert.ok(box.label('cable', s));
  }
});

test('接頭分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('intro', 'ports', page.frames).map(f => f.label), [
    '線換成「手機充電線」\n通了：電力、資料\n沒有畫面：手機充電線不傳影像',
    '線換成「螢幕附的線」\n通了：電力、資料、影像',
    '改插「右邊的孔」\n通了：電力、資料\n沒有畫面：右邊的孔不傳影像',
    '改插「HDMI 孔」\n形狀不合：「螢幕附的線」插不進「HDMI 孔」',
    '線換成「HDMI 線」\n通了：影像',
  ]);
});

test('接頭先猜題：答案是換成螢幕附的線', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '換成螢幕附的那條線');
});
