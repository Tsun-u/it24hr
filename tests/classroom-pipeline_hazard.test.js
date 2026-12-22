// tests/classroom-pipeline_hazard.test.js（node --test）：計算機組織小教室「管線危障」頁的五個情境沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.co.pipeline_hazard;
const box = page.sandbox;
const say = (op) => box.label(op, box.apply(box.init(), op));

// 頁面假設的管線規則，獨立再算一次：每道指令的解碼站在第幾拍（暫存器同一拍先寫後讀；有前饋時 lw 的資料要到記憶體站）
function decodeTimes(program, forwarding) {
  const decode = [];
  program.forEach(([name, rd, sources], i) => {
    let when = i ? decode[i - 1] + 1 : 2;
    for (const reg of sources) for (let j = i - 1; j >= 0; j--) if (reg !== 0 && program[j][1] === reg) {
      when = Math.max(when, decode[j] + (!forwarding ? 3 : program[j][0] === 'lw' ? 2 : 1)); break;
    }
    decode.push(when);
  });
  return decode;
}
const total = (program, forwarding) => decodeTimes(program, forwarding).pop() + 3;

test('危障沙盒：兩道指令的情境，說明裡等幾拍跟照規則算的一樣', () => {
  const addSub = [['add', 5, [6, 7]], ['sub', 8, [5, 9]]], lwSub = [['lw', 5, [0]], ['sub', 8, [5, 9]]];
  assert.strictEqual(total(addSub, false) - 6, 2); assert.match(say('stall'), /多花 2 拍/);
  assert.strictEqual(total(addSub, true) - 6, 0); assert.match(say('forward'), /一拍都不用等/);
  assert.strictEqual(total(lwSub, true) - 6, 1); assert.match(say('load'), /也要等 1 拍/);
});

test('危障沙盒：不處理時 sub 讀到舊的 x5 算出 -4，處理之後是 11', () => {
  const x6 = 10, x7 = 5, x9 = 4, oldX5 = 0;
  assert.strictEqual(oldX5 - x9, -4); assert.match(say('ignore'), /0 - 4 = -4/);
  assert.strictEqual(x6 + x7 - x9, 11); assert.match(say('stall'), /15 - 4 = 11/);
});

test('危障頁的範例程式：第三頁的四道指令沒有相依 8 拍、不前饋 12 拍、有前饋 9 拍', () => {
  const program = [['lw', 5, [0]], ['lw', 6, [0]], ['add', 7, [5, 6]], ['sw', 0, [7, 0]]];
  assert.deepStrictEqual(decodeTimes(program, true), [2, 3, 5, 6]);
  assert.deepStrictEqual(decodeTimes(program, false), [2, 3, 6, 9]);
  assert.strictEqual(page.code.output, `no hazards: ${5 + program.length - 1} cycles / without forwarding: ${total(program, false)} cycles / with forwarding: ${total(program, true)} cycles`);
});

test('危障分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('co', 'pipeline_hazard', page.frames).map(f => f.label), [
    '不處理：sub 第 3 拍去讀 x5，add 要到第 5 拍才寫進去\nsub 讀到舊的 0，算出 0 - 4 = -4，答案錯了',
    '暫停：讓 sub 等 2 拍，第 5 拍 add 寫進 x5 之後才讀\n答案對了（15 - 4 = 11），但多花 2 拍',
    '前饋：add 第 3 拍就算出 15，第 4 拍直接送進 sub 的 ALU，不等它寫回\n答案對，一拍都不用等',
    '前一道換成 lw：資料第 4 拍才從記憶體讀出來，sub 的執行站最快第 5 拍\n就算有前饋，也要等 1 拍',
    '分支：beq 第 3 拍才知道要跳，後面兩道已經先抓進來了\n丟掉這兩道，從要跳去的地方重新抓，浪費 2 拍',
  ]);
});
