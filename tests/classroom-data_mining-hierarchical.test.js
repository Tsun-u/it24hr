// tests/classroom-data_mining-hierarchical.test.js（node --test）：資料探勘小教室「階層式分群與分幾群」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.hierarchical;
const box = page.sandbox;
const { VALUES, MERGES, JUMP_AFTER, between, groupsAfter } = page.math;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const show = (group) => group.map(i => VALUES[i]);

test('階層式分群：五次合併的對象和距離；每一次最近的那一對都只有一對（沒有平手）', () => {
  assert.deepStrictEqual(MERGES.map(m => [show(m.left), show(m.right), m.far]), [
    [[1], [2], 1], [[11], [13], 2], [[1, 2], [5], 3], [[1, 2, 5], [11, 13], 6], [[1, 2, 5, 11, 13], [20], 7],
  ]);
  for (let n = 0; n < MERGES.length; n += 1) {
    const groups = groupsAfter(n); const fars = [];
    for (let a = 0; a < groups.length; a += 1) for (let b = a + 1; b < groups.length; b += 1) fars.push(between(groups[a], groups[b]));
    fars.sort((x, y) => x - y); assert.strictEqual(fars[0], MERGES[n].far); assert.ok(fars.length < 2 || fars[1] > fars[0], `合併了 ${n} 次之後有兩對一樣近`);
  }
  assert.deepStrictEqual(groupsAfter(3).map(show), [[1, 2, 5], [11, 13], [20]]);
  assert.strictEqual(JUMP_AFTER, 3);   // 3 跳到 6 是最大的一步：合併三次（剩三群）之後停
});

test('階層式分群沙盒：合併和拆開到頭會說到頭了', () => {
  assert.deepStrictEqual(run(['merge', 'merge']), { merged: 2 });
  assert.deepStrictEqual(run(['merge', 'split']), { merged: 0 });
  assert.deepStrictEqual(run(['split']), { merged: 0, error: 'first' });
  assert.deepStrictEqual(run(['merge', 'merge', 'merge', 'merge', 'merge', 'merge']), { merged: 5, error: 'end' });
  assert.deepStrictEqual(run(['merge', 'merge', 'start']), { merged: 0 });
});

test('階層式分群分格圖：六格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'hierarchical', page.frames).map(f => f.label), [
    '六位客人各自一群\n最近的兩群是 {1} 和 {2}，相距 1\n按「合併最近的兩群」把它們合起來',
    '第 1 次合併：{1} 和 {2}，相距 1\n現在 5 群：1～2、5、11、13、20\n下一次相距 2，差不多遠，可以繼續合',
    '第 2 次合併：{11} 和 {13}，相距 2\n現在 4 群：1～2、5、11～13、20\n下一次相距 3，差不多遠，可以繼續合',
    '第 3 次合併：{1, 2} 和 {5}，相距 3\n現在 3 群：1～5、11～13、20\n下一次相距 6，遠了一大截：停在這裡',
    '第 4 次合併：{1, 2, 5} 和 {11, 13}，相距 6\n現在 2 群：1～13、20\n下一次相距 7，差不多遠，可以繼續合',
    '第 5 次合併：{1, 2, 5, 11, 13} 和 {20}，相距 7\n現在 1 群：1～20\n回頭看：最大的一步是 3 跳到 6',
  ]);
});

test('階層式分群的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual(VALUES.slice(1).map((v, k) => v - VALUES[k]), [1, 3, 6, 2, 7]);                     // 例題 1
  assert.deepStrictEqual([Math.min(4, 3), Math.max(4, 3)], [3, 4]);                                         // 例題 2
  const km = CR.PAGES.data_mining.kmeans.math; const everyone = km.POINTS.map(() => 0);                    // 例題 3：上一頁的八位會員
  assert.deepStrictEqual([km.spread(km.means(everyone, 1), everyone), 76 - 8, 8 - 6], [76, 68, 2]);
  assert.deepStrictEqual(groupsAfter(4).map(show), [[1, 2, 5, 11, 13], [20]]);                              // 試試看 1
  assert.deepStrictEqual([100 - 40, 40 - 15, 15 - 13, 13 - 12], [60, 25, 2, 1]);                            // 試試看 3
  assert.strictEqual(10000 * 9999 / 2, 49995000);                                                           // 核心觀念：一萬個點將近五千萬對
  assert.strictEqual(page.code.output, `${MERGES.map((m, k) => `merge ${k + 1}: distance ${m.far}, clusters ${VALUES.length - k - 1}`).join('\n')}\nbiggest jump: ${MERGES[JUMP_AFTER - 1].far} -> ${MERGES[JUMP_AFTER].far}, stop at ${VALUES.length - JUMP_AFTER} clusters`);
  assert.strictEqual(page.tryit[0].extends, 'review');
});
