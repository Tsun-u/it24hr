// tests/classroom-max_flow.test.js（node --test）：網路流頁的沙盒規則、分格圖，以及講義裡寫到的數字
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = require('../classroom/algorithms/max_flow.js');
const box = page.sandbox;
const play = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const BASE = [3, 2, 2, 2, 2];
// 所有圍法（場館一定在圈裡、車站一定在圈外）裡最小的寬度
const minCut = (caps) => Math.min(...[[], ['A'], ['B'], ['A', 'B']].map(extra => box.cutWidth(caps, ['S', ...extra])));

test('分格圖：三條路線送到 2、3、4，第三條用到退回；第四次找不到，隔開的是進車站的兩條路', () => {
  const frames = CR.replay('algorithms', 'max_flow', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.flow.join('')), ['20202', '30212', '31122', '31122']);
  assert.deepStrictEqual(frames.map(f => f.label), [
    '場館→甲、甲→乙、乙→車站：多送 2，一共 2',
    '場館→甲、甲→車站：多送 1，一共 3',
    '場館→乙、退回甲→乙的 1、甲→車站：多送 1，一共 4',
    '找不到路線了。甲→車站、乙→車站都滿了，寬度 2 + 2 = 4，就是上限',
  ]);
  assert.deepStrictEqual(frames[3].state.stuck, { reach: ['S', 'B', 'A'], cut: [3, 4] });
});

test('每一步都守規則：不超過寬度、甲和乙進出相等', () => {
  let s = box.init();
  for (const op of ['path', 'path', 'path', 'path', 'widenBT', 'path', 'path']) {
    s = box.apply(s, op);
    s.flow.forEach((f, k) => assert.ok(f >= 0 && f <= s.caps[k]));
    assert.strictEqual(s.flow[0], s.flow[2] + s.flow[3]);              // 甲：場館→甲 = 甲→乙 + 甲→車站
    assert.strictEqual(s.flow[1] + s.flow[2], s.flow[4]);              // 乙：場館→乙 + 甲→乙 = 乙→車站
  }
});

test('最大流等於最小割：原本 4，拓寬場館→甲還是 4，拓寬乙→車站變 5、再拓寬一次還是 5', () => {
  for (const caps of [BASE, [4, 2, 2, 2, 2], [3, 2, 2, 2, 3], [3, 2, 2, 2, 4]]) assert.strictEqual(box.maxFlow(caps), minCut(caps));
  assert.deepStrictEqual([BASE, [4, 2, 2, 2, 2], [3, 2, 2, 2, 3], [3, 2, 2, 2, 4]].map(box.maxFlow), [4, 4, 5, 5]);
  assert.strictEqual(page.code.output, '4 4 5');
});

test('怎麼算：四種圍法是 5、6、5、4', () => {
  assert.deepStrictEqual([['S'], ['S', 'A'], ['S', 'B'], ['S', 'A', 'B']].map(inside => box.cutWidth(BASE, inside)), [5, 6, 5, 4]);
  assert.ok(page.howto[0].code.includes('= 6') && page.howto[0].note.includes('最小的是 4'));
  assert.strictEqual(BASE.reduce((a, b) => a + b), 11);
});

test('複習和常見誤解：不退回的話，前兩條路線排完就找不到路線了，停在 3', () => {
  const s = play(['path', 'path']);
  assert.strictEqual(s.flow[0] + s.flow[1], 3);
  const needsBack = box.findPath(s.caps, s.flow).some(move => move.back);
  assert.ok(needsBack);                                                // 下一條路線一定要用到退回
  // 只走往前的空位：場館→甲滿了，場館→乙走到乙以後，乙→車站也滿了
  assert.strictEqual(s.caps[0] - s.flow[0], 0);
  assert.strictEqual(s.caps[4] - s.flow[4], 0);
});

test('沙盒：拓寬場館→甲沒有多送；拓寬乙→車站多送 1，最窄的那一關換成場館出來的兩條路', () => {
  const sa = play(['path', 'path', 'path', 'path', 'widenSA', 'path']);
  assert.strictEqual(sa.flow.join(''), '31122');
  assert.deepStrictEqual(sa.stuck.cut, [3, 4]);
  const bt = play(['path', 'path', 'path', 'path', 'widenBT', 'path', 'path']);
  assert.strictEqual(bt.flow.join(''), '32123');
  assert.deepStrictEqual(bt.stuck.cut, [0, 1]);
  assert.strictEqual(box.label('path', bt), '找不到路線了。場館→甲、場館→乙都滿了，寬度 3 + 2 = 5，就是上限');
});

test('沙盒：只能拓寬一條路，先拓寬再找路線也可以', () => {
  assert.strictEqual(play(['widenSA', 'widenBT']).error, 'budget');
  assert.strictEqual(play(['widenBT', 'widenBT']).error, 'budget');
  assert.strictEqual(box.label('widenBT', play(['widenBT'])), '乙→車站從 2 拓寬成 3。再按「找一條路線」看看有沒有多送');
  const s = play(['widenBT', 'path', 'path', 'path', 'path']);
  assert.strictEqual(s.flow[0] + s.flow[1], 5);
});

test('試試看：最少的一段是 1、送兩次以後可以退 2、圍場館和甲是 6', () => {
  assert.strictEqual(3 + Math.min(2, 2, 1), 4);
  assert.strictEqual(page.tryit[0].output, '4');
  assert.strictEqual(page.tryit[1].output, '0 2');
  assert.strictEqual(String(box.cutWidth(BASE, ['S', 'A'])), page.tryit[2].output);
});
