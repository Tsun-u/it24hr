// tests/classroom-scams.test.js（node --test）：資訊安全小教室「詐騙為什麼有效」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.scams;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));
const goTo = (step) => Array(step).fill('go');
const LAST = page.STEPS.length - 1;

test('電話沙盒：一路照著做，保密、很急、要帳戶三個訊號依序出現', () => {
  assert.deepStrictEqual(page.seen(run(goTo(1))), []);
  assert.deepStrictEqual(page.seen(run(goTo(2))), ['secret']);
  assert.deepStrictEqual(page.seen(run(goTo(3))), ['secret', 'urgent']);
  assert.deepStrictEqual(page.seen(run(goTo(4))), ['secret', 'urgent', 'money']);
});

test('電話沙盒：每一步都停得下來，兩種停法都說得出守住了什麼', () => {
  for (let step = 0; step <= LAST; step++) for (const op of ['hang', 'tell']) {
    const s = run([...goTo(step), op]);
    assert.strictEqual(s.stopped, true);
    assert.strictEqual(s.step, step);
    assert.ok(label([...goTo(step), op]).endsWith(page.STEPS[step].kept));
  }
  assert.match(label([...goTo(LAST), 'hang']), /銀行/);
});

test('電話沙盒：請對方轉接 165 不算停下來，要先掛斷', () => {
  const s = run(['go', 'transfer']);
  assert.strictEqual(s.error, 'transfer');
  assert.strictEqual(s.stopped, false);
  assert.strictEqual(s.step, 1);
  assert.match(label(['go', 'transfer']), /先掛斷/);
});

test('電話沙盒：停下來之後不會再往前，重新接一次回到第一步；走到底會提醒', () => {
  assert.strictEqual(run(['go', 'hang', 'go']).error, 'stopped');
  assert.strictEqual(run(['go', 'hang', 'go']).step, 1);
  assert.deepStrictEqual(run(['go', 'hang', 'again']), { ...box.init(), last: { op: 'again' } });
  assert.strictEqual(run(goTo(LAST + 1)).error, 'last');
  for (const error of ['transfer', 'stopped', 'last']) assert.ok(box.errors[error]);
});

test('電話分格圖：六格走到對方要帳戶，在交出去之前停下來', () => {
  const frames = CR.replay('security', 'scams', page.frames);
  assert.deepStrictEqual(frames.map(f => f.label.split('\n')[0]), [
    '他說證件被冒用，要幫你把電話轉給警察', '他說案件不能講，連家人都要瞞著', '電話沒掛，轉過去接的可能是他的同夥',
    '他說今天不處理，後果更嚴重', '他要你交出金融卡和密碼，讓他們保管', '停下來了，換你打給真的 165',
  ]);
  assert.strictEqual(page.STEPS[run(page.frames).step].name, '要帳戶');
});

test('先猜猜看：答案是先掛掉再自己打 165，試試看的延伸題也一樣；引用的來源都在清單裡', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '先掛掉，再自己打 165 問');
  const next = page.tryit.find(q => q.extends === 'guess');
  assert.match(next.options[next.answer], /掛掉，自己打 165/);
  const cited = [...page.concept, ...page.traps, ...page.extra].flatMap(part => part.cite ?? []);
  assert.deepStrictEqual([...new Set(cited)].sort(), page.sources.map(s => s.id).sort());
});
