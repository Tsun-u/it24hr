// tests/classroom-updates.test.js（node --test）：資訊安全小教室「為什麼一直要更新」頁的沙盒規則、分格圖、先猜的延伸與引用
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.updates;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const days = (ops) => page.daysOpen(run(ops));
const label = (ops) => box.label(ops.at(-1), run(ops));
const FIXED = ['next', 'next'];

test('更新沙盒：公布之前沒有更新可以裝；公布後每拖一週，門多空七天', () => {
  assert.strictEqual(run(['install']).error, 'early');
  assert.strictEqual(run(['next', 'install']).error, 'early');
  assert.match(label([...FIXED, 'install']), /公布當天就裝/);
  assert.strictEqual(days(FIXED), 0);
  assert.strictEqual(days([...FIXED, 'next']), 7);
  assert.strictEqual(days([...FIXED, 'next', 'next', 'install']), 14);
});

test('更新沙盒：裝好之後，天數不再增加；再按一次會說已經裝好', () => {
  assert.strictEqual(days([...FIXED, 'next', 'install', 'next', 'next']), 7);
  assert.strictEqual(run([...FIXED, 'install', 'install']).error, 'done');
});

test('更新沙盒：先打開自動更新，公布當天就裝好；公布後才打開，從那天關上', () => {
  assert.match(label(['auto', ...FIXED]), /手機當晚自己裝好/);
  assert.strictEqual(days(['auto', ...FIXED, 'next', 'next']), 0);
  assert.match(label(['auto', ...FIXED, 'next']), /沒有紅色那一段/);
  assert.strictEqual(days([...FIXED, 'next', 'auto', 'next']), 7);
  assert.strictEqual(run(['auto', 'auto']).error, 'autoOn');
});

test('更新沙盒：停止支援的手機裝不了、也開不了自動更新，門一直空著', () => {
  assert.strictEqual(run(['old', ...FIXED, 'install']).error, 'unsupported');
  assert.strictEqual(run(['old', 'auto']).error, 'unsupported');
  assert.strictEqual(run(['auto', 'old', ...FIXED]).installed, null);
  assert.match(label(['old', ...FIXED, 'next', 'next']), /沒有更新給這支手機/);
  assert.strictEqual(days(['old', ...FIXED, 'next', 'next']), 14);
  assert.strictEqual(run(['old', 'old']).error, 'old');
});

test('更新沙盒：走到公布後四週停住，狀態不變；每個錯誤都有說明', () => {
  const last = run(Array(6).fill('next'));
  assert.strictEqual(last.error, null);
  assert.strictEqual(box.apply(last, 'next').error, 'end');
  assert.strictEqual(box.apply(last, 'next').t, last.t);
  for (const error of ['early', 'unsupported', 'done', 'autoOn', 'old', 'end']) assert.ok(box.errors[error]);
});

test('更新分格圖：六格依序是發現、公布、過兩週、安裝、換成停止支援的手機', () => {
  const heads = CR.replay('security', 'updates', page.frames).map(f => f.label.split('\n')[0]);
  assert.deepStrictEqual(heads, [
    '有人發現一個洞，先通報廠商', '廠商修好了，也公布修了什麼', '又過了一週，更新還沒裝',
    '又過了一週，更新還沒裝', '裝好了', '同一個洞，停止支援的手機也有',
  ]);
});

test('先猜猜看：答案是留著公開的洞，試試看有延伸題，三題的正確答案位置都不一樣；引用的來源都在清單裡', () => {
  assert.match(page.guess.options[page.guess.answer], /照常能用.*洞/);
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
  assert.strictEqual(new Set(page.tryit.map(q => q.answer)).size, 3);
  const cited = [...page.concept, ...page.traps, ...page.extra].flatMap(part => part.cite ?? []);
  assert.deepStrictEqual([...new Set(cited)].sort(), page.sources.map(s => s.id).sort());
});
