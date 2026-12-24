// tests/classroom-euler_path.test.js（node --test）：離散數學小教室「一筆畫與尤拉路徑」頁的三張圖、路線、沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.discrete.euler_path;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { GRAPHS, degree, oddVertices, verdict, walked } = page.graphs;

test('一筆畫：三張圖的度數、奇數的點、判斷', () => {
  assert.deepStrictEqual([oddVertices(GRAPHS.kou), verdict(GRAPHS.kou)], [[], 'circuit']);
  assert.deepStrictEqual([oddVertices(GRAPHS.ri), verdict(GRAPHS.ri)], [['C', 'D'], 'path']);
  assert.deepStrictEqual([oddVertices(GRAPHS.tian), verdict(GRAPHS.tian)], [['B', 'D', 'F', 'H'], 'none']);
  assert.strictEqual(degree(GRAPHS.tian, 'E'), 4);
  assert.deepStrictEqual([GRAPHS.ri.edges.length, GRAPHS.tian.edges.length], [7, 12]);
});

test('一筆畫：路線每一步都沿著一條還沒走過的邊；口和日走完全部，田走到卡住', () => {
  for (const [id, g] of Object.entries(GRAPHS)) {
    const steps = g.route.length - 1, done = walked(g, steps);
    assert.ok(done.every(Boolean), `${id} 的路線有一步不是邊`);
    assert.strictEqual(new Set(done).size, steps, `${id} 的路線重複走了邊`);
  }
  assert.strictEqual(walked(GRAPHS.kou, 4).length, GRAPHS.kou.edges.length);
  assert.strictEqual(walked(GRAPHS.ri, 7).length, GRAPHS.ri.edges.length);
  // 田：走了 10 條，停的那個點（H）三條邊都走過，剩下 2 條
  const tian = GRAPHS.tian, done = walked(tian, 10), end = tian.route.at(-1);
  assert.strictEqual(done.length, 10);
  assert.ok(tian.edges.filter(e => e.includes(end)).every(e => done.includes(e)));
});

test('一筆畫：日字的路線從一個奇數的點出發，在另一個結束；口字回到出發的點', () => {
  assert.deepStrictEqual([GRAPHS.ri.route[0], GRAPHS.ri.route.at(-1)], ['C', 'D']);
  assert.strictEqual(GRAPHS.kou.route[0], GRAPHS.kou.route.at(-1));
});

test('一筆畫沙盒：挑圖時說奇數的點有幾個；走的時候說第幾步；走完或卡住各有一句', () => {
  assert.strictEqual(box.label('tian', run(['tian'])), '「田」：度數是奇數的點有 4 個（B、D、F、H）\n怎麼走都會剩下邊');
  assert.strictEqual(box.label('walk', run(['walk', 'walk'])), '第 2 步：A → B，走了 2／7 條邊');
  assert.strictEqual(box.label('walk', run(Array(7).fill('walk'))), '7 條邊都走過一次，停在 D。');
  assert.strictEqual(box.label('walk', run(['kou', ...Array(4).fill('walk')])), '4 條邊都走過一次，停在 A，回到出發的點。');
  assert.match(box.label('walk', run(['tian', ...Array(10).fill('walk')])), /^停在 H：它的邊都走過了，還剩 2 條邊走不到。/);
  assert.strictEqual(run(['tian', ...Array(12).fill('walk')]).step, 10);
});

test('一筆畫分格圖：七格把日字走完', () => {
  const frames = CR.replay('discrete', 'euler_path', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.step), [1, 2, 3, 4, 5, 6, 7]);
  assert.match(frames.at(-1).label, /^7 條邊都走過一次/);
});

test('一筆畫頁：範例程式的輸出跟三張圖的判斷一樣', () => {
  const line = (id) => `${id}: odd vertices ${oddVertices(GRAPHS[id]).length} -> ${verdict(GRAPHS[id])}`;
  assert.strictEqual(page.code.output, ['kou', 'ri', 'tian'].map(line).join('\n'));
});
