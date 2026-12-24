// tests/classroom-csp.test.js（node --test）：人工智慧概論小教室「限制滿足問題」頁的班表沙盒、分格圖、前後測的答案
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.csp;
const box = page.sandbox;
const { CAN, WAYS } = page.shifts;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
// 每一天可以來的人 → 所有「一人一天」的排法
const solutions = (can, used = []) => (used.length === can.length ? [used] : can[used.length].filter(p => !used.includes(p)).flatMap(p => solutions(can, [...used, p])));

test('班表沙盒：照日期試 26 次、先填選項最少的試 5 次，排出來的都符合規定', () => {
  assert.deepStrictEqual(WAYS.map(w => w.steps.at(-1).tries), [26, 5]);
  for (const { steps } of WAYS) assert.ok(solutions(CAN).some(s => s.join() === steps.at(-1).shift.join()));
  assert.ok(page.concept.some(t => typeof t === 'string' && t.includes('試 26 次') && t.includes('只要 5 次')));
  const done = run(['run']);
  assert.match(box.label('run', done), /^第 26 次：.*\n五天都排好了$/);
  assert.strictEqual(run(['fill'], done).error, 'done');
  assert.deepStrictEqual([run(['swap'], done).way, run(['swap'], done).step], [1, 0]);
  assert.ok(box.errors.done);
});

test('班表分格圖：換成先填選項最少的，再填五次', () => {
  assert.deepStrictEqual(CR.replay('ai_intro', 'csp', page.frames).map(f => [f.state.way, f.state.step]), [[1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [1, 5]]);
});

test('班表頁的前後測：文字寫的題目排得出來，試試看的答案是唯一的', () => {
  const names = ['小安', '小柏', '小晴', '小杰'];
  const parse = (text, days) => days.map(d => { const part = text.split(d)[1].split(/[。，]/)[0]; return part.includes('四個人都可以') ? [0, 1, 2, 3] : names.flatMap((n, i) => (part.includes(n) ? [i] : [])); });
  assert.strictEqual(solutions(parse(page.review[0], ['週二', '週三', '週四'])).length, 1);
  const [first] = page.tryit, answers = solutions(parse(first.prompt.split('。').slice(1).join('。'), ['週二', '週三', '週四', '週五']));
  assert.deepStrictEqual([...new Set(answers.map(a => names[a[0]]))], [first.options[first.answer]]);
});
