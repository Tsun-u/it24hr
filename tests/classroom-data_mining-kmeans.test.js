// tests/classroom-data_mining-kmeans.test.js（node --test）：資料探勘小教室「分群：k-means」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.kmeans;
const box = page.sandbox;
const { POINTS, STARTS, far2, nearest, means, spread } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} 應該是 ${b}`);
const two = (v) => (Math.round(v * 100) / 100).toFixed(2);

test('k-means 沙盒：指派和搬中心要輪流做；分 2 群走兩輪，第三次指派沒有點換群就結束', () => {
  const steps = ['assign', 'move', 'assign', 'move', 'assign'];
  const states = steps.map((_, k) => run(steps.slice(0, k + 1)));
  assert.deepStrictEqual(states.map(s => s.phase), ['assigned', 'moved', 'assigned', 'moved', 'done']);
  assert.deepStrictEqual(states.map(s => s.changed), [8, 8, 2, 2, 0]);
  assert.deepStrictEqual(states[0].groups, [0, 0, 1, 1, 1, 1, 1, 1]);
  assert.deepStrictEqual(states[4].groups, [0, 0, 0, 0, 1, 1, 1, 1]);
  assert.deepStrictEqual(states[4].centers, [[2, 2], [7, 5]]);
  assert.strictEqual(run(['move']).error, 'needAssign');
  assert.strictEqual(run(['assign', 'assign']).error, 'needMove');
  assert.strictEqual(run(['assign', 'move', 'move']).error, 'needAssign');
  assert.strictEqual(run([...steps, 'assign']).error, 'done'); assert.strictEqual(run([...steps, 'move']).error, 'done');
  assert.deepStrictEqual(run(['assign', 'move', 'start']), box.init());
  for (const key of ['needMove', 'needAssign', 'done']) assert.ok(box.errors[key]);
});

test('k-means：每一步的距離平方和只會變小或不變；每次指派都沒有平手（四種語言才會一致）', () => {
  for (const k of [2, 3]) {
    let centers = STARTS[k]; let groups = null; const totals = [];
    for (let round = 0; round < 6; round += 1) {
      for (const p of POINTS) { const far = centers.map(c => far2(p, c)).sort((a, b) => a - b); assert.ok(far[1] - far[0] > 1e-9, `分 ${k} 群：${p} 到兩個中心一樣近`); }
      const next = nearest(centers); totals.push(spread(centers, next));
      if (groups && next.join() === groups.join()) break;
      groups = next; centers = means(groups, k); totals.push(spread(centers, groups));
    }
    for (let i = 1; i < totals.length; i += 1) assert.ok(totals[i] <= totals[i - 1] + 1e-9, `分 ${k} 群：${totals}`);
    if (k === 2) assert.deepStrictEqual(totals.map(two), ['64.00', '41.33', '21.78', '8.00', '8.00']);
    if (k === 3) assert.deepStrictEqual(totals.map(two), ['20.00', '6.00', '6.00']);
  }
});

test('k-means 沙盒：分 3 群會把左下那一團切成兩半', () => {
  const done = run([['k', 3], 'assign', 'move', 'assign']);
  assert.strictEqual(done.phase, 'done');
  assert.deepStrictEqual(done.groups, [0, 0, 1, 1, 2, 2, 2, 2]);
  assert.deepStrictEqual(done.centers, [[1.5, 1.5], [2.5, 2.5], [7, 5]]);
});

test('k-means 分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'kmeans', page.frames).map(f => f.label), [
    '還沒分：先隨便放 2 個中心\n中心：(1, 1)、(4, 3)\n接下來：讓每個點歸給最近的中心',
    '第 1 輪・指派：每個點歸給最近的中心\n藍 2 個、橘 6 個\n離中心的距離平方加起來：64',
    '第 1 輪・搬中心：搬到這一群的平均\n中心：(1.5, 1.5)、(5.5, 4.17)\n離中心的距離平方加起來：41.33',
    '第 2 輪・指派：每個點歸給最近的中心\n藍 4 個、橘 4 個\n離中心的距離平方加起來：21.78',
    '第 2 輪・搬中心：搬到這一群的平均\n中心：(2, 2)、(7, 5)\n離中心的距離平方加起來：8',
    '第 3 輪・指派：每個點歸給最近的中心\n藍 4 個、橘 4 個\n沒有點換群，分完了',
  ]);
});

test('k-means 的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([far2([2, 3], [1, 1]), far2([2, 3], [4, 3])], [5, 4]);                               // 例題 1
  assert.deepStrictEqual(means([0, 0, 1, 1, 1, 1, 1, 1], 2)[0], [1.5, 1.5]);                                  // 例題 2
  near(means([0, 0, 1, 1, 1, 1, 1, 1], 2)[1][0], 5.5); assert.strictEqual(two(means([0, 0, 1, 1, 1, 1, 1, 1], 2)[1][1]), '4.17');
  assert.strictEqual(spread([[2, 2], [7, 5]], [0, 0, 0, 0, 1, 1, 1, 1]), 8);                                  // 例題 3
  assert.strictEqual(spread(STARTS[2], nearest(STARTS[2])), 64);
  assert.deepStrictEqual([far2([4, 4], [2, 2]), far2([4, 4], [7, 5])], [8, 10]);                              // 試試看 1
  assert.deepStrictEqual([(1 + 2 + 6) / 3, (1 + 3 + 2) / 3], [3, 2]);                                         // 試試看 2
  assert.strictEqual(page.code.output, 'round 1: (1.50, 1.50) (5.50, 4.17)\nround 2: (2.00, 2.00) (7.00, 5.00)\nround 3: no change\nsizes: 4 4');
  assert.strictEqual(page.tryit[0].extends, 'review');
});
