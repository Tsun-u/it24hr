// tests/classroom-congestion.test.js（node --test）：計算機網路小教室「流量控制與壅塞控制」頁的沙盒、分格圖、範例程式與前後測
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.network.congestion;
const box = page.sandbox;
const run = (ops, from = box.init()) => ops.reduce((s, op) => box.apply(s, op), from);
const { walk, RECEIVER } = page.model;
const times = (n, op) => Array(n).fill(op);

test('壅塞控制沙盒：門檻以下每輪加倍，到了門檻一輪只加 1', () => {
  assert.deepStrictEqual(run(times(5, 'ok')).windows, [1, 2, 4, 8, 9, 10]);
  assert.strictEqual(box.label('ok', run(times(2, 'ok'))), '這一輪 2 段都被確認\n還沒到門檻 8，窗口加倍：2 → 4');
  assert.strictEqual(box.label('ok', run(times(4, 'ok'))), '這一輪 8 段都被確認\n已經到門檻 8，一輪只加 1：8 → 9');
});

test('壅塞控制沙盒：掉了一段，門檻改成一半、窗口退到門檻，之後一輪加 1', () => {
  const s = run([...times(4, 'ok'), 'loss']);
  assert.strictEqual(s.threshold, 4);
  assert.strictEqual(s.windows.at(-1), 4);
  assert.deepStrictEqual(s.lost, [4]);
  assert.strictEqual(box.label('loss', s), '這一輪送了 9 段，掉了一段：路上可能塞住了\n門檻改成 4，窗口退到 4');
  assert.strictEqual(run(['ok'], s).windows.at(-1), 5);
});

test('壅塞控制沙盒：窗口是 1 的時候掉包，門檻和窗口都留在 1', () => {
  const s = run(['loss']);
  assert.strictEqual(s.threshold, 1);
  assert.deepStrictEqual(s.windows, [1, 1]);
});

test('壅塞控制沙盒：窗口不超過接收端收得下的量；走滿十二輪就不能再走', () => {
  const s = run(times(12, 'ok'));
  assert.strictEqual(s.windows.at(-1), RECEIVER);
  assert.match(box.label('ok', s), /接收端一次只收得下 16 段，窗口停在 16$/);
  assert.strictEqual(run(['ok'], s).error, 'full');
  assert.ok(box.errors.full);
});

test('壅塞控制分格圖：七格，爬到 9、掉包退到 4、再一輪加 1', () => {
  const frames = CR.replay('network', 'congestion', page.frames);
  assert.deepStrictEqual(frames.at(-1).state.windows, [1, 2, 4, 8, 9, 4, 5, 6]);
  assert.ok(frames.every(f => !f.state.error));
});

test('壅塞控制頁範例程式的輸出跟分格圖走的一樣', () => {
  const state = CR.replay('network', 'congestion', page.frames).at(-1).state;
  const events = page.frames.map(op => (op === 'loss' ? '-' : '+')).join('');
  assert.deepStrictEqual(walk(events), { windows: state.windows, threshold: state.threshold });
  assert.strictEqual(page.code.output, `window: ${state.windows.join(' ')}\nthreshold: ${state.threshold}`);
  for (const lang of ['c', 'cpp', 'python']) for (const kind of ['builtin', 'handmade']) assert.ok(page.code[lang][kind].includes(`"${events}"`));
});

test('壅塞控制頁：複習標出目標那一句；試試看第一題接回複習的出貨', () => {
  assert.strictEqual(page.review.filter(part => part.quote).length, 1);
  assert.strictEqual(page.tryit[0].extends, 'review');
  assert.match(page.tryit[0].prompt, /出貨/);
});
