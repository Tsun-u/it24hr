// classroom/security/hashing.js — 資訊安全小教室「網站不知道你的密碼」這一頁：講義內容、網站存了什麼的沙盒、兩個會員的資料表（寫法見 classroom-handout skill）
(function (root) {
  // 雜湊值是真的用 SHA-256 算的，只取前 8 個字（測試會重算一次）。加鹽時，鹽接在密碼前面一起算
  const PASSWORD = 'mango2026', OTHER = 'mango2027';
  const SALT = { ming: 'k3f8', hua: 'x9d2' };
  const HASH = {
    mango2026: '4234fea5', mango2027: '55007832',
    k3f8mango2026: '6ae6e9d2', k3f8mango2027: 'b4d6235e', x9d2mango2026: '610af888', x9d2mango2027: 'b3d41894',
  };
  const hashOf = (s, who, password) => HASH[(s.salted ? SALT[who] : '') + password];
  const ERRORS = { salted: '已經加過鹽了', same: '小華的密碼本來就跟小明一樣', changed: '小華已經改過了' };

  const page = {
    layout: 'math',
    analogy: '忘記密碼，你按下「忘記密碼」，網站寄來的是「請重新設定」，從來不會告訴你原本那一組是什麼。它是不肯說，還是有別的原因？',
    guess: {
      prompt: '你覺得網站為什麼不直接告訴你原本的密碼？',
      options: ['它也不知道你的密碼是什麼', '怕你又忘記一次', '規定只有客服可以看', '寄信太慢，重設比較快'],
      goal: '說得出網站存的是什麼，還有為什麼這樣存比較安全。',
      answer: 0,
      why: [
        '做得好的網站，存的是用密碼算出來的一串字，沒有辦法從那串字倒推回原本的密碼。',
        '忘記很正常，跟網站說不說沒有關係。',
        '照安全的做法，客服和工程師也都看不到，因為根本沒有存。',
        '寄哪一種信都一樣快。',
      ],
    },
    summary: '它是真的不知道。網站存的是密碼算出來的雜湊值，算得過去、推不回來；你登入時，它把你打的再算一次，兩邊一樣就放行。下次有網站把你原本的密碼原封不動寄給你，就要小心了：它把密碼原文存了起來，快去把用同一組密碼的地方都換掉。',
    frames: ['login', 'typo', 'change', 'same', 'salt'],
    concept: [
      { text: '雜湊（hash）像果汁機：同樣的水果打出來一定是同一杯，但看著果汁，拼不回原本的水果。雜湊函數把任何資料算成一串固定長度的字，同樣的資料每次都得到同一串，改一個字，整串就完全不同，而且沒有辦法倒著算回去。', cite: ['nist'], see: 'ds/hashing' },
      { text: '所以網站不必存你的密碼，存雜湊值就好。你登入時，它把你打的密碼算一次，跟存的那一串比對，一樣就讓你進去。萬一資料外流，拿到的人看到的也只是一串算過的字，不能直接拿來登入。', cite: ['owasp'] },
      { text: '但是還有一個漏洞：兩個人用同一組密碼，雜湊值就一模一樣。對方可以先把常見的密碼全部算好，拿來一次對照所有人。解法是加鹽（salt）：替每個人配一串不同的亂數，跟密碼混在一起算。就算密碼相同，結果也不一樣，對方只能一個人一個人慢慢試。', cite: ['owasp'] },
      { text: '最後一步是故意算得慢。沙盒裡用的 SHA-256 算得很快，適合檢查檔案有沒有被改；存密碼要用專門的方法，例如 Argon2id、bcrypt。你登入時多等一下沒感覺，要試幾億組的人就很有感覺了。NIST 要求密碼一定要加鹽，再用這類方法算過才能存。', cite: ['owasp', 'nist63'] },
      { text: '雜湊還有一個搭檔，叫數位簽章（digital signature）。先把文件算出雜湊值，再用自己的私密金鑰簽下去；別人用你的公開金鑰就能檢查，文件有沒有被改過、是不是你簽的。像 iPhone 只會安裝有 Apple 簽章的系統更新，就是靠它認人。', cite: ['nist', 'apple'] },
    ],
    // 網站的資料表：兩個會員、登入比對、改一個字、加鹽
    sandbox: {
      hint: '先讓小明登入看看網站怎麼比對，再讓小華跟他用同一組密碼，看看網站存的那兩格。',
      errors: ERRORS,
      ops: [
        { op: 'login', label: '小明登入' }, { op: 'typo', label: '小明打錯一個字' },
        { op: 'change', label: '小華改一個字' }, { op: 'same', label: '小華用跟小明一樣的' },
        { op: 'salt', label: '加鹽' },
      ],
      init() { return { hua: PASSWORD, salted: false, last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        switch (op) {
          case 'change': return s.hua === OTHER ? fail('changed') : done({ hua: OTHER });
          case 'same': return s.hua === PASSWORD ? fail('same') : done({ hua: PASSWORD });
          case 'salt': return s.salted ? fail('salted') : done({ salted: true });
          default: return done({});
        }
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const stored = hashOf(s, 'ming', PASSWORD);
        return {
          login: () => `把他打的 ${PASSWORD} 算一次，得到 ${stored}\n跟存的一樣，放行`,
          typo: () => `把他打的 ${OTHER} 算一次，得到 ${hashOf(s, 'ming', OTHER)}\n跟存的 ${stored} 不一樣，擋下來`,
          change: () => '6 改成 7，只差一個字\n算出來的整串都不一樣',
          same: () => (s.salted ? '密碼一樣，存的還是不一樣\n看不出他們用同一組' : '兩個人存的一模一樣\n猜中一個，等於兩個都猜中'),
          salt: () => (s.hua === PASSWORD ? '每個人混進不同的亂數再算\n密碼一樣，存的也不一樣了' : '每個人混進不同的亂數再算\n以後就算密碼一樣也看不出來'),
        }[op]();
      },
    },
    traps: [
      { wrong: '雜湊就是一種加密', right: '加密之後，有鑰匙就能變回原本的內容；雜湊沒有鑰匙，也變不回來。存密碼要用雜湊，存地址這種之後還要拿出來看的，才用加密。', cite: ['owasp'] },
      { wrong: '網站有做雜湊，我的密碼簡單一點沒關係', right: '對方一樣可以拿常見的密碼一組一組算來對。加鹽和慢速的算法能拖住他，太好猜的密碼還是很快就被試出來。', cite: ['owasp'], see: 'security/passwords' },
      { wrong: '兩個檔案的大小一樣，內容就一樣', right: '改一個字，大小可能完全沒變。要確認檔案有沒有被動過，比對雜湊值才準。', cite: ['nist'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你在一個小網站按「忘記密碼」，它寄來一封信：「您的密碼是 mango2026」。這代表什麼？',
        options: ['它的服務很貼心', '它用了加鹽的雜湊', '它把密碼原文存了起來，資料外流就直接曝光', '是你的信箱自己記住的'],
        answer: 2,
        why: [
          '收到的當下很方便，但它能寄給你，代表也能被別人看到。',
          '用了雜湊就變不回來，寄不出原本的密碼。',
          '它說得出來，就是有存原文，或存成變得回來的樣子。把用同一組密碼的地方都換掉。',
          '信箱只是收信，內容是網站寫的。',
        ],
      },
      {
        prompt: '下載一個 3GB 的安裝檔，官網同時公布了它的 SHA-256 雜湊值。你把下載的檔案算一次，結果跟官網公布的不一樣。怎麼解讀？',
        options: ['開頭幾個字有像，應該沒關係', '檔案跟官網的不一樣，刪掉重新下載', '雜湊值每次算都會不同', '把官網那一串複製過來就好'],
        answer: 1,
        why: [
          '雜湊值沒有「有點像」這回事。內容只要動過一個地方，整串都會變，要每一個字都一樣才算數。',
          '可能是下載不完整，也可能被換過。不管哪一種，都不要打開它。',
          '同樣的檔案每次算都一樣，這正是它能拿來比對的原因。',
          '雜湊值是算出來的，抄一份過來，檔案還是原本那一個。',
        ],
      },
      {
        prompt: '一個網站外流的資料表裡，有 300 個會員的雜湊值完全相同。最可能的原因是什麼？',
        options: ['這 300 人用了同一組密碼，網站又沒有加鹽', '雜湊函數壞掉了', '這 300 人是同一個人', '網站加了太多鹽'],
        answer: 0,
        why: [
          '密碼一樣、又沒有加鹽，算出來就一樣。猜中一個，等於 300 個都猜中。',
          '同樣的輸入得到同樣的結果，它運作得很正常。',
          '有可能，但很多人都用 123456 這種常見的密碼，機會大得多。',
          '加了鹽，每個人的結果都不同，就不會出現 300 個一樣的。',
        ],
      },
    ],
    sources: [
      { id: 'nist', title: '美國國家標準與技術研究院（NIST）《密碼標準使用指引：密碼機制》SP 800-175B Rev. 1，2020 年 3 月（英文）', url: 'https://csrc.nist.gov/pubs/sp/800/175/b/r1/final' },
      { id: 'owasp', title: 'OWASP（研究網站安全的國際非營利組織）〈Password Storage Cheat Sheet〉（英文）', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html' },
      { id: 'nist63', title: 'NIST《數位身分指引：驗證與驗證工具管理》SP 800-63B-4，2025 年 7 月（英文）', url: 'https://pages.nist.gov/800-63-4/sp800-63b.html' },
      { id: 'apple', title: 'Apple 平台安全性〈安全軟體更新〉', url: 'https://support.apple.com/zh-tw/guide/security/secf683e0b36/web' },
    ],
    // 上面是會員自己知道的密碼，下面是網站存的那一格；兩個人存的一樣時變紅
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 172; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const op = s.error ? null : s.last?.op, twins = !s.salted && s.hua === PASSWORD;
      svgText(svg, 30, 51, '自己', 12); svgText(svg, 30, 67, '知道', 12); svgText(svg, 30, 123, '網站', 12); svgText(svg, 30, 139, '存的', 12);
      [['ming', '小明', PASSWORD], ['hua', '小華', s.hua]].forEach(([who, name, password], i) => {
        const x = 62 + i * 128, touched = who === 'hua' ? ['change', 'same', 'salt'].includes(op) : op === 'salt';
        svgText(svg, x + 60, 16, name, 14);
        svg.append(rc.rectangle(x, 34, 120, 44, { ...opt, fill: FILL, seed: 3 + i })); svgText(svg, x + 60, 56, password, 14);
        svg.append(rc.rectangle(x, 100, 120, 62, { ...opt, fill: twins ? '#f6b8a8' : touched ? NEW : '#ffffff', seed: 9 + i }));
        svgText(svg, x + 60, 120, s.salted ? `鹽 ${SALT[who]}` : '沒有鹽', 12); svgText(svg, x + 60, 144, hashOf(s, who, password), 15);
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'hashing', page);
})(typeof window !== 'undefined' ? window : globalThis);
