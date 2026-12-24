// classroom/security/passwords.js — 資訊安全小教室「密碼怎麼設」這一頁：講義內容、比較四種密碼的沙盒、組合數的圖（寫法見 classroom-handout skill）
(function (root) {
  // 每一種密碼：每一格有幾種可能、五段長度、圖上的例子。例子都是示範用的，habit 是大家都會想到的那種
  const WORDS = 7776;
  const KINDS = {
    lower: { name: '隨機的小寫字母', choices: 26, sizes: [6, 8, 12, 15, 20], unit: '個字', cells: [...'tqvmzkeyhwabnrpfsuxj'] },
    mixed: { name: '隨機的大小寫、數字、符號', choices: 94, sizes: [6, 8, 12, 15, 20], unit: '個字', cells: [...'k7#Rw!x2Qe%9mZ&t4Hb@'] },
    phrase: { name: '隨機抽的詞', choices: WORDS, sizes: [3, 4, 5, 6, 7], unit: '個詞', cells: ['umbrella', 'tunnel', 'mango', 'tire', 'chorus', 'ice', 'postman'] },
    habit: { name: '照習慣改的 Password1!', cells: [...'Password1!'] },
  };
  const LAST = 4, ZEROS_MAX = 40;

  const length = (s) => (s.kind === 'habit' ? KINDS.habit.cells.length : KINDS[s.kind].sizes[s.size]);
  const count = (s) => KINDS[s.kind].choices ** length(s);
  // 組合數寫成「2 後面接 11 個 0」，位數多也讀得出大小
  const countText = (s) => { const [head, zeros] = count(s).toExponential(0).split('e+'); return `大約 ${head} 後面接 ${zeros} 個 0`; };
  const ERRORS = {
    longest: '這裡最長就到這樣，已經很夠用了',
    shortest: '再短就太好猜了，這裡不能再縮',
    habit: '這一組是照習慣改出來的，先換成隨機的，長度才算數',
  };

  const page = {
    layout: 'math',
    analogy: '系統又叫你換密碼了。你把最後的 1 改成 2，旁邊的小字照樣說「強度：高」，順利過關。可是這樣改，真的有比較安全嗎？',
    guess: {
      prompt: '換作是你，怎麼改最有用？',
      options: ['最後的 1 改成 2，下次再改成 3', '把 a 換成 @，再加一個驚嘆號', '換成六個隨機抽出來、彼此沒有關係的詞', '每個月都換一次，改什麼都可以'],
      goal: '看得出一組密碼好不好猜，也替自己設一組記得住的好密碼。',
      answer: 2,
      why: [
        '舊的那組如果被知道了，改最後一個數字是很容易想到的下一步。',
        '把 a 換成 @、最後加驚嘆號，是很多人都會做的改法，猜的人也會照著試。',
        '六個詞夠長，又是隨機抽的，別人沒有線索可以猜，你還可以編一個畫面把它記住。',
        '換得勤快，但每次都是差不多的樣子，還是一樣好猜。',
      ],
    },
    summary: '最後的 1 改成 2，系統說強度高，猜的人卻早就想到了。真正有用的是夠長，而且隨機挑，讓別人沒有線索可以猜。下次再看到「請設定密碼」，先別急著想要加什麼符號，問自己一句：這一組，別人會不會也想得到？',
    frames: ['mixed', 'habit', 'lower', 'longer', 'longer', 'phrase'],
    concept: [
      '猜密碼的人不會從 aaaaaa 開始一個一個試，那樣太慢。他們先試大家最常用的，再試常見的改法。登入的畫面通常試錯幾次就會擋下來，比較麻煩的是網站的密碼資料外流：對方可以把資料帶回去，用電腦慢慢試，沒有人會喊停。',
      { text: '所以第一件事是「別人想不到」。美國國家標準與技術研究院（NIST，替美國政府訂技術標準的機關）的文件舉過一個例子：本來想用 password 的人，被要求加上大寫和數字，很可能就變成 Password1；再要求加符號，就變成 Password1!。規定都做到了，結果還是很好猜：在專門收集外洩密碼的 Have I Been Pwned 網站上，Password1! 出現過 58 萬多次（2026 年 12 月查）。', cite: ['nist', 'hibp'] },
      { text: '換密碼也是一樣。NIST 的常見問答提到，知道很快又要換的時候，大家傾向選比較弱的密碼，換的時候也常只是把數字加一。舊的那組要是外流了，對方照樣加一就猜到，換過只是讓人覺得比較安全。', cite: ['faq'] },
      { text: '第二件事是「夠長」。每多一個字，要試的組合就多乘一次。只用小寫字母，8 個字大約有 2 後面接 11 個 0 那麼多種，拉長到 15 個字，就變成大約 2 後面接 21 個 0。我們的資通安全署和 NIST 都把 15 個字當作基準：資安署建議至少 15 碼，NIST 要求只靠密碼登入的系統，至少要設 15 個字。', cite: ['guide', 'nist'] },
      { text: '又長又隨機，怎麼記得住？可以用密碼短語（passphrase）：隨機抽幾個彼此沒有關係的詞，編成一個奇怪的畫面。雨傘撐進隧道，芒果卡在輪胎裡，一群人對著冰塊合唱，你腦中是不是已經有畫面了？記得用抽的，自己想很容易想到有關聯的詞。', cite: ['guide', 'cisa'] },
      '實際輸入的時候打英文，因為很多網站的密碼欄打不了中文，英文在手機和電腦上也都好打：umbrella tunnel mango tire chorus ice。網站不收空格，就用減號隔開，或全部連在一起；網站限制長度、放不下六個詞，就請密碼管理工具產生一組隨機的。上面這六個詞大家都看過了，要另外抽自己的。',
      { text: '帳號那麼多，不可能每一個都編一個畫面。剩下的可以交給密碼管理工具：它替你產生又長又隨機的密碼，也替你記住。你只要記牢打開它的那一組。', cite: ['guide', 'cisa'], see: 'security/reuse' },
    ],
    // 比較四種密碼的沙盒：換種類、加長、縮短，看組合數怎麼變；照習慣改的那一種不算組合數
    sandbox: {
      hint: '先按「大小寫、數字、符號」，再按「小寫字母」一路加長，看看幾個字會追過它。這裡只放示範用的，不用輸入你的密碼。',
      errors: ERRORS,
      ops: [
        { op: 'lower', label: '小寫字母' }, { op: 'mixed', label: '大小寫、數字、符號' },
        { op: 'phrase', label: '隨機抽的詞' }, { op: 'habit', label: 'Password1!' },
        { op: 'longer', label: '加長' }, { op: 'shorter', label: '縮短' },
      ],
      init() { return { kind: 'lower', size: 1, last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        if (KINDS[op]) return done({ kind: op });
        if (s.kind === 'habit') return fail('habit');
        if (op === 'longer') return s.size === LAST ? fail('longest') : done({ size: s.size + 1 });
        return s.size === 0 ? fail('shortest') : done({ size: s.size - 1 });
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        if (s.kind === 'habit') return '大寫、數字、符號都有，卻是大家都會做的改法\n猜的人會先試這種，不用把組合試完';
        return `${length(s)} ${KINDS[s.kind].unit}，${KINDS[s.kind].name}\n要試的組合：${countText(s)}`;
      },
    },
    handson: [
      {
        task: '找到你的手機或電腦本來就有的密碼管理工具，看看裡面已經替你記了哪些網站。',
        note: '這次先認識它在哪裡就好，不用急著改。旁邊有人的時候，別把密碼點開來看。',
        systems: {
          ios: { do: '打開「密碼」App', see: '用 Face ID、Touch ID 或裝置密碼解鎖之後，會看到存過的帳號。', stuck: 'iOS 17 或更早的版本：設定 → 密碼。' },
          android: { do: '打開 Chrome → 更多（三個點）→ 設定 → 自動填入和密碼 → Google 密碼管理工具', see: '存過密碼的網站和 App。', stuck: '有些手機預設用的是廠商自己的密碼工具，可以在「設定」裡搜尋「密碼」。' },
          windows: { do: '打開 Chrome → 右上角的更多（三個點）→ 密碼和自動填入 → Google 密碼管理工具', see: '存過密碼的網站。', stuck: '用 Edge 的話：右上角的三個點 → 設定 → 密碼並自動填寫 → Microsoft 密碼管理員。' },
          mac: { do: '打開「密碼」App', see: '用 Touch ID 或登入密碼解鎖之後，會看到存過的帳號。', stuck: 'macOS Sonoma 或更早的版本：蘋果選單 → 系統設定 → 密碼。' },
        },
      },
    ],
    traps: [
      { wrong: '用注音鍵打一句中文，看起來像亂碼，就沒人猜得到', right: '要看打的是什麼。ji32k7au4a83 看起來很亂，其實是在英文鍵盤上用注音打「我的密碼」，2019 年還因此上過外國新聞。它在 Have I Been Pwned 收集的外洩密碼裡出現過 7 千多次（2026 年 12 月查）。', cite: ['verge', 'hibp'] },
      { wrong: '大寫、數字、符號都有，就是強密碼', right: '要看是不是隨機挑的。Password1! 三種都有，還是在猜的人會先試的那一批裡。NIST 現在要求系統不要硬性規定混用字元，改成擋掉常見的和外洩過的密碼。', cite: ['nist'] },
      { wrong: '密碼要定期換才安全', right: '說法改過。資安署 2024 年的宣導有「定期更新密碼」，2026 年 1 月報導的三項原則改成長度和複雜度、兩步驟驗證、定期看登入紀錄；NIST 則要求系統不要強迫定期換，有外洩跡象才一定要換。公司或學校有規定就照規定，換的時候整組重新產生，別只改最後一個數字。', cite: ['acs2024', 'acs2026', 'nist'] },
      { wrong: '密碼都放在管理工具裡，反而更危險', right: '它確實要好好守住，所以打開它的那一組要夠長，也要開兩步驟驗證。換來的是每個帳號都能用又長又不一樣的密碼。NIST 的文件要求系統要讓人使用密碼管理工具，也提到它讓人更可能選出比較強的密碼。', cite: ['nist'], see: 'security/two_step' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你聽了建議，換成六個隨機抽的詞。三個月後，公司的系統又跳出來要你換密碼。這次怎麼換比較好？',
        options: ['在最後面加上「春天」，下一季再改成「夏天」', '把第一個詞和最後一個詞對調', '重新抽六個詞，或讓密碼管理工具產生一組新的', '換回以前用過的那一組，比較好記'],
        answer: 2,
        why: [
          '舊的那組如果外流了，後面接季節很容易猜，就跟 1 改成 2 一樣。',
          '詞都一樣，只是換了位置，知道舊密碼的人試幾次就到了。',
          '整組重新產生，跟舊的沒有關係，就算舊的被知道也推不出來。',
          '以前那組可能早就外流了，好記也是因為它跟你的習慣有關。',
        ],
      },
      {
        prompt: '兩組密碼都是電腦隨機產生的：甲是 8 個字，大小寫、數字、符號都有；乙是 15 個字，全部是小寫字母。哪一組要試的組合比較多？',
        options: ['甲，因為每一格的變化比較多', '乙，因為比較長', '一樣多', '沒辦法比，種類不一樣'],
        answer: 1,
        why: [
          '甲的每一格有 94 種可能，但只乘了 8 次，大約是 6 後面接 15 個 0。',
          '乙的每一格只有 26 種可能，卻乘了 15 次，大約是 2 後面接 21 個 0，比甲多出二十幾萬倍。',
          '兩邊差了二十幾萬倍。回到沙盒按按看，圖上的長條差很多。',
          '都換算成「總共有幾種組合」，就可以放在一起比。',
        ],
      },
      {
        prompt: '朋友說：「我的密碼有 20 幾個字，超長！是我最喜歡那首歌的副歌第一句。」這組密碼怎麼樣？',
        options: ['很好，夠長就安全', '不太好，現成的句子別人也想得到', '很好，因為歌詞不是英文單字', '不好，因為沒有加數字'],
        answer: 1,
        why: [
          '長度只有在別人猜不到的時候才算數。',
          '歌詞、名言都是現成的句子，知道你喜歡哪首歌的人尤其好猜。改成隨機抽的詞，才沒有線索。',
          '不管是哪一種語言，現成的句子都可能被收進拿來試的清單。',
          '問題不在有沒有數字，加一個 1 上去還是同一句歌詞。',
        ],
      },
    ],
    extra: [
      { text: '想自己抽詞，可以用骰子。美國的電子前鋒基金會（EFF，替網路使用者爭取權益的非營利組織）準備了一份 7,776 個英文詞的清單，每個詞有一個五位數的編號。丟五顆骰子，照點數查到一個詞，丟六輪就有六個。沙盒裡「隨機抽的詞」就是用這份清單的大小算的，EFF 建議至少抽六個。', cite: ['eff'] },
    ],
    sources: [
      { id: 'nist', title: '美國國家標準與技術研究院（NIST）《數位身分指引：驗證與驗證工具管理》SP 800-63B-4，2025 年 7 月（英文）', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
      { id: 'faq', title: 'NIST《數位身分指引》常見問答 Q-B05（英文，依 SP 800-63B 前一版撰寫）', url: 'https://pages.nist.gov/800-63-FAQ/#q-b05' },
      { id: 'hibp', title: 'Have I Been Pwned〈Pwned Passwords〉外洩密碼的出現次數（英文，2026 年 12 月 25 日查）', url: 'https://haveibeenpwned.com/Passwords' },
      { id: 'verge', title: 'The Verge〈ji32k7au4a83 is a surprisingly bad password〉，2019 年 3 月 5 日（英文）', url: 'https://www.theverge.com/tldr/2019/3/5/18252150/bad-password-security-data-breach-taiwan-ji32k7au4a83-have-i-been-pwned' },
      { id: 'guide', title: '數位發展部資通安全署《中小企業基本資安防護指引》，2026 年 3 月', url: 'https://www-api.moda.gov.tw/File/Get/acs/zh-tw/1rpP5Mb1iyZwZUF' },
      { id: 'acs2026', title: '科技新報〈資安署示警帳密攻擊升溫，三大防護原則成關鍵〉，2026 年 1 月 12 日', url: 'https://infosecu.technews.tw/2026/01/12/taiwan-credential-attacks-escalate/' },
      { id: 'acs2024', title: 'ETtoday 財經雲〈新春滑手機資安亮紅燈 掌握四不六要護隱私安全〉，2024 年 2 月 14 日', url: 'https://finance.ettoday.net/news/2682300' },
      { id: 'cisa', title: '美國網路安全暨基礎設施安全局（CISA）〈使用強密碼〉（英文）', url: 'https://www.cisa.gov/secure-our-world/use-strong-passwords' },
      { id: 'eff', title: '電子前鋒基金會（EFF）〈用骰子產生密碼短語〉（英文）', url: 'https://www.eff.org/dice' },
    ],
    // 上面把密碼一格一格排開，下面用長條表示組合數有幾個 0；虛線是 8 個字全混用的位置，方便比較
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 190; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const habit = s.kind === 'habit', words = s.kind === 'phrase', perRow = words ? 4 : 10;
      const cellW = 296 / perRow, cells = KINDS[s.kind].cells.slice(0, length(s));
      svgText(svg, W / 2, 14, `${KINDS[s.kind].name}　${length(s)} ${KINDS[s.kind].unit ?? '個字'}`, 13);
      cells.forEach((c, i) => {
        const x = 12 + (i % perRow) * cellW, y = 28 + Math.floor(i / perRow) * 34;
        svg.append(rc.rectangle(x + 1, y, cellW - 3, 30, { ...opt, fill: habit ? '#f6b8a8' : FILL, seed: 3 + i }));
        svgText(svg, x + cellW / 2, y + 15, c, words ? 12 : 14);
      });
      const LEFT = 12, BAR_Y = 128, FULL = 296, at = (n) => LEFT + (Math.log10(n) / ZEROS_MAX) * FULL;
      svgText(svg, W / 2, 112, habit ? '猜的人會先試這種，組合數派不上用場' : '要試的組合後面有幾個 0（多一個 0 就是十倍）', 12);
      svg.append(rc.rectangle(LEFT, BAR_Y, FULL, 26, { ...opt, fill: '#ffffff', seed: 40 }));
      if (!habit) svg.append(rc.rectangle(LEFT, BAR_Y, at(count(s)) - LEFT, 26, { ...opt, fill: NEW, seed: 41 }));
      const mark = at(94 ** 8);
      svg.append(rc.line(mark, BAR_Y - 5, mark, BAR_Y + 38, { ...opt, strokeLineDash: [4, 4], seed: 42 }));
      svgText(svg, mark, BAR_Y + 50, '8 個字、全部混用', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'passwords', page);
})(typeof window !== 'undefined' ? window : globalThis);
