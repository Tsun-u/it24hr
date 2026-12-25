// classroom/security/stay_updated.js — 資訊安全小教室「人類也要更新」這一頁：講義內容、用四個問題看一則資安消息的沙盒、消息卡片的圖（寫法見 classroom-handout skill）
(function (root) {
  const ASKS = [['who', '誰說的'], ['when', '哪一天的'], ['mine', '跟我有關嗎'], ['todo', '要我做什麼']];
  // 四則消息：四個問題的答案、哪幾個答案讓人該停一下（warn）、合適的決定（ok）、最後怎麼做
  const NEWS = [
    { from: '簡訊', text: '您的手機有漏洞，立即更新', who: '沒看過的號碼', when: '沒有寫', mine: '沒說是哪一款', todo: '點他給的連結', warn: ['who', 'when', 'mine', 'todo'], ok: ['skip', 'check'], end: '不要點。想知道有沒有更新，自己打開手機的設定看' },
    { from: '廠商網站', text: '修正一個安全性問題', who: '手機廠商官網', when: '昨天', mine: '就是我這一款', todo: '到設定裡更新', warn: [], ok: ['now'], end: '今晚就更新，這一則跟你有關，也說得清楚' },
    { from: '群組轉傳', text: '專家：密碼每月都要換', who: '沒寫是哪位專家', when: '2015 年', mine: '有關，我有密碼', todo: '每個月換密碼', warn: ['who', 'when'], ok: ['check'], end: '先查現在的說法。以前對的建議，後來可能改了' },
    { from: '資安新聞', text: '某款伺服器軟體有漏洞', who: '資安媒體', when: '今天', mine: '我沒有用這款', todo: '管理的人要更新', warn: [], ok: ['skip'], end: '看過就好。消息是真的，只是這次不用你動手' },
  ];
  const ERRORS = { early: '四個問題還沒問完，先別急著決定', asked: '這一題問過了，換下一個問題' };
  const CHOICES = [['now', '今晚就處理'], ['check', '先查再說'], ['skip', '不用動手']];
  const news = (s) => NEWS[s.at];
  const fits = (s) => news(s).ok.includes(s.decided);

  const page = {
    layout: 'math',
    notice: { text: '這一頁列的網站和文件，之後可能會搬家或改版。找不到的時候，用名稱搜尋，記得認明官方網站。', updated: '2026-12-25' },
    analogy: '手機每隔一陣子就會跳出更新，裝完還會告訴你修了什麼。那你呢？你腦袋裡那些「密碼要這樣設」「這種訊息不要點」，上一次更新是什麼時候？',
    guess: {
      prompt: '你在很久以前學過一條資安建議：「密碼每三個月一定要換一次。」現在該怎麼看它？',
      options: ['專家說過的，永遠都對', '以前的建議都過時了，全部丟掉', '查一查現在的說法，再決定要不要照做', '等帳號出事了再說'],
      goal: '知道去哪裡查最新的消息，也看得出一則資安消息值不值得理它。',
      answer: 2,
      why: [
        '專家是照當時的情況說的。情況變了，專家也會改口。',
        '有些很久以前的建議到現在還是對的，例如不要跟別人共用密碼。',
        '建議會變，查一次現在怎麼說，花不了幾分鐘。',
        '出事之後再學，要補的洞多很多。',
      ],
    },
    summary: '軟體公司會幫你更新手機，但是人類要靠自己更新。你不用每天追新聞，一個月花十分鐘就夠：看看最近流行什麼手法，看看自己用的東西有沒有要處理的事。這門課寫的是 2026 年 12 月的樣子，有一天也會變舊。到那時候，希望你帶走的是這四個問題：誰說的？哪一天的？跟我有關嗎？要我做什麼？',
    frames: ['who', 'when', 'mine', 'todo', 'skip'],
    concept: [
      { text: '這門課一開始就碰過這件事。資安署 2024 年還在宣導「定期更新密碼」，2026 年報導的三項原則裡就沒有這一條了。不是以前的人亂說，是大家後來發現，被逼著一直換，反而會選更好猜的密碼。', cite: ['acs2024', 'acs2026', 'nistfaq'], see: 'security/passwords' },
      { text: '連標準也會更新。台灣政府機關的系統，要照《資通安全責任等級分級辦法》附表十的「資通系統防護基準」來做。2021 年版寫的是「強制密碼最短及最長之效期限制」，到了 2026 年 1 月的版本，改成「依機關密碼效期規定變更密碼」，多久換一次，由各機關自己訂。', cite: ['old', 'baseline'] },
      { text: '不過標準通常走得比較慢。同一份基準現在還是要求「強制最低密碼複雜度」，而美國國家標準與技術研究院（NIST，替美國政府訂技術標準的機關）2025 年的文件，已經要求系統不要強迫混用不同種類的字元。所以通過檢查、拿到認證，意思是「那一天，照當時的標準有做到」。它是底線，後面還要繼續更新。', cite: ['baseline', 'nist'] },
      { text: '一般人可以看哪裡？想知道最近流行什麼詐騙，看 165 打詐儀錶板；想知道台灣最近有什麼資安提醒，看資通安全署的網站；群組裡傳的消息不知道真假，到台灣事實查核中心搜尋；自己的手機和電腦修了什麼，看廠商的安全性公告，例如 Apple 就有一頁專門列出來。', cite: ['dashboard', 'acs', 'tfc', 'apple'] },
      '看到一則資安消息，先問四個問題：誰說的？哪一天的？跟我用的東西有關嗎？要我做什麼？四個都答得出來，而且真的跟你有關，才需要動手。叫你「立刻點這裡」的警告，本身就可能是假的，所以照樣從自己找的入口進去查。',
      '看太多會焦慮，也會累。真的重要的更新，手機會自己提醒你；真的很大的事，新聞會播。其他的，一個月看一次就夠了。',
    ],
    // 一則一則看消息，四個問題都問過才決定怎麼做
    sandbox: {
      hint: '目標：自己決定這一則要不要理它。先問完四個問題，留意哪幾格是紅的，再選「今晚就處理」「先查再說」或「不用動手」。一共四則。',
      errors: ERRORS,
      ops: [...ASKS.map(([op, label]) => ({ op, label })), ...CHOICES.map(([op, label]) => ({ op, label })), { op: 'next', label: '換一則' }],
      init() { return { at: 0, asked: [], decided: null, last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        if (op === 'next') return done({ at: (s.at + 1) % NEWS.length, asked: [], decided: null });
        if (CHOICES.some(([id]) => id === op)) return s.asked.length === ASKS.length ? done({ decided: op }) : fail('early');
        return s.asked.includes(op) ? fail('asked') : done({ asked: [...s.asked, op] });
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        if (op === 'next') return `第 ${s.at + 1} 則，來自${news(s).from}\n先問問看：誰說的？`;
        if (s.decided === op) return `${fits(s) ? '對，' : '再想想：'}${news(s).end.replace('。', '\n')}`;
        const left = ASKS.length - s.asked.length, [, ask] = ASKS.find(([id]) => id === op);
        return `${ask}：${news(s)[op]}\n${left ? `還有 ${left} 個問題` : '都問完了，換你決定'}`;
      },
    },
    handson: [
      {
        task: '在行事曆加一個每個月重複的提醒，名字就叫「更新自己」。',
        note: '時間到了，花十分鐘看一個網站就好。先從 165 打詐儀錶板開始，它有真實的案例，讀起來最快。',
        systems: {
          ios: { do: '打開「行事曆」App → 最上面的 + → 提醒事項 → 輸入標題 → 日期選下個月 → 再點一下，找到「重複」→ 選每月 → 完成', see: '「更新自己」出現在行事曆上，和其他行程排在一起。' },
          android: { do: '打開 Google 日曆 → 右下角的「建立」→ 輸入名稱、選時間 → 按「不重複」→ 選每月', see: '下個月的同一天也出現這個提醒。' },
          windows: { do: '用瀏覽器打開 Google 日曆 → 左上角的「建立」→ 輸入名稱 → 「不重複」旁邊的箭頭 → 選每月 → 儲存', see: '下個月的同一天也出現這個提醒。', stuck: '用別的行事曆也可以，找「重複」這個選項。' },
          mac: { do: '用瀏覽器打開 Google 日曆 → 左上角的「建立」→ 輸入名稱 → 「不重複」旁邊的箭頭 → 選每月 → 儲存', see: '下個月的同一天也出現這個提醒。', stuck: '用別的行事曆也可以，找「重複」這個選項。' },
        },
      },
    ],
    traps: [
      { wrong: '我照標準做，就一定安全', right: '標準是很多人討論出來的底線，值得照著做，但它要花時間才改得動。照規定做好之後，再看看最近的建議有沒有不一樣。', cite: ['baseline', 'nist'] },
      { wrong: '資安消息看愈多愈安全', right: '看了一堆跟自己無關的，只會更緊張。先看自己用的東西，再看最近的詐騙手法，其他的知道有這件事就好。' },
      { wrong: '新的說法一定比舊的對', right: '新的也要看是誰說的。同一件事，官方文件、學術研究和網路上某個人的貼文，分量不一樣。找得到原文，就讀原文。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你在公司負責系統。公司的資安規定三年前寫好，也通過了認證，裡面寫著「密碼每 90 天強制更換」。你查到現在的建議不太一樣。怎麼做最好？',
        options: ['自己偷偷把設定關掉', '先照現行規定做，把差異和來源整理出來，請負責的人評估更新', '通過認證就不能改，當作沒看到', '跟同事說規定都是錯的，不用理它'],
        answer: 1,
        why: [
          '你可能是對的，但沒有人知道你改了，出事的時候也查不到原因。',
          '規定可以改，只是要讓該知道的人知道。附上來源和日期，討論起來快很多。',
          '認證說的是當時有做到。規定本來就應該定期檢討。',
          '現行規定還在保護大家。先更新它，不是先丟掉它。',
        ],
      },
      {
        prompt: '群組裡有人轉傳：「緊急！某某 App 有病毒，今晚十二點前沒有刪掉，手機會爆炸！」先做什麼？',
        options: ['趕快轉給更多人', '馬上照做，刪掉再說', '回他「你被騙了」', '到事實查核中心或 App 的官方網站搜尋看看'],
        answer: 3,
        why: [
          '還不知道真假就轉出去，如果是假的，你就幫它多傳了一站。',
          '刪掉可能沒有損失，但下一次它可能叫你做更嚴重的事。',
          '他也是好意。先查到答案，再把來源貼給他看。',
          '誰說的、哪一天的都沒寫，又很急。查一下，通常幾分鐘就有答案。',
        ],
      },
      {
        prompt: '新聞說一家公司的「企業用伺服器軟體」有嚴重漏洞，正在被攻擊。你家裡只有手機和筆電。這則消息對你來說是什麼？',
        options: ['是真的，但這次不用我動手', '假的，不然我怎麼沒聽過', '很嚴重，要馬上把筆電關機', '跟我無關，所以以後都不用看資安新聞'],
        answer: 0,
        why: [
          '它說的是公司機房裡的軟體，要更新的是管理它的人。你看懂了，放心就好。',
          '沒聽過不代表是假的，很多軟體只有公司會用。',
          '你的筆電沒有裝那個軟體，關機沒有幫助。',
          '這一則無關，下一則可能就跟你的手機有關。',
        ],
      },
    ],
    extra: [
      { text: '給寫軟體、管系統的人：先看 OWASP Top 10，知道大家最常在哪裡出錯，目前是 2025 年版，上一版是 2021 年；動手寫的時候查 OWASP Cheat Sheet Series，一個主題一頁；要逐項檢查，用 OWASP ASVS，5.0.0 版在 2025 年 5 月 30 日發布。替政府機關做系統，要照前面說的「資通系統防護基準」。想跟上每週的大事，可以看 iThome 的資安週報。', cite: ['top10', 'cheat', 'asvs', 'baseline', 'ithome'], see: 'security/web_safety' },
      '讀標準的時候也可以問三個問題：這是哪一年的版本？這一版改了什麼？有沒有更新的一版？規定和最新的建議對不上的時候，把差異寫下來，連同原文一起交給能決定的人，下一版就有機會變好。',
    ],
    sources: [
      { id: 'acs2024', title: 'ETtoday 財經雲〈新春滑手機資安亮紅燈 掌握四不六要護隱私安全〉，2024 年 2 月 14 日', url: 'https://finance.ettoday.net/news/2682300' },
      { id: 'acs2026', title: '科技新報〈資安署示警帳密攻擊升溫，三大防護原則成關鍵〉，2026 年 1 月 12 日', url: 'https://infosecu.technews.tw/2026/01/12/taiwan-credential-attacks-escalate/' },
      { id: 'nistfaq', title: 'NIST《數位身分指引》常見問答 Q-B05（英文，依 SP 800-63B 前一版撰寫）', url: 'https://pages.nist.gov/800-63-FAQ/#q-b05' },
      { id: 'old', title: '《資通安全責任等級分級辦法》附表十，2021 年 8 月 23 日修正的版本（植根法律網）', url: 'https://www.rootlaw.com.tw/Attach/L-Doc/A040030000002700-1100823-11000-010.pdf' },
      { id: 'baseline', title: '《資通安全責任等級分級辦法》附表十「資通系統防護基準」，2026 年 1 月 7 日修正（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030304' },
      { id: 'nist', title: '美國國家標準與技術研究院（NIST）《數位身分指引：驗證與驗證工具管理》SP 800-63B-4，2025 年 7 月（英文）', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
      { id: 'dashboard', title: '內政部警政署 165 打詐儀錶板', url: 'https://165dashboard.tw/' },
      { id: 'acs', title: '數位發展部資通安全署', url: 'https://moda.gov.tw/ACS/' },
      { id: 'tfc', title: '台灣事實查核中心', url: 'https://tfc-taiwan.org.tw/' },
      { id: 'apple', title: 'Apple 支援〈Apple 安全性發布〉', url: 'https://support.apple.com/zh-tw/100100' },
      { id: 'top10', title: 'OWASP（研究網站安全的國際非營利組織）Top 10:2025（英文）', url: 'https://top10.owasp.org/2025/' },
      { id: 'cheat', title: 'OWASP Cheat Sheet Series（英文）', url: 'https://cheatsheetseries.owasp.org/index.html' },
      { id: 'asvs', title: 'OWASP Application Security Verification Standard（ASVS）（英文）', url: 'https://owasp.org/www-project-application-security-verification-standard/' },
      { id: 'ithome', title: 'iThome 資安', url: 'https://www.ithome.com.tw/security' },
    ],
    // 上面是一則消息，下面四列是四個問題的答案：問過的才寫出來，該停一下的是紅的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, ROW = 36, TOP = 70, H = TOP + ASKS.length * ROW + 6; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' }, n = news(s);
      svg.append(rc.rectangle(8, 6, 304, 54, { ...opt, fill: FILL, seed: 3 + s.at }));
      svgText(svg, 160, 21, n.from, 12); svgText(svg, 160, 42, n.text, 15);
      ASKS.forEach(([id, ask], i) => {
        const y = TOP + i * ROW, on = s.asked.includes(id);
        svg.append(rc.rectangle(8, y, 112, 30, { ...opt, fill: !s.error && s.last?.op === id ? NEW : '#ffffff', seed: 13 + i })); svgText(svg, 64, y + 15, ask, 13);
        svg.append(rc.rectangle(126, y, 186, 30, { ...opt, fill: !on ? '#ffffff' : n.warn.includes(id) ? '#f6b8a8' : '#d9ead3', seed: 23 + i })); svgText(svg, 219, y + 15, on ? n[id] : '？', 13);
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'stay_updated', page);
})(typeof window !== 'undefined' ? window : globalThis);
