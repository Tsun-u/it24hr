// classroom/security/incidents.js — 資訊安全小教室「那些讓大家學會防備的事件」這一頁：六件事的故事、每件事留下的習慣與資料來源（寫法見 classroom-handout skill）
(function (root) {
  const page = {
    layout: 'story',
    analogy: '2016 年 7 月，台灣有 41 台提款機自己吐出鈔票。沒有人插卡，沒有人按密碼，機器也沒有被撬開，兩天就少了八千多萬元。入口到底在哪裡？',
    guess: {
      prompt: '你猜，對方是從哪裡進到銀行裡面的？',
      options: ['提款機的鍵盤', '金庫的鑰匙被偷了', '一萬公里外，倫敦分行的一台電話錄音主機', '有人撿到很多張提款卡'],
      goal: '看一件資安事件，說得出它破在哪裡，還有後來大家多了哪一個習慣。',
      answer: 2,
      why: [
        '現場的人什麼都沒有按，錢就出來了。',
        '錢是從提款機出來的，金庫沒有被打開。',
        '調查局查出，對方從倫敦分行一台沒有人會特別注意的主機進去，再一路走到台灣的提款機。',
        '整件事沒有用到任何一張提款卡。',
      ],
    },
    summary: '入口在一萬公里外，一台沒有人會特別注意的錄音主機。回頭看這些事件，破口常常不在最重要的地方，而是在沒更新的、沒改預設密碼的、大家以為不重要的那一個。你現在做的每一個小習慣，更新、換密碼、多問一句，都是前面有人付過代價才留下來的。下次看到資安新聞，除了「好可怕」，再多問一句：它破在哪裡，我這邊有沒有一樣的洞？',
    story: [
      {
        when: '1988 年 11 月', title: '一個停不下來的實驗',
        text: '那時還沒有全球資訊網，連上網際網路的電腦大約只有 6 萬台。11 月 2 日晚上，一個小程式開始自己從這台電腦跑到那台，24 小時內，估計有 6,000 台被它侵入。它沒有刪檔案，但電腦慢到幾乎不能用，信件晚了好幾天才到。放出它的是康乃爾大學的研究生 Robert Morris，朋友說他本來只想做一個無害的實驗，是程式寫錯才失控。幾天之後，美國成立了第一個電腦緊急應變小組。留下的習慣：出事的時候，要有人專門負責通報和幫忙。',
        cite: ['fbi'],
      },
      {
        when: '2016 年 7 月', title: '自己吐鈔的提款機',
        text: '第一銀行 22 家分行的 41 台提款機被植入惡意程式，短少 8,327 萬多元。調查局追查發現，對方先進到倫敦分行一台鎖在鐵櫃裡的電話錄音主機，再從那裡走進銀行的內部網路。金管會後來罰了第一銀行 1,000 萬元，指出它沒有做好提款機的異常監控和網路防護：系統其實記錄到「鈔票用完了」和「還有很多鈔票」同時出現，卻沒有馬上處理。留下的習慣：不重要的機器也要顧，奇怪的紀錄要有人看。',
        cite: ['ithome', 'ltn'],
      },
      {
        when: '2017 年 5 月', title: '兩個月前就有解藥',
        text: '勒索軟體 WannaCry 在一天之內傳到世界各地，把電腦裡的檔案鎖起來要錢。它鑽的是 Windows 的一個漏洞，而微軟在 3 月 14 日就已經發布更新，兩個月後還有很多電腦沒有裝。英國的醫院受到很大的影響，國家審計署的報告說，英格蘭 236 個醫療信託機構裡，至少有 81 個受到波及，另外還有 595 間診所中毒。留下的習慣：安全性更新一出來就裝，不要等。',
        cite: ['ms', 'nao'],
      },
      {
        when: '2018 年 8 月', title: '一台還沒檢查的新機器',
        text: '台積電的台灣廠區有部分電腦和機台中毒，三天之後才全部恢復。公司說明原因是新機台在安裝軟體的過程中操作失誤，接上內部網路之後，病毒就擴散開來；資料和機密沒有受影響。它預估第三季的營收會少大約 3%，隔天更新為 2% 以內。留下的習慣：新的東西要先檢查乾淨，再接上自己的網路，隨身碟和新買的電腦也一樣。',
        cite: ['tsmc', 'technews'],
      },
      {
        when: '2026 年 4 月', title: '忘記改的語音信箱密碼',
        text: '台灣有大量 LINE 帳號被盜。據媒體引述數位發展部的聲明，經初步調查，關鍵在語音信箱：原台灣之星的用戶如果沒有改過預設密碼，別人就能聽到留言，拿到用語音送來的驗證碼。台灣大哥大當天修補了漏洞。留下的習慣：用不到的功能就關掉，預設密碼一定要改。',
        cite: ['voicemail'],
      },
      {
        when: '2026 年 12 月', title: '還沒出事，先換鎖',
        text: '美國政府公布，有人工智慧公司回報，現在使用的部分加密有弱點。目前的評估是沒有立即而廣泛的威脅，細節也沒有公開。美國國家標準與技術研究院（NIST，替美國政府訂技術標準的機關）請大家加快換成新的加密方法。這一次，大家想趕在出事之前先動手。留下的習慣還在寫，你手上的那一份，就是讓手機和電腦保持更新。',
        cite: ['cisa', 'nistdec'],
      },
    ],
    traps: [
      { wrong: '會出事的都是不重視資安的公司', right: '這幾件事裡有銀行、醫院，也有世界級的晶圓廠。很少有人能永遠不出事，差別在多快發現、多快恢復，還有願不願意把原因說清楚，讓別人也學得到。' },
      { wrong: '沒有連上網際網路的機器就很安全', right: '台積電那一次，病毒是在新機台接上公司內部網路時擴散開的。只要會跟別的機器相連，就要先檢查。', cite: ['tsmc'], see: 'security/malware' },
      { wrong: '攻擊都是用沒有人知道的神祕漏洞', right: 'WannaCry 用的漏洞，兩個月前就有更新可以裝。很多時候，門是開著忘了關。', cite: ['ms'], see: 'security/updates' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '一家公司的主機守得很嚴。會議室裡有一台五年沒更新的舊電腦，只用來放簡報，也連在公司內部網路上。資安人員最該說什麼？',
        options: ['它只放簡報，不用管', '把主機再加一道鎖就好', '它跟主機在同一個網路，要更新、隔開，或乾脆收掉', '規定大家不要用會議室'],
        answer: 2,
        why: [
          '倫敦那台錄音主機，平常也只負責錄電話。',
          '主機已經守得很嚴了，對方會挑比較好走的那扇門。',
          '不重要的機器，也可能是通往重要機器的路。先看它連得到哪裡，再決定怎麼處理。',
          '問題在那台電腦，會議室沒有做錯事。',
        ],
      },
      {
        prompt: '如果當年每一台電腦都打開了自動更新，這一頁的哪一件事，影響最可能小很多？',
        options: ['2017 年的 WannaCry', '2016 年的提款機盜領', '2026 年的 LINE 帳號盜用', '1988 年的 Morris 蠕蟲'],
        answer: 0,
        why: [
          '更新兩個月前就有了，微軟說打開 Windows Update 的電腦是受到保護的。',
          '那一次是一步一步走進內部網路，靠的不只是一個沒更新的漏洞。',
          '關鍵在沒有改過的預設密碼，更新手機改不了它。',
          '那時候還沒有自動更新這種東西。',
        ],
      },
      {
        prompt: '你買了一台二手筆電，要接上家裡的 Wi-Fi。學台積電那一課，第一件事做什麼？',
        options: ['先登入網路銀行，看速度快不快', '先重設成乾淨的系統、更新到最新，再放進自己的資料', '先把家裡的照片都複製進去', '先借給家人用幾天'],
        answer: 1,
        why: [
          '還不知道裡面有什麼，就把最重要的帳號打進去，順序反了。',
          '新來的機器先檢查乾淨，再接觸你的網路和資料。',
          '裡面如果有惡意程式，照片也會跟著遭殃。',
          '這樣只是讓家人先碰到問題。',
        ],
      },
    ],
    sources: [
      { id: 'fbi', title: '美國聯邦調查局（FBI）〈Morris Worm〉（英文）', url: 'https://www.fbi.gov/history/cases-and-criminals/morris-worm' },
      { id: 'ithome', title: 'iThome〈【詳細圖解】駭客入侵一銀 ATM 流程追追追〉，2016 年 7 月 25 日（引述調查局揭露的資料）', url: 'https://www.ithome.com.tw/news/107294' },
      { id: 'ltn', title: '自由財經〈ATM 盜領案多項缺失 一銀遭罰 1000 萬元〉，2016 年 9 月 13 日（引述金管會）', url: 'https://ec.ltn.com.tw/article/breakingnews/1825207' },
      { id: 'ms', title: '微軟〈The need for urgent collective action to keep people safe online〉，2017 年 5 月 14 日（英文）', url: 'https://blogs.microsoft.com/on-the-issues/2017/05/14/need-urgent-collective-action-keep-people-safe-online-lessons-last-weeks-cyberattack/' },
      { id: 'nao', title: '英國國家審計署〈Investigation: WannaCry cyber attack and the NHS〉（英文）', url: 'https://www.nao.org.uk/reports/investigation-wannacry-cyber-attack-and-the-nhs/' },
      { id: 'tsmc', title: '台積公司〈台積公司公布電腦病毒感染事件影響〉，2018 年 8 月 5 日', url: 'https://pr.tsmc.com/chinese/news/1969' },
      { id: 'technews', title: '科技新報〈魏哲家：台積電染毒純屬內部疏失，對第 3 季營收衝擊降至 2% 以下〉，2018 年 8 月 6 日', url: 'https://finance.technews.tw/2018/08/06/tsmc-wannacry/' },
      { id: 'voicemail', title: '自由財經引述數位發展部的聲明，2026 年 4 月 1 日', url: 'https://ec.ltn.com.tw/article/breakingnews/5390345' },
      { id: 'cisa', title: '美國國家網路主任辦公室、國家安全局、CISA〈Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities〉，2026 年 12 月 2 日（英文）', url: 'https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities' },
      { id: 'nistdec', title: 'NIST〈NIST Statement on Implications of Recent Research on Cryptographic Security〉，2026 年 12 月 3 日（英文）', url: 'https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security' },
    ],
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'incidents', page);
})(typeof window !== 'undefined' ? window : globalThis);
