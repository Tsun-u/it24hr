// tests/classroom-instruction.test.js（node --test）：計算機組織小教室「指令與機器語言」頁的迷你處理器沙盒、機器碼與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.co.instruction;
const box = page.sandbox;
const run = (n) => Array(n).fill('step').reduce((s) => box.apply(s, 'step'), box.init());

test('指令沙盒：四道做完 x5 = 5、x6 = 7、x7 = 12、a = 12，PC 每道加 4；跟範例程式的輸出一樣', () => {
  assert.deepStrictEqual([1, 2, 3, 4].map(n => run(n).pc), [4, 8, 12, 16]);
  const s = run(4);
  assert.deepStrictEqual(s.reg, { 5: 5, 6: 7, 7: 12 });
  assert.deepStrictEqual(s.mem, { 100: 5, 104: 7, 108: 12 });
  assert.strictEqual(page.code.output, `x5 = ${s.reg[5]} / x6 = ${s.reg[6]} / x7 = ${s.reg[7]} / a = ${s.mem[108]}`);
});

test('指令沙盒：每一步只有一格變了；四道做完再按是「做完了」，狀態不變', () => {
  assert.deepStrictEqual([1, 2, 3, 4].map(n => run(n).last.changed), ['x5', 'x6', 'x7', 'm108']);
  const done = run(4), again = box.apply(done, 'step');
  assert.strictEqual(again.error, 'done');
  assert.deepStrictEqual([again.pc, again.reg, again.mem], [done.pc, done.reg, done.mem]);
});

test('指令的機器碼：四道指令照 RV32I 的欄位編出來，自己刻的程式用的就是這四個數', () => {
  assert.deepStrictEqual(page.machineCodes, ['0x06402283', '0x06802303', '0x006283b3', '0x06702623']);
  for (const [lang] of CR.LANGS.co) for (const word of page.machineCodes) assert.ok(page.code[lang].handmade.includes(word), `${lang} 少了 ${word}`);
});

test('指令分格圖：四格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('co', 'instruction', page.frames).map(f => f.label), [
    'lw x5, 100(x0)：位址 0 + 100 = 100，把那一格的 5 讀進 x5\nPC 從 0 變成 4',
    'lw x6, 104(x0)：位址 0 + 104 = 104，把那一格的 7 讀進 x6\nPC 從 4 變成 8',
    'add x7, x5, x6：5 + 7 = 12，放進 x7\nPC 從 8 變成 12',
    'sw x7, 108(x0)：把 x7 的 12 存到位址 0 + 108 = 108，也就是 a\nPC 從 12 變成 16',
  ]);
});
