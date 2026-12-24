// tests/classroom-how_code_runs.test.js（node --test）：計算機概論小教室「程式怎麼變成電腦懂的」頁的沙盒規則、分格圖與試試看
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.how_code_runs;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());

test('編譯沙盒：在哪一台編譯，翻好的檔案就只有那一台打得開', () => {
  assert.strictEqual(run(['compile', 'open']).output, 65);
  const moved = run(['compile', 'move', 'open']);
  assert.deepStrictEqual([moved.output, moved.rejected], [null, true]);
  assert.strictEqual(run(['compile', 'move', 'compile', 'open']).output, 65);
  assert.strictEqual(run(['compile', 'move', 'move', 'open']).output, 65);
});

test('編譯沙盒：直譯器在兩台電腦都能跑同一份原始碼，不會留下翻好的檔案', () => {
  for (const ops of [['interpret'], ['move', 'interpret']]) {
    const s = run(ops);
    assert.deepStrictEqual([s.output, s.via, s.file], [65, 'interpreter', null]);
  }
});

test('編譯沙盒：還沒編譯就打開，會說沒有翻好的檔案', () => {
  assert.strictEqual(run(['open']).error, 'noFile');
  assert.ok(box.errors.noFile);
  assert.strictEqual(run(['open', 'compile']).error, null);
});

test('編譯分格圖：五格的圖說照順序走一遍', () => {
  assert.deepStrictEqual(CR.replay('intro', 'how_code_runs', page.frames).map(f => f.label), [
    '編譯器翻好整份，存成一個檔案\n這一份是給 Windows 的',
    '處理器照著翻好的檔案做\n算出 65',
    '原始碼和翻好的檔案都帶到 Mac 上了',
    '打不開：這一份是給 Windows 的\nMac 看不懂',
    '直譯器拿著原始碼，一步一步帶著做\n算出 65',
  ]);
});

test('先猜猜看的答案是打不開；試試看有一題是它的延伸，換成原始碼加直譯器', () => {
  assert.match(page.guess.options[page.guess.answer], /^打不開/);
  const next = page.tryit.find(q => q.extends === 'guess');
  assert.match(next.options[next.answer], /裝好 Python/);
});
