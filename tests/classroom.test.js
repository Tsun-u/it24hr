// tests/classroom.test.js（node --test）：各門課小教室的目錄與每頁共通的格式；各頁自己的規則在 classroom-<id>.test.js
const test = require('node:test'); const assert = require('node:assert');
const fs = require('fs'); const path = require('path');
const CR = require('../classroom.js');
const V = require('../verdict.js');
const C = require('../csie.js');

// 所有登記好的頁，攤成 [課程, 頁 id, 頁]
const allPages = () => Object.entries(CR.PAGES).flatMap(([course, pages]) => Object.entries(pages).map(([id, p]) => [course, id, p]));

test('目錄：每個放頁的資料夾都是 CSIE 的一門課；登記的頁都在那門課的目錄裡', () => {
  const courses = C.COURSES.map(c => c.id);
  for (const dir of fs.readdirSync(path.join(__dirname, '..', 'classroom'))) assert.ok(courses.includes(dir), `classroom/${dir}/ 不是 CSIE 的課程`);
  for (const [course, id] of allPages()) assert.ok(CR.item(course, id), `classroom/${course}/${id}.js 不在目錄裡`);
});

test('結算卡每個印章都對得到資料結構目錄裡寫好的一頁', () => {
  for (const [kind, { name }] of Object.entries(V.NAMES)) {
    assert.strictEqual(CR.pageForStamp(name, V.NAMES), CR.STAMP_PAGE[kind]);
    assert.ok(CR.PAGES.ds[CR.STAMP_PAGE[kind]], `印章 ${name} 對到的頁還沒寫`);
  }
  assert.strictEqual(CR.pageForStamp('不存在的印章', V.NAMES), null);
});

test('一般講義頁的複習（有才放）：每一段是字串、{ text, see } 或 { quote }', () => {
  for (const [course, id, p] of allPages().filter(([, , page]) => !page.layout && page.review)) {
    assert.ok(Array.isArray(p.review) && p.review.length, `${course}/${id} 的複習是空的`);
    for (const t of p.review) assert.ok(typeof t === 'string' || t.text || t.quote, `${course}/${id} 的複習有一段格式不對`);
  }
});

test('用途、核心觀念、常見誤解、跑幾步裡連到別頁的 see，都是目錄裡有的頁（別門課寫「課程/頁 id」）', () => {
  for (const [course, id, p] of allPages()) for (const t of [...(p.review || []), ...(p.uses || []), ...(p.concept || []), ...(p.cost ? [p.cost.note] : []), ...(p.extra || []), ...p.traps]) {
    if (typeof t === 'string' || t.quote) continue;
    assert.ok(t.text || t.wrong, `${course}/${id} 有一段少了 text`);
    for (const to of [].concat(t.see || [])) {
      const [c, pid] = to.includes('/') ? to.split('/') : [course, to];
      assert.ok(CR.item(c, pid), `${course}/${id} 連到不存在的頁 ${to}`);
    }
  }
});

test('常見誤解：每條都分成誤解和正解，誤解不帶引號', () => {
  for (const [course, id, p] of allPages()) for (const t of p.traps) {
    assert.ok(t.wrong && t.right, `${course}/${id} 有一條少了誤解或正解`);
    assert.ok(!/^「.*」$/.test(t.wrong), `${course}/${id}：${t.wrong}`);
  }
});

// 一般的講義頁十段；觀念頁（附錄 Big-O）沒有實作和自己的複雜度表，換成「怎麼算」
const LESSON = ['analogy', 'frames', 'uses', 'concept', 'traps', 'code', 'summary', 'sandbox'];
// 一般講義頁的實作可以不放的課：人工智慧概論有講全貌、沒有適合的程式的頁
const CODE_OPTIONAL = ['ai_intro'];
const REFERENCE = ['analogy', 'frames', 'uses', 'concept', 'howto', 'traps', 'summary', 'sandbox'];
// 程式設計課：沙盒換成程式追蹤器（trace），多了試試看（tryit）；跑幾步（cost）只有可以估的頁才有
const PROGRAM = ['analogy', 'figure', 'uses', 'concept', 'trace', 'traps', 'code', 'tryit', 'summary'];
const programPages = () => allPages().filter(([, , p]) => p.layout === 'program');
// 演算法進階篇的觀念頁：段落順序跟程式設計課一樣，圖解和動手的地方換成沙盒；實作（code）和試試看（tryit）有才放
const CONCEPT = ['analogy', 'review', 'frames', 'concept', 'uses', 'howto', 'sandbox', 'traps', 'summary'];
// 數學課：多了例題（examples）和試試看（tryit）；複習、實作、課外補充有才放
const MATH = ['analogy', 'frames', 'uses', 'concept', 'sandbox', 'examples', 'traps', 'tryit', 'summary'];
const mathPages = () => allPages().filter(([, , p]) => p.layout === 'math');
// 計算機概論：照 BOPPPS 編排，前測是先猜猜看（guess），不放例題、用途和程式；一般頁用 math 版面，講歷史的故事頁用 story 版面
const INTRO = ['analogy', 'guess', 'frames', 'concept', 'sandbox', 'traps', 'tryit', 'summary'];
const STORY = ['analogy', 'guess', 'story', 'sources', 'traps', 'tryit', 'summary'];
const mathFields = (course) => (['intro', 'security'].includes(course) ? INTRO : MATH);
// 不帶程式的試試看：數學課、故事頁、一般講義頁有寫的
const plainTryit = () => allPages().filter(([, , p]) => p.tryit && (p.layout === 'math' || p.layout === 'story' || !p.layout));

test('每頁的段落都在；資料結構的頁四種語言各有內建和自己刻兩份、有沙盒會畫圖', () => {
  for (const [course, id, p] of allPages()) {
    const fields = { reference: REFERENCE, program: PROGRAM, concept: CONCEPT, math: mathFields(course), story: STORY }[p.layout] || LESSON;
    for (const k of fields.filter(key => !(key === 'code' && !p.layout && CODE_OPTIONAL.includes(course)))) assert.ok(p[k], `${course}/${id} 少了 ${k}`);
    if (p.layout === 'program' || p.layout === 'story') continue;   // 這兩種版面沒有沙盒的圖
    if (course === 'ds' && !p.layout) assert.ok(p.complexity, `${course}/${id} 少了 complexity`);   // 資料結構每頁都有可以估的操作；其他課有才放
    if ((!p.layout || p.layout === 'math') && CR.lessonOrder(course).includes('definition')) assert.ok(p.definition, `${course}/${id} 少了一句話定義`);
    assert.strictEqual(typeof p.draw, 'function', `${course}/${id} 少了 draw`);
    if (!p.code || p.layout === 'concept' || p.layout === 'math') continue;
    for (const [lang] of CR.LANGS[course]) assert.ok(p.code[lang].builtin && p.code[lang].handmade, `${course}/${id} ${lang}`);
    assert.ok(p.code.output);
  }
});

test('程式設計課：第一課以外每頁都有複習（用前面學過的東西硬做的那段）', () => {
  const first = CR.TOC.programming[0].items[0].id;
  for (const [course, id, p] of programPages()) {
    if (id === first) continue;
    assert.ok(Array.isArray(p.review) && p.review.length, `${course}/${id} 少了複習`);
  }
});

test('程式設計課：實作、追蹤器、試試看的程式四種語言都有；追蹤資料是 build-traces.js 產生的', () => {
  for (const [course, id, p] of programPages()) {
    const where = `${course}/${id}`;
    for (const [lang] of CR.LANGS[course]) {
      assert.strictEqual(typeof p.code[lang], 'string', `${where} 實作少了 ${lang}`);
      assert.strictEqual(typeof p.trace.code[lang], 'string', `${where} 追蹤器少了 ${lang}`);
      p.tryit.forEach((q, k) => assert.ok(q.code[lang] && q.program[lang], `${where} 試試看第 ${k + 1} 題少了 ${lang}`));
      (p.extra || []).forEach((t, k) => assert.ok(!t.code || typeof t.code[lang] === 'string', `${where} 課外補充第 ${k + 1} 段的範例少了 ${lang}`));
    }
    (p.extra || []).forEach((t, k) => assert.ok(!t.code || t.code.output, `${where} 課外補充第 ${k + 1} 段的範例少了 output`));
    assert.ok(p.code.output, `${where} 實作少了 output`);
    for (const { label } of p.trace.inputs) assert.ok(p.trace.runs[label]?.length, `${where} 追蹤器的 ${label} 還沒產生，跑 node scripts/build-traces.js ${where}`);
  }
});

test('程式設計課的圖解是一張概念示意圖：figure(kit) 畫成 SVG；一步一步搭配程式看的是追蹤器', () => {
  for (const [course, id, p] of programPages()) assert.strictEqual(typeof p.figure, 'function', `${course}/${id} 的圖解要寫成 figure(kit)`);
});

test('試試看：四個選項、答案在選項裡；題目上的程式片段每一行都在驗算用的完整程式裡', () => {
  for (const [course, id, p] of allPages().filter(([, , page]) => page.tryit && ['program', 'concept'].includes(page.layout))) p.tryit.forEach((q, k) => {
    const where = `${course}/${id} 試試看第 ${k + 1} 題`;
    assert.ok(q.kind && q.prompt && q.why, where);
    assert.strictEqual(q.options.length, 4, where);
    assert.ok(Number.isInteger(q.answer) && q.options[q.answer] !== undefined, where);
    for (const [lang] of CR.LANGS[course]) {
      const program = q.program[lang].split('\n').map(l => l.trim());
      for (const line of q.code[lang].split('\n').map(l => l.trim()).filter(Boolean)) assert.ok(program.includes(line), `${where}（${lang}）的「${line}」不在完整程式裡`);
    }
  });
});

test('數學課：例題每題至少兩步、每步有式子和為什麼', () => {
  for (const [course, id, p] of mathPages().filter(([, , page]) => page.examples)) {
    p.examples.forEach((ex, k) => {
      const where = `${course}/${id} 例題第 ${k + 1} 題`;
      assert.ok(ex.title && ex.steps.length >= 2, where);
      for (const step of ex.steps) assert.ok(CR.linesOf(step.line).every(Boolean) && step.why, where);
    });
  }
});

test('不帶程式的試試看（數學課、一般講義頁）：四個選項各有一句說明', () => {
  for (const [course, id, p] of plainTryit()) {
    p.tryit.forEach((q, k) => {
      const where = `${course}/${id} 試試看第 ${k + 1} 題`;
      assert.ok(CR.linesOf(q.prompt).every(Boolean), where);
      assert.strictEqual(q.options.length, 4, where);
      assert.ok(Array.isArray(q.why) && q.why.length === 4 && q.why.every(Boolean), where);
      assert.ok(Number.isInteger(q.answer) && q.options[q.answer] !== undefined, where);
    });
  }
});

test('數學課：實作（有才放）每種語言一份完整程式，有 output', () => {
  for (const [course, id, p] of mathPages().filter(([, , page]) => page.code)) {
    for (const [lang] of CR.LANGS[course]) assert.strictEqual(typeof p.code[lang], 'string', `${course}/${id} 實作少了 ${lang}`);
    assert.ok(p.code.output, `${course}/${id} 實作少了 output`);
  }
});

test('數學頁的文字切成一般文字和式子：$…$ 是式子，\\$ 是錢字號，沒有 $ 的照原樣', () => {
  assert.deepStrictEqual(CR.mathParts('p ∧ q 為真'), [{ text: 'p ∧ q 為真' }]);
  assert.deepStrictEqual(CR.mathParts('長度是 $\\lVert v \\rVert$，'), [{ text: '長度是 ' }, { tex: '\\lVert v \\rVert' }, { text: '，' }]);
  assert.deepStrictEqual(CR.mathParts('一杯 \\$30'), [{ text: '一杯 $30' }]);
  assert.deepStrictEqual(CR.mathParts('$a$$b$'), [{ tex: 'a' }, { tex: 'b' }]);
  assert.deepStrictEqual(CR.mathParts('落單的 $ 照原樣'), [{ text: '落單的 $ 照原樣' }]);
});

test('先猜猜看（前測）：題目、四個選項、這一頁的目標、答案和每個選項的說明都有；試試看有一題標明是它的延伸', () => {
  for (const [course, id, p] of allPages().filter(([, , page]) => page.guess)) {
    const where = `${course}/${id} 的先猜猜看`;
    assert.ok(p.guess.prompt && p.guess.goal, where);
    assert.ok(Number.isInteger(p.guess.answer) && p.guess.options[p.guess.answer] !== undefined, `${where}：answer 要是選項的索引`);
    assert.ok(Array.isArray(p.guess.why) && p.guess.why.length === 4 && p.guess.why.every(Boolean), `${where}：why 要四句`);
    assert.strictEqual(p.guess.options.length, 4, where);
    assert.ok(p.guess.options.every(Boolean), where);
    assert.ok(p.tryit.some(q => q.extends === 'guess'), `${course}/${id} 的試試看沒有先猜猜看的延伸題（extends: 'guess'）`);
  }
});

test('試試看的延伸題：extends 只能是 guess 或 review，而且那一頁要有那一段', () => {
  for (const [course, id, p] of plainTryit()) for (const q of p.tryit.filter(x => x.extends)) {
    assert.ok(['guess', 'review'].includes(q.extends), `${course}/${id}：extends 寫了 ${q.extends}`);
    assert.ok(p[q.extends], `${course}/${id} 的試試看標了 ${q.extends} 的延伸，但這一頁沒有那一段`);
  }
});

test('動手做（有才放）：每個任務至少一種裝置做得到，裝置的鍵是固定的四個，各有怎麼做和會看到什麼', () => {
  const devices = CR.DEVICES.map(([v]) => v);
  assert.deepStrictEqual(devices, ['ios', 'android', 'windows', 'mac']);
  for (const [course, id, p] of allPages().filter(([, , page]) => page.handson)) p.handson.forEach((t, k) => {
    const where = `${course}/${id} 動手做第 ${k + 1} 題`;
    assert.ok(t.task, where);
    const keys = Object.keys(t.systems);
    assert.ok(keys.length >= 1 && keys.every(v => devices.includes(v)), where);
    for (const v of keys) assert.ok(t.systems[v].do && t.systems[v].see, `${where}（${v}）`);
    if (keys.length < devices.length) assert.ok(t.note, `${where} 有裝置做不到，要在 note 寫原因`);
  });
});

test('故事頁：故事每一段有時間、標題和內文；資料來源每一筆有標題和 https 的網址', () => {
  for (const [course, id, p] of allPages().filter(([, , page]) => page.layout === 'story')) {
    assert.ok(p.story.length >= 2, `${course}/${id} 的故事太短`);
    for (const part of p.story) assert.ok(part.when && part.title && part.text, `${course}/${id} 的故事有一段不完整`);
    assert.ok(p.sources.length >= 1, `${course}/${id} 沒有資料來源`);
    for (const src of p.sources) assert.ok(src.title && /^https:\/\//.test(src.url), `${course}/${id} 的資料來源：${src.title}`);
  }
});

test('段落順序和標題：計算機概論的一般頁和故事頁各有一套；沒有特別指定的課照原本的', () => {
  assert.deepStrictEqual(CR.lessonOrder('intro', 'math'), ['analogy', 'guess', 'frames', 'concept', 'sandbox', 'handson', 'traps', 'tryit', 'summary', 'extra']);
  assert.deepStrictEqual(CR.lessonOrder('intro', 'story'), ['analogy', 'guess', 'story', 'traps', 'tryit', 'summary', 'sources', 'extra']);
  assert.deepStrictEqual(CR.lessonOrder('security', 'math'), ['analogy', 'guess', 'frames', 'concept', 'sandbox', 'handson', 'traps', 'tryit', 'summary', 'sources', 'extra']);
  assert.deepStrictEqual(CR.lessonOrder('security', 'story'), CR.lessonOrder('intro', 'story'));
  assert.strictEqual(CR.sectionTitle('security', 'analogy', '生活比喻'), '生活應用');
  assert.deepStrictEqual(CR.lessonOrder('linear', 'math'), CR.LESSON_ORDER.linear);
  assert.deepStrictEqual(CR.lessonOrder('ds'), CR.LESSON_ORDER.default);
  assert.strictEqual(CR.sectionTitle('intro', 'analogy', '生活比喻'), '生活應用');
  assert.strictEqual(CR.sectionTitle('linear', 'analogy', '生活比喻'), '生活比喻');
});

test('只在瀏覽器裡跑的畫面程式語法正確（node 的測試不會載入它，壞了也不會有別的測試擋）', () => {
  const vm = require('vm');
  for (const file of ['classroom-view.js']) assert.doesNotThrow(() => new vm.Script(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), { filename: file }), `${file} 語法有錯`);
});

test('故事頁的引用編號：照第一次出現的順序編（故事 → 常見誤解 → 課外補充），同一個來源同一個號碼，頁尾照編號排', () => {
  const page = {
    story: [{ cite: ['b'] }, { cite: ['a', 'b'] }], traps: [{ cite: ['c'] }, {}], extra: ['沒有引用的一段', { text: '有引用的一段', cite: ['a', 'd'] }],
    sources: [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }, { id: 'unused' }],
  };
  const { numberOf, ordered } = CR.citations(page);
  assert.deepStrictEqual(numberOf, { b: 1, a: 2, c: 3, d: 4, unused: 5 });
  assert.deepStrictEqual(ordered.map(s => s.id), ['b', 'a', 'c', 'd', 'unused']);
  assert.deepStrictEqual(CR.citations({ traps: [] }), { numberOf: {}, ordered: [] });   // 不是故事頁、沒有來源的頁
  // 一般講義頁照自己的段落順序：用途 → 核心觀念 → 常見誤解 → 課外補充
  const lesson = { uses: [{ text: 'u', cite: ['x'] }], concept: ['c', { text: 'c2', cite: ['y', 'x'] }], traps: [{ cite: ['z'] }], sources: [{ id: 'z' }, { id: 'y' }, { id: 'x' }] };
  assert.deepStrictEqual(CR.citations(lesson, CR.lessonOrder('ai_intro')).numberOf, { x: 1, y: 2, z: 3 });
  assert.strictEqual(CR.lessonOrder('ai_intro').at(-1), 'sources');
  assert.deepStrictEqual(CR.citations(lesson, CR.lessonOrder('security', 'math')).numberOf, { y: 1, x: 2, z: 3 });   // 資訊安全的一般頁沒有用途那一段，從核心觀念開始編
});

test('故事頁的引用：來源的代號不重複；故事每一段至少引用一個來源；引用的代號都存在；每個來源至少被引用一次', () => {
  for (const [course, id, p] of allPages().filter(([, , page]) => page.layout === 'story')) {
    const where = `${course}/${id}`;
    const ids = p.sources.map(s => s.id);
    assert.ok(ids.every(Boolean), `${where} 有來源沒寫 id`);
    assert.strictEqual(new Set(ids).size, ids.length, `${where} 的來源 id 重複`);
    p.story.forEach((part, k) => assert.ok(Array.isArray(part.cite) && part.cite.length, `${where} 故事第 ${k + 1} 段沒有引用來源`));
    const cited = [...p.story, ...p.traps, ...(p.extra || [])].flatMap(part => (part && part.cite) || []);
    for (const c of cited) assert.ok(ids.includes(c), `${where} 引用了不存在的來源 ${c}`);
    for (const sid of ids) assert.ok(cited.includes(sid), `${where} 的來源 ${sid} 沒有被引用`);
  }
});

test('有資料來源的頁（故事頁另外檢查）：來源的代號不重複、網址是 https；引用的代號都存在；每個來源至少被引用一次', () => {
  for (const [course, id, p] of allPages().filter(([, , page]) => page.layout !== 'story' && page.sources)) {
    const where = `${course}/${id}`;
    assert.ok(CR.lessonOrder(course, p.layout).includes('sources'), `${where} 寫了 sources，但這門課的段落順序沒有資料來源那一段`);
    const ids = p.sources.map(s => s.id);
    assert.strictEqual(new Set(ids).size, ids.length, `${where} 的來源 id 重複`);
    for (const src of p.sources) assert.ok(src.id && src.title && /^https:\/\//.test(src.url), `${where} 的資料來源：${src.title}`);
    const cited = CR.lessonOrder(course, p.layout).filter(key => CR.CITED.includes(key)).flatMap(key => p[key] || []).flatMap(part => (part && part.cite) || []);   // 只算這一頁畫得出來的段落
    for (const c of cited) assert.ok(ids.includes(c), `${where} 引用了不存在的來源 ${c}`);
    for (const sid of ids) assert.ok(cited.includes(sid), `${where} 的來源 ${sid} 沒有被引用`);
  }
});

test('沒寫資料來源的頁不能帶引用（cite 要有來源可以對）', () => {
  for (const [course, id, p] of allPages().filter(([, , page]) => !page.sources)) {
    const cited = CR.CITED.flatMap(key => p[key] || []).some(part => part && part.cite);
    assert.ok(!cited, `${course}/${id} 有 cite 但沒有 sources`);
  }
});

test('頁首的提醒（notice）：日期寫成 YYYY-MM-DD 才認，畫面上是「2026 年 12 月 25 日」；有寫的頁文字不是空的、日期是真的', () => {
  assert.strictEqual(CR.dateText('2026-12-25'), '2026 年 12 月 25 日');
  assert.strictEqual(CR.dateText('2027-01-05'), '2027 年 1 月 5 日');
  for (const bad of ['2026-02-30', '2026-13-01', '2026/12/25', '2026-1-5', '', undefined]) assert.strictEqual(CR.dateText(bad), null, String(bad));
  for (const [course, id, p] of allPages().filter(([, , page]) => page.notice)) {
    assert.ok(typeof p.notice.text === 'string' && p.notice.text.trim(), `${course}/${id} 的提醒沒有文字`);
    assert.ok(CR.dateText(p.notice.updated), `${course}/${id} 的最後更新日期 ${p.notice.updated} 不是 YYYY-MM-DD 的日期`);
  }
});

test('圖上可以拖的沙盒（draw 用到 live）：保留按鈕，圖下面有一行固定的提示說這張可以拖', () => {
  const draggable = allPages().filter(([, , page]) => page.draw && /\blive\b/.test(String(page.draw)));
  assert.ok(draggable.length >= 6);
  for (const [course, id, p] of draggable) {
    assert.ok(typeof p.sandbox.drag === 'string' && /拖動/.test(p.sandbox.drag), `${course}/${id} 的圖可以拖，要寫 sandbox.drag 提示`);
    assert.ok(p.sandbox.ops.length >= 1, `${course}/${id} 的圖可以拖，也要留按鈕`);
  }
});
