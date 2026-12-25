// tests/classroom-cia.test.js（node --test）：資訊安全小教室「資安在保護哪三件事」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.cia;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));

const goTo = (i) => Array(i).fill('next');

test('三要素沙盒：六件事都要選對才算答對，每一件都有平常怎麼防', () => {
  const hurt = page.LIST.map(e => e.hurt.join(''));
  assert.deepStrictEqual(hurt, ['c', 'i', 'a', 'ca', 'ia', 'cia']);
  page.LIST.forEach((e, i) => {
    const [head, guard] = label([...goTo(i), ...e.hurt, 'check']).split('\n');
    assert.match(head, /^答對了，/); assert.strictEqual(guard, e.guard);
  });
});

test('三要素沙盒：少選、多選各有說明；再按一次會取消；沒選不能對答案', () => {
  assert.match(label([...goTo(3), 'c', 'check']), /^還有一件也受傷了/);
  assert.match(label(['c', 'i', 'check']), /^有一件其實沒事/);
  assert.deepStrictEqual(run(['c', 'c']).picked, []);
  assert.strictEqual(run(['check']).error, 'empty');
  assert.strictEqual(run(['c', 'check', 'i']).error, 'done');
  assert.strictEqual(run(goTo(page.LIST.length)).at, 0);
  assert.ok(CR.replay('security', 'cia', page.frames).filter(f => f.op === 'check').every(f => f.label.startsWith('答對了')));
});

test('先猜猜看：答案、四句說明都在；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '算，要用的時候用不到，也是出事');
  assert.ok(page.guess.why.length === 4 && page.guess.why.every(Boolean));
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
