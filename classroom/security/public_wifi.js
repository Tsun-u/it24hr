// classroom/security/public_wifi.js — 資訊安全小教室「公共 Wi-Fi 能不能用」這一頁：講義內容、換網路和換網站的沙盒、中間的人看得到什麼的圖（寫法見 classroom-handout skill）
(function (root) {
  // 三種網路：圖上中間那一站的名字，還有這張表是從誰的角度看
  const NETWORKS = {
    shop: { box: '店裡的 Wi-Fi', watcher: '中間的人' },
    fake: { box: '假的 Wi-Fi', watcher: '中間的人' },
    mobile: { box: '電信業者', watcher: '店裡的人' },
  };
  // 三種頁面：最後那一站的名字、路上有沒有鎖。popup 是連上 Wi-Fi 之後自己跳出來的登入頁
  const PAGES = {
    https: { box: '網站', road: '上鎖' },
    http: { box: '網站', road: '沒有鎖' },
    popup: { box: '跳出的頁', road: '' },
  };
  const ITEMS = [['site', '連到哪個網站'], ['typed', '打的帳號、密碼'], ['content', '網頁上的內容']];
  const SEEN = '看得到', HIDDEN = '看不到', USUALLY = '通常看得出', NOWHERE = '還沒連出去';
  const VIEWS = {
    https: { site: USUALLY, typed: HIDDEN, content: HIDDEN },
    http: { site: SEEN, typed: SEEN, content: SEEN },
    popup: { site: NOWHERE, typed: SEEN, content: SEEN },
  };
  // 改用行動網路，資料不經過店裡，店裡的人每一項都看不到
  const view = (s) => (s.network === 'mobile' ? { site: HIDDEN, typed: HIDDEN, content: HIDDEN } : VIEWS[s.page]);
  const ERRORS = { noPopup: '現在用的是行動網路，不會跳出店家 Wi-Fi 的登入頁\n先按「店裡的 Wi-Fi」或「名字很像的假 Wi-Fi」' };

  const NOTES = {
    'shop/https': '網站有加密：密碼和內容都鎖著\n中間的人通常還看得出你連到哪個網站',
    'shop/http': '網站沒加密：中間的人有機會全部看到\n瀏覽器會在網址旁邊標「不安全」',
    'shop/popup': '這一頁是店家做的，打在上面的，店家收得到\n要你填信箱或社群帳號的密碼，就別填',
    'fake/https': '名字很像，開的人卻不是店家\n網站有加密，他一樣看不到內容',
    'fake/http': '名字很像，開的人卻不是店家\n網站又沒加密，他有機會全部看到',
    'fake/popup': '這一頁是他做的，打上去就直接交給他\n加密只保護路上，擋不住親手交出去的',
    'mobile/https': '不經過店裡，店裡的人什麼都看不到\n網站有加密，後面的路上也鎖著',
    'mobile/http': '不經過店裡，店裡的人什麼都看不到\n可是網站沒加密，後面的路上還是沒有鎖',
  };

  const page = {
    layout: 'math',
    analogy: '在咖啡店，朋友傳來帳號，要你分攤剛剛的點心錢。手機連的是店裡的 Wi-Fi，隔壁桌有個人一直低頭敲筆電。要先切回行動網路，再轉帳嗎？',
    guess: {
      prompt: '假設真的有人在偷看這個 Wi-Fi。你打開銀行的網站轉帳，網址是 https 開頭的。他最可能看到什麼？',
      options: ['你的帳號、密碼和轉帳金額', '你連到哪一家銀行的網站', '你手機的整個畫面', '什麼都看不到，連你在上網都不知道'],
      goal: '分得出中間的人看得到什麼、看不到什麼，也知道什麼時候該換一條路走。',
      answer: 1,
      why: [
        'https 開頭表示有加密，帳號、密碼和金額都鎖起來才送出去，他拿到也讀不懂。',
        '內容鎖起來了，可是要送去哪個網站，通常還看得出來。就像信封封好了，地址還寫在外面。',
        '他看的是路上經過的資料，手機的畫面沒有送到路上。',
        '加密鎖住的是內容。你有在上網、連去哪個網站，通常還看得出來。',
      ],
    },
    summary: '切回行動網路比較安心：不經過店裡，就不用猜這個 Wi-Fi 是誰開的。手邊只有公共 Wi-Fi 的時候，先跟店員問清楚名字，再看網站有沒有加密；跳出來的頁面要你的社群密碼，就別填。下次在機場、旅館看到免費 Wi-Fi，問自己兩件事：這條路是誰開的？我送出去的東西有沒有上鎖？',
    frames: ['http', 'https', 'fake', 'popup', 'mobile'],
    concept: [
      { text: '按下轉帳，資料不會直接飛到銀行。它先用無線電傳到店裡的路由器，再一站一站送到網站。管理這個 Wi-Fi 的人就在這條路的中間，一起連上來的人，也可能有辦法偷看。', see: 'intro/open_url' },
      { text: '他們看得到多少，主要看網站有沒有加密。網址是 https 開頭的，你打的密碼和網頁的內容都鎖起來再送，中間的人拿到也讀不懂。沒有加密的網站，Chrome 會在網址旁邊標「不安全」，Google 的說明是：其他人或許可以查看、甚至改掉你和網站之間的資訊。鎖是怎麼做的，計算機網路那門課有一頁專門講。', cite: ['chrome'], see: 'network/tls' },
      { text: '鎖住的是內容，信封上的地址通常還看得到。電子前鋒基金會（EFF，替網路使用者爭取權益的非營利組織）2018 年說明過：用了 HTTPS，監看 Wi-Fi 的人還是能列出你連過哪些網站，只是看不到你在上面做了什麼。把網站名稱也藏起來的技術，那時候才剛開始試驗。', cite: ['eff'] },
      { text: '麻煩的是，Wi-Fi 的名字誰都可以取。數位發展部資通安全署（資安署）2026 年提醒，駭客可能架設名字跟官方很像的 Wi-Fi，引人連上去。澳洲聯邦警察 2025 年公布過一個判刑的案子：有人在機場和飛機上開假的免費 Wi-Fi，連上的人會看到一個網頁，要他用信箱或社群帳號登入。填下去，帳號和密碼就存進那個人的機器。加密保護的是路上，收件的人就是他的時候，加密幫不上忙。', cite: ['acs2026', 'afp'] },
      { text: '不小心連錯、密碼被拿走，有開兩步驟驗證的話，還可能擋得下來。資安署《中小企業基本資安防護指引》裡有一個情境案例：一位經理在研討會休息時收信，誤連了名字跟咖啡店很像的 Wi-Fi，帳號和密碼被拿走。當天晚上有人從外地登入，他的手機跳出通知，問要不要允許，他按下拒絕，對方就進不去，之後再請人重設密碼。', cite: ['guide'], see: 'security/two_step' },
      { text: '那公共 Wi-Fi 到底能不能用來轉帳？各國機關說得不一樣。美國聯邦貿易委員會（FTC，管消費者保護的機關）2023 年說，現在多數網站都有加密，用公共 Wi-Fi 通常是安全的；手機的 App 多數也有加密，只是比較難自己看出來。美國網路安全暨基礎設施安全局（CISA）2021 年的文章建議不要用公共 Wi-Fi 購物或轉帳，這一頁現在標成封存的舊內容；澳洲聯邦警察 2025 年也建議不要用它上網路銀行。資安署 2024 年說不要連可疑的 Wi-Fi，2026 年說要謹慎使用。', cite: ['ftc', 'cisa', 'afp', 'acs2024', 'acs2026'] },
      { text: '查天氣、看新聞，確認過名字的公共 Wi-Fi 就夠用了。輪到轉帳、填卡號，切回行動網路只要幾秒，CISA 也說行動網路一般比公共 Wi-Fi 安全。沒有行動網路可以用的時候，就照 CISA 的建議：先跟店家的人確認 Wi-Fi 的名字和登入方式，而且只用 https 開頭的網站。', cite: ['cisa'] },
    ],
    // 換網路、換網站的沙盒：狀態只記現在用哪個網路、開的是哪一種頁面，中間的人看得到什麼由這兩件事決定
    sandbox: {
      hint: '圖上畫的是最糟的情況：中間真的有人在偷看。先換網站，再換網路，看看哪幾格會變。',
      errors: ERRORS,
      ops: [
        { op: 'https', label: '網站有加密' }, { op: 'http', label: '網站沒加密' },
        { op: 'shop', label: '店裡的 Wi-Fi' }, { op: 'fake', label: '名字很像的假 Wi-Fi' },
        { op: 'mobile', label: '改用行動網路' }, { op: 'popup', label: '在跳出的頁打密碼' },
      ],
      init() { return { network: 'shop', page: 'https', last: null, error: null }; },
      apply(s, op) {
        if (op === 'popup' && s.network === 'mobile') return { ...s, last: op, error: 'noPopup' };
        const next = { ...s, last: op, error: null };
        if (PAGES[op]) return { ...next, page: op };
        return { ...next, network: op, page: op === 'mobile' && s.page === 'popup' ? 'https' : s.page };   // 改用行動網路，店家的登入頁就不在了
      },
      label(op, s) { return s.error ? ERRORS[s.error] : NOTES[`${s.network}/${s.page}`]; },
    },
    handson: [
      {
        task: '看看你的手機或電腦記得哪些 Wi-Fi，把不會再去的地方刪掉。',
        note: '家裡、學校、公司正在用的先留著，刪掉之後要重新輸入密碼才連得上。',
        systems: {
          ios: { do: '設定 → Wi-Fi → 畫面角落的「編輯」→ 網路旁邊的更多資訊 → 忘記此網路設定', see: '按「編輯」之後，會列出這支手機記得的 Wi-Fi。忘記之後，它就不會再自動連上那一個。', stuck: '想留著密碼、只是不要自動連，就關掉同一頁的「自動加入」。如果有用 iCloud 鑰匙圈，用同一個 Apple 帳號的其他裝置也會一起忘記。' },
          android: { do: '設定 → 網路和網際網路 → 網際網路 → 按住存過的網路 → 清除', see: '那個網路不再是「已儲存」，下次要重新連線。', stuck: '各家手機的選單名稱不太一樣，可以在「設定」裡搜尋「Wi-Fi」。' },
          windows: { do: '開始 → 設定 → 網路和網際網路 → Wi-Fi → 管理已知網路 → 選一個網路 → 忘記', see: '「已知網路」下面會列出這台電腦記得的 Wi-Fi，忘記的那一個會從清單消失。' },
          mac: { do: '蘋果選單 → 系統設定 → Wi-Fi → 往下捲，按「進階」→ 網路旁邊的更多選項 → 從列表裡移除', see: '按「進階」之後，會列出這台 Mac 記得的 Wi-Fi。移除之後，它就不會再自動連上那一個。', stuck: '想留著密碼、只是不要自動連，就關掉「自動加入」。' },
        },
      },
    ],
    traps: [
      { wrong: '要輸入密碼的 Wi-Fi，就可以放心用', right: '密碼貼在牆上，店裡的客人都有同一組，管理這個 Wi-Fi 的人也還是在中間，假的 Wi-Fi 一樣可以設密碼。看網站有沒有加密，比看 Wi-Fi 有沒有密碼更準。' },
      { wrong: '我沒有按連線，手機就不會連上 Wi-Fi', right: '手機會自動連回以前連過的 Wi-Fi。澳洲那個案子裡，假的 Wi-Fi 用了手機記得的名字，手機就自己連上去了。所以不會再去的地方，可以從清單裡刪掉。', cite: ['android', 'afp'] },
      { wrong: '改用行動網路，開什麼網站都安全', right: '行動網路只是不經過店裡。網站沒有加密的話，後面的路上還是沒有鎖；網站是假的，換哪一種網路都一樣。Google 的建議是，標著「不安全」的網頁，不要在上面輸入個人資料。', cite: ['chrome'] },
      { wrong: '有加密，就沒有人知道我上了哪些網站', right: '通常還看得出你連到哪個網站，看不到的是你在上面看了什麼、打了什麼。', cite: ['eff'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '換了一家店。連上 Wi-Fi，自己跳出一頁：用社群帳號登入，就能免費上網。這一頁的網址也是 https 開頭。你填了帳號和密碼，開這個 Wi-Fi 的人看得到嗎？',
        options: ['看不到，有加密，內容都鎖著', '看不到，密碼打上去會變成黑點', '只看得出你連到哪個網站', '有可能，這一頁也許就是他做的'],
        answer: 3,
        why: [
          '鎖只保護路上。如果這一頁是他做的，他就是收件的人，鎖是為他打開的。',
          '黑點只是不讓旁邊的人看到，送出去的還是真的密碼。',
          '那是連到別人的網站時才這樣。這一頁如果是他做的，打在上面的字會直接送到他手上。',
          '加密保證路上沒有人偷看，沒辦法保證收件的人是誰。免費 Wi-Fi 跟你要信箱或社群帳號的密碼，就換一個網路用。',
        ],
      },
      {
        prompt: '回到家，用自己的 Wi-Fi 買東西。結帳那一頁的網址旁邊標著「不安全」。卡號要填嗎？',
        options: ['先不要填，這個網站沒有加密', '可以填，家裡的 Wi-Fi 沒有別人', '改用行動網路，就可以填', '把家裡 Wi-Fi 的密碼改長，就可以填'],
        answer: 0,
        why: [
          '從你家到網站還有很長一段路，沒有加密，整段路上都沒有鎖。換一家有加密的店買比較好。',
          '家裡這一段沒有別人，出了家門，後面的路上還是沒有鎖。',
          '換的是前面那一段路，網站沒有加密，後面還是一樣。',
          'Wi-Fi 的密碼只管得到家裡這一段，管不到網站有沒有加密。',
        ],
      },
      {
        prompt: '到了旅館，手機列出兩個 Wi-Fi：Hotel_Guest 和 Hotel_Guest_Free，都是滿格，都不用密碼。先怎麼做？',
        options: ['連名字有 Free 的，免費的比較划算', '兩個都連連看，留下比較快的', '問櫃檯，旅館的 Wi-Fi 是哪一個', '看哪一個的訊號比較強'],
        answer: 2,
        why: [
          '名字是開 Wi-Fi 的人自己取的，寫什麼都可以。',
          '連上去才知道，就已經走進那條路了，手機還會把它記起來。',
          '名字和登入方式，問旅館的人最準。問到了再連，手機也只會記得對的那一個。',
          '訊號強只表示離你近，看不出是誰開的。',
        ],
      },
    ],
    extra: [
      { text: '加密本身也會老。2026 年 12 月，美國政府說有人工智慧公司回報，現在使用的部分加密有弱點；目前的評估是沒有立即而廣泛的威脅，細節也沒有公開。EFF 給大家的建議是把軟體更新到最新，新的加密方法一準備好，你就用得到。', cite: ['gov', 'effnews'] },
    ],
    sources: [
      { id: 'chrome', title: 'Google Chrome 說明〈檢查網站連線是否安全〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/chrome/answer/95617?hl=zh-Hant' },
      { id: 'eff', title: '電子前鋒基金會（EFF）〈ESNI: A Privacy-Protecting Upgrade to HTTPS〉，2018 年 9 月（英文）', url: 'https://www.eff.org/deeplinks/2018/09/esni-privacy-protecting-upgrade-https' },
      { id: 'acs2026', title: '數位發展部資通安全署新聞稿〈資安威脅全年無休　資安署籲春節連網「旅遊3要、居家3要」強化數位防禦〉，2026 年 2 月 12 日', url: 'https://moda.gov.tw/ACS/press/news/press/18894' },
      { id: 'afp', title: '澳洲聯邦警察新聞稿〈WA man jailed for stealing intimate material and using ‘evil twin’ WiFi networks〉，2025 年 11 月 28 日（英文）', url: 'https://www.afp.gov.au/news-centre/media-release/wa-man-jailed-stealing-intimate-material-and-using-evil-twin-wifi' },
      { id: 'guide', title: '數位發展部資通安全署《中小企業基本資安防護指引》「側錄破解」案例，2026 年 3 月', url: 'https://www-api.moda.gov.tw/File/Get/acs/zh-tw/1rpP5Mb1iyZwZUF' },
      { id: 'ftc', title: '美國聯邦貿易委員會（FTC）〈Are Public Wi-Fi Networks Safe? What You Need To Know〉，2023 年 2 月（英文）', url: 'https://consumer.ftc.gov/articles/are-public-wi-fi-networks-safe-what-you-need-know' },
      { id: 'cisa', title: '美國網路安全暨基礎設施安全局（CISA）〈Cybersecurity for Electronic Devices〉，2021 年 2 月 1 日，頁面標示為封存內容（英文）', url: 'https://www.cisa.gov/news-events/news/cybersecurity-electronic-devices' },
      { id: 'acs2024', title: '數位發展部新聞稿〈新春滑手機也要顧資安 掌握四不六要安心悠遊網路〉，2024 年 2 月 14 日', url: 'https://moda.gov.tw/press/press-releases/10872' },
      { id: 'android', title: 'Android 說明〈在 Android 裝置上連線到 Wi-Fi 網路〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/android/answer/9075847?hl=zh-Hant' },
      { id: 'gov', title: '美國國家網路主任辦公室、國家安全局、CISA〈Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities〉，2026 年 12 月 2 日（英文）', url: 'https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities' },
      { id: 'effnews', title: '電子前鋒基金會（EFF）〈What This Week’s Cryptography News Means for You〉，2026 年 12 月 3 日（英文）', url: 'https://www.eff.org/deeplinks/2026/12/what-weeks-cryptography-news-means-you' },
    ],
    // 上面是手機到網站的路，中間那一站跟著網路換；下面的表是中間的人看得到哪些。這一步換掉的那一站上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 226; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9 }, solid = { ...line, fillStyle: 'solid' };
      const RED = '#f6b8a8', TOP = 24, TALL = 34, MID = TOP + TALL / 2;
      const box = (x, y, w, h, fill, seed, text, size = 13) => { svg.append(rc.rectangle(x, y, w, h, { ...solid, fill, seed })); svgText(svg, x + w / 2, y + h / 2, text, size); };
      const { road, box: goal } = PAGES[s.page], popup = s.page === 'popup';
      const changedNetwork = Boolean(NETWORKS[s.last]) && !s.error, changedPage = Boolean(PAGES[s.last]) && !s.error;
      // 有加密的路畫粗線，沒加密的畫虛線；跳出的登入頁就在 Wi-Fi 那一站，沒有連到外面的網站
      const roadStyle = s.page === 'http' ? { ...line, strokeLineDash: [4, 4] } : { ...line, strokeWidth: 3 };
      svg.append(rc.line(58, MID, 104, MID, { ...roadStyle, seed: 11 }));
      svg.append(rc.line(208, MID, 252, MID, { ...(popup ? line : roadStyle), seed: 12 }));
      if (road) for (const x of [81, 230]) svgText(svg, x, TOP - 10, road, 12);
      box(8, TOP, 50, TALL, FILL, 1, '手機');
      box(104, TOP, 104, TALL, changedNetwork ? NEW : FILL, 2, NETWORKS[s.network].box);
      box(252, TOP, 60, TALL, changedPage ? NEW : FILL, 3, goal, popup ? 12 : 13);

      svgText(svg, W / 2, 80, `${NETWORKS[s.network].watcher}看得到什麼？`, 13);
      const seen = view(s);
      ITEMS.forEach(([key, name], i) => {
        const y = 94 + i * 34, fill = { [HIDDEN]: FILL, [NOWHERE]: '#ffffff' }[seen[key]] ?? RED;
        box(8, y, 170, 30, '#ffffff', 20 + i, name);
        box(182, y, 130, 30, fill, 30 + i, seen[key]);
      });
      svgText(svg, W / 2, 212, '紅色：看得到　藍色：看不到　黃色：這一步換的', 12);
      return svg;
    },
    view,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'public_wifi', page);
})(typeof window !== 'undefined' ? window : globalThis);
