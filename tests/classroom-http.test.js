// tests/classroom-http.test.js（node --test）：計算機網路小教室「HTTP：請求與回應」頁的沙盒、分格圖與範例程式
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.http;
const box = page.sandbox;
const said = (op) => box.label(op, box.apply(box.init(), op));

test('HTTP 沙盒：五種情況各是什麼狀態碼、哪一類', () => {
  assert.strictEqual(said('ok'), 'GET /menu → 200 OK（成功）\n應用程式找到菜單，連同內容一起回來');
  assert.match(said('typo'), /^GET \/manu → 404 Not Found（請求這一邊的問題）/);
  assert.match(said('down'), /^GET \/menu → 502 Bad Gateway（伺服器那一邊的問題）/);
  assert.match(said('login'), /^GET \/orders → 401 Unauthorized（請求這一邊的問題）/);
  assert.match(said('moved'), /^GET \/old-menu → 301 Moved Permanently（轉址）/);
});

test('HTTP 沙盒：只有 502 是閘道回的，而且那時候應用程式沒有回應', () => {
  const byGateway = Object.entries(page.scenes).filter(([, scene]) => scene.from === 'gateway').map(([id]) => id);
  assert.deepStrictEqual(byGateway, ['down']);
  assert.deepStrictEqual(Object.values(page.scenes).filter(scene => !scene.alive).map(scene => scene.status), [502]);
});

test('HTTP 沙盒：一開始是正常的情況，五顆鈕', () => {
  assert.strictEqual(box.init().scene, 'ok');
  assert.deepStrictEqual(box.ops.map(o => o.label), ['正常', '網址打錯', '後面的程式掛了', '還沒登入', '搬家了']);
});

test('HTTP 分格圖：四格是 200、404、502、301', () => {
  assert.deepStrictEqual(CR.replay('network', 'http', page.frames).map(f => page.scenes[f.state.scene].status), [200, 404, 502, 301]);
});

test('HTTP 頁範例程式的輸出：拆出方法、路徑、Host，四個狀態碼各一類', () => {
  assert.strictEqual(page.code.output, 'method=GET path=/menu host=shop.example\n200 success, 301 redirect, 404 client error, 502 server error');
});

test('HTTP 頁：複習標出一句這頁要學的事，試試看第一題接回那間店', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /那間店/);
  assert.deepStrictEqual(page.tryit.map(q => q.options[q.answer]), ['502', '403', '瀏覽器每次都把 cookie 放在表頭帶回去']);
});
