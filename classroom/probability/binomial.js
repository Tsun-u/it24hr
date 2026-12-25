// classroom/probability/binomial.js — 機率統計小教室「二項分布」這一頁：講義內容、換投幾球和命中率看長條圖怎麼變的沙盒（寫法見 classroom-handout skill）
(function (root) {
  const SHOTS = [5, 10, 20, 40];                       // 可以選的投球數
  const RATES = { p3: 0.3, p5: 0.5, p7: 0.7 };         // 可以選的命中率
  // n 取 k 的組合數：n 次裡挑 k 次成功，有幾種順序
  const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i += 1) c = c * (n - i) / (i + 1); return c; };
  // 二項分布：投 n 球、每球命中率 p，剛好進 k 球的機率
  const chance = (n, p, k) => choose(n, k) * p ** k * (1 - p) ** (n - k);
  const shape = (s) => {
    const n = SHOTS[s.shots]; const p = RATES[s.rate];
    const bars = Array.from({ length: n + 1 }, (_, k) => chance(n, p, k));
    const best = bars.indexOf(Math.max(...bars));
    return { n, p, bars, best, mean: n * p, sd: Math.sqrt(n * p * (1 - p)) };
  };
  const num = (x, digits = 3) => String(Number(x.toFixed(digits)) + 0);

  const sandbox = {
    hint: '先換命中率，看最高的長條移到哪裡；再多投幾球，看整體的形狀怎麼變。',
    ops: [{ op: 'more', label: '多投幾球' }, { op: 'fewer', label: '少投幾球' }, { op: 'p3', label: '命中率三成' }, { op: 'p5', label: '命中率五成' }, { op: 'p7', label: '命中率七成' }],
    errors: { edge: '圖只準備了投 5、10、20、40 球這四種。' },
    init: () => ({ shots: 1, rate: 'p7' }),
    apply(state, op) {
      const s = { shots: state.shots, rate: state.rate };
      if (op === 'start') return { shots: 1, rate: 'p7' };
      if (RATES[op]) return { ...s, rate: op };
      const next = s.shots + (op === 'more' ? 1 : -1);
      return SHOTS[next] === undefined ? { ...s, error: 'edge' } : { ...s, shots: next };
    },
    label(op, s) {
      const { n, p, bars, best, mean, sd } = shape(s);
      return `投 ${n} 球，每球命中率 ${p}\n最可能進 ${best} 球，機率 ${num(bars[best])}\n平均進 ${n} × ${p} = ${num(mean, 2)} 球，標準差 ${num(sd, 2)} 球`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '一位罰球命中率七成的球員，連投十球。「剛好」進七球的機率有多高？',
    summary: '大約是 27%，四次裡只有一次多一點。命中率七成說的是長期的比例，投十球最可能進七球沒錯，但進六球、八球也很常見，剛好七球並不是十拿九穩。算法是兩個數相乘：進七球的順序有 120 種，每一種特定順序的機率是七個 0.7 和三個 0.3 相乘。同一件事獨立重複很多次、數成功幾次，就是二項分布。下次聽到「成功率幾成」，可以想想：做十次，剛好那麼多次成功的機會其實不到三成。',
    review: [
      { text: '條件機率那一頁說過：互相獨立的事要同時發生，機率是各自的機率相乘。', see: 'conditional' },
      { text: '先想想看：十球裡「前七球都進、後三球都沒進」這個特定的順序，機率是七個 0.7 和三個 0.3 乘在一起。可是剛好進七球，不一定要是前七球。進的是哪七球，一共有幾種不同的排法？', see: 'discrete/counting' },
      { quote: '這一頁要學會的事：同一件事獨立重複 n 次，剛好成功 k 次的機率，是「有幾種順序」乘上「每一種順序的機率」。這個分布叫二項分布。' },
    ],
    frames: ['start', 'p5', 'p3', 'p7', 'more', 'more'],
    concept: [
      '先看一次。結果只有兩種（成功、失敗），成功的機率是固定的 $p$，這樣的一次試驗叫伯努利試驗（Bernoulli trial）。投一球進或不進、丟一次硬幣正或反、一件產品良品或不良品，都是。',
      '把同一個伯努利試驗獨立地做 $n$ 次，數一共成功幾次，這個次數 $X$ 的分布叫二項分布（binomial distribution）。需要兩個數就能確定它：做幾次 $n$、每次成功的機率 $p$。',
      { text: '剛好成功 $k$ 次的機率是 $P(X = k) = C^n_k\\, p^k (1 - p)^{n - k}$。後面的 $p^k (1 - p)^{n-k}$ 是「某一種特定順序」的機率：$k$ 次成功、$n - k$ 次失敗。前面的 $C^n_k$ 是組合數，從 $n$ 次裡挑出哪 $k$ 次成功，有幾種挑法。', see: 'discrete/counting' },
      { text: '二項分布的期望值是 $np$，變異數是 $np(1 - p)$。道理很直接：每一次的成功次數（1 或 0）期望值是 $p$、變異數是 $p(1 - p)$，$n$ 次獨立的加起來，期望值和變異數都直接相加。', see: 'variance' },
      '看圖的形狀：最高的長條在 $np$ 附近；$p$ 是 0.5 的時候左右對稱，$p$ 偏大或偏小就往一邊歪。$n$ 越大，長條越多、每一根越矮，整體越來越像一座左右對稱的鐘。這個形狀是下一頁的主角。',
      '用二項分布之前要先確認兩件事：每一次的成功機率一樣，而且各次互不影響。從袋子裡抽球不放回去、或是投籃越投越累，都不符合，算出來的數字就只是近似。',
    ],
    traps: [
      { wrong: '命中率七成，投十球就會進七球', right: '七球只是最可能的結果，機率大約 27%。進六球（約 20%）或八球（約 23%）也都很常見。' },
      { wrong: '剛好進七球的機率是 $0.7^7 \\times 0.3^3$', right: '這只是「某一種特定順序」的機率。進七球的順序有 $C^{10}_7 = 120$ 種，要再乘上 120。' },
      { wrong: '「至少進七球」和「剛好進七球」是同一個機率', right: '至少七球要把七、八、九、十球的機率加起來，大約是 65%，比剛好七球的 27% 大得多。' },
      { wrong: '只要是數成功幾次，都可以用二項分布', right: '要每次的機率一樣、各次獨立才行。抽了不放回去的時候，每抽一次機率都在變，就不是二項分布。' },
      { wrong: '次數越多，剛好落在平均值的機率越高', right: '相反。次數越多，可能的結果越多，機率被分得越散：投 10 球剛好進 7 球是 27%，投 40 球剛好進 28 球只剩 14%。靠近的是比例，不是「剛好那個數」。' },
    ],
    examples: [
      { title: '例題 1：開頭的罰球。命中率 0.7 的球員投 10 球，剛好進 7 球的機率是多少？',
        steps: [
          { line: '$C^{10}_7 = \\dfrac{10 \\times 9 \\times 8}{3 \\times 2 \\times 1} = 120$', why: '進的是哪七球，有 120 種不同的順序（等於挑哪三球沒進）。' },
          { line: '$0.7^7 \\times 0.3^3 \\approx 0.0824 \\times 0.027 \\approx 0.00222$', why: '每一種特定的順序：七次進球、三次沒進。' },
          { line: '$P(X = 7) = 120 \\times 0.7^7 \\times 0.3^3 \\approx 0.267$', why: '順序的數目，乘上每一種順序的機率。' },
        ],
        answer: '大約 0.267，也就是 27% 左右。' },
      { title: '例題 2：變化。同一位球員投 10 球，至少進 9 球的機率是多少？',
        steps: [
          { line: '$P(X = 9) = C^{10}_9 \\times 0.7^9 \\times 0.3 \\approx 0.121$', why: '「至少 9 球」是 9 球或 10 球，分開算。$C^{10}_9 = 10$。' },
          { line: '$P(X = 10) = 0.7^{10} \\approx 0.028$', why: '十球全進只有一種順序。' },
          { line: '$P(X \\ge 9) \\approx 0.121 + 0.028 = 0.149$', why: '兩種情況不會同時發生，機率相加。' },
        ],
        answer: '大約 0.149。命中率七成的球員，十球進九球以上大約七次才有一次。' },
      { title: '例題 3：期望值和標準差。這位球員投 10 球，平均進幾球？標準差是多少？',
        steps: [
          { line: '$E(X) = np = 10 \\times 0.7 = 7$', why: '二項分布的期望值。' },
          { line: '$\\mathrm{Var}(X) = np(1 - p) = 10 \\times 0.7 \\times 0.3 = 2.1$', why: '二項分布的變異數。' },
          { line: '$\\sigma = \\sqrt{2.1} \\approx 1.45$', why: '開根號。' },
        ],
        answer: '平均進 7 球，標準差大約 1.45 球。所以進 6 到 8 球都算正常的表現。' },
      { title: '例題 4：反過來問。公平的硬幣至少要丟幾次，「至少出現一次正面」的機率才會超過 0.99？',
        steps: [
          { line: '$P(\\text{至少一次正面}) = 1 - 0.5^n$', why: '改算沒發生：$n$ 次全是反面的機率是 $0.5^n$。' },
          { line: '$1 - 0.5^n > 0.99 \\ \\Rightarrow\\ 0.5^n < 0.01$', why: '整理一下。' },
          { line: '$0.5^6 \\approx 0.0156,\\quad 0.5^7 \\approx 0.0078$', why: '一個一個試：6 次還不夠，7 次就夠了。' },
        ],
        answer: '至少 7 次。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同一位命中率 0.7 的球員，這次只投 5 球。剛好進 3 球的機率大約是多少？',
        options: ['大約 0.031', '大約 0.6', '大約 0.309', '大約 0.7'], answer: 2,
        why: [
          '這是 $0.7^3 \\times 0.3^2$，只算了一種特定的順序。進 3 球的順序有 $C^5_3 = 10$ 種。',
          '0.6 是進球的比例 $\\dfrac{3}{5}$，不是機率。',
          '$C^5_3 \\times 0.7^3 \\times 0.3^2 = 10 \\times 0.343 \\times 0.09 \\approx 0.309$。',
          '0.7 是投一球會進的機率。',
        ] },
      { prompt: '一份 20 題的四選一選擇題，全部用猜的。平均會猜對幾題？',
        options: ['10 題', '5 題', '4 題', '8 題'], answer: 1,
        why: [
          '這是每題猜對機率一半的時候。四選一猜對的機率是 0.25。',
          '$n = 20$、$p = 0.25$，期望值是 $np = 5$ 題。',
          '4 是選項的數目，不是期望值。',
          '期望值是題數乘上猜對的機率：$20 \\times 0.25$。',
        ] },
      { prompt: '下面哪一個「成功次數」不能用二項分布算？',
        options: ['丟 20 次硬幣，正面的次數', '每一件不良率都是 2% 的產品，檢查 50 件，不良品的件數', '一份 10 題的是非題全部用猜的，猜對的題數', '袋子裡有 3 顆紅球、7 顆白球，抽 4 顆不放回去，紅球的顆數'], answer: 3,
        why: [
          '每次正面的機率都是 0.5，各次獨立，可以用。',
          '每件的機率一樣、互不影響，可以用。',
          '每題猜對的機率都是 0.5，各題獨立，可以用。',
          '不放回去的時候，抽到紅球的機率每抽一次都在變，各次也不獨立，不是二項分布。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 投 n 球、每球命中率 p，剛好進 k 球的機率 */
double chance(int n, double p, int k) {
    double result = 1;
    /* 組合數：n 球裡挑 k 球進，有幾種順序 */
    for (int i = 0; i < k; i++) {
        result = result * (n - i) / (i + 1);
    }
    /* 每一種順序的機率：k 次進、n - k 次沒進 */
    for (int i = 0; i < k; i++) {
        result *= p;
    }
    for (int i = 0; i < n - k; i++) {
        result *= 1 - p;
    }
    return result;
}

int main(void) {
    printf("P(X = 7) = %.3f\\n", chance(10, 0.7, 7));
    printf("P(X >= 9) = %.3f\\n", chance(10, 0.7, 9) + chance(10, 0.7, 10));
    /* 期望值：每一種球數乘上它的機率，加起來 */
    double mean = 0;
    for (int k = 0; k <= 10; k++) {
        mean += k * chance(10, 0.7, k);
    }
    printf("mean = %.2f\\n", mean);
    return 0;
}
`,
      cpp: `#include <cstdio>

// 投 n 球、每球命中率 p，剛好進 k 球的機率
double chance(int n, double p, int k) {
    double result = 1;
    // 組合數：n 球裡挑 k 球進，有幾種順序
    for (int i = 0; i < k; i++) {
        result = result * (n - i) / (i + 1);
    }
    // 每一種順序的機率：k 次進、n - k 次沒進
    for (int i = 0; i < k; i++) {
        result *= p;
    }
    for (int i = 0; i < n - k; i++) {
        result *= 1 - p;
    }
    return result;
}

int main() {
    std::printf("P(X = 7) = %.3f\\n", chance(10, 0.7, 7));
    std::printf("P(X >= 9) = %.3f\\n", chance(10, 0.7, 9) + chance(10, 0.7, 10));
    // 期望值：每一種球數乘上它的機率，加起來
    double mean = 0;
    for (int k = 0; k <= 10; k++) {
        mean += k * chance(10, 0.7, k);
    }
    std::printf("mean = %.2f\\n", mean);
}
`,
      java: `public class Main {
    // 投 n 球、每球命中率 p，剛好進 k 球的機率
    static double chance(int n, double p, int k) {
        double result = 1;
        // 組合數：n 球裡挑 k 球進，有幾種順序
        for (int i = 0; i < k; i++) {
            result = result * (n - i) / (i + 1);
        }
        // 每一種順序的機率：k 次進、n - k 次沒進
        for (int i = 0; i < k; i++) {
            result *= p;
        }
        for (int i = 0; i < n - k; i++) {
            result *= 1 - p;
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.printf("P(X = 7) = %.3f%n", chance(10, 0.7, 7));
        System.out.printf("P(X >= 9) = %.3f%n", chance(10, 0.7, 9) + chance(10, 0.7, 10));
        // 期望值：每一種球數乘上它的機率，加起來
        double mean = 0;
        for (int k = 0; k <= 10; k++) {
            mean += k * chance(10, 0.7, k);
        }
        System.out.printf("mean = %.2f%n", mean);
    }
}
`,
      python: `def chance(n, p, k):
    """投 n 球、每球命中率 p，剛好進 k 球的機率"""
    result = 1
    # 組合數：n 球裡挑 k 球進，有幾種順序
    for i in range(k):
        result = result * (n - i) / (i + 1)
    # 每一種順序的機率：k 次進、n - k 次沒進
    for _ in range(k):
        result *= p
    for _ in range(n - k):
        result *= 1 - p
    return result


print(f"P(X = 7) = {chance(10, 0.7, 7):.3f}")
print(f"P(X >= 9) = {chance(10, 0.7, 9) + chance(10, 0.7, 10):.3f}")
# 期望值：每一種球數乘上它的機率，加起來
mean = 0
for k in range(11):
    mean += k * chance(10, 0.7, k)
print(f"mean = {mean:.2f}")
`,
      output: 'P(X = 7) = 0.267\nP(X >= 9) = 0.149\nmean = 7.00',
    },
    uses: [
      '品質管制：一批貨的不良率是 2%，抽 50 件來檢查，會看到幾件不良品？抽到 3 件算不算異常？工廠的抽檢標準就是用二項分布訂的。',
      '網站的 A/B 測試：每一位訪客「點或不點」是一次伯努利試驗。一千個人裡有多少人點，是二項分布；兩個版本的差距是真的，還是只是運氣，要靠它來判斷。',
      '網路傳輸：每個封包有一點點機率在路上遺失。傳一百個封包會掉幾個、要準備重傳幾次，算的也是它。',
      '機器學習：模型在一題上答對或答錯，是一次伯努利試驗。用 100 題測出 90% 的正確率，和用一萬題測出 90%，可信的程度差很多，差在二項分布的標準差。',
    ],
    sandbox,
  };

  // 圖：橫軸是進幾球，每一根長條的高度是剛好進那麼多球的機率。最高的那一根是橘色，綠色虛線是期望值 np
  const COLOR = { bar: '#2563eb', best: '#f59e0b', mean: '#15803d' };
  page.draw = (kit, s) => {
    const { n, bars, best, mean } = shape(s);
    return kit.board({ box: [-n * 0.1 - 0.6, 0.44, n + 0.8, -0.055] }, (board) => {
      const still = { fixed: true, highlight: false };
      bars.forEach((top, k) => board.create('polygon', [[k - 0.38, 0], [k + 0.38, 0], [k + 0.38, top], [k - 0.38, top]],
        { fillColor: k === best ? COLOR.best : COLOR.bar, fillOpacity: 0.9, vertices: { visible: false, ...still }, borders: { visible: false, ...still }, ...still }));
      board.create('segment', [[mean, 0], [mean, 0.42]], { strokeColor: COLOR.mean, strokeWidth: 2, dash: 2, ...still });
    });
  };

  page.math = { SHOTS, RATES, choose, chance, shape };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'binomial', page);
})(typeof window !== 'undefined' ? window : globalThis);
