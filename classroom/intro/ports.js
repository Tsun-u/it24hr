// classroom/intro/ports.js — 計算機概論小教室「接頭和周邊」這一頁：講義內容、插孔／線／裝置的沙盒、三樣東西各做得到什麼的對照圖（寫法見 classroom-handout skill）
(function (root) {
  const JOBS = ['電力', '資料', '影像'];
  // shapes 是兩頭的形狀，can 是做得到的事。同樣是 USB-C 的兩條線、兩個孔，做得到的事不一樣
  const CABLES = [
    { name: 'HDMI 線', shape: 'HDMI', can: ['影像'] },
    { name: '手機充電線', shape: 'USB-C', can: ['電力', '資料'] },
    { name: '螢幕附的線', shape: 'USB-C', can: ['電力', '資料', '影像'] },
  ];
  const PORTS = [
    { name: '左邊的孔', shape: 'USB-C', can: ['電力', '資料', '影像'] },
    { name: '右邊的孔', shape: 'USB-C', can: ['電力', '資料'] },
    { name: 'HDMI 孔', shape: 'HDMI', can: ['影像'] },
  ];
  const DEVICES = [
    { name: '外接螢幕', shapes: ['USB-C', 'HDMI'], can: ['電力', '資料', '影像'] },
    { name: '隨身碟', shapes: ['USB-C'], can: ['電力', '資料'] },
  ];

  // 這一組接起來的結果：形狀對不上就卡在哪裡（blocked），對得上就是三樣東西都做得到的事（works）
  function connect({ cable, port, device }) {
    const line = CABLES[cable], hole = PORTS[port], thing = DEVICES[device];
    if (line.shape !== hole.shape) return { blocked: `「${line.name}」插不進「${hole.name}」`, works: [] };
    if (!thing.shapes.includes(line.shape)) return { blocked: `${thing.name}沒有 ${line.shape} 孔`, works: [] };
    return { blocked: null, works: JOBS.filter(job => [line, hole, thing].every(x => x.can.includes(job))) };
  }
  // 影像不通的時候，說出是哪一樣東西做不到
  function whyNoImage(s) {
    const lacking = [CABLES[s.cable], PORTS[s.port], DEVICES[s.device]].filter(x => !x.can.includes('影像')).map(x => x.name);
    return `沒有畫面：${lacking.join('、')}不傳影像`;
  }

  const page = {
    layout: 'math',
    analogy: '要把筆電接到外接螢幕，手邊剛好有一條手機的充電線，兩頭都是 USB-C，插得剛剛好。筆電開始充電了，螢幕卻一片黑。明明插得進去，為什麼沒有畫面？',
    guess: {
      prompt: '換作是你，接下來先試哪一件事，最可能看到畫面？',
      options: ['把接頭轉一面，再插一次', '換成螢幕附的那條線', '換一個瓦數更大的充電器', '把螢幕的亮度調高'],
      goal: '插得進去，只代表形狀對了。接下來要看的是線，還有兩頭的裝置，各自做得到什麼。',
      answer: 1,
      why: [
        'USB-C 的接頭沒有正反面，轉一面插進去，結果還是一樣。',
        '很多手機充電線只能送電和傳一般的資料，裡面沒有傳影像要用的那幾條線。螢幕附的線是配好給它用的，換上去最有機會看到畫面。',
        '電已經送到了，缺的是影像。充電器的瓦數再大，也不會多出畫面。',
        '訊號還沒有到，螢幕沒有東西可以顯示，調亮也是黑的。',
      ],
    },
    summary: '插得進去，是因為形狀一樣；沒有畫面，是因為那條充電線裡沒有傳影像的線路。下次有東西接上去沒反應，可以照順序問三個問題：形狀對不對、這條線做不做得到、兩頭的裝置做不做得到。三個都是「可以」，才會通。',
    frames: ['cable', 'cable', 'port', 'port', 'cable'],
    concept: [
      { text: '接在主機外面、幫電腦多一雙手的東西，像螢幕、鍵盤、滑鼠、印表機、隨身碟，叫周邊設備（peripheral）。有些用藍牙這類無線的方式連，用線接的，就要過三關。', see: 'build_pc' },
      '第一關是形狀。長方形的 USB-A、扁扁圓圓的 USB-C、兩個角往內收的 HDMI，形狀對不上就插不進去。這一關最好認，看一眼就知道。USB-C 還有個好處：沒有正反面，摸黑也插得進去。',
      '第二關是線。同樣是兩頭 USB-C 的線，外面長得一樣，裡面包的線路可以差很多。USB-C 的規格書把它分成兩種：一種只有送電和傳一般資料的線路，另一種多了好幾組高速的線路，傳影像靠的就是這幾組。所以手機附的充電線充電很稱職，拿來接螢幕就沒有畫面。',
      '第三關是兩頭的裝置。用 USB-C 傳影像，多半靠一種叫替代模式（alternate mode）的功能。不是每個孔都有，筆電那個孔要支援、螢幕也要支援才行。同一台筆電的兩個 USB-C 孔，也可能一個接得了螢幕、一個接不了。',
      '三關合起來，就是一句話：這一組做得到的事，是線和兩頭的裝置「都」做得到的事。只要其中一樣少了影像，畫面就不會出來。形狀對不上的時候可以加轉接頭，不過轉接頭換的主要是形狀，孔本來不會的事，多半還是不會。',
    ],
    sandbox: {
      hint: '現在這條線插不進去。換換看線和插孔，讓「影像」亮起來。',
      ops: [{ op: 'cable', label: '換一條線' }, { op: 'port', label: '換筆電的孔' }, { op: 'device', label: '換接的裝置' }],
      init() { return { cable: 0, port: 0, device: 0, changed: null, error: null }; },
      apply(s, op) {
        const count = { cable: CABLES, port: PORTS, device: DEVICES }[op].length;
        return { ...s, [op]: (s[op] + 1) % count, changed: op };
      },
      label(op, s) {
        const now = { cable: `線換成「${CABLES[s.cable].name}」`, port: `改插「${PORTS[s.port].name}」`, device: `改接「${DEVICES[s.device].name}」` }[op];
        const { blocked, works } = connect(s);
        if (blocked) return `${now}\n形狀不合：${blocked}`;
        return `${now}\n通了：${works.join('、')}${works.includes('影像') ? '' : `\n${whyNoImage(s)}`}`;
      },
    },
    handson: [
      {
        task: '拿出一條 USB-C 線，再找找看你的裝置接不接得了螢幕。',
        note: '兩頭都是 USB-C、又通過 USB 協會認證的線，上面會標 60W 或 240W，那是它送得了多少電。傳資料比較快的線，還會多標一個 Gbps 的數字；只標瓦數的，資料就是用 USB 2.0 傳。',
        systems: {
          ios: { do: '看手機底部的孔。iPhone 15 和後來的機型是 USB-C，更早的是 Lightning', see: '有 USB-C 的 iPhone，大多可以用線接外接螢幕。', stuck: '不確定自己的機型行不行，可以在 Apple 的網站搜尋「使用 iPhone 的 USB-C 連接器充電及連接」，裡面列了機型。' },
          android: { do: '用手機型號查官方的規格頁，找 USB 那一欄', see: '寫著 DisplayPort 或影像輸出，就接得了螢幕；完全沒提到的話，多半接不了。', stuck: '型號在「設定」的「關於手機」裡。' },
          windows: { do: '看筆電側面每個 USB-C 孔旁邊有沒有小圖示，再用型號查官方的規格頁', see: '規格頁會寫每個孔支援什麼，例如充電、DisplayPort、Thunderbolt。', stuck: '有些筆電孔的旁邊什麼都沒印，以規格頁為準。' },
          mac: { do: '蘋果選單 → 關於這台 Mac，記下機型，再到 Apple 的網站搜尋「Mac 連接埠」', see: '每種機型有哪些孔、哪一個可以接外接顯示器。', stuck: '有些 Mac 正面和背面的 USB-C 孔不一樣，要對照位置看。' },
        },
      },
    ],
    traps: [
      { wrong: '插得進去，就什麼都能用', right: '插得進去只過了形狀那一關。能不能充電、傳檔案、看畫面，還要看線和兩頭的裝置。' },
      { wrong: 'USB-C 線都一樣，買最便宜的就好', right: '外面一樣，裡面差很多。先想好要拿來做什麼：只充電，一般的充電線就夠；要接螢幕或搬很大的檔案，就找有標示支援影像或傳輸速度的線。' },
      { wrong: 'USB-C 就是最快的 USB', right: 'USB-C 說的是接頭的形狀，不是速度。同樣形狀的線，有的只有 USB 2.0 的速度，有的快上很多倍。' },
      { wrong: '充得了電，表示這條線沒問題', right: '只能說送電的部分沒問題。電力、資料、影像走的線路不一樣，可以一個通、另一個不通。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你換上了螢幕附的那條線，筆電還是只有充電、沒有畫面。同一條線、同一台螢幕，接到同事的筆電，馬上就有畫面。接下來先看哪裡？',
        options: ['再買一條更貴的線', '把螢幕送修', '換成手機的充電線', '自己筆電的這個孔支不支援影像，換另一個孔試試'],
        answer: 3,
        why: [
          '同一條線接同事的筆電有畫面，線已經過關了。',
          '接同事的筆電就有畫面，螢幕也過關了。',
          '充電線多半少了傳影像的線路，換回去機會更小。',
          '線和螢幕都過關了，剩下沒查的就是自己筆電這一頭。同一台筆電的孔也可能不一樣，先換一個孔，再查規格。',
        ],
      },
      {
        prompt: '用手機的充電線把手機接上電腦，照片傳得過去，只是一部很長的影片要傳好久。換哪一樣，最可能變快？',
        options: ['換一條標著較高傳輸速度的線，兩頭的裝置也要支援', '換一條一樣的新充電線', '把手機充飽電再傳', '換一個形狀不同的轉接頭'],
        answer: 0,
        why: [
          '一般的充電線只有 USB 2.0 的線路。線換成快的，手機和電腦的孔也都跟得上，才會變快。',
          '新的還是同一種線路，速度不會變。',
          '電力和資料走的是不同的線路，電量多少跟傳輸速度沒有關係。',
          '轉接頭換的是形狀，線路沒有變多。',
        ],
      },
      {
        prompt: '會議室的投影機只有 HDMI 孔，你的筆電只有 USB-C 孔，而且那個孔支援影像。最少要準備什麼？',
        options: ['一條兩頭都是 USB-C 的線', '一條兩頭都是 HDMI 的線', '一條一頭 USB-C、一頭 HDMI 的線，或轉接頭加 HDMI 線', '什麼都不用，USB-C 塞得進 HDMI 孔'],
        answer: 2,
        why: [
          '投影機那頭沒有 USB-C 孔，插不進去。',
          '筆電這頭沒有 HDMI 孔，插不進去。',
          '這次卡在第一關的形狀。筆電的孔本來就會傳影像，把形狀接起來就行。',
          '兩種接頭的形狀和大小都不一樣，硬塞會傷到孔。',
        ],
      },
    ],
    // 一張對照表：三欄是筆電的孔、線、接的裝置，最右邊是接起來的結果；列是形狀和三件事。這一步換掉的那一欄上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 226; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const LEFT = 42, COL = 72, LAST = 58, TOP = 24, HEAD = 44, ROW = 34;
      const { blocked, works } = connect(s);
      const line = CABLES[s.cable], hole = PORTS[s.port], thing = DEVICES[s.device];
      const shape = line.shape;
      const parts = [
        { key: 'port', title: '筆電', name: hole.name, shape: hole.shape, can: hole.can },
        { key: 'cable', title: '線', name: line.name, shape, can: line.can },
        { key: 'device', title: '另一頭', name: thing.name, shape: thing.shapes.includes(shape) ? shape : thing.shapes[0], can: thing.can },
      ];
      const cell = (x, y, w, h, fill, seed) => svg.append(rc.rectangle(x, y, w - 4, h - 4, { stroke: INK, fill, fillStyle: 'solid', strokeWidth: 1.4, roughness: 0.9, seed }));
      parts.forEach((p, i) => {
        const x = LEFT + i * COL, mid = x + (COL - 4) / 2;
        svgText(svg, mid, 11, p.title, 12);
        cell(x, TOP, COL, HEAD, s.changed === p.key ? NEW : FILL, 3 + i);
        svgText(svg, mid, TOP + 13, p.name, 12); svgText(svg, mid, TOP + 29, p.shape, 12);
        JOBS.forEach((job, j) => {
          const y = TOP + HEAD + j * ROW, can = p.can.includes(job);
          cell(x, y, COL, ROW, can ? '#ffffff' : '#e3ded3', 10 + i * 3 + j);
          svgText(svg, mid, y + (ROW - 4) / 2, can ? '可以' : '不行', 13);
        });
      });
      const x = LEFT + 3 * COL, mid = x + (LAST - 4) / 2;
      svgText(svg, mid, 11, '結果', 12);
      cell(x, TOP, LAST, HEAD, blocked ? '#f6b8a8' : '#b7dfb9', 30);
      svgText(svg, mid, TOP + 21, blocked ? '插不進' : '插得進', 12);
      JOBS.forEach((job, j) => {
        const y = TOP + HEAD + j * ROW, on = works.includes(job);
        svgText(svg, LEFT / 2 - 2, y + (ROW - 4) / 2, job, 13);
        cell(x, y, LAST, ROW, on ? '#b7dfb9' : '#f6b8a8', 31 + j);
        svgText(svg, mid, y + (ROW - 4) / 2, on ? '通' : '不通', 13);
      });
      svgText(svg, W / 2, 184, '一整列都「可以」，結果才會通', 12);
      svgText(svg, W / 2, 206, '黃色：這一步換掉的', 12);
      return svg;
    },
    connect,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'ports', page);
})(typeof window !== 'undefined' ? window : globalThis);
