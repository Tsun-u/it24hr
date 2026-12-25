// classroom/security/encryption.js — 資訊安全小教室「加密：鑰匙怎麼交給對方」這一頁：講義內容、寄盒子的沙盒、你／路上／對方各有什麼的圖（寫法見 classroom-handout skill）
(function (root) {
  // 一步一步寄：same 是鑰匙一起寄；lock → box → open → both 是先拿到對方的鎖，再用它送出共用的鑰匙
  const STEPS = {
    none: { you: ['信'], road: [], them: [], safe: true },
    same: { you: ['共用鑰匙'], road: ['上鎖的盒子', '共用鑰匙'], them: ['上鎖的盒子', '共用鑰匙'], safe: false },
    lock: { you: ['對方的鎖'], road: ['對方的鎖'], them: ['自己的鑰匙'], safe: true },
    box: { you: ['共用鑰匙'], road: ['上鎖的盒子'], them: ['自己的鑰匙'], safe: true },
    open: { you: ['共用鑰匙'], road: ['上鎖的盒子'], them: ['自己的鑰匙', '共用鑰匙'], safe: true },
    both: { you: ['共用鑰匙'], road: ['上鎖的信'], them: ['共用鑰匙', '信'], safe: true },
  };
  const BEFORE = { box: 'lock', open: 'box', both: 'open' };
  const ERRORS = {
    box: '你手上還沒有對方的鎖，先請他寄一個打開的鎖來',
    open: '盒子還沒寄出去，對方沒有東西可以開',
    both: '對方還沒拿到共用鑰匙，先把它用盒子送過去',
  };

  const page = {
    layout: 'math',
    analogy: '你想寄一封信給一個沒見過面的人，不想讓路上的人看到，所以放進盒子上了鎖。可是他沒有鑰匙，打不開。把鑰匙也寄過去？路上的人兩樣都拿得到。怎麼辦？',
    guess: {
      prompt: '你們不能見面，寄的每一樣東西路上的人都看得到。怎麼寄，才只有他打得開？',
      options: ['鑰匙晚一天再寄', '換一個更堅固的盒子', '請他先寄一個打開的鎖給你，你用它鎖上再寄回去', '把鑰匙藏在盒子的夾層裡'],
      goal: '說得出兩種加密差在鑰匙怎麼分，還有為什麼要一起用。',
      answer: 2,
      why: [
        '晚一天寄，路上的人等一天就好，兩樣還是都拿得到。',
        '盒子再堅固，鑰匙一樣要寄出去，問題還在。',
        '鎖可以給任何人看，扣上就關起來。打開它的鑰匙從頭到尾都在他手上，沒有寄出去過。',
        '夾層在盒子裡面，他沒有鑰匙，一樣拿不到。',
      ],
    },
    summary: '解法是把「鎖上」和「打開」分成兩樣東西：鎖可以公開寄給任何人，打開的鑰匙只有對方有，從來不用寄。用這個方法先把一把共用的鑰匙安全送過去，之後就用它來鎖每一封信。你每次用網路銀行、傳訊息，手機都在一眨眼之間替你做完類似的事。',
    frames: ['same', 'lock', 'box', 'open', 'both'],
    concept: [
      { text: '第一種叫對稱式加密：鎖上和打開用同一把鑰匙。它很快，適合用在大量的資料，例如整顆硬碟、整段影片。麻煩的是，兩個人要先有同一把鑰匙，而第一次怎麼把鑰匙交給對方，就是開頭卡住的地方。', cite: ['nist'] },
      { text: '第二種叫非對稱式加密，也叫公開金鑰加密：每個人有一對鑰匙。公開金鑰像一個打開的鎖，誰都可以拿去用；私密金鑰是打開它的鑰匙，只留在自己手上。用對方的公開金鑰鎖起來的東西，只有他的私密金鑰打得開。', cite: ['nist'] },
      { text: '那全部都用第二種就好了？它慢很多，不適合拿來鎖大量的資料。所以實際上是兩種一起用：先用第二種，讓兩邊安全地拿到同一把共用鑰匙；接著用第一種，拿這把共用鑰匙鎖住後面所有的內容。', cite: ['nist'] },
      { text: '還有一個問題：寄來的那個鎖，真的是他的嗎？如果路上的人換成自己的鎖，你鎖上的東西就變成他打得開。網站會用數位憑證證明「這個鎖是我的」，計算機網路那門課會講它怎麼證明。網站連線的鑰匙也多了一種交法：現在的 TLS 1.3 不把共用鑰匙寄過去，兩邊各自算出同一把。', cite: ['rfc8446'], see: 'network/tls' },
      { text: '你每天都在用。LINE 的 Letter Sealing 就是把訊息鎖到只有聊天的人打得開，LINE 稱為「點對點加密」，也常叫端對端加密，連經過的伺服器都讀不到內容。', cite: ['line'] },
    ],
    // 寄盒子的沙盒：先試鑰匙一起寄，再照四步用對方的鎖送出共用鑰匙
    sandbox: {
      hint: '先試試看把鑰匙一起寄，看看路上的人拿到什麼。再從「請對方寄鎖來」開始，一步一步走。',
      errors: ERRORS,
      ops: [
        { op: 'same', label: '鑰匙一起寄' }, { op: 'lock', label: '請對方寄鎖來' },
        { op: 'box', label: '用他的鎖寄共用鑰匙' }, { op: 'open', label: '對方打開盒子' },
        { op: 'both', label: '用共用鑰匙寄信' },
      ],
      init() { return { step: 'none', last: null, error: null }; },
      apply(s, op) {
        const need = BEFORE[op];
        if (need && s.step !== need && !(op === 'both' && s.step === 'both')) return { ...s, last: { op }, error: op };
        return { step: op, last: { op }, error: null };
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        return {
          same: '盒子和鑰匙都經過路上\n路上的人兩樣都有，打得開',
          lock: '寄來的是打開的鎖，不是鑰匙\n路上的人看到了也沒關係，鎖只能用來鎖',
          box: '共用鑰匙放進盒子，用對方的鎖扣上\n路上的人只有鎖，打不開',
          open: '對方用自己的鑰匙打開\n現在兩個人有同一把共用鑰匙',
          both: '之後的信都用共用鑰匙鎖，又快又安全\n路上的人只看得到上鎖的信',
        }[op];
      },
    },
    handson: [
      {
        task: '打開一個 LINE 聊天室，看看你們的訊息有沒有加密。',
        note: '你和對方看到的「金鑰指紋」應該一樣。想確認的話，兩個人當面比對最準。',
        systems: {
          ios: { do: '打開聊天室 → 點上方的選單 → 最下面的「本聊天室將受到 Letter Sealing 功能的加密保護」', see: '看得到「金鑰指紋」，就代表加密有打開。' },
          android: { do: '打開聊天室 → 點上方的選單 → 最下面的「本聊天室將受到 Letter Sealing 功能的加密保護」', see: '看得到「金鑰指紋」，就代表加密有打開。' },
        },
      },
    ],
    traps: [
      { wrong: '公開金鑰大家都看得到，所以不安全', right: '它本來就是要給大家看的，像一個打開的鎖，拿到的人只能用它把東西鎖起來。要守好的是私密金鑰。', cite: ['nist'] },
      { wrong: '拿到公開金鑰，就算得出私密金鑰', right: '兩把有數學上的關係，但設計的時候就挑了很難的題目，要推算出私密的那把，花的時間長到不可行。題目夠不夠難要一直檢查：2026 年 12 月，美國政府就公布有人回報部分加密的弱點，評估沒有立即而廣泛的威脅，同時請大家加快換成新的加密。', cite: ['nist', 'cisa'], see: 'security/quantum' },
      { wrong: '加密了，路上的人就什麼都不知道', right: '內容看不到，但「誰寄給誰、什麼時候、寄了多大」不一定藏得住。盒子上了鎖，信封上的地址還是看得到。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '這次換他要回信給你，一樣不能讓路上的人看到。如果你們沒有共用鑰匙，他需要先拿到什麼？',
        options: ['他自己的鎖', '他自己的鑰匙', '你的鑰匙', '你的鎖'],
        answer: 3,
        why: [
          '用他自己的鎖鎖上，只有他自己打得開，你收到也沒辦法看。',
          '他的鑰匙是用來打開別人寄給他的東西。',
          '你的鑰匙寄出去，路上的人也會拿到，就跟開頭一樣了。',
          '要給誰看，就用誰的鎖。你把打開的鎖寄給他，他鎖上之後，只有你打得開。',
        ],
      },
      {
        prompt: '你要把一部 2GB 的影片加密傳給朋友。實際上的做法最接近哪一個？',
        options: ['整部影片用公開金鑰加密', '影片用對稱式加密，那把鑰匙再用朋友的公開金鑰加密後一起傳', '影片不加密，只加密檔名', '把對稱式的鑰匙寫在訊息裡傳過去'],
        answer: 1,
        why: [
          '公開金鑰加密慢很多，不適合直接拿來鎖這麼大的檔案。',
          '大的東西用快的方法鎖，小小一把鑰匙用另一種方法安全送過去，兩種各做拿手的事。',
          '檔名藏起來，影片內容還是人人看得到。',
          '鑰匙直接傳，路上的人就拿到了。',
        ],
      },
      {
        prompt: '下面哪一個說法是錯的？',
        options: ['知道公開金鑰，就能輕鬆算出私密金鑰', '對稱式加密的兩邊要有同一把鑰匙', '公開金鑰可以貼在網站上給大家下載', '非對稱式加密也叫公開金鑰加密'],
        answer: 0,
        why: [
          '兩把雖然是一對，設計上就是要讓人很難推算，這正是它能公開的原因。',
          '這句是對的，所以第一次怎麼交鑰匙才會是個問題。',
          '這句是對的，公開金鑰就是要給人用的。',
          '這句是對的，兩個名字說的是同一種加密。',
        ],
      },
    ],
    sources: [
      { id: 'rfc8446', title: 'IETF〈The Transport Layer Security (TLS) Protocol Version 1.3〉RFC 8446，2018 年 8 月（英文）', url: 'https://www.rfc-editor.org/rfc/rfc8446.txt' },
      { id: 'nist', title: '美國國家標準與技術研究院（NIST）《密碼標準使用指引：密碼機制》SP 800-175B Rev. 1，2020 年 3 月（英文）', url: 'https://csrc.nist.gov/pubs/sp/800/175/b/r1/final' },
      { id: 'cisa', title: '美國國家網路主任辦公室、國家安全局、CISA〈Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities〉，2026 年 12 月 2 日（英文）', url: 'https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities' },
      { id: 'line', title: 'LINE 支援中心〈Letter Sealing 功能的基本說明〉', url: 'https://help.line.me/line/smartphone/?contentId=50000087&lang=zh-Hant' },
    ],
    // 三欄：你、路上的人、對方，各自手上有什麼。路上的人湊齊盒子和鑰匙時整欄變紅
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 150; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const now = STEPS[s.step];
      [['you', '你'], ['road', '路上的人'], ['them', '對方']].forEach(([key, title], i) => {
        const x = 6 + i * 104, danger = key === 'road' && !now.safe;
        svgText(svg, x + 50, 14, title, 14);
        svg.append(rc.rectangle(x, 28, 100, 92, { ...opt, fill: danger ? '#f6b8a8' : key === 'road' ? '#ffffff' : '#fbf6ea', seed: 3 + i }));
        now[key].forEach((thing, k) => {
          svg.append(rc.rectangle(x + 5, 38 + k * 40, 90, 30, { ...opt, fill: thing.includes('鑰匙') ? NEW : FILL, seed: 11 + i * 4 + k }));
          svgText(svg, x + 50, 53 + k * 40, thing, 13);
        });
      });
      svgText(svg, W / 2, 138, now.safe ? '路上的人打不開' : '路上的人打得開', 13);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'encryption', page);
})(typeof window !== 'undefined' ? window : globalThis);
