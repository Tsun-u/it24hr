// tests/classroom-expert_system.test.js（node --test）：人工智慧概論小教室「規則與專家系統」頁的推論沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.ai_intro.expert_system;
const box = page.sandbox;
const { FACTS, RULES, WAYS } = page.rules;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('專家系統沙盒：往上推三步、往下問十步，兩個方向最後都確定了同樣的事', () => {
  assert.deepStrictEqual(WAYS.map(w => w.steps.length), [3, 10]);
  const ends = WAYS.map(w => [...w.steps.at(-1).known].sort());
  assert.deepStrictEqual(ends[0], ends[1]);
  assert.deepStrictEqual(ends[0], [...FACTS, ...RULES.map(r => r.then)].sort());
  assert.ok(WAYS.every(w => w.steps.at(-1).doubt.length === 0));
  const done = run(['step', 'step', 'step']);
  assert.strictEqual(run(['step'], done).error, 'done');
  assert.strictEqual(run(['swap'], done).way, 1);
  assert.ok(box.errors.done);
});

test('往下問的順序跟範例程式一樣：Wi-Fi、網站、燈、鄰居', () => {
  const asked = WAYS[1].steps.map(s => s.text).filter(t => t.startsWith('問客人')).length;
  assert.strictEqual(asked, page.code.output.split('\n')[1].match(/\?/g).length);
  assert.deepStrictEqual(CR.replay('ai_intro', 'expert_system', page.frames).map(f => [f.state.way, f.state.step]), [[0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4]]);
});
