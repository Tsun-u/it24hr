// tests/classroom-ip_address.test.js（node --test）：計算機網路小教室「IP 位址與子網路」頁的沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.ip_address;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { subnet } = page.model;
const times = (n, op) => Array(n).fill(op);

test('子網路的算法：/24 放 254 台，/26 是 128 到 191 放 62 台，/30 只放 2 台', () => {
  assert.deepStrictEqual(subnet(24), { prefix: 24, size: 256, network: 0, broadcast: 255, hosts: 254, sameAsOther: true });
  assert.deepStrictEqual(subnet(26), { prefix: 26, size: 64, network: 128, broadcast: 191, hosts: 62, sameAsOther: false });
  assert.strictEqual(subnet(30).hosts, 2);
  assert.strictEqual(subnet(25, 120).network, 0);   // 常見誤解那一條：120 和 130 在 /25 分屬兩個網路
  assert.strictEqual(subnet(25, 130).network, 128);
  assert.strictEqual(subnet(26, 200).network, 192); // 試試看第一題：200 不在 128 到 191
});

test('IP 位址沙盒：/24 時另一台是鄰居，前綴多一位就變成要交給路由器', () => {
  assert.strictEqual(box.init().prefix, 24);
  const s = run(['longer']);
  assert.strictEqual(s.prefix, 25);
  assert.strictEqual(box.label('longer', s), '前綴是 /25：前 25 個位元是網路，後 7 個位元是主機\n這個網路是 192.168.1.128 到 192.168.1.255，可以放 126 台；192.168.1.20 不在這個網路，要交給路由器');
  assert.match(box.label('shorter', run(['longer', 'shorter'])), /可以放 254 台；192\.168\.1\.20 在同一個網路，直接送$/);
});

test('IP 位址沙盒：前綴只在 /24 到 /30 之間調', () => {
  assert.strictEqual(run(['shorter']).error, 'tooShort');
  assert.strictEqual(run(times(6, 'longer')).prefix, 30);
  assert.strictEqual(run(times(7, 'longer')).error, 'tooLong');
  for (const error of ['tooShort', 'tooLong']) assert.ok(box.errors[error]);
});

test('IP 位址分格圖：四格，/25、/26、/27 再回到 /26', () => {
  const frames = CR.replay('network', 'ip_address', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.prefix), [25, 26, 27, 26]);
  assert.ok(frames.every(f => !f.state.error));
});

test('IP 位址頁範例程式算的是分格圖最後一格的 /26', () => {
  const prefix = CR.replay('network', 'ip_address', page.frames).at(-1).state.prefix;
  const net = subnet(prefix);
  assert.strictEqual(page.code.output, `network 192.168.1.${net.network}/${prefix}\nhosts 192.168.1.${net.network + 1} - 192.168.1.${net.broadcast - 1} (${net.hosts})\n192.168.1.20 same subnet: ${net.sameAsOther ? 'yes' : 'no'}`);
});

test('IP 位址頁：複習標出目標那一句；試試看第一題接回複習的郵差', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /郵差/);
});
