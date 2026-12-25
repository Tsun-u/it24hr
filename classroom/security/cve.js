// classroom/security/cve.js — 資訊安全小教室「新聞裡的 CVE 是什麼」這一頁：講義內容、決定先補哪個漏洞的沙盒、三個漏洞的清單圖（寫法見 classroom-handout skill）
(function (root) {
  // 三個虛構的漏洞：分數、我有沒有在用、是不是已經有人拿來攻擊
  const ITEMS = [
    { id: '甲', score: 9.8, mine: false, used: false },
    { id: '乙', score: 8.8, mine: true, used: true },
    { id: '丙', score: 9.1, mine: true, used: false },
  ];
  // 排清單：打開的條件依序比較，沒用到的排最後、已遭利用的往前、分數高的往前；都沒打開就照原本的順序
  function order(s) {
    const by = [s.mine && ((x) => (x.mine ? 0 : 1)), s.used && ((x) => (x.used ? 0 : 1)), s.score && ((x) => -x.score)].filter(Boolean);
    return [...ITEMS].sort((a, b) => { for (const key of by) if (key(a) !== key(b)) return key(a) - key(b); return ITEMS.indexOf(a) - ITEMS.indexOf(b); });
  }
  const todo = (s) => order(s).filter(x => !s.patched.includes(x.id));
  const ERRORS = { on: '這個條件已經加上去了', done: '三個都補好了' };

  const page = {
    layout: 'math',
    analogy: '新聞標題寫著：「知名軟體驚傳重大漏洞 CVE-2026-○○○○○，CVSS 9.8 分，已遭攻擊者利用，專家籲盡速修補。」聽起來很嚴重，卻看不出來在說什麼。CVE 到底是什麼？跟我有關係嗎？',
    guess: {
      prompt: '「CVE-2026-○○○○○」這一串，最像下面哪一種東西？',
      options: ['一種病毒的名字', '攻擊者的代號', '危險程度的分數', '漏洞的身分證字號'],
      goal: '看懂一則漏洞新聞在說什麼，判斷得出跟自己有沒有關係、急不急。',
      answer: 3,
      why: [
        '它說的是軟體上的一個洞，洞本身不是病毒，但病毒可能從那裡進來。',
        '攻擊者另外有自己的代號，跟這個編號沒有關係。',
        '分數是後面那個 CVSS，編號本身看不出有多嚴重。',
        '一個漏洞一個編號，全世界講到它都用同一個，就不會弄錯。',
      ],
    },
    summary: 'CVE 是漏洞的身分證字號，CVSS 是它有多嚴重，「已遭利用」是已經有人拿它做壞事。所以那則新聞說的是：某套軟體有個很嚴重的洞，壞人已經在用了，用這套軟體的人快去更新。下次再看到這種標題，不用被一串英文數字嚇到，先問一句：這套軟體，我有在用嗎？',
    frames: ['score', 'mine', 'used', 'patch', 'patch'],
    concept: [
      { text: 'CVE 的全名是 Common Vulnerabilities and Exposures，是一份公開的漏洞清單，每一個公開的漏洞有一個編號。有了編號，軟體公司、資安人員和記者說的是不是同一個洞，對一下就知道。編號的寫法是「CVE-年份-流水號」，例如 CVE-2017-0145。', cite: ['cve', 'faq'] },
      { text: '這個 CVE-2017-0145 很有名。2017 年癱瘓許多醫院的勒索軟體 WannaCry，微軟說它鑽的就是這個洞，而修補早在兩個月前就推出了。', cite: ['ms', 'cisa2017'], see: 'security/incidents' },
      { text: 'CVSS 是替漏洞的嚴重程度打分數，0 到 10 分，愈高愈嚴重。以現在常用的第 3 版和第 4 版來說，9 分以上是「重大」，7 分以上是「高」，4 分以上是「中」。不過替漏洞評分的美國國家漏洞資料庫（NVD）特別提醒：CVSS 說的是嚴重程度，不是風險。WannaCry 用的那個洞是 8.8 分，連「重大」都不到，卻鬧得全世界都知道。', cite: ['cvss', 'nvd'] },
      { text: '所以還要看有沒有人已經在用它做壞事。美國網路安全暨基礎設施安全局（CISA）有一份「已知遭利用漏洞」清單，簡稱 KEV，建議大家優先處理上面的漏洞。到 2026 年 12 月 23 日，清單上有 1,867 個。新聞裡的「零時差攻擊」（zero-day）則是更早的狀況：洞還沒有人知道，就已經被拿來用了，所以連修補都還來不及做。', cite: ['kev', 'zero'] },
      { text: '為什麼最近新聞愈來愈多，公司的伺服器好像每週都在更新？國家資通安全研究院 2026 年 12 月提到，今年下半年起，攻擊者大量用 AI 工具對政府機關和企業無差別掃描，找還沒修補的地方。以前要先挑對象，現在可以整片掃過去，留給大家修補的時間就變短了。那些一直在更新伺服器的人，是在跟時間賽跑。', cite: ['nics'] },
      { text: '對一般人來說，要做的事沒有變：手機、電腦、瀏覽器和家裡的路由器，有更新就裝。看到漏洞新聞，查一下說的是不是自己在用的東西。不是，看過就好；是，今天就更新。', see: 'security/updates' },
    ],
    // 三個漏洞的清單：加上條件，看順序怎麼變，再照順序補
    sandbox: {
      hint: '假設今天只來得及一次補一個。先按「照分數排」，再把另外兩個條件加上去，看看誰跑到第一個。',
      errors: ERRORS,
      ops: [
        { op: 'score', label: '照分數排' }, { op: 'mine', label: '看我有沒有在用' },
        { op: 'used', label: '看有沒有遭利用' }, { op: 'patch', label: '補清單上的第一個' },
      ],
      init() { return { score: false, mine: false, used: false, patched: [], last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        if (op !== 'patch') return s[op] ? fail('on') : { ...s, [op]: true, last: { op }, error: null };
        const [first] = todo(s);
        return first ? { ...s, patched: [...s.patched, first.id], last: { op, id: first.id }, error: null } : fail('done');
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const [first] = todo(s);
        if (op === 'patch') {
          const it = ITEMS.find(x => x.id === s.last.id), left = ITEMS.filter(x => x.used && !s.patched.includes(x.id));
          if (!it.mine) return `補了${it.id}，可是你沒有在用這套軟體\n白忙一場，真正要補的還在等`;
          if (left.length) return `補了${it.id}，這個洞關上了\n但${left[0].id}已經有人在攻擊，還開著`;
          return `補了${it.id}，這個洞關上了\n${todo(s).some(x => x.mine) ? '接著補下一個' : '你在用的都補好了'}`;
        }
        if (!first) return '三個都補好了\n順序怎麼排都一樣了';
        return {
          score: `分數最高的排前面，第一個是${first.id}\n只看分數，還不知道跟你有沒有關係`,
          mine: `沒在用的排到最後，第一個是${first.id}\n跟你無關的，分數再高也不急`,
          used: `已經有人拿來攻擊的往前，第一個是${first.id}\n壞人已經在用的洞，最不能等`,
        }[op];
      },
    },
    handson: [
      {
        task: '到官方的 CVE 網站，查查看 CVE-2017-0145 這個編號。',
        note: '網站是英文的，看得懂日期和軟體名稱就夠了，也可以用瀏覽器的翻譯。以後新聞提到編號，用同樣的方法查得到原始紀錄。',
        systems: {
          ios: { do: '用瀏覽器打開 www.cve.org → 在搜尋欄位輸入 CVE-2017-0145', see: '這個漏洞的說明，會提到 Windows 和 SMB（一種分享檔案的功能）。' },
          android: { do: '用瀏覽器打開 www.cve.org → 在搜尋欄位輸入 CVE-2017-0145', see: '這個漏洞的說明，會提到 Windows 和 SMB（一種分享檔案的功能）。' },
          windows: { do: '用瀏覽器打開 www.cve.org → 在搜尋欄位輸入 CVE-2017-0145', see: '這個漏洞的說明，會提到 Windows 和 SMB（一種分享檔案的功能）。' },
          mac: { do: '用瀏覽器打開 www.cve.org → 在搜尋欄位輸入 CVE-2017-0145', see: '這個漏洞的說明，會提到 Windows 和 SMB（一種分享檔案的功能）。' },
        },
      },
    ],
    traps: [
      { wrong: '一套軟體的 CVE 很多，就代表它很爛', right: '願意公開編號、把洞說清楚的公司，大家才知道要更新。CVE 計畫自己也說，有 CVE 不是丟臉的事。要看的是公布之後，修得快不快。', cite: ['cve'] },
      { wrong: '分數最高的一定要最先補', right: 'NVD 說，CVSS 不代表風險。你沒有在用的軟體，10 分也跟你無關；8 分但已經有人拿來攻擊、你又正在用的，才應該排第一。', cite: ['cvss', 'kev'] },
      { wrong: '看到「重大漏洞」的新聞，手機就要趕快關機', right: '漏洞在特定的軟體、特定的版本上。先看是哪一套、哪幾版，有更新就裝。關機補不了洞，開機之後它還在那裡。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '兩篇新聞，一篇說「檔案分享功能的漏洞」，一篇說「讓勒索軟體到處跑的漏洞」。你想知道說的是不是同一個洞，看哪裡最準？',
        options: ['看兩篇寫的 CVE 編號一不一樣', '看哪一篇的標題比較嚇人', '看兩篇是不是同一天發的', '看分數一不一樣'],
        answer: 0,
        why: [
          '記者可以取不同的說法，編號只有一個。這就是身分證字號的用處。',
          '標題是人下的，嚇不嚇人跟是不是同一個洞沒有關係。',
          '同一天可能公布好幾十個漏洞。',
          '不同的漏洞常常拿到一樣的分數。',
        ],
      },
      {
        prompt: '家人看著新聞問你：「CVE 到底是什麼？」哪一句說得最清楚？',
        options: ['就是一種弱點識別碼的標準命名規範', '反正就是駭客啦', '漏洞的編號，像身分證字號，大家才知道說的是同一個洞', '一套掃毒軟體'],
        answer: 2,
        why: [
          '沒有說錯，但他要先聽懂「弱點」「識別碼」「命名規範」才行。',
          '說成駭客，他會以為每次出現編號就是被入侵了。',
          '用他本來就懂的東西來比，一句話就懂。下一句再說：家裡有用到的話，更新就好。',
          '掃描工具會用到 CVE 編號，但編號本身不是軟體。',
        ],
      },
      {
        prompt: '今天有三個漏洞：甲 10 分，你們沒有這套軟體；乙 9.4 分，你們有用，還沒聽說有人攻擊；丙 7.5 分，你們有用，而且在 CISA 的「已知遭利用」清單上。先處理哪一個？',
        options: ['甲', '丙', '乙', '三個一起，做完才下班'],
        answer: 1,
        why: [
          '沒有用這套軟體，分數再高也沒有東西可以補。',
          '已經有人拿它來攻擊，而你們正在用。分數比較低，但最不能等。接著再補乙。',
          '乙也很嚴重，排在丙後面。還沒有人在用的，多爭取到一點時間。',
          '人和時間都有限，排出順序，才不會每一個都做一半。',
        ],
      },
    ],
    extra: [
      { text: '還有幾個常一起出現的詞。修補程式（patch）是補洞用的更新。弱點掃描是用工具檢查自己的系統，看有沒有已經公開的漏洞還沒補。台灣也有自己的漏洞公告，叫 TVN，由台灣電腦網路危機處理暨協調中心（TWCERT/CC）公布，上面會附 CVE 編號。', cite: ['tvn'] },
    ],
    sources: [
      { id: 'cve', title: 'CVE 計畫〈Overview〉（英文）', url: 'https://www.cve.org/About/Overview' },
      { id: 'faq', title: 'CVE 計畫〈Frequently Asked Questions〉（英文）', url: 'https://www.cve.org/ResourcesSupport/FAQs' },
      { id: 'ms', title: '微軟〈WannaCrypt ransomware worm targets out-of-date systems〉，2017 年 5 月 12 日（英文）', url: 'https://www.microsoft.com/en-us/security/blog/2017/05/12/wannacrypt-ransomware-worm-targets-out-of-date-systems/' },
      { id: 'cisa2017', title: '美國網路安全暨基礎設施安全局（CISA）〈Indicators Associated With WannaCry Ransomware〉，2017 年 5 月 12 日（英文）', url: 'https://www.cisa.gov/news-events/alerts/2017/05/12/indicators-associated-wannacry-ransomware' },
      { id: 'cvss', title: '美國國家漏洞資料庫（NVD）〈Vulnerability Metrics〉（英文）', url: 'https://nvd.nist.gov/vuln-metrics/cvss' },
      { id: 'nvd', title: 'NVD〈CVE-2017-0145〉（英文）', url: 'https://nvd.nist.gov/vuln/detail/CVE-2017-0145' },
      { id: 'kev', title: 'CISA〈Known Exploited Vulnerabilities Catalog〉（英文，2026 年 12 月 25 日查）', url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog' },
      { id: 'zero', title: 'NIST 名詞解釋〈zero day attack〉（英文）', url: 'https://csrc.nist.gov/glossary/term/zero_day_attack' },
      { id: 'nics', title: '國家資通安全研究院〈AI 工具加速掃描與漏洞利用，資安院籲企業縮減對外攻擊面、加快漏洞修補〉，2026 年 12 月 3 日', url: 'https://www.nics.nat.gov.tw/latest_news/announcements/News/81b50c09-1986-43c8-8f80-18c3bd1ef98d/' },
      { id: 'tvn', title: 'TWCERT/CC〈TVN 漏洞公告〉', url: 'https://www.twcert.org.tw/tw/np-132-1.html' },
    ],
    // 一列一個漏洞，由上到下是處理的順序：補好的變綠，排第一個還沒補的是黃的，沒在用的是灰的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, ROW = 40, TOP = 32, H = TOP + ITEMS.length * ROW + 2; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const COLS = [['漏洞', 8, 52], ['分數', 64, 60], ['我有在用', 128, 88], ['已遭利用', 220, 92]], [first] = todo(s);
      COLS.forEach(([name, x, w]) => svgText(svg, x + w / 2, 16, name, 13));
      order(s).forEach((it, i) => {
        const y = TOP + i * ROW, ok = s.patched.includes(it.id), base = ok ? '#d9ead3' : s.mine && !it.mine ? '#e5e7eb' : it === first && s.last ? NEW : FILL;
        const cells = [it.id, String(it.score), it.mine ? '有' : '沒有', ok ? '補好了' : it.used ? '有人攻擊' : '還沒聽說'];
        cells.forEach((text, k) => {
          const [, x, w] = COLS[k], danger = k === 3 && it.used && !ok;
          svg.append(rc.rectangle(x, y, w, 32, { ...opt, fill: danger ? '#f6b8a8' : base, seed: 3 + ITEMS.indexOf(it) * 4 + k })); svgText(svg, x + w / 2, y + 16, text, 13);
        });
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'cve', page);
})(typeof window !== 'undefined' ? window : globalThis);
