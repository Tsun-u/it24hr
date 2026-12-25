// tests/classroom-cia.test.js（node --test）：資訊安全小教室「資安在保護哪三件事」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.cia;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

test('三要素沙盒：六件事各傷到哪幾個', () => {
  const hurt = Object.fromEntries(box.ops.map(({ op }) => [op, label([op]).split('\n')[0].split('傷到')[1]]));
  assert.deepStrictEqual(hurt, { peek: '機密性', tamper: '完整性', down: '可用性', usb: '機密性、可用性', ransom: '完整性、可用性', leak: '三件都有' });
});

test('三要素沙盒：每一件事都有平常怎麼防；分格圖走過六件事', () => {
  for (const { op } of box.ops) assert.ok(label([op]).split('\n')[1]);
  assert.deepStrictEqual([...page.frames].sort(), box.ops.map(o => o.op).sort());
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '算，要用的時候用不到，也是出事');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
