// classroom/linear/gaussian_elimination.js — 線性代數小教室「線性方程組與高斯消去法」這一頁：講義內容、一步一步做列運算的沙盒、兩條線和增廣矩陣並排的圖（寫法見 classroom-handout skill）
(function (root) {
  // 增廣矩陣一列是 [x 的係數, y 的係數, 右邊的數]
  const START = [[1, 2, 4], [2, 1, 5]];
  const SOLUTION = [2, 1];
  // 兩種列運算（回傳新的矩陣，不改原本的）：某一列加上另一列的 k 倍、某一列乘上 k
  const addMultiple = (rows, target, source, k) => rows.map((row, i) => (i === target ? row.map((v, j) => v + k * rows[source][j] + 0) : row));
  const scale = (rows, target, k) => rows.map((row, i) => (i === target ? row.map(v => v * k + 0) : row));
  const MOVES = [
    { changed: 1, run: (rows) => addMultiple(rows, 1, 0, -2), say: '第 2 列減掉 2 倍的第 1 列：x 被消掉，剩 −3y = −3。\n線換了一條，交點沒動' },
    { changed: 1, run: (rows) => scale(rows, 1, -1 / 3), say: '第 2 列除以 −3：y = 1。\n還是同一條線，式子變簡單了' },
    { changed: 0, run: (rows) => addMultiple(rows, 0, 1, -2), say: '第 1 列減掉 2 倍的第 2 列：y 被消掉，剩 x = 2。\n兩條線變成一直一橫，答案直接讀出來' },
  ];
  // 每一步做完之後的矩陣：第 0 步是原本的，之後一步做一個列運算
  const STEPS = MOVES.reduce((steps, move) => [...steps, { rows: move.run(steps[steps.length - 1].rows), changed: move.changed, say: move.say }],
    [{ rows: START, changed: null, say: '原本的兩條式子：x + 2y = 4、2x + y = 5。\n兩條線交在 (2, 1)' }]);
  const LAST = STEPS.length - 1;

  // 高斯消去法（講義的例題和測試共用）：每一行挑絕對值最大的當軸元、往下消，再由下往上代回；rows 是增廣矩陣
  function solve(rows) {
    const m = rows.map(row => [...row]); const n = m.length;
    for (let col = 0; col < n; col += 1) {
      let pivot = col;
      for (let r = col + 1; r < n; r += 1) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
      [m[col], m[pivot]] = [m[pivot], m[col]];
      for (let r = col + 1; r < n; r += 1) {
        const factor = m[r][col] / m[col][col];
        for (let c = col; c <= n; c += 1) m[r][c] -= factor * m[col][c];
      }
    }
    const x = new Array(n).fill(0);
    for (let r = n - 1; r >= 0; r -= 1) {
      let rest = m[r][n];
      for (let c = r + 1; c < n; c += 1) rest -= m[r][c] * x[c];
      x[r] = rest / m[r][r];
    }
    return x;
  }

  const sandbox = {
    hint: '目標：把兩條式子消成「x = 多少」和「y = 多少」。下面是三個列運算，你決定先做哪一個；每做一個，看線怎麼變、交點有沒有動。',
    // 一顆鈕一個列運算（op 是它在 MOVES 的第幾個）；高斯消去法由上往下消，所以要照順序做
    ops: [{ op: ['row', 0], label: '第 2 列 − 2 × 第 1 列' }, { op: ['row', 1], label: '第 2 列 ÷ (−3)' }, { op: ['row', 2], label: '第 1 列 − 2 × 第 2 列' }],
    errors: {
      end: '已經消完了：x = 2、y = 1。按「重來」可以再做一次。',
      done: '這個列運算做過了，再做一次會把消掉的東西加回來。',
      scale_early: '第 2 列現在是 2x + y = 5，還有兩個未知數，除以 −3 也讀不出答案。先用第 1 列把它的 x 消掉。',
      back_early: '這樣也消得掉一個未知數（會得到 −3x = −6）。高斯消去法習慣由上往下：先用第 1 列消掉第 2 列的 x。',
      back_before_scale: '第 2 列現在是 −3y = −3，第 1 列減掉它的 2 倍，y 還在（會變成 x + 8y = 10）。先把第 2 列除成 y = 1。',
    },
    init: () => ({ step: 0 }),
    apply(s, op) {
      if (op === 'start') return { step: 0 };
      const move = op[1];
      if (move === s.step) return { step: s.step + 1 };   // 現在該做的就是這一個
      if (s.step === LAST) return { step: s.step, error: 'end' };
      if (move < s.step) return { step: s.step, error: 'done' };
      return { step: s.step, error: move === 1 ? 'scale_early' : s.step === 0 ? 'back_early' : 'back_before_scale' };
    },
    label: (op, s) => `第 ${s.step} 步／共 ${LAST} 步\n${STEPS[s.step].say}`,
  };

  const page = {
    layout: 'math',
    analogy: '辦公室連續三天訂飲料，訂單紀錄只留下每天各點了幾杯、總共多少錢，沒有單價。三天的紀錄，推得出三種飲料各多少錢嗎？',
    summary: '推得出來：奶茶 50 元、紅茶 25 元、綠茶 30 元。三天的紀錄是三條式子，把它們寫成一張表，一列一列把未知數消掉，答案就留在最後。下次遇到好幾個不知道的數字互相牽連，分攤費用、調配方、對帳，你可以把它們列成一張表，照固定的步驟消，不用靠靈感。',
    review: [
      { text: '前面兩頁各有一題「反過來問」：要幾倍的 $\\vec{a}$ 加幾倍的 $\\vec{b}$ 才走得到某個位置？哪一個點會被矩陣搬到 $(3, 3)$？兩題最後都變成解聯立方程式。', see: ['linear_combination', 'linear_transformation'] },
      '兩個未知數的時候，代來代去還應付得來。未知數變成三個、三十個，就需要一套不用動腦、照著做一定做得完的步驟。',
      { quote: '把未知數的名字先放一邊，只留係數排成一張表，一列一列消。' },
    ],
    frames: ['start', ['row', 0], ['row', 1], ['row', 2]],
    concept: [
      '好幾條「未知數只乘上數字、再加起來」的式子放在一起，叫線性方程組（system of linear equations）。兩個未知數的時候，每一條式子是平面上的一條直線，同時滿足兩條式子的 $(x, y)$ 就是兩條線的交點。',
      '解的時候未知數的名字其實不重要，重要的是係數。把每條式子的係數和等號右邊的數抄成一列，排成一張表，叫增廣矩陣（augmented matrix），中間畫一條直線隔開等號兩邊。$x + 2y = 4$、$2x + y = 5$ 寫成 $\\left[\\begin{array}{cc|c} 1 & 2 & 4 \\\\ 2 & 1 & 5 \\end{array}\\right]$。',
      '對這張表可以做三種動作，叫基本列運算（elementary row operation）：把兩列對調；把一列乘上一個不是 0 的數；把一列加上另一列的幾倍。這三種動作都不會改變答案。在圖上看，線可能換了一條，但交點留在原地。',
      '高斯消去法（Gaussian elimination，以德國數學家高斯命名）是用這三種動作、照固定順序做：先用第 1 列把下面每一列的第一個未知數消掉，再用第 2 列把更下面的第二個未知數消掉，一路做下去。做完之後左下角全是 0，表格像一道樓梯，叫列梯形式（row echelon form，REF）。每一列最左邊那個不是 0 的數叫軸元（pivot）。',
      '樓梯做好之後，最後一列只剩一個未知數，直接算得出來；再把它代回上一列，一列一列往上解，叫回代（back substitution）。也可以繼續做列運算，把每個軸元變成 1、軸元上面也消成 0，得到簡約列梯形式（reduced row echelon form，RREF），這時候答案直接寫在最右邊那一行。',
      '消到最後會有三種結局。每個未知數都有自己的軸元：剛好一組解。出現一列左邊全是 0、右邊不是 0（等於在說 0 = 5）：無解，圖上是兩條平行線。出現一整列都是 0（0 = 0）：那條式子沒有帶來新的資訊，解有無限多組，圖上是兩條線疊在一起。',
    ],
    traps: [
      { wrong: '做列運算會把方程式的答案改掉', right: '三種基本列運算都不會改變答案。式子換了寫法，同時滿足所有式子的那組數字還是同一組。' },
      { wrong: '為了消得快，可以把一列乘以 0', right: '乘以 0 會把那一列的資訊整個抹掉，變成 0 = 0，原本的限制就不見了。基本列運算只能乘上不是 0 的數。' },
      { wrong: '消去法要先觀察哪兩條式子比較好消，靠經驗和靈感', right: '高斯消去法的順序是固定的：由上往下、由左往右，一個軸元消一行。正因為不用判斷，電腦才能照著做。' },
      { wrong: '有幾個未知數，就要剛好幾條式子，而且一定解得出唯一的答案', right: '式子的數量夠，不代表資訊夠。其中一條如果是其他幾條湊得出來的，就等於少了一條，可能無解或有無限多組解。' },
      { wrong: '列可以做運算，行（直的）也可以照樣做', right: '解方程組只做列運算。一列是一條式子，式子之間加減不影響答案；一行是同一個未知數在各條式子裡的係數，把兩行相加會把兩個未知數混在一起。' },
    ],
    examples: [
      { title: '例題 1：開頭的三天飲料。第一天奶茶、紅茶、綠茶各 1 杯，共 105 元；第二天 2、1、3 杯，共 215 元；第三天 1、3、2 杯，共 185 元。三種飲料各多少錢？',
        steps: [
          { line: '$\\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 105 \\\\ 2 & 1 & 3 & 215 \\\\ 1 & 3 & 2 & 185 \\end{array}\\right]$', why: '奶茶、紅茶、綠茶的單價叫 $x$、$y$、$z$。一天一列，只抄杯數和總金額。' },
          { line: '$\\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 105 \\\\ 0 & -1 & 1 & 5 \\\\ 0 & 2 & 1 & 80 \\end{array}\\right]$', why: '用第 1 列消掉下面兩列的 $x$：第 2 列減掉 2 倍的第 1 列（$215 - 2 \\times 105 = 5$），第 3 列減掉第 1 列（$185 - 105 = 80$）。' },
          { line: '$\\left[\\begin{array}{ccc|c} 1 & 1 & 1 & 105 \\\\ 0 & -1 & 1 & 5 \\\\ 0 & 0 & 3 & 90 \\end{array}\\right]$', why: '用第 2 列消掉第 3 列的 $y$：第 3 列加上 2 倍的第 2 列（$2 + 2 \\times (-1) = 0$、$1 + 2 \\times 1 = 3$、$80 + 2 \\times 5 = 90$）。左下角全是 0，樓梯做好了。' },
          { line: '$3z = 90 \\ \\Rightarrow\\ z = 30$', why: '回代，從最後一列開始：只剩一個未知數。' },
          { line: '$-y + 30 = 5 \\ \\Rightarrow\\ y = 25$', why: '把 $z = 30$ 代進第 2 列。' },
          { line: '$x + 25 + 30 = 105 \\ \\Rightarrow\\ x = 50$', why: '把 $y$、$z$ 代進第 1 列。' },
        ],
        answer: '奶茶 50 元、紅茶 25 元、綠茶 30 元。驗算第三天：$50 + 3 \\times 25 + 2 \\times 30 = 185$。' },
      { title: '例題 2：變化。$x + 2y = 4$、$2x + 4y = 9$，解是多少？',
        steps: [
          { line: '$\\left[\\begin{array}{cc|c} 1 & 2 & 4 \\\\ 2 & 4 & 9 \\end{array}\\right]$', why: '寫成增廣矩陣。' },
          { line: '$\\left[\\begin{array}{cc|c} 1 & 2 & 4 \\\\ 0 & 0 & 1 \\end{array}\\right]$', why: '第 2 列減掉 2 倍的第 1 列：$2 - 2 = 0$、$4 - 4 = 0$、$9 - 8 = 1$。' },
          { line: '$0x + 0y = 1$', why: '把第 2 列讀回式子：不管 $x$、$y$ 是多少，左邊都是 0，不可能等於 1。' },
        ],
        answer: '無解。第二條式子左邊剛好是第一條的 2 倍，右邊卻不是 8，兩條線平行、沒有交點。' },
      { title: '例題 3：反過來問。$x + 2y = 4$、$2x + 4y = k$。$k$ 是多少的時候，這組式子有無限多組解？',
        steps: [
          { line: '$\\left[\\begin{array}{cc|c} 1 & 2 & 4 \\\\ 0 & 0 & k - 8 \\end{array}\\right]$', why: '一樣把第 2 列減掉 2 倍的第 1 列，右邊剩 $k - 2 \\times 4$。' },
          { line: '$k - 8 = 0 \\ \\Rightarrow\\ k = 8$', why: '第 2 列要整列是 0（變成 0 = 0）才不會矛盾。' },
          { line: '$x + 2y = 4$', why: '剩下的只有第 1 列這一條式子：兩個未知數、一條限制，滿足它的 $(x, y)$ 是一整條線上的點。' },
        ],
        answer: '$k = 8$。這時候第二條式子就是第一條的 2 倍，沒有帶來新的資訊，兩條線疊在一起，解有無限多組。$k$ 是其他數字時無解。' },
    ],
    tryit: [
      { prompt: '增廣矩陣 $\\left[\\begin{array}{cc|c} 1 & 2 & 5 \\\\ 3 & 4 & 11 \\end{array}\\right]$ 做「第 2 列減掉 3 倍的第 1 列」，第 2 列變成什麼？',
        options: ['$[\\,0 \\ \\ {-2} \\ | \\ {-4}\\,]$', '$[\\,0 \\ \\ 2 \\ | \\ 4\\,]$', '$[\\,2 \\ \\ 2 \\ | \\ 6\\,]$', '$[\\,0 \\ \\ {-2} \\ | \\ 11\\,]$'], answer: 0,
        why: [
          '$3 - 3 \\times 1 = 0$、$4 - 3 \\times 2 = -2$、$11 - 3 \\times 5 = -4$。',
          '正負號反了：這是 3 倍的第 1 列減掉第 2 列。',
          '這是第 2 列減掉 1 倍的第 1 列，$x$ 沒有被消掉。',
          '等號右邊的 11 也要一起算：$11 - 3 \\times 5 = -4$。整列都要做。',
        ] },
      { prompt: '消去法做到一半，出現一列 $[\\,0 \\ \\ 0 \\ | \\ 5\\,]$。這代表什麼？',
        options: ['解是 $x = 0$、$y = 0$', '無解', '有無限多組解', '算錯了，要重算'], answer: 1,
        why: [
          '這一列讀回式子是 $0x + 0y = 5$，不是在說 $x$、$y$ 等於 0。',
          '$0x + 0y = 5$ 不管 $x$、$y$ 是多少都不成立，所以沒有任何一組數字同時滿足所有式子。',
          '無限多組解是出現 $[\\,0 \\ \\ 0 \\ | \\ 0\\,]$，等號右邊也是 0 的時候。',
          '不一定是算錯。原本的式子互相矛盾時，消去法就會消出這樣的一列。',
        ] },
      { prompt: '下面哪一個動作不是基本列運算，可能把答案改掉？',
        options: ['把第 1 列和第 3 列對調', '把第 2 列乘以 −4', '把第 3 列加上 5 倍的第 1 列', '把第 2 列乘以 0'], answer: 3,
        why: [
          '對調兩列只是換式子的順序，答案不變。',
          '整條式子兩邊同乘一個不是 0 的數，答案不變。',
          '一條式子加上另一條的倍數，答案不變。消去法最常用的就是這個。',
          '乘以 0 會把那條式子變成 0 = 0，原本的限制不見了，本來唯一的答案可能變成無限多組。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

#define N 3

/* 高斯消去法：m 是增廣矩陣（N 列、N + 1 行），解寫進 x */
void solve(double m[N][N + 1], double x[N]) {
    for (int col = 0; col < N; col++) {
        /* 這一行挑絕對值最大的當軸元，換到上面來 */
        int pivot = col;
        for (int r = col + 1; r < N; r++) {
            if (fabs(m[r][col]) > fabs(m[pivot][col])) pivot = r;
        }
        for (int c = 0; c <= N; c++) {
            double kept = m[col][c];
            m[col][c] = m[pivot][c];
            m[pivot][c] = kept;
        }
        /* 用軸元那一列，把下面每一列的這個未知數消掉 */
        for (int r = col + 1; r < N; r++) {
            double factor = m[r][col] / m[col][col];
            for (int c = col; c <= N; c++) m[r][c] -= factor * m[col][c];
        }
    }
    /* 回代：從最後一列往上解 */
    for (int r = N - 1; r >= 0; r--) {
        double rest = m[r][N];
        for (int c = r + 1; c < N; c++) rest -= m[r][c] * x[c];
        x[r] = rest / m[r][r];
    }
}

int main(void) {
    double orders[N][N + 1] = {{1, 1, 1, 105}, {2, 1, 3, 215}, {1, 3, 2, 185}};
    double price[N];
    solve(orders, price);
    printf("milk tea = %.0f\\n", price[0]);
    printf("black tea = %.0f\\n", price[1]);
    printf("green tea = %.0f\\n", price[2]);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <utility>
#include <vector>

// 高斯消去法：m 是增廣矩陣（n 列、n + 1 行），回傳解
std::vector<double> solve(std::vector<std::vector<double>> m) {
    int n = m.size();
    for (int col = 0; col < n; col++) {
        // 這一行挑絕對值最大的當軸元，換到上面來
        int pivot = col;
        for (int r = col + 1; r < n; r++) {
            if (std::fabs(m[r][col]) > std::fabs(m[pivot][col])) pivot = r;
        }
        std::swap(m[col], m[pivot]);
        // 用軸元那一列，把下面每一列的這個未知數消掉
        for (int r = col + 1; r < n; r++) {
            double factor = m[r][col] / m[col][col];
            for (int c = col; c <= n; c++) m[r][c] -= factor * m[col][c];
        }
    }
    // 回代：從最後一列往上解
    std::vector<double> x(n);
    for (int r = n - 1; r >= 0; r--) {
        double rest = m[r][n];
        for (int c = r + 1; c < n; c++) rest -= m[r][c] * x[c];
        x[r] = rest / m[r][r];
    }
    return x;
}

int main() {
    auto price = solve({{1, 1, 1, 105}, {2, 1, 3, 215}, {1, 3, 2, 185}});
    std::printf("milk tea = %.0f\\n", price[0]);
    std::printf("black tea = %.0f\\n", price[1]);
    std::printf("green tea = %.0f\\n", price[2]);
}
`,
      java: `public class Main {
    // 高斯消去法：m 是增廣矩陣（n 列、n + 1 行），回傳解
    static double[] solve(double[][] m) {
        int n = m.length;
        for (int col = 0; col < n; col++) {
            // 這一行挑絕對值最大的當軸元，換到上面來
            int pivot = col;
            for (int r = col + 1; r < n; r++) {
                if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
            }
            double[] kept = m[col];
            m[col] = m[pivot];
            m[pivot] = kept;
            // 用軸元那一列，把下面每一列的這個未知數消掉
            for (int r = col + 1; r < n; r++) {
                double factor = m[r][col] / m[col][col];
                for (int c = col; c <= n; c++) m[r][c] -= factor * m[col][c];
            }
        }
        // 回代：從最後一列往上解
        double[] x = new double[n];
        for (int r = n - 1; r >= 0; r--) {
            double rest = m[r][n];
            for (int c = r + 1; c < n; c++) rest -= m[r][c] * x[c];
            x[r] = rest / m[r][r];
        }
        return x;
    }

    public static void main(String[] args) {
        double[] price = solve(new double[][] {{1, 1, 1, 105}, {2, 1, 3, 215}, {1, 3, 2, 185}});
        System.out.printf("milk tea = %.0f%n", price[0]);
        System.out.printf("black tea = %.0f%n", price[1]);
        System.out.printf("green tea = %.0f%n", price[2]);
    }
}
`,
      python: `def solve(rows):
    """高斯消去法：rows 是增廣矩陣（n 列、n + 1 行），回傳解"""
    m = [list(row) for row in rows]
    n = len(m)
    for col in range(n):
        # 這一行挑絕對值最大的當軸元，換到上面來
        pivot = max(range(col, n), key=lambda r: abs(m[r][col]))
        m[col], m[pivot] = m[pivot], m[col]
        # 用軸元那一列，把下面每一列的這個未知數消掉
        for r in range(col + 1, n):
            factor = m[r][col] / m[col][col]
            for c in range(col, n + 1):
                m[r][c] -= factor * m[col][c]
    # 回代：從最後一列往上解
    x = [0.0] * n
    for r in range(n - 1, -1, -1):
        rest = m[r][n]
        for c in range(r + 1, n):
            rest -= m[r][c] * x[c]
        x[r] = rest / m[r][r]
    return x


price = solve([[1, 1, 1, 105], [2, 1, 3, 215], [1, 3, 2, 185]])
print(f"milk tea = {price[0]:.0f}")
print(f"black tea = {price[1]:.0f}")
print(f"green tea = {price[2]:.0f}")
`,
      output: 'milk tea = 50\nblack tea = 25\ngreen tea = 30',
    },
    uses: [
      '分攤和對帳：幾筆總金額、幾種不知道單價的東西，就是一組線性方程式。',
      '配方：三種飼料各含不同比例的蛋白質、脂肪、纖維，要調出指定的營養比例，每一種要用幾公斤，是三個未知數的方程組。',
      '電路：每個節點流進的電流等於流出的，每一圈的電壓加起來是 0，一個電路寫出來就是一大組線性方程式，電路模擬軟體就是在解它。',
      '電腦斷層掃描：X 光從很多角度穿過身體，每一道量到的是沿路吸收量的總和。把身體切成很多小格、每一格的吸收量當未知數，每一道 X 光就是一條線性方程式；重建切面的影像，就是把這一大組未知數算出來。',
    ],
    sandbox,
  };

  // 圖：第 1 列的線藍色、第 2 列的線橘色、綠點是答案；下面是這一步的增廣矩陣，每一列的顏色跟它的線一樣
  const COLOR = ['#2563eb', '#b45309'];
  const tex = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(2));
  const augmented = (rows) => `\\left[\\begin{array}{cc|c} ${rows.map((row, i) => row.map(v => `\\textcolor{${COLOR[i]}}{${tex(v)}}`).join(' & ')).join(' \\\\ ')} \\end{array}\\right]`;
  page.draw = (kit, s) => {
    const { rows } = STEPS[s.step];
    const figure = kit.h('div', 'cr-figure');
    figure.append(kit.board({ range: 6 }, (board) => {
      // JSXGraph 的直線用 c + ax + by = 0 的三個數字建立
      rows.forEach(([a, b, c], i) => board.create('line', [-c, a, b], { strokeColor: COLOR[i], strokeWidth: 3, fixed: true, highlight: false }));
      board.create('point', SOLUTION, { name: '', size: 5, color: '#15803d', fixed: true, highlight: false, showInfobox: false });
    }), kit.tex(augmented(rows)));
    return figure;
  };

  page.math = { START, SOLUTION, STEPS, addMultiple, scale, solve };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'gaussian_elimination', page);
})(typeof window !== 'undefined' ? window : globalThis);
