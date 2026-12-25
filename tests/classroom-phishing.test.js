// tests/classroom-phishing.test.js（node --test）：資訊安全小教室「釣魚訊息」頁的沙盒規則、分格圖、示範網域與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.phishing;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));
const goTo = (index) => Array(index).fill('next');

test('網域沙盒：五個網址的真正網域，兩個是官網、三個不是', () => {
  assert.deepStrictEqual(page.URLS.map(page.domainOf), ['check.example', 'parcel.example', 'example.net', 'parcel-help.example', 'parcel.example']);
  assert.deepStrictEqual(page.URLS.map(page.isOfficial), [false, true, false, false, true]);
  page.URLS.forEach((url, i) => assert.match(label([...goTo(i), 'cut', 'tail']), new RegExp(`真正的網域是 ${page.domainOf(url)}\n`)));
});

test('網域沙盒：找網域的步驟跟瀏覽器解析網址的結果一致', () => {
  for (const { host, path } of page.URLS) {
    const parsed = new URL(`https://${host.join('.')}${path}`);
    assert.strictEqual(parsed.hostname, host.join('.'));
    assert.strictEqual(parsed.pathname + parsed.search, path);
  }
});

test('網域沙盒：順序不對時提醒，狀態不往前走', () => {
  assert.strictEqual(run(['tail']).error, 'notCut');
  assert.strictEqual(run(['tail']).found, false);
  assert.strictEqual(run(['cut', 'official']).error, 'notFound');
  assert.strictEqual(run(['cut', 'official']).verdict, null);
  assert.strictEqual(run(['tail', 'cut', 'tail']).error, null);
  for (const error of ['notCut', 'notFound']) assert.ok(box.errors[error]);
});

test('網域沙盒：每個網址選對、選錯都有說明；換到最後會回到第一個', () => {
  page.URLS.forEach((url, i) => {
    const [right, wrong] = page.isOfficial(url) ? ['official', 'other'] : ['other', 'official'];
    assert.match(label([...goTo(i), 'cut', 'tail', right]), /^對，/);
    assert.match(label([...goTo(i), 'cut', 'tail', wrong]), /^再看一次/);
  });
  assert.strictEqual(run(goTo(page.URLS.length)).index, 0);
});

test('釣魚分格圖：七格走完一個假的、一個真的', () => {
  const heads = CR.replay('security', 'phishing', page.frames).map(f => f.label.split('\n')[0]);
  assert.deepStrictEqual(heads, [
    '斜線後面是網站裡的哪一頁', '真正的網域是 check.example', '對，這不是官網', '第 2 個網址',
    '斜線後面是網站裡的哪一頁', '真正的網域是 parcel.example', '對，這是官網',
  ]);
});

test('示範網址都用保留給文件的網域；試試看第二題只有答案在官網上', () => {
  const reserved = (host) => /(^|\.)example(\.(com|net|org))?$/.test(host);
  for (const { host } of page.URLS) assert.ok(reserved(host.join('.')), host.join('.'));
  const q = page.tryit[1];
  const domains = q.options.map(u => new URL(`https://${u}`).hostname);
  assert.ok(domains.every(reserved));
  assert.deepStrictEqual(domains.map(h => h.split('.').slice(-2).join('.') === 'parcel.example'), q.options.map((_, i) => i === q.answer));
});

test('先猜猜看：答案是離開簡訊、自己打開 App，試試看有一題是它的延伸；引用的來源都在清單裡', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '關掉簡訊，自己打開購物 App 查訂單');
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
  assert.ok(page.traps.some(t => t.wrong.includes('鎖頭')));
  const cited = [...page.concept, ...page.traps, ...page.extra].flatMap(part => part.cite ?? []);
  assert.deepStrictEqual([...new Set(cited)].sort(), page.sources.map(s => s.id).sort());
});
