// tests/classroom-proof.test.js（node --test）：離散數學小教室「證明的三種走法」頁的沙盒、分格圖與範例程式
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.proof;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('證明沙盒：挑走法回到第一步，下一步往下走，走完再按停在最後一步', () => {
  assert.deepStrictEqual([box.init().method, box.init().step], ['direct', 0]);
  const three = run(['contradiction', 'next', 'next']);
  assert.deepStrictEqual([three.method, three.step], ['contradiction', 2]);
  assert.strictEqual(run(['next', 'next', 'contrapositive']).step, 0);
  const end = run(['next', 'next', 'next', 'next', 'next']);
  assert.strictEqual(end.step, 3);
  assert.match(box.label('next', end), /直接證明走完了/);
});

test('證明沙盒：說明寫是哪一種走法的第幾步', () => {
  assert.match(box.label('contrapositive', run(['contrapositive'])), /^證逆反命題，第 1 步：逆反命題是「n 是奇數 → n² 是奇數」/);
  assert.match(box.label('next', run(['contradiction', 'next', 'next', 'next'])), /^反證法，第 4 步：.*矛盾/);
});

test('證明分格圖：四格把證逆反命題從第一步走到最後一步', () => {
  const frames = CR.replay('discrete', 'proof', page.frames);
  assert.deepStrictEqual(frames.map(f => [f.state.method, f.state.step]), [['contrapositive', 0], ['contrapositive', 1], ['contrapositive', 2], ['contrapositive', 3]]);
});

test('證明頁：n² + n + 41 在 0 到 39 都是質數、40 不是，跟範例程式的輸出和常見誤解寫的一樣', () => {
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d += 1) if (n % d === 0) return false; return true; };
  let n = 0; while (isPrime(n * n + n + 41)) n += 1;
  assert.strictEqual(n, 40);
  assert.strictEqual(40 * 40 + 40 + 41, 41 * 41);
  assert.match(page.code.output, /fails at n = 40$/);
  assert.match(page.traps[0].right, /0 到 39.*n = 40/);
});
