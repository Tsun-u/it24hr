// classroom/linear/inverse.js — 線性代數小教室「反矩陣」這一頁：講義內容、做一個變換再倒回去的沙盒、圖形被搬動的圖（寫法見 classroom-handout skill）
(function (root) {
  // 矩陣寫成 [[a, b], [c, d]]（一列一列寫）
  const MOVES = {
    rotate: { name: '逆時針轉 90 度', m: [[0, -1], [1, 0]] },
    scale: { name: '放大兩倍', m: [[2, 0], [0, 2]] },
    shear: { name: '往右推斜', m: [[1, 1], [0, 1]] },
    flat: { name: '壓扁', m: [[2, 1], [1, 0.5]] },
  };
  const IDENTITY = [[1, 0], [0, 1]];
  // 高瘦的 L 形：怎麼轉、怎麼翻都跟原本的樣子對不起來
  const SHAPE = [[0, 0], [1.5, 0], [1.5, 0.5], [0.5, 0.5], [0.5, 2], [0, 2]];
  const num = (n) => (n < 0 ? `−${-n}` : String(n));   // 負號用數學的減號，跟內文一致
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const column = (m, k) => [m[0][k - 1], m[1][k - 1]];
  const apply = (m, [x, y]) => [m[0][0] * x + m[0][1] * y + 0, m[1][0] * x + m[1][1] * y + 0];
  const multiply = (a, b) => a.map(row => [0, 1].map(j => row[0] * b[0][j] + row[1] * b[1][j] + 0));
  const det = (m) => m[0][0] * m[1][1] - m[0][1] * m[1][0];
  // 2 × 2 的反矩陣：對角線對調、另外兩個變號、整個除以行列式；行列式是 0 就沒有（回傳 null）
  function inverse(m) {
    const d = det(m);
    if (d === 0) return null;
    const [[a, b], [c, e]] = m;
    return [[e / d + 0, -b / d + 0], [-c / d + 0, a / d + 0]];   // 加 0：把 −0 歸成 0
  }
  // 現在畫面上的樣子：還沒倒回去是那個變換，倒回去之後是「反矩陣乘上原本的矩陣」，也就是不動
  const shown = (s) => (s.undone ? multiply(inverse(MOVES[s.kind].m), MOVES[s.kind].m) : MOVES[s.kind].m);

  const sandbox = {
    hint: '挑一個變換，再按「倒回去」，看黃色的圖形能不能回到灰色虛線的位置。',
    ops: [...Object.entries(MOVES).map(([op, { name }]) => ({ op, label: name })), { op: 'undo', label: '倒回去' }],
    errors: {
      stuck: '倒不回去。壓扁之後，很多不同的點疊在同一個位置，沒辦法知道每個點原本在哪裡。',
      done: '已經倒回去了，圖形在原本的位置。挑另一個變換再試試。',
    },
    init: () => ({ kind: 'shear', undone: false }),
    apply(state, op) {
      const s = { kind: state.kind, undone: state.undone };
      if (op !== 'undo') return { kind: op, undone: false };
      if (!inverse(MOVES[s.kind].m)) return { ...s, error: 'stuck' };
      return s.undone ? { ...s, error: 'done' } : { ...s, undone: true };
    },
    label(op, s) {
      const { name, m } = MOVES[s.kind];
      if (s.undone) { const back = inverse(m); return `再做反矩陣：e₁ 到 ${pair(column(back, 1))}、e₂ 到 ${pair(column(back, 2))}\n兩個接著做，每個點都回到原位`; }
      const first = `${name}：e₁ 到 ${pair(column(m, 1))}、e₂ 到 ${pair(column(m, 2))}，行列式 ${num(det(m))}`;
      return det(m) === 0 ? `${first}\n不同的點被壓到同一個位置` : first;
    },
  };

  const page = {
    layout: 'math',
    analogy: '修圖時把照片轉歪了，往反方向轉回來就好；拉寬了，再壓窄就好。有沒有哪一種變形，做下去就再也變不回原本的樣子？',
    summary: '有：把整張照片壓扁成一條線。轉歪、拉寬、推斜都有反矩陣可以倒回去；壓扁的時候，不同的點疊在同一個位置，原本誰在哪裡的資訊就不見了。下次動手做一件事之前，可以先問：這件事倒得回來嗎？過程中有沒有把不一樣的東西疊成一樣的？',
    review: [
      { text: '矩陣乘法那一頁的最後一題：逆時針轉 90 度之後，再乘上順時針轉 90 度的矩陣，兩個合起來是「不動」的單位矩陣 $I$。', see: 'matrix_multiplication' },
      { text: '行列式那一頁說：行列式是 0 的時候，整張平面被壓成一條線。', see: 'determinant' },
      { quote: '能把另一個矩陣做的事原封不動倒回去的矩陣，要怎麼找？什麼時候找不到？' },
    ],
    frames: ['shear', 'undo', 'scale', 'undo', 'flat'],
    concept: [
      '矩陣 $A$ 把平面搬動了。如果有另一個矩陣能把每個點都搬回原位，它就叫 $A$ 的反矩陣（inverse matrix），寫成 $A^{-1}$。先做 $A$ 再做 $A^{-1}$，合起來等於什麼都沒做：$A^{-1}A = I$。反過來先做 $A^{-1}$ 再做 $A$ 也一樣：$AA^{-1} = I$。',
      '有些反矩陣用想的就知道：逆時針轉 90 度的反矩陣是順時針轉 90 度，放大兩倍的反矩陣是縮成一半，往右推斜的反矩陣是往左推回來。',
      '2 × 2 的矩陣有公式：$\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}^{-1} = \\dfrac{1}{ad - bc} \\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}$。做三件事：左上和右下對調、右上和左下變號、整個除以行列式。',
      '公式裡要除以行列式，所以行列式是 0 的矩陣沒有反矩陣。圖上看得到原因：平面被壓成一條線之後，本來不同的點疊在一起，沒有任何規則能把它們分開搬回去。有反矩陣的矩陣叫可逆（invertible），沒有的叫不可逆，也叫奇異（singular）。',
      '反矩陣可以拿來解方程組。$A\\vec{x} = \\vec{b}$ 是在問「哪個點被 $A$ 搬到 $\\vec{b}$」，兩邊都乘上 $A^{-1}$ 就是 $\\vec{x} = A^{-1}\\vec{b}$：把 $\\vec{b}$ 搬回去。不過未知數一多，直接做消去法比先求反矩陣省事；大矩陣的反矩陣本身也是用消去法算出來的。',
      '連做兩個變換再倒回去，要從後面那個開始倒：$(AB)^{-1} = B^{-1}A^{-1}$。就像先穿襪子再穿鞋，脫的時候要先脫鞋。',
    ],
    traps: [
      { wrong: '反矩陣是把每個數字換成它的倒數', right: '反矩陣是把整個動作倒回去的矩陣。2 × 2 的算法是對角線對調、另外兩個變號、再除以行列式，跟每一格取倒數是兩回事。' },
      { wrong: '每個矩陣都有反矩陣', right: '行列式不是 0 才有。行列式是 0 的矩陣把平面壓扁了，不同的點疊在一起，倒不回去。' },
      { wrong: 'AB 的反矩陣是 A 的反矩陣乘 B 的反矩陣，順序不變', right: '順序要反過來：$(AB)^{-1} = B^{-1}A^{-1}$。後做的要先倒回去。' },
      { wrong: 'A 的 −1 次方就是 1 除以 A，矩陣可以相除', right: '矩陣沒有除法。「除以 $A$」要改成「乘上 $A^{-1}$」，而且要分清楚乘在左邊還是右邊，因為矩陣相乘不能交換。' },
      { wrong: '解方程組最好的方法是先算反矩陣', right: '只有 2 × 2 時用公式比較快。未知數多的時候，直接對增廣矩陣做消去法，計算量比先求反矩陣再相乘少。', see: 'gaussian_elimination' },
    ],
    examples: [
      { title: '例題 1：$A = \\begin{bmatrix} 2 & 1 \\\\ 1 & 1 \\end{bmatrix}$ 的反矩陣是多少？',
        steps: [
          { line: '$\\det A = 2 \\times 1 - 1 \\times 1 = 1$', why: '先算行列式，確認不是 0，才有反矩陣。' },
          { line: '$\\begin{bmatrix} 2 & 1 \\\\ 1 & 1 \\end{bmatrix} \\to \\begin{bmatrix} 1 & -1 \\\\ -1 & 2 \\end{bmatrix}$', why: '左上的 2 和右下的 1 對調；右上和左下的 1 都變成 −1。' },
          { line: '$A^{-1} = \\dfrac{1}{1} \\begin{bmatrix} 1 & -1 \\\\ -1 & 2 \\end{bmatrix} = \\begin{bmatrix} 1 & -1 \\\\ -1 & 2 \\end{bmatrix}$', why: '除以行列式。這一題行列式是 1，除完不變。' },
          { line: '$A^{-1}A = \\begin{bmatrix} 1 & -1 \\\\ -1 & 2 \\end{bmatrix} \\begin{bmatrix} 2 & 1 \\\\ 1 & 1 \\end{bmatrix}$', why: '驗算：把反矩陣乘回去。' },
          { line: '$= \\begin{bmatrix} 2 - 1 & 1 - 1 \\\\ -2 + 2 & -1 + 2 \\end{bmatrix} = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$', why: '每一格是「列乘行」：左上是 1 × 2 + (−1) × 1。算出來是單位矩陣，反矩陣沒有找錯。' },
        ],
        answer: '$A^{-1} = \\begin{bmatrix} 1 & -1 \\\\ -1 & 2 \\end{bmatrix}$。' },
      { title: '例題 2：變化。用上一題的反矩陣解 $2x + y = 5$、$x + y = 3$。',
        steps: [
          { line: '$\\begin{bmatrix} 2 & 1 \\\\ 1 & 1 \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ 3 \\end{bmatrix}$', why: '把方程組寫成 $A\\vec{x} = \\vec{b}$：係數排成的矩陣剛好是上一題的 $A$。' },
          { line: '$\\begin{bmatrix} x \\\\ y \\end{bmatrix} = A^{-1} \\begin{bmatrix} 5 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} 1 & -1 \\\\ -1 & 2 \\end{bmatrix} \\begin{bmatrix} 5 \\\\ 3 \\end{bmatrix}$', why: '兩邊的左邊都乘上 $A^{-1}$，左邊剩下 $\\vec{x}$。' },
          { line: '$= \\begin{bmatrix} 1 \\times 5 + (-1) \\times 3 \\\\ -1 \\times 5 + 2 \\times 3 \\end{bmatrix} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$', why: '每一列跟 $(5, 3)$ 對應相乘再相加。' },
        ],
        answer: '$x = 2$、$y = 1$。驗算：$2 \\times 2 + 1 = 5$、$2 + 1 = 3$。' },
      { title: '例題 3：反過來問。$B = \\begin{bmatrix} 2 & 4 \\\\ 1 & 2 \\end{bmatrix}$ 有沒有反矩陣？如果沒有，找出兩個不同的點，被 $B$ 搬到同一個位置。',
        steps: [
          { line: '$\\det B = 2 \\times 2 - 4 \\times 1 = 0$', why: '行列式是 0，所以沒有反矩陣。' },
          { line: '$B \\begin{bmatrix} 2 \\\\ 0 \\end{bmatrix} = 2 \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix}$', why: '試一個點：$(2, 0)$ 是 2 倍的第一行。' },
          { line: '$B \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = 1 \\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 4 \\\\ 2 \\end{bmatrix}$', why: '第二行 $(4, 2)$ 剛好是第一行的 2 倍，所以 $(0, 1)$ 也被搬到同一個位置。' },
        ],
        answer: '沒有反矩陣。$(2, 0)$ 和 $(0, 1)$ 都被搬到 $(4, 2)$：看到 $(4, 2)$ 的時候，沒辦法知道它原本是哪一個。' },
    ],
    tryit: [
      { prompt: '$\\begin{bmatrix} 3 & 1 \\\\ 5 & 2 \\end{bmatrix}$ 的反矩陣是哪一個？',
        options: ['$\\begin{bmatrix} 2 & -1 \\\\ -5 & 3 \\end{bmatrix}$', '$\\begin{bmatrix} 2 & 1 \\\\ 5 & 3 \\end{bmatrix}$', '$\\begin{bmatrix} \\frac{1}{3} & 1 \\\\ \\frac{1}{5} & \\frac{1}{2} \\end{bmatrix}$', '$\\begin{bmatrix} -3 & 1 \\\\ 5 & -2 \\end{bmatrix}$'], answer: 0,
        why: [
          '行列式是 $3 \\times 2 - 1 \\times 5 = 1$。對角線的 3 和 2 對調，1 和 5 變號，除以 1。',
          '只把對角線對調，另外兩個忘了變號。',
          '這是每一格取倒數。反矩陣不是這樣算的。',
          '變號變錯了位置：要變號的是右上和左下，對角線是對調。',
        ] },
      { prompt: '哪一個矩陣沒有反矩陣？',
        options: ['$\\begin{bmatrix} 0 & 1 \\\\ 1 & 0 \\end{bmatrix}$', '$\\begin{bmatrix} 1 & 2 \\\\ 2 & 4 \\end{bmatrix}$', '$\\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}$', '$\\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}$'], answer: 1,
        why: [
          '行列式是 $0 \\times 0 - 1 \\times 1 = -1$，不是 0。它把兩枝基本箭頭對調，再對調一次就回來了。',
          '行列式是 $1 \\times 4 - 2 \\times 2 = 0$。第二行是第一行的 2 倍，平面被壓成一條線。',
          '行列式是 1。這是推斜，往反方向推就回來了。',
          '行列式是 1。這是轉 180 度，再轉 180 度就回來了。',
        ] },
      { prompt: '$A$、$B$ 都可逆。$(AB)^{-1}$ 等於哪一個？',
        options: ['$A^{-1}B^{-1}$', '$B^{-1}A^{-1}$', '$AB$', '$\\dfrac{1}{AB}$'], answer: 1,
        why: [
          '順序沒有反過來。$AB$ 是先做 $B$ 再做 $A$，要倒回去得先倒 $A$。',
          '$AB$ 是先做 $B$ 再做 $A$。倒回去要先把後做的 $A$ 倒掉（$A^{-1}$ 靠近向量，在右邊），再倒 $B$。',
          '$AB$ 乘上自己，一般不會是單位矩陣。',
          '矩陣沒有除法，不能寫成分數。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 2 x 2 的反矩陣：對角線對調、另外兩個變號、整個除以行列式。行列式是 0 就沒有反矩陣，回傳 0 */
int inverse(double m[2][2], double result[2][2]) {
    double det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
    if (det == 0) return 0;
    result[0][0] = m[1][1] / det;
    result[0][1] = -m[0][1] / det;
    result[1][0] = -m[1][0] / det;
    result[1][1] = m[0][0] / det;
    return 1;
}

int main(void) {
    double a[2][2] = {{2, 1}, {1, 1}}, back[2][2];
    inverse(a, back);
    printf("inverse = [[%.0f, %.0f], [%.0f, %.0f]]\\n", back[0][0], back[0][1], back[1][0], back[1][1]);

    /* 解 2x + y = 5、x + y = 3：把 (5, 3) 用反矩陣搬回去 */
    double b[2] = {5, 3};
    printf("x = %.0f, y = %.0f\\n", back[0][0] * b[0] + back[0][1] * b[1], back[1][0] * b[0] + back[1][1] * b[1]);

    double flat[2][2] = {{2, 4}, {1, 2}};
    if (!inverse(flat, back)) printf("[[2, 4], [1, 2]] has no inverse\\n");
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <optional>
#include <vector>

using Matrix = std::vector<std::vector<double>>;

// 2 x 2 的反矩陣：對角線對調、另外兩個變號、整個除以行列式。行列式是 0 就沒有反矩陣
std::optional<Matrix> inverse(const Matrix& m) {
    double det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
    if (det == 0) return std::nullopt;
    return Matrix{{m[1][1] / det, -m[0][1] / det}, {-m[1][0] / det, m[0][0] / det}};
}

int main() {
    Matrix back = *inverse({{2, 1}, {1, 1}});
    std::printf("inverse = [[%.0f, %.0f], [%.0f, %.0f]]\\n", back[0][0], back[0][1], back[1][0], back[1][1]);

    // 解 2x + y = 5、x + y = 3：把 (5, 3) 用反矩陣搬回去
    double b[2] = {5, 3};
    std::printf("x = %.0f, y = %.0f\\n", back[0][0] * b[0] + back[0][1] * b[1], back[1][0] * b[0] + back[1][1] * b[1]);

    if (!inverse({{2, 4}, {1, 2}})) std::printf("[[2, 4], [1, 2]] has no inverse\\n");
}
`,
      java: `public class Main {
    // 2 x 2 的反矩陣：對角線對調、另外兩個變號、整個除以行列式。行列式是 0 就沒有反矩陣，回傳 null
    static double[][] inverse(double[][] m) {
        double det = m[0][0] * m[1][1] - m[0][1] * m[1][0];
        if (det == 0) return null;
        return new double[][] {{m[1][1] / det, -m[0][1] / det}, {-m[1][0] / det, m[0][0] / det}};
    }

    public static void main(String[] args) {
        double[][] back = inverse(new double[][] {{2, 1}, {1, 1}});
        System.out.printf("inverse = [[%.0f, %.0f], [%.0f, %.0f]]%n", back[0][0], back[0][1], back[1][0], back[1][1]);

        // 解 2x + y = 5、x + y = 3：把 (5, 3) 用反矩陣搬回去
        double[] b = {5, 3};
        System.out.printf("x = %.0f, y = %.0f%n", back[0][0] * b[0] + back[0][1] * b[1], back[1][0] * b[0] + back[1][1] * b[1]);

        if (inverse(new double[][] {{2, 4}, {1, 2}}) == null) System.out.println("[[2, 4], [1, 2]] has no inverse");
    }
}
`,
      python: `def inverse(m):
    """2 x 2 的反矩陣：對角線對調、另外兩個變號、整個除以行列式。行列式是 0 就沒有反矩陣，回傳 None"""
    det = m[0][0] * m[1][1] - m[0][1] * m[1][0]
    if det == 0:
        return None
    return [[m[1][1] / det, -m[0][1] / det], [-m[1][0] / det, m[0][0] / det]]


back = inverse([[2, 1], [1, 1]])
print(f"inverse = [[{back[0][0]:.0f}, {back[0][1]:.0f}], [{back[1][0]:.0f}, {back[1][1]:.0f}]]")

# 解 2x + y = 5、x + y = 3：把 (5, 3) 用反矩陣搬回去
b = [5, 3]
x = back[0][0] * b[0] + back[0][1] * b[1]
y = back[1][0] * b[0] + back[1][1] * b[1]
print(f"x = {x:.0f}, y = {y:.0f}")

if inverse([[2, 4], [1, 2]]) is None:
    print("[[2, 4], [1, 2]] has no inverse")
`,
      output: 'inverse = [[1, -1], [-1, 2]]\nx = 2, y = 1\n[[2, 4], [1, 2]] has no inverse',
    },
    uses: [
      '遊戲裡用滑鼠點東西：畫面是把場景乘上一串矩陣畫出來的。要知道你點的那個像素對到場景裡的哪個位置，就把滑鼠的座標乘上那串矩陣的反矩陣，搬回去。',
      '影像的色彩格式：影片常把紅綠藍三個數字用一個 3 × 3 的矩陣換成「亮度加兩個色差」來儲存，播放時再用反矩陣換回紅綠藍。',
      '古典密碼：1929 年數學家 Lester Hill 提出的希爾密碼，把一段字母當成向量，乘上一個矩陣加密，收到的人乘上反矩陣解密。所以加密用的矩陣一定要可逆，不然密文解不回來。',
      '統計：用一條直線去貼近一堆資料點（線性迴歸），公式裡就有一個反矩陣。資料裡有兩欄其實是同一件事的時候，那個矩陣不可逆，軟體會跳出警告。',
    ],
    sandbox,
  };

  // 座標圖：灰色虛線是原本的 L 形，黃色是現在的樣子（倒回去之後跟灰色重疊），淡藍色是現在的格線
  page.draw = (kit, s) => kit.board({ range: 5 }, (board) => {
    const still = { fixed: true, highlight: false };
    const at = (xy) => board.create('point', xy, { visible: false });
    const shape = (m, look) => board.create('polygon', SHAPE.map(p => at(apply(m, p))), { ...still, ...look, borders: { ...still, ...look.borders } });
    const now = shown(s);
    kit.movedPlane(board, at(column(now, 1)), at(column(now, 2)));
    shape(now, { fillColor: kit.NEW, fillOpacity: 0.7, borders: { strokeColor: kit.INK, strokeWidth: 2 } });
    shape(IDENTITY, { fillOpacity: 0, borders: { strokeColor: '#8a8478', strokeWidth: 2, dash: 2 } });
  });

  page.math = { MOVES, SHAPE, apply, multiply, det, inverse, shown };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'inverse', page);
})(typeof window !== 'undefined' ? window : globalThis);
