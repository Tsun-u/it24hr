// classroom/linear/matrix_multiplication.js — 線性代數小教室「矩陣乘法」這一頁：講義內容、連做兩個變換並交換先後的沙盒、圖形被搬動的圖（寫法見 classroom-handout skill）
(function (root) {
  // 矩陣寫成 [[a, b], [c, d]]（一列一列寫）
  const MOVES = {
    rotate: { name: '逆時針轉 90 度', m: [[0, -1], [1, 0]] },
    reflect: { name: '左右鏡射', m: [[-1, 0], [0, 1]] },
    shear: { name: '往右推斜', m: [[1, 1], [0, 1]] },
    scale: { name: '放大兩倍', m: [[2, 0], [0, 2]] },
  };
  const PAIRS = { turnflip: ['rotate', 'reflect'], shearturn: ['shear', 'rotate'], turnscale: ['rotate', 'scale'] };
  const IDENTITY = [[1, 0], [0, 1]];
  // 高瘦的 L 形：直的一豎比橫的一腳長，不管怎麼翻面、轉向都跟原本的樣子對不起來
  const SHAPE = [[0, 0], [1.5, 0], [1.5, 0.5], [0.5, 0.5], [0.5, 2], [0, 2]];
  const num = (n) => (n < 0 ? `−${-n}` : String(n));   // 負號用數學的減號，跟內文一致
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const column = (m, k) => [m[0][k - 1], m[1][k - 1]];
  const apply = (m, [x, y]) => [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y];
  // 矩陣相乘：第 i 列第 j 行是左邊的第 i 列跟右邊的第 j 行對應位置相乘再相加
  const multiply = (a, b) => a.map(row => [0, 1].map(j => row[0] * b[0][j] + row[1] * b[1][j] + 0));   // 加 0：0 乘負數會得到 −0，歸成 0
  const same = (m, n) => m.every((row, i) => row.every((v, j) => v === n[i][j]));
  const order = (s) => (s.swapped ? [...PAIRS[s.pair]].reverse() : PAIRS[s.pair]);
  // 先做 first 再做 second：後做的矩陣寫在左邊
  const combined = (s) => { const [first, second] = order(s); return multiply(MOVES[second].m, MOVES[first].m); };
  const commutes = (pairId) => { const [f, g] = PAIRS[pairId]; return same(multiply(MOVES[g].m, MOVES[f].m), multiply(MOVES[f].m, MOVES[g].m)); };

  const sandbox = {
    hint: '挑一組變換，再按「交換先後」，看黃色的圖形有沒有落在同一個地方。',
    ops: [
      { op: 'turnflip', label: '轉 90 度＋鏡射' },
      { op: 'shearturn', label: '推斜＋轉 90 度' },
      { op: 'turnscale', label: '轉 90 度＋放大' },
      { op: 'swap', label: '交換先後' },
    ],
    init: () => ({ pair: 'turnflip', swapped: false }),
    apply: (s, op) => (op === 'swap' ? { ...s, swapped: !s.swapped } : { pair: op, swapped: false }),
    label(op, s) {
      const [first, second] = order(s); const m = combined(s);
      return [
        `先${MOVES[first].name}，再${MOVES[second].name}`,
        `合起來：e₁ 到 ${pair(column(m, 1))}、e₂ 到 ${pair(column(m, 2))}`,
        commutes(s.pair) ? '這一組換順序，結果一樣' : '換個順序，結果不一樣',
      ].join('\n');
    },
  };

  const page = {
    layout: 'math',
    analogy: '修圖時先把照片逆時針轉 90 度再左右翻轉，跟先左右翻轉再轉 90 度，結果會一樣嗎？',
    summary: '不一樣：兩種順序做出來的照片，剛好差了半圈。連做兩個變換，就是把兩個矩陣相乘，而矩陣相乘不能隨便換順序。下次有人說「反正兩件事都要做，先後沒差」，你可以先問一句：這兩件事換個順序，結果真的一樣嗎？',
    review: [
      { text: '上一頁說，一個矩陣代表一個把整張平面搬動的動作，它的兩行是兩枝基本箭頭 $\\vec{e_1}$、$\\vec{e_2}$ 的新位置。', see: 'linear_transformation' },
      { quote: '搬完一次再搬一次，合起來還是一個把平面搬動的動作。它的矩陣長什麼樣子？' },
    ],
    frames: ['turnflip', 'swap', 'shearturn', 'swap', 'turnscale', 'swap'],
    concept: [
      '連做兩個線性變換，叫做這兩個變換的合成（composition）。做完之後格線還是平行等距、原點還是沒動，所以合成也是一個線性變換，有它自己的矩陣。這個矩陣就是兩個矩陣的乘積（product）。',
      '怎麼找這個矩陣？照上一頁的做法，追兩枝基本箭頭就好。假設先做 $B$ 再做 $A$：$\\vec{e_1}$ 先被 $B$ 搬到 $B$ 的第一行，接著這個位置再被 $A$ 搬一次。所以乘積的第一行，是 $A$ 乘上 $B$ 的第一行；第二行同理。',
      '寫的順序要留意：先做 $B$、再做 $A$，寫成 $AB$，後做的在左邊。原因是向量寫在最右邊：$AB\\vec{v}$ 是 $A(B\\vec{v})$，離向量最近的 $B$ 先動手。讀的時候從右邊讀到左邊。',
      '手算的規則是同一件事的另一個寫法：乘積第 $i$ 列、第 $j$ 行的那一格，是左邊矩陣的第 $i$ 列和右邊矩陣的第 $j$ 行，對應位置相乘再相加。$\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\begin{bmatrix} p & q \\\\ r & s \\end{bmatrix} = \\begin{bmatrix} ap + br & aq + bs \\\\ cp + dr & cq + ds \\end{bmatrix}$。',
      '矩陣乘法跟數字的乘法有一個很大的不同：$AB$ 和 $BA$ 通常不相等，也就是不能交換。先轉再翻和先翻再轉，照片最後的樣子不一樣。不過連乘三個的時候，先算哪兩個都可以：$(AB)C = A(BC)$，因為三個動作的先後沒有變。',
      '「什麼都不做」也是一個變換，它的矩陣 $I = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$ 叫單位矩陣（identity matrix）。任何矩陣乘上它都不變：$AI = IA = A$，就像數字乘以 1。',
      '矩陣不一定是 2 × 2。兩個矩陣能相乘的條件是：左邊的行數等於右邊的列數，這樣「一列乘一行」的時候數字才對得起來。3 列 2 行的矩陣乘上 2 列 4 行的矩陣，得到 3 列 4 行。',
    ],
    traps: [
      { wrong: '矩陣相乘可以交換，AB 等於 BA', right: '一般不相等。$AB$ 是先做 $B$ 再做 $A$，$BA$ 是先做 $A$ 再做 $B$，動作的先後不同，結果通常不同。只有某些特別的組合才會剛好相等，例如其中一個是放大兩倍。' },
      { wrong: 'AB 是先做 A、再做 B', right: '是先做 $B$、再做 $A$。向量寫在最右邊，離它最近的矩陣先作用，所以要從右邊讀到左邊。' },
      { wrong: '矩陣相乘，是同一個位置的數字相乘', right: '同一個位置相加是矩陣的加法。乘法是左邊的一列跟右邊的一行，對應位置相乘再全部加起來。' },
      { wrong: '任何兩個矩陣都可以相乘', right: '左邊的行數要等於右邊的列數。2 列 3 行的矩陣不能乘上另一個 2 列 3 行的矩陣。' },
      { wrong: '因為不能交換，所以括號也不能隨便換', right: '括號可以換：$(AB)C = A(BC)$。交換是改變動作的先後，換括號只是改變先算哪一個乘積，動作的先後沒有變。' },
    ],
    examples: [
      { title: '例題 1：$R = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$ 是逆時針轉 90 度，$M = \\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\end{bmatrix}$ 是左右鏡射。先轉再鏡射，合起來的矩陣是什麼？',
        steps: [
          { line: '先轉再鏡射 $= MR$', why: '後做的寫在左邊。' },
          { line: '$\\vec{e_1} \\xrightarrow{R} (0, 1) \\xrightarrow{M} (0, 1)$', why: '追第一枝：$R$ 把它轉到朝上（$R$ 的第一行）。朝上的箭頭左右鏡射之後沒有變。' },
          { line: '$\\vec{e_2} \\xrightarrow{R} (-1, 0) \\xrightarrow{M} (1, 0)$', why: '追第二枝：$R$ 把它轉到朝左（$R$ 的第二行）。朝左的箭頭左右鏡射之後朝右。' },
          { line: '$MR = \\begin{bmatrix} 0 & 1 \\\\ 1 & 0 \\end{bmatrix}$', why: '兩個新位置直的寫、左右並排。' },
        ],
        answer: '先轉 90 度再左右鏡射，合起來是把 $\\vec{e_1}$、$\\vec{e_2}$ 對調的那個變換。' },
      { title: '例題 2：換個順序，先鏡射再轉，$RM$ 是多少？這次用「列乘行」的規則算。',
        steps: [
          { line: '$RM = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix} \\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\end{bmatrix}$', why: '先鏡射再轉，後做的 $R$ 在左邊。' },
          { line: '第 1 列：$\\ 0 \\times (-1) + (-1) \\times 0 = 0$，$\\quad 0 \\times 0 + (-1) \\times 1 = -1$', why: '$R$ 的第 1 列 $(0, -1)$，分別跟 $M$ 的第 1 行 $(-1, 0)$、第 2 行 $(0, 1)$ 對應相乘再相加。' },
          { line: '第 2 列：$\\ 1 \\times (-1) + 0 \\times 0 = -1$，$\\quad 1 \\times 0 + 0 \\times 1 = 0$', why: '$R$ 的第 2 列 $(1, 0)$，一樣跟 $M$ 的兩行各算一次。' },
          { line: '$RM = \\begin{bmatrix} 0 & -1 \\\\ -1 & 0 \\end{bmatrix}$', why: '四格填回去。' },
        ],
        answer: '$RM$ 的每一格都是 $MR$ 的相反數，兩種順序的結果差了半圈。這就是開頭那個問題的答案。' },
      { title: '例題 3：反過來問。照片已經逆時針轉了 90 度（$R$），要再乘上哪一個矩陣 $X$ 才會回到原樣，也就是 $XR = I$？',
        steps: [
          { line: '$X = \\begin{bmatrix} 0 & 1 \\\\ -1 & 0 \\end{bmatrix}$', why: '逆時針轉 90 度的反動作是順時針轉 90 度：它把 $\\vec{e_1}$ 搬到 $(0, -1)$、$\\vec{e_2}$ 搬到 $(1, 0)$。' },
          { line: '$\\vec{e_1} \\xrightarrow{R} (0, 1) \\xrightarrow{X} 0 \\begin{bmatrix} 0 \\\\ -1 \\end{bmatrix} + 1 \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} = (1, 0)$', why: '驗算第一枝：轉過去再轉回來，回到原位。' },
          { line: '$\\vec{e_2} \\xrightarrow{R} (-1, 0) \\xrightarrow{X} -1 \\begin{bmatrix} 0 \\\\ -1 \\end{bmatrix} + 0 \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} = (0, 1)$', why: '驗算第二枝，也回到原位。' },
          { line: '$XR = \\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix} = I$', why: '兩枝都沒動，合起來就是單位矩陣。' },
        ],
        answer: '$X$ 是順時針轉 90 度。能把另一個矩陣的動作倒回去的矩陣叫反矩陣，後面有一頁專門講。' },
    ],
    tryit: [
      { prompt: '$A = \\begin{bmatrix} 1 & 2 \\\\ 0 & 1 \\end{bmatrix}$、$B = \\begin{bmatrix} 3 & 0 \\\\ 1 & 2 \\end{bmatrix}$。$AB$ 是多少？',
        options: ['$\\begin{bmatrix} 3 & 0 \\\\ 0 & 2 \\end{bmatrix}$', '$\\begin{bmatrix} 3 & 6 \\\\ 1 & 4 \\end{bmatrix}$', '$\\begin{bmatrix} 5 & 4 \\\\ 1 & 2 \\end{bmatrix}$', '$\\begin{bmatrix} 4 & 2 \\\\ 1 & 3 \\end{bmatrix}$'], answer: 2,
        why: [
          '這是同一個位置的數字相乘。矩陣乘法是一列乘一行。',
          '這是 $BA$：把兩個矩陣的左右順序弄反了。',
          '第 1 列：$1 \\times 3 + 2 \\times 1 = 5$、$1 \\times 0 + 2 \\times 2 = 4$。第 2 列：$0 \\times 3 + 1 \\times 1 = 1$、$0 \\times 0 + 1 \\times 2 = 2$。',
          '這是同一個位置的數字相加，那是矩陣的加法 $A + B$。',
        ] },
      { prompt: '$H$ 是往右推斜、$R$ 是逆時針轉 90 度。「先推斜、再轉 90 度」合起來的矩陣怎麼寫？',
        options: ['$HR$', '$RH$', '$H + R$', '兩種寫法都可以'], answer: 1,
        why: [
          '$HR$ 是先做右邊的 $R$、再做 $H$，也就是先轉再推斜，順序反了。',
          '後做的寫在左邊：先做的 $H$ 靠近向量，在右邊。',
          '加法是把兩個變換的結果相加，不是一個接一個做。',
          '推斜和轉 90 度換順序，結果不一樣，所以 $RH$ 和 $HR$ 是不同的矩陣。',
        ] },
      { prompt: '$A$、$B$、$C$ 都是 2 × 2 的矩陣。下面哪一句一定成立？',
        options: ['$AB = BA$', '$(AB)C = A(BC)$', '$AB$ 的每一格是 $A$、$B$ 同一格相乘', '$AB$ 是一個 4 × 4 的矩陣'], answer: 1,
        why: [
          '一般不成立。先轉再鏡射和先鏡射再轉就不一樣。',
          '三個動作的先後都是 $C$、$B$、$A$，只是先把哪兩個合起來算，結果一樣。',
          '每一格是 $A$ 的一列和 $B$ 的一行，對應位置相乘再相加。',
          '2 × 2 乘 2 × 2 還是 2 × 2：平面上的變換連做兩次，還是平面上的變換。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

#define N 2

/* 矩陣相乘：第 i 列第 j 行是左邊的第 i 列和右邊的第 j 行，對應位置相乘再相加 */
void multiply(int a[N][N], int b[N][N], int result[N][N]) {
    for (int i = 0; i < N; i++) {
        for (int j = 0; j < N; j++) {
            result[i][j] = 0;
            for (int k = 0; k < N; k++) {
                result[i][j] += a[i][k] * b[k][j];
            }
        }
    }
}

void show(const char *name, int m[N][N]) {
    printf("%s = [[%d, %d], [%d, %d]]\\n", name, m[0][0], m[0][1], m[1][0], m[1][1]);
}

int main(void) {
    int turn[N][N] = {{0, -1}, {1, 0}};   /* 逆時針轉 90 度 */
    int flip[N][N] = {{-1, 0}, {0, 1}};   /* 左右鏡射 */
    int result[N][N];

    multiply(flip, turn, result);   /* 先轉再鏡射：後做的在左邊 */
    show("flip after turn", result);
    multiply(turn, flip, result);   /* 先鏡射再轉 */
    show("turn after flip", result);
    return 0;
}
`,
      cpp: `#include <iostream>
#include <string>
#include <vector>

using Matrix = std::vector<std::vector<int>>;

// 矩陣相乘：第 i 列第 j 行是左邊的第 i 列和右邊的第 j 行，對應位置相乘再相加
Matrix multiply(const Matrix& a, const Matrix& b) {
    Matrix result(a.size(), std::vector<int>(b[0].size(), 0));
    for (size_t i = 0; i < a.size(); i++) {
        for (size_t j = 0; j < b[0].size(); j++) {
            for (size_t k = 0; k < b.size(); k++) {
                result[i][j] += a[i][k] * b[k][j];
            }
        }
    }
    return result;
}

void show(const std::string& name, const Matrix& m) {
    std::cout << name << " = [[" << m[0][0] << ", " << m[0][1] << "], [" << m[1][0] << ", " << m[1][1] << "]]\\n";
}

int main() {
    Matrix turn = {{0, -1}, {1, 0}};   // 逆時針轉 90 度
    Matrix flip = {{-1, 0}, {0, 1}};   // 左右鏡射

    show("flip after turn", multiply(flip, turn));   // 先轉再鏡射：後做的在左邊
    show("turn after flip", multiply(turn, flip));   // 先鏡射再轉
}
`,
      java: `public class Main {
    // 矩陣相乘：第 i 列第 j 行是左邊的第 i 列和右邊的第 j 行，對應位置相乘再相加
    static int[][] multiply(int[][] a, int[][] b) {
        int[][] result = new int[a.length][b[0].length];
        for (int i = 0; i < a.length; i++) {
            for (int j = 0; j < b[0].length; j++) {
                for (int k = 0; k < b.length; k++) {
                    result[i][j] += a[i][k] * b[k][j];
                }
            }
        }
        return result;
    }

    static void show(String name, int[][] m) {
        System.out.println(name + " = [[" + m[0][0] + ", " + m[0][1] + "], [" + m[1][0] + ", " + m[1][1] + "]]");
    }

    public static void main(String[] args) {
        int[][] turn = {{0, -1}, {1, 0}};   // 逆時針轉 90 度
        int[][] flip = {{-1, 0}, {0, 1}};   // 左右鏡射

        show("flip after turn", multiply(flip, turn));   // 先轉再鏡射：後做的在左邊
        show("turn after flip", multiply(turn, flip));   // 先鏡射再轉
    }
}
`,
      python: `def multiply(a, b):
    """矩陣相乘：第 i 列第 j 行是左邊的第 i 列和右邊的第 j 行，對應位置相乘再相加"""
    result = [[0] * len(b[0]) for _ in a]
    for i in range(len(a)):
        for j in range(len(b[0])):
            for k in range(len(b)):
                result[i][j] += a[i][k] * b[k][j]
    return result


turn = [[0, -1], [1, 0]]   # 逆時針轉 90 度
flip = [[-1, 0], [0, 1]]   # 左右鏡射

print("flip after turn =", multiply(flip, turn))   # 先轉再鏡射：後做的在左邊
print("turn after flip =", multiply(turn, flip))   # 先鏡射再轉
`,
      output: 'flip after turn = [[0, 1], [1, 0]]\nturn after flip = [[0, -1], [-1, 0]]',
    },
    uses: [
      '修圖軟體：旋轉、翻轉、縮放一個接一個疊上去，這些動作可以先乘成一個矩陣，最後只對照片重算一次。網頁上用來旋轉、縮放畫面元素的 CSS transform 功能，也是把一串變形乘成一個矩陣再畫。',
      '3D 繪圖：一個模型要先擺到場景裡、再換成鏡頭看到的角度、再投影到螢幕上，三個矩陣先乘成一個，每個頂點就只要乘一次。',
      '機器手臂：每個關節的轉動是一個矩陣，從底座一路乘到手掌，就知道手掌在空間裡的位置和方向。關節轉動的順序不同，手掌到的地方就不同。',
      '神經網路：每一層是一個矩陣。如果層和層之間什麼都不加，幾層矩陣乘起來還是一個矩陣，等於只有一層；所以每一層後面都要接一個不是線性的步驟。',
    ],
    sandbox,
  };

  // 座標圖：灰色虛線是原本的 L 形，藍色虛線是只做完第一個變換，黃色實心是兩個都做完；淡藍色是最後的格線
  const COLOR = { 1: '#2563eb', 2: '#b45309', before: '#8a8478' };
  page.draw = (kit, s) => kit.board({ range: 5 }, (board) => {
    const still = { fixed: true, highlight: false };
    const at = (xy) => board.create('point', xy, { visible: false });
    const shape = (m, look) => board.create('polygon', SHAPE.map(p => at(apply(m, p))), { ...still, ...look, borders: { ...still, ...look.borders } });
    const all = combined(s);
    const e1 = at(column(all, 1)), e2 = at(column(all, 2));
    kit.movedPlane(board, e1, e2);
    shape(IDENTITY, { fillOpacity: 0, borders: { strokeColor: COLOR.before, strokeWidth: 2, dash: 2 } });
    shape(MOVES[order(s)[0]].m, { fillOpacity: 0, borders: { strokeColor: COLOR[1], strokeWidth: 2, dash: 2 } });
    shape(all, { fillColor: kit.NEW, fillOpacity: 0.7, borders: { strokeColor: kit.INK, strokeWidth: 2 } });
  });

  page.math = { MOVES, PAIRS, SHAPE, apply, multiply, combined, commutes };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'matrix_multiplication', page);
})(typeof window !== 'undefined' ? window : globalThis);
