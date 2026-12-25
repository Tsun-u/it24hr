// tests/classroom-data_mining-decision_tree.test.js（node --test）：資料探勘小教室「決策樹」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.decision_tree;
const box = page.sandbox;
const { ROWS, ASKS, BEST, tally, entropy, split, mixed, gain, leaves, pure } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const three = (v) => (Math.round(v * 1000) / 1000).toFixed(3);
const counts = (rows) => { const t = tally(rows); return [t.yes, t.no]; };

test('決策樹：十個人 5 買 5 不買；三個問題各分成怎樣的兩堆、資訊增益多少', () => {
  assert.deepStrictEqual(counts(ROWS), [5, 5]); assert.strictEqual(entropy(ROWS), 1);
  assert.deepStrictEqual(split(ROWS, 'holiday').map(counts), [[3, 0], [2, 5]]);
  assert.deepStrictEqual(split(ROWS, 'member').map(counts), [[4, 1], [1, 4]]);
  assert.deepStrictEqual(split(ROWS, 'iphone').map(counts), [[2, 2], [3, 3]]);
  assert.deepStrictEqual(Object.keys(ASKS).map(ask => three(gain(ask))), ['0.396', '0.278', '0.000']);
  assert.strictEqual(BEST, 'holiday');
  // 常見誤解：問假日和問會員，照多數猜都會猜錯 2 個人
  const wrong = (ask) => split(ROWS, ask).reduce((sum, pile) => sum + Math.min(...counts(pile)), 0);
  assert.deepStrictEqual([wrong('holiday'), wrong('member'), wrong('iphone')], [2, 2, 5]);
  // 常見誤解：有兩個人三個條件都一樣，結果不同
  assert.deepStrictEqual(ROWS.filter(r => !r.holiday && r.member && !r.iphone).map(r => r.buy), [1, 0]);
});

test('決策樹沙盒：最多問兩層，同一題不能問兩次；第二題只問還混著的那一堆', () => {
  assert.deepStrictEqual(run(['holiday', 'member']), { asks: ['holiday', 'member'] });
  assert.deepStrictEqual(run(['holiday', 'holiday']), { asks: ['holiday'], error: 'again' });
  assert.deepStrictEqual(run(['holiday', 'member', 'iphone']), { asks: ['holiday', 'member'], error: 'deep' });
  assert.deepStrictEqual(run(['member', ['first', 'iphone']]), { asks: ['iphone'] });
  assert.deepStrictEqual(run(['member', 'start']), { asks: [] });
  assert.deepStrictEqual(leaves(['holiday', 'member']).map(counts), [[3, 0], [2, 1], [0, 4]]);
  assert.deepStrictEqual(leaves(['holiday', 'iphone']).map(counts), [[3, 0], [1, 2], [1, 3]]);
  assert.deepStrictEqual(leaves(['member', 'holiday']).map(counts), [[2, 0], [2, 1], [1, 0], [0, 4]]);
  assert.ok(pure(leaves(['holiday'])[0]) && !pure(leaves(['holiday'])[1]));
  assert.ok(box.errors.again && box.errors.deep);
});

test('決策樹分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'decision_tree', page.frames).map(f => f.label), [
    '10 個人：5 個買、5 個不買\n混亂程度 1：一半一半，最難猜\n挑一個問題，把他們分成兩堆',
    '先問「用 iPhone 嗎」\n是：2 買 2 不買；否：3 買 3 不買\n混亂程度 1 → 1：完全沒分開',
    '先問「會員嗎」\n是：4 買 1 不買；否：1 買 4 不買\n混亂程度 1 → 0.72：有分開，但還有更好的',
    '先問「假日嗎」\n是：3 買 0 不買；否：2 買 5 不買\n混亂程度 1 → 0.6：三題裡分得最乾淨',
    '混著的那一堆再問「會員嗎」\n現在 3 堆，2 堆只剩一種人\n混亂程度 → 0.28：還混著的，就猜人多的那一邊',
  ]);
  assert.match(box.label(null, run(['holiday', 'iphone'])), /這一題沒有幫上忙$/);
  assert.match(box.label(null, run(['member', 'holiday'])), /^混著的那一堆再問「假日嗎」\n現在 4 堆，3 堆只剩一種人/);
});

test('決策樹的例題、試試看和範例程式的數字對得起來', () => {
  const H = (yes, no) => entropy([...Array(yes).fill({ buy: 1 }), ...Array(no).fill({ buy: 0 })]);
  assert.deepStrictEqual([H(5, 5), H(3, 0), three(H(2, 5)), three(H(4, 1)), three(H(3, 1))], [1, 0, '0.863', '0.722', '0.811']);   // 例題 1、3，核心觀念的 0.81
  assert.strictEqual(three(mixed(split(ROWS, 'holiday'))), '0.604');                                                             // 例題 2
  assert.deepStrictEqual(split(split(ROWS, 'holiday')[1], 'member').map(counts), [[2, 1], [0, 4]]);                              // 試試看 1
  assert.ok(H(4, 4) > H(7, 1) && H(4, 4) > H(1, 5) && H(8, 0) === 0);                                                             // 試試看 2
  assert.strictEqual(page.code.output, `${Object.keys(ASKS).map(ask => `${ask}: gain ${three(gain(ask))}`).join('\n')}\nask first: ${BEST}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
