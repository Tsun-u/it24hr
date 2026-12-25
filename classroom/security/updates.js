// classroom/security/updates.js — 資訊安全小教室「為什麼一直要更新」這一頁：講義內容、從發現漏洞到裝好更新的時間線沙盒、門空著幾天的圖（寫法見 classroom-handout skill）
(function (root) {
  // 時間線的六站：還沒人發現、有人發現、修好並公布，之後一站是一週
  const FOUND = 1, FIXED = 2, LAST = 6, WEEK = 7;
  const daysOpen = (s) => (s.t < FIXED ? 0 : ((s.installed ?? s.t) - FIXED) * WEEK);
  const ERRORS = {
    early: '還沒有更新可以裝，廠商還在修',
    unsupported: '這支手機已經停止支援，不會再有更新給它',
    done: '已經裝好了，門是關著的',
    autoOn: '自動更新已經開著了',
    old: '現在就是停止支援的手機',
    end: '這裡只走到公布後四週，按「重來」再試一次',
  };

  const page = {
    layout: 'math',
    analogy: '「稍後提醒我」已經按了第七次。手機明明好好的，拍照、傳訊息都沒問題，它卻每天晚上都來問。到底在更新什麼？',
    guess: {
      prompt: '更新說明裡有一行：「包含重要的安全性修正」。一直不裝，最可能發生什麼事？',
      options: ['手機愈來愈慢，最後不能用', '手機照常能用，只是留著一個已經被公開的洞', '沒有差，只是少了幾個新功能', '過一陣子，廠商會把手機鎖住'],
      goal: '知道安全性更新為什麼愈早裝愈好、哪些更新可以慢慢來，也看得懂「停止支援」在說什麼。',
      answer: 1,
      why: [
        '安全性修正補的是洞，不裝它，手機不會因此變慢，所以很容易以為沒事。',
        '平常完全感覺不到，這正是它容易被一直往後延的原因。',
        '有些更新確實主要是新功能，但這一行寫的是安全性修正，兩種不一樣。',
        '廠商會一直提醒，手機還是你的，照樣能用。',
      ],
    },
    summary: '那個一直來問你的更新，裡面常常補著你看不到的洞。手機好好的，跟門有沒有關好是兩回事，而且修補一公布，別人也知道洞在哪裡。最省事的做法是打開自動更新，讓它半夜自己裝。下次看到更新通知，先找「安全性」這幾個字：有，就今晚裝；買手機、買二手的時候，也多問一句：它還會收到幾年的更新？',
    frames: ['next', 'next', 'next', 'next', 'install', 'old'],
    concept: [
      { text: '手機和電腦裡的程式是人寫的，用了一陣子，會有人發現當初沒注意到的洞，也就是漏洞（vulnerability）。像家裡有一扇後門忘了裝鎖，你每天從前門進出，不會發現它。更新做的事情之一，就是替那扇門補上鎖。澳洲網路安全中心（ACSC，替澳洲民眾和企業提供資安建議的政府單位）說，廠商推出更新是為了修補弱點，有時也順便加上新功能、改善效能。', cite: ['acsc'] },
      { text: '所以更新裡混著兩種東西。安全性更新是補洞，裝完看起來跟原本一樣；功能更新是給你新東西，像新的介面、新的桌布。Windows 把它們分開處理：「在更新可用時立即取得最新更新」那個開關，管的是新功能快一點還是慢一點拿到，關掉它，安全性更新還是照常給。', cite: ['msauto'] },
      { text: '為什麼要快？因為補洞的消息是公開的。Apple 的做法是修補推出之前先不談，推出之後才公布修了哪些問題。Google 的 Chrome 瀏覽器團隊也說明過，修補的內容放上公開的原始碼之後，有心人可能從裡面看出洞在哪裡，拿去對付還沒更新的人。英國國家網路安全中心（NCSC，替英國民眾和企業提供資安建議的政府單位）也提醒，更新一直往後延，裝置就留在犯罪者已經知道的風險裡。', cite: ['asec', 'chrome', 'ncsc'] },
      { text: '資通安全署的指引舉過一個案例：一波勒索攻擊用的漏洞，微軟兩週前就修好了。開著自動更新的那間工廠沒有受影響，同一條供應鏈裡，三家還在用舊版系統的廠商被迫停工。', cite: ['guide'], see: 'security/incidents' },
      { text: '「停止支援」的意思，是廠商不再替它補洞了。機器還能開、還能用，只是之後發現的新洞會一直留著。Windows 10 在 2025 年 10 月 14 日結束支援，微軟寫得很清楚：電腦照常運作，但不再有安全性更新，中病毒和惡意軟體的風險會變高；暫時換不了的人，可以參加延長安全性更新的方案。更早的 Windows 7，資安署建議儘速汰換。', cite: ['eol', 'guide'] },
      { text: '要記得的事只有一件：打開自動更新。iPhone 會趁晚上充電、連著 Wi-Fi 的時候裝，裝之前會先通知你。自動更新是分批送的，不一定當天就輪到你，看到說明裡寫著重要的安全性修正，也可以自己先去按。', cite: ['iphone', 'about'] },
    ],
    // 時間線的沙盒：發現、公布、一週一週過去；看門從公布那天起空了幾天
    sandbox: {
      hint: '目標：讓門空著的天數是 0。先什麼都不裝，一直按「時間往前走」，看門空了幾天；再按「重來」，想辦法讓它變成 0 天。日期是假設的，自動更新也當作一公布就輪到你。',
      errors: ERRORS,
      ops: [
        { op: 'next', label: '時間往前走' }, { op: 'install', label: '安裝更新' },
        { op: 'auto', label: '打開自動更新' }, { op: 'old', label: '換成停止支援的手機' },
      ],
      init() { return { t: 0, installed: null, auto: false, old: false, last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        switch (op) {
          case 'next': {
            if (s.t === LAST) return fail('end');
            const t = s.t + 1;
            return done({ t, installed: s.auto && t === FIXED ? t : s.installed });
          }
          case 'install':
            if (s.old) return fail('unsupported');
            if (s.t < FIXED) return fail('early');
            return s.installed === null ? done({ installed: s.t }) : fail('done');
          case 'auto':
            if (s.old) return fail('unsupported');
            if (s.auto) return fail('autoOn');
            return done({ auto: true, installed: s.t < FIXED ? null : s.installed ?? s.t });
          case 'old': return s.old ? fail('old') : done({ old: true, auto: false, installed: null });
        }
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const shut = s.installed !== null;
        return {
          next: () => {
            if (s.t === FOUND) return '有人發現一個洞，先通報廠商\n修補還沒做好，這時候只能等';
            if (s.t > FIXED) return shut ? `又過了一週，你早就裝好了\n${daysOpen(s) ? '紅色那一段不會再變長' : '圖上沒有紅色那一段'}` : `又過了一週，${s.old ? '還是沒有更新給這支手機' : '更新還沒裝'}\n用起來跟平常一樣，感覺不到差別`;
            if (s.old) return '廠商替還有支援的機型修好了\n這支手機不在裡面，洞卻一樣公開了';
            return shut ? '修好也公布了，手機當晚自己裝好\n你什麼都不用按' : '廠商修好了，也公布修了什麼\n從今天起，別人也查得到洞在哪裡';
          },
          install: () => `裝好了\n${daysOpen(s) ? '早一點裝，紅色那一段就短一點' : '公布當天就裝，沒有留下紅色那一段'}`,
          auto: () => (shut ? '打開了，手機把等著的更新裝好\n下次公布，就不用等你想起來' : '打開了\n等更新公布，手機會趁晚上自己裝'),
          old: () => (s.t < FIXED ? '換成一支停止支援的手機\n之後就算發現新的洞，也不會有更新給它' : '同一個洞，停止支援的手機也有\n沒有更新可以裝，門會一直空著'),
        }[op]();
      },
    },
    handson: [
      {
        task: '看看你的手機或電腦現在是哪一版，自動更新有沒有打開。',
        note: '這次先看就好。要裝的話，先備份、接上電源，挑一段暫時不用它的時間。公司或學校的電腦可能由管理員安排更新，照他們的規定。',
        systems: {
          ios: { do: '設定 → 一般 → 軟體更新 → 自動更新', see: '「自動安裝」有沒有開。回到上一頁「軟體更新」，看得到目前是哪一版。', stuck: 'iOS 26.1 以後，設定 → 隱私權與安全性 → 背景安全性改進，還有一個「自動安裝」，也看看有沒有開。' },
          android: { do: '設定 → 系統 → 軟體更新；要看版本：設定 → 關於手機 → Android 版本', see: '有沒有等著你裝的更新，還有 Android 版本和「Android 安全性更新」的日期。', stuck: '每家手機的選單不太一樣，可以在「設定」裡搜尋「更新」。Google 說，大部分的系統更新和安全性修補會自動安裝。' },
          windows: { do: '開始 → 設定 → Windows Update；要看版本：設定 → 系統 → 關於', see: '有沒有等著安裝或等著重新啟動的更新，還有「Windows 規格」下面寫的版本。', stuck: '看到的是 Windows 10，代表一般的支援已經結束，可以在 Windows Update 看看能不能升級。' },
          mac: { do: '蘋果選單 → 系統設定 → 一般 → 軟體更新 → 按「自動更新」旁邊的 ⓘ', see: '「安裝 macOS 更新項目」和「安裝『安全回應』和系統檔案」有沒有開。' },
        },
      },
    ],
    traps: [
      { wrong: '更新會讓手機變慢，所以不要更新', right: '有感覺不是你想太多。Apple 說，剛更新完，電池和發熱可能暫時不太一樣，因為背景還在整理資料；有些新功能比較吃資源，有些人會覺得效能有輕微變化。另一方面，Google 把「檢查更新」列在手機變慢時可以試的方法裡。擔心大改版的話，可以晚一點再升級，Apple 會在一段時間內繼續替前一個大版本提供安全性更新，那種先裝。', cite: ['about', 'slow'] },
      { wrong: '舊手機放在抽屜沒在用，不用管它', right: '看它是不是還連著網路、還登入著你的帳號。資安署的指引提過，一間公司忘了還有一台 Windows 7 的舊電腦連在網路上，駭客就從那台進來。真的不用了，先備份，再登出帳號、重置，讓它好好退休。', cite: ['guide'] },
      { wrong: '只有電腦和手機需要更新，路由器插著就好', right: '會連上網路的都要看，攝影機、智慧門鈴也算。美國聯邦貿易委員會（FTC，負責保護消費者的政府機關）建議到路由器廠商的網站，看看有沒有新版軟體；路由器是電信業者給的，就問業者會不會自動更新。', cite: ['ncsc', 'ftc'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '今晚只有二十分鐘，桌上有三件事等你：每天用的手機跳出「重要的安全性修正」；平板可以升級到全新的大版本，有新介面；相機 App 有新濾鏡。先做哪一件？',
        options: ['平板的大版本，因為改得最多', '相機 App，因為最快裝好', '都不急，等週末一起裝', '手機的安全性修正'],
        answer: 3,
        why: [
          '改得多不等於比較急。新介面晚幾天拿到，沒有門開著。',
          '新濾鏡什麼時候裝都可以，它沒有在補洞。',
          '新功能可以等週末，安全性修正晚一天，門就多空一天。',
          '它補的是已經公開的洞，又在你每天帶著、登入最多帳號的裝置上。裝完還有時間，再看另外兩個。',
        ],
      },
      {
        prompt: '朋友便宜賣你一支二手手機，外觀跟新的一樣，但廠商已經停止支援。你打算拿來登入網路銀行。哪個想法最接近？',
        options: ['不太適合，之後發現的新洞都不會補', '可以，外觀很新，表示沒什麼問題', '可以，只要自動更新有打開', '不行，停止支援的手機開不了機'],
        answer: 0,
        why: [
          '它今天能用，但洞只會愈積愈多。買之前到廠商網站查一下，還會收到幾年的安全性更新。',
          '外觀看的是保養得好不好，洞在軟體裡，看不出來。',
          '自動更新要有更新可以裝才有用，廠商已經不再送了。',
          '停止支援的裝置多半照樣能開、能用，所以才容易忽略。',
        ],
      },
      {
        prompt: '小美的手機在公布那天就自動裝好；小明按了兩週的「稍後提醒我」才裝。這兩週，小明的手機跟公布之前比起來怎麼樣？',
        options: ['一樣安全，洞本來就在那裡', '比較安全，因為廠商已經修好了', '比較危險，因為知道這個洞的人變多了', '沒辦法比，要看是哪一個廠牌'],
        answer: 2,
        why: [
          '洞是同一個，但知道它在哪裡的人變多了，處境就不一樣。',
          '廠商修好的是更新檔，沒有裝進手機，門還是空著。',
          '修補一公開，別人也有機會看出洞在哪裡。小明的手機沒有變，外面的人變了。',
          '廠牌和型號會影響收不收得到更新，但這一題兩支都收到了，差別只在什麼時候裝。',
        ],
      },
    ],
    extra: [
      { text: '舊機型不一定馬上被放下。2026 年 12 月 21 日，Apple 替比較新的 iPhone 推出 iOS 27.3.1，同一天也替 iPhone XS 和 XR 推出 iOS 18.7.13。升級不到最新的大版本，還是有可能繼續收到安全性更新。反過來說，Google 的說明也列出了已經不再收到更新的 Pixel 手機。想知道自己這支還有幾年，到廠商的網站查型號最準。', cite: ['asec', 'pixel'] },
    ],
    sources: [
      { id: 'acsc', title: '澳洲網路安全中心（ACSC）《Personal cyber security handbook》〈Keep your devices and software up to date〉，2026 年 10 月 7 日（英文）', url: 'https://www.cyber.gov.au/publication/personal-cyber-security-handbook/keep-your-devices-and-software-up-to-date' },
      { id: 'msauto', title: 'Microsoft 支援〈在 Windows 更新可供您的裝置使用後，立即取得〉（2026 年 12 月 25 日查）', url: 'https://support.microsoft.com/zh-tw/windows/cad7b32b-001e-435b-9110-f18309b54168' },
      { id: 'asec', title: 'Apple 支援〈Apple 安全性發布〉（2026 年 12 月 25 日查）', url: 'https://support.apple.com/zh-tw/100100' },
      { id: 'chrome', title: 'Google 安全部落格〈An update on Chrome Security updates – shipping security fixes to you faster〉，2023 年 8 月 8 日（英文）', url: 'https://security.googleblog.com/2023/08/an-update-on-chrome-security-updates.html' },
      { id: 'guide', title: '數位發展部資通安全署《中小企業基本資安防護指引》，2026 年 3 月', url: 'https://www-api.moda.gov.tw/File/Get/acs/zh-tw/1rpP5Mb1iyZwZUF' },
      { id: 'eol', title: 'Microsoft 支援〈Windows 10 支援已於 2025 年 10 月 14 日結束〉（2026 年 12 月 25 日查）', url: 'https://support.microsoft.com/zh-tw/windows/windows-10-support-has-ended-on-october-14-2025-2ca8b313-1946-43d3-b55c-2b95b107f281' },
      { id: 'iphone', title: 'Apple 支援〈更新 iPhone 或 iPad〉，2026 年 9 月 24 日', url: 'https://support.apple.com/zh-tw/118575' },
      { id: 'about', title: 'Apple 支援〈關於 Apple 軟體更新〉，2026 年 7 月 24 日', url: 'https://support.apple.com/zh-tw/125039' },
      { id: 'slow', title: 'Android 說明〈提升 Android 裝置的執行效能〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/android/answer/7667018?hl=zh-Hant' },
      { id: 'ncsc', title: '英國國家網路安全中心（NCSC）〈Protect your devices〉（英文，2026 年 12 月 25 日查）', url: 'https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online/protect-your-devices' },
      { id: 'ftc', title: '美國聯邦貿易委員會（FTC）〈How To Secure Your Home Wi-Fi Network〉（英文，2026 年 12 月 25 日查）', url: 'https://consumer.ftc.gov/articles/how-secure-your-home-wi-fi-network' },
      { id: 'pixel', title: 'Pixel 手機說明〈瞭解 Google Pixel 手機取得軟體更新的時間〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/pixelphone/answer/4457705?hl=zh-Hant' },
    ],
    // 上面是時間線，黃點是今天；中間的長條是你的門：白的是還沒公布，紅的是空著，綠的是關上了；最下面是天數
    draw({ rough, svgEl, svgText, INK, NEW }, s) {
      const W = 320, H = 176; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const RED = '#f6b8a8', GREEN = '#d9ead3', LINE_Y = 22, BAR_Y = 88, BAR_H = 34;
      const at = (t) => 22 + t * 46, stops = ['', '發現', '公布', '7 天', '14 天', '21 天', '28 天'];
      svg.append(rc.line(at(0), LINE_Y, at(LAST), LINE_Y, { ...opt, seed: 2 }));
      stops.forEach((name, t) => {
        svg.append(rc.circle(at(t), LINE_Y, t === s.t ? 20 : 9, { ...opt, fill: t === s.t ? NEW : '#ffffff', seed: 3 + t }));
        if (name) svgText(svg, at(t), LINE_Y + 24, name, 12);
      });
      svgText(svg, W / 2, BAR_Y - 15, s.old ? '停止支援的手機' : s.auto ? '你的手機（自動更新開著）' : '你的手機', 13);
      const bar = (from, to, fill, seed, text) => {
        if (to <= from) return;
        svg.append(rc.rectangle(at(from), BAR_Y, at(to) - at(from), BAR_H, { ...opt, fill, seed }));
        svgText(svg, (at(from) + at(to)) / 2, BAR_Y + BAR_H / 2, text, 12);
      };
      const shutAt = s.installed ?? LAST;
      bar(0, Math.min(s.t, FIXED), '#ffffff', 20, '等修補');
      if (s.t >= FIXED) { bar(FIXED, Math.min(s.t, shutAt), RED, 21, '空著'); bar(shutAt, s.t, GREEN, 22, '關上'); }
      const days = daysOpen(s);
      const status = s.t < FIXED ? '還沒有更新可以裝' : s.installed === null ? (days ? `門空著，第 ${days} 天` : s.old ? '沒有更新給它' : '剛公布，還沒裝') : `門關上了，空了 ${days} 天`;
      svg.append(rc.rectangle(60, 136, 200, 32, { ...opt, fill: s.t < FIXED ? '#ffffff' : s.installed === null ? RED : GREEN, seed: 30 }));
      svgText(svg, W / 2, 152, status, 14);
      return svg;
    },
    daysOpen,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'updates', page);
})(typeof window !== 'undefined' ? window : globalThis);
