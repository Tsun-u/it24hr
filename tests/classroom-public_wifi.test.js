// tests/classroom-public_wifi.test.js（node --test）：資訊安全小教室「公共 Wi-Fi 能不能用」頁的沙盒規則、分格圖、各機關說法的年份與先猜的延伸
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.security.public_wifi;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const label = (ops) => box.label(ops.at(-1), run(ops));
const HIDDEN = '看不到', SEEN = '看得到';

test('Wi-Fi 沙盒：網站有加密時看不到密碼和內容，但通常看得出連到哪個網站；真的和假的 Wi-Fi 都一樣', () => {
  for (const network of ['shop', 'fake']) assert.deepStrictEqual(page.view(run([network, 'https'])), { site: '通常看得出', typed: HIDDEN, content: HIDDEN });
});

test('Wi-Fi 沙盒：網站沒加密時全部看得到，瀏覽器會標「不安全」', () => {
  for (const network of ['shop', 'fake']) assert.deepStrictEqual(page.view(run([network, 'http'])), { site: SEEN, typed: SEEN, content: SEEN });
  assert.match(label(['http']), /有機會全部看到\n.*「不安全」/);
});

test('Wi-Fi 沙盒：打在跳出的登入頁，開 Wi-Fi 的人就收得到，不管真假', () => {
  for (const network of ['shop', 'fake']) assert.strictEqual(page.view(run([network, 'popup'])).typed, SEEN);
  assert.match(label(['fake', 'popup']), /直接交給他/);
});

test('Wi-Fi 沙盒：改用行動網路，店裡的人什麼都看不到，但沒加密的網站還是沒有鎖', () => {
  for (const site of ['https', 'http']) assert.deepStrictEqual(new Set(Object.values(page.view(run([site, 'mobile'])))), new Set([HIDDEN]));
  assert.match(label(['http', 'mobile']), /還是沒有鎖/);
});

test('Wi-Fi 沙盒：行動網路沒有店家的登入頁；從登入頁改用行動網路，回到有加密的網站', () => {
  const s = run(['mobile', 'popup']);
  assert.strictEqual(s.error, 'noPopup'); assert.ok(box.errors.noPopup);
  assert.strictEqual(s.page, 'https');
  assert.strictEqual(run(['fake', 'popup', 'mobile']).page, 'https');
  assert.strictEqual(run(['mobile', 'popup', 'shop']).error, null);
});

test('Wi-Fi 沙盒：每一種網路配每一種頁面都有兩行說明', () => {
  for (const network of ['shop', 'fake', 'mobile']) for (const site of ['https', 'http', 'popup']) assert.strictEqual(label([network, site]).split('\n').length, 2, `${network}/${site}`);
});

test('Wi-Fi 分格圖：五格依序是沒加密、有加密、假的 Wi-Fi、跳出的登入頁、行動網路', () => {
  const heads = CR.replay('security', 'public_wifi', page.frames).map(f => f.label.split('\n')[0]);
  assert.deepStrictEqual(heads, [
    '網站沒加密：中間的人有機會全部看到', '網站有加密：密碼和內容都鎖著', '名字很像，開的人卻不是店家',
    '這一頁是他做的，打上去就直接交給他', '不經過店裡，店裡的人什麼都看不到',
  ]);
});

test('各機關的說法都標了年份；指引裡的案例說明是情境案例', () => {
  const said = page.concept.find(p => p.cite?.includes('ftc'));
  assert.deepStrictEqual(said.cite, ['ftc', 'cisa', 'afp', 'acs2024', 'acs2026']);
  for (const year of ['2021', '2023', '2024', '2025', '2026']) assert.ok(said.text.includes(`${year} 年`), year);
  assert.match(page.concept.find(p => p.cite?.includes('guide')).text, /情境案例/);
});

test('先猜猜看：答案是連到哪一家銀行的網站，試試看有一題是它的延伸，答案位置都不同', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '你連到哪一家銀行的網站');
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
  assert.strictEqual(new Set(page.tryit.map(q => q.answer)).size, page.tryit.length);
});
