// classroom-static.js — CSIE 課程每一頁的靜態 HTML（給搜尋引擎讀，scripts/build-seo.js 包外框寫檔）。
// csie/index.html 課程目錄、csie/<課>/index.html 一門課的目錄、csie/<課>/<頁>.html 一頁講義；
// 講義頁的文字先寫進 HTML，JS 載入後 classroom-view.js 換成有圖、沙盒、追蹤器的互動版
const fs = require('fs');
const path = require('path');
const Classroom = require('./classroom.js');
const { COURSES, grouped } = require('./csie.js');
const { NAMES } = require('./verdict.js');

const SITE = 'https://tsun-u.github.io/it24hr/';
const AUTHORS = [{ '@type': 'Person', name: 'Tsun-u' }, { '@type': 'Person', name: 'ATone' }];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const tag = (name, cls, inner) => `<${name}${cls ? ` class="${cls}"` : ''}>${inner}</${name}>`;
const text = (name, cls, s) => tag(name, cls, esc(s));

const readyCourses = () => COURSES.filter(c => c.ready);
const written = (course) => Classroom.items(course).filter(it => Classroom.PAGES[course]?.[it.id]);

// 講義頁要載的 JS：共用的幾支、這門課 classroom/<課>/ 底下每一頁、畫面
function lessonScripts(course) {
  const files = fs.readdirSync(path.join(__dirname, 'classroom', course)).filter(f => f.endsWith('.js')).sort();
  return ['vendor/rough.js', ...Classroom.vendorOf(course).scripts, 'icons.js', 'verdict.js', 'classroom.js', ...files.map(f => `classroom/${course}/${f}`), 'classroom-view.js', 'csie.js'];
}

// 引用編號（同互動版）：cited(html, ids) 在一段文字最後接一組 [1][3]，每個來源第一次出現的那一個帶錨點；
// sources() 是頁尾照編號排的資料來源，各有一個跳回第一次引用處的「↩」。order 是那一頁的段落順序
function citer(page, order) {
  const cites = Classroom.citations(page, order); const seen = new Set();
  const cited = (html, ids) => {
    if (!ids || !ids.length) return html;
    const group = tag('span', 'cr-cites', ids.map((id) => {
      const anchor = seen.has(id) ? '' : ` id="cite-${esc(id)}"`; seen.add(id);
      return `<a class="cr-cite"${anchor} href="#src-${esc(id)}" aria-label="資料來源 ${cites.numberOf[id]}">[${cites.numberOf[id]}]</a>`;
    }).join(''));
    // 這段如果有翻到別頁的連結（→ 某頁），編號排在連結前面，貼著它作證的那句話；沒有就接在最後
    const link = html.indexOf('<a class="cr-link cr-see"');
    if (link >= 0) return `${html.slice(0, link)}${group} ${html.slice(link)}`;
    return html.replace(/<\/[a-z]+>$/, end => group + end);
  };
  const sources = () => tag('ol', 'cr-sources', cites.ordered.map(({ id, title, url }) => `<li id="src-${esc(id)}"><a class="cr-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a><a class="cr-cite-back" href="#cite-${esc(id)}" aria-label="回到第一次引用的地方">↩</a></li>`).join(''));
  return { cited, sources };
}

// ── 講義頁的內文，段落和 classroom-view.js 的 pageNode 一樣；圖、沙盒、追蹤器只有互動版 ──
// 頁首的提醒和最後更新日期（頁有寫 notice 才有），跟互動版同一個樣子
function noticeBlock(page) {
  if (!page.notice) return [];
  const { text: body, updated } = page.notice;
  return [`<aside class="cr-notice" role="note">${text('span', '', body)}<span class="cr-notice-date">最後更新：<time datetime="${esc(updated)}">${esc(Classroom.dateText(updated))}</time></span></aside>`];
}

function lessonBody(course, id, page) {
  if (page.layout === 'short') return shortBody(course, id, page);
  const langs = Classroom.LANGS[course];
  const sec = (title, ...inner) => tag('section', 'cr-sec', [text('h4', '', title), ...inner].join(''));
  // 一段文字；{ text, see } 的 see 是翻到別頁的連結，lead 是開頭粗體的小標（同 classroom-view 的 prose）
  const prose = (name, t) => {
    if (typeof t === 'string') return text(name, '', t);
    const links = [].concat(t.see || []).map((to) => {
      const [c, pid] = to.includes('/') ? to.split('/') : [course, to];
      return `<a class="cr-link cr-see" href="${Classroom.href(course, c, pid)}" target="_blank" rel="noopener">→ ${esc(Classroom.item(c, pid).zh)}</a>`;
    });
    return tag(name, '', `${t.lead ? text('strong', 'cr-lead', `${t.lead}：`) : ''}${esc(t.text)} ${links.join('')}`);
  };
  const ul = (arr) => tag('ul', '', arr.map(t => prose('li', t)).join(''));
  const hook = (s) => text('p', 'cr-hook', s);
  const pre = (s) => text('pre', 'cr-pre', s.replace(/\n$/, ''));
  const table = (rows) => tag('table', 'cr-big-o', rows.map(([a, b]) => tag('tr', '', text('td', '', a) + text('td', 'mono', b))).join(''));
  const traps = tag('div', 'cr-traps', page.traps.map(({ wrong, right, see }) => tag('div', 'cr-trap',
    tag('p', 'cr-trap-line wrong', `${text('span', 'cr-sr', '誤解：')}${text('span', '', wrong)}`)
    + tag('p', 'cr-trap-line right', `${text('span', 'cr-sr', '正解：')}${prose('span', see ? { text: right, see } : right)}`))).join(''));
  const stdin = (s) => (s === undefined ? '' : text('p', 'cr-tr-label', '輸入') + text('pre', 'cr-tr-stdin', s.replace(/\n$/, '')));
  const output = (s) => text('p', 'cr-out mono', `輸出：${s}`);
  const langName = (v) => langs.find(([k]) => k === v)[1];

  if (page.layout === 'reference') {
    return [
      sec('生活比喻', hook(page.analogy)),
      sec('什麼時候會用到', ul(page.uses)),
      sec('核心觀念', ...page.concept.map(t => prose('p', t))),
      sec('怎麼算', ...page.howto.map(({ title, code, note }) => tag('div', 'cr-howto', text('p', 'cr-sub', title) + pre(code) + text('p', '', note)))),
      sec('常見誤解', traps),
      ...(Classroom.complexityTable(course).length ? [sec('總表', tag('table', 'cr-big-o cr-overview', Classroom.complexityTable(course).map(g =>
        tag('tr', '', `<th colspan="2"><a class="cr-link" href="${Classroom.href(course, course, g.id)}">${esc(`${g.name}　${g.zh}`)}</a></th>`)
        + g.rows.map(([op, o]) => tag('tr', '', text('td', '', op) + text('td', 'mono', o))).join('')).join('')))] : []),   // 那門課有複雜度表才放
      sec('總結', hook(page.summary)),
    ];
  }
  if (page.layout === 'program' || page.layout === 'concept') {
    // 四種語言的程式一份接一份，加上輸入、輸出（實作和課外補充的範例共用）
    const program = (c) => tag('div', 'cr-code', langs.map(([v, label]) => text('p', 'cr-sub', label) + pre(c[v])).join('') + stdin(c.stdin) + output(c.output));
    // 試試看只放題目和選項：答案和解析留給互動版，搜尋結果的摘要才不會直接印出答案
    const tryit = (page.tryit || []).map((q, k) => tag('div', 'cr-try',
      tag('p', 'cr-try-q', text('span', 'cr-try-kind', q.kind) + text('span', '', `${k + 1}. ${q.prompt}`))
      + text('p', 'cr-sub', langName(langs[0][0])) + pre(q.code[langs[0][0]]) + stdin(q.stdin)
      + tag('ol', 'cr-try-opts', q.options.map(o => text('li', '', o)).join(''))));
    return [
      sec('生活應用', hook(page.analogy)),
      ...(page.review ? [sec('複習', ...page.review.map(t => (t.quote ? text('blockquote', 'cr-quote', t.quote) : prose('p', t))))] : []),
      sec('核心觀念', ...page.concept.map(t => prose('p', t))),
      sec('什麼時候會用到', ul(page.uses)),
      // 觀念頁（concept）多一段「怎麼算」，實作和試試看有才放
      ...(page.howto ? [sec('怎麼算', ...page.howto.map(({ title, code, note }) => tag('div', 'cr-howto', text('p', 'cr-sub', title) + pre(code) + text('p', '', note))))] : []),
      sec('常見誤解', traps),
      ...(page.code ? [sec('實作', program(page.code))] : []),
      ...(page.cost ? [sec('跑幾步', table(page.cost.rows), prose('p', page.cost.note))] : []),
      ...(tryit.length ? [sec('試試看', ...tryit)] : []),
      sec('總結', hook(page.summary)),
      ...(page.extra ? [sec('課外補充', ...page.extra.map(t => prose('p', t) + (t.code ? program(t.code) : '')))] : []),
    ];
  }
  if (page.layout === 'math' || page.layout === 'story') return mathBody(course, page, { sec, langs, pre, stdin, output });
  const stamp = page.stamp && NAMES[page.stamp];
  const code = () => langs.map(([v, label]) => text('p', 'cr-sub', `${label}：用內建的`) + pre(page.code[v].builtin)
    + text('p', 'cr-sub', `${label}：自己刻（考試要手寫）`) + pre(page.code[v].handmade)).join('');
  // 引用編號（有寫 sources 的頁才有）
  const { cited, sources: sourceList } = citer(page, Classroom.lessonOrder(course));
  const citedTraps = () => tag('div', 'cr-traps', page.traps.map(({ wrong, right, see, cite }) => tag('div', 'cr-trap',
    tag('p', 'cr-trap-line wrong', `${text('span', 'cr-sr', '誤解：')}${text('span', '', wrong)}`)
    + tag('p', 'cr-trap-line right', `${text('span', 'cr-sr', '正解：')}${cited(prose('span', see ? { text: right, see } : right), cite)}`))).join(''));
  // 段落順序跟互動版同一份（Classroom.lessonOrder）；圖解和沙盒要 JS 才畫得出來，靜態頁沒有
  const build = {
    sources: () => page.sources && sec('資料來源', sourceList()),
    definition: () => page.definition && sec('一句話定義', hook(page.definition)),
    analogy: () => sec('生活比喻', hook(page.analogy)),
    review: () => page.review && sec('複習', ...page.review.map(t => (t.quote ? text('blockquote', 'cr-quote', t.quote) : prose('p', t)))),
    // 試試看只放題目和選項：答案和說明留給互動版
    tryit: () => page.tryit && sec('試試看', ...page.tryit.map((q, k) => {
      const [first, ...rest] = Classroom.linesOf(q.prompt);
      const lines = (x, mono) => text('div', `cr-lines${mono ? ' mono' : ''}`, Classroom.linesOf(x).join('\n'));
      return tag('div', 'cr-try', text('p', 'cr-try-q math', `${k + 1}. ${first}`) + (rest.length ? lines(rest) : '') + (q.lines ? lines(q.lines, q.mono) : '')
        + tag('ol', 'cr-try-opts', q.options.map(o => text('li', '', o)).join('')));
    })),
    uses: () => sec('什麼時候會用到', tag('ul', '', page.uses.map(t => cited(prose('li', t), t.cite)).join(''))),
    concept: () => sec('核心觀念', ...page.concept.map(t => cited(prose('p', t), t.cite))),
    game: () => page.game && sec('你在遊戲裡為什麼是它', ...(stamp ? [text('p', 'stamp', stamp.name), text('p', 'cr-stamp-line', `「${stamp.line}」`)] : []), text('p', '', page.game)),
    traps: () => sec('常見誤解', citedTraps()),
    code: () => page.code && sec('實作', tag('div', 'cr-code', code() + output(page.code.output))),   // 沒有程式的頁不放這一段
    complexity: () => page.complexity && sec('時間複雜度', table(page.complexity), text('p', 'cr-hint', 'O(1)、O(n) 是什麼意思、怎麼算，見附錄「時間複雜度」。')),
    summary: () => sec('總結', hook(page.summary)),
    extra: () => page.extra && sec('課外補充', ...page.extra.map(t => cited(prose('p', t), t.cite))),
  };
  return Classroom.lessonOrder(course).filter(key => build[key]).map(key => build[key]()).filter(Boolean);
}

// 短頁（layout: 'short'，數位素養）的內文。圖要 JS 才畫得出來，這裡先放替代文字；選項的回覆、每一段取景、練習的每個回覆全部攤開
function shortBody(course, id, page) {
  const rich = (name, cls, s) => tag(name, cls, Classroom.boldParts(s).map(part => (part.bold ? text('strong', '', part.text) : esc(part.text))).join(''));
  const post = (p) => tag('div', 'sp-post', text('div', 'sp-who', p.who) + (p.scene ? text('p', 'sp-pic', `圖：${p.alt || page.alts[p.scene]}`) : '') + text('p', 'sp-say', `「${p.text}」`));
  const answered = (choice, reply) => text('p', 'sp-option', choice) + text('p', 'sp-reply', reply);
  const head = (s) => text('h4', 'sp-head', s);
  const pair = (cls, [title, body]) => tag('div', cls, `${text('strong', '', title)}<br>${esc(body)}`);
  return [
    rich('p', '', page.story[0]), post(page.post), rich('p', '', page.story[1]),
    head(page.ask.prompt), tag('div', 'sp-ask', page.ask.options.map(o => answered(o.text, o.reply)).join('')),
    ...(page.zoom ? [head(page.zoom.title), tag('ol', 'sp-views', page.zoom.views.map(v => text('li', '', v.say)).join(''))] : []),
    ...page.explain.map(s => rich('p', '', s)),
    head(page.looks.title), tag('ol', 'sp-looks', page.looks.items.map((it, k) => tag('li', '', text('span', 'sp-num', k + 1) + pair('', it))).join('')),
    head('換你試試'), rich('p', '', page.practice.intro),
    ...page.practice.items.map(it => tag('div', 'sp-item', post(it) + page.practice.choices.map((choice, k) => answered(choice, it.replies[k])).join(''))),
    head('記住一句話'), text('p', 'sp-keep', page.remember),
    head('接下來，挑一件做就好'), ...page.next.map(it => pair('sp-next', it)),
    `<details class="sp-facts" open>${text('summary', '', '資料從哪裡來')}${page.facts.map(s => rich('p', '', s)).join('')}${tag('ul', '', page.sources.map(({ title, url }) => `<li><a class="cr-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a></li>`).join(''))}</details>`,
    // 頁尾再放一組上一頁、下一頁：讀到最後不用捲回最上面找
    ...((({ prev, next }) => (prev || next ? [`<nav class="sp-turn" aria-label="換頁">${[[prev, '上一頁'], [next, '下一頁']].filter(([to]) => to).map(([to, word]) => `<a class="sp-btn" href="${Classroom.href(course, course, to.id)}">${text('small', '', word)}${esc(to.zh)}</a>`).join('')}</nav>`] : []))(Classroom.neighbors(course, id))),
  ];
}

// 數學課（layout: 'math'）的內文：$…$ 的式子在建置時用 KaTeX 排好（vendor 裡有才排，沒有就照原樣）；圖解和沙盒只有互動版
const katex = fs.existsSync(path.join(__dirname, 'vendor', 'katex', 'katex.min.js')) ? require('./vendor/katex/katex.min.js') : null;
function mathBody(course, page, { sec, langs, pre, stdin, output }) {
  // 那門課有載 KaTeX，文字裡的 $…$ 才當成式子排；其他課（計算機概論）照原樣
  const useTex = katex && Classroom.vendorOf(course).scripts.some(file => file.includes('katex'));
  const rich = (name, cls, s) => (useTex ? tag(name, cls, Classroom.mathParts(s).map(part => (part.text !== undefined ? esc(part.text) : katex.renderToString(part.tex, { throwOnError: false }))).join('')) : text(name, cls, s));
  const prose = (name, t) => {
    if (typeof t === 'string') return rich(name, '', t);
    const links = [].concat(t.see || []).map((to) => {
      const [c, pid] = to.includes('/') ? to.split('/') : [course, to];
      return `<a class="cr-link cr-see" href="${Classroom.href(course, c, pid)}" target="_blank" rel="noopener">→ ${esc(Classroom.item(c, pid).zh)}</a>`;
    });
    return rich(name, '', `${t.text} `).replace(/<\/[a-z]+>$/, end => links.join('') + end);
  };
  const hook = (s) => rich('p', 'cr-hook', s);
  const { cited, sources: sourceList } = citer(page, Classroom.lessonOrder(course, page.layout));
  const lines = (x, mono) => rich('div', `cr-lines${mono ? ' mono' : ''}`, Classroom.linesOf(x).join('\n'));
  const build = {
    definition: () => page.definition && sec('一句話定義', hook(page.definition)),
    analogy: () => sec(Classroom.sectionTitle(course, 'analogy', '生活比喻'), hook(page.analogy)),
    // 先猜猜看只放題目、選項和這一頁的目標；答案和每個選項的說明印在試試看的延伸題下面，不跟題目放一起
    guess: () => page.guess && sec('先猜猜看', tag('div', 'cr-try cr-guess', rich('p', 'cr-try-q math', page.guess.prompt)
      + tag('ol', 'cr-try-opts', page.guess.options.map(o => rich('li', '', o)).join('')) + rich('blockquote', 'cr-quote', page.guess.goal))),
    review: () => page.review && sec('複習', ...page.review.map(t => (t.quote ? rich('blockquote', 'cr-quote', t.quote) : prose('p', t)))),
    // 動手做：每種裝置的做法都列出來（互動版才有切換裝置的鈕）
    handson: () => page.handson && sec('動手做', ...page.handson.map(({ task, note, systems }, k) => tag('div', 'cr-handson-task', rich('p', 'cr-sub', `${k + 1}. ${task}`)
      + Classroom.DEVICES.filter(([v]) => systems[v]).map(([v, label]) => text('p', 'cr-handson-device', label) + rich('p', '', `怎麼做：${systems[v].do}`) + rich('p', '', `會看到：${systems[v].see}`)
        + (systems[v].stuck ? rich('p', 'cr-hint', `卡住了：${systems[v].stuck}`) : '')).join('') + (note ? rich('p', 'cr-hint', note) : '')))),
    story: () => sec('故事', tag('ol', 'cr-story', page.story.map(({ when, title, text: body, cite }) => tag('li', '', text('span', 'cr-story-when mono', when) + text('strong', '', title) + cited(rich('p', '', body), cite))).join(''))),
    sources: () => page.sources && sec('資料來源', sourceList()),
    uses: () => page.uses && sec('什麼時候會用到', tag('ul', '', page.uses.map(t => prose('li', t)).join(''))),
    concept: () => sec('核心觀念', ...page.concept.map(t => cited(prose('p', t), t.cite))),
    examples: () => page.examples && sec('例題', ...page.examples.map(({ title, steps, answer }) => tag('div', 'cr-example', rich('p', 'cr-sub', title)
      + tag('ol', 'cr-steps', steps.map(({ line, why, mono }) => tag('li', '', lines(line, mono) + rich('p', 'cr-step-why', why))).join(''))
      + (answer ? rich('p', 'cr-example-answer', answer) : '')))),
    traps: () => sec('常見誤解', tag('div', 'cr-traps', page.traps.map(({ wrong, right, see, cite }) => tag('div', 'cr-trap',
      tag('p', 'cr-trap-line wrong', `${text('span', 'cr-sr', '誤解：')}${rich('span', '', wrong)}`)
      + tag('p', 'cr-trap-line right', `${text('span', 'cr-sr', '正解：')}${cited(prose('span', see ? { text: right, see } : right), cite)}`))).join(''))),
    code: () => page.code && sec(Classroom.codeTitle(course), tag('div', 'cr-code', langs.map(([v, label]) => text('p', 'cr-sub', label) + pre(page.code[v])).join('') + stdin(page.code.stdin) + output(page.code.output))),
    // 試試看只放題目和選項：答案和說明留給互動版
    tryit: () => sec('試試看', ...page.tryit.map((q, k) => {
      const [first, ...rest] = Classroom.linesOf(q.prompt);
      const guess = q.extends === 'guess' && page.guess;
      // 先猜猜看的延伸題下面：回到一開始那題，印出答案和四個選項各自的說明
      const back = guess ? tag('div', 'cr-guess-recall', rich('p', 'cr-sub', `回到一開始那題：${guess.prompt}`)
        + rich('p', '', `答案是 (${'ABCD'[guess.answer]})「${guess.options[guess.answer]}」。`)
        + guess.why.map((why, j) => rich('p', '', `(${'ABCD'[j]}) ${why}`)).join('')) : '';
      return tag('div', 'cr-try', rich('p', 'cr-try-q math', `${k + 1}. ${first}`) + (rest.length ? lines(rest) : '') + (q.lines ? lines(q.lines, q.mono) : '')
        + tag('ol', 'cr-try-opts', q.options.map(o => rich('li', '', o)).join('')) + back);
    })),
    summary: () => sec('總結', hook(page.summary)),
    extra: () => page.extra && sec('課外補充', ...page.extra.map(t => cited(prose('p', t), t.cite))),
  };
  return Classroom.lessonOrder(course, page.layout).filter(key => build[key]).map(key => build[key]()).filter(Boolean);
}

// 內文一句結束就換行（規則在 Classroom.sentenceLines）：把一頁內文的 HTML 走一遍，在該換行的句尾後面插 <br>。
// 只動段落裡的文字（Classroom.BREAKS），標題、按鈕、程式、式子不動；跟互動版 classroom-view.js 的 breakDom 是同一套判斷
function breakHtml(html) {
  const { BREAKS, sentenceLines } = Classroom; const VOID = ['br', 'img', 'hr', 'input', 'meta', 'link'];
  const tokens = html.match(/<[^>]+>|[^<]+/g) || []; const open = []; const out = [];
  const read = (tag) => ({ name: (tag.match(/^<\/?([a-zA-Z0-9-]+)/) || [])[1].toLowerCase(), classes: ((tag.match(/\sclass="([^"]*)"/) || [])[1] || '').split(/\s+/) });
  tokens.forEach((token, k) => {
    if (token[0] !== '<') {
      const inBlock = open.some(el => BREAKS.blockTags.includes(el.name) || el.classes.some(c => BREAKS.blockClasses.includes(c)));
      const skipped = open.some(el => BREAKS.skipTags.includes(el.name) || el.classes.some(c => BREAKS.skipClasses.includes(c)));
      if (!inBlock || skipped || !Classroom.hasSentenceEnd(token)) { out.push(token); return; }
      // 後面還有沒有內容：先跳過緊接著的行內結束標籤（句號在粗體的最後面），再看下一個是不是文字，或是一個行內的元素（<br>、引用編號、翻頁連結不算）
      let j = k + 1; while (tokens[j] && tokens[j].startsWith('</') && BREAKS.inlineTags.includes(read(tokens[j]).name)) j += 1;
      const next = tokens[j] || ''; const element = next[0] === '<';
      const more = element ? next[1] !== '/' && read(next).name !== 'br' && !read(next).classes.some(c => BREAKS.tails.includes(c)) : j > k + 1 && next.trim() !== '';
      out.push(sentenceLines(token, more).join('<br>'));
      return;
    }
    out.push(token);
    if (token[1] === '!' || token.endsWith('/>')) return;
    const el = read(token);
    if (token[1] === '/') { const at = open.map(o => o.name).lastIndexOf(el.name); if (at >= 0) open.length = at; } else if (!VOID.includes(el.name)) open.push(el);
  });
  return out.join('');
}

// 窄螢幕用的翻頁列（桌機不顯示）：上一頁｜這一頁的名字和第幾頁（按了展開整份目錄）｜下一頁。上一頁、下一頁跳過還沒寫好的頁
function pager(course, current) {
  const { prev, next, number, total } = Classroom.neighbors(course, current); const item = Classroom.item(course, current);
  const step = (to, word, label) => (to
    ? `<a class="cr-pager-step" href="${Classroom.href(course, course, to.id)}" aria-label="${label}：${esc(to.zh)}">${word}</a>`
    : `<span class="cr-pager-step off" aria-hidden="true">${word}</span>`);
  return tag('div', 'cr-pager', step(prev, '‹ 上一頁', '上一頁')
    + `<button type="button" class="cr-pager-now" aria-expanded="false" aria-controls="cr-nav">${text('span', 'cr-pager-name', item.zh)}${text('small', '', `第 ${number}／${total} 頁・目錄`)}</button>`
    + step(next, '下一頁 ›', '下一頁'));
}

// 講義頁左欄的目錄：寫好的是連結，準備中的不是
function nav(course, current) {
  const PAGES = Classroom.PAGES[course] || {};
  return `<nav class="cr-nav" id="cr-nav">${Classroom.TOC[course].map(g => text('p', 'cr-group', g.group) + g.items.map((it) => {
    // 不放英文的課（數位素養）只有中文名：中文名當主要的那一行，準備中另外一行小字
    const inner = it.name ? text('span', 'mono', it.name) + text('small', '', PAGES[it.id] ? it.zh : `${it.zh}・準備中`)
      : text('span', '', it.zh) + (PAGES[it.id] ? '' : text('small', '', '準備中'));
    const kind = it.name ? 'cr-item' : 'cr-item plain';
    if (!PAGES[it.id]) return tag('span', `${kind} soon`, inner);
    return `<a class="${kind}${it.id === current ? ' on' : ''}" href="${Classroom.href(course, course, it.id)}">${inner}</a>`;
  }).join('')).join('')}</nav>`;
}

// description 至少 20 字：「中文名（英文名）：」加上那頁的比喻；比喻太長就只取第一句。短頁沒有比喻，用開場的那則消息
function lessonDescription(item, page) {
  if (page.layout === 'short') return `${item.zh}　${page.story[0]}「${page.post.text}」${page.story[1]}`;
  const first = page.analogy.length > 90 ? page.analogy.slice(0, page.analogy.search(/[。？！]/) + 1) || page.analogy : page.analogy;
  return `${item.zh}（${item.name}）：${first}`;
}

function lessonPage(c, it) {
  const page = Classroom.PAGES[c.id][it.id];
  const description = lessonDescription(it, page);
  const html = [
    `<a class="csie-back" href="index.html">‹ ${esc(c.name)}</a>`,
    text('h2', 'csie-course-title', c.name),
    tag('div', 'csie-room', tag('div', page.layout === 'short' ? 'cr-main cr-main-short' : 'cr-main', pager(c.id, it.id) + nav(c.id, it.id)
      + tag('div', 'cr-body', tag('article', page.layout === 'short' ? 'cr-page cr-short' : 'cr-page', [text('h3', 'cr-title', Classroom.label(it)), ...noticeBlock(page), ...lessonBody(c.id, it.id, page)].map(breakHtml).join('\n'))))),
  ].join('\n');
  return {
    path: `csie/${c.id}/${it.id}.html`, title: `${Classroom.label(it)}｜${c.name}｜CSIE 課程｜IT24hr`, description, html,
    scripts: lessonScripts(c.id), styles: Classroom.vendorOf(c.id).styles,
    jsonld: { '@type': 'Article', headline: Classroom.label(it, ' '), description, inLanguage: 'zh-Hant-TW', author: AUTHORS, image: `${SITE}assets/og-image.jpg`,
      isPartOf: { '@type': 'Course', name: c.name, url: `${SITE}csie/${c.id}/index.html` } },
  };
}

// 一門課的目錄：分組、每頁一張卡
function coursePage(c) {
  const PAGES = Classroom.PAGES[c.id];
  const html = [
    '<a class="csie-back" href="../index.html">‹ 所有課程</a>',
    text('h2', 'csie-course-title', c.name),
    text('p', 'csie-intro', c.note),
    ...Classroom.TOC[c.id].map(g => text('h3', 'csie-group', g.group) + tag('div', 'csie-courses', g.items.map((it) => {
      const inner = text('strong', '', Classroom.label(it)) + text('small', '', PAGES[it.id] ? '開始讀' : '準備中');
      return PAGES[it.id] ? `<a class="csie-course" href="${it.id}.html">${inner}</a>` : tag('div', 'csie-course soon', inner);
    }).join(''))),
    // 想再深入：這門課讀完可以接著看的外部資源（有登記才出現），連結開新分頁
    ...(Classroom.FURTHER[c.id] ? [text('h3', 'csie-group', '想再深入') + tag('ul', 'csie-further', Classroom.FURTHER[c.id].map(({ title, by, note, url }) => tag('li', '',
      `<a class="cr-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(title)}</a>${text('small', '', by)}${text('p', '', note)}`)).join(''))] : []),
  ].join('\n');
  return {
    path: `csie/${c.id}/index.html`, title: `${c.name}｜CSIE 課程｜IT24hr`, description: `${c.name}的互動講義：${c.note}`, html, type: 'website',
    jsonld: { '@type': 'Course', name: c.name, description: c.note, inLanguage: 'zh-Hant-TW', isAccessibleForFree: true, provider: { '@type': 'Organization', name: 'IT24hr', sameAs: SITE } },
  };
}

// 課程目錄：入口加四區，每一區底下是那一區的課，開了的連到那門課
function indexPage() {
  const html = [
    text('p', 'csie-intro', '寫給想認識資訊工程的人：從高中生、準備 APCS 和大學申請，到準備證照、研究所考試的學生，和想補基礎的上班族。還不知道從哪一門看起，可以先看最上面的「從這裡開始」：想先認識電腦看計算機概論，想直接動手寫程式看 APCS 程式設計。後面分成四區，同一區裡由淺到深排。'),
    // 一區一個標題，底下是那一區的課；還沒開的課也列出來，標籌備中
    ...grouped().map(g => text('h3', 'csie-group', g.name) + tag('div', 'csie-courses', g.courses.map((c) => {
      const inner = text('strong', '', c.name) + text('span', '', c.note) + text('small', '', c.ready ? '開始讀' : '籌備中');
      return c.ready ? `<a class="csie-course" href="${c.id}/index.html">${inner}</a>` : tag('div', 'csie-course soon', inner);
    }).join(''))),
  ].join('\n');
  return {
    path: 'csie/index.html', title: 'CSIE 課程｜IT24hr', type: 'website', html,
    description: `${readyCourses().map(c => c.name).join('、')}的免費互動講義：每頁有圖解、可以按的沙盒或一行一行跑的程式追蹤器，和四種語言的程式。`,
  };
}

function staticPages() {
  return [indexPage(), ...readyCourses().flatMap(c => [coursePage(c), ...written(c.id).map(it => lessonPage(c, it))])];
}

module.exports = { staticPages, lessonScripts, lessonPage, breakHtml };
