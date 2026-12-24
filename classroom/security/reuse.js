// classroom/security/reuse.js — 資訊安全小教室「一組密碼用到底」這一頁：講義內容、一個網站外洩會打開哪些帳號的沙盒、五個帳號的圖（寫法見 classroom-handout skill）
(function (root) {
  // 五個帳號一開始都用同一組密碼。forum 是外洩的那一個；用信箱就能重設密碼的，信箱一開就跟著開
  const ACCOUNTS = [
    { id: 'forum', name: '小論壇' }, { id: 'shop', name: '購物網站', byEmail: true },
    { id: 'social', name: '社群', byEmail: true }, { id: 'bank', name: '網路銀行' }, { id: 'email', name: '電子信箱' },
  ];
  const OWN = { own_bank: ['bank'], own_shop: ['shop', 'social'], own_email: ['email'] };

  // 每個帳號是怎麼被打開的：leak 自己外洩、same 同一組密碼、reset 從信箱重設；沒有打開就是 null
  function openedBy(s) {
    const shares = (id) => !s.own.includes(id);
    const email = s.leaked && shares('email');
    return Object.fromEntries(ACCOUNTS.map(({ id, byEmail }) => [id,
      !s.leaked ? null : id === 'forum' ? 'leak' : shares(id) ? 'same' : byEmail && email ? 'reset' : null]));
  }
  const names = (s, how) => ACCOUNTS.filter(a => openedBy(s)[a.id] === how).map(a => a.name).join('、');
  const ERRORS = { leaked: '小論壇已經外洩了，再來要看其他帳號擋不擋得住', done: '這個已經換成專用的密碼了' };
  const WHY = { leak: '帳密外洩', same: '同一組密碼', reset: '從信箱重設' };

  const page = {
    layout: 'math',
    analogy: '你的密碼夠長，也沒告訴過別人。今天打開購物網站，存了一年的點數卻全部被換光了。到底是哪裡漏掉的？',
    guess: {
      prompt: '你想起來，這組密碼在好幾個網站都用過。最可能是哪裡出了問題？',
      options: ['有人一個字一個字猜出來的', '購物網站的店員偷看到的', '手機的螢幕沒有鎖', '別的網站外洩了，有人拿同一組帳密來這裡試'],
      goal: '一個網站出事的時候，看得出哪些帳號會被牽連，知道該先換哪幾個。',
      answer: 3,
      why: [
        '夠長又沒有線索的密碼，要一個一個猜出來非常花時間。',
        '照安全的做法，網站存的是處理過的密碼，店員看不到原本那一組。',
        '螢幕沒鎖確實有風險，但對方得先拿到你的手機。',
        '一個網站外洩，拿到帳密的人會去別的網站試。密碼一樣，門就開了。',
      ],
    },
    summary: '漏掉的可能是別的網站：你在那裡用了同一組帳號和密碼，它外洩了，有人就拿去到處試。一組密碼用到底，等於讓最不牢靠的那個網站替所有帳號把關。下次看到「某某網站資料外洩」的新聞，先問自己：那一組，我還用在哪裡？從信箱開始換。',
    frames: ['leak', 'own_bank', 'own_shop', 'own_email'],
    concept: [
      { text: '想像你家、公司、信箱、機車全部用同一把鑰匙。撿到鑰匙的人不必撬鎖，一扇一扇試就好。網路上也有人這樣做：拿一個網站外洩的帳號密碼，用程式到別的網站登入看看。這叫撞庫（credential stuffing），中文也有人寫成「帳密填充」。', cite: ['slides'] },
      { text: '資通安全署的簡報舉過一個案例：某公司發現有會員的點數被盜走，換成商品券。追查之後，對方是買了大量外洩的帳密，拿來一組一組試登入。你的密碼夠不夠長，在這裡幫不上忙，因為對方手上已經有答案了。', cite: ['slides'] },
      { text: '所以每個帳號要用不一樣的密碼。一時換不完，就從電子信箱開始：很多網站的「忘記密碼」會把重設的連結寄到信箱，信箱被打開，其他帳號也可能跟著被重設。英國國家網路安全中心（NCSC，替英國民眾和企業提供資安建議的政府單位）說它是最該先保護的帳號。接著換網路銀行、會存信用卡的購物網站，再來是社群和通訊軟體。', cite: ['ncsc'] },
      { text: '一個人有幾十個帳號，每個都要不一樣，腦袋記不住很正常。這正是密碼管理工具的用處，它還會告訴你哪幾組重複了、哪幾組已經外洩。', cite: ['google', 'apple'], see: 'security/passwords' },
    ],
    // 五個帳號共用一把鑰匙：先讓小論壇外洩，再一組一組換掉，看哪些門關得起來
    sandbox: {
      hint: '先按「小論壇外洩」，再一個一個換掉密碼。留意換掉購物和社群之後，它們關起來了沒有。',
      errors: ERRORS,
      ops: [
        { op: 'leak', label: '小論壇外洩' }, { op: 'own_bank', label: '銀行換專用密碼' },
        { op: 'own_shop', label: '購物、社群換專用密碼' }, { op: 'own_email', label: '信箱換專用密碼' },
      ],
      init() { return { own: [], leaked: false, last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        if (op === 'leak') return s.leaked ? fail('leaked') : done({ leaked: true });
        return OWN[op].every(id => s.own.includes(id)) ? fail('done') : done({ own: [...s.own, ...OWN[op]] });
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        if (!s.leaked) return '換成專用的密碼了\n還沒有網站外洩，看不出差別';
        const same = names(s, 'same'), reset = names(s, 'reset');
        if (!same && !reset) return '只剩小論壇自己\n其他帳號的鑰匙都不一樣，打不開';
        return [same && `同一組密碼被打開：${same}`, reset && `從信箱重設被打開：${reset}`].filter(Boolean).join('\n');
      },
    },
    handson: [
      {
        task: '讓密碼管理工具告訴你，哪幾組密碼重複用了、哪幾組已經外洩。',
        note: '看到一長串很正常。今天先換信箱那一組就好，其他的下次登入時再順手換。',
        systems: {
          ios: { do: '打開「密碼」App → 安全性', see: '安全性不足或已經外洩的密碼，點進去會說明是什麼問題。', stuck: '沒有看到「安全性」，可能是目前沒有需要處理的，或系統還沒更新到 iOS 18。' },
          android: { do: '打開 Chrome → 更多（三個點）→ 設定 → 自動填入和密碼 → Google 密碼管理工具 → 安全檢查', see: '已外洩、重複使用、強度不足各有幾組。' },
          windows: { do: '打開 Chrome → 右上角的更多（三個點）→ 密碼和自動填入 → Google 密碼管理工具 → 左邊的安全檢查', see: '已外洩、重複使用、強度不足各有幾組。', stuck: '密碼沒有存在 Chrome 裡，這裡就看不到。' },
          mac: { do: '打開 Chrome → 右上角的更多（三個點）→ 密碼和自動填入 → Google 密碼管理工具 → 左邊的安全檢查', see: '已外洩、重複使用、強度不足各有幾組。', stuck: '密碼存在 Apple 的「密碼」App 裡的話，打開它也看得到安全性的提醒。' },
        },
      },
    ],
    traps: [
      { wrong: '小論壇被盜沒關係，裡面又沒有重要的東西', right: '對方要的是你在那裡用的帳號和密碼。同一組如果也用在信箱和購物網站，小論壇就成了其他門的鑰匙。', cite: ['slides'] },
      { wrong: '每個網站後面加不同的字，就算不一樣', right: '像「同一段再加上網站名字」，看過其中一組的人很容易推出其他的。要整組都不一樣，就交給管理工具產生。' },
      { wrong: '外洩是網站的錯，我做什麼都沒用', right: '外洩確實是網站的責任，你擋不住。但你可以讓它只影響那一個帳號：每個帳號一組密碼，一個網站出事，換掉那一組就好。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '這次新聞說，你三年前註冊過的一個食譜網站資料外洩。那組密碼你還用在信箱和社群。今晚只有十分鐘，先做哪一件事？',
        options: ['換掉食譜網站的密碼', '換掉信箱的密碼', '換掉社群的密碼', '把食譜網站的帳號刪掉'],
        answer: 1,
        why: [
          '食譜網站當然也要換，但對方手上那一組，在信箱那邊更值錢。',
          '信箱可以用來重設其他帳號的密碼。先守住它，再換社群，最後才是食譜網站。',
          '社群也要快點換，但信箱如果還開著，對方可能從信箱再重設一次。',
          '刪掉帳號收不回已經外洩的資料，信箱和社群還是同一組密碼。',
        ],
      },
      {
        prompt: '小美有三個帳號，密碼是 Coffee-shop-88、Coffee-mail-88、Coffee-bank-88。其中購物那一組外洩了，另外兩個安全嗎？',
        options: ['安全，三組都不一樣', '安全，因為有大寫、數字和符號', '不太安全，看得出規則', '只有銀行安全，因為銀行比較嚴格'],
        answer: 2,
        why: [
          '字面上不一樣，規則卻一樣。看到 shop 換成 mail，另外兩組就呼之欲出。',
          '字元種類再多，規則被看出來就沒有用。',
          '中間換成網站的名字，是很容易想到的規則。整組都隨機產生，才沒有規則可以看。',
          '銀行多半有別的保護，但密碼本身已經守不住了，不該只靠那一層。',
        ],
      },
      {
        prompt: '五個帳號都用了不一樣的密碼。其中一個網站外洩，最多會影響幾個帳號？（先不管從信箱重設）',
        options: ['一個', '兩個', '五個', '零個'],
        answer: 0,
        why: [
          '鑰匙只打得開自己那扇門，換掉那一組就好。',
          '密碼不一樣，第二個帳號打不開。',
          '五個都受影響，是全部共用一組密碼的時候。',
          '外洩的那個網站本身還是受影響，密碼要換掉。',
        ],
      },
    ],
    sources: [
      { id: 'slides', title: '數位發展部資通安全署〈守護數位安全的第一道防線〉帳密安全簡報', url: 'https://www-api.moda.gov.tw/File/Get/acs/zh-tw/5HycTUokNYjQYJq' },
      { id: 'ncsc', title: '英國國家網路安全中心（NCSC）〈Protect your accounts〉（英文）', url: 'https://www.ncsc.gov.uk/collection/top-tips-for-staying-secure-online/protect-your-accounts' },
      { id: 'google', title: 'Google 帳戶說明〈檢查 Google 帳戶中的密碼〉', url: 'https://support.google.com/accounts/answer/9457609?hl=zh-Hant' },
      { id: 'apple', title: 'Apple 支援〈使用「密碼」App 在 Apple 裝置間製作、管理及共享密碼和通行密鑰〉', url: 'https://support.apple.com/zh-tw/120758' },
    ],
    // 一列一個帳號：左邊是帳號，中間是它用的鑰匙（共用或專用），右邊是門開著還是關著、怎麼打開的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, ROW = 38, TOP = 32, H = TOP + ACCOUNTS.length * ROW + 4; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const how = openedBy(s);
      [[54, '帳號'], [151, '鑰匙'], [255, '門']].forEach(([x, t]) => svgText(svg, x, 14, t, 13));
      ACCOUNTS.forEach(({ id, name }, i) => {
        const y = TOP + i * ROW, own = s.own.includes(id), changed = !s.error && (OWN[s.last?.op] ?? []).includes(id);
        svg.append(rc.rectangle(8, y, 92, 30, { ...opt, fill: FILL, seed: 3 + i })); svgText(svg, 54, y + 15, name, 13);
        svg.append(rc.rectangle(112, y, 78, 30, { ...opt, fill: changed ? NEW : own ? '#d9ead3' : '#ffffff', seed: 13 + i })); svgText(svg, 151, y + 15, own ? '專用' : '同一把', 13);
        svg.append(rc.rectangle(202, y, 108, 30, { ...opt, fill: how[id] ? '#f6b8a8' : '#ffffff', seed: 23 + i })); svgText(svg, 256, y + 15, how[id] ? WHY[how[id]] : '關著', 13);
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'reuse', page);
})(typeof window !== 'undefined' ? window : globalThis);
