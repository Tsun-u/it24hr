// classroom/security/hacked.js — 資訊安全小教室「帳號被盜了，先做什麼」這一頁：講義內容、處理順序的沙盒、還有哪些洞沒補的圖（寫法見 classroom-handout skill）
(function (root) {
  // 四個要補的洞。對方還知道密碼的時候，把他登出也沒有用，他會再登入一次
  const HOLES = [
    { id: 'password', name: '對方知道你的密碼', fixed: '密碼換掉了' },
    { id: 'inside', name: '對方還登入著', fixed: '對方被登出了' },
    { id: 'friends', name: '朋友還不知道是假的', fixed: '朋友知道了' },
    { id: 'others', name: '別的帳號用同一組密碼', fixed: '同一組的都換了' },
  ];
  const FIX = { password: 'password', logout: 'inside', tell: 'friends', others: 'others' };
  const ERRORS = {
    back: '登出了，可是對方知道密碼，馬上又登入\n先換密碼，再把他登出',
    wipe: '先別刪。以 LINE 來說，刪掉 App 之後，就不能用「再次登入」把帳號救回來',
    done: '這個洞已經補好了',
  };

  const page = {
    layout: 'math',
    analogy: '三個朋友同時問你：「你真的要跟我借錢嗎？」你什麼都沒傳。打開聊天室，才看到「你」剛剛發了一堆訊息，而且還在繼續發。現在第一件事做什麼？',
    guess: {
      prompt: '你還登入著，看得到對方正在用你的名字傳訊息。先做哪一件？',
      options: ['把 App 刪掉重新安裝', '發一則公告，跟大家道歉', '換掉密碼，再把不認識的裝置登出', '等客服回信再處理'],
      goal: '帳號出事的時候，照順序把洞補起來，一個都不漏。',
      answer: 2,
      why: [
        '刪掉的只是你手機上的 App，對方那邊還登入著。有些服務刪了 App，反而更難把帳號拿回來。',
        '通知朋友很重要，但對方還在裡面，你的公告他也能刪掉。先花一分鐘把門關上。',
        '先讓對方手上的密碼失效，再把他趕出去，他就回不來了。',
        '客服需要時間，你還登入著，現在就能自己動手。',
      ],
    },
    summary: '還登得進去的話，先換密碼，再把不認識的裝置登出，接著趕快告訴朋友，最後把用同一組密碼的帳號也換掉。順序對了，對方出去就回不來。發生這種事不丟臉，愈早說出口，受騙的朋友愈少。你也可以現在就打開「登入中的裝置」看一眼，平常就知道它在哪裡，真的出事時手才不會抖。',
    frames: ['logout', 'password', 'logout', 'tell', 'others'],
    concept: [
      { text: '第一步，換密碼。對方是拿著鑰匙進來的，鎖不換，趕他出去他又會回來。Google 和 Apple 的說明都把換密碼列在必做的事裡。', cite: ['google', 'apple'] },
      { text: '第二步，把不認識的裝置登出。換了密碼，對方已經登入的手機或電腦不一定會跟著斷線，每一家的做法不一樣，所以要自己看一次「登入中的裝置」。LINE 建議的處理也是這幾件：換密碼、關掉「允許自其他裝置登入」、把可疑的裝置登出。', cite: ['line', 'google'] },
      { text: '第三步，告訴朋友。用電話或別的 App 說一聲：「我的帳號被盜，剛才借錢的不是我，先不要轉帳。」對方偷帳號，多半就是要騙你認識的人，早一分鐘說，就少一個人受騙。', cite: ['npa'] },
      { text: '第四步，找出其他洞。用同一組密碼的帳號都要換；再檢查備援信箱和電話有沒有被改成別人的，信件有沒有被設定自動轉寄。最後把兩步驟驗證打開。', cite: ['google'], see: 'security/two_step' },
      { text: '如果已經登不進去，就走官方的帳號救援，例如 Google 的帳號救援頁面、Apple 的 iforgot.apple.com。LINE 突然把你登出時，165（內政部警政署的反詐騙專線和網站）提醒千萬不要刪掉 App，先試試畫面上的「再次登入」，有機會把帳號拿回來。隔太久，對方可能已經改掉電話和密碼，就要填客服表單處理。', cite: ['google', 'apple', 'npa'] },
      { text: '有人已經匯錢，或你的信用卡被刷，馬上聯絡銀行，並撥 165。對話紀錄和轉帳紀錄先截圖留著，報案時用得到。', cite: ['npa_dash'] },
    ],
    // 四個洞的沙盒：順序錯了對方會回來；刪掉 App 不是解法
    sandbox: {
      hint: '目標：照對的順序，把四個洞都補好。先試試看直接把對方登出，會發生什麼事？',
      errors: ERRORS,
      ops: [
        { op: 'password', label: '換密碼' }, { op: 'logout', label: '登出其他裝置' },
        { op: 'tell', label: '告訴朋友' }, { op: 'others', label: '換掉同一組密碼' },
        { op: 'wipe', label: '刪掉 App 重裝' },
      ],
      init() { return { fixed: [], last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        if (op === 'wipe') return fail('wipe');
        if (s.fixed.includes(FIX[op])) return fail('done');
        if (op === 'logout' && !s.fixed.includes('password')) return fail('back');
        return { ...s, fixed: [...s.fixed, FIX[op]], last: { op }, error: null };
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const left = HOLES.length - s.fixed.length;
        const next = left ? `還有 ${left} 個洞` : '四個洞都補好了，最後把兩步驟驗證打開';
        return {
          password: () => `對方手上的密碼失效了\n${next}`,
          logout: () => `對方被趕出去，沒有新密碼，回不來了\n${next}`,
          tell: () => `朋友知道要錢的不是你\n${next}`,
          others: () => `別的門也換了鎖\n${next}`,
        }[op]();
      },
    },
    handson: [
      {
        task: '看看你的 Google 或 Apple 帳號，現在登入在哪些裝置上。',
        note: '看到不認得的名字先別慌，可能是舊手機、學校的電腦，或同一台電腦的另一個瀏覽器。點進去看型號和時間，真的不是你的，再把它登出並換密碼。',
        systems: {
          ios: { do: '設定 → 最上面自己的名字 → 往下捲', see: '登入這個 Apple 帳號的所有裝置。點進去可以「從帳號移除」。' },
          android: { do: '打開 Google 帳戶 → 安全性與登入 → 您的裝置 → 管理所有裝置', see: '目前登入，或過去幾週登入過的裝置。' },
          windows: { do: '用瀏覽器打開 google.com/devices', see: '目前登入，或過去幾週登入過的裝置。' },
          mac: { do: '蘋果選單 → 系統設定 → 最上面自己的名字 → 往下捲', see: '登入這個 Apple 帳號的所有裝置。點進去可以「從帳號移除」。' },
        },
      },
      {
        task: '有用 LINE 的話，也看看它登入在哪些裝置上。',
        note: '這一件要用平常登入 LINE 的那支手機做。',
        systems: {
          ios: { do: 'LINE → 主頁 → 設定（齒輪）→ 我的帳號 → 登入中的裝置', see: '用電腦或平板登入的紀錄，右邊有「登出」。' },
          android: { do: 'LINE → 主頁 → 設定（齒輪）→ 我的帳號 → 登入中的裝置', see: '用電腦或平板登入的紀錄，右邊有「登出」。' },
        },
      },
    ],
    traps: [
      { wrong: '被盜了，趕快把 App 刪掉重裝', right: '先留著。刪掉的是你自己這一邊，對方不受影響。165 提醒，LINE 被盜時刪了 App，就不能用「再次登入」救回帳號。', cite: ['npa'] },
      { wrong: '密碼換好就沒事了', right: '還要看三件事：對方是不是還登入著、備援信箱和電話有沒有被改掉、別的帳號是不是用同一組密碼。', cite: ['google'] },
      { wrong: '我還登得進去，所以沒有被盜', right: '兩邊可以同時登入。看到沒傳過的訊息、沒印象的裝置，或收到不是自己要的驗證碼，都值得馬上檢查。', cite: ['apple'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你照順序做了：換密碼、登出其他裝置、告訴朋友。隔天，對方又用你的名字傳訊息。最可能是漏了哪裡？',
        options: ['朋友沒有看到你的通知', '手機該換新的了', '新密碼不夠長', '信箱用的是同一組舊密碼，他從信箱重設了密碼'],
        answer: 3,
        why: [
          '朋友看不看得到，不影響對方進不進得來。',
          '手機沒有壞，換一支新的，帳號還是同一個。',
          '一天之內猜出一組全新的密碼並不容易，從別的門走進來快多了。',
          '信箱沒守住，對方按一下「忘記密碼」就能再拿到新的。四個洞少補一個，順序再對也會漏。',
        ],
      },
      {
        prompt: '你突然被 LINE 登出，畫面寫著「已登出帳號」。你沒有換手機，也沒有按登出。先做什麼？',
        options: ['在那個畫面試「再次登入」', '刪掉 LINE，重新下載', '用新的電話號碼註冊一個帳號', '等一天看看會不會恢復'],
        answer: 0,
        why: [
          'LINE 和 165 都建議先試「再次登入」，有機會馬上把帳號拿回來。',
          '刪掉之後，就少了「再次登入」這條路。',
          '原本的帳號還在對方手上，他會繼續用你的名字騙人。',
          '拖得愈久，對方愈有時間改掉綁定的電話和密碼。',
        ],
      },
      {
        prompt: '朋友的帳號傳訊息來，說急著借五千元。你覺得怪怪的，怎麼確認最好？',
        options: ['在同一個聊天室問他：「你是本人嗎？」', '請他傳一張以前的合照', '打電話給他，問一件只有你們知道的事', '先轉一半，看他怎麼回'],
        answer: 2,
        why: [
          '帳號如果在別人手上，回答你的就是那個人。',
          '合照可能就在聊天紀錄或社群上，拿得到。',
          '換一條對方控制不了的路，再問別人答不出來的事。聲音聽起來像也不能算數。打不通的話，就找其他認識他的朋友問。',
          '錢出去就很難追回來，先確認再說。',
        ],
      },
    ],
    sources: [
      { id: 'google', title: 'Google 帳戶說明〈保護遭到入侵或盜用的 Google 帳戶〉', url: 'https://support.google.com/accounts/answer/6294825?hl=zh-Hant' },
      { id: 'apple', title: 'Apple 支援〈如果你認為自己的「Apple 帳號」已遭盜用〉，2025 年 12 月 16 日', url: 'https://support.apple.com/zh-tw/102560' },
      { id: 'line', title: 'LINE 支援中心〈LINE 帳號遭到盜用或可能遭到盜用〉', url: 'https://help.line.me/line/smartphone?contentId=20000437&lang=zh-Hant' },
      { id: 'npa', title: '內政部警政署 165 全民防騙網〈LINE 被盜用？！千萬勿刪 APP，利用「再次登入」功能救回帳號〉，2025 年 7 月 24 日', url: 'https://165.npa.gov.tw/#/article/1/1695' },
      { id: 'npa_dash', title: '內政部警政署 165 打詐儀錶板，防詐小撇步（2026 年 12 月 25 日查）', url: 'https://165dashboard.tw/' },
    ],
    // 一列一個洞：還沒補是紅的，補好是綠的，這一步剛補的是黃的
    draw({ rough, svgEl, svgText, INK, NEW }, s) {
      const W = 320, ROW = 40, TOP = 6, H = TOP + HOLES.length * ROW; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      HOLES.forEach(({ id, name, fixed }, i) => {
        const y = TOP + i * ROW, ok = s.fixed.includes(id), now = !s.error && FIX[s.last?.op] === id;
        svg.append(rc.rectangle(8, y, 304, 32, { ...opt, fill: now ? NEW : ok ? '#d9ead3' : '#f6b8a8', seed: 3 + i }));
        svgText(svg, 160, y + 16, `${i + 1}　${ok ? fixed : name}`, 14);
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'hacked', page);
})(typeof window !== 'undefined' ? window : globalThis);
