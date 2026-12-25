// classroom/security/cia.js — 資訊安全小教室「資安在保護哪三件事」這一頁：講義內容、看六件事、選出各傷到哪裡的沙盒，三要素的圖（寫法見 classroom-handout skill）
(function (root) {
  const PARTS = [
    { id: 'c', name: '機密性', ask: '有沒有被不該看的人看到' },
    { id: 'i', name: '完整性', ask: '有沒有被偷偷改掉' },
    { id: 'a', name: '可用性', ask: '要用的時候用不用得到' },
  ];
  // 六件事各傷到哪幾個（hurt）、平常怎麼防（guard）
  const EVENTS = {
    peek: { label: '成績被別人偷看', hurt: ['c'], guard: '設好權限和加密，只有該看的人打得開' },
    tamper: { label: '匯款帳號被改掉', hurt: ['i'], guard: '換一個管道再核對一次，並留下誰改過的紀錄' },
    down: { label: '搶票網站被塞爆', hurt: ['a'], guard: '準備足夠的機器，擋掉不正常的流量' },
    usb: { label: '隨身碟掉在圖書館', hurt: ['c', 'a'], guard: '先加密，撿到的人打不開；先備份，自己還有一份' },
    ransom: { label: '檔案被勒索軟體鎖住', hurt: ['i', 'a'], guard: '留一份離線備份，還原得回來' },
    leak: { label: '先偷走一份再勒索', hurt: ['c', 'i', 'a'], guard: '備份救得回檔案，收不回外流的內容' },
  };
  const LIST = Object.values(EVENTS);
  const ERRORS = { empty: '先選一件，再對答案', done: '這一件對過答案了，按「換一件事」' };
  const namesOf = (ids) => (ids.length === PARTS.length ? '全部三件' : PARTS.filter(p => ids.includes(p.id)).map(p => p.name).join('、'));

  const page = {
    layout: 'math',
    analogy: '考試前一晚，放筆記的雲端硬碟突然打不開。沒有人偷看，檔案也一個字都沒少，只是你今晚用不到。這樣算資安出事嗎？',
    guess: {
      prompt: '你覺得呢？',
      options: ['不算，東西又沒有被偷走', '算，要用的時候用不到，也是出事', '不算，明天修好就沒事了', '要看筆記重不重要'],
      goal: '聽到一則資安新聞，說得出它傷到的是哪一件事。',
      answer: 1,
      why: [
        '沒被偷走，只代表其中一件事沒出問題，還有另外兩件。',
        '資料要在需要的時候拿得到，這也是資安在保護的事。',
        '明天修好，今晚還是沒得讀。醫院、車站的系統停一晚，影響就更大了。',
        '重不重要決定有多嚴重，不影響它算不算。',
      ],
    },
    summary: '算。資安在保護三件事：不該看的人看不到、內容沒有被偷偷改掉、要用的時候用得到。筆記打不開，傷的就是第三件。下次看到「某某系統遭攻擊」的新聞，不用先看懂技術，先問這三句：資料外流了嗎？被改了嗎？還能用嗎？',
    frames: ['c', 'check', 'next', 'i', 'check', 'next', 'a', 'check'],
    concept: [
      { text: '第一件是機密性（confidentiality）：只有該看的人看得到。成績單、病歷、聊天紀錄被別人看走，傷的就是它。', cite: ['law', 'nist'], see: 'security/encryption' },
      { text: '第二件是完整性（integrity）：內容正確，沒有被人偷偷改過。這一件最容易被忽略，因為表面上什麼都還在。公司收到一封信說匯款帳號換了，照著匯出去才發現帳號被改過，錢就到了別人手上。', cite: ['law', 'nist'] },
      { text: '第三件是可用性（availability）：要用的時候用得到。雲端打不開、購票網站被塞爆、醫院系統停擺，都是傷到它。用大量連線把網站塞到別人進不去，叫做分散式阻斷服務攻擊（DDoS）。', cite: ['law', 'nist'] },
      { text: '台灣的《資通安全管理法》解釋「資通安全」的時候，寫的就是這三件：防止各種狀況「影響其機密性、完整性或可用性」。三個英文字的字首合起來是 CIA，剛好跟美國中央情報局的縮寫一樣，很好記。', cite: ['law'] },
      '三件事有時會互相拉扯。鎖上十道鎖，機密性很好，自己要用的時候也很慢；為了方便大家用同一個帳號，好用了，卻查不出是誰改的。所以資安做的是取捨：這份資料，最怕發生哪一件事？',
    ],
    // 六件事一件一件看，選出三要素裡哪幾個受傷，再對答案
    sandbox: {
      hint: '目標：說出每件事傷到哪一件。看圖最上面那件事，選你覺得受傷的，可以不只選一個，再按「對答案」。一共六件。',
      errors: ERRORS,
      ops: [...PARTS.map(({ id, name }) => ({ op: id, label: name })), { op: 'check', label: '對答案' }, { op: 'next', label: '換一件事' }],
      init() { return { at: 0, picked: [], checked: false, last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        if (op === 'next') return done({ at: (s.at + 1) % LIST.length, picked: [], checked: false });
        if (op === 'check') return s.picked.length ? done({ checked: true }) : fail('empty');
        if (s.checked) return fail('done');
        return done({ picked: s.picked.includes(op) ? s.picked.filter(id => id !== op) : [...s.picked, op] });
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const { label, hurt, guard } = LIST[s.at];
        if (op === 'next') return `第 ${s.at + 1} 件：${label}\n傷到哪一件？可能不只一個`;
        if (op !== 'check') return `${label}\n${s.picked.length ? `你選了${namesOf(s.picked)}` : '還沒選'}`;
        const missed = hurt.some(id => !s.picked.includes(id)), extra = s.picked.some(id => !hurt.includes(id));
        return `${missed ? '還有一件也受傷了，' : extra ? '有一件其實沒事，' : '答對了，'}傷到${namesOf(hurt)}\n${guard}`;
      },
    },
    traps: [
      { wrong: '資安就是不要讓資料外流', right: '外流只是三件事裡的一件。資料被改掉、系統停下來，一樣是資安事件，法律上的定義也把三件都寫進去了。', cite: ['law'] },
      { wrong: '有備份，就不怕勒索軟體', right: '備份救得回可用性。但有些攻擊者會先把資料偷走，再威脅公開，美國的資安主管機關 CISA 稱為「雙重勒索」。外流的部分，備份救不回來。', cite: ['cisa'], see: 'security/backup' },
      { wrong: '保護得愈嚴愈好', right: '嚴到自己也用不了，就傷到可用性。先想清楚最怕哪一件事，再決定鎖要加在哪裡。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '隔天雲端修好了，筆記打得開。你讀到一半，發現有一段公式跟上課抄的不一樣，紀錄顯示昨晚有人改過。這次傷到的是哪一件？',
        options: ['機密性', '可用性', '完整性', '都沒有，檔案又打得開'],
        answer: 2,
        why: [
          '有人能進來改，機密性可能也有問題；但「公式變了」說的是內容被動過。',
          '昨晚打不開是可用性，今天已經恢復了。',
          '內容被偷偷改掉，就是完整性出問題。它比打不開更難發現，因為看起來一切正常。',
          '打得開只代表可用性沒問題，內容對不對是另一件事。',
        ],
      },
      {
        prompt: '醫院把病歷系統設定成：連續輸入錯誤密碼一次，就鎖住 24 小時。急診醫師打錯一個字，看不到病人的過敏紀錄。這個設定怎麼了？',
        options: ['為了機密性，犧牲太多可用性', '為了可用性，犧牲太多機密性', '傷到完整性', '很好，愈嚴愈安全'],
        answer: 0,
        why: [
          '擋住外人的同時，也擋住了正在救人的醫師。可以改成錯幾次才鎖，或留緊急存取的方式並記錄下來。',
          '剛好相反，這個設定是把鎖加得太緊。',
          '病歷沒有被改，只是該看的人看不到。',
          '系統最後是要給人用的。在急診室，看不到可能比被看到更危險。',
        ],
      },
      {
        prompt: '班費的試算表放在共用雲端，全班都能編輯。月底總數不對，沒有人知道是誰改的。最能補上這個洞的是哪一個？',
        options: ['把檔案設得更難找到', '多存幾份備份就好', '請大家換更長的密碼', '只讓兩個人能編輯，其他人只能看，並打開修改紀錄'],
        answer: 3,
        why: [
          '藏起來擋不住已經有連結的人，總數一樣可能被改。',
          '備份可以找回舊的數字，但下個月又會再被改。',
          '每個人本來就有權限編輯，密碼再長也一樣改得到。',
          '問題出在完整性：能改的人愈少，愈不容易改錯；有紀錄，出錯也查得到。',
        ],
      },
    ],
    sources: [
      { id: 'law', title: '《資通安全管理法》第 3 條，2025 年 9 月 24 日修正（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=A0030297' },
      { id: 'nist', title: '美國國家標準與技術研究院（NIST）名詞解釋〈information security〉（英文）', url: 'https://csrc.nist.gov/glossary/term/information_security' },
      { id: 'cisa', title: '美國網路安全暨基礎設施安全局（CISA）《#StopRansomware Guide》（英文）', url: 'https://www.cisa.gov/stopransomware/ransomware-guide' },
    ],
    // 最上面是正在看的事，三個方塊是三要素：選起來的變黃，對過答案後受傷的變紅
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, TOP = 30, ROW = 56, H = TOP + PARTS.length * ROW; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const { label, hurt } = LIST[s.at];
      svgText(svg, W / 2, 15, `第 ${s.at + 1} 件：${label}`, 15);
      PARTS.forEach(({ id, name, ask }, i) => {
        const y = TOP + i * ROW, hit = s.checked && hurt.includes(id), picked = s.picked.includes(id);
        svg.append(rc.rectangle(8, y, 304, 46, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', fill: hit ? '#f6b8a8' : picked && !s.checked ? NEW : FILL, seed: 3 + i }));
        svgText(svg, 50, y + 23, name, 15); svgText(svg, 178, y + 23, ask, 13);
        if (hit) svgText(svg, 292, y + 23, '✕', 16);
      });
      return svg;
    },
    LIST,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'cia', page);
})(typeof window !== 'undefined' ? window : globalThis);
