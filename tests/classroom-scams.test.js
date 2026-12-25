// tests/classroom-scams.test.js（node --test）：資訊安全小教室「詐騙為什麼有效」頁的沙盒規則、分格圖與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.scams;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));
const LAST = page.STEPS.length - 1;
// 走到第 step 步：路上用了招數的句子都先認出來
const goTo = (step) => page.STEPS.slice(0, step).flatMap(({ signal }) => (signal ? [signal, 'go'] : ['go']));

test('電話沙盒：聽到用了招數的句子，要先認出來才能往下聽', () => {
  assert.strictEqual(run([...goTo(2), 'go']).error, 'name');
  assert.strictEqual(run([...goTo(2), 'urgent']).error, 'other');
  assert.strictEqual(run([...goTo(1), 'secret']).error, 'none');
  assert.deepStrictEqual(run(goTo(LAST)).named, ['secret', 'urgent', 'money']);
  assert.match(label([...goTo(2), 'secret']), /「要保密」/);
});

test('電話沙盒：每一步都停得下來，說得出守住了什麼、聽出了幾招', () => {
  for (let step = 0; step <= LAST; step++) for (const op of ['hang', 'tell']) {
    const s = run([...goTo(step), op]);
    assert.strictEqual(s.stopped, true);
    assert.strictEqual(s.step, step);
    assert.ok(label([...goTo(step), op]).endsWith(page.STEPS[step].kept));
  }
  assert.match(label([...goTo(LAST), 'hang']), /你聽出 3 招.*銀行/);
});

test('電話沙盒：請對方轉接 165 不算停下來；停下來之後不會再往前；每個錯誤都有說明', () => {
  assert.strictEqual(run(['go', 'transfer']).error, 'transfer');
  assert.strictEqual(run(['go', 'transfer']).stopped, false);
  assert.match(label(['go', 'transfer']), /先掛斷/);
  assert.strictEqual(run(['go', 'hang', 'go']).error, 'stopped');
  assert.strictEqual(run([...goTo(LAST), 'go']).error, 'last');
  for (const error of ['transfer', 'stopped', 'name', 'other', 'none', 'last']) assert.ok(box.errors[error]);
});

test('電話分格圖：三招都認出來，在交出去之前掛掉', () => {
  const s = run(page.frames);
  assert.ok(CR.replay('security', 'scams', page.frames).every(f => !f.state.error));
  assert.deepStrictEqual([s.named.length, s.stopped, page.STEPS[s.step].name], [3, true, '要帳戶']);
});

test('先猜猜看：答案是先掛掉再自己打 165，試試看的延伸題也一樣；引用的來源都在清單裡', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '先掛掉，再自己打 165 問');
  const next = page.tryit.find(q => q.extends === 'guess');
  assert.match(next.options[next.answer], /掛掉，自己打 165/);
  const cited = [...page.concept, ...page.traps, ...page.extra].flatMap(part => part.cite ?? []);
  assert.deepStrictEqual([...new Set(cited)].sort(), page.sources.map(s => s.id).sort());
});
