// classroom/intro/binary.js — 計算機概論小教室「二進位」這一頁：講義內容、五張猜數字卡片的沙盒、卡片與 0～31 對照的圖（寫法見 classroom-handout skill）
(function (root) {
  // 五張卡片，左上角的數字就是那一格的份量；n 出現在某張卡片上，等於 n 的二進位在那一格是 1
  const WEIGHTS = [16, 8, 4, 2, 1], COUNT = 1 << WEIGHTS.length;
  const total = (s) => WEIGHTS.reduce((sum, w, i) => sum + (s.on[i] ? w : 0), 0);
  const bits = (s) => s.on.map(Number).join('');
  // 10110 ＝ 16＋4＋2 ＝ 22；只有一張或都沒有就不用列加法
  const sumText = (s) => {
    const parts = WEIGHTS.filter((_, i) => s.on[i]);
    return [bits(s), ...(parts.length > 1 ? [parts.join('＋')] : []), total(s)].join(' ＝ ');
  };
  // 某張卡片上印的數字
  const cardNumbers = (weight) => Array.from({ length: COUNT }, (_, n) => n).filter(n => n & weight);

  const page = {
    layout: 'math',
    analogy: '朋友拿出五張寫滿數字的卡片，請你想著自己的生日是幾號，再指出哪幾張上面有那個數字。你才剛指完，他馬上就說中了。只有五張卡片，他是怎麼知道的？',
    guess: {
      prompt: '五張卡片，每一張你都只能回答「有」或「沒有」。全部答完，最多可以有幾種不同的回答？',
      options: ['5 種', '10 種', '25 種', '32 種'],
      goal: '只靠「有」和「沒有」，也能把一個數字說得清清楚楚。',
      answer: 3,
      why: [
        '5 是卡片的張數。每一張都有兩種回答，搭配起來會比 5 種多很多。',
        '10 是 5 張各 2 種，把它們加起來。可是第一張不管答哪一種，第二張都還有兩種可以選，所以要用乘的。',
        '25 是 5 × 5，像是每一張都有 5 種回答。這裡每一張只有「有」和「沒有」兩種。',
        '每一張有 2 種回答，五張就是 2 × 2 × 2 × 2 × 2 = 32 種。一個月最多 31 天，夠他把每一天都分開。',
      ],
    },
    summary: '他沒有把卡片背起來，也不會讀心。五張卡片左上角的數字是 16、8、4、2、1，把你指到的那幾張加起來，就是你的生日。下次聽到「電腦裡只有 0 和 1」，你就知道它是怎麼說數字的：一格一格回答有或沒有，每多一格，說得出的數字就多一倍。',
    frames: ['16', '4', '2', '8', '1'],
    concept: [
      '先看一張卡片，回答只有兩種：有、沒有。兩張就有四種：都有、只有第一張、只有第二張、都沒有。每多一張，前面的每一種回答都再分成兩種，所以是 2、4、8、16、32，一路多一倍。',
      '把「有」寫成 1，「沒有」寫成 0，指完五張卡片，就得到一串像 10110 的東西。這就是二進位（binary）。裡面的每一格叫一個位元（bit），只能是 0 或 1。',
      '怎麼讀出 10110 是多少？我們平常用的十進位，每往左一格，份量是 10 倍：個、十、百、千。二進位每往左一格，份量是 2 倍：1、2、4、8、16。10110 從左邊看，16 有、8 沒有、4 有、2 有、1 沒有，加起來是 16 + 4 + 2 = 22。五張卡片左上角的數字，就是這五格的份量。',
      '反過來，要把 22 寫成二進位，就從最大的份量開始問「放得下嗎」。16 放得下，剩 6，寫 1；8 放不下，寫 0；4 放得下，剩 2，寫 1；2 放得下，剩 0，寫 1；1 不用了，寫 0。接起來是 10110。',
      '電腦為什麼要這樣記數字？因為電路要穩定分出十種電壓很難，分出「低」和「高」兩種就容易得多，電壓偏了一點也不會認錯。所以電腦的每一格只分兩種，我們再把它們叫做 0 和 1。',
      { text: '8 個位元排在一起叫一個位元組（byte），有 256 種樣子，可以記 0 到 255。手機的 GB 就是在數有幾個位元組。負數也能用 0 和 1 記，做法在計算機組織那邊。', see: ['co/twos_complement', 'text_encoding'] },
    ],
    // 五張卡片的沙盒：按一張就在「有」和「沒有」之間切換，加起來就是那個數字
    sandbox: {
      hint: '按卡片切換「有」和「沒有」，湊出你的生日是幾號。',
      ops: WEIGHTS.map(w => ({ op: String(w), label: `${w} 那張` })),
      init() { return { on: WEIGHTS.map(() => false), last: null, error: null }; },
      apply(s, op) {
        const i = WEIGHTS.indexOf(Number(op));
        return { on: s.on.map((v, k) => (k === i ? !v : v)), last: i, error: null };
      },
      label(op, s) { return `${op} 那張改成「${s.on[s.last] ? '有' : '沒有'}」\n${sumText(s)}`; },
    },
    handson: [
      {
        task: '用電腦內建的計算機，看看自己的生日和出生的年份寫成二進位長什麼樣子。年份要用到幾格？',
        note: '內建的計算機要有「程式設計」模式才看得到二進位，手機上不一定有，所以這一件換到電腦上做。',
        systems: {
          windows: { do: '打開小算盤 → 左上角的選單 → 程式設計人員 → 在 DEC 那一行輸入數字', see: 'BIN 那一行就是二進位。DEC 是十進位（decimal），BIN 是二進位（binary）。', stuck: '輸入之前先點一下 DEC，讓它在選取的狀態，這樣打進去的才是平常的數字。' },
          mac: { do: '打開「計算機」→ 切換到程式設計模式 → 輸入數字', see: '數字會用 0 和 1 一格一格列出來。' },
        },
      },
    ],
    traps: [
      { wrong: '二進位的 10 就是十', right: '是二：左邊那一格的份量是 2，右邊那一格是 1，所以 10 等於 2 + 0。唸的時候可以唸「一零」，比較不會跟十搞混。' },
      { wrong: '多一個位元，只能多記一兩個數字', right: '會多一倍。5 個位元有 32 種樣子，6 個就有 64 種，8 個有 256 種。' },
      { wrong: '5 個位元有 32 種樣子，所以最大可以記到 32', right: '最大是 31。五格都是 0 也算一種，它代表 0，所以 32 種是從 0 數到 31。' },
      { wrong: '電腦裡面真的寫著一個一個的 0 和 1', right: '裡面是兩種分得開的狀態，例如電壓的低和高。0 和 1 是人幫這兩種狀態取的名字，方便我們寫和算。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '朋友想加碼，請你從 1 到 100 之間想一個數字，每張卡片一樣只回答「有」或「沒有」。他至少要準備幾張卡片？',
        options: ['6 張', '7 張', '10 張', '20 張'],
        answer: 1,
        why: [
          '6 張有 64 種回答，要分開 100 個數字還不夠。',
          '7 張有 128 種回答，第一次超過 100。五張只夠猜生日，多兩張，就從 32 種變成 128 種。',
          '10 張有 1024 種回答，猜得到，但用不到這麼多張。',
          '20 張有一百多萬種回答，猜得到，但卡片會拿到手痠。',
        ],
      },
      {
        prompt: '二進位的 10011 是多少？',
        options: ['19', '25', '3', '10011'],
        answer: 0,
        why: [
          '16 有、8 沒有、4 沒有、2 有、1 有，16 + 2 + 1 = 19。',
          '25 是 11001，把 10011 左右反過來讀了。最左邊那一格的份量最大。',
          '3 是數出有三個 1。每個 1 的份量不一樣，要照位置加：16、2、1。',
          '這是用十進位在讀它。寫成二進位的時候，每往左一格是 2 倍，不是 10 倍。',
        ],
      },
      {
        prompt: '你的生日是 13 號，照卡片從 16、8、4、2、1 的順序排，會排出哪一串？',
        options: ['01011', '10110', '01101', '01110'],
        answer: 2,
        why: [
          '01011 是 8 + 2 + 1 = 11。',
          '10110 是 16 + 4 + 2 = 22，把 01101 的順序倒過來了。',
          '16 放不下寫 0，8 放得下剩 5，4 放得下剩 1，2 放不下寫 0，1 放得下，接起來是 01101。',
          '01110 是 8 + 4 + 2 = 14，多了 1。',
        ],
      },
    ],
    extra: [
      { text: '買 1TB 的硬碟，Windows 只顯示大約 931GB，少的那些去哪了？一個都沒有少，是兩邊數的方法不同。廠商說的 1TB 是一兆個位元組，用 10 的次方在數；Windows 的 1GB 是 2 的 30 次方個，也就是 1,073,741,824 個位元組。一兆除以這個數字，大約是 931。', see: 'memory_storage' },
      '電腦界喜歡 1024，因為它是 2 的 10 次方，又剛好很接近 1000。後來為了分清楚，另外訂了 KiB、MiB、GiB 這組寫法，專門指 1024 那一種。',
    ],
    cards: { WEIGHTS, cardNumbers },
    // 上面是五張卡片（1 是有、0 是沒有），中間把份量加起來，下面是 0～31：剛按的那張卡片上有哪些數字上藍色，湊出來的數字上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 262; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const CARD_W = 56, CARD_X = 12, CARD_Y = 24, CARD_H = 52;
      const cell = (x, y, w, h, fill, seed) => svg.append(rc.rectangle(x, y, w, h, { stroke: INK, fill, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', seed }));
      WEIGHTS.forEach((w, i) => {
        const x = CARD_X + i * (CARD_W + 4), mid = x + CARD_W / 2;
        svgText(svg, mid, 12, String(w), 13);
        cell(x, CARD_Y, CARD_W, CARD_H, s.on[i] ? FILL : '#ffffff', 3 + i);
        svgText(svg, mid, CARD_Y + 18, s.on[i] ? '1' : '0', 20);
        svgText(svg, mid, CARD_Y + 40, s.on[i] ? '有' : '沒有', 12);
      });
      svgText(svg, W / 2, 94, sumText(s), 14);
      const onCard = s.last === null ? [] : cardNumbers(WEIGHTS[s.last]), now = total(s);
      for (let n = 0; n < COUNT; n++) {
        const x = 12 + (n % 8) * 37, y = 110 + Math.floor(n / 8) * 27;
        cell(x, y, 34, 24, n === now ? NEW : onCard.includes(n) ? FILL : '#ffffff', 20 + n);
        svgText(svg, x + 17, y + 13, String(n), 12);
      }
      svgText(svg, W / 2, 232, '黃色：湊出來的數字', 12);
      svgText(svg, W / 2, 250, s.last === null ? '還沒有按卡片' : `藍色：${WEIGHTS[s.last]} 那張卡片上有的數字`, 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'binary', page);
})(typeof window !== 'undefined' ? window : globalThis);
