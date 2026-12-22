// tests/classroom-cache.test.js（node --test）：計算機組織小教室「快取」頁的直接對映快取沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.co.cache;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('快取沙盒：位址切成標籤、索引、偏移量，三段接起來就是位址的二進位', () => {
  for (const address of [20, 21, 36, 8]) {
    const { tag, index, offset } = box.apply(box.init(), `a${address}`).last;
    assert.strictEqual((tag << 4) | (index << 2) | offset, address);
  }
  assert.deepStrictEqual([20, 21, 36, 8].map(a => box.apply(box.init(), `a${a}`).last.index), [1, 1, 1, 2]);
});

test('快取沙盒：同一塊的另一個位址會命中；索引一樣、標籤不同的兩塊互相把對方換掉', () => {
  assert.strictEqual(run(['a20', 'a21']).last.hit, true);
  const fight = run(['a20', 'a36']);
  assert.strictEqual(fight.last.hit, false);
  assert.deepStrictEqual(fight.lines, [null, 2, null, null]);
  assert.strictEqual(box.apply(fight, 'a20').last.hit, false);
});

test('快取沙盒：照範例程式的順序存取，命中或失誤和次數跟程式印的一樣', () => {
  const order = [20, 21, 20, 36, 20, 8];
  let s = box.init(); const seen = [];
  for (const address of order) { s = box.apply(s, `a${address}`); seen.push(`${address} ${s.last.hit ? 'hit' : 'miss'}`); }
  assert.strictEqual(page.code.output, `${seen.join(' / ')} / hits: ${s.hits} of ${s.total}`);
  assert.deepStrictEqual(page.frames, order.map(a => `a${a}`));
});

test('快取分格圖：六格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('co', 'cache', page.frames).map(f => f.label), [
    '位址 20 = 010100：標籤 01、索引 01、偏移量 00\n第 01 格是空的：失誤，把位址 20～23 這一塊搬進來',
    '位址 21 = 010101：標籤 01、索引 01、偏移量 01\n第 01 格的標籤也是 01：命中',
    '位址 20 = 010100：標籤 01、索引 01、偏移量 00\n第 01 格的標籤也是 01：命中',
    '位址 36 = 100100：標籤 10、索引 01、偏移量 00\n第 01 格的標籤是 01，不一樣：失誤，換成位址 36～39 這一塊',
    '位址 20 = 010100：標籤 01、索引 01、偏移量 00\n第 01 格的標籤是 10，不一樣：失誤，換成位址 20～23 這一塊',
    '位址 8 = 001000：標籤 00、索引 10、偏移量 00\n第 10 格是空的：失誤，把位址 8～11 這一塊搬進來',
  ]);
});
