// tests/classroom-performance.test.js（node --test）：計算機組織小教室「效能與 Amdahl 定律」頁的通勤情境沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.co.performance;
const box = page.sandbox;
const say = (op) => box.label(op, box.apply(box.init(), op));
const times = (op) => Number(say(op).match(/= ([\d.]+) 倍/)[1]);

test('效能沙盒：每種情境只看最後按的那一顆，不會累加', () => {
  const s = ['ride2', 'walk2', 'ride4'].reduce((state, op) => box.apply(state, op), box.init());
  assert.deepStrictEqual(s, { key: 'ride4', error: null });
});

test('效能沙盒：五種情境的倍數跟 Amdahl 定律算的一樣，也跟範例程式印的一樣', () => {
  const amdahl = (f, k) => 1 / ((1 - f) + f / k);
  const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-12, `${x} 和 ${y} 差太多`);   // 浮點數不用 === 比
  close(times('ride2'), amdahl(40 / 60, 2));
  close(times('ride4'), amdahl(40 / 60, 4));
  close(times('walk2'), amdahl(20 / 60, 2));
  assert.strictEqual(times('ride0'), 3);
  assert.strictEqual(times('walk0'), 1.5);
  const f2 = (n) => n.toFixed(2);
  assert.strictEqual(page.code.output, `ride x2 -> ${f2(times('ride2'))} / ride x4 -> ${f2(times('ride4'))} / walk x2 -> ${f2(times('walk2'))} / limit -> ${f2(times('ride0'))} / cpu time -> 1.00 s`);
});

test('效能頁用途和常見誤解裡的數字：九成可以平行時八核心約 4.7 倍、上限 10 倍；佔一成的部分上限 1.11 倍', () => {
  assert.strictEqual((1 / (0.1 + 0.9 / 8)).toFixed(1), '4.7');
  assert.strictEqual(Math.round(1 / (1 - 0.9)), 10);
  assert.strictEqual((1 / (1 - 0.1)).toFixed(2), '1.11');
  assert.ok(page.uses.some(u => u.includes('4.7 倍')) && page.traps.some(t => t.right.includes('1.11 倍')));
});

test('效能分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('co', 'performance', page.frames).map(f => f.label), [
    '搭車快 2 倍：40 分變 20 分，加上走路 20 分，一共 40 分\n整體快 60 ÷ 40 = 1.5 倍',
    '搭車快 4 倍：40 分變 10 分，加上走路 20 分，一共 30 分\n整體快 60 ÷ 30 = 2 倍',
    '搭車不花時間：只剩走路 20 分\n整體快 60 ÷ 20 = 3 倍，加速搭車最多就是這樣',
    '走路快 2 倍：20 分變 10 分，加上搭車 40 分，一共 50 分\n整體快 60 ÷ 50 = 1.2 倍',
    '走路不花時間：只剩搭車 40 分\n整體快 60 ÷ 40 = 1.5 倍，加速走路最多就是這樣',
  ]);
});
