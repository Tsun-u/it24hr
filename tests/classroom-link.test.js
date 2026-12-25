// tests/classroom-link.test.js（node --test）：計算機網路小教室「MAC 位址與區域網路」頁的沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.link;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { FRAMES, learned, decide } = page.model;
const RIGHT = FRAMES.map((frame, i) => decide(learned(i), frame));

test('交換器：表裡沒有目的位址或目的是廣播就全部都送，有就只送那個埠；表是看來源位址學的', () => {
  assert.deepStrictEqual(RIGHT, ['flood', 'p1', 'p2', 'flood', 'p3']);
  assert.deepStrictEqual(learned(0), []);
  assert.deepStrictEqual(learned(3), [{ mac: 'AA', port: 1 }, { mac: 'BB', port: 2 }]);
  assert.deepStrictEqual(learned(5).map(entry => entry.mac), ['AA', 'BB', 'CC']);
});

test('交換器沙盒：選對才前進，說明寫為什麼這樣送、學到什麼、下一個訊框', () => {
  assert.strictEqual(box.label('flood', run(['flood'])), '第 1 個：AA 從 1 號埠進來，要給 BB\n表裡還沒有 BB，所以 2、3 號埠都送\n記下來源：AA 在 1 號埠。下一個是 BB 寄給 AA，往哪裡送？');
  assert.match(box.label('p1', run(['flood', 'p1'])), /表裡寫著 AA 在 1 號埠，只送 1 號埠\n記下來源：BB 在 2 號埠。/);
  assert.match(box.label('p2', run(['flood', 'p1', 'p2'])), /來源 AA 表裡已經有了。/);
  assert.match(box.label('flood', run(['flood', 'p1', 'p2', 'flood'])), /FF 是廣播位址，每一台都要收到，所以 1、2 號埠都送\n記下來源：CC 在 3 號埠。/);
});

test('交換器沙盒：用猜的、該只送一個埠卻全部送、送錯埠、廣播只送一個埠，都不前進', () => {
  assert.deepStrictEqual([run(['p2']).count, run(['p2']).error], [0, 'unknown']);
  assert.strictEqual(run(['flood', 'flood']).error, 'known');
  assert.strictEqual(run(['flood', 'p3']).error, 'wrongPort');
  assert.strictEqual(run(['flood', 'p1', 'p1']).error, 'wrongPort');
  assert.strictEqual(run(['flood', 'p1', 'p2', 'p1']).error, 'broadcast');
  for (const error of ['unknown', 'known', 'wrongPort', 'broadcast', 'end']) assert.ok(box.errors[error]);
  assert.ok(box.hint);
});

test('交換器沙盒：五個都送完有一句結論，之後不再前進', () => {
  const done = run(RIGHT);
  assert.strictEqual(done.count, 5);
  assert.match(box.label('p3', done), /五個都送完了：沒有人設定過這張表，是你看每個訊框的來源位址，一筆一筆學會的。$/);
  assert.strictEqual(run(['flood'], done).error, 'end');
});

test('交換器分格圖：五格是五個訊框各自照對的方式送', () => {
  assert.deepStrictEqual(page.frames, RIGHT);
  const frames = CR.replay('network', 'link', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.count), [1, 2, 3, 4, 5]);
  assert.ok(frames.every(f => !f.state.error));
});

test('MAC 位址頁範例程式的輸出跟沙盒五個訊框的答案一樣', () => {
  assert.strictEqual(page.code.output, RIGHT.map(op => op === 'flood' ? 'flood' : op.slice(1)).join(' '));
});

test('MAC 位址頁：複習標出目標那一句；試試看第一題接回複習', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /MAC 位址管這一步交給誰/);
});
