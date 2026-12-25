// tests/csie.test.js（node --test）：CSIE 課程頁的課程目錄與網址
const test = require('node:test'); const assert = require('node:assert');
const C = require('../csie.js');

test('CSIE 課程：入口加四區共二十門課，「從這裡開始」是計算機概論、APCS 程式設計和數位素養；每門課都在某一區裡', () => {
  assert.deepStrictEqual(C.GROUPS.map(g => g.name), ['從這裡開始', '程式與演算法', '電腦系統', '數學', '人工智慧']);
  assert.strictEqual(C.COURSES.length, 20);
  assert.strictEqual(C.COURSES[0].id, 'intro');
  assert.deepStrictEqual(C.grouped().map(g => g.courses.map(c => c.id)), [
    ['intro', 'programming', 'digital'],
    ['ds', 'algorithms', 'image_processing'],
    ['co', 'os', 'network', 'iot', 'database', 'security'],
    ['discrete', 'linear', 'calculus', 'probability'],
    ['ai_intro', 'data_mining', 'machine_learning', 'generative_ai'],
  ]);
  assert.strictEqual(C.grouped().flatMap(g => g.courses).length, C.COURSES.length);   // 沒有哪門課掉在區外
  assert.strictEqual(new Set(C.COURSES.map(c => c.id)).size, C.COURSES.length);
  for (const c of C.COURSES) assert.ok(c.name && c.note, c.id);
});

test('CSIE 課程：目前可以讀的十五門，其他五門在目錄上標籌備中', () => {
  assert.deepStrictEqual(C.COURSES.filter(c => c.ready).map(c => c.id), ['intro', 'programming', 'digital', 'ds', 'algorithms', 'co', 'os', 'network', 'security', 'discrete', 'linear', 'calculus', 'probability', 'ai_intro', 'data_mining']);
  assert.deepStrictEqual(C.COURSES.filter(c => !c.ready).map(c => c.id), ['image_processing', 'iot', 'database', 'machine_learning', 'generative_ai']);
});

test('網址：#課程/頁 拆成課程和頁；沒有 # 是課程目錄', () => {
  assert.deepStrictEqual(C.parseHash('#ds/stack'), { course: 'ds', page: 'stack' });
  assert.deepStrictEqual(C.parseHash('#ds'), { course: 'ds', page: '' });
  assert.deepStrictEqual(C.parseHash(''), { course: '', page: '' });
  assert.strictEqual(C.course('nope'), null);
});
