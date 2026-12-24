// tests/classroom-backup.test.js（node --test）：資訊安全小教室「勒索軟體和備份」頁的沙盒規則、分格圖、來源與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.backup;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const rescue = (ops) => box.label(ops.at(-1), run(ops)).split('\n')[1];
const EVENTS = ['broken', 'theft', 'ransom'];

test('備份沙盒：沒有備份時，三種意外都沒得救', () => {
  for (const event of EVENTS) assert.strictEqual(rescue([event]), '沒有一份靠得住');
});

test('備份沙盒：一直插著的硬碟擋得住硬碟壞掉，擋不住勒索軟體和失竊', () => {
  assert.strictEqual(rescue(['plugged', 'broken']), '救得回來：一直插著的硬碟');
  assert.strictEqual(rescue(['plugged', 'ransom']), '沒有一份靠得住');
  assert.strictEqual(rescue(['plugged', 'theft']), '沒有一份靠得住');
});

test('備份沙盒：拔下來的硬碟擋得住勒索軟體，雲端擋得住失竊；雲端遇到勒索軟體要看舊版本', () => {
  assert.strictEqual(rescue(['drawer', 'ransom']), '救得回來：拔下來收好的硬碟');
  assert.strictEqual(rescue(['drawer', 'theft']), '沒有一份靠得住');
  assert.strictEqual(rescue(['cloud', 'theft']), '救得回來：雲端');
  assert.strictEqual(rescue(['cloud', 'ransom']), '只能看雲端有沒有留舊版本');
});

test('備份沙盒：離線一份加雲端一份，三種意外都救得回來；只放一份都做不到', () => {
  for (const event of EVENTS) assert.match(rescue(['drawer', 'cloud', event]), /^救得回來/);
  for (const one of ['plugged', 'drawer', 'cloud']) assert.ok(EVENTS.some(event => !rescue([one, event]).startsWith('救得回來')));
});

test('備份沙盒：同一顆鈕再按一次就收掉；動到備份就回到還沒出事的時候', () => {
  assert.match(box.label('cloud', run(['cloud'])), /放了一份：雲端\n連原本那份，現在有 2 份/);
  assert.match(box.label('cloud', run(['cloud', 'cloud'])), /收掉一份：雲端\n連原本那份，現在有 1 份/);
  assert.strictEqual(run(['plugged', 'ransom', 'drawer']).event, null);
});

test('備份分格圖：七格，插著的救不了，換成離線救得了勒索，加上雲端才擋得住失竊', () => {
  const frames = CR.replay('security', 'backup', page.frames);
  assert.strictEqual(frames.length, 7);
  const line = (k) => frames[k].label.split('\n')[1];
  assert.strictEqual(line(1), '沒有一份靠得住');
  assert.strictEqual(line(3), '救得回來：拔下來收好的硬碟');
  assert.strictEqual(line(4), '沒有一份靠得住');
  assert.strictEqual(line(6), '救得回來：雲端');
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸，答案位置不重複', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '很可能也打不開了');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
  assert.strictEqual(new Set(page.tryit.map(q => q.answer)).size, page.tryit.length);
});

test('頁上講清楚的事：離線一份、同步不等於備份、付錢不保證，並連到記憶體和儲存空間那一頁', () => {
  assert.ok(page.concept.some(p => p.text.includes('至少 1 份要離線')));
  assert.ok(page.traps.some(t => t.wrong.includes('同步') && t.see === 'intro/memory_storage'));
  assert.ok(page.traps.some(t => t.wrong.startsWith('付了錢') && t.cite.includes('guide')));
});
