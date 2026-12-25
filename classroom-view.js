// classroom-view.js — 小教室講義頁的互動版：csie/<課>/<頁>.html 的右欄（左欄目錄和預先寫好的文字由 classroom-static.js 產生）。
// 目錄在 classroom.js、每頁的內容和圖在 classroom/<課程>/<id>.js；圖用 rough.js 畫成手繪風的 SVG（vendor/rough.js）
(function (root) {
  const h = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };
  const SVG = 'http://www.w3.org/2000/svg';
  const svgEl = (w, hgt) => { const s = document.createElementNS(SVG, 'svg'); s.setAttribute('viewBox', `0 0 ${w} ${hgt}`); s.setAttribute('width', w); s.setAttribute('height', hgt); return s; };
  const svgText = (s, x, y, text, size = 15) => {
    const t = document.createElementNS(SVG, 'text'); t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('text-anchor', 'middle');
    t.setAttribute('dominant-baseline', 'central'); t.setAttribute('font-size', size); t.setAttribute('class', 'cr-num'); t.textContent = text; s.append(t); return t;
  };
  // 每頁畫圖用的工具：page.draw(kit, state, { sandbox }) 把沙盒的一個狀態畫成 SVG（分格圖每一步畫一次，沙盒呼叫時 sandbox 是 true，各圖自己決定大小）。
  // 顏色：INK 線、FILL 一般的格子、NEW 這一步動到的
  const kit = { h, svgEl, svgText, rough: root.rough, INK: '#1f2328', FILL: '#9cc3f5', NEW: '#ffd166' };
  // 準確的座標圖（線性代數）：回傳一個正方形的容器，掛上畫面後才建立 JSXGraph 的圖板（它要量容器的大小），再呼叫 build(board) 畫內容。
  // range 是座標軸的範圍（−range～range，兩軸一格一樣長）；函數圖改給 box: [左, 上, 右, 下]，兩軸各自縮放。
  // live 是可以拖的圖，其他的圖不吃滑鼠和觸控，手指滑過去照常捲動頁面
  kit.board = ({ range, box: bounds, live = false }, build) => {
    const box = h('div', `cr-board jxgbox${live ? ' live' : ''}`);
    const start = () => {
      if (!box.isConnected) { requestAnimationFrame(start); return; }
      const board = root.JXG.JSXGraph.initBoard(box, {
        boundingbox: bounds || [-range, range, range, -range], keepAspectRatio: !bounds, axis: true, grid: true,
        showNavigation: false, showCopyright: false, pan: { enabled: false }, zoom: { enabled: false }, browserPan: true,
      });
      build(board);
    };
    start();
    return box;
  };
  // 箭頭端的點：互動圖（live）可以拖，吸附整數格、夾在 −limit～limit，放開時把位置交給 onUp；其他的圖是看不見的固定點
  kit.tip = (board, xy, { live, limit, color, onUp }) => {
    const point = board.create('point', xy, { name: '', size: live ? 5 : 0, color, fixed: !live, snapToGrid: true, showInfobox: false });
    if (!live) return point;
    const clamp = (n) => Math.max(-limit, Math.min(limit, Math.round(n)));
    point.on('drag', () => { if (clamp(point.X()) !== point.X() || clamp(point.Y()) !== point.Y()) point.moveTo([clamp(point.X()), clamp(point.Y())]); });
    point.on('up', () => onUp(point.X(), point.Y()));
    return point;
  };
  // 圖旁邊的一塊式子（TeX 寫法，獨立一行的大小），例如跟著每一步變的矩陣
  kit.tex = (tex) => { const el = h('div', 'cr-figure-tex'); root.katex.render(tex, el, { displayMode: true, throwOnError: false }); return el; };
  // 被線性變換搬動的平面：e1、e2 是兩枝基本箭頭新位置的點（JSXGraph 的 point）。畫出搬動之後的格線（原本的 −span～span），
  // 回傳 moved(x, y)：原本在 (x, y) 的點現在的位置（一個看不見的點，跟著 e1、e2 動）
  kit.movedPlane = (board, e1, e2, { span = 8, color = '#8fb8ee' } = {}) => {
    const moved = (x, y) => board.create('point', [() => x * e1.X() + y * e2.X(), () => x * e1.Y() + y * e2.Y()], { visible: false });
    const line = (from, to) => board.create('segment', [from, to], { strokeColor: color, strokeWidth: 1, fixed: true, highlight: false });
    for (let k = -span; k <= span; k += 1) { line(moved(k, -span), moved(k, span)); line(moved(-span, k), moved(span, k)); }
    return moved;
  };

  function section(title, ...children) { const sec = h('section', 'cr-sec'); sec.append(h('h4', '', title), ...children); return sec; }
  // 連到另一頁講義的連結
  const pageLink = (cls, text, c, id) => { const a = h('a', cls, text); a.href = root.Classroom.href(course, c, id); return a; };
  // 一段文字；寫成 { text, see } 時後面多幾個翻到別頁的連結。see 是一個或一串頁 id；
  // 寫了 lead 的段落，開頭多一個粗體的小標「lead：」，跟內文同一行；
  // 同一門課寫頁 id，別門課寫「課程/頁 id」（例：ds/stack）
  const seeLinks = (see) => [].concat(see || []).map((to) => {
    const [c, id] = to.includes('/') ? to.split('/') : [course, to];
    const link = pageLink('cr-link cr-see', `→ ${root.Classroom.item(c, id).zh}`, c, id);
    link.target = '_blank'; link.rel = 'noopener';   // 開新分頁，兩頁可以對照著看
    return link;
  });
  function prose(tag, t) {
    if (typeof t === 'string') return h(tag, '', t);
    const el = h(tag); if (t.lead) el.append(h('strong', 'cr-lead', `${t.lead}：`));
    el.append(`${t.text} `, ...seeLinks(t.see));
    return el;
  }
  const ul = (arr) => { const l = h('ul'); for (const t of arr) l.append(prose('li', t)); return l; };

  // 常見誤解：一條一張小卡，上面是誤解、下面是正解
  function trapsNode(traps, say = prose) {   // say：怎麼排一段文字（數學頁的要認得式子）
    const line = (kind, icon, label, text) => {
      const p = h('p', `cr-trap-line ${kind}`);
      p.append(root.Icons.el(icon, 'cr-trap-icon'), h('span', 'cr-sr', label), say('span', text));
      return p;
    };
    const list = h('div', 'cr-traps');
    for (const { wrong, right, see } of traps) {   // see：正解後面接翻到別頁的連結
      const item = h('div', 'cr-trap');
      item.append(line('wrong', 'circle-x', '誤解：', wrong), line('right', 'circle-check', '正解：', see ? { text: right, see } : right));
      list.append(item);
    }
    return list;
  }

  // 分格靜態圖：照劇本的操作重播，每一步一格，格子下面寫操作
  // 分格圖換行排、不橫向捲動的課：圖的資訊多，照沙盒原尺寸畫，桌機一列兩格、手機一列一格
  const WRAP_FRAMES = ['os', 'algorithms', 'co', 'discrete', 'linear', 'network', 'calculus', 'probability', 'data_mining', 'intro', 'ai_intro', 'security'];
  function framesNode(id, page) {
    const row = h('div', WRAP_FRAMES.includes(course) ? 'cr-frames wrap' : 'cr-frames');
    for (const f of root.Classroom.replay(course, id, page.frames)) {
      const fig = h('figure', 'cr-frame'); fig.append(page.draw(kit, f.state), h('figcaption', 'mono', f.label)); row.append(fig);
    }
    return row;
  }
  // 自己按的小沙盒：操作鈕＋目前的樣子＋這一步發生什麼；沙盒的 errors 可以換掉或補上錯誤訊息
  function sandboxNode(page) {
    const box = page.sandbox; let s = box.init();
    const wrap = h('div', 'cr-sandbox'); const stage = h('div', 'cr-stage'); const note = h('p', 'cr-note mono', box.hint || '按下面的鈕試試看。');   // hint：圖上也能操作的沙盒自己寫開場那句
    const ops = h('div', 'cr-ops');
    const ERR = { underflow: '空的，沒東西可以拿（underflow）', overflow: `滿了，容量 ${box.capacity}（overflow）`, ...box.errors };
    // act：做一個操作再重畫；鈕按下去走它，圖上的操作（拖箭頭）也從 draw 的 act 回報
    const act = (op) => { s = box.apply(s, op); note.textContent = s.error ? ERR[s.error] : box.label(op, s); draw(); };
    const draw = () => { stage.replaceChildren(page.draw(kit, s, { sandbox: true, act })); };
    for (const { op, label } of box.ops) {
      const b = h('button', 'btn', label); b.type = 'button';
      b.addEventListener('click', () => act(op));
      ops.append(b);
    }
    const reset = h('button', 'btn ghost', '重來'); reset.type = 'button';
    reset.addEventListener('click', () => { s = box.init(); note.textContent = '回到一開始的樣子。'; draw(); });
    ops.append(reset);
    const side = h('div', 'cr-side'); side.append(ops, note);
    // 圖上也能直接操作的沙盒（sandbox.drag）：圖的下面固定留一行提示，按過按鈕之後也還在（童童：一開始不知道圖可以拖）
    const figure = h('div', 'cr-stage-col'); figure.append(stage);
    if (box.drag) figure.append(h('p', 'cr-drag-hint', box.drag));
    draw(); wrap.append(figure, side);
    return wrap;
  }
  // 實作：四種語言分頁，每種有「內建」「自己刻」兩份
  function codeNode(code) {
    const wrap = h('div', 'cr-code'); const tabs = h('div', 'cr-tabs'); const kinds = h('div', 'cr-kinds');
    const pre = h('pre', 'cr-pre'); const out = h('p', 'cr-out mono', `輸出：${code.output}`);
    let lang = 'python', kind = 'builtin';
    const show = () => {
      pre.textContent = code[lang][kind];
      for (const b of tabs.children) b.classList.toggle('on', b.dataset.v === lang);
      for (const b of kinds.children) b.classList.toggle('on', b.dataset.v === kind);
    };
    for (const [v, label] of root.Classroom.LANGS[course]) { const b = h('button', 'cr-tab', label); b.type = 'button'; b.dataset.v = v; b.addEventListener('click', () => { lang = v; show(); }); tabs.append(b); }
    for (const [v, label] of [['builtin', '用內建的'], ['handmade', '自己刻（考試要手寫）']]) { const b = h('button', 'cr-tab', label); b.type = 'button'; b.dataset.v = v; b.addEventListener('click', () => { kind = v; show(); }); kinds.append(b); }
    show(); wrap.append(tabs, kinds, pre, out);
    return wrap;
  }

  // 「怎麼算」的一個例子：標題、程式片段、怎麼數出來的
  function howtoNode({ title, code, note }) {
    const wrap = h('div', 'cr-howto'); wrap.append(h('p', 'cr-sub', title), h('pre', 'cr-pre', code), h('p', '', note));
    return wrap;
  }
  // 總表：每一頁的時間複雜度照目錄順序排在一起，點頁名翻過去
  function overviewNode() {
    const table = h('table', 'cr-big-o cr-overview');
    for (const g of root.Classroom.complexityTable(course)) {
      const head = h('tr'); const th = h('th'); th.colSpan = 2;
      th.append(pageLink('cr-link', `${g.name}　${g.zh}`, course, g.id)); head.append(th); table.append(head);
      for (const [op, o] of g.rows) { const tr = h('tr'); tr.append(h('td', '', op), h('td', 'mono', o)); table.append(tr); }
    }
    return table;
  }
  // 附錄的觀念頁（Big-O）：沒有遊戲那段、實作和自己的複雜度表，換成「怎麼算」和全部頁的總表
  function referenceSections(id, page) {
    return [
      section('生活比喻', h('p', 'cr-hook', page.analogy)),
      section('圖解', framesNode(id, page)),
      section('什麼時候會用到', ul(page.uses)),
      section('核心觀念', ...page.concept.map(t => prose('p', t))),
      section('怎麼算', ...page.howto.map(howtoNode)),
      section('自己按按看', sandboxNode(page)),
      section('常見誤解', trapsNode(page.traps)),
      ...(root.Classroom.complexityTable(course).length ? [section('總表', overviewNode())] : []),   // 那門課有複雜度表才放
      section('總結', h('p', 'cr-hook', page.summary)),
    ];
  }

  // ── 程式設計課（layout: 'program'）：一段程式四種語言，頁上每一排語言鈕連動，換語言時追蹤器停在同一步 ──
  // 頁上目前的語言：on(fn) 登記換語言時要重畫的段落（登記時先畫一次），tabs() 是一排語言鈕
  function langSwitch() {
    const langs = root.Classroom.LANGS[course]; const subs = []; const rows = [];
    const saved = savedLang();
    const ui = { lang: langs.some(([v]) => v === saved) ? saved : langs[0][0] };
    const mark = () => { for (const row of rows) for (const b of row.children) b.classList.toggle('on', b.dataset.v === ui.lang); };
    ui.set = (v) => { ui.lang = v; saveLang(v); mark(); for (const fn of subs) fn(v); };
    ui.on = (fn) => { subs.push(fn); fn(ui.lang); };
    ui.tabs = () => {
      const row = h('div', 'cr-tabs');
      for (const [v, label] of langs) { const b = h('button', 'cr-tab', label); b.type = 'button'; b.dataset.v = v; b.addEventListener('click', () => ui.set(v)); row.append(b); }
      rows.push(row); mark(); return row;
    };
    return ui;
  }
  // 追蹤器那段程式（換好那組輸入）一行一個字串
  const traceSource = (trace, lang, label) => root.Classroom.fill(trace.code[lang], trace.inputs.find(x => x.label === label).values).replace(/\n$/, '').split('\n');
  const { INK, FILL, NEW } = kit;
  // 變數畫成一排手繪的盒子，名字在上、值在裡面；這一步改到的上黃色。
  // 自訂資料型態的值畫成一張卡片（型態名、一個欄位一行），一串卡片的陣列每格一張、名字寫 cls[0]
  function varsNode(vars, changed) {
    const { showValue, isRecord, fieldsOf } = root.Classroom;
    const names = Object.keys(vars);
    if (!names.length) return h('p', 'cr-tr-empty', '還沒有變數');
    const H = 40, top = 18, gap = 12, size = 18, row = 22, small = 14;
    const textWidth = (t, px) => t.length * px * 0.62;
    const cells = names.flatMap((k) => {
      const v = vars[k], on = changed.includes(k);
      const card = (name, rec) => {
        const lines = fieldsOf(rec).map(f => `${f}: ${showValue(rec[f])}`);
        return { name, on, title: rec.__type, lines, w: Math.max(80, 20 + Math.max(...lines.map(l => textWidth(l, small)), textWidth(rec.__type, 12))), hgt: 26 + row * lines.length };
      };
      if (isRecord(v)) return [card(k, v)];
      if (Array.isArray(v) && v.length && v.every(isRecord)) return v.map((rec, i) => card(`${k}[${i}]`, rec));
      const text = showValue(v);
      return [{ name: k, on, text, w: Math.max(60, 16 + textWidth(text, size)), hgt: H }];
    });
    const s = svgEl(cells.reduce((a, c) => a + c.w + gap, 8 - gap), top + Math.max(...cells.map(c => c.hgt)) + 6); const rc = root.rough.svg(s);
    let x = 4;
    cells.forEach((c, i) => {
      s.append(rc.rectangle(x, top, c.w, c.hgt, { stroke: INK, fill: c.on ? NEW : FILL, fillStyle: 'solid', roughness: 1.1, seed: 11 + i }));
      svgText(s, x + c.w / 2, 8, c.name, 13);
      if (c.lines) {
        svgText(s, x + c.w / 2, top + 13, c.title, 12);
        c.lines.forEach((l, j) => svgText(s, x + c.w / 2, top + 26 + row * j + row / 2, l, small));
      } else svgText(s, x + c.w / 2, top + H / 2, c.text, size);
      x += c.w + gap;
    });
    return s;
  }
  // 這一步每一層的變數：不在函式裡就只有一排；在函式裡的時候，正在跑的那一層在最上面，主程式在最下面（呼叫堆疊）
  function stackNode(run, i) {
    const { frameVars, depthOf, changedVars } = root.Classroom;
    const step = run[i], prev = run[i - 1];
    if (!step) return [h('p', 'cr-tr-label', '變數'), varsNode({}, [])];
    if (!step.stack) return [h('p', 'cr-tr-label', '變數'), varsNode(step.vars, changedVars(prev, step))];
    const top = depthOf(step);
    const nodes = [h('p', 'cr-tr-label', '呼叫堆疊（最上面是正在跑的那一層）')];
    for (let d = top; d >= 1; d -= 1) {
      const frame = step.stack[d - 1];
      const before = prev && !(step.call && d === top) ? frameVars(prev, d) : undefined;
      const changed = Object.keys(frame.vars).filter(k => !before || root.Classroom.showValue(before[k]) !== root.Classroom.showValue(frame.vars[k]));
      const box = h('div', `cr-tr-frame${d === top ? ' on' : ''}`);
      box.append(h('p', 'cr-tr-fn mono', frame.fn || '主程式'), varsNode(frame.vars, changed));
      nodes.push(box);
    }
    return nodes;
  }
  // 程式讀的輸入：讀掉的部分變淡，還沒讀的照常
  function stdinNode(stdin, read) {
    const pre = h('pre', 'cr-tr-stdin');
    pre.append(h('span', 'used', stdin.slice(0, read)), document.createTextNode(stdin.slice(read)));
    return pre;
  }
  // 程式追蹤器：挑一組輸入，按「下一步」一次跑一行；亮起來的是剛跑完的那一行，旁邊是跑完之後的變數和輸出
  function tracerNode(page, ui) {
    const t = page.trace; let label = t.inputs[0].label, i = -1;
    const wrap = h('div', 'cr-tracer');
    const inputs = h('div', 'cr-tr-inputs'); inputs.append(h('span', 'cr-tr-label', '輸入'));
    const code = h('pre', 'cr-pre cr-tr-code'); const note = h('p', 'cr-note');
    const vars = h('div', 'cr-tr-vars'); const out = h('pre', 'cr-tr-out');
    const ops = h('div', 'cr-ops');
    const btn = (text, cls, fn) => { const b = h('button', cls, text); b.type = 'button'; b.addEventListener('click', () => { fn(); draw(); }); ops.append(b); return b; };
    const next = btn('下一步', 'btn', () => { i += 1; });
    const back = btn('上一步', 'btn ghost', () => { i -= 1; });
    btn('重來', 'btn ghost', () => { i = -1; });
    const chips = t.inputs.map(({ label: l }) => {
      const b = h('button', 'cr-tab', l); b.type = 'button';
      b.addEventListener('click', () => { label = l; i = -1; draw(); }); inputs.append(b); return b;
    });
    function draw() {
      const run = t.runs[label], step = run[i], lang = ui.lang;
      const on = step ? root.Classroom.traceLine(t, lang, step.line) : 0;
      code.replaceChildren(...traceSource(t, lang, label).map((text, k) => {
        const ln = h('span', `cr-tr-ln${k + 1 === on ? ' on' : ''}`); ln.append(h('span', 'cr-tr-no', String(k + 1)), document.createTextNode(text || ' '));
        return ln;
      }));
      const stdin = t.inputs.find(x => x.label === label).stdin;
      vars.replaceChildren(...(stdin === undefined ? [] : [h('p', 'cr-tr-label', '輸入的資料（讀過的變淡）'), stdinNode(stdin, step ? step.read : 0)]), ...stackNode(run, i));
      out.textContent = step ? step.out : '';
      if (!step) note.textContent = '按「下一步」開始，一次跑一行。';
      else {
        const what = root.Classroom.stepNote(t, label, i, lang);
        const where = step.call ? `第 ${on} 行` : `剛跑完第 ${on} 行`;
        note.textContent = `第 ${i + 1} 步／共 ${run.length} 步：${where}${what ? `，${what}` : ''}${i === run.length - 1 ? '。程式跑完了。' : '。'}`;
      }
      next.disabled = i >= run.length - 1; back.disabled = i < 0;
      for (const c of chips) c.classList.toggle('on', c.textContent === label);
    }
    const state = h('div', 'cr-tr-state'); state.append(vars, h('p', 'cr-tr-label', '輸出'), out);
    const side = h('div', 'cr-tr-side'); side.append(note, state, ops);
    const body = h('div', 'cr-tr-body'); body.append(code, side);
    wrap.append(inputs, body);
    ui.on(draw);
    return wrap;
  }
  // 餵給程式的輸入（實作、試試看讀 stdin 的才有）
  const stdinBlock = (stdin) => (stdin === undefined ? [] : [h('p', 'cr-tr-label', '輸入'), h('pre', 'cr-tr-stdin', stdin.replace(/\n$/, ''))]);
  // 實作：每種語言一份完整程式
  function programCodeNode(code, ui) {
    const pre = h('pre', 'cr-pre');
    ui.on((lang) => { pre.textContent = code[lang]; });
    const wrap = h('div', 'cr-code'); wrap.append(pre, ...stdinBlock(code.stdin), h('p', 'cr-out mono', `輸出：${code.output}`));
    return wrap;
  }
  // 跑幾步：每一段跑幾次，Big-O 的定義連到資料結構的附錄
  function costNode(cost) {
    const table = h('table', 'cr-big-o'); for (const [what, n] of cost.rows) { const tr = h('tr'); tr.append(h('td', '', what), h('td', 'mono', n)); table.append(tr); }
    return [table, prose('p', cost.note)];
  }
  // 試試看：一題一張小卡，選了就標出答案、顯示解析
  function tryNode(q, n, ui) {
    const card = h('div', 'cr-try');
    const head = h('p', 'cr-try-q'); head.append(h('span', 'cr-try-kind', q.kind), h('span', '', `${n}. ${q.prompt}`));
    const pre = h('pre', 'cr-pre'); ui.on((lang) => { pre.textContent = q.code[lang]; });
    const opts = h('div', 'cr-try-opts'); const why = h('div', 'cr-try-why'); why.hidden = true;
    const letter = (k) => `(${'ABCD'[k]})`;
    q.options.forEach((text, k) => {
      const b = h('button', 'cr-try-opt'); b.type = 'button'; b.append(h('span', 'mono', letter(k)), h('span', '', text));
      b.addEventListener('click', () => {
        [...opts.children].forEach((o, j) => {
          o.disabled = true;
          if (j === q.answer) { o.classList.add('answer'); o.prepend(root.Icons.el('circle-check', 'cr-trap-icon')); }
          else if (j === k) { o.classList.add('picked'); o.prepend(root.Icons.el('circle-x', 'cr-trap-icon')); }
        });
        why.replaceChildren(h('p', 'cr-try-answer', `答案是 ${letter(q.answer)} ${q.options[q.answer]}。`), h('p', '', q.why)); why.hidden = false;
      });
      opts.append(b);
    });
    card.append(head, pre, ...stdinBlock(q.stdin), opts, why);
    return card;
  }
  // 程式頁和觀念頁共用的三段：複習（有才放）、試試看、課外補充（有才放；一段可以帶一份範例程式 { text, code }，跟實作一樣四種語言連動）
  const reviewSection = (page) => (page.review ? [section('複習', ...page.review.map(t => (t.quote ? h('blockquote', 'cr-quote', t.quote) : prose('p', t))))] : []);
  const tryitSection = (page, ui) => section('試試看', h('p', 'cr-hint', '選一個，就會看到答案和解析。'), ui.tabs(), ...page.tryit.map((q, k) => tryNode(q, k + 1, ui)));
  const extraSection = (page, ui) => (page.extra ? [section('課外補充', ...page.extra.flatMap(t => (t.code ? [prose('p', t), ui.tabs(), programCodeNode(t.code, ui)] : [prose('p', t)])))] : []);
  // 段落順序：生活應用（Hook）→（複習：用學過的東西硬做到懷疑人生；第一課沒有）→ 概念示意圖 → 核心觀念 → 有什麼用 → 追蹤器 → 常見誤解 → 程式 →（跑幾步）→ 試試看 → 總結（回答 Hook）→（課外補充：考試範圍外、有就放）
  function programSections(page) {
    const ui = langSwitch();
    return [
      section('生活應用', h('p', 'cr-hook', page.analogy)),
      ...reviewSection(page),
      section('圖解', page.figure(kit)),
      section('核心觀念', ...page.concept.map(t => prose('p', t))),
      section('什麼時候會用到', ul(page.uses)),
      section('自己按按看', ui.tabs(), tracerNode(page, ui)),
      section('常見誤解', trapsNode(page.traps)),
      section('實作', ui.tabs(), programCodeNode(page.code, ui)),
      ...(page.cost ? [section('跑幾步', ...costNode(page.cost))] : []),
      tryitSection(page, ui),
      section('總結', h('p', 'cr-hook', page.summary)),
      ...extraSection(page, ui),
    ];
  }
  // 演算法進階篇的觀念頁（layout: 'concept'）：段落順序跟程式設計課一樣，圖解是沙盒重播的分格圖、動手的地方是沙盒，多一段「怎麼算」；實作和試試看有才放
  function conceptSections(id, page) {
    const ui = langSwitch();
    return [
      section('生活應用', h('p', 'cr-hook', page.analogy)),
      ...reviewSection(page),
      section('圖解', framesNode(id, page)),
      section('核心觀念', ...page.concept.map(t => prose('p', t))),
      section('什麼時候會用到', ul(page.uses)),
      section('怎麼算', ...page.howto.map(howtoNode)),
      section('自己按按看', sandboxNode(page)),
      section('常見誤解', trapsNode(page.traps)),
      ...(page.code ? [section('實作', ui.tabs(), programCodeNode(page.code, ui))] : []),
      ...(page.tryit ? [tryitSection(page, ui)] : []),
      section('總結', h('p', 'cr-hook', page.summary)),
      ...extraSection(page, ui),
    ];
  }

  // ── 數學課（layout: 'math'）：式子、例題、不帶程式的試試看；段落順序照那門課的 lessonOrder ──
  // 一段可以夾式子的文字：$…$ 的部分用 KaTeX 排（那門課有載才排，沒載就照原樣顯示）
  function rich(tag, cls, s) {
    if (!mathOn) return h(tag, cls, s);   // 不是數學課的頁：文字照原樣，$ 就是錢字號
    const el = h(tag, cls);
    for (const part of root.Classroom.mathParts(s)) {
      if (part.text !== undefined) { el.append(part.text); continue; }
      const span = h('span', 'cr-tex');
      if (root.katex) root.katex.render(part.tex, span, { throwOnError: false }); else span.textContent = part.tex;
      el.append(span);
    }
    return el;
  }
  // 數學頁的一段文字；{ text, see } 後面多幾個翻到別頁的連結
  function mathProse(tag, t) {
    if (typeof t === 'string') return rich(tag, '', t);
    const el = rich(tag, '', `${t.text} `); el.append(...seeLinks(t.see));
    return el;
  }
  // 一行或好幾行式子：保留空白和換行；mono 的用等寬字（真值表、要對齊的式子）
  const linesNode = (lines, mono) => rich('div', `cr-lines${mono ? ' mono' : ''}`, root.Classroom.linesOf(lines).join('\n'));
  // 例題：標題、一步一行式子加一句為什麼、最後的結論（有才放）
  function exampleNode({ title, steps, answer }) {
    const wrap = h('div', 'cr-example'); const list = h('ol', 'cr-steps');
    for (const { line, why, mono } of steps) { const li = h('li'); li.append(linesNode(line, mono), rich('p', 'cr-step-why', why)); list.append(li); }
    wrap.append(rich('p', 'cr-sub', title), list, ...(answer ? [rich('p', 'cr-example-answer', answer)] : []));
    return wrap;
  }
  // 不帶程式的試試看（數學課，以及一般講義頁有寫 tryit 的）：選了就標出答案，先講你選的那一項、再講答案，其他選項收在下面
  function mathTryNode(q, n, recall) {   // recall()：這一題是「先猜猜看」的延伸時，答完之後接的那一行（沒猜過就沒有）
    const card = h('div', 'cr-try');
    const [first, ...rest] = root.Classroom.linesOf(q.prompt);
    const opts = h('div', 'cr-try-opts'); const why = h('div', 'cr-try-why'); why.hidden = true;
    const letter = (k) => `(${'ABCD'[k]})`;
    const reason = (k) => rich('p', '', `${letter(k)} ${q.why[k]}`);
    q.options.forEach((text, k) => {
      const b = h('button', 'cr-try-opt'); b.type = 'button'; b.append(h('span', 'mono', letter(k)), rich('span', '', text));
      b.addEventListener('click', () => {
        [...opts.children].forEach((o, j) => {
          o.disabled = true;
          if (j === q.answer) { o.classList.add('answer'); o.prepend(root.Icons.el('circle-check', 'cr-trap-icon')); }
          else if (j === k) { o.classList.add('picked'); o.prepend(root.Icons.el('circle-x', 'cr-trap-icon')); }
        });
        const others = h('details', 'cr-try-others'); others.append(h('summary', '', '其他選項為什麼不對'), ...q.options.map((_, j) => j).filter(j => j !== k && j !== q.answer).map(reason));
        const back = q.extends === 'guess' && recall ? recall() : null;
        why.replaceChildren(h('p', 'cr-try-answer', `答案是 ${letter(q.answer)}。`), ...(k === q.answer ? [] : [reason(k)]), reason(q.answer), others, ...(back ? [back] : [])); why.hidden = false;
      });
      opts.append(b);
    });
    card.append(rich('p', 'cr-try-q math', `${n}. ${first}`), ...(rest.length ? [linesNode(rest)] : []), ...(q.lines ? [linesNode(q.lines, q.mono)] : []), opts, why);
    return card;
  }
  // 先猜猜看（前測）：選一個，頁面記住、先不說對錯，接著標出這一頁要學會的事；答案等做到試試看的延伸題（第 revealAt 題）才揭曉。
  // memo 是這一頁的小筆記，延伸題會回來拿
  function guessNode(guess, memo, revealAt) {
    const card = h('div', 'cr-try cr-guess'); const opts = h('div', 'cr-try-opts'); const after = h('div', 'cr-guess-after'); after.hidden = true;
    guess.options.forEach((text, k) => {
      const b = h('button', 'cr-try-opt'); b.type = 'button'; b.append(h('span', 'mono', `(${'ABCD'[k]})`), rich('span', '', text));
      b.addEventListener('click', () => {
        memo.guess = k;
        [...opts.children].forEach((o, j) => { o.disabled = true; o.classList.toggle('chosen', j === k); });
        after.hidden = false;
      });
      opts.append(b);
    });
    after.append(h('p', 'cr-hint', `答案先賣個關子，做到「試試看」第 ${revealAt} 題就會揭曉。`), rich('blockquote', 'cr-quote', guess.goal));
    card.append(rich('p', 'cr-try-q math', guess.prompt), opts, after);
    return card;
  }
  // 試試看裡「先猜猜看」的延伸題答完之後：回到一開始那題，揭曉猜得對不對（沒猜過就沒有這一塊）
  const recallNode = (guess, memo) => () => {
    if (memo.guess === null) return null;
    const option = (k) => `(${'ABCD'[k]})「${guess.options[k]}」`;
    const right = memo.guess === guess.answer;
    const box = h('div', 'cr-guess-recall');
    box.append(rich('p', 'cr-sub', `回到一開始那題：${guess.prompt}`),
      rich('p', '', right ? `你選了 ${option(memo.guess)}，答對了！` : `你選了 ${option(memo.guess)}，答案是 ${option(guess.answer)}。`),
      rich('p', '', guess.why[memo.guess]), ...(right ? [] : [rich('p', '', guess.why[guess.answer])]));
    return box;
  };
  // 動手做：一個任務一張卡，上面一排裝置鈕（整段連動，不自動偵測：讀者可能拿手機看、操作的是電腦）
  function handsonNode(tasks) {
    const devices = root.Classroom.DEVICES;
    // 一開始停在「第一個任務做得了的第一種裝置」：只有電腦做得了的頁，不會一打開就說這種裝置做不了
    let device = (devices.find(([v]) => tasks[0].systems[v]) || devices[0])[0];
    const wrap = h('div', 'cr-handson'); const tabs = h('div', 'cr-tabs'); const list = h('div', 'cr-handson-list');
    const show = () => {
      for (const b of tabs.children) b.classList.toggle('on', b.dataset.v === device);
      list.replaceChildren(...tasks.map(({ task, note, systems }, k) => {
        const card = h('div', 'cr-handson-task'); const way = systems[device];
        card.append(rich('p', 'cr-sub', `${k + 1}. ${task}`));
        if (way) card.append(rich('p', '', `怎麼做：${way.do}`), rich('p', '', `會看到：${way.see}`), ...(way.stuck ? [rich('p', 'cr-hint', `卡住了：${way.stuck}`)] : []));
        else card.append(h('p', 'cr-hint', '這種裝置做不了這一題，可以換一種裝置看看。'));
        if (note) card.append(rich('p', 'cr-hint', note));
        return card;
      }));
    };
    for (const [v, label] of devices) { const b = h('button', 'cr-tab', label); b.type = 'button'; b.dataset.v = v; b.addEventListener('click', () => { device = v; show(); }); tabs.append(b); }
    show(); wrap.append(tabs, list);
    return wrap;
  }
  // 故事頁的引用編號：一段文字最後的一組 [1][3]，按了跳到頁尾那一條；每個來源第一次被引用的那一個編號留一個錨點，頁尾的「↩」跳回來。
  // cites 是這一頁的編號表（Classroom.citations），seen 記哪些來源已經出現過
  function citeNode(ids, cites, seen) {
    const group = h('span', 'cr-cites');
    for (const id of ids || []) {
      const a = h('a', 'cr-cite', `[${cites.numberOf[id]}]`); a.href = `#src-${id}`; a.setAttribute('aria-label', `資料來源 ${cites.numberOf[id]}`);
      if (!seen.has(id)) { seen.add(id); a.id = `cite-${id}`; }
      group.append(a);
    }
    return group;
  }
  // 故事頁的故事：一段一個時間點
  function storyNode(story, cites, seen) {
    const list = h('ol', 'cr-story');
    for (const { when, title, text, cite } of story) {
      const li = h('li'); const body = rich('p', '', text); body.append(citeNode(cite, cites, seen));
      li.append(h('span', 'cr-story-when mono', when), h('strong', '', title), body); list.append(li);
    }
    return list;
  }
  // 故事頁的資料來源：照引用編號排；標題連到站外、開新分頁，「↩」跳回第一次引用的地方
  function sourcesNode(cites) {
    const list = h('ol', 'cr-sources');
    for (const { id, title, url } of cites.ordered) {
      const li = h('li'); li.id = `src-${id}`;
      const a = h('a', 'cr-link', title); a.href = url; a.target = '_blank'; a.rel = 'noopener';
      const back = h('a', 'cr-cite-back', '↩'); back.href = `#cite-${id}`; back.setAttribute('aria-label', '回到第一次引用的地方');
      li.append(a, back); list.append(li);
    }
    return list;
  }
  function mathSections(id, page) {
    const { sectionTitle, lessonOrder } = root.Classroom;
    const ui = root.Classroom.LANGS[course].length ? langSwitch() : null;   // 不放程式的課（計算機概論）沒有語言可以切
    const memo = { guess: null }; const recall = page.guess && recallNode(page.guess, memo);
    // 故事頁的引用編號：照畫面的順序（故事 → 常見誤解 → 課外補充）走，seen 才會把錨點放在第一次出現的地方
    const cites = root.Classroom.citations(page, lessonOrder(course, page.layout)); const seen = new Set();
    const cited = (node, part) => { if (part && part.cite) placeCites(node, citeNode(part.cite, cites, seen)); return node; };
    const hook = (s) => rich('p', 'cr-hook', s);
    const list = (arr) => { const l = h('ul'); for (const t of arr) l.append(mathProse('li', t)); return l; };
    const build = {
      definition: () => page.definition && section('一句話定義', hook(page.definition)),
      analogy: () => section(sectionTitle(course, 'analogy', '生活比喻'), hook(page.analogy)),
      guess: () => page.guess && section('先猜猜看', guessNode(page.guess, memo, page.tryit.findIndex(q => q.extends === 'guess') + 1)),
      review: () => page.review && section('複習', ...page.review.map(t => (t.quote ? rich('blockquote', 'cr-quote', t.quote) : mathProse('p', t)))),
      frames: () => section('圖解', framesNode(id, page)),
      handson: () => page.handson && section('動手做', handsonNode(page.handson)),
      story: () => section('故事', storyNode(page.story, cites, seen)),
      sources: () => page.sources && section('資料來源', sourcesNode(cites)),
      uses: () => page.uses && section('什麼時候會用到', list(page.uses)),
      concept: () => section('核心觀念', ...page.concept.map(t => cited(mathProse('p', t), t))),
      examples: () => page.examples && section('例題', ...page.examples.map(exampleNode)),
      sandbox: () => section('自己按按看', sandboxNode(page)),
      traps: () => { const node = trapsNode(page.traps, mathProse); [...node.children].forEach((item, k) => cited(item.querySelector('.cr-trap-line.right > span:last-child'), page.traps[k])); return section('常見誤解', node); },
      code: () => page.code && ui && section(root.Classroom.codeTitle(course), ui.tabs(), programCodeNode(page.code, ui)),
      tryit: () => section('試試看', h('p', 'cr-hint', '選一個，就會看到答案和每個選項的說明。'), ...page.tryit.map((q, k) => mathTryNode(q, k + 1, recall))),
      summary: () => section('總結', hook(page.summary)),
      extra: () => page.extra && section('課外補充', ...page.extra.map(t => cited(mathProse('p', t), t))),
    };
    return lessonOrder(course, page.layout).map(key => build[key]()).filter(Boolean);
  }

  // ── 短頁（layout: 'short'，數位素養）：一則消息、你會怎麼做、把圖拉遠、換你試試、記住一句話 ──
  // 一張示意圖：page.scenes[name](k) 畫在 640×360 的畫布上，k 有 box(x, y, 寬, 高, 顏色)、circle(x, y, 直徑, 顏色)、line(點)、text(x, y, 字, 字級)，
  // 和四格圖 cells([[標題, 內容, 底色] ×4])。
  // box 是取景（viewBox）；alt 是替代文字，沒給的圖旁邊要有文字說明同一件事
  function sceneNode(page, name, box, alt) {
    const { width, height } = root.Classroom.SCENE;
    const svg = document.createElementNS(SVG, 'svg'); svg.setAttribute('viewBox', box || `0 0 ${width} ${height}`); svg.setAttribute('class', 'sp-scene');
    if (alt) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', alt); } else svg.setAttribute('aria-hidden', 'true');
    const pen = root.rough.svg(svg); const style = { stroke: '#4b463c', strokeWidth: 2, roughness: 0.8, fillStyle: 'solid' }; let seed = 1;
    const pens = {
      box: (x, y, w, tall, fill) => svg.append(pen.rectangle(x, y, w, tall, { ...style, fill, seed: seed++ })),
      circle: (x, y, across, fill) => svg.append(pen.circle(x, y, across, { ...style, fill, seed: seed++ })),
      line: (points) => svg.append(pen.linearPath(points, { ...style, seed: seed++ })),
      text: (x, y, words, size) => {
        const t = document.createElementNS(SVG, 'text');
        for (const [key, value] of Object.entries({ x, y, 'font-size': size, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-weight': 700, fill: '#2b2a27' })) t.setAttribute(key, value);
        t.textContent = words; svg.append(t);
      },
    };
    pens.cells = (cells) => { for (const cell of root.Classroom.sceneCells(cells)) { pens.box(...cell.box); pens.text(...cell.title); pens.text(...cell.words); } };
    page.scenes[name](pens);
    return svg;
  }
  // 把圖的取景從現在的位置移到 box；讀者設定減少動態效果時直接切換
  function moveView(svg, box) {
    const from = svg.getAttribute('viewBox').split(' ').map(Number); const to = box.split(' ').map(Number);
    const still = root.matchMedia('(prefers-reduced-motion: reduce)').matches; const began = performance.now(); const run = (svg.moving = (svg.moving || 0) + 1);
    const step = (now) => {
      if (svg.moving !== run) return;   // 還沒移完又按了一次：交給新的那一次
      const done = still ? 1 : Math.min(1, (now - began) / 600);
      svg.setAttribute('viewBox', from.map((start, k) => start + (to[k] - start) * done).join(' '));
      if (done < 1) requestAnimationFrame(step);
    };
    step(began);
  }
  function shortSections(id, page) {
    const { boldParts, zoomButtons } = root.Classroom;
    const rich = (tag, cls, s) => { const el = h(tag, cls); for (const part of boldParts(s)) el.append(part.bold ? h('strong', '', part.text) : part.text); return el; };
    const head = (s) => h('h4', 'sp-head', s);
    const pair = (cls, [title, body]) => { const box = h('div', cls); box.append(h('strong', '', title), h('br'), body); return box; };
    // 一則消息：誰傳的、圖（只有文字的消息不寫 scene）、那句話
    const post = (p, box) => { const card = h('div', 'sp-post'); card.append(h('div', 'sp-who', p.who), ...(p.scene ? [sceneNode(page, p.scene, box, p.alt || page.alts[p.scene])] : []), h('p', 'sp-say', `「${p.text}」`)); return card; };
    // 一組可以改選的按鈕：options 是 [[按鈕的字, 回覆]]。選到的只換底色，回覆顯示在下面；不計分
    const choices = (cls, options, onPick) => {
      const row = h('div', cls); const reply = h('p', 'sp-reply'); reply.setAttribute('aria-live', 'polite');
      const buttons = options.map(([label, say]) => {
        const button = h('button', 'sp-btn', label); button.type = 'button'; button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => {
          for (const other of buttons) { other.classList.toggle('on', other === button); other.setAttribute('aria-pressed', String(other === button)); }
          reply.textContent = say; if (onPick) onPick();
        });
        return button;
      });
      row.append(...buttons);
      return [row, reply];
    };
    // 拉遠圖：按一次換下一段取景，圖下面的說明跟著換（它就是這一段的替代文字）；看到最後一段再按回到第一段
    const zoomNodes = (zoom) => {
      const [first, more, again] = zoomButtons(zoom); const last = zoom.views.length - 1; let at = 0;
      const svg = sceneNode(page, zoom.scene, zoom.views[0].box); const say = h('p', 'sp-zoom-say', zoom.views[0].say); say.setAttribute('aria-live', 'polite');
      // 說明的位置照最長的那一句留：每一句都疊在同一格裡撐高度（看不見、報讀也不唸），看得到的只有現在這一句
      const says = h('div', 'sp-zoom-says'); says.append(say, ...zoom.views.map((view) => { const room = h('p', 'sp-zoom-say room', view.say); room.setAttribute('aria-hidden', 'true'); return room; }));
      // 每一段取景的高度可以不一樣：先照最高的那一段留好位置，圖變高時下面的說明和按鈕不會被推著跑
      const shapes = zoom.views.map((view) => { const [, , w, tall] = view.box.split(' ').map(Number); return w / tall; });
      const grows = Math.max(...shapes) / Math.min(...shapes) > 1.05;   // 取景的長寬比差不到 5% 的，當成一樣高
      const stage = h('div', grows ? 'sp-stage grows' : 'sp-stage'); stage.style.aspectRatio = String(Math.min(...shapes)); stage.append(svg);
      const card = h('div', 'sp-post'); card.append(stage, says);
      const button = h('button', 'sp-btn big', first); button.type = 'button';
      button.addEventListener('click', () => {
        at = at === last ? 0 : at + 1;
        moveView(svg, zoom.views[at].box); say.textContent = zoom.views[at].say;
        button.textContent = at === last ? again : at === 0 ? first : more;
      });
      return [head(zoom.title), card, button];
    };
    // 「你會怎麼做」選了之後，後面的內容才出現
    const rest = h('div', 'sp-rest'); rest.hidden = true;
    const looks = h('ol', 'sp-looks'); page.looks.items.forEach((it, k) => { const li = h('li'); li.append(h('span', 'sp-num', k + 1), pair('', it)); looks.append(li); });
    const facts = h('details', 'sp-facts'); const links = h('ul');
    for (const { title, url } of page.sources) { const li = h('li'); const a = h('a', 'cr-link', title); a.href = url; a.target = '_blank'; a.rel = 'noopener'; li.append(a); links.append(li); }
    facts.append(h('summary', '', '資料從哪裡來'), ...page.facts.map(s => rich('p', '', s)), links);
    rest.append(
      ...(page.zoom ? zoomNodes(page.zoom) : []), ...page.explain.map(s => rich('p', '', s)),
      head(page.looks.title), looks,
      head('換你試試'), rich('p', '', page.practice.intro),
      ...page.practice.items.map((it) => { const item = h('div', 'sp-item'); item.append(post(it), ...choices('sp-two', page.practice.choices.map((label, k) => [label, it.replies[k]]))); return item; }),
      head('記住一句話'), h('p', 'sp-keep', page.remember),
      head('接下來，挑一件做就好'), ...page.next.map(it => pair('sp-next', it)),
      facts,
    );
    // 頁尾再放一組上一頁、下一頁：讀到最後不用捲回最上面找
    const { prev, next } = root.Classroom.neighbors(course, id); const turn = h('nav', 'sp-turn'); turn.setAttribute('aria-label', '換頁');
    for (const [to, word] of [[prev, '上一頁'], [next, '下一頁']].filter(([there]) => there)) { const link = pageLink('sp-btn', '', course, to.id); link.append(h('small', '', word), to.zh); turn.append(link); }
    if (turn.children.length) rest.append(turn);   // 跟後面的內容一起，選了「你會怎麼做」才出現
    return [
      rich('p', '', page.story[0]), post(page.post, page.post.view !== undefined ? page.zoom.views[page.post.view].box : undefined), rich('p', '', page.story[1]),
      head(page.ask.prompt), ...choices('sp-ask', page.ask.options.map(o => [o.text, o.reply]), () => { rest.hidden = false; }),
      rest,
    ];
  }

  function pageNode(id) {
    const item = root.Classroom.item(course, id); const page = root.Classroom.PAGES[course]?.[id];
    const art = h('article', 'cr-page'); art.append(h('h3', 'cr-title', root.Classroom.label(item)));
    if (!page) { art.append(h('p', 'cr-soon', '準備中。')); return art; }
    if (page.notice) {   // 頁首的提醒和最後更新日期（有寫才有）
      const note = h('aside', 'cr-notice'); note.setAttribute('role', 'note');
      const when = h('time', '', root.Classroom.dateText(page.notice.updated)); when.setAttribute('datetime', page.notice.updated);
      const stamp = h('span', 'cr-notice-date', '最後更新：'); stamp.append(when);
      note.append(h('span', '', page.notice.text), stamp); art.append(note);
    }
    if (page.layout === 'short') { art.classList.add('cr-short'); art.append(...shortSections(id, page)); return art; }
    const mathLike = page.layout === 'math' || page.layout === 'story';   // 故事頁共用數學課那一套段落元件
    mathOn = mathLike && !!root.katex;   // 那門課有載 KaTeX，文字裡的 $…$ 才當成式子排
    if (mathLike) { art.append(...mathSections(id, page)); return art; }
    if (page.layout === 'reference') { art.append(...referenceSections(id, page)); return art; }
    if (page.layout === 'program') { art.append(...programSections(page)); return art; }
    if (page.layout === 'concept') { art.append(...conceptSections(id, page)); return art; }
    const stamp = page.stamp && root.Verdict && root.Verdict.NAMES[page.stamp];
    const gameSec = page.game && section('你在遊戲裡為什麼是它', ...(stamp ? [h('p', 'stamp', stamp.name), h('p', 'cr-stamp-line', `「${stamp.line}」`)] : []), h('p', '', page.game));
    const table = h('table', 'cr-big-o'); for (const [op, o] of page.complexity || []) { const tr = h('tr'); tr.append(h('td', '', op), h('td', 'mono', o)); table.append(tr); }
    // 每個段落怎麼畫；順序照那門課的 lessonOrder，沒有內容的段落（遊戲、複雜度、定義）不放
    // 引用編號（有寫 sources 的頁才有）：照這一頁的段落順序編號，seen 把錨點放在每個來源第一次出現的地方
    const cites = root.Classroom.citations(page, root.Classroom.lessonOrder(course)); const seen = new Set();
    const cited = (node, part) => { if (part && part.cite) placeCites(node, citeNode(part.cite, cites, seen)); return node; };
    const build = {
      definition: () => page.definition && section('一句話定義', h('p', 'cr-hook', page.definition)),
      analogy: () => section('生活比喻', h('p', 'cr-hook', page.analogy)),
      sources: () => page.sources && section('資料來源', sourcesNode(cites)),
      review: () => reviewSection(page)[0],
      tryit: () => page.tryit && section('試試看', h('p', 'cr-hint', '選一個，就會看到答案和每個選項的說明。'), ...page.tryit.map((q, k) => mathTryNode(q, k + 1))),
      frames: () => section('圖解', framesNode(id, page)),
      uses: () => { const list = h('ul'); for (const t of page.uses) list.append(cited(prose('li', t), t)); return section('什麼時候會用到', list); },
      concept: () => section('核心觀念', ...page.concept.map(t => cited(prose('p', t), t))),
      game: () => gameSec,
      sandbox: () => section('自己按按看', sandboxNode(page), ...(page.classic ? [page.classic.node(kit)] : [])),
      traps: () => { const node = trapsNode(page.traps); [...node.children].forEach((item, k) => cited(item.querySelector('.cr-trap-line.right > span:last-child'), page.traps[k])); return section('常見誤解', node); },
      code: () => page.code && section('實作', codeNode(page.code)),   // 沒有適合的程式的頁（例如講全貌的那一頁）可以不放
      complexity: () => page.complexity && section('時間複雜度', table, h('p', 'cr-hint', 'O(1)、O(n) 是什麼意思、怎麼算，見附錄「時間複雜度」。')),
      summary: () => section('總結', h('p', 'cr-hook', page.summary)),
      extra: () => page.extra && section('課外補充', ...page.extra.map(t => cited(prose('p', t), t))),
    };
    art.append(...root.Classroom.lessonOrder(course).map(key => build[key]()).filter(Boolean));
    return art;
  }

  // 這一頁是哪門課：render 時設定，連結和語言清單靠它
  let course = 'ds';
  // 這一頁是不是數學課的版面：是的話文字裡 $…$ 當成式子排
  let mathOn = false;
  // 程式設計課選的語言：換頁也留著（每頁是一個網址，所以存在 sessionStorage；沒選過就是那門課的第一種）。
  // 關掉分頁就忘的暫存，不是存檔，所以不用 it24hr. 開頭（那是存檔備份會帶走的 key）
  const LANG_KEY = 'csie-lang';
  const savedLang = () => { try { return sessionStorage.getItem(LANG_KEY); } catch { return null; } };
  const saveLang = (v) => { try { sessionStorage.setItem(LANG_KEY, v); } catch { /* 無痕模式存不了就只記這一頁 */ } };
  // 講義頁（csie/<課>/<頁>.html）的右欄：把預先寫好的文字換成有圖、沙盒、追蹤器的互動版；左欄目錄是靜態頁產生的
  // 窄螢幕的翻頁列（classroom-static.js 的 pager）：按中間那一格，整份目錄從它正下方展開；再按一次、按 Esc、按面板外面都會收起來
  function wirePager() {
    const button = document.querySelector('.cr-pager-now'); const list = document.getElementById('cr-nav');
    if (!button || !list || button.dataset.wired) return;
    button.dataset.wired = '1';
    const set = (open) => {
      button.setAttribute('aria-expanded', String(open)); list.classList.toggle('open', open);
      if (!open) return;
      list.style.top = `${Math.round(button.parentElement.getBoundingClientRect().bottom)}px`;   // 面板貼在翻頁列的下緣
      const here = list.querySelector('.cr-item.on'); if (here) list.scrollTop = here.offsetTop - list.clientHeight / 2;   // 目前這一頁捲到中間
    };
    button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('click', (event) => { if (!event.target.closest('.cr-pager-now, #cr-nav')) set(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { set(false); button.focus(); } });
  }
  // 引用編號放在這段文字的後面；這段如果還有翻到別頁的連結（→ 某頁），編號排在連結前面，貼著它作證的那句話
  function placeCites(node, group) {
    const link = node.querySelector(':scope > .cr-see');
    if (link) { link.before(group, ' '); return; }
    node.append(group);
  }
  // 內文一句結束就換行（規則在 Classroom.sentenceLines）：把 root 底下段落裡的文字節點，在該換行的句尾後面插 <br>。
  // 跟靜態頁 classroom-static.js 的 breakHtml 是同一套判斷；做過的再做一次不會多出 <br>
  function breakDom(root) {
    const { BREAKS, sentenceLines } = window.Classroom;
    const blocks = [...BREAKS.blockTags, ...BREAKS.blockClasses.map(c => `.${c}`)].join(', '); const skips = [...BREAKS.skipTags, ...BREAKS.skipClasses.map(c => `.${c}`)].join(', '); const tails = BREAKS.tails.map(c => `.${c}`).join(', ');
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); const found = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (window.Classroom.hasSentenceEnd(node.data)) found.push(node);
    for (const node of found) {
      const parent = node.parentElement; if (!parent || !parent.closest(blocks) || parent.closest(skips)) continue;
      // 後面還有沒有內容：句號在粗體這類行內元素的最後面時，往元素外面看；<br>、引用編號、翻頁連結不算
      let last = node; while (!last.nextSibling && last.parentElement && BREAKS.inlineTags.includes(last.parentElement.tagName.toLowerCase()) && !last.parentElement.matches(blocks)) last = last.parentElement;
      const next = last.nextSibling;
      const more = !!next && (next.nodeType === 1 ? next.tagName !== 'BR' && !next.matches(tails) : last !== node && next.data.trim() !== '');
      const lines = sentenceLines(node.data, more); if (lines.length < 2) continue;
      const pieces = document.createDocumentFragment(); lines.forEach((line, k) => { if (k) pieces.append(document.createElement('br')); if (line) pieces.append(line); });
      node.replaceWith(pieces);
    }
  }
  // 之後才出現的文字（選了答案才出現的說明、短頁的回覆）也要照同一條規則換行
  let breakWatcher = null;
  function watchBreaks(body) {
    if (breakWatcher) breakWatcher.disconnect();
    breakWatcher = new MutationObserver((records) => {
      const roots = new Set(records.flatMap(r => [...r.addedNodes]).map(n => (n.nodeType === 1 ? n : n.parentElement)).filter(n => n && n.isConnected));
      for (const el of roots) breakDom(el);
      breakWatcher.takeRecords();   // 自己剛插的 <br> 不用再看一次
    });
    breakWatcher.observe(body, { childList: true, subtree: true });
  }
  function render(body, { course: c, page: id }) {
    wirePager();
    course = c;
    body.replaceChildren(pageNode(id));
    breakDom(body); watchBreaks(body);
  }

  root.ClassroomView = { render };
})(typeof window !== 'undefined' ? window : globalThis);
