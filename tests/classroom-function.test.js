// tests/classroom-function.test.js（node --test）：離散數學小教室「函數：一對一與映成」頁的劃位沙盒、分格圖與範例程式
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.function;
const box = page.sandbox;
const said = (op) => box.label(op, box.apply(box.init(), op));

test('函數沙盒：五種劃位各自是不是一對一、是不是映成', () => {
  assert.strictEqual(said('bijective'), '3 位客人、3 個座位：沒有人同座，是一對一\n沒有空位，是映成');
  assert.strictEqual(said('injective'), '3 位客人、4 個座位：沒有人同座，是一對一\n3 號空著，不是映成');
  assert.strictEqual(said('surjective'), '4 位客人、3 個座位：3 號有兩個人，不是一對一\n沒有空位，是映成');
  assert.strictEqual(said('neither'), '3 位客人、3 個座位：1 號有兩個人，不是一對一\n2 號空著，不是映成');
});

test('函數沙盒：一人兩個位子、有人沒位子的不是函數', () => {
  assert.strictEqual(said('broken'), '3 位客人、3 個座位：甲被劃了兩個位子，丙沒有位子\n每位客人要恰好一個座位，這不是函數');
});

test('函數沙盒：一開始是剛好坐滿，五顆鈕', () => {
  assert.strictEqual(box.init().which, 'bijective');
  assert.deepStrictEqual(box.ops.map(o => o.label), ['剛好坐滿', '有空位', '有人擠同一位', '又擠又空', '不是函數']);
});

test('函數分格圖：四格各是一種劃位', () => {
  assert.deepStrictEqual(CR.replay('discrete', 'function', page.frames).map(f => f.state.which), ['bijective', 'injective', 'surjective', 'neither']);
});

test('函數頁範例程式的三個函數：算出來的跟 output 一樣', () => {
  const report = (map, codomain) => {
    const hits = Array(codomain).fill(0); for (let x = 0; x < 6; x += 1) hits[map(x)] += 1;
    return `one-to-one ${hits.every(n => n <= 1) ? 'yes' : 'no'}, onto ${hits.every(n => n >= 1) ? 'yes' : 'no'}`;
  };
  assert.strictEqual(page.code.output, [`2x mod 7: ${report(x => 2 * x % 7, 7)}`, `x mod 3: ${report(x => x % 3, 3)}`, `(x + 2) mod 6: ${report(x => (x + 2) % 6, 6)}`].join('\n'));
});
