// classroom/security/lost_phone.js — 資訊安全小教室「手機掉了」這一頁：講義內容、開好設定再掉手機的沙盒、撿到的人做得到什麼的圖（寫法見 classroom-handout skill）
(function (root) {
  // 掉之前能開的三個設定，和掉了之後能做的兩件事
  const SETTINGS = ['lock', 'hide', 'find'];
  const NAMES = { lock: '螢幕鎖', hide: '隱藏通知內容', find: '尋找裝置' };
  const ERRORS = {
    late: '手機已經不在手上，這個設定來不及改了\n按「重來」，回到還沒掉的時候',
    noFind: '「尋找裝置」沒有先打開，現在鎖不到它\n先改掉重要帳號的密碼，再請電信公司停話',
    done: '這一件已經做好了',
  };
  const isLost = (s) => s.marked || s.stopped;
  // 四件事各自現在的樣子：bad 是對你不利的
  function status(s) {
    const locked = s.lock || s.marked, quiet = s.marked || (s.lock && s.hide);
    return [
      { id: 'inside', ask: '他打得開手機，看照片', bad: !locked, text: locked ? '打不開' : '打得開' },
      { id: 'notice', ask: '他看得到通知的內容', bad: !quiet, text: quiet ? '看不到' : '看得到' },
      { id: 'sim', ask: '他拔走 SIM 卡，收簡訊', bad: !s.stopped, text: s.stopped ? '收不到' : '收得到' },
      { id: 'remote', ask: '你能找位置、遠端鎖定', bad: !s.find, text: s.marked ? '已經鎖上' : s.find ? '可以' : '沒辦法' },
    ];
  }
  // 每一步動到圖上的哪一列
  const TOUCHES = { lock: 'inside', hide: 'notice', find: 'remote', mark: 'remote', stop: 'sim' };

  const page = {
    layout: 'math',
    analogy: '下了計程車才發現，手機留在後座。還好螢幕有鎖，別人打不開。可是你想起來，訊息都會直接跳在鎖定的畫面上，銀行傳來的驗證碼也是。現在該擔心什麼，又該先做什麼？',
    guess: {
      prompt: '你借朋友的手機打了兩通，都沒有人接。接下來先做哪一件事？',
      options: ['馬上從遠端把手機的資料全部清除', '先去買一支新手機', '在社群上公開自己的電話和住址，請大家幫忙找', '用「尋找」功能，把手機標示為遺失'],
      goal: '手機還在手上的時候，先開好三個設定；真的掉了，照順序做，不用邊慌邊想。',
      answer: 3,
      why: [
        '清除之後就不能反悔，有些手機清除之後連位置都查不到。把它留到最後。',
        '新手機可以晚一點再買。舊的那支現在還連著你的帳號和門號。',
        '公開的電話和住址，誰都看得到。想找你的人，不一定是撿到手機的人。',
        '手機會馬上鎖住，還可以在畫面上留一支電話，請撿到的人聯絡你。之後找到了，也能解開繼續用。',
      ],
    },
    summary: '螢幕鎖擋得住手機裡面的東西，擋不住跳在外面的通知，也擋不住被拔走的 SIM 卡。所以先標示為遺失，再請電信公司停話，接著顧好帳號和付款，最後去報案。鎖不鎖得住，要看手機還在手上的時候有沒有先設好。下次拿起手機，看看鎖定的畫面，想想陌生人現在拿著它，會讀到什麼。',
    frames: ['lock', 'hide', 'find', 'mark', 'stop'],
    concept: [
      { text: '手機掉了，別人手上就有三樣東西。第一樣是手機裡面的照片、訊息和 App，靠螢幕鎖守著。第二樣是跳在鎖定畫面上的通知，不用解鎖就讀得到。Google 的說明提醒，別人可能從這些通知得到資訊，再拿去存取你的資料；驗證碼就是最直接的例子。', cite: ['theft'] },
      { text: '第三樣是 SIM 卡，也就是你的門號。把它拔出來，裝進另一支手機，寄到你門號的簡訊就會跑到那邊去。螢幕鎖得再好，也管不到這張卡。用 eSIM 的手機沒有卡片可以拔，但掉了一樣要聯絡電信公司。', cite: ['theft', 'apple_lost'] },
      { text: '所以手機還在手上的時候，先設好三件事。一、螢幕鎖，用六位數以上、不好猜的密碼。二、鎖定畫面不顯示通知的內容，只讓你知道有新訊息。三、打開尋找裝置，iPhone 叫「尋找」，Android 叫「尋找中心」。第三件最容易忘，Apple 寫得很清楚：掉之前沒有打開，之後就沒辦法標示為遺失，也沒辦法從遠端清除。', cite: ['theft', 'apple_preview', 'apple_lost'] },
      { text: '真的掉了，第一步是鎖住它。借一支手機或電腦，iPhone 到 icloud.com/find，Android 到 android.com/find，選「標示為遺失」。iPhone 會用你的密碼鎖上，不再跳出通知，Apple Pay 裡的卡片也會停用；Android 會用你的 PIN 碼、圖案或密碼鎖上。這一步要手機開著、連得到網路才會生效，所以愈早愈好。', cite: ['apple_lost', 'apple_mode', 'google_lost'] },
      { text: '第二步，打給電信公司停話，讓別人不能再用你的門號收簡訊、打電話。警政署受訪時的建議也是先試著打電話或用尋找功能，找不到就先停話，再報案。先鎖再停的順序有個好處：停話之後，手機少了行動網路，遠端的指令可能就送不到了。', cite: ['tfc', 'google_lost'] },
      { text: '第三步，顧好帳號和錢。從別的裝置把遺失的手機登出 Google 帳戶，再換掉存在手機裡的重要密碼；綁了信用卡的付款 App，問發卡銀行能不能先停用，之後幾天留意帳單。第四步，到派出所報案，帶著手機的 IMEI 碼（每支手機獨有的序號，盒子上通常有）。', cite: ['chrome', 'tfc'], see: 'security/hacked' },
      { text: '確定找不回來了，才從遠端清除。清除之後資料就救不回來，Google 也寫明，Android 恢復原廠設定以後，「尋找中心」不會再顯示那支手機。iPhone 在 iOS 15 以後清除了還找得到，但不要把它從「尋找」的名單裡移除，移除了，別人就更容易把它解鎖、轉賣。', cite: ['google_lost', 'apple_stolen'] },
    ],
    // 手機掉了的沙盒：先開設定，再做掉了之後的兩件事；掉了之後設定就改不了，沒開尋找裝置就鎖不到
    sandbox: {
      hint: '圖上是「如果手機現在就掉了」。先只開螢幕鎖，看看還有哪幾格是紅的。',
      errors: ERRORS,
      ops: [
        { op: 'lock', label: '開螢幕鎖' }, { op: 'hide', label: '隱藏通知內容' }, { op: 'find', label: '開尋找裝置' },
        { op: 'mark', label: '掉了：標示為遺失' }, { op: 'stop', label: '掉了：請電信停話' },
      ],
      init() { return { lock: false, hide: false, find: false, marked: false, stopped: false, last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        if (SETTINGS.includes(op)) return isLost(s) ? fail('late') : s[op] ? fail('done') : done({ [op]: true });
        if (op === 'stop') return s.stopped ? fail('done') : done({ stopped: true });
        if (!s.find) return fail('noFind');
        return s.marked ? fail('done') : done({ marked: true });
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const left = status(s).filter(row => row.bad).length;
        const rest = left ? `還有 ${left} 格是紅的` : '四格都顧到了，接著處理帳號、去報案';
        return {
          lock: () => `${NAMES.lock}開好了，裡面的東西打不開\n${s.hide ? rest : '跳在外面的通知還是讀得到'}`,
          hide: () => (s.lock ? `鎖著的時候，只看得出有新訊息\n${rest}` : '還沒有螢幕鎖，滑開就看得到了\n這兩個要一起開才有用'),
          find: () => `掉了之後，可以從別的裝置找它、鎖它\n${rest}`,
          mark: () => (s.stopped ? `停話之後，它要連得到 Wi-Fi 才收得到這個指令\n收到就會鎖上，不再跳出通知` : `手機從遠端鎖上，也不再跳出通知\n${rest}`),
          stop: () => `門號停了，SIM 卡拔走也收不到簡訊\n${rest}`,
        }[op]();
      },
    },
    handson: [
      {
        task: '把鎖定畫面的通知改成：不解鎖，就看不到內容。',
        note: '這一件是手機的設定，用電腦看這一頁的話，請拿起手機來做。改完把螢幕鎖上，請家人傳一則訊息試試看。',
        systems: {
          ios: { do: '設定 → 通知 → 顯示預覽 → 選「解鎖時」', see: '鎖著的時候，通知只寫是哪個 App，解鎖之後才出現內容。', stuck: '只想藏某一個 App 的話：設定 → 通知 → 點那個 App → 顯示預覽。' },
          android: { do: '設定 → 通知 → 螢幕鎖定畫面通知 → 關掉「顯示敏感內容」', see: '鎖著的時候，敏感的通知只看得到有新訊息，看不到寫了什麼。', stuck: '每家手機的選單不太一樣，可以在「設定」裡搜尋「鎖定畫面」。' },
        },
      },
      {
        task: '確認尋找裝置有沒有打開。',
        note: '這一件主要看手機，Windows 電腦不用做；Mac 也有自己的「尋找」，有用的話順手看一下。打開之後，可以用另一台裝置登入 icloud.com/find 或 android.com/find，看看找不找得到它。',
        systems: {
          ios: { do: '設定 → 最上面自己的名字 → 尋找 → 尋找我的 iPhone', see: '「尋找我的 iPhone」是打開的。下面的「『尋找』網絡」和「傳送最後記錄的位置」也可以一起打開。' },
          android: { do: '設定 → 安全性 → 尋找中心', see: '「允許定位裝置」是打開的。', stuck: '每家手機的選單不太一樣，可以在「設定」裡搜尋「尋找中心」。' },
          mac: { do: '蘋果選單 → 系統設定 → 自己的名字 → iCloud → 顯示全部 → 尋找我的 Mac', see: '「尋找我的 Mac」是打開的。' },
        },
      },
    ],
    traps: [
      { wrong: '手機有螢幕鎖，掉了也不用擔心', right: '鎖住的是手機裡面。通知可能直接跳在鎖定畫面上，SIM 卡也可以拔出來裝到別支手機。所以要隱藏通知的內容，掉了之後還要停話。', cite: ['theft'] },
      { wrong: '先從遠端清除，比較安全', right: '先標示為遺失就能鎖住。清除之後資料回不來，Android 也不會再出現在「尋找中心」上，等於放棄找它。', cite: ['google_lost', 'apple_lost'] },
      { wrong: '收到「手機找到了」的訊息，登入看看就知道', right: 'Apple 說，他們絕不會聯絡你，告訴你手機已經找到了。有人要你提供裝置密碼、帳號密碼或驗證碼，都不要給。想看位置，自己打開 icloud.com/find 或 android.com/find。', cite: ['apple_lost'] },
      { wrong: '先不要停話，讓對方多打幾通，警察比較好找', right: '這是流傳很久的錯誤訊息，警方出來澄清過。2014 年修法之後，一般手機遺失的情況，不太會再用通聯紀錄去找。先停話，門號才不會被拿去用。', cite: ['newtalk', 'tfc'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你把手機標示為遺失，也停話了。隔天，新門號收到一封簡訊，說手機已經找到，要你點連結、輸入帳號和密碼看位置。怎麼做？',
        options: ['不點連結，自己打開官方的尋找網站看', '點進去看看，先不輸入密碼', '輸入密碼，看完位置再改掉', '回傳訊息，問對方手機在哪裡'],
        answer: 0,
        why: [
          '位置在官方的尋找網站上就看得到。真的找到了，那裡也會更新。',
          '假的頁面可以做得很像，看了也分不出來，還會讓對方知道這個號碼有人回應。',
          '密碼一送出去，對方馬上就能用。他要的可能就是把手機從你的帳號移除。',
          '回了訊息，對方就知道你很著急，會接著想辦法跟你要密碼。',
        ],
      },
      {
        prompt: '小安的手機有六位數的螢幕鎖，通知內容也藏起來了。撿到的人打不開，把 SIM 卡拔出來，裝進自己的手機。現在他最可能做到什麼？',
        options: ['看到小安手機裡的照片', '什麼都做不到', '收到寄給小安門號的簡訊驗證碼', '打開小安的「尋找」，知道他在哪裡'],
        answer: 2,
        why: [
          '照片在手機裡，不在 SIM 卡上。手機鎖著，就看不到。',
          '螢幕鎖管不到拔出來的卡片，門號還能用。',
          'SIM 卡代表的是門號，裝到哪裡，簡訊就寄到哪裡。所以標示為遺失之後，還要請電信公司停話。',
          '要登入小安的帳號才看得到，光有 SIM 卡還不夠。',
        ],
      },
      {
        prompt: '地圖顯示，你的手機停在一棟你不認識的公寓，已經半小時沒有動。你按過響鈴，沒有人聯絡你。接下來怎麼做比較好？',
        options: ['約幾個朋友一起去按門鈴', '保持鎖定，把位置截圖，去報案時交給警察', '馬上從遠端清除，免得被看光', '把它從「尋找」的名單移除，重新加一次'],
        answer: 1,
        why: [
          '你不知道門後面是誰，地圖的位置也可能有誤差。Apple 建議不要自己去拿，交給警察處理。',
          '手機已經鎖住了，不用搶時間。位置和 IMEI 碼都是報案時用得到的資料。',
          '手機鎖著，裡面看不到。Android 清除之後，地圖上就再也看不到它。',
          '移除之後，手機少了一道鎖，別人更容易把它解鎖、拿去轉賣。',
        ],
      },
    ],
    extra: [
      { text: '萬一對方連你的解鎖密碼都知道，例如有人在旁邊看過你輸入呢？iPhone 有「遭竊裝置防護」：在不熟悉的地方，要看存起來的密碼得用臉或指紋，不能改用密碼；要改 Apple 帳號的密碼，還得等一個小時。它在設定 → Face ID 與密碼裡，可能已經預設打開。部分 Android 手機也有類似的「身分驗證」，在設定 → Google → 所有服務 → 失竊防護。', cite: ['apple_sdp', 'theft'] },
      { text: '還有三件小事可以先準備。把 IMEI 碼抄下來，在手機上撥 *#06# 就會顯示。替 SIM 卡設一組 PIN 碼，換到別支手機時要先輸入才能用；設之前先跟電信公司問清楚預設的那一組，猜錯太多次，卡片會鎖住。最後，把 Google 帳戶的兩步驟驗證備用碼印出來收好，因為要從別的裝置找手機時，平常收驗證碼的正好就是掉了的那一支。', cite: ['tfc', 'apple_sim', 'google_ready'] },
      { text: '手機可以再買，照片不行。平常有備份，真的要從遠端清除時，才下得了手。', see: 'security/backup' },
    ],
    sources: [
      { id: 'apple_lost', title: 'Apple 支援〈如何尋找遺失的 iPhone 或 iPad〉，2026 年 12 月 22 日', url: 'https://support.apple.com/zh-tw/101593' },
      { id: 'apple_stolen', title: 'Apple 支援〈如果 iPhone 或 iPad 遭竊〉，2026 年 7 月 1 日', url: 'https://support.apple.com/zh-tw/120837' },
      { id: 'apple_mode', title: 'Apple《iCloud 使用手冊》〈在 iCloud.com 的「尋找裝置」中使用「遺失模式」〉（2026 年 12 月 25 日查）', url: 'https://support.apple.com/zh-tw/guide/icloud/mmfc0f0165/icloud' },
      { id: 'apple_preview', title: 'Apple《iPhone 使用手冊》〈更改 iPhone 上的通知設定〉（2026 年 12 月 25 日查）', url: 'https://support.apple.com/zh-tw/guide/iphone/iph7c3d96bab/ios' },
      { id: 'apple_sdp', title: 'Apple 支援〈關於 iPhone 的「遭竊裝置防護」〉，2026 年 12 月 1 日', url: 'https://support.apple.com/zh-tw/120340' },
      { id: 'apple_sim', title: 'Apple 支援〈在 iPhone 或 iPad 上使用 SIM PIN〉，2026 年 11 月 30 日', url: 'https://support.apple.com/zh-tw/118228' },
      { id: 'google_lost', title: 'Google 帳戶說明〈尋找、鎖定遺失的 Android 裝置或清除裝置資料〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/accounts/answer/6160491?hl=zh-Hant' },
      { id: 'google_ready', title: 'Android 說明〈做好準備，輕鬆找回 Android 裝置〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/android/answer/3265955?hl=zh-Hant' },
      { id: 'theft', title: 'Android 說明〈防止個人資料遭竊〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/android/answer/15146908?hl=zh-Hant' },
      { id: 'chrome', title: 'Google Chrome 說明〈鎖定遺失的手機或電腦，或是清除其中的資料〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/chrome/answer/7177579?hl=zh-Hant' },
      { id: 'tfc', title: '台灣事實查核中心查核報告，採訪內政部警政署和電信業者，2022 年 4 月 12 日', url: 'https://tfc-taiwan.org.tw/fact-check-reports/migration-7191/' },
      { id: 'newtalk', title: 'Newtalk 新聞〈破除網路謠言！手機不見一定要先報案〉，2017 年 6 月 28 日', url: 'https://newtalk.tw/news/view/2017-06-28/90350' },
    ],
    // 一列一件事：前三列是撿到的人做得到什麼，最後一列是你做得到什麼。紅的對你不利，綠的顧到了，黃的是這一步改變的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, ROW = 38, TOP = 32; const rows = status(s); const H = TOP + rows.length * ROW + 2;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      svgText(svg, W / 2, 14, isLost(s) ? '手機掉了' : '如果手機現在就掉了', 13);
      rows.forEach(({ id, ask, bad, text }, i) => {
        const y = TOP + i * ROW, now = !s.error && TOUCHES[s.last?.op] === id;
        svg.append(rc.rectangle(8, y, 196, 30, { ...opt, fill: FILL, seed: 3 + i })); svgText(svg, 106, y + 15, ask, 13);
        svg.append(rc.rectangle(216, y, 96, 30, { ...opt, fill: bad ? '#f6b8a8' : now ? NEW : '#d9ead3', seed: 13 + i })); svgText(svg, 264, y + 15, text, 13);
      });
      return svg;
    },
    status,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'lost_phone', page);
})(typeof window !== 'undefined' ? window : globalThis);
