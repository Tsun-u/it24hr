// classroom/security/personal_data.js — 資訊安全小教室「你的資料怎麼流出去的」這一頁：講義內容、遮掉照片線索的沙盒、照片和看得出的事的圖（寫法見 classroom-handout skill）
(function (root) {
  // 一張出門前在家門口拍的照片，五個地方可以處理；每一件「看得出的事」只要還有一個線索露著，就看得出來
  const CLUES = ['plate', 'location', 'school', 'ticket', 'timing'];
  const FACTS = [
    { name: '住在哪裡', from: ['plate', 'location'] },
    { name: '念哪間學校', from: ['school'] },
    { name: '家裡這幾天沒人', from: ['timing'] },
    { name: '條碼裡的資料', from: ['ticket'] },
  ];
  const showing = (s, clue) => !s.hidden.includes(clue);
  const known = (s) => FACTS.filter(f => f.from.some(clue => showing(s, clue))).map(f => f.name);
  const ERRORS = { done: '這一項已經處理過了，換一個試試看' };

  // 這一步處理了什麼；門牌和照片附的位置說的是同一件事，要兩個都處理才有用
  const did = (s, clue) => ({
    plate: showing(s, 'location') ? '門牌遮住了，可是照片附的位置還指著同一個地方' : '門牌遮住了，「住在哪裡」看不出來了',
    location: showing(s, 'plate') ? '位置拿掉了，可是門牌還在畫面上' : '位置拿掉了，「住在哪裡」看不出來了',
    school: '書包上的學校名稱遮住了',
    ticket: '機票整張遮住，條碼掃不到了',
    timing: '改成回家以後再貼，沒有人知道你家哪幾天空著',
  }[clue]);
  const rest = (s) => { const left = known(s).length; return left ? `還有 ${left} 件事看得出來` : '四件事都看不出來了，好心情還在'; };

  const page = {
    layout: 'math',
    analogy: '陌生人打電話來，說得出你的名字，還知道你上週買了一雙球鞋、花了多少錢。這件事你沒有跟誰說過，也沒有貼到網路上。他怎麼知道的？',
    guess: {
      prompt: '他說自己是購物網站的客服，要幫你取消一筆重複扣款。名字、訂單、金額全部說對了。這代表什麼？',
      options: ['他查得到訂單，應該真的是客服', '你的手機被監聽了', '他手上有你的訂單資料，但他是誰還不知道', '一定是你在社群上貼了太多東西'],
      goal: '知道資料會從哪些地方流出去；貼照片、填表單之前，看得出哪一項不用給。',
      answer: 2,
      why: [
        '真的客服查得到訂單，拿到外流資料的人也查得到，光憑這一點分不出來。',
        '訂單本來就存在店家那邊，不用監聽手機也拿得到。',
        '資料說對了，只證明他有資料。他是不是客服，要你自己從官方管道查了才知道。',
        '你沒有貼過訂單。店家和平台也存著你的資料，它們被入侵，資料一樣會流出去。',
      ],
    },
    summary: '他可能拿到了一份從店家或平台流出去的訂單，那不是你說出去的，也不是你的錯。說得出你的資料，只證明他有你的資料，不證明他是誰：先掛斷，自己打開購物 App 查。你管得到的是下一次。貼照片、填表單之前，問自己一句：少了這一項，事情還辦得成嗎？辦得成，就不用給。',
    frames: ['plate', 'location', 'school', 'ticket', 'timing'],
    concept: [
      { text: '你的資料放在兩種地方。一種是你自己給出去的：貼文、照片、表單、App 的權限。另一種是別人替你保管的：買過東西的店家、註冊過的平台。第二種會被人闖進去偷。數位發展部資通安全署（資安署）2026 年 11 月說，台灣有十幾家企業和網路平台接連受害，累計超過一百萬份個人資料受影響。刑事警察局也說明過，詐騙集團會攻擊防護不足的購物平台，拿到交易紀錄，再假冒商家打電話來。', cite: ['acsleak', 'cib'] },
      { text: '所以請記住這一句：對方說得出你的資料，不代表他是真的客服。資安署的提醒幾乎一樣，能說出姓名、訂單和消費細節，不等於是真客服；只要提到操作 ATM、網路銀行來解除扣款，就是詐騙。接到這種電話，先掛斷，自己打開原本購物的 App 或官方網站查，不確定就打 165 反詐騙專線。', cite: ['acsleak'], see: 'security/scams' },
      { text: '店家會不會被入侵，我們管不到；給出去多少，管得到。沒有給的，就不會從那裡流出去。填表單的時候，看一看每個欄位是拿來做什麼的。加拿大政府的網路安全宣導舉過例子：不會寄東西給你的網站，為什麼要你的地址？測驗你像哪個影集角色，為什麼要你的全名？資安署也要求店家少收一點，超商取貨就不用強制填完整的戶籍地址。', cite: ['canada', 'acsleak'] },
      { text: '照片會多說話，常常是背景在說。加拿大的宣導提到，站在路牌旁邊拍一張，可能就把住址告訴了陌生人；學校名稱也可能剛好是某個帳號安全問題的答案；出門玩等回家再貼，才不會讓人知道家裡沒人。機票和演唱會門票上的條碼也算：資安署說，機票的條碼裡藏著姓名和訂位代碼，拿到的人可以登入航空公司的網站改你的行程。', cite: ['canada', 'acsticket'] },
      { text: '還有一種是看不見的。手機的相機如果可以用定位，會把拍照的座標一起存進照片檔。Apple 的說明寫得很直接：分享帶有位置的照片，收到的人就能知道是在哪裡拍的。把位置拿掉也還要看畫面，Google 提醒，別人可能從照片裡的地標猜出地點。', cite: ['applephoto', 'gphoto'] },
      { text: 'App 的權限也是一種表單，按下「允許」就是填了。地圖要知道你在哪裡才能帶路，遊戲多半不用。Android 和 iPhone 都可以替每個 App 分開設定，例如只在使用的時候才准它看位置。以前按過允許的，隨時可以改。', cite: ['androidloc', 'appleloc'] },
    ],
    // 遮掉照片線索的沙盒：一顆鈕處理一個地方，看還有哪些事看得出來；只講自己的照片怎麼處理
    sandbox: {
      hint: '這張照片準備公開貼出去。先只遮門牌，看看「住在哪裡」有沒有變成藍色。',
      errors: ERRORS,
      ops: [
        { op: 'plate', label: '遮住門牌' }, { op: 'location', label: '拿掉照片附的位置' },
        { op: 'school', label: '遮住學校名稱' }, { op: 'ticket', label: '整張機票遮住' },
        { op: 'timing', label: '回家以後再貼' },
      ],
      init() { return { hidden: [], last: null, error: null }; },
      apply(s, op) {
        if (!showing(s, op)) return { ...s, last: op, error: 'done' };
        return { hidden: [...s.hidden, op], last: op, error: null };
      },
      label(op, s) { return s.error ? ERRORS[s.error] : `${did(s, op)}\n${rest(s)}`; },
    },
    handson: [
      {
        task: '看看哪些 App 能用你的位置，挑一個想不出它為什麼需要的，把權限改小或關掉。',
        note: '關掉之後，那個 App 需要位置的功能會不能用。發現真的需要，再回同一個地方打開就好。',
        systems: {
          ios: { do: '設定 → 隱私權與安全性 → 定位服務', see: '跟你要過位置的 App，一個一個列出來。' },
          android: { do: '設定 → 位置 → 應用程式位置存取權', see: 'App 分成「一律允許」「僅在使用時允許」「每次都要詢問」「不允許」幾組。先看「一律允許」裡有誰。', stuck: '各家手機的選單名稱不太一樣，可以在「設定」裡搜尋「位置」。' },
          windows: { do: '開始 → 設定 → 隱私權與安全性 → 位置', see: '哪些應用程式可以用精確位置，還有它上次使用的時間。', stuck: '公司發的電腦，有些設定可能不能改。' },
          mac: { do: '蘋果選單 → 系統設定 → 隱私權與安全性 → 定位服務', see: '可以使用位置的 App，每個旁邊有一個開關。', stuck: '「定位服務」在比較下面，可能要往下捲。' },
        },
      },
      {
        task: '挑一張在外面拍的照片，練習分享的時候不附位置。按到最後一步之前停下來就好，不用真的傳出去。',
        note: '這一題用手機做，照片多半是在手機上分享的。',
        systems: {
          ios: { do: '打開「照片」App → 選照片 → 分享 → 選項 → 關掉「位置」', see: '「選項」的上方會出現「未包含位置」。', stuck: '以後拍的照片都不想記位置：設定 → 隱私權與安全性 → 定位服務 → 相機 → 永不。' },
          android: { do: '打開 Google 相簿 → 收藏 → 相簿 → 選一本共享相簿 → 分享 → 選項 → 關掉「分享相片位置資訊」', see: '這個開關管的是這一本共享相簿。', stuck: '它管不到用別的方式傳出去的照片，那些還會帶著相機原本存的位置。想讓新照片都不記位置，可以到相機 App 的設定裡關掉。' },
        },
      },
    ],
    traps: [
      { wrong: '我很少貼文，資料就不會外流', right: '買東西、註冊會員時留下的資料，存在店家和平台那裡，它們被入侵就會流出去。少貼文還是有用，只是管不到那一邊，所以接到「知道你買過什麼」的電話，照樣要自己查證。', cite: ['acsleak', 'cib'] },
      { wrong: '條碼遮住一半，就掃不出來了', right: '資安署提醒，QR Code 有容錯的設計，只遮一部分還是可能讀得出來，要整個遮住。用軟體蓋上色塊的話，要存成不能再編輯的圖片，色塊才不會被移開。', cite: ['acsticket'] },
      { wrong: '沒有打卡，就沒人知道照片在哪裡拍的', right: '打卡是你自己寫的地點，照片檔裡還可能有相機存的座標，畫面裡的地標也看得出來。三個地方分開檢查。', cite: ['applephoto', 'gphoto'] },
      { wrong: '表單上的欄位，全部都要填', right: '先看哪些欄位是必填的。不是必填的可以空著；必填卻想不出用途的，可以先問清楚，或換一家。加拿大的宣導也是這樣建議：不知道為什麼需要，就先不要給。', cite: ['canada'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你掛斷了那通電話。隔天收到一封信，上面有你的姓名、地址和正確的訂單，請你加客服的 LINE 取消扣款。這次怎麼做比較好？',
        options: ['加 LINE，但是不說密碼', '自己打開購物 App 查訂單，有問題從 App 裡找客服', '回信請他再說一項資料，證明他是客服', '打信裡附的電話，跟客服確認'],
        answer: 1,
        why: [
          '加了之後，對話就由他帶著走，接下來要你做的事會愈來愈多。',
          '不管信是真的還是假的，走自己找到的路都不會錯。訂單有沒有重複扣款，在 App 裡看得到。',
          '他多說對一項，只表示他手上的資料多一項，還是不知道他是誰。',
          '信裡的電話是寫信的人給的，接起來的也會是他安排的人。',
        ],
      },
      {
        prompt: '網路買東西，選了超商取貨、取貨付款。表單有四個欄位：姓名、手機、取貨門市、戶籍地址。哪一欄最值得先問一句「要這個做什麼」？',
        options: ['姓名', '手機', '取貨門市', '戶籍地址'],
        answer: 3,
        why: [
          '取貨的時候要核對名字，少了它拿不到貨。',
          '貨到了要通知你，少了它不知道什麼時候去拿。',
          '不知道是哪一間門市，貨就送不到。',
          '東西送到超商，不會寄到家裡，少了它照樣拿得到貨。資安署舉的例子就是戶籍地址。',
        ],
      },
      {
        prompt: '朋友在家過生日，你拍了一張合照想公開貼出來。照片附的位置已經拿掉，可是窗外看得到路牌，桌上還有一張學生證。接下來呢？',
        options: ['收起學生證，避開窗戶，重拍一張', '位置拿掉就夠了，可以貼', '套一個濾鏡，讓顏色淡一點', '路牌和學生證都遮一半'],
        answer: 0,
        why: [
          '拿掉的是看不見的座標，看得見的還在畫面上。重拍最乾淨，順便問一下照片裡的朋友願不願意公開。',
          '路牌說得出在哪一條路，學生證上有名字和學校，都跟附的位置沒有關係。',
          '顏色變淡，字還是讀得出來。',
          '露出來的那一半可能就夠用了，要遮就整個遮住。',
        ],
      },
    ],
    sources: [
      { id: 'acsleak', title: '數位發展部資通安全署新聞稿〈因應國際AI網攻威脅 資安署籲企業「補漏洞、快通知、個資最小化」，全民慎防個資詐騙〉，2026 年 11 月 11 日', url: 'https://moda.gov.tw/ACS/press/news/press/21422' },
      { id: 'cib', title: '內政部警政署刑事警察局〈常見詐騙手法話術解析與因應之道　第三章 ATM 解除分期付款詐騙〉（2026 年 12 月 25 日查）', url: 'https://www.cib.npa.gov.tw/ch/app/data/view?module=wg116&id=1909&serno=a61af506-a4ac-49eb-9c79-ef75ddc6f237' },
      { id: 'canada', title: '加拿大政府 Get Cyber Safe〈How to avoid sharing too much information online〉，2021 年 11 月 3 日更新（英文）', url: 'https://www.getcybersafe.gc.ca/en/blogs/how-avoid-sharing-too-much-information-online' },
      { id: 'acsticket', title: '數位發展部資通安全署新聞稿〈曬票藏風險 資安署籲用四步驟加強票劵條碼安全〉，2026 年 6 月 26 日', url: 'https://moda.gov.tw/ACS/press/news/press/19958' },
      { id: 'applephoto', title: 'Apple 人身安全使用手冊〈管理「照片」中的位置後設資料〉，2026 年 9 月', url: 'https://support.apple.com/zh-tw/guide/personal-safety/ips0d7a5df82/web' },
      { id: 'gphoto', title: 'Google 相簿說明〈瞭解、尋找及編輯相片的位置資訊〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/photos/answer/6153599?hl=zh-Hant&co=GENIE.Platform%3DAndroid' },
      { id: 'androidloc', title: 'Android 說明〈管理應用程式的位置存取權〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/android/answer/6179507?hl=zh-Hant' },
      { id: 'appleloc', title: 'Apple 支援〈關於 iOS、iPadOS 和 watchOS 的隱私權和「定位服務」〉，2026 年 5 月 25 日', url: 'https://support.apple.com/zh-tw/102515' },
    ],
    // 上面是照片：門牌、書包、機票，下面兩條是附的位置和貼文；最下面四格是看得出的事。這一步處理的上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 286; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9 }, solid = { ...line, fillStyle: 'solid' };
      const RED = '#f6b8a8', WALL = '#f3ead8', WOOD = '#d9b48f';
      const rect = (x, y, w, h, fill, seed) => svg.append(rc.rectangle(x, y, w, h, { ...solid, fill, seed }));
      const tint = (clue) => (s.last === clue && !s.error ? NEW : showing(s, clue) ? '#ffffff' : FILL);
      const item = (clue, x, y, w, h, seed, text, covered) => { rect(x, y, w, h, tint(clue), seed); svgText(svg, x + w / 2, y + h / 2, showing(s, clue) ? text : covered, 12); };

      rect(8, 6, 304, 118, WALL, 1);
      rect(22, 30, 48, 94, WOOD, 2);
      svg.append(rc.circle(62, 80, 5, { ...solid, fill: INK, seed: 3 }));
      item('plate', 78, 34, 50, 24, 4, '12 號', '遮住');
      svg.append(rc.arc(174, 62, 36, 44, Math.PI, 2 * Math.PI, false, { ...line, seed: 5 }));
      rect(138, 62, 72, 56, WOOD, 6);
      item('school', 143, 78, 62, 24, 7, '○○高中', '遮住');
      const ticket = showing(s, 'ticket');
      rect(230, 34, 70, 66, tint('ticket'), 8);
      svgText(svg, 265, ticket ? 48 : 67, ticket ? '機票' : '整張遮住', 12);
      if (ticket) [0, 5, 8, 14, 19, 22, 28, 34, 37, 43].forEach((dx, i) => svg.append(rc.line(243 + dx, 62, 243 + dx, 92, { ...line, strokeWidth: i % 3 ? 1.4 : 3, roughness: 0.3, seed: 60 + i })));

      item('location', 8, 130, 304, 24, 9, '照片附的位置：家門口', '照片附的位置：沒有');
      item('timing', 8, 158, 304, 24, 10, '貼文：出發！三天後回來', '貼文：上週去玩，回家了');

      svgText(svg, W / 2, 198, '看到的人，還看得出什麼？', 13);
      const left = known(s);
      FACTS.forEach(({ name }, i) => {
        const x = 8 + (i % 2) * 154, y = 210 + Math.floor(i / 2) * 28;
        rect(x, y, 150, 24, left.includes(name) ? RED : FILL, 20 + i); svgText(svg, x + 75, y + 12, name, 13);
      });
      svgText(svg, W / 2, 276, '紅色：看得出　藍色：看不出　黃色：這一步處理的', 12);
      return svg;
    },
    CLUES, known,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'personal_data', page);
})(typeof window !== 'undefined' ? window : globalThis);
