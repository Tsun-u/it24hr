// tests/classroom-data_mining-knn_bayes.test.js（node --test）：資料探勘小教室「k 最近鄰與單純貝氏」頁的沙盒、分格圖、例題與範例程式對得起來
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.data_mining.knn_bayes;
const box = page.sandbox;
const { MEMBERS, NEWCOMER, CLUES, CASES, far2, neighbors, votes, scoreOf } = page.math;
const three = (v) => (Math.round(v * 1000) / 1000).toFixed(3);

test('k 最近鄰：十二位老會員各半；離新會員由近到遠的距離平方；一樣近的都是同一類（票數才不會看順序）', () => {
  assert.deepStrictEqual([MEMBERS.filter(m => m.renew).length, MEMBERS.filter(m => !m.renew).length], [6, 6]);
  const all = neighbors(12);
  assert.deepStrictEqual(all.map(m => m.far), [1, 2, 4, 5, 5, 8, 9, 10, 10, 13, 18, 25]);
  assert.deepStrictEqual(all.slice(0, 7).map(m => m.renew), [false, true, true, true, true, false, true]);
  for (let i = 1; i < all.length; i += 1) if (all[i].far === all[i - 1].far) assert.strictEqual(all[i].renew, all[i - 1].renew, `距離平方 ${all[i].far} 有兩位不同類`);
  assert.deepStrictEqual([1, 3, 5, 7].map(votes), [{ renew: 0, quit: 1 }, { renew: 2, quit: 1 }, { renew: 4, quit: 1 }, { renew: 5, quit: 2 }]);
  assert.deepStrictEqual(NEWCOMER, [6, 5]);
});

test('單純貝氏：兩種新會員各自的兩個分數', () => {
  assert.deepStrictEqual([scoreOf('renew', CASES.both), scoreOf('quit', CASES.both)].map(three), ['0.278', '0.028']);
  assert.deepStrictEqual([scoreOf('renew', CASES.coach), scoreOf('quit', CASES.coach)].map(three), ['0.056', '0.139']);
  assert.strictEqual(three(scoreOf('renew', CASES.both) / (scoreOf('renew', CASES.both) + scoreOf('quit', CASES.both))), '0.909');   // 例題 2 的 0.91
  assert.deepStrictEqual(CLUES, { renew: { size: 6, coach: 4, friend: 5 }, quit: { size: 6, coach: 2, friend: 1 } });
});

test('k 最近鄰與單純貝氏沙盒：五顆鈕各自換到哪一個畫面', () => {
  assert.deepStrictEqual(box.init(), { mode: 'k', k: 1 });
  assert.deepStrictEqual(box.apply(box.init(), ['k', 5]), { mode: 'k', k: 5 });
  assert.deepStrictEqual(box.apply(box.init(), ['bayes', 'coach']), { mode: 'bayes', who: 'coach' });
  assert.deepStrictEqual(box.apply({ mode: 'bayes', who: 'both' }, 'start'), box.init());
  assert.strictEqual(box.ops.length, 5);
});

test('k 最近鄰與單純貝氏分格圖：五格的圖說', () => {
  assert.deepStrictEqual(CR.replay('data_mining', 'knn_bayes', page.frames).map(f => f.label), [
    'k 最近鄰：看離小安最近的 1 位\n續約 0 票，沒續約 1 票：猜他不續約\n只聽最近的一位，他剛好是例外',
    'k 最近鄰：看離小安最近的 3 位\n續約 2 票，沒續約 1 票：猜他會續約\n多數決，例外的那一票被蓋過去',
    'k 最近鄰：看離小安最近的 5 位\n續約 4 票，沒續約 1 票：猜他會續約\n問的人更多，結果一樣，更有把握',
    '續約：0.5 × 4/6 × 5/6 = 0.278\n沒續約：0.5 × 2/6 × 1/6 = 0.028\n續約的分數比較高：猜他會續約',
    '續約：0.5 × 4/6 × 1/6 = 0.056\n沒續約：0.5 × 2/6 × 5/6 = 0.139\n沒續約的分數比較高：猜他不續約',
  ]);
});

test('k 最近鄰與單純貝氏的例題、試試看和範例程式的數字對得起來', () => {
  assert.deepStrictEqual([far2([6, 4], [6, 5]), far2([7, 6], [6, 5]), far2([8, 5], [6, 5])], [1, 2, 4]);   // 例題 1
  assert.deepStrictEqual([6 * 4 * 5, 6 * 2 * 1, 6 * 4 * 1, 6 * 2 * 5].map(n => n / 6), [20, 2, 4, 10]);     // 例題 2、3 的分子（分母 72）
  assert.strictEqual(1e7 * 1e4, 1e11);                                                                      // 試試看 3：每秒一千億次
  assert.strictEqual(page.code.output, [...[1, 3, 5].map(k => `k=${k}: renew ${votes(k).renew}, quit ${votes(k).quit}`),
    `coach+friend: renew ${three(scoreOf('renew', CASES.both))}, quit ${three(scoreOf('quit', CASES.both))}`,
    `coach only: renew ${three(scoreOf('renew', CASES.coach))}, quit ${three(scoreOf('quit', CASES.coach))}`].join('\n'));
  assert.strictEqual(page.tryit[0].extends, 'review');
});
