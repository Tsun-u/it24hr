// tests/classroom-static.test.js（node --test）：CSIE 課程的靜態頁——每頁寫好的講義都有網址、站內連結都連得到、舊網址轉得對
const test = require('node:test'); const assert = require('node:assert');
const path = require('path');
const { staticPages } = require('../classroom-static.js');
const Classroom = require('../classroom.js');
const Csie = require('../csie.js');

// 內文一句結束就換行，靜態頁會多出 <br>；比對原文的測試用 flat（拿掉 <br> 的版本），看換行本身的測試用 broken
const broken = staticPages();
const pages = broken.map(p => ({ ...p, html: p.html.replace(/<br>/g, '') }));
const paths = new Set(pages.map(p => p.path));

test('開了的課，每一頁寫好的講義都有自己的靜態頁；沒開的課沒有', () => {
  for (const c of Csie.COURSES) {
    for (const id of Object.keys(Classroom.PAGES[c.id] || {})) {
      assert.strictEqual(paths.has(`csie/${c.id}/${id}.html`), Boolean(c.ready), `${c.id}/${id}`);
    }
    assert.strictEqual(paths.has(`csie/${c.id}/index.html`), Boolean(c.ready), `${c.id} 的目錄`);
  }
  assert.ok(paths.has('csie/index.html'));
});

test('頁內每個站內連結都指到有產生的頁（準備中的頁不會被連到）；連到站外的只有故事頁的資料來源', () => {
  for (const p of pages) {
    for (const [, href] of p.html.matchAll(/href="([^"]+)"/g)) {
      if (/^https:\/\//.test(href) || href.startsWith('#')) continue;   // 站外連結（故事頁的資料來源）和頁內的錨點（引用編號）不是這個站產生的頁
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(p.path), href));
      assert.ok(paths.has(target), `${p.path} 連到 ${href}，沒有這頁`);
    }
  }
});

test('內文裡翻到別頁的連結（→ 某頁）開新分頁，兩頁可以對照著看', () => {
  const sees = pages.flatMap(p => [...p.html.matchAll(/<a class="cr-link cr-see"[^>]*>/g)].map(m => m[0]));
  assert.ok(sees.length > 0);
  for (const a of sees) assert.ok(a.includes('target="_blank"') && a.includes('rel="noopener"'), a);
});

test('講義頁的內文是預先寫好的：有標題、比喻和總結，沒有漏掉的值', () => {
  for (const p of pages) {
    // 講義本身會講到 JavaScript 的 undefined，所以只抓整格都是 undefined 的
    assert.ok(!/>undefined<|\[object Object\]/.test(p.html), `${p.path} 有沒填到的值`);
    const m = p.path.match(/^csie\/(\w+)\/(\w+)\.html$/);
    if (!m || m[2] === 'index') continue;
    const page = Classroom.PAGES[m[1]][m[2]];
    // 短頁沒有比喻和總結，改看開場的兩句和「記住一句話」的每一行
    const mustShow = page.layout === 'short' ? [...page.story, ...page.remember.split('\n')] : [page.analogy, page.summary];
    for (const s of mustShow) assert.ok(p.html.includes(s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')), `${p.path}`);
    assert.ok(p.scripts.includes(`classroom/${m[1]}/${m[2]}.js`), `${p.path} 要載自己那頁的 JS`);
  }
});

test('舊網址 csie.html#課/頁 轉到新網址；講義頁的路徑認得出是哪一頁', () => {
  assert.strictEqual(Csie.legacyTarget('#ds/stack'), 'csie/ds/stack.html');
  assert.strictEqual(Csie.legacyTarget('#ds'), 'csie/ds/index.html');
  assert.strictEqual(Csie.legacyTarget(''), 'csie/index.html');
  assert.strictEqual(Csie.legacyTarget('#physics'), 'csie/index.html');
  assert.deepStrictEqual(Csie.parsePath('/it24hr/csie/ds/stack.html'), { course: 'ds', page: 'stack' });
  assert.deepStrictEqual(Csie.parsePath('/D:/it24hr/csie/algorithms/dp.html'), { course: 'algorithms', page: 'dp' });
  assert.strictEqual(Csie.parsePath('/it24hr/csie/ds/index.html'), null);
  assert.strictEqual(Csie.parsePath('/it24hr/csie.html'), null);
});

test('頁首的提醒：有寫 notice 的頁，靜態頁在標題後面有那段文字和最後更新日期；沒寫的頁沒有這一塊', () => {
  const page = Classroom.PAGES.ds.stack;
  page.notice = { text: '這一頁的內容變動很快，僅供參考。', updated: '2026-12-25' };
  const html = staticPages().find(p => p.path === 'csie/ds/stack.html').html;
  delete page.notice;
  assert.match(html, /<h3 class="cr-title">[^<]*<\/h3>\s*<aside class="cr-notice" role="note"><span>這一頁的內容變動很快，僅供參考。<\/span><span class="cr-notice-date">最後更新：<time datetime="2026-12-25">2026 年 12 月 25 日<\/time><\/span><\/aside>/);
  for (const p of pages) {
    const m = p.path.match(/^csie\/(\w+)\/(\w+)\.html$/); if (!m || m[2] === 'index') continue;
    const notice = Classroom.PAGES[m[1]][m[2]].notice;
    if (!notice) { assert.ok(!p.html.includes('cr-notice'), `${p.path} 沒寫 notice 卻有提醒`); continue; }
    assert.ok(p.html.includes(notice.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')) && p.html.includes(`<time datetime="${notice.updated}">`), `${p.path} 少了提醒或日期`);
  }
});

test('窄螢幕的翻頁列：每一頁都有上一頁、這一頁的名字和第幾頁、下一頁；第一頁和最後一頁那一格是空的；跳過還沒寫好的頁', () => {
  for (const p of pages) {
    const m = p.path.match(/^csie\/(\w+)\/(\w+)\.html$/); if (!m || m[2] === 'index') continue;
    const [, course, id] = m; const all = Classroom.TOC[course].flatMap(g => g.items); const ready = all.filter(it => Classroom.PAGES[course][it.id]);
    const at = ready.findIndex(it => it.id === id); const item = ready[at];
    const pager = p.html.match(/<div class="cr-pager">(.*?)<\/div><nav class="cr-nav" id="cr-nav">/s);
    assert.ok(pager, `${p.path} 沒有翻頁列，或它沒有緊接在目錄前面`);
    assert.ok(pager[1].includes(`<span class="cr-pager-name">${item.zh}</span><small>第 ${all.indexOf(item) + 1}／${all.length} 頁・目錄</small>`), `${p.path} 的頁名或頁數`);
    assert.ok(pager[1].includes('<button type="button" class="cr-pager-now" aria-expanded="false" aria-controls="cr-nav">'), p.path);
    const links = [...pager[1].matchAll(/<a class="cr-pager-step" href="([^"]+)"/g)].map(x => x[1]);
    assert.deepStrictEqual(links, [ready[at - 1], ready[at + 1]].filter(Boolean).map(it => `${it.id}.html`), `${p.path} 的上一頁、下一頁`);
    assert.strictEqual((pager[1].match(/cr-pager-step off/g) || []).length, 2 - links.length, p.path);
  }
});

test('短頁的靜態頁：沒有 JavaScript 也全部看得到（每個選項的回覆、每一段取景、練習的每個回覆、資料來源），而且不出現英文名', () => {
  const { lessonPage } = require('../classroom-static.js'); const { COURSES } = require('../csie.js');
  if (!Classroom.PAGES.digital) return;   // 這門課還沒上線的版本沒有短頁可以檢查
  const course = COURSES.find(c => c.id === 'digital'); const item = Classroom.item('digital', 'photo'); const p = Classroom.PAGES.digital.photo;
  const page = (built => ({ ...built, html: built.html.replace(/<br>/g, '') }))(lessonPage(course, item));   // 比原文：先拿掉句尾換行的 <br>
  assert.strictEqual(page.title, '這張照片是真的嗎？｜數位素養｜CSIE 課程｜IT24hr');
  assert.ok(page.description.length >= 20 && !page.description.includes('undefined'), page.description);
  assert.ok(page.html.includes('<article class="cr-page cr-short"><h3 class="cr-title">這張照片是真的嗎？</h3>'));
  assert.ok(!page.html.includes('undefined'));
  const said = (s) => page.html.includes(s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'));
  for (const s of [...p.ask.options.flatMap(o => [o.text, o.reply]), ...p.zoom.views.map(v => v.say), ...p.practice.items.flatMap(it => [it.text, ...it.replies, p.alts[it.scene]]),
    p.post.alt, ...p.practice.choices, ...p.looks.items.flat(), ...p.next.flat(), ...p.sources.flatMap(s => [s.title, s.url])]) assert.ok(said(s), `靜態頁少了：${s}`);
  assert.ok(page.html.includes('<strong>下面那句話</strong>') && !page.html.includes('**'));
  assert.ok(page.html.includes('<details class="sp-facts" open>'));
  // 目錄：只有中文名；還沒寫的頁標準備中
  assert.ok(page.html.includes('<a class="cr-item plain on" href="photo.html"><span>這張照片是真的嗎？</span></a>'));
  // 找一頁還沒寫的來比；十五頁都寫好之後就沒有準備中的頁，這一條略過
  const unwritten = Classroom.items('digital').find(it => !Classroom.PAGES.digital[it.id]);
  if (unwritten) assert.ok(page.html.includes(`<span class="cr-item plain soon"><span>${unwritten.zh}</span><small>準備中</small></span>`));
  else assert.ok(!page.html.includes('準備中'));
  assert.ok(page.html.includes('<span class="cr-pager-name">這張照片是真的嗎？</span><small>第 4／15 頁・目錄</small>'));
});

test('靜態頁：寫了 lead 的段落，開頭有粗體的小標和冒號，後面接著內文', () => {
  const escaped = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  for (const p of pages) {
    const m = p.path.match(/^csie\/(\w+)\/(\w+)\.html$/); if (!m || m[2] === 'index') continue;
    const page = Classroom.PAGES[m[1]][m[2]];
    for (const part of ['uses', 'concept', 'extra'].flatMap(key => (Array.isArray(page[key]) ? page[key] : [])).filter(x => x && x.lead))
      assert.ok(p.html.includes(`<strong class="cr-lead">${escaped(part.lead)}：</strong>${escaped(part.text)}`), `${p.path} 沒有畫出小標「${part.lead}」`);
  }
});

test('短頁：頁尾有上一頁、下一頁（跳過還沒寫好的頁），外框帶 cr-main-short 讓手機的翻頁列放大', () => {
  const short = pages.filter((p) => { const m = p.path.match(/^csie\/(\w+)\/(\w+)\.html$/); return m && m[2] !== 'index' && Classroom.PAGES[m[1]][m[2]].layout === 'short'; });
  if (!Classroom.PAGES.digital) return;   // 這門課還沒上線的版本沒有短頁可以檢查
  assert.ok(short.length >= 2);
  for (const p of short) {
    const [, course, id] = p.path.match(/^csie\/(\w+)\/(\w+)\.html$/); const { prev, next } = Classroom.neighbors(course, id);
    assert.ok(p.html.includes('<div class="cr-main cr-main-short">'), p.path);
    const links = [...(p.html.match(/<nav class="sp-turn" aria-label="換頁">(.*?)<\/nav>/s) || ['', ''])[1].matchAll(/<a class="sp-btn" href="([^"]+)"><small>([^<]+)<\/small>([^<]+)<\/a>/g)].map(m => m.slice(1));
    assert.deepStrictEqual(links, [[prev, '上一頁'], [next, '下一頁']].filter(([to]) => to).map(([to, word]) => [`${to.id}.html`, word, to.zh]), p.path);
  }
  assert.ok(pages.filter(p => !short.includes(p)).every(p => !p.html.includes('cr-main-short') && !p.html.includes('sp-turn')));
  const { prev, next, number, total } = Classroom.neighbors('ds', 'stack');
  assert.deepStrictEqual([prev.id, next.id, number > 1, total >= number], ['linked_list', 'queue', true, true]);
});

test('課程目錄頁的「想再深入」：有登記的課才有；每一筆有名稱、誰開的、說明和 https 的網址，連結開新分頁', () => {
  for (const [course, list] of Object.entries(Classroom.FURTHER)) {
    assert.ok(Classroom.TOC[course], `${course} 不是一門課`); assert.ok(list.length > 0);
    for (const item of list) { for (const key of ['title', 'by', 'note']) assert.ok(item[key] && !/[<>]/.test(item[key]), `${course} 的 ${key}`); assert.match(item.url, /^https:\/\//); }
  }
  const index = (course) => pages.find(p => p.path === `csie/${course}/index.html`).html;
  const calculus = index('calculus');
  assert.ok(calculus.includes('<h3 class="csie-group">想再深入</h3><ul class="csie-further">'));
  assert.ok(calculus.includes('<a class="cr-link" href="https://course.video.nchu.edu.tw/km/1090" target="_blank" rel="noopener">微積分（一）【字幕版】</a><small>國立中興大學 李林滄老師・教師開放式課程</small>'));
  assert.ok(calculus.indexOf('想再深入') > calculus.lastIndexOf('csie-courses'), '放在頁清單的後面');
  for (const course of ['linear', 'ds']) assert.ok(!index(course).includes('想再深入'));
});

test('句尾換行的規則：句號、問號、驚嘆號後面換行；兩句都短、後面接引號括號、引號括號裡面的不換；連著的標點算一個', () => {
  const lines = Classroom.sentenceLines;
  assert.deepStrictEqual(lines('第一句比較長一點點喔。第二句也是比較長的。結尾'), ['第一句比較長一點點喔。', '第二句也是比較長的。', '結尾']);
  assert.deepStrictEqual(lines('公休。手機行事曆有寫。'), ['公休。手機行事曆有寫。']);                                        // 兩句都短
  assert.deepStrictEqual(lines('短。很長很長很長很長很長的一句話在這裡。短。'), ['短。', '很長很長很長很長很長的一句話在這裡。', '短。']);
  assert.deepStrictEqual(lines('這個故事是真的嗎？一半是真的，後面那一半是傳說。'), ['這個故事是真的嗎？', '一半是真的，後面那一半是傳說。']);
  assert.deepStrictEqual(lines('太好了！我們終於把這件事情做完了。'), ['太好了！', '我們終於把這件事情做完了。']);
  assert.deepStrictEqual(lines('真的假的？！我完全不相信這種事情會發生。'), ['真的假的？！', '我完全不相信這種事情會發生。']);          // 連著的標點
  assert.deepStrictEqual(lines('等一下……你剛剛說的那句話是什麼意思呢？請再說一次。'), ['等一下……你剛剛說的那句話是什麼意思呢？', '請再說一次。']);
  assert.deepStrictEqual(lines('「你確定嗎？」他問了一次又一次。然後就離開了那個地方。'), ['「你確定嗎？」他問了一次又一次。', '然後就離開了那個地方。']);   // 對話不從中間斷
  assert.deepStrictEqual(lines('他說（真的嗎？我不信。）之後就走了，再也沒有回來過。'), ['他說（真的嗎？我不信。）之後就走了，再也沒有回來過。']);
  assert.deepStrictEqual(lines('算出 n! 種排法，其中 a != b 的有幾種？答案是一半。'), ['算出 n! 種排法，其中 a != b 的有幾種？', '答案是一半。']);   // 半形的只認接在中文後面的
  assert.deepStrictEqual(lines('只有一句而且後面沒有字。'), ['只有一句而且後面沒有字。']);                                      // 結尾不多一行
  assert.deepStrictEqual(lines('後面還有粗體或式子。', true), ['後面還有粗體或式子。', '']);
  assert.deepStrictEqual(lines('沒有句尾的一段文字'), ['沒有句尾的一段文字']);
});

test('靜態頁的句尾換行：只動段落裡的文字；標題、按鈕、程式、式子、引用編號不動；做兩次結果一樣', () => {
  const { breakHtml } = require('../classroom-static.js');
  assert.strictEqual(breakHtml('<p>第一句比較長一點點喔。第二句也是比較長的。</p>'), '<p>第一句比較長一點點喔。<br>第二句也是比較長的。</p>');
  assert.strictEqual(breakHtml('<h4>標題比較長一點點喔。標題的第二句也很長。</h4><pre class="cr-pre">程式比較長一點點喔。程式的第二句也很長。</pre>'), '<h4>標題比較長一點點喔。標題的第二句也很長。</h4><pre class="cr-pre">程式比較長一點點喔。程式的第二句也很長。</pre>');
  assert.strictEqual(breakHtml('<p>要自己先<strong>想辦法。</strong>接著還有一句比較長的話。</p>'), '<p>要自己先<strong>想辦法。<br></strong>接著還有一句比較長的話。</p>');   // 句尾在粗體的最後面
  assert.strictEqual(breakHtml('<p>這一句後面是引用編號，不用換行。<span class="cr-cites">[1]</span></p>'), '<p>這一句後面是引用編號，不用換行。<span class="cr-cites">[1]</span></p>');
  assert.strictEqual(breakHtml('<p>這一句的後面接著一個式子。<span class="katex">x。y。zzzzzzzzzzz。w</span>式子後面的字。</p>'), '<p>這一句的後面接著一個式子。<br><span class="katex">x。y。zzzzzzzzzzz。w</span>式子後面的字。</p>');
  assert.strictEqual(breakHtml('<button>按鈕上的字比較長一點。第二句也是比較長的。</button><p class="cr-sub">例題 1：題目比較長一點點。第二句也是比較長的。</p>'), '<button>按鈕上的字比較長一點。第二句也是比較長的。</button><p class="cr-sub">例題 1：題目比較長一點點。第二句也是比較長的。</p>');
  for (const p of broken.filter(x => /^csie\/\w+\/(?!index)\w+\.html$/.test(x.path))) {
    const body = p.html.slice(p.html.indexOf('<article'), p.html.indexOf('</article>'));
    assert.strictEqual(breakHtml(body), body, `${p.path} 再做一次會多出換行`);
    assert.ok(!/<br><\/(p|li|blockquote)>/.test(body), `${p.path} 段落的最後多了一個空行`);
    for (const inside of body.match(/<pre[^>]*>[\s\S]*?<\/pre>|<h[34][^>]*>[\s\S]*?<\/h[34]>|<button[^>]*>[\s\S]*?<\/button>/g) || []) assert.ok(!inside.includes('<br>'), `${p.path} 的標題、按鈕或程式裡被插了換行`);
  }
  const sample = broken.find(p => p.path === 'csie/data_mining/overview.html').html;
  assert.ok(sample.includes('一半是真的。<br>1992 年確實有顧問分析了一百多萬筆購物紀錄'));
});

test('常見誤解的引用編號接在正解那句話的後面（同一個 span 裡），不是另外一格', () => {
  let seen = 0;
  for (const p of pages) {
    for (const line of p.html.match(/<p class="cr-trap-line right">[\s\S]*?<\/p>/g) || []) {
      if (!line.includes('cr-cites')) continue; seen += 1;
      // 編號在正解的文字那個 span 裡：後面直接收尾，或是先接翻到別頁的連結再收尾
      assert.match(line, /^<p class="cr-trap-line right"><span class="cr-sr">[^<]*<\/span><span>[\s\S]*<span class="cr-cites">[\s\S]*<\/span>(?: <a class="cr-link cr-see"[\s\S]*<\/a>)?<\/span><\/p>$/, `${p.path} 的引用編號沒有包在正解的文字裡`);
    }
  }
  assert.ok(seen > 10);
});

test('一段同時有引用編號和翻到別頁的連結：編號排在連結前面，貼著那句話', () => {
  let both = 0;
  for (const p of pages) for (const part of p.html.match(/<(p|li|span)[^>]*>(?:(?!<\/?(?:p|li)[ >]).)*?cr-cites(?:(?!<\/?(?:p|li)[ >]).)*?<\/\1>/gs) || []) {
    if (!part.includes('cr-see')) continue; both += 1;
    assert.ok(part.indexOf('class="cr-cites"') < part.indexOf('cr-link cr-see'), `${p.path}：引用編號排在連結後面了`);
  }
  assert.ok(both > 0, '全站至少要有一段同時有引用和連結，這條測試才量得到東西');
});
