// classroom/probability/correlation.js — 機率統計小教室「相關與迴歸直線」這一頁：講義內容、四組資料的散布圖和最貼近的直線的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 同一個夏天的八天（編出來的資料）：氣溫（度）、冰淇淋銷量（百支）、海邊溺水的通報（件）、熱飲銷量（百杯）；另一組是八個同學的鞋號和考試分數
  const TEMP = [22, 24, 26, 28, 30, 32, 34, 36];
  const ICE = [2, 4, 5, 5, 7, 7, 8, 10];
  const DROWN = [1, 1, 2, 2, 3, 3, 3, 5];
  const HOT = [10, 9, 9, 7, 6, 4, 4, 3];
  const SHOE = [23, 24, 24, 25, 26, 26, 27, 28];
  const SCORE = [70, 85, 60, 75, 80, 65, 75, 70];
  // 四組資料：x、y 是兩個量，names 和 units 是它們的名字和單位，box 是散布圖的範圍；
  // 圖不是從 0 畫起的那幾組，縱軸不在畫面裡，marks 是要寫在左邊的刻度，bottom 是要寫在下面的刻度
  const SETS = {
    ice: { name: '氣溫和冰淇淋', x: TEMP, y: ICE, names: ['氣溫', '冰淇淋銷量'], units: ['度', '百支'], box: [18, 12, 39, -1.6], marks: [2, 4, 6, 8, 10] },
    drown: { name: '冰淇淋和溺水', x: ICE, y: DROWN, names: ['冰淇淋銷量', '溺水通報'], units: ['百支', '件'], box: [-1.2, 6.2, 11.4, -0.8],
      caution: '冰淇淋沒有造成溺水：兩個都跟著氣溫變' },
    hot: { name: '氣溫和熱飲', x: TEMP, y: HOT, names: ['氣溫', '熱飲銷量'], units: ['度', '百杯'], box: [18, 12, 39, -1.6], marks: [2, 4, 6, 8, 10] },
    shoe: { name: '鞋號和分數', x: SHOE, y: SCORE, names: ['鞋號', '考試分數'], units: ['號', '分'], box: [21.6, 96, 29, 50], marks: [60, 70, 80, 90], bottom: [23, 24, 25, 26, 27, 28],
      caution: '直線幾乎是平的：知道鞋號，對估計分數沒有幫助' },
  };
  const mean = (data) => data.reduce((a, b) => a + b, 0) / data.length;
  // 兩個量各自減掉平均之後，相乘再加起來
  const cross = (x, y) => { const mx = mean(x); const my = mean(y); return x.reduce((sum, value, k) => sum + (value - mx) * (y[k] - my), 0); };
  // 相關係數、最貼近的直線（最小平方法）的斜率和截距
  const fit = (x, y) => {
    const slope = cross(x, y) / cross(x, x);
    return { r: cross(x, y) / Math.sqrt(cross(x, x) * cross(y, y)), slope, intercept: mean(y) - slope * mean(x) };
  };
  const num = (n, digits = 2) => String(Number(n.toFixed(digits)) + 0).replace('-', '−');   // 負號用數學的減號
  const strength = (r) => (Math.abs(r) > 0.8 ? '很強的' : Math.abs(r) > 0.4 ? '中等的' : '幾乎沒有');

  const sandbox = {
    hint: '先看點排成什麼樣子，再按「畫出最貼近的直線」，它可以拿來估計。換一組資料比比看；看到「冰淇淋和溺水」那一組時想一想：直線畫得出來，就代表一個造成另一個嗎？',
    ops: [{ op: 'line', label: '畫出最貼近的直線' }, ...Object.entries(SETS).map(([op, { name }]) => ({ op, label: name }))],
    init: () => ({ set: 'ice', line: false }),
    apply(state, op) {
      if (op === 'start') return { set: 'ice', line: false };
      return op === 'line' ? { set: state.set, line: !state.line } : { set: op, line: state.line };
    },
    label(op, s) {
      const { x, y, names, units } = SETS[s.set]; const { r, slope, intercept } = fit(x, y);
      const kind = Math.abs(r) <= 0.4 ? '幾乎沒有直線關係' : `${strength(r)}${r > 0 ? '正' : '負'}相關`;
      const head = `${names[0]}和${names[1]}：r = ${num(r)}，${kind}`;
      if (!s.line) return `${head}\n${r > 0.4 ? `${names[0]}越高的日子，${names[1]}也越高` : r < -0.4 ? `${names[0]}越高的日子，${names[1]}越低` : '點散成一團，看不出往哪邊走'}`;
      const line = `直線：${names[1]} = ${num(slope)} × ${names[0]} ${intercept < 0 ? '−' : '+'} ${num(Math.abs(intercept))}`;
      if (SETS[s.set].caution) return `${head}\n${line}\n${SETS[s.set].caution}`;
      return `${head}\n${line}\n${names[0]}每多 1 ${units[0]}，${names[1]}平均${slope >= 0 ? '多' : '少'} ${num(Math.abs(slope))} ${units[1]}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '有人整理了一個夏天的資料，發現冰淇淋賣得越好的日子，海邊溺水的人也越多，兩條線幾乎一起上下。為了減少溺水，該禁賣冰淇淋嗎？',
    summary: '不該。冰淇淋和溺水確實一起變多、一起變少，這叫相關；但它們是被同一件事帶動的：天氣熱。天熱的日子，買冰的人多，去玩水的人也多。兩件事一起動，可能是一個造成另一個，可能是反過來，也可能像這裡，背後有第三個原因。資料可以告訴我們兩個量「有多常一起動」（相關係數），也可以畫出一條最貼近的直線拿來估計；但「誰造成誰」，光看它們一起動是看不出來的。下次讀到「研究發現某某跟某某有關」，先想三種可能：真的是它造成的、因果其實反過來、還是有別的東西同時影響了兩邊。',
    review: [
      { text: '描述一組資料那一頁，用平均數和標準差說一個量的中心和分散。', see: 'data_summary' },
      '先想想看：現在每一天記了兩個量，氣溫和冰淇淋的銷量。把每一天畫成一個點（橫的是氣溫、直的是銷量），這些點會排成什麼樣子？如果想用一條直線代表它們，哪一條才算「最貼近」？要怎麼比較兩條直線誰貼得比較近？',
      { quote: '這一頁要學會的事：用相關係數描述兩個量一起變動的程度，用最貼近的直線（迴歸直線）做估計；並且記得，兩個量相關不代表一個造成另一個。' },
    ],
    frames: ['start', 'line', 'drown', 'hot', 'shoe'],
    concept: [
      '把成對的資料畫成點，叫散布圖。點從左下往右上排，表示一個量大的時候另一個也大，叫正相關；從左上往右下排叫負相關；散成一團就是看不出關係。',
      '相關係數（correlation coefficient）$r$ 把這件事變成一個介於 $-1$ 和 $1$ 之間的數：$r = \\dfrac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum (x_i - \\bar{x})^2}\\,\\sqrt{\\sum (y_i - \\bar{y})^2}}$。分子在看兩個量是不是「同時比自己的平均高、或同時比平均低」。$r$ 越靠近 1 或 $-1$，點越貼近一條直線；靠近 0 表示沒有直線關係。',
      { text: '想用一條直線 $y = a + bx$ 代表這些點，就要訂出「貼近」的標準：每個點到直線的上下距離（誤差）平方之後加起來，越小越好。讓這個總和最小的那條直線叫迴歸直線（regression line），高中課本叫最適直線；這個方法叫最小平方法（least squares）。', see: 'calculus/extrema' },
      '算出來的結果很整齊：斜率是 $b = \\dfrac{\\sum (x_i - \\bar{x})(y_i - \\bar{y})}{\\sum (x_i - \\bar{x})^2}$，而且直線一定通過 $(\\bar{x}, \\bar{y})$，所以截距是 $a = \\bar{y} - b\\,\\bar{x}$。斜率的意思是：$x$ 每多 1，$y$ 平均多多少。',
      '有了直線就可以估計：知道氣溫，估冰淇淋大概賣多少。在資料涵蓋的範圍裡估（內插）通常可靠；拿到範圍外面去用（外推）就要小心，直線的關係不一定還成立。',
      '相關不代表因果。兩個量一起變動，至少有三種可能：$x$ 造成 $y$、$y$ 造成 $x$、或是有第三個因素同時影響兩邊。要確定因果，最可靠的做法是做實驗：自己動手改變 $x$，其他條件用隨機分組弄得一樣，再看 $y$ 有沒有跟著變。',
    ],
    traps: [
      { wrong: '兩件事高度相關，所以一件造成了另一件', right: '相關只說它們一起變動。冰淇淋和溺水的相關係數很高，兩個都是被氣溫帶動的。' },
      { wrong: '相關係數是 0，代表兩個量沒有關係', right: '只代表沒有「直線」關係。開車的速度和油耗的關係是 U 形的：太慢太快都耗油，中間最省。關係很明確，相關係數卻可能接近 0。' },
      { wrong: '相關係數越大，直線越陡', right: '相關係數看的是點有多貼近直線，不是直線多陡。換個單位（公尺改成公分）斜率就變了，相關係數不會變。' },
      { wrong: '迴歸直線可以一直往兩邊延伸去預測', right: '照開頭那條直線，氣溫 0 度的時候冰淇淋會賣出「負 8.5 百支」。資料只有 22 到 36 度，出了這個範圍，直線就只是一條線。' },
      { wrong: '資料越多越好，所以把所有找得到的東西都拿來算相關', right: '拿夠多的量兩兩去比，一定找得到「碰巧」一起變動的。先有合理的猜想再去檢查，比從一大堆相關裡挑有趣的可靠。' },
    ],
    examples: [
      { title: '例題 1：開頭的冰淇淋和溺水。八天的資料算出來，冰淇淋銷量和溺水通報的相關係數是 0.96。能說冰淇淋造成溺水嗎？',
        steps: [
          { line: '$r(\\text{冰淇淋}, \\text{溺水}) \\approx 0.96$', why: '兩個量確實高度正相關，這是事實。' },
          { line: '$r(\\text{氣溫}, \\text{冰淇淋}) \\approx 0.98,\\quad r(\\text{氣溫}, \\text{溺水}) \\approx 0.94$', why: '把氣溫也拿進來看：冰淇淋和溺水各自都跟氣溫高度相關。' },
        ],
        answer: '不能。比較合理的解釋是氣溫同時帶動了兩邊：天熱，買冰的人多，下水的人也多。禁賣冰淇淋不會讓溺水變少。' },
      { title: '例題 2：算出迴歸直線。八天的氣溫是 22、24、…、36 度，冰淇淋銷量是 2、4、5、5、7、7、8、10 百支。求用氣溫估銷量的直線。',
        steps: [
          { line: '$\\bar{x} = 29,\\quad \\bar{y} = 6$', why: '先算兩個量各自的平均。' },
          { line: '$\\sum (x_i - \\bar{x})(y_i - \\bar{y}) = 84,\\quad \\sum (x_i - \\bar{x})^2 = 168$', why: '每一天的氣溫和銷量各減掉平均，相乘再加起來；分母是氣溫減平均的平方和。' },
          { line: '$b = \\dfrac{84}{168} = 0.5$', why: '斜率。' },
          { line: '$a = 6 - 0.5 \\times 29 = -8.5$', why: '直線通過 $(29, 6)$，由此算出截距。' },
        ],
        answer: '銷量 $= 0.5 \\times$ 氣溫 $- 8.5$（百支）。氣溫每高 1 度，平均多賣 50 支。' },
      { title: '例題 3：拿直線來估計。氣象預報明天 31 度，冰淇淋大概會賣多少？',
        steps: [
          { line: '$22 \\le 31 \\le 36$', why: '先確認 31 度在資料的範圍裡面。在範圍裡估計（內插）才可靠。' },
          { line: '$0.5 \\times 31 - 8.5 = 7$', why: '把氣溫代進直線。' },
        ],
        answer: '大約 7 百支。這是「平均來說」的估計，實際的數字還會上下晃動。',
      },
      { title: '例題 4：反過來問。老闆希望一天賣到 9 百支。照這條直線，大概要幾度的天氣？',
        steps: [
          { line: '$0.5x - 8.5 = 9$', why: '把銷量設成 9，解氣溫。' },
          { line: '$x = \\dfrac{17.5}{0.5} = 35$', why: '移項再除。' },
        ],
        answer: '大約 35 度。這條直線能幫老闆估計備貨量，但不能幫他把天氣變熱。' },
    ],
    tryit: [
      { extends: 'review', prompt: '一份調查發現：家裡書越多的小孩，學校成績平均越好。能不能下結論說「多買書放在家裡，小孩的成績就會進步」？',
        options: ['可以，相關這麼明顯就是因果', '不行，可能有別的因素同時影響了書的數量和成績', '不行，因為相關係數一定是 0', '可以，只要調查的人數夠多'], answer: 1,
        why: [
          '相關明顯，只說明它們一起變動。',
          '例如父母的教育程度、家裡的收入、陪小孩讀書的時間，都可能同時讓書比較多、成績也比較好。光把書搬進家裡，不一定有用。',
          '題目說兩者有相關，相關係數不是 0。問題在於相關不等於因果。',
          '人數多只能讓「有相關」這件事更確定，不會把相關變成因果。',
        ] },
      { prompt: '兩個量的相關係數是 $-0.9$。這代表什麼？',
        options: ['它們幾乎沒有關係', '一個量變大的時候，另一個通常變小，而且點很貼近一條直線', '一個量變大的時候，另一個也變大', '一個量是另一個的 $-0.9$ 倍'], answer: 1,
        why: [
          '靠近 0 才是幾乎沒有直線關係。$-0.9$ 很靠近 $-1$。',
          '負號表示方向相反，0.9 表示點很貼近直線。',
          '那是正相關。',
          '相關係數不是斜率，它沒有單位，只說方向和貼近的程度。',
        ] },
      { prompt: '用開頭的直線（銷量 $= 0.5 \\times$ 氣溫 $- 8.5$）去估氣溫 10 度的冬天，得到 $-3.5$ 百支。問題出在哪裡？',
        options: ['直線算錯了', '相關係數不夠高', '10 度不在資料的範圍裡，直線的關係到那裡不一定成立', '冰淇淋的單位用錯了'], answer: 2,
        why: [
          '直線是照資料算出來的，沒有算錯。',
          '這組資料的相關係數是 0.98，已經很高了。',
          '資料只有 22 到 36 度。把直線延伸到範圍外面叫外推，這裡就推出了不可能的負數。',
          '跟單位無關。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

int main(void) {
    double x[] = {22, 24, 26, 28, 30, 32, 34, 36};   /* 氣溫（度） */
    double y[] = {2, 4, 5, 5, 7, 7, 8, 10};          /* 冰淇淋銷量（百支） */
    int n = 8;
    double mean_x = 0, mean_y = 0;
    for (int i = 0; i < n; i++) {
        mean_x += x[i] / n;
        mean_y += y[i] / n;
    }
    /* 各自減掉平均之後：相乘的總和，和各自平方的總和 */
    double sxy = 0, sxx = 0, syy = 0;
    for (int i = 0; i < n; i++) {
        sxy += (x[i] - mean_x) * (y[i] - mean_y);
        sxx += (x[i] - mean_x) * (x[i] - mean_x);
        syy += (y[i] - mean_y) * (y[i] - mean_y);
    }
    double slope = sxy / sxx;
    printf("slope %.2f\\n", slope);
    printf("intercept %.2f\\n", mean_y - slope * mean_x);
    printf("r %.3f\\n", sxy / sqrt(sxx * syy));
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <vector>

int main() {
    std::vector<double> x = {22, 24, 26, 28, 30, 32, 34, 36};   // 氣溫（度）
    std::vector<double> y = {2, 4, 5, 5, 7, 7, 8, 10};          // 冰淇淋銷量（百支）
    int n = 8;
    double mean_x = 0, mean_y = 0;
    for (int i = 0; i < n; i++) {
        mean_x += x[i] / n;
        mean_y += y[i] / n;
    }
    // 各自減掉平均之後：相乘的總和，和各自平方的總和
    double sxy = 0, sxx = 0, syy = 0;
    for (int i = 0; i < n; i++) {
        sxy += (x[i] - mean_x) * (y[i] - mean_y);
        sxx += (x[i] - mean_x) * (x[i] - mean_x);
        syy += (y[i] - mean_y) * (y[i] - mean_y);
    }
    double slope = sxy / sxx;
    std::printf("slope %.2f\\n", slope);
    std::printf("intercept %.2f\\n", mean_y - slope * mean_x);
    std::printf("r %.3f\\n", sxy / std::sqrt(sxx * syy));
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        double[] x = {22, 24, 26, 28, 30, 32, 34, 36};   // 氣溫（度）
        double[] y = {2, 4, 5, 5, 7, 7, 8, 10};          // 冰淇淋銷量（百支）
        int n = 8;
        double meanX = 0, meanY = 0;
        for (int i = 0; i < n; i++) {
            meanX += x[i] / n;
            meanY += y[i] / n;
        }
        // 各自減掉平均之後：相乘的總和，和各自平方的總和
        double sxy = 0, sxx = 0, syy = 0;
        for (int i = 0; i < n; i++) {
            sxy += (x[i] - meanX) * (y[i] - meanY);
            sxx += (x[i] - meanX) * (x[i] - meanX);
            syy += (y[i] - meanY) * (y[i] - meanY);
        }
        double slope = sxy / sxx;
        System.out.printf("slope %.2f%n", slope);
        System.out.printf("intercept %.2f%n", meanY - slope * meanX);
        System.out.printf("r %.3f%n", sxy / Math.sqrt(sxx * syy));
    }
}
`,
      python: `import math

x = [22, 24, 26, 28, 30, 32, 34, 36]   # 氣溫（度）
y = [2, 4, 5, 5, 7, 7, 8, 10]          # 冰淇淋銷量（百支）
n = 8
mean_x = 0
mean_y = 0
for i in range(n):
    mean_x += x[i] / n
    mean_y += y[i] / n

# 各自減掉平均之後：相乘的總和，和各自平方的總和
sxy = 0
sxx = 0
syy = 0
for i in range(n):
    sxy += (x[i] - mean_x) * (y[i] - mean_y)
    sxx += (x[i] - mean_x) * (x[i] - mean_x)
    syy += (y[i] - mean_y) * (y[i] - mean_y)

slope = sxy / sxx
print(f"slope {slope:.2f}")
print(f"intercept {mean_y - slope * mean_x:.2f}")
print(f"r {sxy / math.sqrt(sxx * syy):.3f}")
`,
      output: 'slope 0.50\nintercept -8.50\nr 0.977',
    },
    uses: [
      '做生意的估計：用過去的氣溫估飲料的銷量、用坪數估房價、用廣告的花費估來客數。直線很粗略，但常常已經夠拿來決定要備多少貨。',
      '讀健康新聞：「常喝某種飲料的人比較長壽」多半是觀察到的相關。會固定喝那種飲料的人，可能本來就比較有錢、比較注意健康。要談因果，得看有沒有隨機分組的實驗。',
      '找出被忽略的因素：兩個看起來不相干的量一起變動，常常是線索，提醒我們去找背後共同的原因。',
      { text: '機器學習：線性迴歸是最基本的模型，「讓誤差的平方和最小」就是它的損失函數。資料少的時候可以像這一頁直接算出答案；變數很多的時候，改用梯度下降一步一步把直線調到最貼近。', see: 'calculus/gradient_descent' },
    ],
    sandbox,
  };

  // 散布圖：每個藍點是一筆資料，綠色的線是最貼近的直線（按了才畫），橘色的點是兩個量的平均（直線一定通過它）
  const COLOR = { point: '#2563eb', line: '#15803d', mean: '#f59e0b' };
  page.draw = (kit, s) => {
    const { x, y, box, marks = [], bottom = [] } = SETS[s.set]; const { slope, intercept } = fit(x, y);
    return kit.board({ box }, (board) => {
      const still = { fixed: true, highlight: false };
      for (const mark of marks) board.create('text', [box[0] + (box[2] - box[0]) * 0.015, mark + (box[1] - box[3]) * 0.025, String(mark)], { fontSize: 12, ...still });
      for (const mark of bottom) board.create('text', [mark - (box[2] - box[0]) * 0.02, box[3] + (box[1] - box[3]) * 0.035, String(mark)], { fontSize: 12, ...still });
      if (s.line) {
        board.create('segment', [[box[0], intercept + slope * box[0]], [box[2], intercept + slope * box[2]]], { strokeColor: COLOR.line, strokeWidth: 2.5, ...still });
        board.create('point', [mean(x), mean(y)], { name: '', size: 4, color: COLOR.mean, showInfobox: false, ...still });
      }
      x.forEach((value, k) => board.create('point', [value, y[k]], { name: '', size: 3.5, color: COLOR.point, showInfobox: false, ...still }));
    });
  };

  page.math = { TEMP, ICE, DROWN, HOT, SETS, mean, cross, fit };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'correlation', page);
})(typeof window !== 'undefined' ? window : globalThis);
