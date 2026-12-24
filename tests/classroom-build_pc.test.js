// tests/classroom-build_pc.test.js（node --test）：計算機概論小教室「打開主機」頁的安裝順序、錯誤訊息與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.build_pc;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const errorOf = (ops) => run(ops).error;

test('組裝沙盒：照順序裝好、插電、按電源鈕，開機成功', () => {
  const s = run(page.frames);
  assert.strictEqual(s.error, null);
  assert.strictEqual(s.on, true);
});

test('組裝沙盒：記憶體第一次方向反了插不進去，轉過來才行', () => {
  assert.strictEqual(errorOf(['ram']), 'flipped');
  assert.strictEqual(run(['ram']).ram, false);
  assert.strictEqual(run(['ram', 'ram']).ram, true);
});

test('組裝沙盒：散熱器要等處理器；插著電不能動零件，拔掉就可以', () => {
  assert.strictEqual(errorOf(['cooler']), 'noCpuYet');
  assert.strictEqual(errorOf(['plug', 'cpu']), 'live');
  assert.strictEqual(errorOf(['plug', 'plug', 'cpu']), null);
  assert.strictEqual(errorOf(['cpu', 'cpu']), 'done');
});

test('組裝沙盒：少一樣就開不了機，每一種都說得出少了什麼', () => {
  assert.strictEqual(errorOf(['boot']), 'noPower');
  assert.strictEqual(errorOf(['plug', 'boot']), 'noCpu');
  assert.strictEqual(errorOf(['cpu', 'plug', 'boot']), 'noCooler');
  assert.strictEqual(errorOf(['cpu', 'cooler', 'plug', 'boot']), 'noRam');
  assert.strictEqual(errorOf([...page.frames, 'boot']), 'on');
  for (const error of ['live', 'done', 'noCpuYet', 'flipped', 'noPower', 'noCpu', 'noCooler', 'noRam', 'on']) assert.ok(box.errors[error], error);
});

test('組裝沙盒：開著的時候拔電源線，電腦跟著關掉', () => {
  const s = run([...page.frames, 'plug']);
  assert.deepStrictEqual([s.on, s.plugged], [false, false]);
});

test('組裝分格圖：六格的圖說照決定表，第三格是插反', () => {
  assert.deepStrictEqual(CR.replay('intro', 'build_pc', page.frames).map(f => f.label), [
    '處理器的凹口對準凸點，平平地放進插座',
    '散熱器蓋在處理器上，風扇的線接到主機板',
    '插不進去：金手指的缺口跟插槽的凸點對不上\n再按一次，轉 180° 再插',
    '轉過來就對上了\n喀一聲，兩邊的卡榫扣上',
    '電源線插上了，可以按電源鈕',
    '開機成功，螢幕顯示記憶體 8 GB',
  ]);
});
