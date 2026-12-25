// tests/classroom-error_detection.test.js（node --test）：計算機網路小教室「錯誤偵測」頁的沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.error_detection;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { ARRIVALS, ones, verdict, flipped, missed } = page.model;
const RIGHT = ARRIVALS.map(arrival => verdict(arrival.got));

test('偶同位：送出來的每一串都有偶數個 1；收到的照 1 的個數決定收不收', () => {
  assert.ok(ARRIVALS.every(arrival => ones(arrival.sent) % 2 === 0));
  assert.deepStrictEqual(RIGHT, ['accept', 'reject', 'accept', 'accept', 'reject']);
  assert.deepStrictEqual(ARRIVALS.map(arrival => flipped(arrival)), [[], [2], [], [1, 5], [7]]);
  assert.strictEqual(missed(5), 1);
  assert.strictEqual(verdict('10110011'), 'reject');   // 試試看第一題
});

test('同位元沙盒：照規則答對才前進，之後才說這一串在路上有沒有被改過', () => {
  assert.strictEqual(box.label('accept', run(['accept'])), '第 1 串：10110010 有 4 個 1，是偶數，收下\n它送出來的時候就是這樣，沒有壞。\n下一串是 01001100，收不收？');
  assert.match(box.label('reject', run(['accept', 'reject'])), /有 3 個 1，是奇數，丟掉\n送出來的是 01101100：第 3 個位元從 1 變成 0。\n/);
  assert.match(box.label('accept', run(RIGHT.slice(0, 4))), /可是送出來的是 00101101：有 2 個位元同時壞了，1 的個數還是偶數，同位元看不出來。\n/);
  assert.match(box.label('reject', run(RIGHT)), /第 8 個位元（同位元自己）從 1 變成 0。\n/);
});

test('同位元沙盒：奇數卻收下、偶數卻丟掉，都不前進', () => {
  assert.deepStrictEqual([run(['reject']).count, run(['reject']).error], [0, 'even']);
  assert.strictEqual(run(['accept', 'accept']).error, 'odd');
  assert.strictEqual(run(RIGHT.slice(0, 3).concat('reject')).error, 'even');
  for (const error of ['odd', 'even', 'end']) assert.ok(box.errors[error]);
  assert.ok(box.hint);
});

test('同位元沙盒：五串看完有一句結論，之後不再前進', () => {
  const done = run(RIGHT);
  assert.strictEqual(done.count, 5);
  assert.match(box.label('reject', done), /五串都看完了：同位元抓到 2 串壞的，漏掉 1 串。所以真的網路用的是 CRC。$/);
  assert.strictEqual(run(['accept'], done).error, 'end');
});

test('錯誤偵測分格圖：五格是五串各自照同位元的規則處理', () => {
  assert.deepStrictEqual(page.frames, RIGHT);
  const frames = CR.replay('network', 'error_detection', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.count), [1, 2, 3, 4, 5]);
  assert.ok(frames.every(f => !f.state.error));
});

test('錯誤偵測頁範例程式的輸出跟沙盒五串的答案一樣', () => {
  assert.strictEqual(page.code.output, RIGHT.join(' '));
  assert.deepStrictEqual(ARRIVALS.map(arrival => parseInt(arrival.got, 2)), [0xB2, 0x4C, 0xE1, 0x69, 0xFE]);
});

test('錯誤偵測頁：複習標出目標那一句；試試看第一題接回複習', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /照同樣的方法再算一次/);
});
