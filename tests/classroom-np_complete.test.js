// tests/classroom-np_complete.test.js（node --test）：NP 完全頁的沙盒規則、分格圖，以及講義裡寫到的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = require('../classroom/algorithms/np_complete.js');
const box = page.sandbox;
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const play = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
// 前 n 個人有幾種分得平的分法（第一個人固定在左隊）
const balancedWays = (n) => {
  const people = box.weights.slice(0, n); let count = 0;
  for (let k = 0; k < 2 ** (n - 1); k++) {
    const left = people.filter((w, i) => i === 0 || (k >> (i - 1)) & 1);
    if (sum(left) * 2 === sum(people)) count += 1;
  }
  return count;
};

test('體重：4、6、8、10 個人都剛好只有一種分法，找到的兩隊一樣重', () => {
  for (const n of [4, 6, 8, 10]) {
    assert.strictEqual(balancedWays(n), 1);
    const found = box.search(n);
    assert.strictEqual(sum(found.left), found.half);
    assert.strictEqual(sum(found.right), found.half);
    assert.strictEqual(found.left.length + found.right.length, n);
  }
  assert.strictEqual(new Set(box.weights).size, box.weights.length);   // 體重不重複，畫圖時才分得出誰在哪一隊
});

test('分格圖：4、6、8 個人各試到第 5、25、105 種，最後檢查 8 個人只看 8 個數字', () => {
  const frames = CR.replay('algorithms', 'np_complete', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '4 個人：一種一種試，第 5 種才分得平（一共 8 種）',
    '多兩個人，變成 6 個人：分法從 8 種變成 32 種',
    '6 個人：一種一種試，第 25 種才分得平（一共 32 種）',
    '多兩個人，變成 8 個人：分法從 32 種變成 128 種',
    '8 個人：一種一種試，第 105 種才分得平（一共 128 種）',
    '8 個人：朋友給了分法，兩隊各加一次都是 261，看 8 個數字就確認',
  ]);
});

test('沙盒：最多 10 個人，再加就說繩子不夠；實作印的就是四次各試到第幾種', () => {
  assert.strictEqual(play(['add', 'add', 'add']).n, 10);
  assert.strictEqual(play(['add', 'add', 'add', 'add']).error, 'full');
  assert.strictEqual([4, 6, 8, 10].map(n => box.search(n).tried).join(' '), page.code.output);
  assert.strictEqual(page.code.output, '5 25 105 391');
});

test('怎麼算：分法的數量、每秒一百萬種要多久、快一千倍多 10 個人', () => {
  assert.deepStrictEqual([4, 6, 10, 20].map(box.waysFor), [8, 32, 512, 524288]);
  assert.ok(box.secondsFor(20) < 1);
  assert.strictEqual((box.secondsFor(40) / 86400).toFixed(1), '6.4');
  assert.strictEqual(Math.round(box.secondsFor(60) / 86400 / 365.25 / 1000), 18);
  assert.ok(page.howto[2].code.includes('大約 6.4 天') && page.howto[2].code.includes('大約 18000 年'));
  assert.strictEqual(2 ** 10, 1024);
  assert.strictEqual(sum(box.weights.slice(0, 4)), 276);
  assert.ok(page.howto[4].code.includes('一隊要 138'));
});

test('試試看：81 + 57 = 94 + 44 = 138、9 個人各選一次是 512 種、11 個人是 1024 種', () => {
  assert.strictEqual(81 + 57, 138); assert.strictEqual(94 + 44, 138);
  assert.deepStrictEqual([81 + 44, 94 + 57, 81 + 94, 44 + 57], [125, 151, 175, 101]);
  assert.strictEqual(String(box.waysFor(10)), page.tryit[1].output);
  assert.strictEqual(String(box.waysFor(11)), page.tryit[2].output);
});
