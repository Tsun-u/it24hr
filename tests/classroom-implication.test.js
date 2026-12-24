// tests/classroom-implication.test.js（node --test）：離散數學小教室「若 P 則 Q」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.implication;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('若 P 則 Q 沙盒：只有滿千卻沒拿到券那一種是 F', () => {
  assert.match(box.label('q', run(['q'])), /^滿千、沒拿到停車券：滿千卻沒拿到，P→Q 是 F\n逆反 ¬Q→¬P=F　逆命題 Q→P=T$/);
  assert.match(box.label('p', run(['q', 'p'])), /沒滿千、沒拿到停車券：前提沒成立，沒有違反，P→Q 是 T/);
  assert.match(box.label('p', run(['p', 'p'])), /滿千、拿到停車券：說好的有兌現，P→Q 是 T/);
});

test('若 P 則 Q 沙盒：開場那個情況（沒滿千、拿到券）原命題是 T、逆命題是 F', () => {
  assert.strictEqual(box.label('p', run(['p'])), '沒滿千、拿到停車券：前提沒成立，沒有違反，P→Q 是 T\n逆反 ¬Q→¬P=T　逆命題 Q→P=F');
});

test('若 P 則 Q 分格圖：四格把四種情況各走過一次，第三格是開場的情況', () => {
  const labels = CR.replay('discrete', 'implication', page.frames).map(f => f.label.split('：')[0]);
  assert.strictEqual(new Set(labels).size, 4);
  assert.strictEqual(labels[2], '沒滿千、拿到停車券');
});

test('若 P 則 Q 例題 1 的真值表跟範例程式的輸出一樣', () => {
  const column = (step) => step.line.slice(1).map(line => line.trim().split(/\s+/).pop());
  const [original, contrapositive] = page.examples[0].steps;
  assert.deepStrictEqual(column(original), ['T', 'F', 'T', 'T']);
  assert.deepStrictEqual(column(contrapositive), ['T', 'F', 'T', 'T']);
  const printed = page.code.output.split('\n').slice(0, 4).map(line => line.split(' -> ')[1].split(' '));
  assert.deepStrictEqual(printed.map(r => r[0]), ['T', 'F', 'T', 'T']);
  assert.deepStrictEqual(printed.map(r => r[1]), ['T', 'F', 'T', 'T']);
  assert.deepStrictEqual(printed.map(r => r[2]), ['T', 'T', 'F', 'T']);
});
