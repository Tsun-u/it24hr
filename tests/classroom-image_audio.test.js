// tests/classroom-image_audio.test.js（node --test）：計算機概論小教室「圖片和聲音」頁的取樣、量化、檔案大小與分格圖
const test = require('node:test'); const assert = require('node:assert');
const CR = require('../classroom.js');
const page = CR.PAGES.intro.image_audio;
const box = page.sandbox;
const { SIZES, DEPTHS, sample, bytes } = page.picture;
const run = (ops) => ops.reduce((s, op) => box.apply(s, op), box.init());
const colorsIn = (grid) => new Set(grid.flat().map(String));

test('圖片沙盒：檔案大小是格數乘上每格的位元數再除以 8', () => {
  assert.strictEqual(bytes(box.init()), 16 * 16 * 3 / 8);
  assert.strictEqual(bytes(run(['finer'])), 384);
  assert.strictEqual(bytes(run(['finer', 'finer', 'deeper', 'deeper'])), 64 * 64 * 3);
  for (let size = 0; size < SIZES.length; size++) for (let depth = 0; depth < DEPTHS.length; depth++) assert.ok(Number.isInteger(bytes({ size, depth })));
});

test('圖片沙盒：寬高的格數變兩倍，檔案變 4 倍；放大不會改變格數和檔案', () => {
  const s = box.init();
  assert.strictEqual(bytes(box.apply(s, 'finer')), bytes(s) * 4);
  const zoomed = box.apply(s, 'zoom');
  assert.strictEqual(zoomed.zoom, true);
  assert.deepStrictEqual([zoomed.size, zoomed.depth, bytes(zoomed)], [s.size, s.depth, bytes(s)]);
});

test('圖片沙盒：切到底、顏色調到底各有自己的說明，狀態不變', () => {
  assert.strictEqual(run(['finer', 'finer', 'finer']).error, 'finest');
  assert.strictEqual(run(['coarser', 'coarser']).error, 'coarsest');
  assert.strictEqual(run(['deeper', 'deeper', 'deeper']).error, 'deepest');
  const s = box.apply(box.init(), 'shallower');
  assert.strictEqual(s.error, 'shallowest');
  assert.strictEqual(s.depth, 0);
  for (const error of ['finest', 'coarsest', 'deepest', 'shallowest']) assert.ok(box.errors[error]);
});

test('取樣和量化：格數對、顏色落在刻度上，3 個位元最多 8 種、6 個位元最多 64 種', () => {
  const eight = sample(16, 3), many = sample(16, 6);
  assert.deepStrictEqual([eight.length, eight[0].length], [16, 16]);
  assert.ok(eight.flat(2).every(v => [0, 255].includes(v)));
  assert.ok(many.flat(2).every(v => [0, 85, 170, 255].includes(v)));
  assert.ok(colorsIn(eight).size <= 8 && colorsIn(many).size <= 64);
  assert.ok(colorsIn(sample(64, 24)).size > colorsIn(sample(64, 6)).size);
});

test('圖片分格圖：七格的圖說從看整張、放大，到切細、加顏色', () => {
  assert.deepStrictEqual(CR.replay('intro', 'image_audio', page.frames).map(f => f.label), [
    '整張照片切成 16 × 16 ＝ 256 格\n檔案是 96 位元組',
    '放大招牌那一塊：格子變大塊，沒有變多\n檔案還是 96 位元組',
    '寬和高的格數都變兩倍\n檔案變 4 倍：96 → 384 位元組',
    '寬和高的格數都變兩倍\n檔案變 4 倍：384 → 1,536 位元組',
    '縮回來看整張\n檔案還是 1,536 位元組',
    '每格改用 6 個位元記顏色\n檔案變大：1,536 → 3,072 位元組',
    '每格改用 24 個位元記顏色\n檔案變大：3,072 → 12,288 位元組',
  ]);
});

test('核心觀念裡算給讀者看的數字：4000 × 3000 格、每格 24 個位元是 3600 萬個位元組', () => {
  assert.strictEqual(4000 * 3000, 12_000_000);
  assert.strictEqual(4000 * 3000 * 24 / 8, 36_000_000);
  assert.strictEqual(Math.round(256 ** 3 / 10_000), 1678);
});
