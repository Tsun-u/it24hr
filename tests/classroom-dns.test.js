// tests/classroom-dns.test.js（node --test）：計算機網路小教室「DNS」頁的查詢沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.dns;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { STEPS, outsideQueries } = page.steps;

const WALK = ['root', 'tld', 'auth'];   // 解析器該問的順序

test('DNS 沙盒：讀者替解析器照根、.tw、example.tw 的順序問，三台問完就有答案並記進快取', () => {
  assert.deepStrictEqual(STEPS.map(s => s.to), ['resolver', 'root', 'tld', 'auth', 'browser']);
  assert.strictEqual(outsideQueries(5), 3);
  assert.strictEqual(box.init().step, 1);
  assert.strictEqual(box.label('root', run(['root'])), '解析器問根伺服器\n根伺服器：我不知道，但 .tw 歸那一台管，去問它');
  const done = run(WALK);
  assert.deepStrictEqual([done.step, done.cached], [5, true]);
  assert.match(box.label('auth', done), /順手記進快取，下次有人問就不用再跑一趟（對外一共問了 3 台）$/);
  assert.strictEqual(run(['root'], done).error, 'finished');
});

test('DNS 沙盒：跳過上一層直接問下面的，解析器還不知道那一台在哪裡；問過的不用再問', () => {
  assert.strictEqual(run(['tld']).error, 'tooEarly');
  assert.strictEqual(run(['auth']).error, 'tooEarly');
  assert.strictEqual(run(['root', 'auth']).error, 'tooEarly');
  assert.strictEqual(run(['root', 'root']).error, 'already');
  assert.strictEqual(run(['root', 'tld']).step, 3);
});

test('DNS 沙盒：問到一半快取還是空的，不能再查一次；問完之後再查一次對外問 0 台', () => {
  assert.strictEqual(run(['root', 'again']).error, 'notYet');
  const hit = run([...WALK, 'again']);
  assert.strictEqual(hit.hit, true);
  assert.match(box.label('again', hit), /這一次對外問了 0 台伺服器$/);
});

test('DNS 沙盒：快取過期後回到剛被問、快取是空的；空的快取不能再過期', () => {
  const cleared = run([...WALK, 'expire']);
  assert.deepStrictEqual([cleared.step, cleared.cached], [1, false]);
  assert.strictEqual(run(['expire']).error, 'empty');
  for (const error of ['tooEarly', 'already', 'finished', 'notYet', 'empty']) assert.ok(box.errors[error]);
  assert.ok(box.hint);
});

test('DNS 分格圖：四格，照順序問三台、第四格從快取回答', () => {
  const frames = CR.replay('network', 'dns', page.frames);
  assert.deepStrictEqual(frames.map(f => f.state.step), [2, 3, 5, 5]);
  assert.strictEqual(frames.at(-1).state.hit, true);
  assert.ok(frames.every(f => !f.state.error));
});

test('DNS 頁範例程式的輸出跟沙盒一樣：第一次問 3 台，第二次 0 台', () => {
  assert.strictEqual(page.code.output, `shop.example.tw -> 203.0.113.5 (${outsideQueries(5)} queries)\nshop.example.tw -> 203.0.113.5 (0 queries, from cache)`);
});

test('DNS 頁：複習標出這一頁要學會的事；試試看有一題接回複習裡「這張表誰來改」', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.match(page.review[1], /hosts/);
  assert.match(page.tryit[0].prompt, /該改哪裡/);
  assert.match(page.tryit[0].options[0], /hosts/);
});
