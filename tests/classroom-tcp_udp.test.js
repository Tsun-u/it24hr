// tests/classroom-tcp_udp.test.js（node --test）：計算機網路小教室「TCP、UDP 與通訊埠」頁的沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.tcp_udp;
const box = page.sandbox;
const RIGHT = ['web', 'dns', 'web', 'drop', 'ssh'];   // 五筆資料各自該交給誰
const run = (n) => RIGHT.slice(0, n).reduce((s, op) => box.apply(s, op), box.init());
const { ARRIVALS, tally } = page.demux;

test('通訊埠沙盒：讀者看目的埠選程式，選對了才前進，說明寫協定、來源、交給誰和下一筆', () => {
  assert.strictEqual(box.label('web', run(1)), '第 1 筆：TCP，來自 198.51.100.7:50000，目的埠 443\n交給守著 443 的「網站」\n下一筆的目的埠是 53，要交給誰？');
  assert.match(box.label('dns', run(2)), /^第 2 筆：UDP，.*目的埠 53\n交給守著 53 的「DNS」\n/);
  assert.match(box.label('web', run(3)), /交給守著 443 的「網站」（同一個埠的第 2 條連線，來源埠不同）\n/);
});

test('通訊埠沙盒：選錯程式、把有人守的丟掉、把沒人守的硬塞，都不前進', () => {
  assert.deepStrictEqual([box.apply(run(0), 'dns').count, box.apply(run(0), 'dns').error], [0, 'wrong']);
  assert.strictEqual(box.apply(run(1), 'drop').error, 'hasOne');
  assert.strictEqual(box.apply(run(3), 'ssh').error, 'noOne');
  for (const error of ['wrong', 'hasOne', 'noOne', 'end']) assert.ok(box.errors[error]);
  assert.ok(box.hint);
});

test('通訊埠沙盒：沒有程式守著的埠只能丟掉；五筆分完有一句結論，之後不再前進', () => {
  assert.match(box.label('drop', run(4)), /目的埠 8080\n沒有程式守著 8080，這筆被丟掉\n/);
  const done = run(5);
  assert.deepStrictEqual(tally(done.count), { web: 2, dns: 1, ssh: 1, dropped: 1 });
  assert.match(box.label('ssh', done), /五筆都分完了：決定交給誰的只有目的埠，來源是誰都一樣。$/);
  const more = box.apply(done, 'web');
  assert.deepStrictEqual([more.count, more.error], [5, 'end']);
});

test('通訊埠沙盒：兩筆到 443 的資料來自同一台機器的不同來源埠', () => {
  const web = ARRIVALS.filter(item => item.port === 443).map(item => item.from);
  assert.strictEqual(web.length, 2);
  assert.strictEqual(new Set(web.map(from => from.split(':')[0])).size, 1);
  assert.strictEqual(new Set(web.map(from => from.split(':')[1])).size, 2);
});

test('通訊埠分格圖：五格是五筆資料各自交給對的程式', () => {
  assert.deepStrictEqual(page.frames, RIGHT);
  assert.deepStrictEqual(CR.replay('network', 'tcp_udp', page.frames).map(f => f.state.count), [1, 2, 3, 4, 5]);
});

test('通訊埠頁範例程式的輸出跟沙盒五筆之後的統計一樣', () => {
  const got = tally(ARRIVALS.length);
  assert.strictEqual(page.code.output, `web ${got.web}, dns ${got.dns}, ssh ${got.ssh}, dropped ${got.dropped}`);
});

test('通訊埠頁：複習標出目標那一句；試試看第一題接回複習', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /哪一份要交給哪一個分頁/);
});
