// classroom/security/phishing.js — 資訊安全小教室「釣魚訊息」這一頁：講義內容、在網址裡找出真正網域的沙盒、把網址一段一段排開的圖（寫法見 classroom-handout skill）
(function (root) {
  // 假設的官網和五個網址。host 照點切開，最右邊兩段就是真正的網域；示範都用保留給文件的 .example 和 example.net
  const OFFICIAL = 'parcel.example';
  const URLS = [
    { host: ['parcel', 'example', 'check', 'example'], path: '/track', why: '前面的 parcel.example 是別人自己取的名字' },
    { host: ['track', 'parcel', 'example'], path: '/orders', why: '前面的 track 是官網自己多分出來的' },
    { host: ['example', 'net'], path: '/parcel.example/track', why: '官網的名字放在斜線後面，只是一頁的名稱' },
    { host: ['parcel-help', 'example'], path: '/address', why: '多了 -help，就是另一個名字，誰都可能去登記' },
    { host: ['parcel', 'example'], path: '/a/7f3?from=sms', why: '斜線後面再亂，也還是在官網裡' },
  ];
  const domainOf = (url) => url.host.slice(-2).join('.');
  const isOfficial = (url) => domainOf(url) === OFFICIAL;
  const ERRORS = {
    notCut: '先遮掉斜線後面的，才知道要從哪裡往左數',
    notFound: '還沒找到真正的網域，先別急著比',
  };
  const start = (index) => ({ index, cut: false, found: false, verdict: null, last: null, error: null });

  const page = {
    layout: 'math',
    analogy: '簡訊說包裹的地址不完整，今天沒有補資料就會退回，後面附了一條連結。你剛好真的在等包裹，整則訊息也沒有半個錯字。這條連結，點還是不點？',
    guess: {
      prompt: '換作是你，怎麼確認包裹到底有沒有問題？',
      options: ['點進去看看，網頁做得很像就相信', '把簡訊再讀一次，寫得通順就相信', '點進去，看網址列有沒有鎖頭', '關掉簡訊，自己打開購物 App 查訂單'],
      goal: '下次收到這種訊息，知道下一步怎麼走；真的要看網址的時候，也找得出它是誰的。',
      answer: 3,
      why: [
        '網頁的樣子可以做得跟真的一樣，看得再仔細也不一定分得出來。',
        '假訊息也可以寫得很通順，沒有錯字不能當成證據。',
        '鎖頭說的是連線有加密，沒有說網站是誰開的。',
        '購物 App 是你自己打開的，跟這則簡訊沒有關係。包裹有沒有問題，看訂單怎麼寫就知道。',
      ],
    },
    summary: '不點。包裹是真的在路上，這則簡訊卻不一定是真的。把它關掉，自己打開購物 App 或官網，看那筆訂單怎麼說。下次再有訊息催你點連結，不用逼自己當場看出真假，換一個你自己找的入口進去問，就好了。',
    frames: ['cut', 'tail', 'other', 'next', 'cut', 'tail', 'official'],
    concept: [
      { text: '這種訊息叫作網路釣魚（phishing）：假裝成你信任的對象，等你自己把密碼、卡號交出去。刑事警察局 2026 年 9 月整理過常被冒用的名義，有物流、電商、銀行、電信和停車費，也有政府機關，都是我們平常就會收到通知的地方。', cite: ['gmail', 'cib'] },
      { text: '那它怎麼知道你在等包裹？多半不知道。刑事警察局說明過一起假訂單訊息，對方是「亂槍打鳥」，對不特定的人大量發送。收到的人夠多，總有人剛好在等包裹，那個人就會覺得「它說的是我」。所以會想點，是因為時間剛好對上了，不是你不夠小心。', cite: ['order'] },
      { text: '以前大家會教：找錯字、看文法怪不怪。現在這一招不太夠用了。英國國家網路安全中心（NCSC，英國政府的資安機關）說，詐騙訊息以前比較好認，現在連專家都有被騙過去的。它在 2024 年的評估也提到，生成式 AI 已經能寫出沒有翻譯、拼字和文法錯誤的誘餌。', cite: ['spot', 'ai'] },
      { text: '既然從訊息裡面不一定看得出來，就換個方向：離開訊息，自己走到官方那裡問。刑事警察局的建議是關掉原本的畫面，重新打開官方 App，或自己找到官方網頁，再聯絡客服。訊息裡附的電話和 LINE 帳號也一樣，先不要用，接電話的可能還是同一群人。', cite: ['cib', 'cisa'] },
      { text: '自己搜尋的時候，留意一下結果裡的廣告。165 打詐儀錶板（警政署公布詐騙案例和統計的網站）提醒過，搜尋引擎列出來的網站，可能混著廣告或代辦業者。所以點之前，看一下網址是不是官方的。', cite: ['dashboard'] },
      { text: '網址要看哪裡？看網域（domain），它才說得出網站是誰的。先找到 https:// 後面的第一條斜線，斜線後面都不用看；再從斜線往左數，最右邊那兩段就是網域。parcel.example.check.example 的主人是 check.example，前面的 parcel.example 是 check.example 自己加上去的。就像一家店叫「車站小吃」，不代表它是車站開的。', cite: ['mdn', 'chromium'] },
      { text: '台灣常見的 .com.tw、.gov.tw 要當成一整段，所以往左多看一段，總共三段。覺得難分也沒關係，看網址是多一層檢查，從自己找的入口進去才是主要的方法。', cite: ['suffix'] },
      { text: '如果已經點了，還沒填資料：關掉網頁，什麼都不要填。填了信用卡：馬上打信用卡背面的客服電話告訴銀行，再打 165 反詐騙諮詢專線。填了密碼：自己打開官方網站，把密碼換掉，其他用同一組密碼的帳號也要換。假的網頁本來就做得很像，發現了就處理，越早越好。', cite: ['parcel', 'order', 'shared'], see: 'passwords' },
    ],
    // 找網域的沙盒：先遮掉斜線後面，再從右邊數兩段，最後跟官網比；順序不對就提醒
    sandbox: {
      hint: `目標：說出每個網址是不是官網。假設貨運公司的官網是 ${OFFICIAL}，先按「遮掉斜線後面」，再按「從右邊數兩段」，比一比再回答。一共五個。`,
      errors: ERRORS,
      ops: [
        { op: 'cut', label: '遮掉斜線後面' }, { op: 'tail', label: '從右邊數兩段' },
        { op: 'official', label: '是官網' }, { op: 'other', label: '不是官網' },
        { op: 'next', label: '換一個網址' },
      ],
      init: () => start(0),
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        if (op === 'next') return { ...start((s.index + 1) % URLS.length), last: { op } };
        if (op === 'cut') return done({ cut: true });
        if (op === 'tail') return s.cut ? done({ found: true }) : fail('notCut');
        return s.found ? done({ verdict: op }) : fail('notFound');
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const url = URLS[s.index];
        const right = (s.verdict === 'official') === isOfficial(url);
        return {
          next: () => `第 ${s.index + 1} 個網址\n先猜猜看，它是官網的嗎？`,
          cut: () => '斜線後面是網站裡的哪一頁\n由網站的主人自己取名，不用看',
          tail: () => `真正的網域是 ${domainOf(url)}\n拿它跟官網比比看`,
          official: () => `${right ? '對，這是官網' : `再看一次，它是 ${domainOf(url)} 的`}\n${url.why}`,
          other: () => `${right ? '對，這不是官網' : '再看一次，它真的是官網'}\n${url.why}`,
        }[op]();
      },
    },
    handson: [
      {
        task: '挑一個你常收到通知的服務，自己找到它的官方網站，加進書籤。下次收到訊息，就從書籤進去查。',
        note: '已經裝了官方 App 的服務，直接打開 App 查就可以，不用另外加書籤。加進書籤之前，用這一頁的方法看一次網域。',
        systems: {
          ios: { do: '用 Safari 打開官方網站 → 頁面選單按鈕 → 將書籤加入檔案夾 → 儲存', see: '下次按「顯示書籤」按鈕，就找得到它。', stuck: '標籤頁排在「下方」或「上方」的話，改成按住書籤按鈕 → 加入書籤。' },
          android: { do: '用 Chrome 打開官方網站 → 更多（三個點）→ 加入書籤（星號）', see: '按更多 → 書籤，就找得到它。', stuck: '網址列在畫面下方的話，從網址列往上滑，再按書籤。' },
          windows: { do: '用 Chrome 打開官方網站 → 網址列右邊的書籤圖示（星號）', see: '按更多（三個點）→ 書籤和清單 → 顯示所有書籤，就找得到它。' },
          mac: { do: '用 Safari 打開官方網站 → 工具列的分享按鈕 → 將書籤加入檔案夾 → 加入', see: '按側邊欄的「書籤」，就找得到它。' },
        },
      },
    ],
    traps: [
      { wrong: '網址列有鎖頭，網站就是真的', right: '鎖頭只表示你和這個網站之間的連線有加密，沒有說網站是誰開的。假網站一樣可以加密。Google 2023 年說，幾乎所有釣魚網站都用了加密連線，也都會出現鎖頭，所以決定把 Chrome 的鎖頭換成別的圖示。', cite: ['fbi', 'lock'], see: 'network/tls' },
      { wrong: '寫得通順、沒有錯字，應該是真的', right: '有錯字要小心，沒有錯字也還不能放心。美國聯邦調查局 2024 年提醒過，有人用 AI 幫忙翻譯，減少文法和拼字的錯誤。', cite: ['fbiai'] },
      { wrong: '網址裡看得到官方的名字，就是官方的', right: '要看名字放在哪裡。放在最右邊那兩段（.com.tw 這類是三段）才算數；放在更左邊，或放在斜線後面，都是網站的主人自己寫上去的。', cite: ['mdn', 'chromium'] },
      { wrong: '朋友傳來的連結，可以放心點', right: '朋友的帳號也可能被別人拿去用。刑事警察局的提醒是，就算連結來自熟悉的帳號，也先跟本人確認。打通電話問一聲「這是你傳的嗎」，比在同一個聊天室裡問可靠。', cite: ['cib'], see: 'security/hacked' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你打開購物 App，訂單寫著「配送中」，沒有說地址有問題。這時手機響了，對方自稱是物流客服，說簡訊是他們發的，請你加 LINE 才能改地址。接下來怎麼做？',
        options: ['加 LINE，有真人可以問比較安心', '掛掉，從購物 App 裡的客服問', '請他再傳一次連結，這次看仔細一點', '把地址直接念給他聽，省得加 LINE'],
        answer: 1,
        why: [
          '真人也可以是假的客服。LINE 帳號是對方給的，加了還是在他的管道裡。',
          '簡訊換成電話，入口還是對方給的。從你自己打開的 App 問，才問得到真的客服。',
          '再傳一次，也還是他給的連結。',
          '還不知道他是誰，地址就先留著。真的需要改，可以在 App 裡改。',
        ],
      },
      {
        prompt: '假設官網是 parcel.example。下面四個網址，前面都省略了 https://。哪一個真的在官網上？',
        options: ['help.parcel.example/info', 'parcel.example.help.example/info', 'example.org/parcel.example/info', 'parcel-info.example/help'],
        answer: 0,
        why: [
          '第一條斜線往左數兩段，是 parcel.example。前面的 help 是官網自己分出來的。',
          '往左數兩段是 help.example，前面的 parcel.example 是它自己加上去的。',
          '往左數兩段是 example.org，官網的名字跑到斜線後面去了。',
          '往左數兩段是 parcel-info.example，跟 parcel.example 是兩個不同的名字。',
        ],
      },
      {
        prompt: '朋友點了連結，在網頁上填了信用卡卡號和簡訊驗證碼，填完才覺得怪怪的。他第一步該做什麼？',
        options: ['把簡訊刪掉，當作沒這回事', '等下個月帳單來，看有沒有多出來的錢', '打信用卡背面的電話，告訴銀行', '回到那個網頁，找找看有沒有取消鈕'],
        answer: 2,
        why: [
          '簡訊刪掉了，卡號還是在對方手上。截圖留著，之後報案用得到。',
          '等帳單來，中間好幾個禮拜都沒有人擋。',
          '電話印在自己的卡片上，不會打錯地方。告訴銀行之後，再打 165。',
          '那個網頁是對方做的，按什麼都由對方決定。',
        ],
      },
    ],
    extra: [
      { text: '手上有一個網址，自己看不出來，也可以找人幫忙看。165 打詐儀錶板有查詢網址的功能，能幫忙判斷網站有沒有詐騙風險；打 165 直接問人也可以。查的時候把網址複製過去就好，不用點開它。', cite: ['moi'] },
    ],
    sources: [
      { id: 'cib', title: '內政部警政署刑事警察局新聞資料〈慎防釣魚連結及 LINE 帳號被盜用來詐騙〉，2026 年 9 月', url: 'https://www.ey.gov.tw/File/4EEAAF328240A1C2' },
      { id: 'gmail', title: 'Google〈防範及檢舉網路釣魚電子郵件〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/mail/answer/8253?hl=zh-Hant' },
      { id: 'order', title: '聯合新聞網轉載桃園電子報〈沒買東西突收2萬8帳單別慌！刑事局教你破解詐騙新手法〉，2026 年 5 月 30 日', url: 'https://udn.com/news/story/124490/9535235' },
      { id: 'spot', title: '英國國家網路安全中心（NCSC）〈如何認出詐騙郵件、簡訊和電話〉（英文，2026 年 12 月 25 日查）', url: 'https://www.ncsc.gov.uk/collection/phishing-scams/spot-scams' },
      { id: 'ai', title: '英國國家網路安全中心（NCSC）〈AI 對網路威脅的近期影響〉，2024 年 1 月 24 日（英文）', url: 'https://www.ncsc.gov.uk/report/impact-of-ai-on-cyber-threat' },
      { id: 'cisa', title: '美國網路安全暨基礎設施安全局（CISA）〈認出網路釣魚〉（英文，2026 年 12 月 25 日查）', url: 'https://www.cisa.gov/audiences/individuals-and-families/recognize-and-report-phishing' },
      { id: 'dashboard', title: '內政部警政署 165 打詐儀錶板〈申請電子旅遊許可 請確認代辦網站真偽〉（2026 年 12 月 25 日查）', url: 'https://165dashboard.tw/' },
      { id: 'mdn', title: 'MDN〈什麼是網域名稱〉，2026 年 11 月 5 日更新（英文）', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name' },
      { id: 'chromium', title: 'Chromium（Chrome 瀏覽器的開放原始碼專案）〈顯示網址的準則〉（英文，2026 年 12 月 25 日查）', url: 'https://chromium.googlesource.com/chromium/src/+/main/docs/security/url_display_guidelines/url_display_guidelines.md' },
      { id: 'suffix', title: 'Public Suffix List（各國網域結尾的清單，由 Mozilla 發起、社群維護；英文，2026 年 12 月 25 日查）', url: 'https://publicsuffix.org/list/public_suffix_list.dat' },
      { id: 'parcel', title: '內政部警政署刑事警察局新聞資料〈海外快遞傳連結要求補稅？新型詐騙手法！〉，2025 年 3 月 22 日', url: 'https://www.ey.gov.tw/File/AF9F23D3CB4E31CD' },
      { id: 'shared', title: '英國國家網路安全中心（NCSC）〈如果你已經給出敏感資料〉（英文，2026 年 12 月 25 日查）', url: 'https://www.ncsc.gov.uk/collection/phishing-scams/what-to-do' },
      { id: 'fbi', title: '美國聯邦調查局網路犯罪申訴中心〈釣魚攻擊利用「安全」網站〉，2019 年 6 月 10 日（英文）', url: 'https://www.ic3.gov/PSA/2019/PSA190610' },
      { id: 'lock', title: 'Chromium 部落格〈鎖頭圖示的更新〉，2023 年 5 月 2 日（英文）', url: 'https://blog.chromium.org/2023/05/an-update-on-lock-icon.html' },
      { id: 'fbiai', title: '美國聯邦調查局網路犯罪申訴中心〈有人用生成式 AI 詐財〉，2024 年 12 月 3 日（英文）', url: 'https://www.ic3.gov/PSA/2024/PSA241203' },
      { id: 'moi', title: '內政部〈假冒戶政、檢警一條龍詐騙老梗又現！〉，2026 年 7 月 12 日', url: 'https://www.moi.gov.tw/News_Content.aspx?n=4&s=339591' },
    ],
    // 第一列是 https:// 和照點切開的每一段，第二列是斜線後面；遮掉的變灰、真正的網域上黃色。下面兩格把網域和官網放在一起比
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 218; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const MASKED = '#d9dce1', DIFFERENT = '#f6b8a8', CHAR = 7.4, PAD = 6, GAP = 10, ROW = 30;
      const box = (x, y, w, fill, seed, text) => {
        svg.append(rc.rectangle(x, y, w, ROW, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill, fillStyle: 'solid', seed }));
        svgText(svg, x + w / 2, y + ROW / 2, text, 12);
      };
      const widthOf = (text) => text.length * CHAR + PAD;
      const url = URLS[s.index], masked = s.cut ? MASKED : '#ffffff';
      svgText(svg, W / 2, 14, `第 ${s.index + 1} 個網址`, 13);

      const row = ['https://', ...url.host], total = row.reduce((sum, t) => sum + widthOf(t) + GAP, -GAP);
      let x = (W - total) / 2;
      row.forEach((text, i) => {
        const isDomain = s.found && i >= row.length - 2;
        box(x, 32, widthOf(text), i === 0 ? masked : isDomain ? NEW : '#ffffff', 3 + i, text);
        x += widthOf(text) + GAP;
        if (i > 0 && i < row.length - 1) svgText(svg, x - GAP / 2, 32 + ROW - 6, '.', 16);
      });
      svgText(svg, 60, 72 + ROW / 2, '斜線後面', 13);
      box(116, 72, 190, masked, 20, url.path);

      const COMPARE = [['真正的網域', s.found ? domainOf(url) : '？', !s.found ? '#ffffff' : s.verdict ? (isOfficial(url) ? FILL : DIFFERENT) : NEW], ['官網', OFFICIAL, FILL]];
      COMPARE.forEach(([name, text, fill], i) => {
        const y = 122 + i * 40;
        svgText(svg, 60, y + ROW / 2, name, 13);
        box(116, y, 190, fill, 30 + i, text);
      });
      svgText(svg, W / 2, 208, '灰色：不用看　黃色：網站真正的主人', 12);
      return svg;
    },
    URLS, domainOf, isOfficial,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'phishing', page);
})(typeof window !== 'undefined' ? window : globalThis);
