// tests/classroom-specs.test.js（node --test）：計算機概論小教室「看懂規格表」頁的沙盒規則與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.specs;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const solved = (s, op) => /夠用了$/.test(box.label(op, box.apply(s, op)));

test('規格沙盒：四種用途各有一項升級有用，其他三項都沒用', () => {
  const useful = [[], ['next'], ['next', 'next'], ['next', 'next', 'next']].map(ops => ['cpu', 'ram', 'ssd', 'gpu'].filter(op => solved(run(ops), op)));
  assert.deepStrictEqual(useful, [['ram'], ['ssd'], ['cpu'], ['gpu']]);
});

test('規格沙盒：預算只夠一項，改升別項時前一項就收回；換用途時重新挑', () => {
  assert.strictEqual(run(['ram', 'cpu']).upgrade, 'cpu');
  assert.strictEqual(run(['ram', 'next']).upgrade, null);
  assert.strictEqual(run(['next', 'next', 'next', 'next']).use, 0);
});

test('規格分格圖：四格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('intro', 'specs', page.frames).map(f => f.label), [
    '處理器 3 → 5 格，它本來就夠用\n還是不夠：記憶體',
    '記憶體 2 → 4 格\n剛好補到缺的那一項，夠用了',
    '換成：拍很多影片，原檔全部留著\n不夠用的是儲存空間',
    '儲存空間 3 → 5 格\n剛好補到缺的那一項，夠用了',
  ]);
});
