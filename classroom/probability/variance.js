// classroom/probability/variance.js — 機率統計小教室「變異數與標準差」這一頁：講義內容、五份平均一樣但分散程度不同的工作的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 五份工作的月收入（萬元）：values 是可能的收入，probs 是各自的機率。平均都是 5 萬
  const JOBS = {
    fixed: { name: '固定月薪', values: [5], probs: [1] },
    mild: { name: '小幅浮動', values: [4, 6], probs: [0.5, 0.5] },
    spread: { name: '三種可能', values: [3, 5, 7], probs: [0.25, 0.5, 0.25] },
    freelance: { name: '接案', values: [2, 8], probs: [0.5, 0.5] },
    wild: { name: '全有或全無', values: [0, 10], probs: [0.5, 0.5] },
  };
  const mean = ({ values, probs }) => values.reduce((sum, x, k) => sum + x * probs[k], 0);
  // 變異數：每個值離平均的距離，平方之後照機率加權平均
  const variance = (job) => { const m = mean(job); return job.values.reduce((sum, x, k) => sum + (x - m) ** 2 * job.probs[k], 0); };
  const deviation = (job) => Math.sqrt(variance(job));
  const num = (n) => String(Number(n.toFixed(2)) + 0);
  const share = (p) => ({ 1: '一定', 0.5: '一半', 0.25: '四分之一' }[p]);

  const sandbox = {
    hint: '五份工作的平均月收入都是 5 萬，只看平均分不出來。哪一份最穩、哪一份最不穩？一份一份按，看長條分得多開，標準差就是在量這件事。',
    ops: Object.entries(JOBS).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ job: 'fixed' }),
    apply(state, op) { return { job: op === 'start' ? 'fixed' : op }; },
    label(op, s) {
      const job = JOBS[s.job]; const v = variance(job);
      const list = job.values.map((x, k) => `${x} 萬（${share(job.probs[k])}）`).join('、');
      return `${job.name}：${list}\n平均 ${num(mean(job))} 萬，離平均的距離平方再平均 = ${num(v)}\n標準差 = √${num(v)} ${Number.isInteger(deviation(job)) ? '=' : '≈'} ${num(deviation(job))} 萬`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '兩份工作平均月收入都是 5 萬。一份每個月固定領 5 萬；另一份是接案，有一半的月份只有 2 萬，另一半有 8 萬。只看平均分不出它們，差別要怎麼用一個數字說？',
    summary: '用標準差。固定月薪每個月都剛好在平均上，標準差是 0；接案的收入每個月都離平均 3 萬，標準差就是 3 萬。做法是量每一種結果離平均多遠，把距離平方之後取平均（這是變異數），再開根號回到原本的單位。期望值說的是「中心在哪裡」，標準差說的是「散得多開」。下次聽到一個平均數，平均薪資、平均報酬、平均分數，記得再問一句：標準差是多少？',
    review: [
      { text: '上一頁學了期望值：每一種結果的數值乘上機率，加起來，得到長期的平均。', see: 'expectation' },
      '先想想看：兩份工作的期望值都是 5 萬，但你大概不會覺得它們一樣。接案的那一份，每個月的收入離 5 萬有多遠？一個直接的想法是把「離平均的距離」也拿來平均。可是低的月份是 $-3$，高的月份是 $+3$，直接平均會變成 0。這個問題要怎麼解決？',
      { quote: '這一頁要學會的事：先算每一種結果離平均多遠，平方之後取平均，得到變異數；再開根號，得到標準差。它量的是結果散得多開。' },
    ],
    frames: ['fixed', 'mild', 'spread', 'freelance', 'wild'],
    concept: [
      '每一種結果減掉平均，叫離差：$x - \\mu$（$\\mu$ 是期望值，唸作 mu）。接案的兩種收入，離差是 $-3$ 和 $+3$。離差有正有負，直接取平均永遠是 0，看不出分散的程度。',
      '所以先把離差平方，讓正負都變成正的，再照機率取平均。這個數叫變異數（variance）：$\\mathrm{Var}(X) = E\\big[(X - \\mu)^2\\big] = \\sum (x - \\mu)^2 \\cdot P(X = x)$。接案的變異數是 $(-3)^2 \\times 0.5 + 3^2 \\times 0.5 = 9$。',
      '變異數的單位是原本單位的平方（萬元的平方），不好讀。把它開根號，單位就回到萬元，這個數叫標準差（standard deviation），寫成 $\\sigma$（唸作 sigma）：$\\sigma = \\sqrt{\\mathrm{Var}(X)}$。接案的標準差是 3 萬，可以讀成「收入通常離平均 3 萬左右」。',
      '算變異數有一條捷徑：$\\mathrm{Var}(X) = E(X^2) - \\mu^2$，先算「平方的期望值」，再減掉「期望值的平方」。值很多的時候這樣算比較快。',
      '把每個值都加上同一個數，整個分布只是平移，分散的程度不變；每個值都乘上 $a$ 倍，標準差也變成 $a$ 倍、變異數變成 $a^2$ 倍：$\\mathrm{Var}(aX + b) = a^2\\,\\mathrm{Var}(X)$。',
      '兩個互相獨立的量加起來，變異數可以直接相加：$\\mathrm{Var}(X + Y) = \\mathrm{Var}(X) + \\mathrm{Var}(Y)$。注意加的是變異數，不是標準差。這條規則是「不要把雞蛋放在同一個籃子」的數學版本，後面講抽樣的時候還會用到。',
    ],
    traps: [
      { wrong: '平均一樣，兩件事就差不多', right: '平均只說了中心在哪裡。固定領 5 萬和「一半 0 元、一半 10 萬」平均一樣，過起日子完全不同。' },
      { wrong: '把每個值離平均的距離直接平均，就知道分散的程度', right: '離差有正有負，直接平均一定是 0。要先平方（或取絕對值）再平均。' },
      { wrong: '變異數和標準差是同一個東西的兩種叫法', right: '標準差是變異數開根號。變異數的單位是平方過的，標準差的單位才跟原本的資料一樣，所以平常說「差多少」用的是標準差。' },
      { wrong: '兩個量加起來，標準差也直接相加', right: '獨立的時候，相加的是變異數。兩個標準差都是 3 的獨立的量加起來，標準差是 $\\sqrt{9 + 9} \\approx 4.24$，不是 6。' },
      { wrong: '標準差大就是不好', right: '標準差只是描述散得多開。對投資的人來說它是風險，對想碰運氣的人來說它也是機會。' },
    ],
    examples: [
      { title: '例題 1：開頭的兩份工作。固定月薪每個月 5 萬；接案有一半的月份 2 萬、一半 8 萬。兩份工作的標準差各是多少？',
        steps: [
          { line: '$\\mu = 2 \\times 0.5 + 8 \\times 0.5 = 5$', why: '先算接案的期望值，確認也是 5 萬。' },
          { line: '離差：$2 - 5 = -3,\\quad 8 - 5 = 3$', why: '每一種收入離平均多遠。' },
          { line: '$\\mathrm{Var}(X) = (-3)^2 \\times 0.5 + 3^2 \\times 0.5 = 9$', why: '離差平方，照機率取平均。' },
          { line: '$\\sigma = \\sqrt{9} = 3$', why: '開根號，單位回到萬元。' },
        ],
        answer: '接案的標準差是 3 萬。固定月薪只有一種結果，離差是 0，標準差也是 0。' },
      { title: '例題 2：變化。擲一顆公平的骰子，點數的變異數和標準差是多少？',
        steps: [
          { line: '$\\mu = 3.5$', why: '上一頁算過的期望值。' },
          { line: '$E(X^2) = \\dfrac{1 + 4 + 9 + 16 + 25 + 36}{6} = \\dfrac{91}{6}$', why: '用捷徑：先算平方的期望值。' },
          { line: '$\\mathrm{Var}(X) = \\dfrac{91}{6} - 3.5^2 = \\dfrac{35}{12} \\approx 2.92$', why: '減掉期望值的平方。' },
          { line: '$\\sigma = \\sqrt{\\dfrac{35}{12}} \\approx 1.71$', why: '開根號。' },
        ],
        answer: '變異數大約 2.92，標準差大約 1.71 點。' },
      { title: '例題 3：上一頁的抽抽樂。抽到的東西值 1000 元（機率 0.01）、200 元（0.09）或 10 元（0.9），期望值是 37 元。標準差是多少？',
        steps: [
          { line: '$E(X^2) = 1000^2 \\times 0.01 + 200^2 \\times 0.09 + 10^2 \\times 0.9 = 13690$', why: '值差很多的時候，用捷徑比較好算。' },
          { line: '$\\mathrm{Var}(X) = 13690 - 37^2 = 13690 - 1369 = 12321$', why: '減掉期望值的平方。' },
          { line: '$\\sigma = \\sqrt{12321} = 111$', why: '開根號。' },
        ],
        answer: '標準差是 111 元，是期望值 37 元的三倍。這表示每一次的結果離平均很遠：大多數時候是 10 元，偶爾才有一次很大的。' },
      { title: '例題 4：反過來問。一份工作有一半的月份領 $5 - d$ 萬、一半領 $5 + d$ 萬。標準差要是 2 萬，$d$ 是多少？',
        steps: [
          { line: '$\\mathrm{Var}(X) = (-d)^2 \\times 0.5 + d^2 \\times 0.5 = d^2$', why: '兩種收入的離差是 $-d$ 和 $+d$。' },
          { line: '$\\sigma = \\sqrt{d^2} = d = 2$', why: '標準差就是 $d$。' },
        ],
        answer: '$d = 2$，也就是一半的月份 3 萬、一半 7 萬。只有兩種一樣可能的結果時，標準差就是它們離平均的距離。' },
    ],
    tryit: [
      { extends: 'review', prompt: '第三份工作：四分之一的月份領 3 萬，一半的月份領 5 萬，四分之一的月份領 7 萬，平均也是 5 萬。它的標準差大約是多少？',
        options: ['0 萬', '大約 1.41 萬', '2 萬', '4 萬'], answer: 1,
        why: [
          '離差直接平均才會是 0。要先平方。',
          '變異數是 $(-2)^2 \\times 0.25 + 0^2 \\times 0.5 + 2^2 \\times 0.25 = 2$，標準差是 $\\sqrt{2} \\approx 1.41$。',
          '2 是變異數，還沒開根號（它也剛好是最遠的離差）。有一半的月份剛好在平均上，所以標準差比 2 小。',
          '4 是離差的平方，還沒有乘上機率。',
        ] },
      { prompt: '已經知道 $\\mathrm{Var}(X) = 4$。那麼 $\\mathrm{Var}(3X)$ 是多少？',
        options: ['$12$', '$7$', '$36$', '$6$'], answer: 2,
        why: [
          '乘上 3 倍的是標準差。變異數要乘上 3 的平方。',
          '這是加上 3，不是乘 3 倍。',
          '$\\mathrm{Var}(3X) = 3^2 \\times \\mathrm{Var}(X) = 9 \\times 4 = 36$。',
          '6 是 $3X$ 的標準差：原本的標準差 2 乘上 3。',
        ] },
      { prompt: '甲、乙兩個班這次考試的平均都是 70 分。甲班的標準差是 5 分，乙班是 15 分。下面哪一個說法是對的？',
        options: ['乙班考得比較好', '甲班考得比較好', '兩班的成績分布差不多', '乙班的分數比較分散，高分和低分的人都比較多'], answer: 3,
        why: [
          '兩班平均一樣。標準差不是在比誰考得好。',
          '兩班平均一樣。標準差不是在比誰考得好。',
          '平均一樣，但分散的程度差了三倍。',
          '標準差大，代表分數離平均比較遠：乙班考很高和考很低的人都比甲班多。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

/* 印出一個分布的期望值和標準差：values 是可能的值，probs 是各自的機率 */
void describe(const char *name, const double values[], const double probs[], int n) {
    double mean = 0;
    for (int i = 0; i < n; i++) {
        mean += values[i] * probs[i];
    }
    double variance = 0;
    for (int i = 0; i < n; i++) {
        /* 離平均的距離，平方之後照機率加權 */
        variance += (values[i] - mean) * (values[i] - mean) * probs[i];
    }
    printf("%s: mean %.2f, sd %.2f\\n", name, mean, sqrt(variance));
}

int main(void) {
    double fixed[] = {5}, sure[] = {1};
    double freelance[] = {2, 8}, half[] = {0.5, 0.5};
    double draw[] = {1000, 200, 10}, chance[] = {0.01, 0.09, 0.9};
    describe("fixed", fixed, sure, 1);
    describe("freelance", freelance, half, 2);
    describe("draw", draw, chance, 3);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <vector>

// 印出一個分布的期望值和標準差：values 是可能的值，probs 是各自的機率
void describe(const char *name, const std::vector<double> &values, const std::vector<double> &probs) {
    double mean = 0;
    for (std::size_t i = 0; i < values.size(); i++) {
        mean += values[i] * probs[i];
    }
    double variance = 0;
    for (std::size_t i = 0; i < values.size(); i++) {
        // 離平均的距離，平方之後照機率加權
        variance += (values[i] - mean) * (values[i] - mean) * probs[i];
    }
    std::printf("%s: mean %.2f, sd %.2f\\n", name, mean, std::sqrt(variance));
}

int main() {
    describe("fixed", {5}, {1});
    describe("freelance", {2, 8}, {0.5, 0.5});
    describe("draw", {1000, 200, 10}, {0.01, 0.09, 0.9});
}
`,
      java: `public class Main {
    // 印出一個分布的期望值和標準差：values 是可能的值，probs 是各自的機率
    static void describe(String name, double[] values, double[] probs) {
        double mean = 0;
        for (int i = 0; i < values.length; i++) {
            mean += values[i] * probs[i];
        }
        double variance = 0;
        for (int i = 0; i < values.length; i++) {
            // 離平均的距離，平方之後照機率加權
            variance += (values[i] - mean) * (values[i] - mean) * probs[i];
        }
        System.out.printf("%s: mean %.2f, sd %.2f%n", name, mean, Math.sqrt(variance));
    }

    public static void main(String[] args) {
        describe("fixed", new double[] {5}, new double[] {1});
        describe("freelance", new double[] {2, 8}, new double[] {0.5, 0.5});
        describe("draw", new double[] {1000, 200, 10}, new double[] {0.01, 0.09, 0.9});
    }
}
`,
      python: `import math


def describe(name, values, probs):
    """印出一個分布的期望值和標準差：values 是可能的值，probs 是各自的機率"""
    mean = 0
    for value, prob in zip(values, probs):
        mean += value * prob
    variance = 0
    for value, prob in zip(values, probs):
        # 離平均的距離，平方之後照機率加權
        variance += (value - mean) * (value - mean) * prob
    print(f"{name}: mean {mean:.2f}, sd {math.sqrt(variance):.2f}")


describe("fixed", [5], [1])
describe("freelance", [2, 8], [0.5, 0.5])
describe("draw", [1000, 200, 10], [0.01, 0.09, 0.9])
`,
      output: 'fixed: mean 5.00, sd 0.00\nfreelance: mean 5.00, sd 3.00\ndraw: mean 37.00, sd 111.00',
    },
    uses: [
      '投資：兩檔基金的平均報酬一樣，報酬忽高忽低的那一檔標準差大。財經新聞說的「波動」「風險」，量的常常就是報酬的標準差。',
      '品質管制：工廠做的螺絲長度平均剛好 10 公釐還不夠，還要每一顆都很接近 10 公釐，也就是標準差要小。',
      '看懂成績：同樣比平均高 10 分，在標準差 5 分的考試裡是很突出的成績，在標準差 20 分的考試裡就很普通。把「離平均幾分」除以標準差，才能跨不同的考試比較。',
      '機器學習：訓練之前常常先把每一項資料「減掉平均、除以標準差」，讓身高（一百多公分）和體重（幾十公斤）這些單位不同的數字變成差不多的大小，模型才不會只看數字大的那一項。',
    ],
    sandbox,
  };

  // 圖：橫軸是月收入（萬元），每一根藍色長條是一種可能的收入，高度是它的機率。綠色虛線是平均，淡橘色的範圍是平均左右各一個標準差
  const COLOR = { bar: '#2563eb', mean: '#15803d', band: '#f6b26b' };
  page.draw = (kit, s) => kit.board({ box: [-1.6, 1.18, 11.6, -0.16] }, (board) => {
    const still = { fixed: true, highlight: false };
    const job = JOBS[s.job]; const m = mean(job); const sd = deviation(job);
    const block = (x0, x1, top, fillColor, fillOpacity) => board.create('polygon', [[x0, 0], [x1, 0], [x1, top], [x0, top]],
      { fillColor, fillOpacity, vertices: { visible: false, ...still }, borders: { visible: false, ...still }, ...still });
    if (sd > 0) block(m - sd, m + sd, 1.1, COLOR.band, 0.3);
    job.values.forEach((x, k) => block(x - 0.3, x + 0.3, job.probs[k], COLOR.bar, 0.9));
    board.create('segment', [[m, 0], [m, 1.1]], { strokeColor: COLOR.mean, strokeWidth: 2, dash: 2, ...still });
  });

  page.math = { JOBS, mean, variance, deviation };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'variance', page);
})(typeof window !== 'undefined' ? window : globalThis);
