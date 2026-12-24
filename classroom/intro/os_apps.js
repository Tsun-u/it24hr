// classroom/intro/os_apps.js — 計算機概論小教室「作業系統和 App」這一頁：講義內容、App 要用相機要先經過作業系統的沙盒、三層的圖（寫法見 classroom-handout skill）
(function (root) {
  const BLOCKED = '#f6b8a8', GONE = '#e3ded2';
  const PERMISSION = { unknown: '還沒問過你', allowed: '允許', denied: '不允許' };
  // 聊天 App 當掉之後再用它，就是重新打開；相機的許可記在作業系統那裡，不會跟著不見
  const reopened = (s) => (s.crashed ? '重新打開「聊天」，許可還記著\n' : '');

  const page = {
    layout: 'math',
    analogy: '從 iPhone 換到 Android，照片和聯絡人都搬得過去，App 卻要到另一家商店重新下載。明明是同一個 App，為什麼不能像照片一樣直接搬過去？',
    guess: {
      prompt: '剛裝好的 App 第一次要用相機，畫面跳出來問你「允許嗎？」。你按了「不允許」。是誰負責把相機擋下來？',
      options: ['那個 App，它答應你不會用', '相機鏡頭，它會自己關起來', '手機的作業系統', '當初下載 App 的那家商店'],
      goal: 'App 和相機、喇叭這些硬體中間，還有一層作業系統。分得出一件事是誰做的，出問題就知道從哪裡查起。',
      answer: 2,
      why: [
        '如果只靠 App 自己答應，它反悔了你也不知道。所以這件事不交給 App 管。',
        '鏡頭只負責拍，分不出來是哪一個 App 在叫它。',
        'App 不能自己打開相機，要請作業系統幫忙開。作業系統記著你的回答，你說不允許，它就不開。',
        '商店管的是上架和下載。App 裝進手機之後，每一次用相機都不會再經過商店。',
      ],
    },
    summary: '照片是資料，兩邊的系統都打得開；App 是照著某一套作業系統的規矩寫的，換了系統，就要換成照那邊規矩寫的版本。下次有個 App 說找不到相機、發不出聲音，先打開別的 App 試試：別的都正常，就去看它的權限；全部都不行，再往系統和硬體查。',
    frames: ['camera', 'deny', 'camera', 'allow', 'camera', 'crash'],
    concept: [
      '把手機想成一家旅館。App 是住客，相機、喇叭、儲存空間是旅館的設備，作業系統（operating system，OS）是櫃檯。住客不能自己跑去開設備，想用什麼，都要跟櫃檯說一聲，由櫃檯去開。iPhone 的 iOS、Android、Windows、macOS，都是作業系統。',
      { text: '有櫃檯，住客就輕鬆很多。你在聊天 App 裡按下拍照，App 只要說「我要一張照片」，不用知道這支手機裝的是哪一顆鏡頭。櫃檯會去找懂那顆鏡頭的人，也就是驅動程式（driver）：專門跟某一種硬體溝通的程式。少了這一層，每出一款新手機，每個 App 都得跟著改。', see: 'ports' },
      '櫃檯也管鑰匙。相機、麥克風、你的位置這些比較私密的東西，App 第一次要用的時候，作業系統會停下來問你。你的回答記在它那裡，之後可以到設定裡改，這叫權限（permission）。',
      { text: '每位住客住自己的房間。一個 App 當掉了，作業系統把那一間收乾淨，其他 App 照樣跑；平常一個 App 也不能隨便翻別的 App 的東西。這麼多 App 同時開著，誰先用處理器、記憶體怎麼分，也是作業系統在安排。', see: ['os/process', 'memory_storage'] },
      { text: '現在回頭看搬家。照片是資料，像住客的行李，搬到哪家旅館都打得開。App 裡面寫的是一步一步的做法，每次要用設備，填的都是這家旅館櫃檯的單子。iOS 和 Android 的單子長得不一樣，所以同一個 App 通常要替兩邊各準備一個版本。', see: 'how_code_runs' },
    ],
    // 櫃檯的沙盒：聊天要用相機，第一次會停下來問；答案記在作業系統；當掉的 App 不會拖累別人
    sandbox: {
      hint: '先讓「聊天」用相機，看看會停在哪裡。',
      ops: [
        { op: 'camera', label: '「聊天」要拍照' }, { op: 'save', label: '「聊天」要存檔' },
        { op: 'allow', label: '允許用相機' }, { op: 'deny', label: '不允許' },
        { op: 'crash', label: '「聊天」當掉' },
      ],
      init() { return { permission: 'unknown', asking: false, crashed: false, reach: null, blocked: false, last: null, error: null }; },
      apply(s, op) {
        const next = { ...s, asking: false, reach: null, blocked: false, last: { op, before: s }, error: null };
        switch (op) {
          case 'camera': return { ...next, crashed: false, asking: s.permission === 'unknown', blocked: s.permission === 'denied', reach: s.permission === 'allowed' ? 'camera' : null };
          case 'save': return { ...next, crashed: false, reach: 'storage' };
          case 'allow': return { ...next, permission: 'allowed', reach: s.asking ? 'camera' : null };
          case 'deny': return { ...next, permission: 'denied', blocked: s.asking };
          case 'crash': return { ...next, crashed: true };
        }
      },
      label(op, s) {
        const { before } = s.last;
        return {
          camera: () => reopened(before) + { unknown: '作業系統先停下來問你：\n要讓「聊天」用相機嗎？', allowed: '作業系統查了紀錄：允許\n替它打開相機', denied: '作業系統查了紀錄：不允許\n擋下來，相機沒有動' }[s.permission],
          save: () => `${reopened(before)}作業系統找好位子，替它寫進儲存空間`,
          allow: () => (before.asking ? '你按了允許，作業系統記下來\n替它打開相機' : '在設定裡改成允許\n下次「聊天」要用相機就會過'),
          deny: () => (before.asking ? '你按了不允許，作業系統記下來\n相機沒有動' : '在設定裡改成不允許\n下次「聊天」要用相機會被擋'),
          crash: () => (before.crashed ? '「聊天」已經收掉了，音樂還在放' : '「聊天」當掉，作業系統把它收走\n音樂沒有停，別人不受影響'),
        }[op]();
      },
    },
    handson: [
      {
        task: '看看你允許過哪些 App 用相機。有沒有哪一個，你想不起來為什麼要給它？',
        systems: {
          ios: { do: '設定 → 隱私權與安全性 → 相機', see: '要求過相機的 App 列成一排，每個後面有一個開關。' },
          android: { do: '設定 → 應用程式 → 選一個 App → 權限', see: '這個 App 已經允許和不允許的項目。', stuck: '每家手機的選單名稱不太一樣，可以在「設定」裡搜尋「權限」。' },
          windows: { do: '開始 → 設定 → 隱私權與安全性 → 相機', see: '可以用相機的應用程式和開關。', stuck: '有些從網頁下載安裝的傳統程式不在清單上，或是合在一起只有一個開關。' },
          mac: { do: '蘋果選單 → 系統設定 → 隱私權與安全性 → 相機', see: '要求過相機的 App 和開關。', stuck: '清單是空的，代表你還沒裝過會用相機的 App。Mac 內建的 FaceTime 不會列在這裡。' },
        },
      },
    ],
    traps: [
      { wrong: '照片搬得過去、App 搬不過去，是因為 App 比較大', right: '跟大小沒有關係，一部影片常常比一個 App 還大。差別在照片是資料，App 是照著某一套作業系統寫的做法。' },
      { wrong: '問你要不要讓它用相機的是 App 自己，按了不允許，它還是可以偷用', right: '問的人是作業系統，App 只能附上一句想用的理由。你按了不允許，它再要，作業系統也不會替它打開。' },
      { wrong: 'App 閃退，代表手機壞了', right: '多半只是那個 App 自己出了狀況。其他 App 還好好的，就先重新打開它，或看看有沒有更新。' },
      { wrong: '電腦就是 Windows，Windows 就是電腦', right: 'Windows 是裝在電腦上的軟體。同一台電腦可以換裝別的作業系統，例如 Linux，也可以兩個都裝，開機的時候再選。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '開視訊會議，會議 App 說「找不到相機」。你打開手機內建的相機，拍得好好的，別的聊天 App 也能視訊。先查哪裡最有機會？',
        options: ['把手機送修，換一顆鏡頭', '換一個 Wi-Fi 再試', '把整支手機重設', '到設定裡，看會議 App 有沒有相機的權限'],
        answer: 3,
        why: [
          '別的 App 都拍得到，鏡頭和它的驅動程式都是好的。',
          '網路影響的是畫面傳不傳得出去。現在是 App 連相機都拿不到。',
          '作業系統替別的 App 開相機都沒問題，用不到這麼大的動作。',
          '硬體沒事，別的 App 也沒事，問題就在「作業系統肯不肯替這一個 App 打開」。也許第一次跳出來問的時候，你順手按了不允許。',
        ],
      },
      {
        prompt: '新買的印表機接上電腦，每個軟體都印不出來。裝了廠商給的驅動程式之後，文書軟體、瀏覽器、看圖軟體全部都能印了。為什麼裝一次就夠？',
        options: ['軟體是請作業系統列印，由作業系統透過驅動程式去跟印表機溝通', '驅動程式會把每一個軟體都改寫一遍', '驅動程式是裝在印表機裡的', '只是剛好，每個軟體本來就要各裝一次'],
        answer: 0,
        why: [
          '軟體只要會跟作業系統說「我要印這一頁」。懂這台印表機的人只要有一個，大家就都能用。',
          '軟體一個字都沒有改，它們說的還是同一句「我要印」。',
          '這裡裝的是電腦上的程式，讓作業系統知道怎麼跟這台印表機說話。',
          '如果真的要各裝一次，每買一台新印表機，你都得把所有軟體更新一遍。作業系統這一層就是用來省掉這件事的。',
        ],
      },
      {
        prompt: '你一邊聽音樂一邊玩遊戲，遊戲突然閃退，音樂卻沒有停。音樂 App 為什麼沒有被拖下水？',
        options: ['音樂 App 寫得比較好', '作業系統把每個 App 隔開，一個當掉，收掉的只有它自己', '音樂已經存進喇叭裡了', '遊戲閃退之前，會先通知音樂 App'],
        answer: 1,
        why: [
          '寫得好不好，影響的是它自己會不會當。這次出事的是別人。',
          '每個 App 都住在自己的房間，遊戲那一間亂掉了，作業系統只收那一間。',
          '喇叭只負責發出聲音，音樂要一直有 App 送過去。',
          '閃退來得很突然，遊戲沒有機會通知任何人，也不需要。',
        ],
      },
    ],
    // 三層：上面是 App，中間是作業系統，下面是硬體。走得到的那條線和這一步用到的上黃色，擋下來畫叉，當掉的 App 變灰
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 262; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const APP_Y = 24, OS_Y = 98, HW_Y = 196, BOX_H = 34, OS_H = 58;
      const op = s.last?.op, calling = s.reach || s.asking || s.blocked;
      const box = (x, y, w, h, fill, seed) => svg.append(rc.rectangle(x, y, w, h, { stroke: INK, strokeWidth: 1.4, fill, fillStyle: 'solid', roughness: 0.9, seed }));
      const line = (x1, y1, x2, y2, on, seed) => svg.append(rc.line(x1, y1, x2, y2, { stroke: INK, strokeWidth: on ? 2.6 : 1, roughness: 0.5, seed }));
      svgText(svg, 160, 10, 'App', 13);

      const chatX = 88, musicX = 252, cameraX = 58, storageX = 160, speakerX = 262;
      line(chatX, APP_Y + BOX_H, chatX, OS_Y, calling, 31); line(musicX, APP_Y + BOX_H, musicX, OS_Y, false, 32);
      line(cameraX, OS_Y + OS_H, cameraX, HW_Y, s.reach === 'camera', 33); line(storageX, OS_Y + OS_H, storageX, HW_Y, s.reach === 'storage', 34);
      line(speakerX, OS_Y + OS_H, speakerX, HW_Y, false, 35);

      box(30, APP_Y, 116, BOX_H, s.crashed ? GONE : calling ? NEW : FILL, 3); svgText(svg, chatX, APP_Y + 17, s.crashed ? '聊天（當掉）' : '聊天', 13);
      box(202, APP_Y, 100, BOX_H, FILL, 4); svgText(svg, musicX, APP_Y + 17, '音樂', 13);

      const changed = op === 'allow' || op === 'deny' || calling;
      box(12, OS_Y, 296, OS_H, s.blocked ? BLOCKED : changed ? NEW : FILL, 5);
      svgText(svg, 160, OS_Y + 18, '作業系統', 14);
      svgText(svg, 160, OS_Y + 41, s.asking ? '停下來問你：要讓「聊天」用相機嗎？' : `「聊天」用相機：${PERMISSION[s.permission]}`, 13);

      if (s.blocked) for (const d of [1, -1]) line(cameraX - 8, 176 - 8 * d, cameraX + 8, 176 + 8 * d, true, 40 + d);
      box(12, HW_Y, 92, BOX_H, s.reach === 'camera' ? NEW : '#ffffff', 6); svgText(svg, cameraX, HW_Y + 17, '相機', 13);
      box(114, HW_Y, 92, BOX_H, s.reach === 'storage' ? NEW : '#ffffff', 7); svgText(svg, storageX, HW_Y + 17, '儲存空間', 13);
      box(216, HW_Y, 92, BOX_H, '#ffffff', 8); svgText(svg, speakerX, HW_Y + 17, '喇叭', 13);
      svgText(svg, 160, 248, '硬體　黃色：這一步動到的地方', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'os_apps', page);
})(typeof window !== 'undefined' ? window : globalThis);
