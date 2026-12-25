// classroom/probability/normal.js — 機率統計小教室「連續分布與常態分布」這一頁：講義內容、在身高的鐘形曲線底下塗一段看面積的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的身高：平均 MEAN 公分、標準差 SD 公分的常態分布
  const MEAN = 170; const SD = 6;
  const density = (x) => Math.exp(-((x - MEAN) ** 2) / (2 * SD * SD)) / (SD * Math.sqrt(2 * Math.PI));   // 機率密度：曲線的高度
  // 標準常態分布從負無限大累積到 z 的面積（誤差函數用 Abramowitz–Stegun 的近似式，誤差小於千萬分之二）
  const below = (z) => {
    const t = 1 / (1 + 0.3275911 * Math.abs(z) / Math.SQRT2);
    const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z / 2);
    return 0.5 * (1 + (z < 0 ? -erf : erf));
  };
  // 身高落在 from～to 公分的機率（to 是 Infinity 代表「以上」）
  const between = (from, to) => (to === Infinity ? 1 : below((to - MEAN) / SD)) - below((from - MEAN) / SD);
  const RANGES = {
    narrow: { name: '170 上下半公分', from: 169.5, to: 170.5, note: '量到整數會記成 170 公分的人' },
    one: { name: '平均左右 1 個標準差', from: MEAN - SD, to: MEAN + SD, note: '平均左右 1 個標準差' },
    two: { name: '左右 2 個標準差', from: MEAN - 2 * SD, to: MEAN + 2 * SD, note: '平均左右 2 個標準差' },
    three: { name: '左右 3 個標準差', from: MEAN - 3 * SD, to: MEAN + 3 * SD, note: '平均左右 3 個標準差' },
    tall: { name: '182 公分以上', from: MEAN + 2 * SD, to: Infinity, note: '比平均高 2 個標準差以上' },
  };
  const num = (n, digits = 3) => String(Number(n.toFixed(digits)) + 0);

  const sandbox = {
    hint: '按一個範圍，看曲線底下塗起來的面積佔全部的多少。',
    ops: Object.entries(RANGES).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ range: 'narrow' }),
    apply(state, op) { return { range: op === 'start' ? 'narrow' : op }; },
    label(op, s) {
      const { from, to, note } = RANGES[s.range]; const area = between(from, to);
      const where = to === Infinity ? `身高 ${from} 公分以上` : `身高 ${from} 到 ${to} 公分`;
      return `${where}（${note}）\n曲線底下這一段的面積 ≈ ${num(area)}\n大約 ${num(area * 100, 1)}% 的人`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '學校裡有 300 個同學，身高「剛好 170 公分」的有幾個？如果尺可以量到小數點後面很多位，為什麼這個問題要改成問「169.5 到 170.5 公分之間的有幾個」？',
    summary: '量得夠精確的話，身高「剛好」170.000… 公分的人一個也沒有，每個人都會差一點點。所以連續的量不問「剛好等於」，改問「落在一段範圍裡」；機率是曲線底下那一段的面積。身高平均 170、標準差 6 的話，169.5 到 170.5 之間的面積大約是 0.066，300 個同學裡大約 20 個。這條鐘形的曲線叫常態分布：大約 68% 的人在平均左右一個標準差以內，95% 在兩個標準差以內。下次看到一個平均和一個標準差，就可以在心裡畫出這座鐘，估出大多數人落在哪裡。',
    review: [
      { text: '上一頁的最後，投的球數越多，二項分布的長條圖越像一座左右對稱的鐘。那些長條是一格一格的：進 7 球、進 8 球，中間沒有 7.5 球。', see: 'binomial' },
      '先想想看：身高、體重、時間這些量是連續的，170 和 171 之間還有無限多個可能的值。如果每一個值都分到一點機率，無限多個加起來會超過 1；如果每一個值的機率都是 0，那又要怎麼說「大部分的人在 170 公分附近」？',
      { quote: '這一頁要學會的事：連續的量用一條曲線來描述，機率是曲線底下一段範圍的面積。最常見的曲線是鐘形的常態分布，只要知道平均和標準差就能畫出來。' },
    ],
    frames: ['narrow', 'one', 'two', 'three', 'tall'],
    concept: [
      '可以取一段範圍裡任何值的隨機變數，叫連續型隨機變數。它剛好等於某一個值的機率是 0，有意義的是「落在一段範圍裡」的機率。',
      { text: '描述它的是一條曲線，叫機率密度函數（probability density function）。曲線高的地方，代表值比較常落在那附近。要注意：曲線的高度不是機率，曲線底下的面積才是。$P(a \\le X \\le b)$ 就是從 $a$ 到 $b$ 這一段的面積，整條曲線底下的面積是 1。', see: 'calculus/integral' },
      '最常見的曲線是常態分布（normal distribution），形狀像一座左右對稱的鐘。它只由兩個數決定：平均 $\\mu$ 決定鐘的中心在哪裡，標準差 $\\sigma$ 決定鐘有多寬。寫成 $N(\\mu, \\sigma^2)$。',
      { text: '它的式子是 $f(x) = \\dfrac{1}{\\sigma\\sqrt{2\\pi}}\\, e^{-\\frac{(x - \\mu)^2}{2\\sigma^2}}$。不用背，看得出兩件事就好：離平均越遠，$e$ 的次方越負，曲線掉得很快；前面的係數是為了讓總面積剛好是 1。', see: 'calculus/exponential' },
      '常態分布有一條很好用的規則：大約 68% 的面積在平均左右 1 個標準差以內，95% 在 2 個標準差以內，99.7% 在 3 個標準差以內。不管平均和標準差是多少，這三個比例都一樣。',
      '所以比較的時候常常把數值換成「離平均幾個標準差」：$z = \\dfrac{x - \\mu}{\\sigma}$，這個動作叫標準化。身高 182 公分是 $z = 2$；知道 $z$，就能查出它前面有多少比例的人。',
    ],
    traps: [
      { wrong: '曲線在 170 的高度是 0.066，所以身高是 170 的機率是 0.066', right: '曲線的高度不是機率。機率是面積：一個點的寬度是 0，面積也是 0。這裡的 0.066 剛好很接近，是因為 169.5 到 170.5 這一段的寬度是 1。' },
      { wrong: '剛好等於某個值的機率是 0，代表那個值不可能出現', right: '每個人的身高都是某一個值，它當然會出現。機率是 0 的意思是：在無限多個可能的值裡，事先指定的那一個幾乎不會被剛好碰上。' },
      { wrong: '什麼資料都是常態分布', right: '很多不是。收入就不是：大多數人集中在比較低的地方，少數人非常高，圖形拖著一條長長的右尾巴。用之前要先看看資料長什麼樣子。' },
      { wrong: '68%、95%、99.7% 這三個比例，任何分布都適用', right: '這是常態分布才有的比例。別的形狀的分布，同樣的範圍裡會是別的比例。' },
      { wrong: '超過 3 個標準差的事不會發生', right: '機率大約是 0.3%，一千次裡有三次左右。次數夠多的時候，它一定會出現。' },
    ],
    examples: [
      { title: '例題 1：開頭的身高。同學的身高是平均 170、標準差 6 公分的常態分布，全校 300 人。身高在 169.5 到 170.5 公分之間的大約有幾個？',
        steps: [
          { line: '$P(X = 170) = 0$', why: '先回答「剛好」：一個點底下沒有面積。' },
          { line: '$P(169.5 \\le X \\le 170.5) \\approx 0.066$', why: '改問一段範圍。這一段在曲線最高的地方，高度大約 0.066、寬度 1，面積大約 0.066。' },
          { line: '$300 \\times 0.066 \\approx 20$', why: '乘上人數。' },
        ],
        answer: '大約 20 個。我們平常說的「170 公分」，其實是「量起來最接近 170 的那一段」。' },
      { title: '例題 2：變化。同一所學校，身高在 164 到 176 公分之間的同學大約佔多少？',
        steps: [
          { line: '$164 = 170 - 6,\\quad 176 = 170 + 6$', why: '先看這兩個數離平均幾個標準差：剛好左右各 1 個。' },
          { line: '$P(164 \\le X \\le 176) \\approx 0.68$', why: '常態分布左右 1 個標準差以內，大約 68%。' },
        ],
        answer: '大約 68%，也就是 300 人裡大約 205 人。' },
      { title: '例題 3：看尾巴。身高超過 182 公分的同學大約佔多少？',
        steps: [
          { line: '$z = \\dfrac{182 - 170}{6} = 2$', why: '182 公分比平均高 2 個標準差。' },
          { line: '$P(158 \\le X \\le 182) \\approx 0.954$', why: '左右 2 個標準差以內大約 95.4%。' },
          { line: '$P(X > 182) \\approx \\dfrac{1 - 0.954}{2} = 0.023$', why: '剩下的 4.6% 在兩邊的尾巴。曲線左右對稱，右邊那一半是 2.3%。' },
        ],
        answer: '大約 2.3%，300 人裡大約 7 人。' },
      { title: '例題 4：反過來問。身高要超過幾公分，才排得進全校最高的 16%？',
        steps: [
          { line: '$P(X > \\mu + \\sigma) \\approx \\dfrac{1 - 0.68}{2} = 0.16$', why: '左右 1 個標準差以外有 32%，右邊的尾巴是一半，16%。' },
          { line: '$\\mu + \\sigma = 170 + 6 = 176$', why: '所以門檻是比平均高 1 個標準差。' },
        ],
        answer: '大約 176 公分。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同一所學校（平均 170、標準差 6 公分），身高在 158 到 182 公分之間的同學大約佔多少？',
        options: ['大約 68%', '大約 95%', '大約 99.7%', '大約 50%'], answer: 1,
        why: [
          '68% 是左右 1 個標準差（164 到 176）。',
          '158 和 182 是平均左右各 2 個標準差，這個範圍大約是 95%。',
          '99.7% 是左右 3 個標準差（152 到 188）。',
          '50% 是平均以上（或以下）的那一半。',
        ] },
      { prompt: '一次考試的成績接近常態分布，平均 60 分、標準差 10 分。考 80 分的人，大約贏過多少比例的人？',
        options: ['大約 80%', '大約 95%', '大約 97.7%', '大約 99.7%'], answer: 2,
        why: [
          '80 是分數，不是贏過的比例。要看它離平均幾個標準差。',
          '95% 是落在 40 到 80 分之間的人。贏過的人還要加上低於 40 分的那一段。',
          '80 分比平均高 2 個標準差。高於它的只有 2.3% 左右，所以贏過大約 97.7%。',
          '99.7% 是左右 3 個標準差以內的比例。',
        ] },
      { prompt: '下面哪一種資料，最不像常態分布？',
        options: ['同年齡男生的身高', '同一台機器裝出來的飲料容量', '多次測量同一段距離的誤差', '全國每個家庭的年收入'], answer: 3,
        why: [
          '身高是很多小因素加起來的結果，很接近常態分布。',
          '機器的小誤差有正有負，裝出來的容量集中在設定值附近，接近常態分布。',
          '測量誤差是常態分布最經典的例子。',
          '收入的分布不對稱：大多數家庭集中在中低的地方，少數非常高，右邊拖著長尾巴。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

#define PI 3.141592653589793

/* 身高的機率密度：平均 170、標準差 6 的常態分布，回傳曲線在 x 的高度 */
double density(double x) {
    double z = (x - 170) / 6;
    return exp(-z * z / 2) / (6 * sqrt(2 * PI));
}

/* 曲線底下從 from 到 to 的面積：切成 10000 條細長條，每條用中間的高度，加起來 */
double area(double from, double to) {
    int n = 10000;
    double width = (to - from) / n;
    double sum = 0;
    for (int i = 0; i < n; i++) {
        sum += density(from + (i + 0.5) * width) * width;
    }
    return sum;
}

int main(void) {
    /* 平均左右 1、2、3 個標準差以內的比例 */
    for (int k = 1; k <= 3; k++) {
        printf("within %d sd: %.3f\\n", k, area(170 - 6 * k, 170 + 6 * k));
    }
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>

const double PI = 3.141592653589793;

// 身高的機率密度：平均 170、標準差 6 的常態分布，回傳曲線在 x 的高度
double density(double x) {
    double z = (x - 170) / 6;
    return std::exp(-z * z / 2) / (6 * std::sqrt(2 * PI));
}

// 曲線底下從 from 到 to 的面積：切成 10000 條細長條，每條用中間的高度，加起來
double area(double from, double to) {
    const int n = 10000;
    double width = (to - from) / n;
    double sum = 0;
    for (int i = 0; i < n; i++) {
        sum += density(from + (i + 0.5) * width) * width;
    }
    return sum;
}

int main() {
    // 平均左右 1、2、3 個標準差以內的比例
    for (int k = 1; k <= 3; k++) {
        std::printf("within %d sd: %.3f\\n", k, area(170 - 6 * k, 170 + 6 * k));
    }
}
`,
      java: `public class Main {
    // 身高的機率密度：平均 170、標準差 6 的常態分布，回傳曲線在 x 的高度
    static double density(double x) {
        double z = (x - 170) / 6;
        return Math.exp(-z * z / 2) / (6 * Math.sqrt(2 * Math.PI));
    }

    // 曲線底下從 from 到 to 的面積：切成 10000 條細長條，每條用中間的高度，加起來
    static double area(double from, double to) {
        int n = 10000;
        double width = (to - from) / n;
        double sum = 0;
        for (int i = 0; i < n; i++) {
            sum += density(from + (i + 0.5) * width) * width;
        }
        return sum;
    }

    public static void main(String[] args) {
        // 平均左右 1、2、3 個標準差以內的比例
        for (int k = 1; k <= 3; k++) {
            System.out.printf("within %d sd: %.3f%n", k, area(170 - 6 * k, 170 + 6 * k));
        }
    }
}
`,
      python: `import math


def density(x):
    """身高的機率密度：平均 170、標準差 6 的常態分布，回傳曲線在 x 的高度"""
    z = (x - 170) / 6
    return math.exp(-z * z / 2) / (6 * math.sqrt(2 * math.pi))


def area(start, end):
    """曲線底下從 start 到 end 的面積：切成 10000 條細長條，每條用中間的高度，加起來"""
    n = 10000
    width = (end - start) / n
    total = 0
    for i in range(n):
        total += density(start + (i + 0.5) * width) * width
    return total


# 平均左右 1、2、3 個標準差以內的比例
for k in range(1, 4):
    print(f"within {k} sd: {area(170 - 6 * k, 170 + 6 * k):.3f}")
`,
      output: 'within 1 sd: 0.683\nwithin 2 sd: 0.954\nwithin 3 sd: 0.997',
    },
    uses: [
      '量東西：同一段距離量很多次，每次都差一點點，這些誤差堆出來的形狀就是鐘形。科學實驗報告的「正負多少」，背後假設的常常是常態分布。',
      '看懂成績單：智力測驗把分數調成平均 100、標準差 15，所以 130 分是比平均高 2 個標準差，大約贏過 97.7% 的人。',
      '品質管制：工廠把產品的規格訂在平均左右幾個標準差以內，就能估出會有多少比例的不良品。「六個標準差」這個管理名詞就是這樣來的。',
      '機器學習：訓練之前把資料標準化、用常態分布的亂數替模型的參數設定起始值、假設資料裡的雜訊是常態分布，這幾件常做的事都用到它。',
    ],
    sandbox,
  };

  // 函數圖：藍色的鐘形曲線是身高的機率密度，橘色是選到的那一段底下的面積，綠色虛線是平均
  const COLOR = { curve: '#2563eb', area: '#f6b26b', mean: '#15803d' };
  page.draw = (kit, s) => kit.board({ box: [146, 0.076, 194, -0.011] }, (board) => {
    const still = { fixed: true, highlight: false };
    const { from, to } = RANGES[s.range]; const end = Math.min(to, 194);
    const top = Array.from({ length: 61 }, (_, k) => { const x = from + (end - from) * k / 60; return [x, density(x)]; });
    board.create('polygon', [[from, 0], ...top, [end, 0]], { fillColor: COLOR.area, fillOpacity: 0.8, vertices: { visible: false, ...still }, borders: { visible: false, ...still }, ...still });
    board.create('segment', [[MEAN, 0], [MEAN, 0.072]], { strokeColor: COLOR.mean, strokeWidth: 1.5, dash: 2, ...still });
    board.create('functiongraph', [density, 146, 194], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
  });

  page.math = { MEAN, SD, density, below, between, RANGES };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'normal', page);
})(typeof window !== 'undefined' ? window : globalThis);
