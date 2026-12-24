// classroom/security/quantum.js — 資訊安全小教室「量子電腦來了，鎖還鎖得住嗎」這一頁：講義內容、來不來得及的時間沙盒、時間線的圖（寫法見 classroom-handout skill）
(function (root) {
  // 三個年數：換完要幾年、換完之前鎖的資料還要保密幾年、假設幾年後有夠強的量子電腦。前兩個加起來超過第三個，就有幾年藏不住
  const STEP = 5, LIMIT = { move: [5, 15], keep: [5, 25], quantum: [5, 30] }, YEARS = 40;
  const OPS = {
    keep_more: ['keep', 1], keep_less: ['keep', -1], move_more: ['move', 1], move_less: ['move', -1], q_sooner: ['quantum', -1], q_later: ['quantum', 1],
  };
  const exposed = (s) => Math.max(0, s.move + s.keep - s.quantum);
  const ERRORS = { limit: '這裡只能調到這樣，換另一個試試看' };

  const page = {
    layout: 'math',
    notice: { text: '這一塊正在變。NIST 說很快會公布新的淘汰時程，數位發展部也預計發布政府機關的遷移策略。這一頁的內容僅供參考，要引用年份的時候，請先查一次最新的公告。', updated: '2026-12-25' },
    analogy: '新聞說，量子電腦以後會破解現在的加密。你正要用網路銀行轉帳。今晚還能用嗎？',
    guess: {
      prompt: '哪一種反應最有道理？',
      options: ['先別用網路銀行，等新的加密出來', '不用管，那是幾十年後的事', '把密碼改長一點就能擋住', '今晚照常用，但銀行和網站現在就該開始換'],
      goal: '分得出哪些鎖要換、哪些不用，知道為什麼還沒發生就要動手。',
      answer: 3,
      why: [
        '夠強的量子電腦還沒有做出來，今晚轉帳不會因此出事。',
        '沒有人說得準是哪一年，而且換鎖本身就要花很多年。',
        '會受影響的是交換鑰匙和簽章用的加密，跟你的密碼長短沒有關係。',
        '你不用停下來，負責系統的人要先動起來，兩件事可以同時成立。',
      ],
    },
    summary: '今晚照常用。夠強的量子電腦還沒做出來，但換鎖要花很多年，要保密很久的資料現在就可能被人先存起來，所以銀行、網站和政府已經開始換了。你要做的事很平常：手機和電腦跳出更新，就讓它更新，新的鎖多半就是這樣送到你手上的。下次看到「量子電腦破解加密」的標題，先問：它說的是哪一種加密？做得到了，還是將來可能？',
    frames: ['keep_more', 'keep_more', 'move_more', 'q_later', 'move_less'],
    concept: [
      { text: '量子電腦不是「比較快的電腦」，它用另一種方式計算，只對某幾種題目特別拿手。不巧，公開金鑰加密靠的正是其中一種題目：現在的電腦很難從公開金鑰推算出私密金鑰，夠強的量子電腦卻做得到。', cite: ['nist'], see: 'security/encryption' },
      { text: '所以要換的是用到公開金鑰的地方：兩邊交換鑰匙，還有數位簽章。網站連線、軟體更新、電子憑證都會用到。至於兩邊用同一把鑰匙的對稱式加密，受到的影響小得多，美國國家標準與技術研究院（NIST，替美國政府訂技術標準的機關）預期不必因為量子電腦而換掉它。', cite: ['nist'] },
      { text: '那為什麼還沒發生就要急？因為有人可以現在就把加密的資料存起來，等將來有了量子電腦再打開，英文叫 harvest now, decrypt later（先收割，以後再解密）。今天的聊天內容，十年後被看到可能無所謂；病歷和國家機密就不一樣了。', cite: ['nist'] },
      { text: '新的鎖已經有了。它叫後量子密碼（post-quantum cryptography），在一般的電腦上就能用，只是換成量子電腦也不拿手的題目。NIST 在 2024 年 8 月公布了第一批三項標準。工程師用來遠端連線的 OpenSSH，從 2022 年 4 月就預設提供能抵擋量子電腦的鑰匙交換方式。', cite: ['nistnews', 'openssh'] },
      { text: '換鎖的理由，最近又多了一個。鎖靠的是「題目很難」，而題目也可能被想出新解法，不一定要等量子電腦。2026 年 12 月，美國政府說有人工智慧公司回報，現在使用的部分加密有弱點；目前的評估是沒有立即而廣泛的威脅，細節也沒有公開。NIST 表示對後量子密碼的標準仍然有信心，並請大家加快更換。', cite: ['cisa', 'nistdec'] },
      { text: '台灣也在排時間。行政院 2026 年 12 月 8 日的會議上，數位發展部預計在月底前發布政府機關的後量子密碼遷移策略，請各機關先盤點哪些地方用了哪種加密。', cite: ['ctee'] },
    ],
    // 三個年數各調 5 年，看要保密的資料有沒有幾年藏不住
    sandbox: {
      hint: '沒有人知道量子那條線在哪裡，這裡是「假設」。調調看：資料要保密愈久、換得愈慢，會發生什麼事？',
      errors: ERRORS,
      ops: [
        { op: 'keep_more', label: '資料多保密 5 年' }, { op: 'keep_less', label: '資料少保密 5 年' },
        { op: 'move_more', label: '換得慢 5 年' }, { op: 'move_less', label: '換得快 5 年' },
        { op: 'q_sooner', label: '假設量子早 5 年' }, { op: 'q_later', label: '假設量子晚 5 年' },
      ],
      init() { return { move: 5, keep: 5, quantum: 15, last: null, error: null }; },
      apply(s, op) {
        const [key, sign] = OPS[op], value = s[key] + sign * STEP, [low, high] = LIMIT[key];
        if (value < low || value > high) return { ...s, last: { op }, error: 'limit' };
        return { ...s, [key]: value, last: { op }, error: null };
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const sum = `換完要 ${s.move} 年，再保密 ${s.keep} 年`;
        return `${sum}\n${exposed(s) ? `超過第 ${s.quantum} 年，最後 ${exposed(s)} 年藏不住` : `趕在假設的第 ${s.quantum} 年之前，來得及`}`;
      },
    },
    traps: [
      { wrong: '量子電腦一出來，所有加密都沒用了', right: '受影響最大的是公開金鑰這一類。對稱式加密受到的影響小得多，NIST 預期不必因此換掉。', cite: ['nist'] },
      { wrong: '現在已經有量子電腦，所以加密已經被破解了', right: '量子電腦有了，但強到能破解現在這些公開金鑰的還沒有。看到「破解加密」的新聞，先看三件事：是哪一種加密、解的是實際在用的長度還是縮小的題目、官方怎麼評估。', cite: ['nist'] },
      { wrong: '我要去買防量子的 App 才安全', right: '這件事由作業系統、瀏覽器和網站來換，你保持更新就好。用「防量子」當賣點、要你裝來路不明軟體的，反而要小心。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '有兩份加密的資料：甲是明天就公布的考試題目，乙是要保密 30 年的病歷。只能先換一份的加密方式，先換哪一份？',
        options: ['甲，因為明天就要用', '乙，因為它要保密的時間長', '都不用換，量子電腦還沒來', '一樣急，隨便挑一份'],
        answer: 1,
        why: [
          '甲後天就公開了，將來被解開也沒有損失。',
          '現在被人存下來，30 年內只要量子電腦做出來，病歷就藏不住了。要保密愈久，愈要早點換。',
          '等它來了再換，已經被存走的資料救不回來。',
          '急不急看的是「還要保密多久」，兩份差很多。',
        ],
      },
      {
        prompt: '下面哪一個最需要因為量子電腦而更換？',
        options: ['網站用來證明身分的數位簽章', '用同一把鑰匙鎖住的整顆硬碟', '你的登入密碼長度', '手機的螢幕鎖'],
        answer: 0,
        why: [
          '數位簽章用的是公開金鑰，正是會被影響的那一類。',
          '整顆硬碟用的是對稱式加密，受到的影響小得多。',
          '密碼好不好猜，跟量子電腦擅長的題目不同。',
          '螢幕鎖靠的是試錯幾次就鎖住，不是公開金鑰。',
        ],
      },
      {
        prompt: '工程師說：「我們系統很小，等 2035 年再一次換掉就好。」最值得先提醒他的是哪一件？',
        options: ['2035 年量子電腦一定會出現', '小系統不會被攻擊，可以更晚', '先盤點哪裡用了公開金鑰，不然到時候連要換什麼都不知道', '應該馬上把所有加密關掉'],
        answer: 2,
        why: [
          '2035 年是美國訂的換完期限，不是預測量子電腦哪一年出現，而且 NIST 已經說會公布更積極的時程。',
          '小系統一樣會跟別人連線，別人都換了，它可能就連不上。',
          '換之前要先知道有哪些。數位發展部也是請各機關先盤點。',
          '關掉加密，今天就不安全了。',
        ],
      },
    ],
    extra: [
      { text: '給想看細節的人：NIST 2026 年 10 月定稿的報告寫明，容易被量子電腦破解的公開金鑰演算法（例如 RSA 和橢圓曲線），2030 年之後列為不建議使用，2035 年之後不再允許。不到兩個月，NIST 在 12 月 3 日又說，很快會公布修訂過、更積極的淘汰時程。它沒有說會改成哪一年，不過照這句話推測，這兩個年份可能會提前，看到時記得查最新的版本。接手的第一批標準是 ML-KEM（交換鑰匙）、ML-DSA 和 SLH-DSA（數位簽章）。', cite: ['nist', 'nistdec', 'nistnews'] },
    ],
    sources: [
      { id: 'nist', title: '美國國家標準與技術研究院（NIST）《轉換到後量子密碼標準》IR 8547，2026 年 10 月（英文）', url: 'https://csrc.nist.gov/pubs/ir/8547/final' },
      { id: 'cisa', title: '美國國家網路主任辦公室、國家安全局、CISA〈Joint Statement on Recent Advances in Cryptographic and Cybersecurity Capabilities〉，2026 年 12 月 2 日（英文）', url: 'https://www.cisa.gov/news-events/news/joint-statement-recent-advances-cryptographic-and-cybersecurity-capabilities' },
      { id: 'nistdec', title: 'NIST〈NIST Statement on the Implications of Recent Research on Cryptographic Security〉，2026 年 12 月 3 日（英文）', url: 'https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security' },
      { id: 'nistnews', title: 'NIST〈NIST Releases First 3 Finalized Post-Quantum Encryption Standards〉，2024 年 8 月（英文）', url: 'https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards' },
      { id: 'openssh', title: 'OpenSSH〈Post-Quantum Cryptography〉（英文）', url: 'https://www.openssh.com/pq.html' },
      { id: 'ctee', title: '工商時報〈防範量子資安威脅 數發部本月發布政府機關遷移策略〉，2026 年 12 月 9 日', url: 'https://www.ctee.com.tw/news/20261209701898-430104' },
    ],
    // 一條時間線：先是換鎖的年數，接著是資料還要保密的年數；超過虛線（假設的量子電腦）的部分是紅的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 154; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const LEFT = 12, at = (year) => LEFT + (year / YEARS) * 296, end = s.move + s.keep, safe = Math.min(end, Math.max(s.quantum, s.move));
      const bar = (from, to, fill, seed) => { if (to > from) svg.append(rc.rectangle(at(from), 52, at(to) - at(from), 34, { ...opt, fill, seed })); };
      svgText(svg, Math.min(Math.max(at(s.quantum), 78), 242), 16, `假設第 ${s.quantum} 年有量子電腦`, 13);
      bar(0, s.move, NEW, 3); bar(s.move, safe, FILL, 4); bar(Math.min(safe, s.quantum > s.move ? s.quantum : s.move), end, exposed(s) ? '#f6b8a8' : FILL, 5);
      svg.append(rc.line(at(s.quantum), 28, at(s.quantum), 98, { ...opt, strokeLineDash: [4, 4], seed: 6 }));
      svg.append(rc.line(LEFT, 98, at(YEARS), 98, { ...opt, seed: 7 }));
      for (let y = 0; y <= YEARS; y += 10) svgText(svg, y === 0 ? at(0) + 8 : y === YEARS ? at(y) - 10 : at(y), 112, y === 0 ? '今年' : `${y}`, 12);
      [[NEW, '換鎖', 30], [FILL, '還要保密', 104], ['#f6b8a8', '藏不住', 204]].forEach(([fill, text, x], i) => {
        svg.append(rc.rectangle(x, 128, 16, 16, { ...opt, fill, seed: 20 + i })); svgText(svg, x + 22 + text.length * 6.5, 136, text, 12);
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'quantum', page);
})(typeof window !== 'undefined' ? window : globalThis);
