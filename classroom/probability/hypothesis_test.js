// classroom/probability/hypothesis_test.js — 機率統計小教室「假設檢定與 p 值」這一頁：講義內容、公平硬幣丟 20 次的分布上標出「跟看到的一樣偏或更偏」的沙盒（寫法見 classroom-handout skill）
(function (root) {
  const TOSSES = 20;      // 丟幾次
  const ALPHA = 0.05;     // 顯著水準
  const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i += 1) c = c * (n - i) / (i + 1); return c; };
  // 硬幣是公平的時候，丟 TOSSES 次剛好出現 k 次正面的機率
  const fair = (k) => choose(TOSSES, k) / 2 ** TOSSES;
  // 這個正面次數「偏了多少」：離一半（10 次）幾次
  const lean = (heads) => Math.abs(heads - TOSSES / 2);
  // p 值（雙邊）：硬幣公平的時候，結果偏得跟 heads 一樣多或更多的機率，往正面偏、往反面偏都算
  const pValue = (heads) => { let p = 0; for (let k = 0; k <= TOSSES; k += 1) if (lean(k) >= lean(heads)) p += fair(k); return Math.min(p, 1); };
  const num = (n) => (n < 0.001 ? 'p 不到 0.001' : `p ≈ ${Number(n.toFixed(3)) + 0}`);   // 很小的時候不寫成 0

  const sandbox = {
    hint: '按「正面少一次」「正面多一次」換看到的結果，看橘色的部分（一樣偏或更偏的結果）佔多少。',
    ops: [{ op: 'fewer', label: '正面少一次' }, { op: 'more', label: '正面多一次' }],
    errors: { edge: '這個沙盒只看正面 10 到 20 次。往反面偏的情況是對稱的，機率一樣。' },
    init: () => ({ heads: 15 }),
    apply(state, op) {
      if (op === 'start') return { heads: 15 };
      const heads = Array.isArray(op) ? op[1] : state.heads + (op === 'more' ? 1 : -1);   // ['heads', k] 直接換成 k 次（分格圖用）
      return heads < TOSSES / 2 || heads > TOSSES ? { heads: state.heads, error: 'edge' } : { heads };
    },
    label(op, s) {
      const p = pValue(s.heads);
      const verdict = p < ALPHA ? `比 ${ALPHA} 小：不太像運氣，懷疑硬幣不公平` : `沒有比 ${ALPHA} 小：公平的硬幣也常這樣`;
      return `丟 ${TOSSES} 次，出現 ${s.heads} 次正面\n公平的硬幣偏成這樣或更偏的機率 ${num(p)}\n${verdict}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '朋友拿出一枚硬幣跟你打賭。你先試丟 20 次，出現了 15 次正面。這枚硬幣被動過手腳，還是只是運氣？',
    summary: '先假設硬幣是公平的，再問：公平的硬幣丟 20 次，偏成 15 比 5 或更偏的機會有多大？答案大約是 4%，也就是每 25 次才會遇到一次。這個數字叫 p 值。它比一般用的門檻 5% 小，所以結論是「只靠運氣很難解釋，有理由懷疑這枚硬幣」。這不是證明，是「運氣這個解釋說不太通」；如果只出現 14 次正面，p 值是 11%，就還不能說它有問題。下次看到「研究顯示有效」「差異達到顯著」，可以問：如果其實沒有效果，光靠運氣得到這種結果的機會有多大？',
    review: [
      { text: '二項分布那一頁會算：公平的硬幣丟 20 次，最可能出現 10 次正面，但 9 次、11 次、12 次也都很常見。', see: 'binomial' },
      { text: '上一頁學到：樣本的結果本來就會晃動，所以要給一個範圍。', see: 'confidence_interval' },
      '先想想看：既然公平的硬幣也不會每次都剛好 10 次正面，那出現 12 次算不算奇怪？15 次呢？18 次呢？要偏到什麼程度，你才願意說「這不是運氣」？這條線該怎麼畫？',
      { quote: '這一頁要學會的事：先假設「沒有什麼特別的事」，算出在這個假設下，看到這麼極端的結果的機率（p 值）。p 值很小，就表示「只是運氣」這個解釋說不通。' },
    ],
    frames: ['start', 'fewer', 'fewer', ['heads', 16], ['heads', 18]],
    concept: [
      '假設檢定（hypothesis testing）的第一步，是先站在「沒事」的那一邊：硬幣是公平的、新藥沒有效、兩個版本沒有差別。這個預設的立場叫虛無假設（null hypothesis），寫成 $H_0$。想要證明的那一邊（硬幣不公平）叫對立假設。',
      '第二步是問：如果 $H_0$ 是真的，得到「跟眼前一樣極端、或更極端」的結果，機率有多大？這個機率叫 p 值（p-value）。丟出 15 次正面的時候，要把 15、16、…、20 次，還有另一邊一樣偏的 5、4、…、0 次都算進來，加起來大約是 0.041。',
      'p 值很小，代表「在 $H_0$ 之下，這個結果很少見」。於是我們有兩個選擇：相信自己剛好遇到很少見的事，或是不再相信 $H_0$。事先訂好一個門檻，叫顯著水準（significance level），寫成 $\\alpha$，最常用的是 0.05。p 值比它小，就拒絕 $H_0$，說這個結果「統計上顯著」。',
      'p 值沒有比 $\\alpha$ 小的時候，結論是「證據不夠，不能拒絕 $H_0$」。這不等於證明 $H_0$ 是對的：丟 20 次出現 14 次正面，公平的硬幣常常這樣，稍微不公平的硬幣也常常這樣，分不出來。',
      '檢定會犯兩種錯。$H_0$ 明明是對的卻被拒絕（公平的硬幣被當成有問題），叫型一錯誤，也就是偽陽性，它發生的機率就是 $\\alpha$。$H_0$ 是錯的卻沒被拒絕（動過手腳的硬幣沒被抓到），叫型二錯誤。把門檻訂得越嚴，第一種越少，第二種越多。',
      { text: 'p 值是「假設 $H_0$ 為真時，看到這種資料的機率」，不是「看到這種資料之後，$H_0$ 為真的機率」。條件的方向相反，跟貝氏定理那一頁的「陽性的人有病」和「有病的人陽性」是同一種差別。', see: 'bayes' },
    ],
    traps: [
      { wrong: 'p 值是 0.04，代表硬幣公平的機率只有 4%', right: 'p 值是「如果硬幣公平，會偏成這樣的機率」。硬幣公平的機率是另一個問題，還要看這種硬幣本來有多常見，那是貝氏定理在算的。' },
      { wrong: 'p 值比 0.05 大，就證明了硬幣是公平的', right: '只能說證據不夠。丟 20 次本來就分不出「公平」和「稍微偏一點」；想分清楚，要丟更多次。' },
      { wrong: '結果「顯著」，代表效果很大、很重要', right: '顯著只是說「不太像運氣」。樣本夠大的時候，很小、沒有實際用處的差別也會顯著。要另外看差了多少。' },
      { wrong: '0.05 是一條有科學根據的界線，0.049 和 0.051 差很多', right: '0.05 只是大家習慣用的門檻。0.049 和 0.051 的證據強度幾乎一樣，不該一個叫「有效」、一個叫「無效」。' },
      { wrong: '同一批資料試很多種分析，只要有一種顯著，就是發現', right: '門檻是 0.05 的話，完全沒有效果的東西試 20 次，平均也會有 1 次「顯著」。試了很多次只報顯著的那一次，等於把運氣當成發現。' },
    ],
    examples: [
      { title: '例題 1：開頭的硬幣。丟 20 次出現 15 次正面。在 0.05 的顯著水準下，可以說它不公平嗎？',
        steps: [
          { line: '$H_0$：硬幣是公平的，正面的機率是 0.5', why: '先站在「沒事」的那一邊。' },
          { line: '$15504 + 4845 + 1140 + 190 + 20 + 1 = 21700$', why: '20 次裡挑 15、16、…、20 次是正面，各有幾種排法，加起來。' },
          { line: '$P(X \\ge 15) = \\dfrac{21700}{2^{20}} \\approx 0.0207$', why: '公平的硬幣丟 20 次，一共有 $2^{20} = 1048576$ 種一樣可能的結果。這是出現 15 次以上正面的機率。' },
          { line: 'p 值 $= 2 \\times 0.0207 \\approx 0.041$', why: '出現 5 次以下正面一樣偏，也要算進來。兩邊對稱，所以乘以 2。' },
          { line: '$0.041 < 0.05$', why: '跟事先訂好的門檻比。' },
        ],
        answer: '可以。p 值大約 0.041，比 0.05 小，拒絕「硬幣公平」的假設。這枚硬幣值得懷疑。' },
      { title: '例題 2：變化。如果丟 20 次出現的是 14 次正面呢？',
        steps: [
          { line: '$P(X \\ge 14) = \\dfrac{38760 + 21700}{1048576} \\approx 0.0577$', why: '比剛才多了「剛好 14 次」的 38760 種。' },
          { line: 'p 值 $= 2 \\times 0.0577 \\approx 0.115$', why: '兩邊都算。' },
          { line: '$0.115 > 0.05$', why: '沒有比門檻小。' },
        ],
        answer: '不能。公平的硬幣大約每 9 次就有 1 次偏成這樣，證據不夠。只差一次正面，結論就不同，可見 20 次的資料能說的很有限。' },
      { title: '例題 3：次數多的時候用常態分布。另一枚硬幣丟 100 次，出現 60 次正面。p 值大約是多少？',
        steps: [
          { line: '$\\mu = 100 \\times 0.5 = 50$', why: '在 $H_0$ 之下，正面次數是二項分布，期望值是次數乘上機率。' },
          { line: '$\\sigma = \\sqrt{100 \\times 0.5 \\times 0.5} = 5$', why: '標準差 5。次數多，形狀接近常態分布。' },
          { line: '$z = \\dfrac{60 - 50}{5} = 2$', why: '60 次比期望值多 2 個標準差。' },
          { line: 'p 值 $\\approx 1 - 0.954 = 0.046$', why: '常態分布落在左右 2 個標準差以外的比例。' },
        ],
        answer: '大約 0.046，在 0.05 的門檻下剛好算顯著。同樣是「六成正面」，丟 20 次的時候（12 次）完全不稀奇，丟 100 次就很可疑了。' },
      { title: '例題 4：反過來問。丟 20 次，至少要出現幾次正面，p 值才會小於 0.05？',
        steps: [
          { line: '14 次：p 值 $\\approx 0.115$', why: '例題 2 算過，不夠小。' },
          { line: '15 次：p 值 $\\approx 0.041$', why: '例題 1 算過，夠小了。' },
        ],
        answer: '至少 15 次（或是 5 次以下）。正面在 6 到 14 次之間，都不能拒絕「硬幣公平」。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣丟 20 次，這次只出現 5 次正面（15 次反面）。p 值是多少？能不能說硬幣不公平？',
        options: ['p 值很大，因為正面很少', 'p 值大約 0.041，可以懷疑硬幣不公平', 'p 值是 0.25，因為正面佔四分之一', '不能算，因為正面比一半少'], answer: 1,
        why: [
          '偏向反面也是偏。p 值看的是離一半多遠，不是正面多不多。',
          '5 次正面跟 15 次正面一樣偏，p 值一樣大約是 0.041，比 0.05 小。',
          '0.25 是這次正面的比例，不是 p 值。',
          '往哪一邊偏都可以檢定。兩邊是對稱的。',
        ] },
      { prompt: '一項研究比較新藥和舊藥，得到 p 值 0.03。下面哪一個解讀是對的？',
        options: ['新藥有效的機率是 97%', '新藥比舊藥好 3%', '如果兩種藥其實沒有差別，得到這麼大（或更大）差距的機率是 3%', '兩種藥沒有差別的機率是 3%'], answer: 2,
        why: [
          'p 值不是「假設為真的機率」，所以也不能用 1 去減它得到「有效的機率」。',
          'p 值是機率，不是在說效果差多少。',
          '這就是 p 值的定義：在「沒有差別」的前提下，看到這種結果的機率。',
          '這是把條件倒過來了。p 值是「沒有差別時看到這種資料」的機率。',
        ] },
      { prompt: '研究人員測試了 20 種其實完全沒有效果的保健食品，每一種都用 0.05 當顯著水準。平均會有幾種被判定為「有顯著效果」？',
        options: ['0 種，因為它們都沒有效', '5 種', '20 種', '1 種'], answer: 3,
        why: [
          '沒有效果的東西，每一次檢定還是有 5% 的機會剛好看起來有效。',
          '5 是把 5% 看成 5 種了。',
          '0.05 是每一種被誤判的機率，不是全部都會被誤判。',
          '$20 \\times 0.05 = 1$。做的檢定越多，越容易遇到純粹靠運氣的「顯著」。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 公平的硬幣丟 20 次，剛好出現 k 次正面的機率 */
double fair(int k) {
    double result = 1;
    for (int i = 0; i < k; i++) {
        result = result * (20 - i) / (i + 1);   /* 20 次裡挑 k 次的組合數 */
    }
    for (int i = 0; i < 20; i++) {
        result /= 2;                            /* 每一種順序的機率是 2 的 20 次方分之一 */
    }
    return result;
}

/* p 值：公平的硬幣偏得跟 heads 次正面一樣多或更多的機率，兩邊都算 */
double p_value(int heads) {
    int lean = heads > 10 ? heads - 10 : 10 - heads;
    double p = 0;
    for (int k = 0; k <= 20; k++) {
        int other = k > 10 ? k - 10 : 10 - k;
        if (other >= lean) {
            p += fair(k);
        }
    }
    return p;
}

int main(void) {
    for (int heads = 13; heads <= 16; heads++) {
        printf("%d heads: p = %.3f\\n", heads, p_value(heads));
    }
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <cstdlib>

// 公平的硬幣丟 20 次，剛好出現 k 次正面的機率
double fair(int k) {
    double result = 1;
    for (int i = 0; i < k; i++) {
        result = result * (20 - i) / (i + 1);   // 20 次裡挑 k 次的組合數
    }
    for (int i = 0; i < 20; i++) {
        result /= 2;                            // 每一種順序的機率是 2 的 20 次方分之一
    }
    return result;
}

// p 值：公平的硬幣偏得跟 heads 次正面一樣多或更多的機率，兩邊都算
double p_value(int heads) {
    double p = 0;
    for (int k = 0; k <= 20; k++) {
        if (std::abs(k - 10) >= std::abs(heads - 10)) {
            p += fair(k);
        }
    }
    return p;
}

int main() {
    for (int heads = 13; heads <= 16; heads++) {
        std::printf("%d heads: p = %.3f\\n", heads, p_value(heads));
    }
}
`,
      java: `public class Main {
    // 公平的硬幣丟 20 次，剛好出現 k 次正面的機率
    static double fair(int k) {
        double result = 1;
        for (int i = 0; i < k; i++) {
            result = result * (20 - i) / (i + 1);   // 20 次裡挑 k 次的組合數
        }
        for (int i = 0; i < 20; i++) {
            result /= 2;                            // 每一種順序的機率是 2 的 20 次方分之一
        }
        return result;
    }

    // p 值：公平的硬幣偏得跟 heads 次正面一樣多或更多的機率，兩邊都算
    static double pValue(int heads) {
        double p = 0;
        for (int k = 0; k <= 20; k++) {
            if (Math.abs(k - 10) >= Math.abs(heads - 10)) {
                p += fair(k);
            }
        }
        return p;
    }

    public static void main(String[] args) {
        for (int heads = 13; heads <= 16; heads++) {
            System.out.printf("%d heads: p = %.3f%n", heads, pValue(heads));
        }
    }
}
`,
      python: `def fair(k):
    """公平的硬幣丟 20 次，剛好出現 k 次正面的機率"""
    result = 1
    for i in range(k):
        result = result * (20 - i) / (i + 1)   # 20 次裡挑 k 次的組合數
    for _ in range(20):
        result /= 2                            # 每一種順序的機率是 2 的 20 次方分之一
    return result


def p_value(heads):
    """p 值：公平的硬幣偏得跟 heads 次正面一樣多或更多的機率，兩邊都算"""
    p = 0
    for k in range(21):
        if abs(k - 10) >= abs(heads - 10):
            p += fair(k)
    return p


for heads in range(13, 17):
    print(f"{heads} heads: p = {p_value(heads):.3f}")
`,
      output: '13 heads: p = 0.263\n14 heads: p = 0.115\n15 heads: p = 0.041\n16 heads: p = 0.012',
    },
    uses: [
      '新藥上市之前：把病人隨機分成吃新藥和吃安慰劑的兩組。虛無假設是「兩組沒有差別」，要 p 值夠小，才能說新藥的效果不是運氣。',
      '網站的 A/B 測試：新按鈕的點擊率高了一點，是真的比較好，還是這幾天剛好？檢定回答的就是這個問題。',
      '工廠的機器：每小時抽幾件產品量尺寸。平均偏離設定值的程度如果「只靠正常的晃動很難發生」，就停機檢查。',
      '讀科學新聞和機器學習的論文：「新方法比舊方法好 0.3 個百分點」要先問有沒有做檢定、重複跑了幾次。只跑一次的小差距，很可能換一組亂數種子就反過來了。',
    ],
    sandbox,
  };

  // 圖：公平硬幣丟 20 次，每一種正面次數的機率（藍色長條）。跟看到的結果一樣偏或更偏的那些長條塗成橘色，它們加起來就是 p 值
  const COLOR = { bar: '#93c5fd', tail: '#f59e0b', seen: '#b45309' };
  page.draw = (kit, s) => kit.board({ box: [-2.6, 0.2, 21.4, -0.026] }, (board) => {
    const still = { fixed: true, highlight: false };
    for (let k = 0; k <= TOSSES; k += 1) {
      const top = fair(k); const extreme = lean(k) >= lean(s.heads);
      board.create('polygon', [[k - 0.38, 0], [k + 0.38, 0], [k + 0.38, top], [k - 0.38, top]],
        { fillColor: extreme ? COLOR.tail : COLOR.bar, fillOpacity: 0.95, vertices: { visible: false, ...still }, borders: { visible: false, ...still }, ...still });
    }
    // 看到的結果：一個往下指的三角形
    board.create('polygon', [[s.heads, fair(s.heads) + 0.006], [s.heads - 0.5, fair(s.heads) + 0.022], [s.heads + 0.5, fair(s.heads) + 0.022]],
      { fillColor: COLOR.seen, fillOpacity: 1, vertices: { visible: false, ...still }, borders: { visible: false, ...still }, ...still });
  });

  page.math = { TOSSES, ALPHA, choose, fair, pValue };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'hypothesis_test', page);
})(typeof window !== 'undefined' ? window : globalThis);
