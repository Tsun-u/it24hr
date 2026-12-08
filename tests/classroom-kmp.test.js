// tests/classroom-kmp.test.js（node --test）：KMP 頁講義裡寫到的數字和例子都算得出來
const test = require('node:test'); const assert = require('node:assert');
const page = require('../classroom/algorithms/kmp.js');

const buildFail = (p) => {
  const fail = Array(p.length).fill(0); let matched = 0;
  for (let i = 1; i < p.length; i++) {
    while (matched > 0 && p[i] !== p[matched]) matched = fail[matched - 1];
    if (p[i] === p[matched]) matched += 1;
    fail[i] = matched;
  }
  return fail;
};
// 按 keys 的時候門在第幾個鍵打開（沒開是 0）；back 決定對不上的時候 matched 退到哪裡
const opensAt = (keys, password, back) => {
  const fail = buildFail(password); let matched = 0;
  for (let i = 0; i < keys.length; i++) {
    while (matched > 0 && keys[i] !== password[matched]) matched = back(matched, fail);
    if (keys[i] === password[matched]) matched += 1;
    if (matched === password.length) return i + 1;
  }
  return 0;
};
const kmp = (matched, fail) => fail[matched - 1];
const digits = (s) => [...s].map(Number);
const has = (keys, password) => keys.join('').includes(password.join(''));

test('開場和總結：密碼 1213 的失敗函數是 0、0、1、0，按 1 2 1 2 1 3 在第 6 個鍵打開', () => {
  assert.deepStrictEqual(buildFail(digits('1213')), [0, 0, 1, 0]);
  assert.strictEqual(opensAt(digits('121213'), digits('1213'), kmp), 6);
  assert.ok(page.concept[3].includes('0、0、1、0'));
});

test('複習和常見誤解：按錯就歸零的寫法，1 2 1 2 1 3 不會開', () => {
  assert.strictEqual(opensAt(digits('121213'), digits('1213'), () => 0), 0);
});

test('常見誤解：減 1 的寫法在 1 2 2 1 3 會開門，那一串裡沒有 1213', () => {
  const keys = digits('12213'), password = digits('1213');
  assert.ok(!has(keys, password));
  assert.ok(opensAt(keys, password, (matched) => matched - 1) > 0);
  assert.strictEqual(opensAt(keys, password, kmp), 0);
});

test('常見誤解：密碼 1112 按了 1 1 1 再按 3，要從 3 一路退到 0', () => {
  const fail = buildFail(digits('1112'));
  assert.deepStrictEqual(fail, [0, 1, 2, 0]);
  const path = []; let matched = 3;
  while (matched > 0) { matched = fail[matched - 1]; path.push(matched); }   // 3 跟 1 永遠對不上，每一層都要再退
  assert.deepStrictEqual(path, [2, 1, 0]);
});

test('KMP 跟直接找的結果一樣：所有長度 7 以內、只用 1 2 3 的按鍵', () => {
  const password = digits('1213');
  const all = (n) => (n === 0 ? [[]] : all(n - 1).flatMap(k => [1, 2, 3].map(d => [...k, d])));
  for (let n = 4; n <= 7; n++) for (const keys of all(n)) assert.strictEqual(opensAt(keys, password, kmp) > 0, has(keys, password), keys.join(''));
});

test('追蹤器的兩組輸入：40 步以內，印出門在第幾個鍵打開', () => {
  const runs = page.trace.runs;
  assert.strictEqual(runs['1 2 1 2 1 3'].at(-1).out, '6\n');
  assert.strictEqual(runs['1 1 2 1 3 2'].at(-1).out, '5\n');
  assert.strictEqual(opensAt(digits('112132'), digits('1213'), kmp), 5);
  for (const steps of Object.values(runs)) assert.ok(steps.length <= 40);
});

test('實作：1212131213 裡的 1213 從第 2 格和第 6 格開始', () => {
  const text = '1212131213', found = [];
  for (let at = text.indexOf('1213'); at !== -1; at = text.indexOf('1213', at + 1)) found.push(at);
  assert.strictEqual(found.join(' '), page.code.output);
});

test('跑幾步：一百萬字找一千字，KMP 不超過 2002000 次', () => {
  assert.strictEqual(2 * 1000000 + 2 * 1000, 2002000);
  assert.strictEqual(1000000 * 1000, 1e9);
  assert.ok(page.cost.note.text.includes('2 × 1000000 + 2 × 1000 = 2002000'));
});

test('試試看：1 2 1 2 3 的表、歸零和 fail[matched] 都不會開門、逐格重對 36 次', () => {
  assert.strictEqual(buildFail(digits('12123')).join(' '), page.tryit[0].output);
  const keys = digits('121213'), password = digits('1213');
  assert.strictEqual(opensAt(keys, password, () => 0), 0);
  assert.strictEqual(opensAt(keys, password, (matched, fail) => fail[matched]), 0);
  assert.strictEqual(opensAt(keys, password, (matched) => matched - 1), 6);
  assert.strictEqual((12 - 4 + 1) * 4, 36);
  assert.strictEqual(page.tryit[2].output, '36');
});

test('課外補充：1 2 1 2 1 2 的表是 0、0、1、2、3、4，是「1 2」重複 3 次', () => {
  const fail = buildFail(digits('121212'));
  assert.deepStrictEqual(fail, [0, 0, 1, 2, 3, 4]);
  assert.strictEqual(6 - fail[5], 2);
  assert.strictEqual(6 % 2, 0);
});
