// tests/classroom-basics.test.js（node --test）：計算機概論小教室「電腦怎麼做一件事」頁的販賣機沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.basics;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('販賣機沙盒：投 50 元買 25 元的紅茶，找 25 元、金額歸零，跟開場說的一樣', () => {
  const s = run(['c50', 'tea']);
  assert.strictEqual(s.process, '50 − 25 = 25');
  assert.strictEqual(s.output, '紅茶、25 元');
  assert.strictEqual(s.credit, 0);
});

test('販賣機沙盒：錢不夠先不賣，投過的錢還記著，補足就買得到', () => {
  const short = run(['c10', 'coffee']);
  assert.strictEqual(short.last.kind, 'short');
  assert.strictEqual(short.last.lack, 25);
  assert.strictEqual(short.credit, 10);
  assert.strictEqual(box.label('tea', run(['tea'])), '還沒投錢，先不賣');
  assert.strictEqual(run(['c10', 'coffee', 'c50', 'coffee']).last.change, 25);
});

test('販賣機沙盒：退幣退回全部金額；沒有投過錢就不用退', () => {
  const s = run(['c50', 'c10', 'back']);
  assert.strictEqual(s.output, '吐出 60 元');
  assert.strictEqual(s.credit, 0);
  assert.strictEqual(box.label('back', run(['back'])), '沒有投過錢，不用退');
});

test('販賣機分格圖：四格的圖說照順序走一遍', () => {
  assert.deepStrictEqual(CR.replay('intro', 'basics', page.frames).map(f => f.label), [
    '投進 10 元\n記住：現在總共 10 元',
    '還差 15 元，先不賣\n投過的 10 元還記著',
    '投進 50 元\n記住：現在總共 60 元',
    '掉出紅茶，找 35 元\n賣完了，金額歸零',
  ]);
});
