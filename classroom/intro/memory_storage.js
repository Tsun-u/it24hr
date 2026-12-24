// classroom/intro/memory_storage.js — 計算機概論小教室「記憶體和儲存空間」這一頁：講義內容、桌面和櫃子的沙盒、兩邊各用了幾格的圖（寫法見 classroom-handout skill）
(function (root) {
  // 桌面＝記憶體 4 格，櫃子＝儲存空間 10 格。系統和裝好的 App 本來就住在櫃子裡，一部影片佔 2 格
  const DESK = 4, SHELF = 10, VIDEO = 2;
  const APPS = ['聊天', '地圖', '遊戲', '瀏覽器'];
  const SYSTEM_ON_DESK = 1, SYSTEM_ON_SHELF = 2;
  const VIDEO_FILL = '#f6b8a8';

  const deskUsed = (s) => SYSTEM_ON_DESK + s.open.length;
  const shelfUsed = (s) => SYSTEM_ON_SHELF + APPS.length + s.videos * VIDEO;
  const shelfText = (s) => `儲存空間 ${shelfUsed(s)}／${SHELF} 格`;
  const deskText = (s) => `記憶體 ${deskUsed(s)}／${DESK} 格`;
  const ERRORS = {
    full: '「儲存空間不足」：這部影片放不下，沒有拍成',
    noApp: '背景沒有 App 可以關了',
    noVideo: '沒有影片可以刪了',
  };

  const page = {
    layout: 'math',
    analogy: '想拍影片，手機卻跳出「儲存空間不足」。你把背景的 App 一個一個滑掉，再按一次錄影，警告還是跳出來。明明都關掉了，空間到底是誰佔走的？',
    guess: {
      prompt: '換作是你，接下來先做哪一件事，最可能拍得成？',
      options: ['再檢查一次，把漏掉的 App 也滑掉', '刪掉幾部很長的影片', '重新開機', '關掉 Wi-Fi 和藍牙'],
      goal: '手機裡有兩個會滿的地方。分得出滿的是哪一個，就知道該清哪裡。',
      answer: 1,
      why: [
        '滑掉 App 清的是記憶體，再滑一次，儲存空間還是一樣滿。',
        '影片住在儲存空間，刪掉幾部，位子就空出來了，拍得成。',
        '重新開機會把記憶體清空，但照片和影片都還在，儲存空間通常不會多出多少。',
        'Wi-Fi 和藍牙管的是連線，跟東西放不放得下沒有關係。',
      ],
    },
    summary: '佔走空間的是照片、影片和裝在手機裡的 App。它們住在儲存空間，滑掉 App 清的是記憶體，所以警告還在。下次手機或電腦鬧脾氣，先看它在抱怨什麼：說放不下，就去清儲存空間；動作變慢、切換要等，就看看記憶體是不是滿了。',
    frames: ['open', 'film', 'film', 'film', 'close', 'delete'],
    concept: [
      '手機和電腦裡都有兩個放東西的地方。一個是記憶體（主記憶體，main memory，規格表上常寫 RAM），像書桌的桌面：正在用的東西攤在上面，伸手就拿得到。另一個是儲存空間（儲存裝置，storage），像旁邊的櫃子：裝得多，放進去就一直在。手機的儲存空間在機器裡面，電腦的通常是一顆固態硬碟（SSD）或硬碟。',
      'App 平常住在櫃子裡。打開 App，是從櫃子拿一份攤到桌面上；滑掉 App，是把桌面上那一份收走，櫃子裡的還在，所以下次照樣打得開。拍好的照片和影片也收進櫃子。櫃子塞滿了，手機就說「儲存空間不足」，這時候桌面收得再乾淨，櫃子也不會多出位子。',
      { text: '那桌面滿了會怎樣？手機多半會自己把比較久沒用的 App 收掉，騰出位子給你正在用的，所以切回去的時候，它有時要重新載入。電腦則常把暫時用不到的部分先搬去櫃子，要用再搬回來。櫃子比桌面慢很多，搬來搬去的時候，你就會覺得卡。', see: 'os/page_replacement' },
      { text: '既然桌面比較快，為什麼不全部都做成桌面？因為記憶體比較貴，而且一斷電，裡面的東西就不見了。儲存裝置慢一些，但同樣的錢買得到大得多的容量，關機之後東西也還在。兩種各有拿手的事，所以一台機器裡兩種都放。', see: 'co/cache' },
      { text: '看規格的時候，常會看到「8GB／256GB」這樣兩個數字。小的那個是記憶體，大的那個是儲存空間。', see: 'specs' },
    ],
    // 桌面和櫃子的沙盒：開 App 拿一份到桌面，滿了就收掉最久沒用的；影片放進櫃子，放不下就是「儲存空間不足」
    sandbox: {
      hint: '先拍影片拍到放不下，再試試看哪一顆鈕救得了你。',
      errors: ERRORS,
      ops: [
        { op: 'open', label: '打開下一個 App' }, { op: 'close', label: '滑掉所有 App' },
        { op: 'film', label: '拍一部影片' }, { op: 'delete', label: '刪一部影片' },
        { op: 'reboot', label: '重新開機' },
      ],
      init() { return { open: [], next: 0, videos: 0, changed: [], last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, changed: [], last: { op }, error });
        const done = (next, changed, extra) => ({ ...s, ...next, changed, last: { op, ...extra }, error: null });
        switch (op) {
          case 'open': {
            const app = APPS[s.next % APPS.length];
            const evicted = deskUsed(s) === DESK ? s.open[0] : null;
            return done({ open: [...(evicted ? s.open.slice(1) : s.open), app], next: s.next + 1 }, [`desk:${app}`], { app, evicted });
          }
          case 'close': return s.open.length ? done({ open: [] }, ['desk'], {}) : fail('noApp');
          case 'film': return shelfUsed(s) + VIDEO > SHELF ? fail('full') : done({ videos: s.videos + 1 }, [`video:${s.videos}`], {});
          case 'delete': return s.videos ? done({ videos: s.videos - 1 }, ['shelf'], {}) : fail('noVideo');
          case 'reboot': return done({ open: [] }, ['desk'], {});
        }
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const { app, evicted } = s.last;
        return {
          open: () => (evicted ? `桌面滿了，先收掉最久沒用的「${evicted}」\n再把「${app}」攤到桌面上` : `從櫃子拿一份「${app}」到桌面\n${deskText(s)}`),
          close: () => `桌面收乾淨了\n櫃子沒有變：${shelfText(s)}`,
          film: () => `影片收進櫃子\n${shelfText(s)}`,
          delete: () => `櫃子空出 ${VIDEO} 格\n${shelfText(s)}`,
          reboot: () => `桌面清空，只剩重新載入的系統\n櫃子沒有變：${shelfText(s)}`,
        }[op]();
      },
    },
    handson: [
      {
        task: '查一查儲存空間還剩多少，是哪一類東西佔最多。',
        systems: {
          ios: { do: '設定 → 一般 → iPhone 儲存空間', see: '最上面有一條分成好幾種顏色的長條，下面列出每個 App 用了多少。' },
          android: { do: '設定 → 儲存空間', see: '已經用掉的容量，還有照片、影片、應用程式各佔多少。', stuck: '每家手機的選單名稱不太一樣，可以在「設定」裡搜尋「儲存」。' },
          windows: { do: '開始 → 設定 → 系統 → 儲存空間', see: 'C 槽已經用掉的容量，還有各類檔案佔多少。' },
          mac: { do: '蘋果選單 → 系統設定 → 一般 → 儲存空間', see: '已經用掉的容量，還有各類檔案佔多少。', stuck: 'macOS 12 或更早的版本：蘋果選單 → 關於這台 Mac → 儲存空間。' },
        },
      },
      {
        task: '看看記憶體用了多少，再開十個瀏覽器分頁，數字會怎麼變？',
        note: '這一件用電腦做比較方便，手機通常不會把記憶體用量放在好找的地方。',
        systems: {
          windows: { do: '按 Ctrl + Shift + Esc 打開工作管理員 → 效能 → 記憶體', see: '總共有幾 GB、使用中的是幾 GB。' },
          mac: { do: '應用程式 → 工具程式 → 活動監視器 → 記憶體', see: '下方的「實體記憶體」是總共多少，「已使用的記憶體」是現在用了多少。' },
        },
      },
    ],
    traps: [
      { wrong: '背景的 App 要常常滑掉，手機才會順', right: '平常不用特地滑。Apple 的說明是，只有 App 沒有回應時才需要關掉它；記憶體不夠的時候，手機會自己收。' },
      { wrong: '照片備份到雲端，手機就會多出空間', right: '備份是多放一份，手機裡那一份還在。要騰出空間，得用相簿 App 的「釋出空間」或「最佳化儲存空間」這類功能。' },
      { wrong: '備份過了，就可以放心把手機裡的照片刪掉', right: '先看清楚是備份還是同步。像 iCloud 照片是同步：在手機上刪掉，雲端和其他裝置上的那一張也會一起刪掉。' },
      { wrong: '手機規格的 256GB 是記憶體', right: '那是儲存空間。買手機時大家常把兩個都叫「記憶體」，分不出來就看數字：小的是記憶體，大的是儲存空間。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '這次換成電腦：開了 50 個瀏覽器分頁，每次切換都要等好幾秒。它本來就用固態硬碟，還有一半是空的。換一顆容量更大的固態硬碟，會變順嗎？',
        options: ['會，空間變大，電腦就不會卡', '幫助不大，先關掉一些分頁，或加記憶體', '會，因為分頁都存在固態硬碟裡', '不會，要重新安裝瀏覽器才行'],
        answer: 1,
        why: [
          '櫃子本來就還有一半是空的，再換大一點，桌面還是一樣擠。',
          '同時攤開 50 個分頁，擠的是桌面，也就是記憶體。關掉一些是把桌面收一收，加記憶體是換一張大一點的桌子。',
          '正在用的分頁攤在記憶體裡。記憶體不夠時，有一部分會被暫時搬去儲存裝置，搬來搬去正是變慢的原因。',
          '瀏覽器沒有壞。重新安裝之後再開 50 個分頁，一樣會擠。',
        ],
      },
      {
        prompt: '報告打了一個小時，一次都沒存檔，軟體也沒有自動儲存。突然停電，桌上型電腦關掉了，剛剛打的字會怎樣？',
        options: ['還在，打過的字都在硬碟裡', '不見了，那些字還在記憶體，斷電就清空', '還在，記憶體會保留到下次開機', '只有最後一行不見'],
        answer: 1,
        why: [
          '還沒存檔，字就還沒有放進硬碟。',
          '正在打的內容攤在桌面上，也就是記憶體裡。存檔才是把它收進櫃子，沒存檔就斷電，桌面一清就沒了。',
          '記憶體一斷電就清空，等不到下次開機。',
          '沒存檔的部分都在記憶體裡，不會只掉最後一行。',
        ],
      },
      {
        prompt: '你把 500 張照片複製到隨身碟，確認打得開之後，把手機裡的那 500 張刪掉，也清空了「最近刪除」。手機的哪一個數字會變？',
        options: ['記憶體的總容量變大', '儲存空間的總容量變大', '儲存空間用掉的容量變少', '兩個都不會變'],
        answer: 2,
        why: [
          '總容量是買來的時候就固定的，而且照片不是住在記憶體。',
          '櫃子還是同一個櫃子，總容量不會變，變的是裡面還空著多少。',
          '照片住在儲存空間，刪掉之後，用掉的部分就變少。',
          '照片離開了手機，櫃子空出位子，用掉的容量會變少。',
        ],
      },
    ],
    // 左邊桌面（記憶體）一格一列；右邊櫃子（儲存空間）兩格一列，系統和一部影片各佔一整列。這一步動到的上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 264; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const TOP = 52, ROW = 34, GAP = 4, DESK_X = 12, DESK_W = 104, SHELF_X = 140, SHELF_W = 168;
      const box = (x, y, w, fill, seed, text) => {
        svg.append(rc.rectangle(x, y, w, ROW - GAP, { stroke: INK, strokeWidth: 1.4, fill, fillStyle: 'solid', roughness: 0.9, seed }));
        if (text) svgText(svg, x + w / 2, y + (ROW - GAP) / 2, text, 13);
      };
      const full = s.error === 'full', touched = (name) => s.changed.includes(name);
      svgText(svg, DESK_X + DESK_W / 2, 14, '桌面', 14); svgText(svg, DESK_X + DESK_W / 2, 34, '記憶體', 12);
      svgText(svg, SHELF_X + SHELF_W / 2, 14, '櫃子', 14); svgText(svg, SHELF_X + SHELF_W / 2, 34, '儲存空間', 12);

      const desk = ['系統', ...s.open];
      for (let i = 0; i < DESK; i++) {
        const name = desk[i], emptied = !name && touched('desk');
        box(DESK_X, TOP + i * ROW, DESK_W, touched(`desk:${name}`) || emptied ? NEW : name ? FILL : '#ffffff', 3 + i, name);
      }
      const half = (SHELF_W - GAP) / 2;
      box(SHELF_X, TOP, SHELF_W, FILL, 13, '系統');
      APPS.forEach((app, i) => box(SHELF_X + (i % 2) * (half + GAP), TOP + (1 + Math.floor(i / 2)) * ROW, half, FILL, 14 + i, app));
      const videoRows = (SHELF - SYSTEM_ON_SHELF - APPS.length) / VIDEO;
      for (let i = 0; i < videoRows; i++) {
        const here = i < s.videos, emptied = !here && touched('shelf') && i === s.videos;
        box(SHELF_X, TOP + (3 + i) * ROW, SHELF_W, touched(`video:${i}`) || emptied ? NEW : here ? VIDEO_FILL : '#ffffff', 20 + i, here ? `影片 ${i + 1}` : '');
      }
      svgText(svg, DESK_X + DESK_W / 2, 236, `${deskUsed(s)}／${DESK} 格`, 13);
      svgText(svg, SHELF_X + SHELF_W / 2, 236, full ? `${shelfUsed(s)}／${SHELF} 格　放不下了` : `${shelfUsed(s)}／${SHELF} 格`, 13);
      svgText(svg, W / 2, 256, '黃色：這一步變了的地方', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'memory_storage', page);
})(typeof window !== 'undefined' ? window : globalThis);
