// tests/classroom-pipeline.test.js（node --test）：計算機組織小教室「管線」頁的兩種做法沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.co.pipeline;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const last = (ops) => box.label(ops[ops.length - 1], run(ops));

test('管線沙盒：一次只做一道要 15 拍、管線要 7 拍；做完再按是「做完了」，拍數不變', () => {
  assert.strictEqual(run(['finish']).cycle, 15);
  assert.strictEqual(run(['switch', 'finish']).cycle, 7);
  const again = run(['switch', 'finish', 'tick']);
  assert.strictEqual(again.error, 'done');
  assert.strictEqual(again.cycle, 7);
  assert.strictEqual(page.code.output, 'single: 15 cycles / pipeline: 7 cycles / speedup: 2.14 / 100000 instructions: 5.00');
  assert.strictEqual((100000 * 5 / (5 + 100000 - 1)).toFixed(2), '5.00');
});

test('管線沙盒：管線的第 5 拍五站裡有三站在忙，指令 1 在寫回；一次只做一道時每一拍只有一道', () => {
  assert.strictEqual(last(['switch', 'tick', 'tick', 'tick', 'tick', 'tick']), '第 5 拍：指令 1 寫回、指令 2 記憶體、指令 3 執行');
  assert.strictEqual(last(['tick', 'tick', 'tick', 'tick', 'tick', 'tick']), '第 6 拍：指令 2 擷取');
  assert.strictEqual(last(['switch', ...Array(7).fill('tick')]), '第 7 拍：指令 3 寫回\n三道指令都做完了，一共 7 拍');
  assert.strictEqual((15 / 7).toFixed(2), '2.14');
});

test('管線沙盒：換做法會從第 0 拍重新開始', () => {
  assert.deepStrictEqual(run(['tick', 'tick', 'switch']), { mode: 'pipe', cycle: 0, error: null });
  assert.deepStrictEqual(run(['switch', 'finish', 'switch']), { mode: 'single', cycle: 0, error: null });
});

test('管線分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('co', 'pipeline', page.frames).map(f => f.label), [
    '一次只做一道：每道指令走完五站，下一道才開始\n3 道指令 × 5 拍 = 15 拍',
    '換成管線：五站可以同時各做一道指令，從頭開始',
    '第 1 拍：指令 1 擷取',
    '第 2 拍：指令 1 解碼、指令 2 擷取',
    '管線：第 5 拍指令 1 做完，之後每一拍做完一道\n5 + 2 = 7 拍，比一次做一道的 15 拍快約 2.1 倍',
  ]);
});
