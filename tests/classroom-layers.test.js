// tests/classroom-layers.test.js（node --test）：計算機網路小教室「分層與封裝」頁的沙盒、分格圖與範例程式
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.layers;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);

test('分層沙盒：送出端往下三層加三個表頭，說明寫那一層的名字和這一包的叫法', () => {
  assert.strictEqual(box.label('down', run(['down'])), '傳輸層：加上TCP 表頭，現在叫區段\n通訊埠 50000 → 80：交給對方的哪一個程式');
  assert.match(box.label('down', run(['down', 'down'])), /^網路層：加上IP 表頭，現在叫封包/);
  assert.match(box.label('down', run(['down', 'down', 'down'])), /^鏈結層：加上乙太網路表頭，現在叫訊框/);
  assert.strictEqual(run(['down', 'down', 'down', 'down']).error, 'bottom');
});

test('分層沙盒：沒包到鏈結層不能送；送出後換成接收端，深度不變', () => {
  assert.strictEqual(run(['down', 'send']).error, 'notReady');
  const sent = run(['down', 'down', 'down', 'send']);
  assert.deepStrictEqual([sent.side, sent.depth, sent.error], ['receiver', 3, null]);
  assert.strictEqual(run(['send'], sent).error, 'sent');
  assert.strictEqual(run(['down'], sent).error, 'receiving');
});

test('分層沙盒：接收端往上三層拆完，最後剩 HTTP 資料；送出端不能往上', () => {
  assert.strictEqual(run(['up']).error, 'wrongSide');
  const top = run(['down', 'down', 'down', 'send', 'up', 'up', 'up']);
  assert.deepStrictEqual([top.side, top.depth], ['receiver', 0]);
  assert.strictEqual(box.label('up', top), '傳輸層讀完自己的TCP 表頭、拆掉，往上交給應用層\n剩下的就是當初的 HTTP 資料');
  assert.strictEqual(run(['up'], top).error, 'top');
});

test('分層沙盒：每一種錯誤都有自己的說明', () => {
  for (const error of ['bottom', 'notReady', 'sent', 'wrongSide', 'receiving', 'top']) assert.ok(box.errors[error], error);
});

test('分層分格圖：七格，往下三層、送出、往上三層', () => {
  const frames = CR.replay('network', 'layers', page.frames);
  assert.deepStrictEqual(frames.map(f => `${f.state.side}${f.state.depth}`), ['sender1', 'sender2', 'sender3', 'receiver3', 'receiver2', 'receiver1', 'receiver0']);
  assert.ok(frames.every(f => !f.state.error));
});

test('分層頁範例程式的輸出：最外面是鏈結層的表頭，拆三層之後剩原本的資料', () => {
  const [wrapped, data] = page.code.output.split('\n');
  assert.deepStrictEqual(wrapped.match(/\[(\w+)/g), ['[ETH', '[IP', '[TCP']);
  assert.strictEqual(data, 'GET /index.html');
  assert.ok(wrapped.endsWith(data));
});

test('分層頁：複習標出一句這頁要學的事，試試看第一題接回那張照片', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /那張照片/);
  assert.deepStrictEqual(page.tryit.map(q => q.options[q.answer]), ['傳輸層，靠通訊埠', '乙太網路表頭', '拆到網路層，讀 IP 表頭']);
});
