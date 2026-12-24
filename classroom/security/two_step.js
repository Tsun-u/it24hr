// classroom/security/two_step.js — 資訊安全小教室「兩步驟驗證」這一頁：講義內容、兩道門的沙盒、門開著還是關著的圖（寫法見 classroom-handout skill）
(function (root) {
  // 第一道門是密碼，第二道是第二步：off 沒有、code 驗證碼、passkey 密碼金鑰（不用密碼，兩道一起守）
  const isOpen = (s) => s.second !== 'passkey' && s.known && (s.second === 'off' || s.given);
  const ERRORS = {
    known: '對方已經知道密碼了，看看第二道門擋不擋得住',
    on: '第二道門已經有了',
    noCode: '現在沒有驗證碼可以給：第二道門還沒打開，或已經改用密碼金鑰',
  };

  const page = {
    layout: 'math',
    analogy: '朋友傳訊息來：「我手機收不到簡訊，可以幫我收一下驗證碼嗎？」過了幾秒，你的手機真的收到六個數字。幫忙唸一下而已，給了會怎樣？',
    guess: {
      prompt: '那六個數字，最可能是拿來做什麼的？',
      options: ['登入或接管你的帳號', '讓朋友的手機恢復收簡訊', '確認你的手機號碼還在用', '沒有用，過幾分鐘就失效了'],
      goal: '說得出驗證碼在守哪一道門，替自己最重要的帳號打開它。',
      answer: 0,
      why: [
        '驗證碼會寄到你的手機，是因為有人正在用你的號碼登入或設定帳號，只差這六個數字。',
        '收不到簡訊要找電信公司。別人的手機收到什麼，幫不了他的手機。',
        '確認號碼有很多方法，不需要你把數字唸給別人聽。',
        '它確實很快失效，所以對方才會催你快一點。那幾分鐘就夠了。',
      ],
    },
    summary: '那六個數字是你帳號的第二道門，給了，就是親手替人開門。傳訊息來的朋友，帳號說不定也剛被盜。下次有人跟你要驗證碼，不管他是誰、多急，都先不給，換一個方式找到本人問一聲。',
    frames: ['pw', 'on', 'code', 'change', 'passkey'],
    concept: [
      { text: '只有密碼，等於家裡只有一道門，鑰匙被拿走就進得去。兩步驟驗證（two-step verification，也叫雙重認證、2FA）多加一道：除了「你知道的」密碼，還要「你手上有的」東西，通常是你的手機。密碼外流了，少了手機還是進不去。', cite: ['google', 'apple'] },
      { text: '驗證碼就是第二道門的鑰匙，而且是一次性的。它會寄到你手上，代表有人正站在門口，可能是你自己，也可能是別人。LINE 的說明寫得很直接：有人向你要認證碼，或要你幫忙輸入，都是詐騙。', cite: ['line'] },
      { text: '第二步有好幾種。資安署的指引列了簡訊驗證碼、驗證 App 產生的代碼、指紋或臉部辨識。Google 建議用手機跳出來的提示，按「是」或「否」就好；不是你在登入，就按「否」。', cite: ['guide', 'google'] },
      { text: '驗證碼也會從你想不到的地方漏出去。2026 年 4 月，台灣有大量 LINE 帳號被盜。數位發展部當時表示，經初步調查，關鍵在語音信箱：有些用戶沒有改過預設密碼，別人可以聽到留言，而驗證碼也能用語音送達。數位發展部說，台灣大哥大當天已經修補。沒在用語音信箱的話，可以請電信業者關掉。', cite: ['ltn', 'cna'] },
      { text: '先替哪幾個帳號打開？資安署建議從網路銀行、電子郵件、社群和即時通開始。', cite: ['acs2026'], see: 'security/reuse' },
    ],
    // 兩道門的沙盒：密碼外流、打開第二步、把驗證碼給人、換掉密碼、改用密碼金鑰，看門開了沒有
    sandbox: {
      hint: '先讓密碼外流，看只有一道門會怎樣；再打開第二步，試試看哪一顆鈕會把門打開。',
      errors: ERRORS,
      ops: [
        { op: 'pw', label: '密碼外流' }, { op: 'on', label: '打開兩步驟驗證' },
        { op: 'code', label: '把驗證碼給別人' }, { op: 'change', label: '換掉密碼' },
        { op: 'passkey', label: '改用密碼金鑰' },
      ],
      init() { return { known: false, second: 'off', given: false, last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        switch (op) {
          case 'pw': return s.known ? fail('known') : done({ known: true });
          case 'on': return s.second === 'off' ? done({ second: 'code', given: false }) : fail('on');
          case 'code': return s.second === 'code' ? done({ given: true }) : fail('noCode');
          case 'change': return done({ known: false, given: false });
          case 'passkey': return done({ second: 'passkey', given: false });
        }
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        if (s.second === 'passkey') return '登入改成用你的裝置解鎖\n沒有密碼和驗證碼可以唸給別人聽';
        return {
          pw: () => (isOpen(s) ? '只有一道門，密碼就是全部\n對方進來了' : '第一道門開了\n第二道門還關著，對方進不來'),
          on: () => (s.known ? '多了第二道門\n對方有密碼，但沒有你的手機' : '多了第二道門\n登入時要密碼，也要你的手機'),
          code: () => (isOpen(s) ? '兩道門都開了\n是你親手把第二把鑰匙交出去的' : '這個帳號還缺密碼，門暫時沒開\n有些服務只靠驗證碼就能重設密碼，一樣不要給'),
          change: () => '舊密碼失效了，第一道門重新關上\n已經登入的裝置，要另外登出',
        }[op]();
      },
    },
    handson: [
      {
        task: '替你的 Google 或 Apple 帳號看看，兩步驟驗證打開了沒有。',
        note: '公司或學校給的帳號可能由管理員設定，自己改不了。打開之後，順便把備用碼印出來或抄下來，放在安全的地方，手機不見的時候會用到。',
        systems: {
          ios: { do: '設定 → 最上面自己的名字 → 登入與安全性 → 雙重認證', see: '「開啟」，還有可以接收驗證碼的電話號碼。', stuck: 'Apple 說大多數帳號已經預設打開了，所以看到已開啟是正常的。' },
          android: { do: '打開 Google 帳戶 → 安全性與登入 → 登入 Google 的方式 → 兩步驟驗證', see: '有沒有開啟，還有目前用哪幾種方式當第二步。' },
          windows: { do: '用瀏覽器打開 myaccount.google.com → 安全性與登入 → 登入 Google 的方式 → 兩步驟驗證', see: '有沒有開啟，往下可以找到「備用碼」。' },
          mac: { do: '蘋果選單 → 系統設定 → 最上面自己的名字 → 登入與安全性 → 雙重認證', see: '「開啟」，還有可以接收驗證碼的電話號碼。' },
        },
      },
    ],
    traps: [
      { wrong: '開了兩步驟驗證，就不會被盜', right: '它擋得住只有密碼的人，擋不住你自己把驗證碼交出去。NIST（美國國家標準與技術研究院，替美國政府訂技術標準的機關）的文件也說，要人手動輸入的驗證碼擋不了釣魚，因為假網站可以把你輸入的數字轉手拿去用。', cite: ['nist'] },
      { wrong: '簡訊驗證碼不夠安全，乾脆不要開', right: '有得選的話，手機提示、驗證 App、密碼金鑰都比簡訊好。只有簡訊可以選，也還是比只有密碼多一道門，資安署的指引同樣把簡訊列為可用的方式。', cite: ['guide'] },
      { wrong: '跳出「是你在登入嗎？」，按「是」讓它消失就好', right: '你沒有在登入，就按「否」。會跳出這個畫面，多半是有人已經過了密碼那一關，按完接著去換密碼。', cite: ['google'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '這次換成電話：「您好，這裡是客服，您的帳號有異常，我們要幫您鎖住。請唸一下剛才寄給您的六位數，確認是本人。」你手機上真的有一封。怎麼做？',
        options: ['唸給他聽，他是來幫忙的', '只唸前三碼，測試他是不是真的', '不唸，掛掉，自己打開官方 App 或網站看', '請他先說出你的名字，說對了再唸'],
        answer: 2,
        why: [
          '真的要鎖帳號，不需要你手上的碼。對方要的就是那六個數字。',
          '給一半，對方就會想辦法再要另一半。這串數字一碼都不用給人。',
          '不從對方給的路走，自己找到官方管道，帳號有沒有事一看就知道。',
          '名字、電話、買過什麼，都可能從別的地方外流，說得對不代表是真的客服。',
        ],
      },
      {
        prompt: '半夜手機跳出通知：「有人想登入你的帳號，是你嗎？」你正在睡覺。按了「否」之後，接下來最該做什麼？',
        options: ['關掉兩步驟驗證，免得一直跳', '換掉這個帳號的密碼', '什麼都不用做，已經擋住了', '把手機關機'],
        answer: 1,
        why: [
          '剛才擋住對方的就是它，關掉等於把第二道門拆了。',
          '會跳出這個通知，表示對方多半已經過了密碼那一關。舊的那組不能再用了。',
          '這次擋住了，但密碼還在對方手上，他可以再試。',
          '關機擋不了別人登入，明天醒來密碼還是外流的那一組。',
        ],
      },
      {
        prompt: '你要換新手機了，舊手機上有驗證 App。先做哪件事最保險？',
        options: ['直接把舊手機恢復原廠設定', '把所有帳號的兩步驟驗證都關掉', '把驗證碼截圖傳給自己', '先存好備用碼，在新手機上設定好，確認登得進去再清舊手機'],
        answer: 3,
        why: [
          '舊手機是第二道門的鑰匙，先清掉可能把自己鎖在外面。',
          '關掉之後，每個帳號都少了一道門，很容易忘記再打開。',
          '驗證碼很快就會變，截圖下來的那一組沒有用。',
          '先確定新鑰匙打得開門，再丟舊鑰匙。備用碼是鑰匙不見時的那一把。',
        ],
      },
    ],
    extra: [
      { text: '你可能看過「密碼金鑰」這個選項，Apple 叫它「通行密鑰」，英文是 passkey。它不用記密碼，登入時用指紋、臉部或手機的解鎖方式就好。每個網站的金鑰都不一樣，也沒有數字可以唸給別人聽，所以 Google 和 Apple 都說它能防範網路釣魚。背後用到的公開金鑰，在「加密」那一頁講。', cite: ['gpasskey', 'apasskey'], see: 'security/encryption' },
    ],
    sources: [
      { id: 'google', title: 'Google 帳戶說明〈開啟兩步驟驗證功能〉', url: 'https://support.google.com/accounts/answer/185839?hl=zh-Hant' },
      { id: 'apple', title: 'Apple 支援〈「Apple 帳號」的雙重認證〉，2026 年 8 月 13 日', url: 'https://support.apple.com/zh-tw/102660' },
      { id: 'line', title: 'LINE 支援中心〈如何防止 LINE 帳號被盜用？〉，2025 年 11 月 10 日', url: 'https://help.line.me/line/smartphone/?contentId=20000293&lang=zh-Hant' },
      { id: 'guide', title: '數位發展部資通安全署《中小企業基本資安防護指引》，2026 年 3 月', url: 'https://www-api.moda.gov.tw/File/Get/acs/zh-tw/1rpP5Mb1iyZwZUF' },
      { id: 'ltn', title: '自由財經引述數位發展部的聲明，2026 年 4 月 1 日', url: 'https://ec.ltn.com.tw/article/breakingnews/5390345' },
      { id: 'cna', title: '中央社〈LINE 帳號被盜怎麼辦？事前防範與自救方式一次看〉（聯合新聞網刊登），2026 年 4 月 2 日', url: 'https://udn.com/news/story/7240/9419856' },
      { id: 'acs2026', title: '科技新報〈資安署示警帳密攻擊升溫，三大防護原則成關鍵〉，2026 年 1 月 12 日', url: 'https://infosecu.technews.tw/2026/01/12/taiwan-credential-attacks-escalate/' },
      { id: 'nist', title: '美國國家標準與技術研究院（NIST）《數位身分指引：驗證與驗證工具管理》SP 800-63B-4，2025 年 7 月（英文）', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
      { id: 'gpasskey', title: 'Google 帳戶說明〈以密碼金鑰登入，不必再用密碼〉', url: 'https://support.google.com/accounts/answer/13548313?hl=zh-Hant' },
      { id: 'apasskey', title: 'Apple 支援〈關於通行密鑰的安全性〉', url: 'https://support.apple.com/zh-tw/102195' },
    ],
    // 由左到右：對方 → 第一道門（密碼）→ 第二道門（第二步）→ 你的帳號。開著的門是紅的，這一步動到的是黃的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 150; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const OPEN = '#f6b8a8', SHUT = '#d9ead3', passkey = s.second === 'passkey', op = s.error ? null : s.last?.op;
      const door = (x, w, title, open, state, seed, on) => {
        svgText(svg, x + w / 2, 18, title, 13);
        svg.append(rc.rectangle(x, 32, w, 76, { ...opt, fill: open ? OPEN : SHUT, seed }));
        svgText(svg, x + w / 2, 60, open ? '開著' : '關著', 14); svgText(svg, x + w / 2, 84, state, 12);
        if (on) svg.append(rc.rectangle(x + 8, 114, w - 16, 8, { ...opt, fill: NEW, seed: seed + 1 }));
      };
      if (passkey) door(66, 180, '密碼金鑰', false, '用你的裝置解鎖', 5, op === 'passkey');
      else {
        door(66, 84, '第一道：密碼', s.known, s.known ? '外流了' : '只有你知道', 5, op === 'pw' || op === 'change');
        if (s.second === 'off') { svgText(svg, 204, 18, '第二道', 13); svgText(svg, 204, 70, '沒有門', 14); }
        else door(162, 84, '第二道：手機', s.given, s.given ? '碼給人了' : '碼在你手上', 9, op === 'on' || op === 'code');
      }
      svg.append(rc.rectangle(258, 44, 54, 52, { ...opt, fill: isOpen(s) ? OPEN : FILL, seed: 15 })); svgText(svg, 285, 62, '你的', 13); svgText(svg, 285, 80, '帳號', 13);
      svg.append(rc.circle(30, 58, 24, { ...opt, fill: '#ffffff', seed: 17 })); svgText(svg, 30, 84, '對方', 13);
      svgText(svg, W / 2, 138, isOpen(s) ? '對方進得去' : '對方進不去', 14);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'two_step', page);
})(typeof window !== 'undefined' ? window : globalThis);
