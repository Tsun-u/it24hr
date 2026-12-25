// classroom/linear/determinant.js — 線性代數小教室「行列式」這一頁：講義內容、看單位正方形面積怎麼變的沙盒、被搬動的格線圖（寫法見 classroom-handout skill）
(function (root) {
  // 矩陣寫成 [[a, b], [c, d]]（一列一列寫）；第一行 (a, c) 是 e₁ 的新位置，第二行 (b, d) 是 e₂ 的新位置
  const PRESETS = {
    identity: { name: '不動', m: [[1, 0], [0, 1]] },
    copier: { name: '影印機 141%', m: [[Math.SQRT2, 0], [0, Math.SQRT2]] },
    shear: { name: '往右推斜', m: [[1, 1], [0, 1]] },
    flip: { name: '左右鏡射', m: [[-1, 0], [0, 1]] },
    flat: { name: '壓扁', m: [[2, 1], [1, 0.5]] },
  };
  const LIMIT = 2;   // 基本箭頭的箭頭端可以拖到的範圍
  const clamp = (n) => Math.max(-LIMIT, Math.min(LIMIT, Math.round(n)));
  const round = (n) => Number(n.toFixed(2)) + 0;   // 顯示到小數兩位（1.41、2）；加 0 把 −0 歸成 0
  const num = (n) => (round(n) < 0 ? `−${-round(n)}` : String(round(n)));   // 負號用數學的減號，跟內文一致
  const by = (n) => (round(n) < 0 ? `(${num(n)})` : num(n));   // 負數放進算式時加括號
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const column = (m, k) => [m[0][k - 1], m[1][k - 1]];
  const det = (m) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
  const same = (m, n) => m.every((row, i) => row.every((v, j) => v === n[i][j]));
  const nameOf = (m) => (Object.values(PRESETS).find(p => same(p.m, m)) || { name: '你拖出來的變換' }).name;
  function meaning(d) {
    if (round(d) === 0) return '整張平面被壓成一條線（或一個點），面積是 0';
    if (d < 0) return round(d) === -1 ? '面積跟原本一樣，但是翻面了' : `面積是原本的 ${num(-d)} 倍，而且翻面了`;
    return round(d) === 1 ? '面積跟原本一樣' : `面積變成原本的 ${num(d)} 倍`;
  }

  const sandbox = {
    hint: '按下面的鈕套一個變換，或拖 e₁、e₂ 箭頭端的圓點，看黃色那一格的面積。',
    drag: '這張也可以按住箭頭端的圓點拖動',
    ops: Object.entries(PRESETS).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ m: PRESETS.identity.m }),
    apply(s, op) {
      if (typeof op === 'string') return { m: PRESETS[op].m };
      const [, k, x, y] = op;   // drag：拖 e₁（k = 1）或 e₂（k = 2）的箭頭端，等於改矩陣的第 k 行
      const [c1, c2] = k === 1 ? [[clamp(x), clamp(y)], column(s.m, 2)] : [column(s.m, 1), [clamp(x), clamp(y)]];
      return { m: [[c1[0], c2[0]], [c1[1], c2[1]]] };
    },
    label(op, { m }) {
      const [[a, b], [c, d]] = m;
      return [
        `${nameOf(m)}：e₁ 到 ${pair(column(m, 1))}、e₂ 到 ${pair(column(m, 2))}`,
        `行列式 = ${by(a)} × ${by(d)} − ${by(b)} × ${by(c)} = ${num(det(m))}`,
        meaning(det(m)),
      ].join('\n');
    },
  };

  // 用消去法算任意大小方陣的行列式（實作那段的做法，測試拿它對輸出）：化成上三角、對角線相乘，對調兩列要變號
  function eliminate(matrix) {
    const m = matrix.map(row => [...row]); const n = m.length; let sign = 1;
    for (let col = 0; col < n; col += 1) {
      let pivot = col;
      for (let r = col + 1; r < n; r += 1) if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
      if (m[pivot][col] === 0) return 0;
      if (pivot !== col) { [m[col], m[pivot]] = [m[pivot], m[col]]; sign = -sign; }
      for (let r = col + 1; r < n; r += 1) {
        const factor = m[r][col] / m[col][col];
        for (let c = col; c < n; c += 1) m[r][c] -= factor * m[col][c];
      }
    }
    return m.reduce((product, row, i) => product * row[i], sign);
  }

  const page = {
    layout: 'math',
    analogy: '影印機把 A4 放大成 A3，面板上寫的是 141%。紙的面積明明變成兩倍，為什麼不是 200%？',
    summary: '141% 是長和寬各自放大的倍數。面積放大的倍數是這個變換的行列式：1.41 × 1.41，大約是 2。下次看到「放大幾 %」，影印機、地圖的比例尺、螢幕的縮放，你可以多問一句：這個數字講的是長度，還是面積？',
    review: [
      { text: '前面看過，一個矩陣是一個把整張平面搬動的動作：格線還是平行等距，只是每一格的形狀變了。', see: 'linear_transformation' },
      '每一格都變成同一個樣子的平行四邊形，所以平面上不管什麼圖形，面積都被乘上同一個倍數。',
      { quote: '這個倍數，可以直接從矩陣的四個數字算出來嗎？' },
    ],
    frames: ['identity', 'copier', 'shear', 'flip', 'flat'],
    concept: [
      '線性變換把面積放大的倍數，叫做這個矩陣的行列式（determinant），寫成 $\\det A$ 或 $|A|$。看它最直接的方法，是看邊長 1 的那一格（圖上黃色那一塊）：它原本的面積是 1，搬完之後的面積就是行列式。',
      '2 × 2 的矩陣，行列式的算法是 $\\det \\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} = ad - bc$：左上乘右下，減掉右上乘左下。影印機的 141% 是兩個方向各放大 1.41 倍，矩陣是 $\\begin{bmatrix} 1.41 & 0 \\\\ 0 & 1.41 \\end{bmatrix}$，行列式是 $1.41 \\times 1.41 - 0 \\times 0$，大約是 2。',
      '行列式可以是負的。負號的意思是平面被翻面了：原本從 $\\vec{e_1}$ 轉到 $\\vec{e_2}$ 是逆時針，搬完之後變成順時針，像是把紙翻過來看。面積放大的倍數是行列式的絕對值。',
      '行列式是 0，代表黃色那一格被壓成一條線段，面積沒了：整張平面被壓到一條線上（或一個點）。這種時候矩陣的兩行在同一條線上，其中一行是另一行的倍數。被壓扁的平面沒辦法還原，這是下一頁的主題。',
      '連做兩個變換，面積先乘一次倍數、再乘一次，所以 $\\det(AB) = \\det A \\times \\det B$。要注意這個規則只對乘法成立，$\\det(A + B)$ 一般不等於 $\\det A + \\det B$。',
      '3 × 3 的矩陣搬動的是空間，行列式是體積放大的倍數。手算時可以沿第一列展開：$\\det \\begin{bmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{bmatrix} = a(ei - fh) - b(di - fg) + c(dh - eg)$，每一項是第一列的一個數，乘上劃掉它那一列、那一行之後剩下的 2 × 2 行列式，正負號交錯。矩陣再大，就改用上一頁的消去法：消成左下角全是 0 之後，把對角線上的數乘起來（中途每對調一次兩列，正負號要反一次）。',
    ],
    traps: [
      { wrong: '行列式是矩陣的另一種寫法，兩邊的括號換成直線而已', right: '矩陣是一張表、一個動作；行列式是從這張表算出來的一個數字，代表面積被放大幾倍。' },
      { wrong: '行列式是負的，代表面積是負的', right: '面積放大的倍數是行列式的絕對值。負號說的是另一件事：平面被翻面了。' },
      { wrong: '矩陣每個數字都變成 2 倍，行列式也變成 2 倍', right: '2 × 2 的矩陣每個數字乘 2，是兩個方向各放大 2 倍，面積變成 4 倍：$\\det(2A) = 4 \\det A$。影印機的 141% 就是這個道理。' },
      { wrong: '兩個矩陣相加，行列式也相加', right: '行列式只對乘法有簡單的規則：$\\det(AB) = \\det A \\times \\det B$。相加沒有。例如兩個單位矩陣相加，行列式是 4，不是 1 + 1。' },
      { wrong: '行列式是 0，表示矩陣裡的數字都是 0', right: '只要兩行在同一條線上，行列式就是 0。$\\begin{bmatrix} 2 & 4 \\\\ 1 & 2 \\end{bmatrix}$ 沒有任何一格是 0，行列式是 $2 \\times 2 - 4 \\times 1 = 0$。' },
    ],
    examples: [
      { title: '例題 1：開頭的影印機。A4 放大成 A3，長和寬各放大 1.41 倍。面積放大幾倍？',
        steps: [
          { line: '$A = \\begin{bmatrix} 1.41 & 0 \\\\ 0 & 1.41 \\end{bmatrix}$', why: '往右的 $\\vec{e_1}$ 被拉長到 $(1.41, 0)$，往上的 $\\vec{e_2}$ 被拉長到 $(0, 1.41)$，各寫成一行。' },
          { line: '$\\det A = 1.41 \\times 1.41 - 0 \\times 0$', why: '代進 $ad - bc$：$a = d = 1.41$，$b = c = 0$。' },
          { line: '$= 1.9881 \\approx 2$', why: '算出來。' },
        ],
        answer: '面積大約放大 2 倍。141% 是邊長的倍數（$\\sqrt{2} \\approx 1.414$），兩個方向各乘一次，面積剛好是 2 倍。' },
      { title: '例題 2：變化。$A = \\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}$ 把一個面積是 5 的圖形搬動之後，面積變成多少？有沒有翻面？',
        steps: [
          { line: '$\\det A = 1 \\times 4 - 2 \\times 3$', why: '代進 $ad - bc$：$a = 1$、$d = 4$、$b = 2$、$c = 3$。' },
          { line: '$= 4 - 6 = -2$', why: '算出來是負的。' },
          { line: '$5 \\times |-2| = 10$', why: '面積乘上行列式的絕對值。' },
        ],
        answer: '面積變成 10，而且因為行列式是負的，圖形被翻面了。' },
      { title: '例題 3：反過來問。$A = \\begin{bmatrix} 2 & k \\\\ 1 & 3 \\end{bmatrix}$。$k$ 是多少的時候，這個變換會把平面壓扁？',
        steps: [
          { line: '$\\det A = 2 \\times 3 - k \\times 1 = 6 - k$', why: '先把行列式用 $k$ 寫出來。' },
          { line: '$6 - k = 0 \\ \\Rightarrow\\ k = 6$', why: '壓扁就是面積變成 0，也就是行列式等於 0。' },
          { line: '$\\begin{bmatrix} 6 \\\\ 3 \\end{bmatrix} = 3 \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$', why: '檢查：$k = 6$ 的時候，第二行剛好是第一行的 3 倍，兩行在同一條線上。' },
        ],
        answer: '$k = 6$。兩枝基本箭頭被搬到同一條線上，整張平面跟著被壓到那條線上。' },
    ],
    tryit: [
      { prompt: '$\\det \\begin{bmatrix} 4 & 2 \\\\ 1 & 3 \\end{bmatrix}$ 是多少？',
        options: ['$14$', '$12$', '$10$', '$-10$'], answer: 2,
        why: [
          '這是 $4 \\times 3 + 2 \\times 1$。中間是減號。',
          '這是只算了 $4 \\times 3$，還要減掉 $2 \\times 1$。',
          '$4 \\times 3 - 2 \\times 1 = 12 - 2 = 10$。',
          '順序反了：這是 $2 \\times 1 - 4 \\times 3$。左上乘右下在前面。',
        ] },
      { prompt: '一個變換的行列式是 $-3$。面積是 5 的三角形被它搬動之後，面積是多少？',
        options: ['$-15$', '$15$', '$5$', '$2$'], answer: 1,
        why: [
          '面積不會是負的。負號代表翻面，面積的倍數看絕對值。',
          '$5 \\times |-3| = 15$，三角形同時被翻面了。',
          '行列式不是 1 或 −1，面積一定會變。',
          '這是 $5 + (-3)$。面積是乘上倍數，不是加。',
        ] },
      { prompt: '$\\det A = 2$、$\\det B = 5$。$\\det(AB)$ 是多少？',
        options: ['$7$', '$3$', '$10$', '不一定，要看 $A$、$B$ 的內容'], answer: 2,
        why: [
          '行列式沒有相加的規則。連做兩個變換，面積的倍數是相乘。',
          '這是相減。先放大 5 倍再放大 2 倍，倍數是相乘。',
          '$\\det(AB) = \\det A \\times \\det B = 2 \\times 5 = 10$：面積先乘 5 倍、再乘 2 倍。',
          '不管 $A$、$B$ 長什麼樣子，乘積的行列式一定是兩個行列式相乘。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

#define MAX 3

/* 用消去法算行列式：消成左下角全是 0，把對角線乘起來；每對調一次兩列，正負號反一次 */
double determinant(int n, double source[MAX][MAX]) {
    double m[MAX][MAX];
    for (int r = 0; r < n; r++) {
        for (int c = 0; c < n; c++) m[r][c] = source[r][c];
    }
    double result = 1;
    for (int col = 0; col < n; col++) {
        int pivot = col;
        for (int r = col + 1; r < n; r++) {
            if (fabs(m[r][col]) > fabs(m[pivot][col])) pivot = r;
        }
        if (m[pivot][col] == 0) return 0;   /* 這一行全是 0：平面被壓扁了 */
        if (pivot != col) {
            for (int c = 0; c < n; c++) {
                double kept = m[col][c];
                m[col][c] = m[pivot][c];
                m[pivot][c] = kept;
            }
            result = -result;
        }
        for (int r = col + 1; r < n; r++) {
            double factor = m[r][col] / m[col][col];
            for (int c = col; c < n; c++) m[r][c] -= factor * m[col][c];
        }
        result *= m[col][col];
    }
    return result;
}

int main(void) {
    double copier[MAX][MAX] = {{1.41, 0}, {0, 1.41}};
    double flip_and_stretch[MAX][MAX] = {{1, 2}, {3, 4}};
    double cube[MAX][MAX] = {{2, 0, 1}, {1, 3, 2}, {1, 1, 4}};
    printf("copier: %.2f\\n", determinant(2, copier));
    printf("flip and stretch: %.2f\\n", determinant(2, flip_and_stretch));
    printf("3 by 3: %.2f\\n", determinant(3, cube));
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <utility>
#include <vector>

// 用消去法算行列式：消成左下角全是 0，把對角線乘起來；每對調一次兩列，正負號反一次
double determinant(std::vector<std::vector<double>> m) {
    int n = m.size();
    double result = 1;
    for (int col = 0; col < n; col++) {
        int pivot = col;
        for (int r = col + 1; r < n; r++) {
            if (std::fabs(m[r][col]) > std::fabs(m[pivot][col])) pivot = r;
        }
        if (m[pivot][col] == 0) return 0;   // 這一行全是 0：平面被壓扁了
        if (pivot != col) {
            std::swap(m[col], m[pivot]);
            result = -result;
        }
        for (int r = col + 1; r < n; r++) {
            double factor = m[r][col] / m[col][col];
            for (int c = col; c < n; c++) m[r][c] -= factor * m[col][c];
        }
        result *= m[col][col];
    }
    return result;
}

int main() {
    std::printf("copier: %.2f\\n", determinant({{1.41, 0}, {0, 1.41}}));
    std::printf("flip and stretch: %.2f\\n", determinant({{1, 2}, {3, 4}}));
    std::printf("3 by 3: %.2f\\n", determinant({{2, 0, 1}, {1, 3, 2}, {1, 1, 4}}));
}
`,
      java: `public class Main {
    // 用消去法算行列式：消成左下角全是 0，把對角線乘起來；每對調一次兩列，正負號反一次
    static double determinant(double[][] source) {
        int n = source.length;
        double[][] m = new double[n][];
        for (int r = 0; r < n; r++) m[r] = source[r].clone();
        double result = 1;
        for (int col = 0; col < n; col++) {
            int pivot = col;
            for (int r = col + 1; r < n; r++) {
                if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
            }
            if (m[pivot][col] == 0) return 0;   // 這一行全是 0：平面被壓扁了
            if (pivot != col) {
                double[] kept = m[col];
                m[col] = m[pivot];
                m[pivot] = kept;
                result = -result;
            }
            for (int r = col + 1; r < n; r++) {
                double factor = m[r][col] / m[col][col];
                for (int c = col; c < n; c++) m[r][c] -= factor * m[col][c];
            }
            result *= m[col][col];
        }
        return result;
    }

    public static void main(String[] args) {
        System.out.printf("copier: %.2f%n", determinant(new double[][] {{1.41, 0}, {0, 1.41}}));
        System.out.printf("flip and stretch: %.2f%n", determinant(new double[][] {{1, 2}, {3, 4}}));
        System.out.printf("3 by 3: %.2f%n", determinant(new double[][] {{2, 0, 1}, {1, 3, 2}, {1, 1, 4}}));
    }
}
`,
      python: `def determinant(matrix):
    """用消去法算行列式：消成左下角全是 0，把對角線乘起來；每對調一次兩列，正負號反一次"""
    m = [list(row) for row in matrix]
    n = len(m)
    result = 1.0
    for col in range(n):
        pivot = max(range(col, n), key=lambda r: abs(m[r][col]))
        if m[pivot][col] == 0:
            return 0.0   # 這一行全是 0：平面被壓扁了
        if pivot != col:
            m[col], m[pivot] = m[pivot], m[col]
            result = -result
        for r in range(col + 1, n):
            factor = m[r][col] / m[col][col]
            for c in range(col, n):
                m[r][c] -= factor * m[col][c]
        result *= m[col][col]
    return result


print(f"copier: {determinant([[1.41, 0], [0, 1.41]]):.2f}")
print(f"flip and stretch: {determinant([[1, 2], [3, 4]]):.2f}")
print(f"3 by 3: {determinant([[2, 0, 1], [1, 3, 2], [1, 1, 4]]):.2f}")
`,
      output: 'copier: 1.99\nflip and stretch: -2.00\n3 by 3: 18.00',
    },
    uses: [
      '影印和地圖：長度放大 $k$ 倍，面積放大 $k^2$ 倍。比例尺 1：1000 的地圖上 1 平方公分，實際是 100 平方公尺，不是 10 平方公尺。',
      '解方程組之前先檢查：係數矩陣的行列式不是 0，方程組就剛好有一組解；是 0 的話，不是無解就是有無限多組解。',
      '3D 繪圖：三角形三個頂點算出來的行列式是正的還是負的，可以判斷這個面是正面朝鏡頭還是背面。背面的三角形不用畫，可以省下不少工作。',
      '機率和微積分：把變數換成另一組的時候，面積（機率）要跟著乘上一個行列式來修正，名字叫 Jacobian，來自德國數學家 Jacobi 的名字。',
    ],
    sandbox,
  };

  // 座標圖：淡藍色是被搬動之後的格線，黃色是邊長 1 的那一格變成的樣子（它的面積就是行列式的絕對值），藍、橘兩枝是 e₁、e₂ 的新位置
  const COLOR = { 1: '#2563eb', 2: '#b45309' };
  page.draw = (kit, s, { sandbox: live = false, act } = {}) => kit.board({ range: 5, live }, (board) => {
    const still = { fixed: true, highlight: false };
    const tip = (k) => kit.tip(board, column(s.m, k), { live, limit: LIMIT, color: COLOR[k], onUp: (x, y) => act(['drag', k, x, y]) });
    const e1 = tip(1), e2 = tip(2);
    const moved = kit.movedPlane(board, e1, e2);
    board.create('polygon', [moved(0, 0), e1, moved(1, 1), e2], { fillColor: kit.NEW, fillOpacity: 0.7, borders: { strokeColor: kit.INK, strokeWidth: 2, ...still }, ...still });
    for (const [k, point] of [[1, e1], [2, e2]]) board.create('arrow', [[0, 0], point], { strokeColor: COLOR[k], strokeWidth: 3, lastArrow: { type: 2, size: 4 }, ...still });
  });

  page.math = { PRESETS, LIMIT, det, eliminate, round };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'determinant', page);
})(typeof window !== 'undefined' ? window : globalThis);
