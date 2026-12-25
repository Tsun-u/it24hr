// classroom/probability/sampling.js — 機率統計小教室「抽樣與中央極限定理」這一頁：講義內容、重複做很多次民調（或擲很多次骰子取平均）看結果怎麼分布的沙盒（固定種子的模擬）（寫法見 classroom-handout skill）
(function (root) {
  // 模擬用的亂數：線性同餘產生器，種子固定，所以每次畫出來的圖都一樣
  const SEED = 9;
  const next = (x) => (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
  const SUPPORT = 0.4;   // 母體裡真正的支持比例
  // 六種做法：poll 是「一次民調問 size 個人，算支持的比例」，dice 是「一次擲 size 顆骰子，算點數的平均」；runs 是重複做幾次
  const SETUPS = {
    p10: { kind: 'poll', size: 10, runs: 400, name: '一次問 10 人' },
    p100: { kind: 'poll', size: 100, runs: 400, name: '一次問 100 人' },
    p1000: { kind: 'poll', size: 1000, runs: 400, name: '一次問 1000 人' },
    d1: { kind: 'dice', size: 1, runs: 2000, name: '擲 1 顆骰子' },
    d2: { kind: 'dice', size: 2, runs: 2000, name: '2 顆取平均' },
    d10: { kind: 'dice', size: 10, runs: 2000, name: '10 顆取平均' },
  };
  // 畫長條用的格子：poll 從 0 到 1、每格寬 0.02；dice 從 0.875 到 6.125、每格寬 0.25
  const BINS = { poll: { from: 0, width: 0.02, count: 51 }, dice: { from: 0.875, width: 0.25, count: 21 } };
  // 照一種做法重複 runs 次：results 是每一次的結果，mean、sd 是這些結果的平均和標準差，bars 是落在每一格的比例
  const repeat = (setup) => {
    const { kind, size, runs } = SETUPS[setup]; let x = SEED; const results = [];
    for (let r = 0; r < runs; r += 1) {
      let total = 0;
      for (let i = 0; i < size; i += 1) { x = next(x); total += kind === 'poll' ? ((x >> 16) % 100 < SUPPORT * 100 ? 1 : 0) : (x >> 16) % 6 + 1; }
      results.push(total / size);
    }
    const mean = results.reduce((a, b) => a + b, 0) / runs;
    const sd = Math.sqrt(results.reduce((a, b) => a + (b - mean) ** 2, 0) / runs);
    const { from, width, count } = BINS[kind]; const bars = Array(count).fill(0);
    for (const value of results) { const k = Math.floor((value - from) / width + 1e-9); if (k >= 0 && k < count) bars[k] += 1 / runs; }
    return { kind, size, runs, results, mean, sd, bars };
  };
  // 理論上的標準差（標準誤）：母體的標準差除以根號 n
  const DICE_SD = Math.sqrt(35 / 12);
  const theory = (setup) => { const { kind, size } = SETUPS[setup]; return (kind === 'poll' ? Math.sqrt(SUPPORT * (1 - SUPPORT)) : DICE_SD) / Math.sqrt(size); };
  const num = (n, digits = 3) => String(Number(n.toFixed(digits)) + 0);

  const sandbox = {
    hint: '先比一次問 10 人、100 人、1000 人，看結果散得多開；再看擲骰子取平均，形狀怎麼變。',
    ops: Object.entries(SETUPS).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ setup: 'p10' }),
    apply(state, op) { return { setup: op === 'start' ? 'p10' : op }; },
    label(op, s) {
      const { kind, size, runs, mean, sd } = repeat(s.setup);
      if (kind === 'poll') return `一次民調問 ${size} 人，重複做 ${runs} 次\n${runs} 個結果的平均 ${num(mean)}，標準差 ${num(sd)}\n大約 95% 的結果落在 ${num(SUPPORT - 2 * theory(s.setup), 2)} 到 ${num(SUPPORT + 2 * theory(s.setup), 2)}`;
      return `一次擲 ${size} 顆骰子${size > 1 ? '取平均' : ''}，重複 ${runs} 次\n${runs} 個結果的平均 ${num(mean, 2)}，標準差 ${num(sd, 2)}\n${size === 1 ? '六種點數差不多一樣多，是平的' : '顆數越多越集中，形狀越像一座鐘'}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '全台灣兩千三百萬人，一份民調只問了一千多人，連萬分之一都不到。憑什麼說得出「大家」的想法？',
    summary: '憑的是：隨機挑出來的一千個人，算出來的比例很難離真正的比例太遠。假設全體有四成的人支持，每次隨機問一千人，做很多次，得到的結果幾乎都落在 37% 到 43% 之間。人數越多，結果越集中，集中的程度跟人數的平方根成正比；而且跟全體有多少人幾乎沒有關係，兩千三百萬人和三億人，問一千個都差不多準。真正要小心的是「怎麼挑」：挑得不隨機，問再多人也沒用。下次看到一份調查，先問兩件事：問了多少人？這些人是怎麼選出來的？',
    review: [
      { text: '二項分布那一頁算過：同一件事獨立重複很多次，成功的次數會集中在期望值附近；次數越多，圖形越像一座鐘。', see: 'binomial' },
      { text: '變異數那一頁說過：互相獨立的量加起來，變異數可以直接相加。', see: 'variance' },
      '先想想看：如果全體有四成的人支持某個政策，只隨機問 10 個人，問到 7 個人支持（七成）奇不奇怪？換成問 1000 個人，會問到 700 個人支持嗎？為什麼人一多，結果就不容易離譜？',
      { quote: '這一頁要學會的事：從一大群裡隨機抽一部分來算平均或比例，結果會落在真正的值附近；抽得越多越集中，而且這些結果的分布會接近常態分布。' },
    ],
    frames: ['p10', 'p100', 'p1000', 'd1', 'd2', 'd10'],
    concept: [
      '想了解的那一整群叫母體（population），例如全台灣的成年人。實際去問、去量的那一小部分叫樣本（sample）。從母體挑出樣本的動作叫抽樣（sampling）。每個人被挑到的機會都一樣，叫隨機抽樣，這是後面所有結論的前提。',
      '同樣的抽樣再做一次，會抽到不同的人，算出來的比例也不一樣。所以「樣本的比例」「樣本的平均」本身是會變的量。把抽樣重複很多次，這些結果堆出來的分布，叫抽樣分布。圖上的每一根長條，就是「有多少次民調得到這個結果」。',
      '抽樣分布的中心是母體真正的值；它的標準差叫標準誤（standard error），等於母體的標準差除以 $\\sqrt{n}$：$\\dfrac{\\sigma}{\\sqrt{n}}$。$n$ 是樣本有幾個。算比例的時候是 $\\sqrt{\\dfrac{p(1 - p)}{n}}$。',
      '因為是除以根號，要讓誤差變成一半，樣本要變成四倍。從 100 人加到 400 人很有幫助；從 1000 人加到 1300 人，幾乎看不出差別。這就是民調通常問一千人左右的原因。',
      '標準誤的式子裡沒有母體的人數。只要母體比樣本大很多，母體是兩千萬還是三億，同樣大小的樣本一樣準。像一鍋湯攪勻了之後，不管鍋子多大，舀一匙嚐味道就夠了。',
      { text: '中央極限定理（central limit theorem）：不管母體本身長什麼形狀，只要樣本夠大，樣本平均的分布就會接近常態分布。一顆骰子的點數是平的，兩顆的平均是三角形，十顆的平均已經是一座鐘。很多自然的量是許多小因素加起來的結果，所以到處都看得到鐘形。', see: 'normal' },
    ],
    traps: [
      { wrong: '母體的人越多，需要問的人就要越多', right: '需要問幾個人，看的是想要多準，跟母體多大幾乎無關。兩千三百萬人和三億人，都是問一千人左右，誤差就在正負 3 個百分點上下。' },
      { wrong: '問的人夠多，結果就一定準', right: '前提是隨機抽樣。只在某個網站上開放投票，來投的人跟全體不一樣，問一百萬人也只是很精確地量到了「那群人」。' },
      { wrong: '多問兩倍的人，誤差就會變成一半', right: '誤差跟人數的平方根成反比。要讓誤差變成一半，得問四倍的人。' },
      { wrong: '中央極限定理是說，資料收集得夠多，資料本身就會變成常態分布', right: '它說的是「樣本平均」的分布。收入的資料收集再多，還是右邊拖著長尾巴；變成鐘形的是「很多次抽樣算出來的平均」。' },
      { wrong: '一次民調算出來的 40%，就是全體真正的比例', right: '它是一次抽樣的結果，再做一次會得到另一個數字。真正的比例只知道「大概在它附近」，附近是多近，是下一頁的事。' },
    ],
    examples: [
      { title: '例題 1：開頭的民調。假設全體有 40% 的人支持，隨機問 1000 人。樣本比例的標準誤是多少？大約 95% 的民調結果會落在哪裡？',
        steps: [
          { line: '$\\sqrt{\\dfrac{p(1 - p)}{n}} = \\sqrt{\\dfrac{0.4 \\times 0.6}{1000}} \\approx 0.0155$', why: '比例的標準誤：每個人「支持或不支持」的變異數是 $p(1 - p)$，除以人數再開根號。' },
          { line: '$0.4 \\pm 2 \\times 0.0155 \\approx 0.4 \\pm 0.031$', why: '樣本夠大，抽樣分布接近常態分布，大約 95% 落在平均左右 2 個標準差以內。' },
        ],
        answer: '標準誤大約 0.0155。大約 95% 的民調結果會落在 37% 到 43% 之間，也就是常聽到的「正負 3 個百分點」。' },
      { title: '例題 2：變化。同樣的情況，如果只問 100 人呢？',
        steps: [
          { line: '$\\sqrt{\\dfrac{0.4 \\times 0.6}{100}} \\approx 0.049$', why: '人數變成十分之一，標準誤變成 $\\sqrt{10} \\approx 3.2$ 倍。' },
          { line: '$0.4 \\pm 2 \\times 0.049 \\approx 0.4 \\pm 0.098$', why: '同樣取左右 2 個標準差。' },
        ],
        answer: '大約 95% 的結果落在 30% 到 50% 之間。只問 100 人，「四成」和「五成」都分不清楚。' },
      { title: '例題 3：平均。一顆骰子點數的標準差大約是 1.71。一次擲 10 顆取平均，這個平均的標準差是多少？',
        steps: [
          { line: '$\\dfrac{\\sigma}{\\sqrt{n}} = \\dfrac{1.71}{\\sqrt{10}} \\approx 0.54$', why: '樣本平均的標準誤是母體的標準差除以根號 $n$。' },
          { line: '$3.5 \\pm 2 \\times 0.54 \\approx 3.5 \\pm 1.08$', why: '十顆的平均已經接近常態分布，大約 95% 落在左右 2 個標準誤以內。' },
        ],
        answer: '標準差大約 0.54。十顆的平均多半落在 2.4 到 4.6 之間，很少看到平均是 5 的情況。' },
      { title: '例題 4：反過來問。問 1000 人的誤差大約是正負 3 個百分點。想把誤差縮到正負 1.5 個百分點，要問多少人？',
        steps: [
          { line: '誤差 $\\propto \\dfrac{1}{\\sqrt{n}}$', why: '標準誤跟人數的平方根成反比。' },
          { line: '$\\sqrt{\\dfrac{n}{1000}} = 2 \\ \\Rightarrow\\ n = 4000$', why: '誤差要變成一半，根號 $n$ 要變成 2 倍，$n$ 要變成 4 倍。' },
        ],
        answer: '大約 4000 人。多花四倍的成本，只換到一半的誤差。' },
    ],
    tryit: [
      { extends: 'review', prompt: '另一個國家有三億多人，是台灣的十幾倍。那裡的民調想做到同樣的誤差（正負 3 個百分點左右），大約要隨機問多少人？',
        options: ['一萬多人，因為人口是十幾倍', '大約一千人，跟台灣差不多', '四千人，因為要四倍', '至少要問到人口的萬分之一，也就是三萬人'], answer: 1,
        why: [
          '標準誤的式子裡沒有母體的人數。人口多十幾倍，不需要多問十幾倍的人。',
          '誤差看的是樣本有幾個人，跟母體多大幾乎無關。',
          '四倍的人換來的是一半的誤差，不是用來應付比較大的母體。',
          '沒有「要問到幾分之幾」這條規則，重要的是樣本的人數和抽得夠不夠隨機。',
        ] },
      { prompt: '全體有 50% 的人支持，隨機問 400 人。樣本比例的標準誤是多少？',
        options: ['$0.5$', '$0.05$', '$0.025$', '$0.000625$'], answer: 2,
        why: [
          '0.5 是母體的比例，不是標準誤。',
          '這是只問 100 人時的標準誤。',
          '$\\sqrt{\\dfrac{0.5 \\times 0.5}{400}} = \\sqrt{0.000625} = 0.025$。',
          '這是還沒開根號的變異數。',
        ] },
      { prompt: '中央極限定理說的是哪一件事？',
        options: ['資料夠多的時候，資料本身會變成常態分布', '樣本越大，樣本平均就會剛好等於母體的平均', '所有的母體都是常態分布', '樣本夠大的時候，樣本平均的分布會接近常態分布，不管母體是什麼形狀'], answer: 3,
        why: [
          '資料本身的形狀不會變。變成鐘形的是「樣本平均」的分布。',
          '樣本平均會越來越靠近，但不會剛好相等，每次抽樣都還是有一點誤差。',
          '很多母體不是常態分布，骰子的點數就是平的。',
          '骰子的點數是平的，但十顆的平均已經很像一座鐘。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

unsigned int x = 9;   /* 亂數的種子：固定它，每次跑出來的結果都一樣 */

/* 隨機問一個人：全體有 40% 的人支持，回傳 1 是支持 */
int ask(void) {
    x = (x * 1103515245u + 12345u) & 0x7fffffffu;
    return (x >> 16) % 100 < 40;
}

/* 一次民調問 size 個人，重複做 400 次，回傳這 400 個比例的標準差 */
double spread(int size) {
    double sum = 0, squares = 0;
    for (int run = 0; run < 400; run++) {
        int yes = 0;
        for (int i = 0; i < size; i++) {
            yes += ask();
        }
        double share = (double)yes / size;
        sum += share;
        squares += share * share;
    }
    double mean = sum / 400;
    return sqrt(squares / 400 - mean * mean);
}

int main(void) {
    int sizes[] = {10, 100, 1000};
    /* 問的人越多，各次民調的結果越集中；理論值是 0.4 × 0.6 ÷ 人數再開根號 */
    for (int i = 0; i < 3; i++) {
        printf("n = %d: sd %.3f, theory %.3f\\n", sizes[i], spread(sizes[i]), sqrt(0.4 * 0.6 / sizes[i]));
    }
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <initializer_list>

unsigned int x = 9;   // 亂數的種子：固定它，每次跑出來的結果都一樣

// 隨機問一個人：全體有 40% 的人支持，回傳 1 是支持
int ask() {
    x = (x * 1103515245u + 12345u) & 0x7fffffffu;
    return (x >> 16) % 100 < 40;
}

// 一次民調問 size 個人，重複做 400 次，回傳這 400 個比例的標準差
double spread(int size) {
    double sum = 0, squares = 0;
    for (int run = 0; run < 400; run++) {
        int yes = 0;
        for (int i = 0; i < size; i++) {
            yes += ask();
        }
        double share = static_cast<double>(yes) / size;
        sum += share;
        squares += share * share;
    }
    double mean = sum / 400;
    return std::sqrt(squares / 400 - mean * mean);
}

int main() {
    // 問的人越多，各次民調的結果越集中；理論值是 0.4 × 0.6 ÷ 人數再開根號
    for (int size : {10, 100, 1000}) {
        std::printf("n = %d: sd %.3f, theory %.3f\\n", size, spread(size), std::sqrt(0.4 * 0.6 / size));
    }
}
`,
      java: `public class Main {
    static int x = 9;   // 亂數的種子：固定它，每次跑出來的結果都一樣

    // 隨機問一個人：全體有 40% 的人支持，回傳 1 是支持
    static int ask() {
        x = (x * 1103515245 + 12345) & 0x7fffffff;
        return (x >> 16) % 100 < 40 ? 1 : 0;
    }

    // 一次民調問 size 個人，重複做 400 次，回傳這 400 個比例的標準差
    static double spread(int size) {
        double sum = 0, squares = 0;
        for (int run = 0; run < 400; run++) {
            int yes = 0;
            for (int i = 0; i < size; i++) {
                yes += ask();
            }
            double share = (double) yes / size;
            sum += share;
            squares += share * share;
        }
        double mean = sum / 400;
        return Math.sqrt(squares / 400 - mean * mean);
    }

    public static void main(String[] args) {
        int[] sizes = {10, 100, 1000};
        // 問的人越多，各次民調的結果越集中；理論值是 0.4 × 0.6 ÷ 人數再開根號
        for (int size : sizes) {
            System.out.printf("n = %d: sd %.3f, theory %.3f%n", size, spread(size), Math.sqrt(0.4 * 0.6 / size));
        }
    }
}
`,
      python: `import math

x = 9   # 亂數的種子：固定它，每次跑出來的結果都一樣


def ask():
    """隨機問一個人：全體有 40% 的人支持，回傳 1 是支持"""
    global x
    x = (x * 1103515245 + 12345) & 0x7FFFFFFF
    return 1 if (x >> 16) % 100 < 40 else 0


def spread(size):
    """一次民調問 size 個人，重複做 400 次，回傳這 400 個比例的標準差"""
    total = 0
    squares = 0
    for _ in range(400):
        yes = 0
        for _ in range(size):
            yes += ask()
        share = yes / size
        total += share
        squares += share * share
    mean = total / 400
    return math.sqrt(squares / 400 - mean * mean)


# 問的人越多，各次民調的結果越集中；理論值是 0.4 × 0.6 ÷ 人數再開根號
for size in (10, 100, 1000):
    print(f"n = {size}: sd {spread(size):.3f}, theory {math.sqrt(0.4 * 0.6 / size):.3f}")
`,
      output: 'n = 10: sd 0.160, theory 0.155\nn = 100: sd 0.049, theory 0.049\nn = 1000: sd 0.016, theory 0.015',
    },
    uses: [
      '民調和收視率：問一千多人、裝一千多台記錄器，就能估計幾千萬人的情況，靠的是隨機抽樣。報導裡的「抽樣誤差」就是這一頁的標準誤乘上 2 左右。',
      '工廠抽檢：不可能把每一顆燈泡都點到壞掉來測壽命，所以每一批抽一些來測，用樣本的平均估計整批的品質。',
      '網站的 A/B 測試：把訪客隨機分成兩組看不同的版本。隨機分組的作用跟隨機抽樣一樣，讓兩組人除了看到的版本以外，其他都差不多。',
      { text: '機器學習：訓練時每一步只拿一小批資料算梯度，這一小批就是從全部資料抽出來的樣本。批次越大，估出來的梯度越穩，但穩定的程度一樣只跟批次大小的平方根成正比。', see: 'calculus/gradient_descent' },
    ],
    sandbox,
  };

  // 圖：橫軸是一次抽樣算出來的結果（民調是支持的比例，骰子是點數的平均），長條的高度是很多次抽樣裡有多少比例得到這個結果。
  // 綠色虛線是母體真正的值
  const COLOR = { bar: '#2563eb', truth: '#15803d' };
  const VIEW = { poll: { box: [-0.08, 0.6, 1.04, -0.075], truth: SUPPORT }, dice: { box: [0.4, 0.42, 6.6, -0.052], truth: 3.5 } };
  page.draw = (kit, s) => {
    const { kind, bars } = repeat(s.setup); const { from, width } = BINS[kind]; const view = VIEW[kind];
    return kit.board({ box: view.box }, (board) => {
      const still = { fixed: true, highlight: false };
      bars.forEach((top, k) => {
        if (top === 0) return;
        const left = from + k * width;
        board.create('polygon', [[left, 0], [left + width, 0], [left + width, top], [left, top]], { fillColor: COLOR.bar, fillOpacity: 0.9, vertices: { visible: false, ...still }, borders: { strokeColor: '#ffffff', strokeWidth: 0.5, ...still }, ...still });
      });
      board.create('segment', [[view.truth, 0], [view.truth, view.box[1] * 0.96]], { strokeColor: COLOR.truth, strokeWidth: 2, dash: 2, ...still });
    });
  };

  page.math = { SEED, next, SUPPORT, SETUPS, BINS, repeat, theory };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'sampling', page);
})(typeof window !== 'undefined' ? window : globalThis);
