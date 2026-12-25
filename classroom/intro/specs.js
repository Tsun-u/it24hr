// classroom/intro/specs.js — 計算機概論小教室「看懂規格表」這一頁：講義內容、照用途挑一項升級的沙盒、每一項夠不夠用的圖（寫法見 classroom-handout skill）
(function (root) {
  // 每一項用 1～5 格表示夠不夠用，是示意，不是實測的分數。預算只夠升級一項，一次多兩格
  const CELLS = 5, BOOST = 2;
  const PARTS = [
    { id: 'cpu', name: '處理器', have: 3 }, { id: 'ram', name: '記憶體', have: 2 },
    { id: 'ssd', name: '儲存空間', have: 3 }, { id: 'gpu', name: '顯示晶片', have: 1 },
  ];
  const USES = [
    { name: '上網、寫報告，一次開很多分頁', need: { cpu: 2, ram: 4, ssd: 2, gpu: 1 } },
    { name: '拍很多影片，原檔全部留著', need: { cpu: 2, ram: 2, ssd: 5, gpu: 1 } },
    { name: '常常幫影片轉檔', need: { cpu: 5, ram: 2, ssd: 3, gpu: 1 } },
    { name: '玩 3D 遊戲', need: { cpu: 3, ram: 2, ssd: 3, gpu: 3 } },
  ];
  const SHORT_FILL = '#f6b8a8';

  const have = (s, part) => part.have + (s.upgrade === part.id ? BOOST : 0);
  const shortOf = (s) => PARTS.filter(p => have(s, p) < USES[s.use].need[p.id]);
  const names = (parts) => parts.map(p => p.name).join('、');

  const page = {
    layout: 'math',
    analogy: '想換一台筆電，預算只夠再加一樣：更快的處理器、更大的記憶體，或更大的儲存空間。店員說每一樣都很重要，規格表又像一串密碼。這筆錢要花在哪裡，你才感覺得到？',
    guess: {
      prompt: '假設你平常上網、寫報告，習慣一次開很多分頁，現在切換分頁都要等。先加哪一項，最可能有感？',
      options: ['更好的顯示晶片', '更快的處理器', '更大的儲存空間', '更大的記憶體'],
      goal: '先想自己最常在等什麼，再去看規格表上管那件事的是哪一行。',
      answer: 3,
      why: [
        '顯示晶片管的是畫面，玩 3D 遊戲時最忙。看網頁和文件，它多半很閒。',
        '處理器快一點不是壞事，但這裡在等的是分頁搬進搬出，不是計算。',
        '儲存空間變大，是放得下更多檔案。同時攤開的分頁，擠的是另一個地方。',
        '同時開著的分頁都攤在記憶體裡。放得下，切換時就不用一直搬來搬去。',
      ],
    },
    summary: '錢花在最不夠用的那一項，你才感覺得到。切換要等，看記憶體；東西放不下，看儲存空間；轉檔的進度條跑不動，看處理器；3D 遊戲的畫面卡，看顯示晶片。下次看到一整排規格，先問自己平常在等什麼，要比的就是那一行。',
    frames: ['cpu', 'ram', 'next', 'ssd'],
    concept: [
      { text: '一張規格表寫得再長，先找四行就好。處理器（CPU）負責計算。記憶體（RAM）是桌面，決定能同時攤開多少東西。儲存空間（通常寫 SSD 或硬碟）是櫃子，決定放得下多少檔案。顯示晶片（GPU，有的寫顯示卡）負責把畫面算出來，尤其是 3D 的畫面。', see: 'memory_storage' },
      '這四行各管一種「等」。影片轉檔，進度條慢慢爬，多半在等處理器。開了一堆分頁，切過去要停好幾秒，多半是記憶體不夠。存檔時說放不下，是儲存空間滿了。玩 3D 遊戲，畫面一格一格跳，常常是顯示晶片來不及畫。',
      { text: '一台機器用起來順不順，常常卡在最不夠用的那一項，它叫瓶頸（bottleneck）。就像從瓶子倒水，流多快看瓶口，瓶身做得再大也沒有用。所以升級之前先找瓶口：已經夠用的那幾項再往上加，你幾乎感覺不到。', see: 'co/performance' },
      '再來看數字。記憶體和儲存空間的單位都是 GB，同一項裡，數字大就是裝得多。處理器和顯示晶片就沒有這麼好比：型號裡的數字混了系列、哪一代、哪個等級，不同系列的數字不能直接比大小。想比的話，找一篇用你會用的軟體實測的比較，比看型號準。',
      { text: '最後看兩件小事。軟體的網頁通常會寫「系統需求」，拿你最常用的那幾個來對，就知道要多少才夠。還有，有些輕薄筆電的記憶體買來之後不能再加，喜歡的那台能不能加，可以先問清楚。', see: 'build_pc' },
    ],
    sandbox: {
      hint: '預算只夠升級一項。先試一項，再換一種用途，看看還有沒有用。',
      ops: [
        { op: 'next', label: '換一種用途' }, { op: 'cpu', label: '升級處理器' },
        { op: 'ram', label: '升級記憶體' }, { op: 'ssd', label: '加大儲存空間' },
        { op: 'gpu', label: '升級顯示晶片' },
      ],
      init() { return { use: 0, upgrade: null, last: null, error: null }; },
      apply(s, op) {
        if (op === 'next') return { use: (s.use + 1) % USES.length, upgrade: null, last: { op }, error: null };
        return { ...s, upgrade: op, last: { op }, error: null };
      },
      label(op, s) {
        const lacking = shortOf(s);
        if (op === 'next') return `換成：${USES[s.use].name}\n不夠用的是${names(lacking)}`;
        const part = PARTS.find(p => p.id === op), change = `${part.name} ${part.have} → ${have(s, part)} 格`;
        return lacking.length ? `${change}，它本來就夠用\n還是不夠：${names(lacking)}` : `${change}\n剛好補到缺的那一項，夠用了`;
      },
    },
    handson: [
      {
        task: '找出你手上這台機器的規格，看看能認出幾行。',
        systems: {
          ios: { do: '設定 → 一般 → 關於本機', see: '機型名稱和總容量。總容量是儲存空間。', stuck: '這裡沒有寫記憶體多大，可以用機型名稱去查。' },
          android: { do: '設定 → 關於手機', see: '型號，很多手機也會寫處理器、記憶體和儲存空間。', stuck: '每家手機放的位置不太一樣，可以在「設定」裡搜尋「關於」。' },
          windows: { do: '開始 → 設定 → 系統 → 關於', see: '處理器的型號，還有「已安裝記憶體（RAM）」是幾 GB。' },
          mac: { do: '蘋果選單 → 關於這台 Mac', see: '晶片或處理器的名稱，還有記憶體是幾 GB。' },
        },
      },
      {
        task: '下次電腦變慢的時候，看看是哪一項快滿了。',
        note: '這一件用電腦做，手機沒有內建這種畫面，或是藏得比較深。',
        systems: {
          windows: { do: '按 Ctrl + Shift + Esc 打開工作管理員 → 效能', see: 'CPU、記憶體、磁碟、GPU 各用了百分之幾。一直頂在最上面的那一項，很可能就是瓶口。' },
          mac: { do: '應用程式 → 工具程式 → 活動監視器，分別看 CPU 和記憶體', see: 'CPU 那一頁下方的「閒置」剩多少；記憶體那一頁下方的「記憶體壓力」是什麼顏色。' },
        },
      },
    ],
    traps: [
      { wrong: '每一項都買最高的，最保險', right: '用不到的那幾項再高，你也感覺不到。同樣的錢，補在最不夠用的那一項最划算。' },
      { wrong: '處理器型號的數字越大，電腦就越快', right: '數字裡混了系列、哪一代和等級，不同系列不能直接比。就算處理器真的比較快，你在等的如果是別的東西，一樣要等。' },
      { wrong: '有到「最低需求」就夠用了', right: '最低需求說的是裝得起來。Windows 11 的最低需求是 4GB 記憶體、64GB 儲存空間，系統裝得下，但你常用的軟體和檔案還沒算進去。' },
      { wrong: '16GB 記憶體比不上 256GB 固態硬碟', right: '兩個都寫 GB，管的事卻不一樣：一個是桌面多大，一個是櫃子多大。只能記憶體跟記憶體比、儲存空間跟儲存空間比。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '同一個人加了記憶體，分頁切換順多了。半年後他開始拍影片，原檔全留在電腦裡，現在存檔時跳出「磁碟空間不足」。這次該怎麼辦？',
        options: ['再加一次記憶體，上次就有效', '清掉不要的檔案，或加大儲存空間', '換更快的處理器，存檔會快一點', '換好一點的顯示晶片，影片比較順'],
        answer: 1,
        why: [
          '上次缺的是桌面，這次滿的是櫃子。用途變了，瓶口也跟著換地方。',
          '訊息說的是磁碟空間，放不下就要騰出位子，或換一個大一點的櫃子，外接硬碟也可以。',
          '處理器再快，沒有位子放還是存不進去。',
          '顯示晶片管的是畫面，不會讓硬碟多出位子。',
        ],
      },
      {
        prompt: '兩台筆電其他地方都一樣。甲：16GB 記憶體、256GB 固態硬碟。乙：8GB 記憶體、1TB 固態硬碟。你的檔案和照片都放在雲端，工作時常常開著四十個分頁。哪一台比較適合你？',
        options: ['甲，因為常常要同時開很多東西', '乙，因為 1TB 比 256GB 大很多', '乙，因為 GB 加起來比較多', '都一樣，看顏色就好'],
        answer: 0,
        why: [
          '你常在等的是切換分頁，那是記憶體的事。檔案多半在雲端，256GB 對你來說比較不容易變成瓶口。',
          '1TB 是大很多，但你的檔案不太放在電腦裡，多出來的位子用不太到。',
          '記憶體和儲存空間管的事不同，加在一起的數字沒有意義。',
          '這兩台剛好差在你最在意的那一項。',
        ],
      },
      {
        prompt: '朋友玩 3D 遊戲，畫面一格一格跳。他把記憶體從 16GB 加到 32GB，畫面還是一樣。最可能的原因是什麼？',
        options: ['新的記憶體壞了', '32GB 還不夠，要再加', '不夠用的是別的，例如顯示晶片', '儲存空間太大，拖慢了遊戲'],
        answer: 2,
        why: [
          '壞掉的話，多半會開不了機或常常當機，不會剛好跟以前一模一樣。',
          '加了一倍卻完全沒變，表示原本就不是卡在記憶體。',
          '瓶口沒有動到，水流就不會變快。3D 畫面主要靠顯示晶片算，先看它是不是一直滿載。',
          '儲存空間比較大，不會讓遊戲變慢。',
        ],
      },
    ],
    // 四項各一列，五格代表夠不夠用：藍色是這台有的、黃色是這次升級多的、紅色是用途需要但還缺的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 236; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const LEFT = 92, CELL = 44, TOP = 44, ROW = 38;
      svgText(svg, W / 2, 12, '現在的用途', 12); svgText(svg, W / 2, 30, USES[s.use].name, 14);
      PARTS.forEach((part, r) => {
        const y = TOP + r * ROW, need = USES[s.use].need[part.id], owned = have(s, part);
        svgText(svg, 44, y + 16, part.name, 14);
        for (let i = 0; i < CELLS; i++) {
          const fill = i < part.have ? FILL : i < owned ? NEW : i < need ? SHORT_FILL : '#ffffff';
          svg.append(rc.rectangle(LEFT + i * CELL, y, CELL - 4, 30, { stroke: INK, fill, fillStyle: 'solid', strokeWidth: 1.4, roughness: 0.9, seed: 3 + r * CELLS + i }));
          if (i >= owned && i < need) svgText(svg, LEFT + i * CELL + (CELL - 4) / 2, y + 16, '缺', 13);
        }
      });
      svgText(svg, W / 2, 208, '藍：這台有的　黃：升級多的　紅：還缺的', 12);
      svgText(svg, W / 2, 226, '格數是示意，不是實測的分數', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'specs', page);
})(typeof window !== 'undefined' ? window : globalThis);
