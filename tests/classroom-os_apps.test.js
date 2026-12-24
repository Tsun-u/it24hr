// tests/classroom-os_apps.test.js（node --test）：計算機概論小教室「作業系統和 App」頁的沙盒規則、分格圖與試試看
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.os_apps;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('作業系統沙盒：第一次要用相機會停下來問，還沒回答之前相機不會動', () => {
  const s = run(['camera']);
  assert.strictEqual(s.asking, true);
  assert.strictEqual(s.reach, null);
});

test('作業系統沙盒：按允許就替它打開相機，之後不再問；按不允許就一直擋', () => {
  assert.strictEqual(run(['camera', 'allow']).reach, 'camera');
  const again = run(['camera', 'allow', 'camera']);
  assert.deepStrictEqual([again.reach, again.asking], ['camera', false]);
  const denied = run(['camera', 'deny', 'camera']);
  assert.deepStrictEqual([denied.reach, denied.blocked, denied.asking], [null, true, false]);
});

test('作業系統沙盒：沒人在問的時候改權限是到設定裡改，相機不會馬上打開', () => {
  const s = run(['allow']);
  assert.deepStrictEqual([s.permission, s.reach], ['allowed', null]);
  assert.match(box.label('allow', s), /在設定裡改成允許/);
});

test('作業系統沙盒：存檔不用相機的許可；當掉再打開，許可還在', () => {
  assert.strictEqual(run(['camera', 'deny', 'save']).reach, 'storage');
  const s = run(['camera', 'allow', 'crash']);
  assert.strictEqual(s.crashed, true);
  const back = box.apply(s, 'camera');
  assert.deepStrictEqual([back.crashed, back.reach], [false, 'camera']);
  assert.match(box.label('camera', back), /^重新打開「聊天」/);
});

test('作業系統分格圖：六格的圖說照順序走一遍', () => {
  assert.deepStrictEqual(CR.replay('intro', 'os_apps', page.frames).map(f => f.label), [
    '作業系統先停下來問你：\n要讓「聊天」用相機嗎？',
    '你按了不允許，作業系統記下來\n相機沒有動',
    '作業系統查了紀錄：不允許\n擋下來，相機沒有動',
    '在設定裡改成允許\n下次「聊天」要用相機就會過',
    '作業系統查了紀錄：允許\n替它打開相機',
    '「聊天」當掉，作業系統把它收走\n音樂沒有停，別人不受影響',
  ]);
});

test('先猜猜看的答案是作業系統；試試看有一題是它的延伸', () => {
  assert.strictEqual(page.guess.options[page.guess.answer], '手機的作業系統');
  assert.ok(page.tryit.some(q => q.extends === 'guess'));
});
