// classroom/calculus/exponential.js — 微積分小教室「常數 e、指數與對數的微分」這一頁：講義內容、複利越算越密靠向 e 的沙盒、指數函數的斜率和高度的函數圖（寫法見 classroom-handout skill）
(function (root) {
  // 情境一（interest）：年利率 100%，一年算 TIMES[step] 次利息，一年後變成幾倍
  const TIMES = [1, 2, 12, 365, 8760, 31536000];
  const EVERY = ['每年', '每半年', '每個月', '每天', '每小時', '每秒'];
  const grown = (n) => (1 + 1 / n) ** n;
  // 情境二（slope）：底是 BASES[base] 的指數函數，斜率是高度的 Math.log(a) 倍
  const BASES = [{ name: '2', a: 2 }, { name: 'e', a: Math.E }, { name: '3', a: 3 }];
  const round = (n, digits) => Number(n.toFixed(digits)) + 0;

  const sandbox = {
    hint: '按「利息算得更密」，看一年後的錢往哪個數字靠過去；再按「換一個底看斜率」。',
    ops: [{ op: 'more', label: '利息算得更密' }, { op: 'base', label: '換一個底看斜率' }],
    errors: { closest: '已經每一秒都在算利息了。再密下去，也只是在 2.71828 後面多幾個小數位。' },
    init: () => ({ kind: 'interest', step: 0, base: 0 }),
    apply(state, op) {
      const s = { kind: state.kind, step: state.step, base: state.base };
      if (op === 'start') return { kind: 'interest', step: 0, base: 0 };
      if (op === 'more') {
        if (s.kind !== 'interest') return { ...s, kind: 'interest' };
        return s.step === TIMES.length - 1 ? { ...s, error: 'closest' } : { ...s, step: s.step + 1 };
      }
      if (s.kind !== 'slope') return { ...s, kind: 'slope' };
      return { ...s, base: (s.base + 1) % BASES.length };
    },
    label(op, s) {
      if (s.kind === 'interest') {
        const n = TIMES[s.step];
        return `${EVERY[s.step]}算一次利息，一年算 ${n} 次\n(1 + 1/${n}) 連乘 ${n} 次 = ${round(grown(n), 5)} 倍\n算得越密，越靠近 2.71828…`;
      }
      const { name, a } = BASES[s.base]; const k = Math.log(a);
      const head = a === Math.E ? '底是 e：斜率永遠等於高度' : `底是 ${name}：斜率永遠是高度的 ${round(k, 3)} 倍`;
      return `${head}\nx = 0：高度 1，斜率 ${round(k, 3)}\nx = 1：高度 ${round(a, 3)}，斜率 ${round(a * k, 3)}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '銀行年利率 100%，一年算一次利息，1 元變 2 元。改成每半年算一次、每個月算一次、每一秒算一次，錢會變成無限多嗎？',
    summary: '不會變成無限多。年利率 100%，一年算一次是 2 倍，每個月算是 2.613 倍，每天算是 2.7146 倍，每一秒都算也只到 2.71828… 倍，這個上限就是常數 e。以 e 為底的指數函數有一個別的函數沒有的性質：它成長的速度剛好等於它現在的大小，所以微分之後還是自己。下次看到「成長的速度跟現在的大小成正比」的東西，利息、人口、傳染病剛開始擴散的時候，就知道背後是 e 的幾次方。',
    review: [
      { text: '微分公式那一頁提過：$2^x$ 是底固定、次方在變的指數函數，不能用次方的公式。', see: 'differentiation_rules' },
      '先想想看：回到極限來算。$\\dfrac{2^{x+h} - 2^x}{h} = 2^x \\cdot \\dfrac{2^h - 1}{h}$，前面的 $2^x$ 跟 $h$ 無關；後面那一塊在 $h$ 靠近 0 的時候靠向 0.693…。換成 $3^x$，同一塊靠向 1.099…。一個比 1 小，一個比 1 大，那有沒有一個介於 2 和 3 之間的底，讓這個數剛好是 1？',
      { quote: '這一頁要學會的事：有一個數 e ≈ 2.718，以它為底的指數函數微分之後還是自己；其他指數函數和對數的微分，都從它來。' },
    ],
    frames: ['start', 'more', 'more', 'more', 'base', 'base', 'base'],
    concept: [
      '先看開頭的利息。年利率 100%、一年算 $n$ 次，每次的利率是 $\\dfrac{1}{n}$，一年下來乘了 $n$ 次：$\\left(1 + \\dfrac{1}{n}\\right)^n$。$n$ 越大這個數越大，但越長越慢，最後靠向一個固定的數，叫常數 $e$：$e = \\displaystyle\\lim_{n \\to \\infty}\\left(1 + \\dfrac{1}{n}\\right)^n \\approx 2.71828$。它跟圓周率一樣是寫不完的小數，也跟圓周率一樣是一個固定的數。',
      '每一瞬間都在算利息，叫連續複利。年利率是 $r$、存 $t$ 年，本金會變成 $e^{rt}$ 倍。意思是：錢隨時都照「現在有多少」的比例在長。',
      '$e^x$ 最特別的地方：$(e^x)\' = e^x$，微分之後還是自己。圖上的意思是，曲線上每一點的高度是多少，那一點的切線斜率就是多少。複習裡要找的那個底就是 $e$。',
      '其他的底多乘一個常數：$(a^x)\' = a^x \\ln a$。$\\ln a$ 是自然對數（natural logarithm），也就是以 $e$ 為底的對數：$e$ 的幾次方會等於 $a$。$\\ln 2 \\approx 0.693$、$\\ln 3 \\approx 1.099$，就是複習裡那兩個數；$\\ln e = 1$，所以底是 $e$ 的時候不用多乘。',
      { text: '這條公式是連鎖律算出來的：$a = e^{\\ln a}$，所以 $a^x = e^{x \\ln a}$。外面是 $e^u$，微分還是 $e^u$；裡面 $u = x \\ln a$ 的導數是 $\\ln a$。相乘得到 $a^x \\ln a$。同樣的做法，$(e^{kx})\' = k\\,e^{kx}$。', see: 'chain_rule' },
      '對數的微分：$(\\ln x)\' = \\dfrac{1}{x}$（$x > 0$）。$\\ln x$ 和 $e^x$ 是互相抵消的一對函數，一個長得越來越快，另一個長得越來越慢：$x$ 越大，$\\ln x$ 的斜率 $\\dfrac{1}{x}$ 越小。',
    ],
    traps: [
      { wrong: '利息算得夠密，錢就可以變成無限多', right: '算得越密確實越多，但多出來的越來越少。年利率 100% 的時候，上限是 $e \\approx 2.718$ 倍。' },
      { wrong: '$e$ 是一個未知數，像 $x$ 一樣', right: '$e$ 是一個固定的數，大約是 2.71828，跟圓周率 $\\pi$ 一樣有自己的符號。' },
      { wrong: '$e^x$ 用次方的公式微分，得到 $x\\,e^{x-1}$', right: '次方的公式只管「底是 $x$、次方是固定的數」。$e^x$ 的次方在變，它的導數就是 $e^x$。' },
      { wrong: '指數函數微分都是自己，所以 $(2^x)\' = 2^x$', right: '只有底是 $e$ 的時候才是自己。其他的底要多乘 $\\ln a$：$(2^x)\' = 2^x \\ln 2 \\approx 0.693 \\times 2^x$。' },
      { wrong: '$\\log$ 不寫底，就是以 10 為底', right: '要看是哪個領域。高中數學的 $\\log$ 通常以 10 為底，演算法分析的 $\\log n$ 多半以 2 為底，微積分和機器學習的書裡 $\\log$ 常常指 $\\ln$。讀到的時候先確認底是誰。' },
    ],
    examples: [
      { title: '例題 1：開頭的利息。年利率 100%，存 1 元，一年算 $n$ 次利息。一年後有多少？',
        steps: [
          { line: '$n = 1:\\ (1 + 1)^1 = 2$', why: '一年算一次：年底一次拿到 100% 的利息。' },
          { line: '$n = 2:\\ \\left(1 + \\dfrac{1}{2}\\right)^2 = 2.25$', why: '半年算一次：每次 50%，但第二次的利息連第一次的利息一起算。' },
          { line: '$n = 12:\\ \\left(1 + \\dfrac{1}{12}\\right)^{12} \\approx 2.613$', why: '每個月算一次。' },
          { line: '$\\displaystyle\\lim_{n \\to \\infty}\\left(1 + \\dfrac{1}{n}\\right)^n = e \\approx 2.718$', why: '算得越密越多，但增加得越來越慢，靠向 $e$。' },
        ],
        answer: '不會變成無限多。每一秒都算，一年後也只有大約 2.718 元。' },
      { title: '例題 2：變化。年利率 5% 的連續複利，存 $t$ 年後本金變成 $A(t) = e^{0.05t}$ 倍。存 10 年變成幾倍？這時候它長得多快？',
        steps: [
          { line: '$A(10) = e^{0.5} \\approx 1.649$', why: '代入 $t = 10$。' },
          { line: '$A\'(t) = 0.05\\,e^{0.05t}$', why: '連鎖律：外面 $e^u$ 微分還是 $e^u$，裡面 $0.05t$ 的導數是 0.05。' },
          { line: '$A\'(t) = 0.05 \\times A(t)$', why: '成長的速度永遠是「現在的金額」的 5%。這就是連續複利的意思。' },
        ],
        answer: '10 年後大約是 1.649 倍；那時候每年成長的速度是當下金額的 5%，也就是大約 0.082 倍本金。' },
      { title: '例題 3：對數配連鎖律。$f(x) = \\ln(x^2 + 1)$，求 $f\'(x)$。',
        steps: [
          { line: '$u = x^2 + 1,\\quad y = \\ln u$', why: '分出裡面和外面。' },
          { line: '$\\dfrac{dy}{du} = \\dfrac{1}{u},\\quad \\dfrac{du}{dx} = 2x$', why: '外面用對數的微分，裡面用次方的公式。' },
          { line: '$f\'(x) = \\dfrac{1}{x^2 + 1} \\times 2x = \\dfrac{2x}{x^2 + 1}$', why: '相乘，把 $u$ 換回來。' },
        ],
        answer: '$f\'(x) = \\dfrac{2x}{x^2 + 1}$。' },
      { title: '例題 4：反過來問。年利率 100% 的連續複利，存多久錢會變成兩倍？',
        steps: [
          { line: '$e^t = 2$', why: '存 $t$ 年變成 $e^t$ 倍，要它等於 2。' },
          { line: '$t = \\ln 2 \\approx 0.693$', why: '自然對數的意思就是「$e$ 的幾次方等於它」。' },
        ],
        answer: '大約 0.693 年，也就是 8 個多月。複習裡那個 0.693 又出現了：它是 $\\ln 2$。' },
    ],
    tryit: [
      { extends: 'review', prompt: '複習裡用極限算到一半的 $f(x) = 2^x$。它的導函數 $f\'(x)$ 是哪一個？',
        options: ['$x \\cdot 2^{x-1}$', '$2^x$', '$2^x \\ln 2$', '$\\ln 2$'], answer: 2,
        why: [
          '這是次方的公式，只能用在底是 $x$ 的時候。$2^x$ 是次方在變。',
          '微分之後還是自己的只有 $e^x$。底是 2 要多乘一個常數。',
          '複習裡算到 $2^x$ 乘上一個靠向 0.693 的數，那個數就是 $\\ln 2$。',
          '這只是後面那個常數，前面的 $2^x$ 不見了。',
        ] },
      { prompt: '$f(x) = e^{3x}$。$f\'(x)$ 是多少？',
        options: ['$e^{3x}$', '$3e^{3x}$', '$3x\\,e^{3x-1}$', '$e^3$'], answer: 1,
        why: [
          '外面那層微對了，但裡面 $3x$ 的導數 3 還沒乘上去。',
          '連鎖律：外面 $e^u$ 微分是 $e^u$，裡面 $3x$ 微分是 3，相乘得 $3e^{3x}$。',
          '這是次方的公式。$e^{3x}$ 的次方在變，不能這樣用。',
          '$e^3$ 是一個固定的數，導函數應該還是跟 $x$ 有關的函數。',
        ] },
      { prompt: '$f(x) = \\ln x$ 的圖形，在 $x = 5$ 的切線斜率是多少？',
        options: ['$\\ln 5$', '$5$', '$e^5$', '$\\dfrac{1}{5}$'], answer: 3,
        why: [
          '$\\ln 5$ 是那一點的高度（函數值），不是斜率。',
          '$(\\ln x)\' = \\dfrac{1}{x}$，$x$ 越大斜率越小，不會是 5。',
          '$e^5$ 是把 5 放進 $\\ln$ 的反函數，跟斜率無關。',
          '$(\\ln x)\' = \\dfrac{1}{x}$，代入 $x = 5$ 得 $\\dfrac{1}{5}$。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 年利率 100%，一年算 n 次利息：把 (1 + 1/n) 連乘 n 次 */
double grown(int n) {
    double money = 1;
    for (int i = 0; i < n; i++) {
        money *= 1 + 1.0 / n;
    }
    return money;
}

int main(void) {
    int times[] = {1, 12, 365, 1000000};
    /* 算得越密，一年後的錢越靠近 e */
    for (int i = 0; i < 4; i++) {
        printf("n = %d: %.5f\\n", times[i], grown(times[i]));
    }
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <initializer_list>

// 年利率 100%，一年算 n 次利息：把 (1 + 1/n) 連乘 n 次
double grown(int n) {
    double money = 1;
    for (int i = 0; i < n; i++) {
        money *= 1 + 1.0 / n;
    }
    return money;
}

int main() {
    // 算得越密，一年後的錢越靠近 e
    for (int n : {1, 12, 365, 1000000}) {
        std::printf("n = %d: %.5f\\n", n, grown(n));
    }
}
`,
      java: `public class Main {
    // 年利率 100%，一年算 n 次利息：把 (1 + 1/n) 連乘 n 次
    static double grown(int n) {
        double money = 1;
        for (int i = 0; i < n; i++) {
            money *= 1 + 1.0 / n;
        }
        return money;
    }

    public static void main(String[] args) {
        int[] times = {1, 12, 365, 1000000};
        // 算得越密，一年後的錢越靠近 e
        for (int n : times) {
            System.out.printf("n = %d: %.5f%n", n, grown(n));
        }
    }
}
`,
      python: `def grown(n):
    """年利率 100%，一年算 n 次利息：把 (1 + 1/n) 連乘 n 次"""
    money = 1
    for _ in range(n):
        money *= 1 + 1 / n
    return money


# 算得越密，一年後的錢越靠近 e
for n in (1, 12, 365, 1000000):
    print(f"n = {n}: {grown(n):.5f}")
`,
      output: 'n = 1: 2.00000\nn = 12: 2.61304\nn = 365: 2.71457\nn = 1000000: 2.71828',
    },
    uses: [
      '存款和貸款：利息會再生利息。常聽到的「72 法則」（用 72 除以年利率的百分數，估幾年會翻倍）是從這裡來的：連續複利要變成兩倍，需要的年數是 $\\ln 2 \\approx 0.693$ 除以年利率，年利率 3% 大約要 23 年。72 是每年算一次利息時方便心算的近似。',
      '會自己越長越快的東西：細菌分裂、傳染病剛開始擴散、沒有限制時的人口。共同點是「增加的速度跟現在的數量成正比」，寫成式子就是 $e$ 的幾次方。',
      '會越變越慢的東西：放射性物質的衰變、藥物在血液裡的濃度、熱咖啡和室溫的溫差。減少的速度跟現在剩下的量成正比，是 $e$ 的負幾次方，「半衰期」就是這樣算出來的。',
      '機器學習：把任意的數壓到 0 和 1 之間的 sigmoid 函數 $\\dfrac{1}{1 + e^{-x}}$、把一排分數變成機率的 softmax、衡量預測好壞的交叉熵（cross-entropy）用的 $\\ln$，底都是 $e$。原因很實際：以 $e$ 為底，微分出來的式子最乾淨。',
    ],
    sandbox,
  };

  // 函數圖。interest：橫軸是一年、縱軸是變成幾倍，藍色階梯是本利和，綠色虛線是連續複利，灰色虛線是 e。
  // slope：藍色是指數函數，x = 0 和 x = 1 兩個點各畫一段綠色的切線
  const COLOR = { curve: '#2563eb', tangent: '#15803d', guide: '#94a3b8' };
  page.draw = (kit, s) => {
    const still = { fixed: true, highlight: false };
    if (s.kind === 'interest') {
      const n = TIMES[s.step];
      return kit.board({ box: [-0.14, 3.15, 1.14, -0.4] }, (board) => {
        const line = (from, to, strokeWidth) => board.create('segment', [from, to], { strokeColor: COLOR.curve, strokeWidth, ...still });
        board.create('segment', [[0, Math.E], [1.14, Math.E]], { strokeColor: COLOR.guide, strokeWidth: 1, dash: 2, ...still });
        board.create('functiongraph', [t => Math.exp(t), 0, 1], { strokeColor: COLOR.tangent, strokeWidth: 2, dash: 2, ...still });
        // 每個月以內畫成階梯：平的一段是等利息，直的一段是算利息的那一刻。更密的階梯小到看不出來，直接畫成曲線
        if (n <= 12) {
          for (let k = 0; k < n; k += 1) {
            const before = (1 + 1 / n) ** k; const after = (1 + 1 / n) ** (k + 1);
            line([k / n, before], [(k + 1) / n, before], 3); line([(k + 1) / n, before], [(k + 1) / n, after], 2);
          }
        } else board.create('functiongraph', [t => (1 + 1 / n) ** (n * t), 0, 1], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
        board.create('point', [1, grown(n)], { name: '', size: 4, color: COLOR.curve, showInfobox: false, ...still });
      });
    }
    const { a } = BASES[s.base]; const k = Math.log(a);
    return kit.board({ box: [-1.7, 6.6, 2.2, -0.9] }, (board) => {
      board.create('functiongraph', [x => a ** x, -1.7, 2.2], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
      for (const x of [0, 1]) {
        const height = a ** x; const slope = height * k;
        board.create('segment', [[x - 0.7, height - 0.7 * slope], [x + 0.7, height + 0.7 * slope]], { strokeColor: COLOR.tangent, strokeWidth: 2, dash: 2, ...still });
        board.create('point', [x, height], { name: '', size: 4, color: COLOR.curve, showInfobox: false, ...still });
      }
    });
  };

  page.math = { TIMES, EVERY, BASES, grown };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'exponential', page);
})(typeof window !== 'undefined' ? window : globalThis);
