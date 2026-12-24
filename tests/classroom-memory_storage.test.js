// tests/classroom-memory_storage.test.js（node --test）：計算機概論小教室「記憶體和儲存空間」頁的沙盒規則、分格圖與試試看
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.memory_storage;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('記憶體沙盒：拍滿兩部影片就放不下，滑掉 App、重新開機都救不了，刪影片才行', () => {
  const full = run(['open', 'film', 'film']);
  assert.strictEqual(box.apply(full, 'film').error, 'full');
  assert.strictEqual(box.apply(box.apply(full, 'close'), 'film').error, 'full');
  assert.strictEqual(box.apply(box.apply(full, 'reboot'), 'film').error, 'full');
  const freed = box.apply(full, 'delete');
  assert.strictEqual(freed.videos, 1);
  assert.strictEqual(box.apply(freed, 'film').error, null);
});

test('記憶體沙盒：桌面放得下三個 App，開第四個時收掉最久沒用的那一個', () => {
  assert.deepStrictEqual(run(['open', 'open', 'open']).open, ['聊天', '地圖', '遊戲']);
  const s = run(['open', 'open', 'open', 'open']);
  assert.deepStrictEqual(s.open, ['地圖', '遊戲', '瀏覽器']);
  assert.strictEqual(s.last.evicted, '聊天');
});

test('記憶體沙盒：重新開機清掉桌面，櫃子裡的影片還在', () => {
  const s = run(['open', 'film', 'reboot']);
  assert.deepStrictEqual(s.open, []);
  assert.strictEqual(s.videos, 1);
});

test('記憶體沙盒：放不下的時候狀態不變；沒有 App、沒有影片時各有自己的說明', () => {
  const full = run(['film', 'film']), blocked = box.apply(full, 'film');
  assert.strictEqual(blocked.videos, full.videos);
  assert.strictEqual(box.apply(box.init(), 'close').error, 'noApp');
  assert.strictEqual(box.apply(box.init(), 'delete').error, 'noVideo');
  for (const error of ['full', 'noApp', 'noVideo']) assert.ok(box.errors[error]);
});

test('記憶體分格圖：六格的圖說照開場的順序走一遍', () => {
  assert.deepStrictEqual(CR.replay('intro', 'memory_storage', page.frames).map(f => f.label), [
    '從櫃子拿一份「聊天」到桌面\n記憶體 2／4 格',
    '影片收進櫃子\n儲存空間 8／10 格',
    '影片收進櫃子\n儲存空間 10／10 格',
    '「儲存空間不足」：這部影片放不下，沒有拍成',
    '桌面收乾淨了\n櫃子沒有變：儲存空間 10／10 格',
    '櫃子空出 2 格\n儲存空間 8／10 格',
  ]);
});

test('先猜猜看：四個選項各有一句說明，有答案和目標；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options.length, 4);
  assert.ok(page.guess.prompt && page.guess.goal);
  assert.strictEqual(page.guess.options[page.guess.answer], '刪掉幾部很長的影片');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
