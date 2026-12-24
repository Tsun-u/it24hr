// tests/classroom-text_encoding.test.js（node --test）：計算機概論小教室「文字和亂碼」頁的位元組、換編碼的沙盒和分格圖
// 期望值用 Python 算過：'明天 8:30'.encode('big5').decode('utf-8', 'replace') 是「���� 8:30」，
// 再 .encode('utf-8').decode('cp950') 是「嚙踝蕭嚙踝蕭 8:30」；'天氣 OK'.encode('utf-8').decode('cp950') 是「憭拇除 OK」
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.text_encoding;
const box = page.sandbox;
const { FILES, read, textOf } = page.reader;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const hex = (bytes) => [...bytes].map(b => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');

test('文字編碼：內文寫的「明天」兩種位元組都對', () => {
  assert.strictEqual(new TextDecoder('big5').decode(Uint8Array.of(0xa9, 0xfa, 0xa4, 0xd1)), '明天');
  assert.strictEqual(hex(new TextEncoder().encode('明天')), 'E6 98 8E E5 A4 A9');
  assert.ok(page.concept[1].text.includes('A9 FA A4 D1') && page.concept[1].text.includes('E6 98 8E E5 A4 A9'));
});

test('換編碼打開：位元組不變，換對了字就回來；英文和數字兩種都讀得對', () => {
  assert.strictEqual(textOf(run(['utf8'])), '���� 8:30');
  assert.strictEqual(textOf(run(['utf8', 'big5'])), '明天 8:30');
  assert.deepStrictEqual(run(['utf8', 'big5', 'utf8']).bytes, FILES[0].bytes);
  assert.strictEqual(textOf(run(['swap'])), '天氣 OK');
  assert.strictEqual(textOf(run(['swap', 'big5'])), '憭拇除 OK');
});

test('亂碼時存檔：變成嚙踝蕭，兩種編碼都讀不回來；讀對了再存檔就沒事', () => {
  const broken = run(['utf8', 'save']);
  assert.strictEqual(textOf(box.apply(broken, 'big5')), '嚙踝蕭嚙踝蕭 8:30');
  assert.strictEqual(textOf(box.apply(broken, 'utf8')), '���� 8:30');
  assert.match(box.label('big5', box.apply(broken, 'big5')), /讀不回來/);
  assert.strictEqual(textOf(run(['big5', 'save'])), '明天 8:30');
});

test('讀好的檔案存成 UTF-8 之後，再用 Big5 打開只是表不對，字還救得回來', () => {
  const s = run(['big5', 'save', 'big5']);
  assert.match(box.label('big5', s), /用的表不對/);
  assert.strictEqual(textOf(box.apply(s, 'utf8')), '明天 8:30');
});

test('每個字由哪幾個位元組讀出來：接起來就是原本的檔案', () => {
  for (const { bytes } of FILES) for (const view of ['utf8', 'big5']) assert.deepStrictEqual(read(bytes, view).flatMap(g => g.bytes), bytes);
});

test('讀不懂的位元組各自是一組，不會把後面的空格吃掉', () => {
  const groups = read(FILES[0].bytes, 'utf8');
  assert.deepStrictEqual(groups.map(g => g.char), ['�', '�', '�', '�', ' ', '8', ':', '3', '0']);
  assert.ok(groups.every(g => g.bytes.length === 1));
});

test('文字編碼分格圖：四格的圖說從舊電腦讀得對、手機讀錯、存錯走到讀不回來', () => {
  assert.deepStrictEqual(CR.replay('intro', 'text_encoding', page.frames).map(f => f.label), [
    '用 Big5 打開，檔案沒有變\n每個字都讀對了',
    '用 UTF-8 打開，檔案沒有變\n用的表不對，所以是怪字',
    '存進去的是「�」\n原本的位元組不見了',
    '用 Big5 打開，檔案沒有變\n原本的字已經被「�」蓋掉，讀不回來了',
  ]);
});
