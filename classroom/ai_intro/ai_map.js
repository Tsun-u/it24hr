// classroom/ai_intro/ai_map.js — 人工智慧概論小教室「人工智慧的地圖」這一頁：講義內容、問兩件事、把七個問題放進三個圈的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 三個圈的圓心；七個問題的兩個答案（rule、many）和放在哪裡（in 是屬於哪幾圈）
  const CIRCLES = [{ id: 'search', name: '搜尋', at: [112, 104] }, { id: 'infer', name: '推理', at: [208, 104] }, { id: 'learn', name: '學習', at: [160, 188] }];
  const PROBLEMS = [
    { name: '導航找路', rule: '說得出來', many: '要', in: ['search'], at: [76, 84], why: '路線多到數不完，從裡面找出一條好的。' },
    { name: '辨認貓', rule: '說不出來', many: '不太用', in: ['learn'], at: [160, 204], why: '說不出規則，只好給它看很多照片。' },
    { name: '抓故障', rule: '說得出來', many: '不太用', in: ['infer'], at: [244, 84], why: '老師傅說得出「燈不亮就先檢查電源」，照著一條一條推。' },
    { name: '排班', rule: '說得出來', many: '要', in: ['search'], at: [76, 112], why: '每個人哪天不能來都說得清楚，麻煩的是把大家排在一起。' },
    { name: '寫文章', rule: '說不出來', many: '不太用', in: ['learn'], at: [160, 228], why: '看過很多文章，學會接下來常常是什麼字。' },
    { name: '下棋', rule: '只說得出一部分', many: '要', in: ['search', 'learn'], at: [112, 158], why: '往後想幾步是搜尋，看一眼就知道局面好不好可以用學的。' },
    { name: '擋垃圾信', rule: '只說得出一部分', many: '不太用', in: ['infer', 'learn'], at: [212, 158], why: '從標過的信學到哪些字可疑，再把幾項證據合起來推。' },
  ];
  // 這一頁教的兩個問題
  const ASKS = [{ op: 'rule', label: '規則說得出來嗎？' }, { op: 'many', label: '要從很多可能裡找嗎？' }];
  const names = (p) => p.in.map(id => CIRCLES.find(c => c.id === id).name).join('加');

  const page = {
    definition: '人工智慧的做法大致分成三類：搜尋是從很多可能裡面找出答案，推理是照知識一步一步推，學習是從例子裡自己找出規律。',
    analogy: '手機認得你的臉，導航找得到路，下棋程式贏得了高手。三個都叫人工智慧，它們用的是同一招嗎？',
    review: [
      '假設你要教電腦做三件事：替一家店的五個人排班、從照片分出貓和狗、從徵兆判斷冷氣哪裡壞了。先不要管程式，用說的，你會怎麼教？',
      '排班的規則你說得出來，誰哪一天不能上班都很清楚，難在組合太多。修冷氣可以去問老師傅，他會告訴你「有風但是不冷，先看濾網」。輪到貓和狗，你一眼就分得出來，要說規則卻卡住了。三件事卡的地方不一樣，教法也就不一樣。',
      { quote: '先問兩件事：規則說不說得出來？答案要不要從很多可能裡面找？' },
    ],
    summary: '三樣東西用的不是同一招：導航靠搜尋，認臉靠學習，下棋常常兩種一起用。下次看到一個新的 AI 產品，可以猜猜看它落在地圖的哪裡：它是在很多可能裡面找、照規則推，還是看例子學來的？猜得到位置，你就知道它擅長什麼、可能錯在哪裡。',
    frames: ['rule', 'many', 'next', 'rule', 'many'],
    uses: [
      '挑工具：想做一個小程式的時候，先看問題落在哪一塊，就不會什麼都想用學習來解決。五個人的班表，用搜尋排得又快又不會排錯。',
      '看懂新聞：同樣寫著「AI」，有的是在找最好的安排，有的是在猜下一個字，出錯的樣子完全不同。',
      { text: '看懂這門課：接下來的「搜尋」和「對手與限制」兩組是左邊那一圈，「知識與不確定」是右邊，「學習」在下面。', see: 'state_space' },
      '看懂後面的課：資料探勘和機器學習都在「學習」那一圈裡，往下挖得更深；生成式人工智慧也在那一圈，是最近長得最快的一塊。',
    ],
    concept: [
      { text: '搜尋（search）：規則清楚，難在可能太多。把問題寫成「現在的樣子」和「每一步可以做什麼」，電腦就能一個一個看過去。真正要花力氣的，是怎麼少看一些。找路、解拼圖、下棋、排班都屬於這一類。', see: 'state_space' },
      { text: '推理（inference）：有人已經知道答案怎麼來，把他的知識寫成一條一條的「如果……就……」，電腦照著往下推。推得出結論，也說得出是照哪幾條推的。遇到不確定的事，就改成推「有幾成可能」。', see: 'expert_system' },
      { text: '學習（learning）：連專家都說不清楚規則，就換一條路，給電腦看很多例子，讓它自己調整到猜得準。好處是說不出來的事也能做，代價是它常常說不出為什麼這樣猜，例子有偏，它也跟著偏。', see: ['learning', 'generative'] },
      '三類可以合起來用。下棋的程式往後想幾步是搜尋，判斷「這個局面看起來有利」可以用學的。所以地圖上的三個圈是重疊的，一個產品裡同時有兩三種做法很常見。',
      '現在最熱鬧的是學習，所以很多人以為人工智慧就等於學習。另外兩圈還在每天工作，只是大家已經習慣了。',
    ],
    traps: [
      { wrong: '人工智慧就是機器學習', right: '機器學習是地圖上的一個圈。導航找路、排班、照規則抓故障都沒有用到學習，也一樣在這個領域裡。' },
      { wrong: '學習比較新，所以什麼問題都用學習最好', right: '規則說得清楚的問題，直接寫規則或用搜尋，結果更準，也看得出為什麼。學習留給說不出規則的問題。' },
      { wrong: '一個產品只會用到其中一類', right: '很多產品把幾類接在一起用。掃地機器人認出拖鞋用學的，決定怎麼繞過去用搜尋。' },
    ],
    tryit: [
      { prompt: '開頭想過怎麼教電腦排班、認貓狗、修冷氣。現在換成這件事：聽一小段哼歌，猜出是哪一首。你說得出「聽到什麼就是哪一首」的規則嗎？它比較像前面的哪一件？', extends: 'review',
        options: ['像排班，規則清楚，用搜尋把所有組合試一遍', '像修冷氣，去問專家，把規則寫下來', '像認貓狗，說不出規則，給它聽很多例子', '三件都不像，電腦做不到'],
        answer: 2,
        why: ['每個人哼的高低快慢都不一樣，沒有一套清楚的規則可以拿來一個一個試。', '專家聽得出來，但要他寫下「聽到什麼就是哪一首」，一樣會卡住。', '你聽得出來卻講不清楚，就是適合從例子學的問題。', '手機上已經有聽哼歌找歌的功能了。'] },
      { prompt: '一家工廠要把 20 張訂單排進 3 台機器，每張要做多久、最晚哪天交都寫得很清楚，想找出最不會遲交的排法。先試哪一類？',
        options: ['搜尋', '推理', '學習', '生成文章的模型'],
        answer: 0,
        why: ['規則和目標都清楚，難在排法太多，就是從很多可能裡面找。', '沒有一條一條推就會得到答案的知識，要比較的是不同排法的好壞。', '不需要從例子猜規則，規則已經有了。', '它擅長接出像樣的文字，排出來的班表看起來對，不保證真的沒有遲交。'] },
      { prompt: '醫院想要一個系統，除了給出建議，還要能說明是根據哪幾條準則。哪一類最容易做到「說得出為什麼」？',
        options: ['搜尋', '推理', '學習', '三類都一樣'],
        answer: 1,
        why: ['搜尋說得出它比較過哪些可能，但這題要的是根據哪幾條準則。', '照寫下來的規則推，用到哪幾條都留著紀錄，拿出來就是理由。', '它從例子調整出來的東西是一大堆數字，常常很難換成人看得懂的理由。', '三類在「說得出為什麼」這件事上差很多。'] },
    ],
    // 沙盒：「放下一個」照順序把問題放進圈裡；「看重疊的」標出同時在兩圈裡的
    sandbox: {
      ops: [...ASKS, { op: 'next', label: '換下一個問題' }],
      hint: '要教電腦「導航找路」，該用哪一種做法？先問完兩件事，就知道它該放進哪一圈。',
      errors: {
        asked: '這件事問過了，換另一件。',
        left: '兩件事都問完，才知道它放哪裡。',
        done: '七個都放好了。要從很多可能裡找的用搜尋，規則說不出來的用學習，說得出來、照著推就好的用推理。',
      },
      init() { return { at: 0, asked: [], last: null, error: null }; },
      apply(s, op) {
        const full = s.asked.length === ASKS.length;
        if (full && s.at === PROBLEMS.length - 1) return { ...s, last: { op }, error: 'done' };
        if (op === 'next') return full ? { at: s.at + 1, asked: [], last: { op }, error: null } : { ...s, last: { op }, error: 'left' };
        return s.asked.includes(op) ? { ...s, last: { op }, error: 'asked' } : { ...s, asked: [...s.asked, op], last: { op }, error: null };
      },
      label(op, s) {
        const p = PROBLEMS[s.at];
        if (op === 'next') return `下一個：${p.name}\n先猜猜看它放在哪一圈`;
        if (s.asked.length === ASKS.length) return `${p.name}放在「${names(p)}」\n${p.why}`;
        return `${ASKS.find(a => a.op === op).label}${p[op]}\n還有一件事要問`;
      },
    },
    // 上面是現在這個問題和兩個答案，下面三個重疊的圈；兩件事都問完才寫進圈裡，剛放的那個墊黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, TOP = 92, H = TOP + 282, R = 84, ASK_W = 152;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const now = PROBLEMS[s.at], placed = s.at + (s.asked.length === ASKS.length ? 1 : 0);
      svgText(svg, W / 2, 12, `要教電腦：${now.name}`, 15);
      ASKS.forEach(({ op, label }, i) => {
        const y = 28 + i * 32, known = s.asked.includes(op);
        svgText(svg, 4 + ASK_W / 2, y + 14, label, 13);
        svg.append(rc.rectangle(8 + ASK_W, y, W - 12 - ASK_W, 28, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', fill: !known ? '#ffffff' : s.last.op === op ? NEW : FILL, seed: 560 + i }));
        svgText(svg, 8 + ASK_W + (W - 12 - ASK_W) / 2, y + 14, known ? now[op] : '？', 13);
      });
      CIRCLES.forEach((c, i) => svg.append(rc.circle(c.at[0], TOP + c.at[1], R * 2, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, seed: 540 + i })));
      const TITLES = { search: [80, 42], infer: [240, 42], learn: [160, 252] };
      for (const c of CIRCLES) svgText(svg, TITLES[c.id][0], TOP + TITLES[c.id][1], c.name, 15);
      PROBLEMS.slice(0, placed).forEach((p, i) => {
        const w = p.name.length * 13 + 8;
        svg.append(rc.rectangle(p.at[0] - w / 2, TOP + p.at[1] - 11, w, 22, { stroke: 'none', fill: i === s.at ? NEW : FILL, fillStyle: 'solid', roughness: 0.6, seed: 550 + i }));
        svgText(svg, p.at[0], TOP + p.at[1], p.name, 13);
      });
      return svg;
    },
  };
  page.map = { CIRCLES, PROBLEMS };   // 測試拿它核對位置
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'ai_map', page);
})(typeof window !== 'undefined' ? window : globalThis);
