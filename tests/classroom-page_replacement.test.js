// tests/classroom-page_replacement.test.js（node --test）：作業系統小教室「分頁替換」頁的 FIFO／LRU／OPT 沙盒與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.os.page_replacement;
const box = page.sandbox;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const faults = (algo, size) => box.apply(box.init(), `show:${algo}:${size}`).faults;

test('分頁替換沙盒：錯誤次數照決定表，FIFO 給 4 個頁框反而多錯（Belady 異常）', () => {
  assert.deepStrictEqual(
    { fifo3: faults('fifo', 3), fifo4: faults('fifo', 4), lru3: faults('lru', 3), lru4: faults('lru', 4), opt3: faults('opt', 3), opt4: faults('opt', 4) },
    { fifo3: 9, fifo4: 10, lru3: 10, lru4: 8, opt3: 7, opt4: 6 });
  assert.strictEqual(page.code.output, 'FIFO 3: 9 / FIFO 4: 10 / LRU 3: 10 / OPT 3: 7');
});

test('分頁替換沙盒：第四頁進來時，FIFO 換出最早進來的 1，OPT 換出之後最晚才用到的 3', () => {
  const fourSteps = ['step', 'step', 'step', 'step'];
  let s = run(fourSteps);
  assert.strictEqual(box.label('step', s), '要用第 4 頁：分頁錯誤\n換出第 1 頁（最早進來的）');
  s = run(['algo', 'algo', ...fourSteps]);
  assert.strictEqual(s.algo, 'opt');
  assert.strictEqual(s.last.victim, 3);
});

test('分頁替換沙盒：命中不算錯；跑完再按下一個是 done；換格數從頭來', () => {
  const s = run(['step', 'step', 'step', 'step', 'step']);   // FIFO 3 格：1 2 3 4 之後要 1，1 已經被換出去
  assert.strictEqual(s.faults, 5);
  const lru = run(['algo', 'step', 'step', 'step']);
  assert.strictEqual(box.apply(lru, 'step').faults, 4);
  assert.strictEqual(box.apply(run(['run']), 'step').error, 'done');
  const resized = run(['run', 'size']);
  assert.deepStrictEqual([resized.size, resized.t, resized.faults], [4, 0, 0]);
});

test('分頁替換分格圖：五格的圖說照決定表', () => {
  assert.deepStrictEqual(CR.replay('os', 'page_replacement', page.frames).map(f => f.label), [
    'FIFO、3 個頁框：分頁錯誤 9 次',
    'FIFO、4 個頁框：分頁錯誤 10 次',
    'LRU、3 個頁框：分頁錯誤 10 次',
    'LRU、4 個頁框：分頁錯誤 8 次',
    'OPT、3 個頁框：分頁錯誤 7 次',
  ]);
});
