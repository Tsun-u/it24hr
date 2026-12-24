// classroom/security/backup.js — 資訊安全小教室「勒索軟體和備份」這一頁：講義內容、擺放備份再遇到意外的沙盒、哪一份還在的圖（寫法見 classroom-handout skill）
(function (root) {
  // 照片的原本在電腦裡，另外可以放三種備份。hit 是每一種意外對那一份的影響：safe 還在、lost 沒了、maybe 要看雲端有沒有舊版本
  const PLACES = [
    { id: 'computer', name: '電腦裡的原本', hit: { broken: 'lost', theft: 'lost', ransom: 'lost' } },
    { id: 'plugged', name: '一直插著的硬碟', hit: { broken: 'safe', theft: 'lost', ransom: 'lost' } },
    { id: 'drawer', name: '拔下來收好的硬碟', hit: { broken: 'safe', theft: 'lost', ransom: 'safe' } },
    { id: 'cloud', name: '雲端', hit: { broken: 'safe', theft: 'safe', ransom: 'maybe' } },
  ];
  const EVENTS = { broken: '電腦的硬碟壞了', theft: '家裡失竊或失火，東西全沒了', ransom: '勒索軟體把碰得到的檔案都鎖住' };
  const LOST = { broken: '壞了', theft: '不見了' };

  const has = (s, id) => id === 'computer' || s.placed.includes(id);
  const namesOf = (s, fate) => PLACES.filter(p => has(s, p.id) && p.hit[s.event] === fate).map(p => p.name).join('、');
  // 一格寫的字：還沒發生意外時只說有沒有放
  function cellText(s, { id, hit }) {
    if (!has(s, id)) return '沒有放';
    if (!s.event) return '有一份';
    if (hit[s.event] === 'safe') return '還在';
    if (hit[s.event] === 'maybe') return '看有沒有舊版本';
    if (s.event === 'ransom') return id === 'computer' ? '被鎖住' : '很可能也被鎖';
    return LOST[s.event];
  }

  const page = {
    layout: 'math',
    analogy: '電腦裡的照片突然全部打不開，畫面跳出一行字：付錢，才還給你。你想起外接硬碟裡有備份，鬆了一口氣。可是那顆硬碟，一直都插在這台電腦上。照片救得回來嗎？',
    guess: {
      prompt: '那顆一直插著的外接硬碟，裡面的備份最可能怎麼樣？',
      options: ['沒事，它是另一顆硬碟', '很可能也打不開了', '拔下來再插回去就會恢復', '付了錢，就一定會恢復'],
      goal: '說得出 3-2-1 備份是哪三件事，也看得出自己的照片還缺哪一份。',
      answer: 1,
      why: [
        '它是另一顆硬碟沒錯，但插著的時候，電腦打得開裡面的檔案，勒索軟體也打得開。',
        '插著的硬碟對電腦來說，就像多一個資料夾。電腦碰得到的，勒索軟體也可能碰得到。',
        '檔案的內容已經被改掉了，重新插一次不會變回來。',
        '付了錢，對方不一定會給鑰匙，給了也不一定解得開。',
      ],
    },
    summary: '一直插著的那一份，很可能跟著電腦一起被鎖住，救不回來。救得了你的是勒索軟體碰不到的那一份：備份完就拔下來的硬碟，或是留有舊版本的雲端。下次按下「備份完成」的時候，多問自己一句：如果這台電腦、這個房間同時出事，我還剩哪一份？',
    frames: ['plugged', 'ransom', 'drawer', 'ransom', 'theft', 'cloud', 'theft'],
    concept: [
      { text: '勒索軟體（ransomware）是一種惡意程式。它把電腦裡的檔案加密，像是換上一把你沒有鑰匙的鎖，再跟你要錢。它不會只停在電腦裡：美國網路安全暨基礎設施安全局（CISA）的指南提到，很多勒索軟體會去找碰得到的備份，把它刪掉或一起加密。所以這份指南要大家留一份離線的備份，也就是平常沒有接在電腦或網路上的。', cite: ['cisa'], see: 'security/malware' },
      { text: '備份要放幾份、放哪裡，有一個好記的口訣叫 3-2-1：3 份資料、放在 2 種不同的儲存媒體、其中 1 份放在別的地方。每個數字各擋一種意外：多一份，擋硬碟壞掉；換一種媒體，擋同一種東西一起出問題；放在別的地方，擋失竊和火災。資通安全署（資安署）2026 年的指引再補上一條：至少 1 份要離線，擋的就是勒索軟體。', cite: ['options', 'guide'] },
      { text: '「3 份」怎麼算，各家寫的不太一樣。CISA 網站上一份 2012 年的文件把原本那份也算進去：1 份原本，加 2 份備份。資安署的指引寫的是「3 份備份資料」，照字面是原本之外再備 3 份；同一年 7 月資安署開記者會，iThome 的報導寫的又是「保有三份資料」。在家裡可以先做到 1 份原本加 2 份備份，再看離線和放在別處這兩件事有沒有顧到。', cite: ['options', 'guide', 'ithome'] },
      { text: '實際上可以這樣放：電腦裡是原本，一份放外接硬碟，一份放雲端。「拒絕勒索軟體」計畫（No More Ransom，荷蘭警方、歐洲刑警組織和資安公司一起成立的）也建議一份雲端、一份實體，用完就斷開。外接硬碟的習慣是三個動作：插上、備份、拔掉。偶爾再打開幾個檔案看看，確定真的讀得到。', cite: ['nmr_about', 'nmr_advice', 'ithome'] },
      { text: '雲端要多看一眼，它是備份還是同步。同步會讓兩邊保持一樣，所以檔案被改壞或刪掉，雲端那一份也會跟著變。', see: 'intro/memory_storage' },
      { text: '這時候能不能救，要看服務有沒有留舊版本、留多久。OneDrive 的舊版本保留 30 天；有訂閱 Microsoft 365，還可以把整個 OneDrive 還原到過去 30 天內的某一天。Google 雲端硬碟的舊版本超過 30 天，或後面已經有 100 個更新的版本，就可能被永久刪除。iCloud 照片刪掉的照片，30 天內可以從「最近刪除」找回來。', cite: ['onedrive_version', 'onedrive_restore', 'gdrive', 'icloud_photos'] },
      { text: '真的遇到了，先斷網：拔掉網路線，關掉 Wi-Fi 和藍牙，別讓它再擴散，也先別把備份硬碟插上去。接著用手機把畫面拍下來，留著當證據。資安署的建議是不要付贖金，找資安專家或廠商幫忙，向警方報案，並通報台灣電腦網路危機處理暨協調中心（TWCERT/CC，受理資安事件通報的單位）。', cite: ['press'] },
      { text: '還原放在最後。電腦要先清乾淨、重新安裝系統，確認備份沒有問題，再把檔案接回來。手上沒有備份的話，可以到「拒絕勒索軟體」的網站查查看，有些勒索軟體已經有免費的解鎖工具，但不是每一種都有。', cite: ['twcert', 'nmr'] },
    ],
    // 擺放備份的沙盒：三顆鈕放上或收掉備份，三顆鈕讓意外發生；動到備份就回到還沒出事的時候
    sandbox: {
      hint: '先放「插著的硬碟」，再按「勒索軟體」。接著試試看，最少要放哪幾份，三種意外都還有得救。',
      ops: [
        { op: 'plugged', label: '插著的硬碟' }, { op: 'drawer', label: '拔下來的硬碟' }, { op: 'cloud', label: '雲端' },
        { op: 'broken', label: '硬碟壞掉' }, { op: 'theft', label: '失竊或火災' }, { op: 'ransom', label: '勒索軟體' },
      ],
      init() { return { placed: [], event: null, last: null, error: null }; },
      apply(s, op) {
        if (EVENTS[op]) return { ...s, event: op, last: { op } };
        const placed = s.placed.includes(op) ? s.placed.filter(id => id !== op) : [...s.placed, op];
        return { ...s, placed, event: null, last: { op } };
      },
      label(op, s) {
        if (!s.event) return `${has(s, op) ? '放了一份' : '收掉一份'}：${PLACES.find(p => p.id === op).name}\n連原本那份，現在有 ${s.placed.length + 1} 份`;
        const safe = namesOf(s, 'safe');
        const rescue = safe ? `救得回來：${safe}` : namesOf(s, 'maybe') ? '只能看雲端有沒有留舊版本' : '沒有一份靠得住';
        return `${EVENTS[op]}\n${rescue}`;
      },
    },
    handson: [
      {
        task: '看看你的備份有沒有打開，上一次備份是什麼時候。',
        note: '發現沒開，或上次是一年前，都很常見。今天先把它打開就好。開了 iCloud 照片的話，照片走的是同步，不會出現在 iCloud 備份裡。',
        systems: {
          ios: { do: '設定 → 最上面自己的名字 → iCloud → iCloud 備份', see: '「備份此 iPhone」有沒有開，還有「立即備份」下面寫的上次備份日期和時間。', stuck: '說空間不夠的話，先別急著買，可以看看是哪些 App 佔了備份的位子。' },
          android: { do: '設定 → Google → 所有服務 → 備份與還原底下的「備份」', see: '備份有沒有開，還有「備份詳細資料」裡備份了哪些東西。', stuck: '每家手機的選單名稱不太一樣，可以在「設定」裡搜尋「備份」。' },
          windows: { do: '開始 → 設定 → 帳戶 → Windows 備份', see: '哪些資料夾和設定有備份。資料夾是同步到 OneDrive，所以重要的檔案最好另外留一份在外接硬碟。', stuck: '公司或學校的帳戶可能沒有這個功能，問一下管理的人。' },
          mac: { do: '按選單列上的「時光機」圖示', see: '最新一次備份的日期和時間。', stuck: '沒有看到圖示的話：蘋果選單 → 系統設定 → 一般 → 時光機，看看有沒有加入備份磁碟。' },
        },
      },
    ],
    traps: [
      { wrong: '檔案會自動同步到雲端，就等於備份好了', right: '同步是讓每個地方保持一樣，你刪掉，它也跟著刪掉。雲端可以算一份，但要先確認它留不留舊版本、留幾天，過了期限就找不回來。', cite: ['icloud_photos', 'gdrive'], see: 'intro/memory_storage' },
      { wrong: '付了錢，檔案就會回來', right: '沒有人能保證。資安署的指引寫到，付了錢仍然無法保證完整解密；「拒絕勒索軟體」計畫也說，勒索軟體本身可能有問題，拿到正確的鑰匙也解不開。', cite: ['guide', 'nmr_qa'] },
      { wrong: 'iCloud 備份開著，照片一定在裡面', right: '要看有沒有開「iCloud 照片」。開了之後照片改用同步，不會再放進 iCloud 備份，Apple 因此提醒大家自己另外留一份圖庫的備份。', cite: ['icloud_photos'] },
      { wrong: '在同一台電腦裡多複製一個資料夾，就是備份', right: '這樣只擋得住自己不小心改壞或刪掉。硬碟壞掉、電腦被偷、勒索軟體，都會讓兩份一起出事。至少要有一份離開這台電腦。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '這次你學到了：照片備份到外接硬碟，備份完就拔下來，收在電腦旁邊的抽屜。只有這一份備份，遇到哪一件事還是救不回來？',
        options: ['電腦的硬碟壞掉', '電腦中了勒索軟體，外接硬碟沒有插著', '家裡失火，整個房間都燒掉了', '不小心在電腦上刪掉一整個相簿'],
        answer: 2,
        why: [
          '抽屜裡的那一份還在，換一顆硬碟再複製回來就好。',
          '它沒有接在電腦上，勒索軟體碰不到。這就是拔下來的用處。',
          '電腦和抽屜在同一個房間，會一起不見。還缺一份放在別的地方，像雲端，或放在家人那裡的另一顆硬碟。',
          '電腦上刪掉的，抽屜裡還有。只有備份之後才拍的新照片會少掉。',
        ],
      },
      {
        prompt: '你把旅行的照片放在會跟雲端同步的資料夾。三個月前不小心刪掉，今天才發現。最可能的情況是什麼？',
        options: ['雲端那一份也刪掉了，而且可能過了找得回來的期限', '雲端那一份還在，重新下載就好', '雲端會永遠保留每一個舊版本', '只有電腦上的不見，手機上的不受影響'],
        answer: 0,
        why: [
          '同步會跟著刪。很多服務只替你留 30 天左右，三個月後多半已經清掉了。',
          '這是備份才有的好處。同步的那一份，會跟電腦上的保持一樣。',
          '舊版本多半有期限，或有數量上限，要看各家的說明。',
          '手機如果也同步同一個資料夾，一樣會跟著刪掉。',
        ],
      },
      {
        prompt: '電腦正跳出付錢的畫面。你想起抽屜裡有一顆備份硬碟，上週才更新過。接下來怎麼做比較好？',
        options: ['馬上插上去，把照片複製回來', '先付錢，備份留著以防萬一', '把付錢的畫面關掉，照常使用', '先斷網、拍下畫面，等電腦清乾淨再接硬碟'],
        answer: 3,
        why: [
          '勒索軟體可能還在電腦裡，一插上去，最後那一份好的也可能被鎖住。',
          '你手上有備份，不需要靠對方。付錢也不保證拿得回檔案。',
          '關掉的只是畫面，程式可能還在繼續鎖檔案。',
          '先讓它停下來，再留證據。那顆硬碟是最後的希望，等電腦乾淨了才接上去。',
        ],
      },
    ],
    extra: [
      { text: '要不要直接關機？CISA 的指南寫給公司的做法是先斷網；沒辦法斷網，才考慮關機，因為關機會讓記憶體裡的線索消失，之後比較難追查。家裡的電腦通常關掉 Wi-Fi、拔掉網路線就斷得了網。', cite: ['cisa'] },
    ],
    sources: [
      { id: 'cisa', title: '美國網路安全暨基礎設施安全局（CISA）等《#StopRansomware Guide》（英文，2026 年 12 月 25 日查）', url: 'https://www.cisa.gov/stopransomware/ransomware-guide' },
      { id: 'options', title: '卡內基美隆大學替美國政府的 US-CERT 撰寫〈Data Backup Options〉，2012 年，CISA 網站刊登（英文）', url: 'https://www.cisa.gov/sites/default/files/publications/data_backup_options.pdf' },
      { id: 'guide', title: '數位發展部資通安全署《中小企業基本資安防護指引》，2026 年 3 月', url: 'https://www-api.moda.gov.tw/File/Get/acs/zh-tw/1rpP5Mb1iyZwZUF' },
      { id: 'ithome', title: 'iThome〈勒索軟體利用金流匿蹤、AI助攻釣魚入侵，資安署示警臺灣企業不能再心存僥倖〉，2026 年 7 月 30 日', url: 'https://www.ithome.com.tw/news/177748' },
      { id: 'press', title: '旺得富理財網〈AI助長勒索軟體攻擊 資安署籲落實四大防護重點〉，2026 年 7 月 27 日', url: 'https://wantrich.chinatimes.com/news/20260727900341-420101' },
      { id: 'twcert', title: 'TWCERT/CC 台灣電腦網路危機處理暨協調中心〈勒索軟體防護指南〉，2023 年 1 月 19 日更新', url: 'https://www.twcert.org.tw/tw/cp-14-4843-7060c-1.html' },
      { id: 'nmr', title: 'No More Ransom 計畫〈主頁面〉（2026 年 12 月 25 日查）', url: 'https://www.nomoreransom.org/zht_Hant/index.html' },
      { id: 'nmr_about', title: 'No More Ransom 計畫〈關於本計畫〉（2026 年 12 月 25 日查）', url: 'https://www.nomoreransom.org/zht_Hant/about-the-project.html' },
      { id: 'nmr_qa', title: 'No More Ransom 計畫〈勒索軟體：問與答〉（2026 年 12 月 25 日查）', url: 'https://www.nomoreransom.org/zht_Hant/ransomware-qa.html' },
      { id: 'nmr_advice', title: 'No More Ransom 計畫〈給普通使用者的建議〉（2026 年 12 月 25 日查）', url: 'https://www.nomoreransom.org/zht_Hant/prevention-advice-for-users.html' },
      { id: 'onedrive_version', title: 'Microsoft 支援〈還原儲存在 OneDrive 中的舊版本檔案〉（2026 年 12 月 25 日查）', url: 'https://support.microsoft.com/zh-tw/onedrive/restore-a-previous-version-of-a-file-stored-in-onedrive' },
      { id: 'onedrive_restore', title: 'Microsoft 支援〈還原您的 OneDrive〉（2026 年 12 月 25 日查）', url: 'https://support.microsoft.com/zh-tw/onedrive/restore-your-onedrive' },
      { id: 'gdrive', title: 'Google 雲端硬碟說明〈查看活動記錄和檔案版本〉（2026 年 12 月 25 日查）', url: 'https://support.google.com/drive/answer/2409045?hl=zh-Hant' },
      { id: 'icloud_photos', title: 'Apple 支援〈設定及使用「iCloud 照片」〉，2026 年 12 月 23 日', url: 'https://support.apple.com/zh-tw/108782' },
    ],
    // 一列一個放照片的地方：左邊是哪裡，右邊是那一份現在怎樣。綠的還在、紅的沒了、橘的要看舊版本，黃的是這一步放上或收掉的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, ROW = 38, TOP = 32, H = TOP + PLACES.length * ROW + 2; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const FATE = { safe: '#d9ead3', lost: '#f6b8a8', maybe: '#fbd9a5' };
      svgText(svg, 80, 14, '照片放在哪裡', 13); svgText(svg, 238, 14, s.event ? '出事之後' : '現在', 13);
      PLACES.forEach((place, i) => {
        const y = TOP + i * ROW, here = has(s, place.id), changed = !s.event && s.last?.op === place.id;
        svg.append(rc.rectangle(8, y, 144, 30, { ...opt, fill: here ? FILL : '#ffffff', seed: 3 + i })); svgText(svg, 80, y + 15, place.name, 13);
        const fill = changed ? NEW : !here ? '#ffffff' : s.event ? FATE[place.hit[s.event]] : FILL;
        svg.append(rc.rectangle(164, y, 148, 30, { ...opt, fill, seed: 13 + i })); svgText(svg, 238, y + 15, cellText(s, place), 13);
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'backup', page);
})(typeof window !== 'undefined' ? window : globalThis);
