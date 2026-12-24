// classroom/linear/rank.js — 線性代數小教室「秩與零空間」這一頁：講義內容、看輸出剩多大和哪些輸入被壓到原點的沙盒、座標圖（寫法見 classroom-handout skill）
(function (root) {
  // 矩陣寫成 [[a, b], [c, d]]（一列一列寫）
  const PRESETS = {
    full: { name: '沒有壓扁', m: [[2, 1], [1, 1]] },
    flat: { name: '壓成一條線', m: [[2, 4], [1, 2]] },
    diagonal: { name: '換一條線壓', m: [[1, 1], [1, 1]] },
    zero: { name: '全部壓到原點', m: [[0, 0], [0, 0]] },
  };
  const num = (n) => (n < 0 ? `−${-n}` : String(n));   // 負號用數學的減號，跟內文一致
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const column = (m, k) => [m[0][k - 1], m[1][k - 1]];
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  // 用消去法數軸元：任意大小的矩陣（不帶等號右邊那一行）的秩
  function rank(matrix) {
    const m = matrix.map(row => [...row]); let pivots = 0;
    for (let col = 0; col < m[0].length && pivots < m.length; col += 1) {
      let best = pivots;
      for (let r = pivots + 1; r < m.length; r += 1) if (Math.abs(m[r][col]) > Math.abs(m[best][col])) best = r;
      if (Math.abs(m[best][col]) < 1e-9) continue;   // 這一行沒有軸元
      [m[pivots], m[best]] = [m[best], m[pivots]];
      for (let r = pivots + 1; r < m.length; r += 1) {
        const factor = m[r][col] / m[pivots][col];
        for (let c = col; c < m[0].length; c += 1) m[r][c] -= factor * m[pivots][c];
      }
      pivots += 1;
    }
    return pivots;
  }
  const nullity = (matrix) => matrix[0].length - rank(matrix);   // 秩 + 零度 = 行數
  // 秩是 1 的 2 × 2 矩陣：行空間的方向是不為零的那一行；零空間的方向跟不為零的那一列「對應相乘再相加是 0」
  const columnDirection = (m) => [column(m, 1), column(m, 2)].find(c => c[0] || c[1]);
  function nullDirection(m) {
    const [a, b] = m.find(row => row[0] || row[1]); const g = gcd(a, b);
    return [-b / g, a / g];
  }
  function describe(m, name) {
    const r = rank(m);
    const out = ['輸出只剩原點', `輸出只剩 ${r === 1 ? pair(columnDirection(m)) : ''} 方向的一條線`, '輸出還是整個平面'][r];
    const lost = [
      '零空間是整個平面：每個點都被搬到原點',
      `零空間是一條線：${r === 1 ? pair(nullDirection(m)) : ''} 的倍數都被搬到原點`,
      '零空間只有原點：只有 (0, 0) 被搬到原點',
    ][r];
    return `${name}：秩 ${r}，${out}\n${lost}\n秩 ${r} + 零度 ${2 - r} = 2`;
  }

  const sandbox = {
    hint: '按下面的鈕換一個變換。綠色是輸出到得了的地方，橘色是被搬到原點的輸入。',
    ops: Object.entries(PRESETS).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ kind: 'full' }),
    apply: (s, op) => ({ kind: op }),
    label: (op, s) => describe(PRESETS[s.kind].m, PRESETS[s.kind].name),
  };

  const page = {
    layout: 'math',
    analogy: '又是三天的飲料訂單、三種飲料。這次照同一套消去法做下去，最後一列卻整列變成 0，單價算不出來。明明有三條線索，問題出在哪裡？',
    summary: '問題出在第三天的訂單剛好是前兩天加起來，沒有帶來新的資訊：三條線索的秩只有 2。三個未知數卻只有兩條有用的線索，會留下一整條線的可能答案，定不出來。下次手上有很多筆資料的時候，你可以先問：這裡面真正獨立的資訊有幾筆？',
    review: [
      { text: '高斯消去法那一頁最後說，消完會有三種結局；其中一種是出現一整列都是 0，代表那條式子沒有帶來新的資訊。', see: 'gaussian_elimination' },
      { text: '上一頁學了線性獨立和維度：一組箭頭裡沒有多的才叫獨立，生成的空間需要幾枝基底就是幾維。', see: 'basis' },
      { quote: '一個矩陣裡真正獨立的資訊有幾筆，是一個數得出來的數字。' },
    ],
    frames: ['full', 'flat', 'diagonal', 'zero'],
    concept: [
      '矩陣 $A$ 把輸入 $\\vec{x}$ 搬到輸出 $A\\vec{x}$。所有可能的輸出合起來，是 $A$ 的每一行的所有線性組合，也就是這幾行的生成，叫做行空間（column space）。行空間的維度叫做 $A$ 的秩（rank）：輸出還剩下幾個獨立的方向。',
      '2 × 2 的矩陣，秩是 2 代表輸出還是整個平面；秩是 1 代表整個平面被壓到一條線上；秩是 0 只有零矩陣，全部被壓到原點。',
      '秩的算法就是消去法：把矩陣消成列梯形式，數一數有幾個軸元，就是秩。全部是 0 的列不算。一個實用的事實是：用行來數（有幾行線性獨立）和用列來數（有幾列線性獨立），得到的數字一定一樣。',
      '另一邊，有些輸入會被 $A$ 搬到原點。所有滿足 $A\\vec{x} = \\vec{0}$ 的 $\\vec{x}$ 合起來叫零空間（null space），它的維度叫零度（nullity）。零向量一定在裡面；如果還有別的，就代表有不同的輸入被搬到同一個輸出。',
      '輸入的每一個方向，不是被保留下來變成輸出的一個方向，就是被壓到原點。所以秩加上零度，一定等於矩陣的行數（未知數的個數）。這個結果叫秩─零度定理（rank–nullity theorem）。',
      '回到方程組 $A\\vec{x} = \\vec{b}$。$\\vec{b}$ 在行空間裡才有解。有解的時候，把任何一組解加上零空間裡的任何向量，還是一組解；所以零空間只有原點時解剛好一組，零空間是一條線時解有無限多組。對方陣來說，下面幾件事是同一件事：秩等於行數、行列式不是 0、有反矩陣、零空間只有原點。',
    ],
    traps: [
      { wrong: '秩就是矩陣有幾列', right: '秩是線性獨立的列有幾列（跟線性獨立的行數相同）。三列裡有一列是另外兩列加起來，秩就只有 2。' },
      { wrong: '零空間可能是空的，什麼都沒有', right: '零向量一定在零空間裡，因為任何矩陣乘上零向量都是零向量。零空間最小就是只有原點這一個點。' },
      { wrong: '用列算的秩和用行算的秩可能不一樣', right: '一定一樣。3 列 5 行的矩陣，線性獨立的列數和線性獨立的行數是同一個數字，最多是 3。' },
      { wrong: '零空間裡有零向量以外的東西，代表方程組無解', right: '有沒有解要看 $\\vec{b}$ 在不在行空間裡。零空間說的是另一件事：如果有解，解是不是只有一組。' },
      { wrong: '秩是矩陣裡不是 0 的數字有幾個', right: '跟有幾個數字不是 0 沒有關係。$\\begin{bmatrix} 1 & 1 \\\\ 1 & 1 \\end{bmatrix}$ 四格都不是 0，但兩行一模一樣，秩是 1。' },
    ],
    examples: [
      { title: '例題 1：開頭的訂單。第一天奶茶、紅茶、綠茶各 1 杯，共 105 元；第二天 2、1、3 杯，共 215 元；第三天 3、2、4 杯，共 320 元。消去法做到哪裡會卡住？',
        steps: [
          { line: '$\\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 105 \\\\ 2 & 1 & 3 & 215 \\\\ 3 & 2 & 4 & 320 \\end{array}\\right]$', why: '一天一列，寫成增廣矩陣。' },
          { line: '$\\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 105 \\\\ 0 & -1 & 1 & 5 \\\\ 0 & -1 & 1 & 5 \\end{array}\\right]$', why: '第 2 列減掉 2 倍的第 1 列，第 3 列減掉 3 倍的第 1 列（$320 - 3 \\times 105 = 5$）。兩列變得一模一樣。' },
          { line: '$\\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 105 \\\\ 0 & -1 & 1 & 5 \\\\ 0 & 0 & 0 & 0 \\end{array}\\right]$', why: '第 3 列減掉第 2 列，整列變成 0。' },
          { line: '軸元 2 個，秩是 2', why: '第 1 列的軸元在第 1 行，第 2 列的軸元在第 2 行，第 3 列沒有軸元。' },
        ],
        answer: '三天的訂單裡，獨立的線索只有 2 條。第三天的杯數和金額剛好都是前兩天相加，它說的事情前兩天已經說過了。' },
      { title: '例題 2：變化。上一題的係數矩陣 $\\begin{bmatrix} 1 & 1 & 1 \\\\ 2 & 1 & 3 \\\\ 3 & 2 & 4 \\end{bmatrix}$，零空間是什麼？它跟「單價算不出來」有什麼關係？',
        steps: [
          { line: ['$x + y + z = 0$', '$-y + z = 0$'], why: '零空間是 $A\\vec{x} = \\vec{0}$ 的解。係數消完跟上一題一樣，只是等號右邊都是 0，剩兩條有用的式子。' },
          { line: '$z = t \\ \\Rightarrow\\ y = t$', why: '第 3 行沒有軸元，$z$ 可以自己決定，叫它 $t$。從第二條式子得到 $y = z$。' },
          { line: '$x = -y - z = -2t$', why: '代回第一條式子。' },
          { line: '零空間 $= \\{\\, t\\,(-2, 1, 1) \\,\\}$', why: '所有解都是 $(-2, 1, 1)$ 的倍數：一條通過原點的線，零度是 1。秩 2 加零度 1，等於未知數的個數 3。' },
        ],
        answer: '把奶茶每杯降 2 元、紅茶和綠茶各漲 1 元，三天的總金額都不會變（第一天 $-2 + 1 + 1 = 0$，第二天 $-4 + 1 + 3 = 0$，第三天 $-6 + 2 + 4 = 0$）。訂單紀錄分不出這些價目表，所以單價定不出來。' },
      { title: '例題 3：反過來問。想把單價定出來，再多一天的訂單，哪一種才幫得上忙：只買 1 杯奶茶，還是 1 杯奶茶加 2 杯紅茶？',
        steps: [
          { line: '新訂單的杯數 $\\cdot\\ (-2, 1, 1) \\ne 0$ 才有用', why: '新的一天要能分辨零空間裡那些價目表：照 $(-2, 1, 1)$ 調價之後，這一天的總額要會變。' },
          { line: '$(1, 0, 0)$：$\\ 1 \\times (-2) + 0 \\times 1 + 0 \\times 1 = -2$', why: '只買 1 杯奶茶：奶茶降 2 元，這一天的總額就少 2 元。分辨得出來。' },
          { line: '$(1, 2, 0)$：$\\ 1 \\times (-2) + 2 \\times 1 + 0 \\times 1 = 0$', why: '1 杯奶茶加 2 杯紅茶：降的和漲的剛好抵銷，總額不變。分辨不出來。' },
        ],
        answer: '只買 1 杯奶茶的那一天有用：加進去之後秩變成 3，零空間只剩原點，單價就定得出來。1 杯奶茶加 2 杯紅茶的訂單沒有用，它其實是第一天的 3 倍減掉第二天。' },
    ],
    tryit: [
      { prompt: '$\\begin{bmatrix} 1 & 2 \\\\ 2 & 4 \\end{bmatrix}$ 的秩是多少？',
        options: ['$0$', '$1$', '$2$', '$4$'], answer: 1,
        why: [
          '秩是 0 的只有每一格都是 0 的矩陣。',
          '第 2 列是第 1 列的 2 倍，消去之後第 2 列全是 0，只剩 1 個軸元。',
          '秩是 2 要兩列線性獨立。這裡第 2 列是第 1 列的 2 倍，行列式是 $1 \\times 4 - 2 \\times 2 = 0$。',
          '秩不會超過列數和行數。4 是矩陣裡數字的個數。',
        ] },
      { prompt: '一個 3 列 5 行的矩陣，秩是 3。它的零度（零空間的維度）是多少？',
        options: ['$0$', '$2$', '$3$', '$5$'], answer: 1,
        why: [
          '5 個未知數只有 3 個軸元，一定有沒被定住的方向。',
          '秩加零度等於行數：$5 - 3 = 2$。',
          '3 是秩。零度是行數減掉秩。',
          '零度是 5 代表每個輸入都被搬到原點，那是零矩陣，秩是 0。',
        ] },
      { prompt: '$A$ 是 3 × 3 的矩陣，秩是 2。下面哪一句一定對？',
        options: ['$A$ 有反矩陣', '$A$ 的行列式是 0', '$A$ 的零空間只有原點', '$A\\vec{x} = \\vec{b}$ 不管 $\\vec{b}$ 是什麼都有解'], answer: 1,
        why: [
          '秩小於 3，空間被壓扁成一個平面，倒不回去，沒有反矩陣。',
          '空間被壓成一個平面，體積變成 0，所以行列式是 0。',
          '零度是 $3 - 2 = 1$，零空間是一條線。',
          '輸出只到得了一個平面。$\\vec{b}$ 不在那個平面上的時候無解。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

#define COLS 3

/* 用消去法數軸元：軸元有幾個，秩就是多少。m 會被改掉 */
int rank(int rows, double m[][COLS]) {
    int pivots = 0;
    for (int col = 0; col < COLS && pivots < rows; col++) {
        int best = pivots;
        for (int r = pivots + 1; r < rows; r++) {
            if (fabs(m[r][col]) > fabs(m[best][col])) best = r;
        }
        if (fabs(m[best][col]) < 1e-9) continue;   /* 這一行沒有軸元 */
        for (int c = 0; c < COLS; c++) {
            double kept = m[pivots][c];
            m[pivots][c] = m[best][c];
            m[best][c] = kept;
        }
        for (int r = pivots + 1; r < rows; r++) {
            double factor = m[r][col] / m[pivots][col];
            for (int c = col; c < COLS; c++) m[r][c] -= factor * m[pivots][c];
        }
        pivots++;
    }
    return pivots;
}

int main(void) {
    double three_days[3][COLS] = {{1, 1, 1}, {2, 1, 3}, {3, 2, 4}};
    double one_more[4][COLS] = {{1, 1, 1}, {2, 1, 3}, {3, 2, 4}, {1, 0, 0}};
    int r = rank(3, three_days);
    printf("three days: rank = %d, nullity = %d\\n", r, COLS - r);
    r = rank(4, one_more);
    printf("one more order: rank = %d, nullity = %d\\n", r, COLS - r);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <utility>
#include <vector>

// 用消去法數軸元：軸元有幾個，秩就是多少
int rank(std::vector<std::vector<double>> m) {
    int rows = m.size(), cols = m[0].size(), pivots = 0;
    for (int col = 0; col < cols && pivots < rows; col++) {
        int best = pivots;
        for (int r = pivots + 1; r < rows; r++) {
            if (std::fabs(m[r][col]) > std::fabs(m[best][col])) best = r;
        }
        if (std::fabs(m[best][col]) < 1e-9) continue;   // 這一行沒有軸元
        std::swap(m[pivots], m[best]);
        for (int r = pivots + 1; r < rows; r++) {
            double factor = m[r][col] / m[pivots][col];
            for (int c = col; c < cols; c++) m[r][c] -= factor * m[pivots][c];
        }
        pivots++;
    }
    return pivots;
}

int main() {
    std::vector<std::vector<double>> orders = {{1, 1, 1}, {2, 1, 3}, {3, 2, 4}};
    int r = rank(orders);
    std::printf("three days: rank = %d, nullity = %d\\n", r, 3 - r);
    orders.push_back({1, 0, 0});   // 再多一天：只買 1 杯奶茶
    r = rank(orders);
    std::printf("one more order: rank = %d, nullity = %d\\n", r, 3 - r);
}
`,
      java: `public class Main {
    // 用消去法數軸元：軸元有幾個，秩就是多少
    static int rank(double[][] source) {
        int rows = source.length, cols = source[0].length, pivots = 0;
        double[][] m = new double[rows][];
        for (int r = 0; r < rows; r++) m[r] = source[r].clone();
        for (int col = 0; col < cols && pivots < rows; col++) {
            int best = pivots;
            for (int r = pivots + 1; r < rows; r++) {
                if (Math.abs(m[r][col]) > Math.abs(m[best][col])) best = r;
            }
            if (Math.abs(m[best][col]) < 1e-9) continue;   // 這一行沒有軸元
            double[] kept = m[pivots];
            m[pivots] = m[best];
            m[best] = kept;
            for (int r = pivots + 1; r < rows; r++) {
                double factor = m[r][col] / m[pivots][col];
                for (int c = col; c < cols; c++) m[r][c] -= factor * m[pivots][c];
            }
            pivots++;
        }
        return pivots;
    }

    public static void main(String[] args) {
        int r = rank(new double[][] {{1, 1, 1}, {2, 1, 3}, {3, 2, 4}});
        System.out.printf("three days: rank = %d, nullity = %d%n", r, 3 - r);
        // 再多一天：只買 1 杯奶茶
        r = rank(new double[][] {{1, 1, 1}, {2, 1, 3}, {3, 2, 4}, {1, 0, 0}});
        System.out.printf("one more order: rank = %d, nullity = %d%n", r, 3 - r);
    }
}
`,
      python: `def rank(matrix):
    """用消去法數軸元：軸元有幾個，秩就是多少"""
    m = [list(row) for row in matrix]
    rows, cols, pivots = len(m), len(m[0]), 0
    for col in range(cols):
        if pivots == rows:
            break
        best = max(range(pivots, rows), key=lambda r: abs(m[r][col]))
        if abs(m[best][col]) < 1e-9:
            continue   # 這一行沒有軸元
        m[pivots], m[best] = m[best], m[pivots]
        for r in range(pivots + 1, rows):
            factor = m[r][col] / m[pivots][col]
            for c in range(col, cols):
                m[r][c] -= factor * m[pivots][c]
        pivots += 1
    return pivots


orders = [[1, 1, 1], [2, 1, 3], [3, 2, 4]]
r = rank(orders)
print(f"three days: rank = {r}, nullity = {3 - r}")
orders.append([1, 0, 0])   # 再多一天：只買 1 杯奶茶
r = rank(orders)
print(f"one more order: rank = {r}, nullity = {3 - r}")
`,
      output: 'three days: rank = 2, nullity = 1\none more order: rank = 3, nullity = 0',
    },
    uses: [
      '整理資料：一張表格裡如果有一欄是另外兩欄算出來的（總分等於國文加數學），那一欄沒有新的資訊。表格的秩告訴你真正獨立的欄位有幾個。',
      '推薦系統：幾百萬人對幾萬部影片的評分表，看起來很大，但大家的口味其實只有幾十種類型，這張表很接近一個秩很低的矩陣。抓住這一點，就能從你看過的幾部片推測你沒看過的。',
      '影像壓縮：一張照片可以拆成很多「秩 1 的圖層」相加，只留下最重要的幾十層，看起來就跟原圖差不多，檔案小很多。',
      '做實驗和量測：要定出幾個未知的量，量測的次數夠多還不夠，要每一次量到的都是新的方向。量之前先算一下秩，就知道這組量測夠不夠。',
    ],
    sandbox,
  };

  // 座標圖：淡藍色是搬動後的格線；綠色是行空間（輸出到得了的地方）；橘色是零空間（被搬到原點的輸入）
  const COLOR = { out: '#15803d', lost: '#c2410c' };
  const RANGE = 6;
  page.draw = (kit, s) => kit.board({ range: RANGE }, (board) => {
    const { m } = PRESETS[s.kind]; const r = rank(m);
    const still = { fixed: true, highlight: false };
    const at = (xy) => board.create('point', xy, { visible: false });
    const whole = (color) => board.create('polygon', [[-RANGE, -RANGE], [RANGE, -RANGE], [RANGE, RANGE], [-RANGE, RANGE]], { fillColor: color, fillOpacity: 0.12, borders: { visible: false }, vertices: { visible: false }, ...still });
    const dot = (color) => board.create('point', [0, 0], { name: '', size: 5, color, showInfobox: false, ...still });
    kit.movedPlane(board, at(column(m, 1)), at(column(m, 2)));
    // 行空間
    if (r === 2) whole(COLOR.out);
    if (r === 1) board.create('line', [[0, 0], columnDirection(m)], { strokeColor: COLOR.out, strokeWidth: 8, strokeOpacity: 0.45, ...still });
    // 零空間
    if (r === 0) whole(COLOR.lost);
    if (r === 1) board.create('line', [[0, 0], nullDirection(m)], { strokeColor: COLOR.lost, strokeWidth: 3, dash: 2, ...still });
    dot(r === 0 ? COLOR.out : COLOR.lost);   // 原點：全部壓到原點時它是僅剩的輸出，其他時候它是零空間裡一定有的那一點
  });

  page.math = { PRESETS, rank, nullity, columnDirection, nullDirection };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'rank', page);
})(typeof window !== 'undefined' ? window : globalThis);
