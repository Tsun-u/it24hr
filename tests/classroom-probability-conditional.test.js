// tests/classroom-probability-conditional.test.js（node --test）：機率統計小教室「條件機率與獨立」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.probability.conditional;
const box = page.sandbox;
const { FAMILIES, KNOW, count } = page.math;

test('條件機率沙盒：每個條件劃掉之後剩幾種、兩個都是女生的佔幾種', () => {
  assert.strictEqual(FAMILIES.length, 4);
  assert.deepStrictEqual(Object.keys(KNOW).map(count), [{ left: 4, hit: 1 }, { left: 3, hit: 1 }, { left: 2, hit: 1 }, { left: 2, hit: 1 }, { left: 2, hit: 0 }]);
  assert.deepStrictEqual(box.init(), { know: 'none' });
  assert.deepStrictEqual(box.apply({ know: 'first' }, 'atleast'), { know: 'atleast' });
  assert.deepStrictEqual(box.apply({ know: 'first' }, 'start'), { know: 'none' });
  assert.deepStrictEqual(box.ops.map(o => o.op), Object.keys(KNOW));
});

test('條件機率分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('probability', 'conditional', page.frames).map(f => f.label), [
    '什麼都不知道：4 種都有可能\n其中兩個都是女生的有 1 種\n機率是 1 ÷ 4 = 0.25',
    '知道「至少一個是女生」：剩下 3 種\n其中兩個都是女生的有 1 種\n機率是 1 ÷ 3 ≈ 0.333',
    '知道「老大是女生」：剩下 2 種\n其中兩個都是女生的有 1 種\n機率是 1 ÷ 2 = 0.5',
    '知道「兩個性別一樣」：剩下 2 種\n其中兩個都是女生的有 1 種\n機率是 1 ÷ 2 = 0.5',
    '知道「老大是男生」：剩下 2 種\n其中兩個都是女生的有 0 種\n機率是 0 ÷ 2 = 0',
  ]);
});

test('條件機率的例題、試試看和範例程式的數字對得起來', () => {
  assert.strictEqual(4 * 3, 12); assert.strictEqual(52 * 51, 2652); assert.strictEqual(2652 / 12, 221); assert.strictEqual((1 / 221).toFixed(4), '0.0045');   // 例題 3
  const dice = [1, 2, 3, 4, 5, 6]; const even = dice.filter(d => d % 2 === 0); const high = dice.filter(d => d >= 5);
  assert.strictEqual(even.filter(d => high.includes(d)).length / 6, (even.length / 6) * (high.length / 6));   // 例題 4：獨立
  const three = []; for (const a of 'BG') for (const b of 'BG') for (const c of 'BG') three.push(a + b + c);
  assert.deepStrictEqual([three.filter(f => f.includes('G')).length, three.filter(f => f[0] === 'G').length], [7, 4]);   // 試試看 1
  assert.strictEqual((3 / 5) * (2 / 4), 0.3);                                                                 // 試試看 2
  let x = 2026; const girl = () => { x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff; return (x >> 30) & 1; };
  let any = 0; let both = 0; for (let i = 0; i < 10000; i += 1) { const first = girl(); const second = girl(); if (first || second) { any += 1; if (first && second) both += 1; } }
  assert.strictEqual(page.code.output, `at least one girl: ${any}\nboth girls: ${both}\nratio: ${(both / any).toFixed(3)}`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
