// tests/classroom-datapath.test.js（node --test）：計算機組織小教室「處理器怎麼執行一道指令」頁的五站沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.co.datapath;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const walk = (key) => [0, 1, 2, 3, 4].map(n => { const ops = [key, ...Array(n).fill('next')]; return box.label(ops[ops.length - 1], run(ops)); });

test('資料路徑沙盒：沒挑指令就按下一站、走完五站再按，各有一句說明；換一道指令從擷取重新開始', () => {
  assert.strictEqual(run(['next']).error, 'pick');
  const done = run(['add', 'next', 'next', 'next', 'next']);
  assert.strictEqual(done.stage, 4);
  assert.strictEqual(box.apply(done, 'next').error, 'done');
  assert.deepStrictEqual(box.apply(done, 'sw'), { key: 'sw', stage: 0, error: null });
});

test('資料路徑沙盒：每道指令空著的站，跟範例程式印出來用到的站對得起來', () => {
  const SHORT = ['IF', 'ID', 'EX', 'MEM', 'WB'];
  const used = (key) => walk(key).map((text, i) => (/這一站空著/.test(text) ? null : SHORT[i])).filter(Boolean).join(' ');
  assert.strictEqual(used('beq'), 'IF ID EX');
  assert.strictEqual(page.code.output, `lw ${used('lw')} / lw ${used('lw')} / add ${used('add')} / sw ${used('sw')} / a = 12`);
});

test('資料路徑沙盒：ALU 在 add 算答案、在 lw 和 sw 算位址、在 beq 相減比較', () => {
  assert.strictEqual(walk('add')[2], '執行：ALU 算 5 + 7 = 12');
  assert.strictEqual(walk('sw')[2], '執行：ALU 算位址 0 + 108 = 108');
  assert.strictEqual(walk('beq')[2], '執行：ALU 算 5 - 7 = -2，不是 0：兩個數不相等，不跳');
});

test('資料路徑分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('co', 'datapath', page.frames).map(f => f.label), [
    '擷取：從位址 0 拿出指令 lw x5, 100(x0)，PC 加 4',
    '解碼：這是 lw，讀出 x0 = 0，立即值 100',
    '執行：ALU 算位址 0 + 100 = 100',
    '記憶體：讀位址 100，拿到 5',
    '寫回：把 5 寫進 x5',
  ]);
});
