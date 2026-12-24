// tests/csie.test.js（node --test）：CSIE 課程頁的課程目錄與網址
const test = require('node:test'); const assert = require('node:assert');
const C = require('../csie.js');

test('CSIE 課程：四區十五門課，APCS 程式設計排第一；每門課都在某一區裡', () => {
  assert.deepStrictEqual(C.GROUPS.map(g => g.name), ['程式與演算法', '電腦系統', '數學', '人工智慧']);
  assert.strictEqual(C.COURSES.length, 15);
  assert.strictEqual(C.COURSES[0].id, 'programming');
  assert.deepStrictEqual(C.grouped().map(g => g.courses.map(c => c.id)), [
    ['programming', 'ds', 'algorithms'],
    ['co', 'os', 'network', 'database'],
    ['discrete', 'linear', 'calculus', 'probability'],
    ['ai_intro', 'data_mining', 'machine_learning', 'generative_ai'],
  ]);
  assert.strictEqual(C.grouped().flatMap(g => g.courses).length, C.COURSES.length);   // 沒有哪門課掉在區外
  assert.strictEqual(new Set(C.COURSES.map(c => c.id)).size, C.COURSES.length);
  for (const c of C.COURSES) assert.ok(c.name && c.note, c.id);
});

test('CSIE 課程：目前可以讀的七門，其他八門在目錄上標籌備中', () => {
  assert.deepStrictEqual(C.COURSES.filter(c => c.ready).map(c => c.id), ['programming', 'ds', 'algorithms', 'co', 'os', 'discrete', 'linear']);
  assert.deepStrictEqual(C.COURSES.filter(c => !c.ready).map(c => c.id), ['network', 'database', 'calculus', 'probability', 'ai_intro', 'data_mining', 'machine_learning', 'generative_ai']);
});

test('網址：#課程/頁 拆成課程和頁；沒有 # 是課程目錄', () => {
  assert.deepStrictEqual(C.parseHash('#ds/stack'), { course: 'ds', page: 'stack' });
  assert.deepStrictEqual(C.parseHash('#ds'), { course: 'ds', page: '' });
  assert.deepStrictEqual(C.parseHash(''), { course: '', page: '' });
  assert.strictEqual(C.course('nope'), null);
});
