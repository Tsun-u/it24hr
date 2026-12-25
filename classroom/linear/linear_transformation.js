// classroom/linear/linear_transformation.js — 線性代數小教室「線性變換與矩陣」這一頁：講義內容、套用變換和拖基本箭頭的沙盒、被搬動的格線圖（寫法見 classroom-handout skill）
(function (root) {
  // 矩陣寫成 [[a, b], [c, d]]（一列一列寫）；第一行 (a, c) 是 e₁ 的新位置，第二行 (b, d) 是 e₂ 的新位置
  const PRESETS = {
    identity: { name: '不動', m: [[1, 0], [0, 1]] },
    rotate: { name: '逆時針轉 90 度', m: [[0, -1], [1, 0]] },
    scale: { name: '放大兩倍', m: [[2, 0], [0, 2]] },
    shear: { name: '往右推斜', m: [[1, 1], [0, 1]] },
    reflect: { name: '左右鏡射', m: [[-1, 0], [0, 1]] },
  };
  const LIMIT = 2;   // 基本箭頭的箭頭端可以拖到的範圍
  const SAMPLE = [2, 1];   // 圖上跟著被搬動的那一個點
  const clamp = (n) => Math.max(-LIMIT, Math.min(LIMIT, Math.round(n)));
  const num = (n) => (n < 0 ? `−${-n}` : String(n));   // 負號用數學的減號，跟內文一致
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const column = (m, k) => [m[0][k - 1], m[1][k - 1]];   // 第 k 行（直的）
  const apply = (m, [x, y]) => [m[0][0] * x + m[0][1] * y, m[1][0] * x + m[1][1] * y];
  const same = (m, n) => m.every((row, i) => row.every((v, j) => v === n[i][j]));
  const nameOf = (m) => (Object.values(PRESETS).find(p => same(p.m, m)) || { name: '你拖出來的變換' }).name;

  const sandbox = {
    hint: '套一個變換，或拖 e₁、e₂ 箭頭端的圓點。每次都看黃色的 (2, 1)：它是不是永遠落在「2 枝 e₁ 加 1 枝 e₂」的地方？',
    drag: '這張也可以按住箭頭端的圓點拖動',
    ops: Object.entries(PRESETS).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ m: PRESETS.identity.m }),
    apply(s, op) {
      if (typeof op === 'string') return { m: PRESETS[op].m };
      const [, k, x, y] = op;   // drag：拖 e₁（k = 1）或 e₂（k = 2）的箭頭端，等於改矩陣的第 k 行
      const [e1, e2] = [column(s.m, 1), column(s.m, 2)];
      const [c1, c2] = k === 1 ? [[clamp(x), clamp(y)], e2] : [e1, [clamp(x), clamp(y)]];
      return { m: [[c1[0], c2[0]], [c1[1], c2[1]]] };
    },
    label(op, s) {
      const [e1, e2] = [column(s.m, 1), column(s.m, 2)];
      return `${nameOf(s.m)}：e₁ 到 ${pair(e1)}、e₂ 到 ${pair(e2)}\n${pair(SAMPLE)} 被搬到 ${SAMPLE[0]} × ${pair(e1)} + ${SAMPLE[1]} × ${pair(e2)} = ${pair(apply(s.m, SAMPLE))}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '在手機上用兩指把照片轉個角度，幾百萬個像素各自要搬去哪裡，手機是怎麼知道的？',
    summary: '手機不用記幾百萬個像素各自要去哪裡。它只記兩枝基本箭頭被轉到哪裡，一共四個數字，排起來就是一個矩陣；每個像素的新位置，都用這四個數字算出來。下次看到一個矩陣，可以先讀它的兩行：那是兩枝基本箭頭的新位置，整張平面跟著它們走。',
    review: [
      { text: '上一頁說，平面上任何一個位置，都是兩枝不同方向的箭頭的線性組合。', see: 'linear_combination' },
      '挑最好算的兩枝：$\\vec{e_1} = (1, 0)$ 往右一格、$\\vec{e_2} = (0, 1)$ 往上一格。這樣 $(2, 1)$ 就是 $2\\vec{e_1} + 1\\vec{e_2}$，分量剛好就是係數。',
      { quote: '如果整張平面被搬動了，只要知道這兩枝去了哪裡，其他每個點是不是就都知道了？' },
    ],
    frames: ['identity', 'rotate', 'scale', 'shear', 'reflect'],
    concept: [
      '變換（transformation）是一個把平面上每個點搬到新位置的動作：旋轉、放大、推斜、翻面都是。把點想成從原點畫出去的箭頭，變換就是把每一枝箭頭換成另一枝。',
      '線性變換（linear transformation）是其中特別規矩的一種：搬完之後，原本的格線還是直線、還是互相平行、間隔還是一樣寬，而且原點留在原地。圖上淡藍色的線就是被搬動之後的格線。把整張圖平移、或是把格線彎成曲線，都不是線性變換。',
      '格線保持平行又等距，有一個很實用的結果：線性組合的係數搬完之後不會變。$(2, 1)$ 原本是 $2\\vec{e_1} + 1\\vec{e_2}$，搬完之後它在「2 倍的新 $\\vec{e_1}$ 加 1 倍的新 $\\vec{e_2}$」。所以只要知道 $\\vec{e_1}$、$\\vec{e_2}$ 兩枝被搬到哪裡，平面上每個點的去向就全部決定了。',
      '把這兩個新位置直的寫、左右並排，就是這個變換的矩陣（matrix）。逆時針轉 90 度會把 $\\vec{e_1}$ 搬到 $(0, 1)$、$\\vec{e_2}$ 搬到 $(-1, 0)$，矩陣寫成 $\\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$。矩陣直的一排叫行（column）、橫的一排叫列（row）：第一行是 $\\vec{e_1}$ 的新位置，第二行是 $\\vec{e_2}$ 的新位置。',
      '矩陣乘上向量，算的就是「這個點被搬到哪裡」：$\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = x \\begin{bmatrix} a \\\\ c \\end{bmatrix} + y \\begin{bmatrix} b \\\\ d \\end{bmatrix} = \\begin{bmatrix} ax + by \\\\ cx + dy \\end{bmatrix}$。中間那一步是觀念：$x$ 倍的第一行加 $y$ 倍的第二行。最右邊是手算時的寫法：每一列跟向量對應的位置相乘再相加。',
    ],
    traps: [
      { wrong: '矩陣就是把數字排成表格，方便整理資料', right: '矩陣可以拿來當表格，但在線性代數裡它代表一個動作：把整張平面上的每個點搬到新位置。' },
      { wrong: '矩陣橫的一排是基本箭頭的新位置', right: '是直的一排。台灣的課本把直的叫行（column）、橫的叫列（row）；第一行是 $\\vec{e_1}$ 的新位置，第二行是 $\\vec{e_2}$ 的。中國的教材行、列的叫法剛好相反，查資料時要留意。' },
      { wrong: '矩陣乘向量，是同一個位置的數字相乘', right: '矩陣和向量的形狀不一樣，沒有「同一個位置」可以對。算法是 $x$ 倍的第一行加 $y$ 倍的第二行。' },
      { wrong: '只要是把平面搬動，就是線性變換', right: '線性變換要讓原點留在原地、格線保持平行等距。平移會搬走原點，所以不是；它沒辦法用一個 2 × 2 的矩陣乘出來。' },
      { wrong: '要描述一個變換，得把每個點的去向都記下來', right: '只要記兩枝基本箭頭的去向，一共四個數字。其他的點都用線性組合算得出來。' },
    ],
    examples: [
      { title: '例題 1：$A = \\begin{bmatrix} 1 & 1 \\\\ 0 & 1 \\end{bmatrix}$（往右推斜），$\\vec{v} = (2, 3)$。$A\\vec{v}$ 是多少？',
        steps: [
          { line: '第一行 $(1, 0)$、第二行 $(1, 1)$', why: '先讀矩陣的兩行：$\\vec{e_1}$ 留在 $(1, 0)$，$\\vec{e_2}$ 被推到 $(1, 1)$。' },
          { line: '$A\\vec{v} = 2 \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} + 3 \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$', why: '$\\vec{v} = (2, 3)$ 是 2 倍的 $\\vec{e_1}$ 加 3 倍的 $\\vec{e_2}$，搬完之後係數不變。' },
          { line: '$= \\begin{bmatrix} 2 \\\\ 0 \\end{bmatrix} + \\begin{bmatrix} 3 \\\\ 3 \\end{bmatrix} = \\begin{bmatrix} 5 \\\\ 3 \\end{bmatrix}$', why: '各自伸縮再相加。' },
        ],
        answer: '$(2, 3)$ 被搬到 $(5, 3)$：高度沒變，往右被推了 3 格。' },
      { title: '例題 2：把平面逆時針轉 90 度，矩陣怎麼寫？$(3, 2)$ 會被轉到哪裡？',
        steps: [
          { line: '$\\vec{e_1} = (1, 0) \\to (0, 1)$　　$\\vec{e_2} = (0, 1) \\to (-1, 0)$', why: '先看兩枝基本箭頭：往右的那枝轉完朝上，往上的那枝轉完朝左。' },
          { line: '$R = \\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$', why: '把兩個新位置直的寫、左右並排。' },
          { line: '$R \\begin{bmatrix} 3 \\\\ 2 \\end{bmatrix} = 3 \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} + 2 \\begin{bmatrix} -1 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} -2 \\\\ 3 \\end{bmatrix}$', why: '3 倍的第一行加 2 倍的第二行。' },
        ],
        answer: '$(3, 2)$ 被轉到 $(-2, 3)$。不用背公式，矩陣是從兩枝基本箭頭的去向讀出來的。' },
      { title: '例題 3：反過來問。一個變換把 $\\vec{e_1}$ 搬到 $(2, 1)$、$\\vec{e_2}$ 搬到 $(-1, 1)$。哪一個點會被搬到 $(3, 3)$？',
        steps: [
          { line: '$x \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} + y \\begin{bmatrix} -1 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 3 \\\\ 3 \\end{bmatrix}$', why: '把要找的點叫 $(x, y)$：它被搬到 $x$ 倍的第一行加 $y$ 倍的第二行。' },
          { line: ['$2x - y = 3$', '$x + y = 3$'], why: '兩個分量各寫成一條式子。' },
          { line: '$3x = 6 \\ \\Rightarrow\\ x = 2$', why: '兩條式子相加，$y$ 剛好消掉。' },
          { line: '$y = 3 - x = 1$', why: '代回第二條式子。' },
        ],
        answer: '$(2, 1)$ 被搬到 $(3, 3)$。驗算：$2 \\times (2, 1) + 1 \\times (-1, 1) = (4 - 1,\\ 2 + 1) = (3, 3)$。' },
    ],
    tryit: [
      { prompt: '$A = \\begin{bmatrix} 3 & 0 \\\\ 1 & 2 \\end{bmatrix}$、$\\vec{v} = (1, 2)$。$A\\vec{v}$ 是多少？',
        options: ['$(3, 5)$', '$(3, 4)$', '$(5, 4)$', '$(3, 2)$'], answer: 0,
        why: [
          '1 倍的第一行 $(3, 1)$ 加 2 倍的第二行 $(0, 2)$：$(3 + 0,\\ 1 + 4) = (3, 5)$。',
          '第二個分量少加了第一行的 1：是 $1 \\times 1 + 2 \\times 2 = 5$。',
          '這是把橫的一排當成基本箭頭的新位置，算成 $1 \\times (3, 0) + 2 \\times (1, 2)$。要用直的一排。',
          '這是拿第一行 $(3, 1)$ 跟 $\\vec{v}$ 同一個位置相乘：$3 \\times 1$、$1 \\times 2$。矩陣乘向量不是對應位置相乘，而且第二行還沒用到。',
        ] },
      { prompt: '哪一個矩陣是「左右鏡射」（往右的變成往左，上下不變）？',
        options: ['$\\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}$', '$\\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\end{bmatrix}$', '$\\begin{bmatrix} 0 & 1 \\\\ 1 & 0 \\end{bmatrix}$', '$\\begin{bmatrix} -1 & 0 \\\\ 0 & -1 \\end{bmatrix}$'], answer: 1,
        why: [
          '這個矩陣的 $\\vec{e_1}$ 沒動、$\\vec{e_2}$ 從朝上變成朝下，是上下鏡射。',
          '$\\vec{e_1}$ 從 $(1, 0)$ 變成 $(-1, 0)$，$\\vec{e_2}$ 留在 $(0, 1)$：左右反過來、上下不變。',
          '這個矩陣把 $\\vec{e_1}$ 和 $\\vec{e_2}$ 對調，是沿著斜線 $y = x$ 翻面。',
          '兩枝都反過來，等於把整張平面轉 180 度。',
        ] },
      { prompt: '下面哪一個不是線性變換？',
        options: ['把平面以原點為中心轉 30 度', '把平面的左右拉寬成 3 倍', '把每個點往右移 2 格', '把每個點都搬到原點'], answer: 2,
        why: [
          '旋轉之後原點沒動，格線還是平行等距，是線性變換。',
          '只往左右拉開，原點沒動、格線還是平行等距，是線性變換，矩陣是 $\\begin{bmatrix} 3 & 0 \\\\ 0 & 1 \\end{bmatrix}$。',
          '平移把原點搬到 $(2, 0)$。線性變換一定讓原點留在原地。',
          '這是零矩陣 $\\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}$ 代表的變換。整張平面被壓成一個點，很極端，但原點沒動，還是線性變換。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 矩陣乘向量：每一列跟向量對應的位置相乘再相加 */
void transform(int matrix[2][2], int vector[2], int result[2]) {
    for (int i = 0; i < 2; i++) {
        result[i] = matrix[i][0] * vector[0] + matrix[i][1] * vector[1];
    }
}

int main(void) {
    int rotate[2][2] = {{0, -1}, {1, 0}};   /* 逆時針轉 90 度 */
    int shear[2][2] = {{1, 1}, {0, 1}};     /* 往右推斜 */
    int p[2] = {3, 2}, q[2] = {2, 3}, moved[2];

    transform(rotate, p, moved);
    printf("rotate (3, 2) -> (%d, %d)\\n", moved[0], moved[1]);
    transform(shear, q, moved);
    printf("shear (2, 3) -> (%d, %d)\\n", moved[0], moved[1]);
    return 0;
}
`,
      cpp: `#include <array>
#include <iostream>

using Vector = std::array<int, 2>;
using Matrix = std::array<Vector, 2>;

// 矩陣乘向量：每一列跟向量對應的位置相乘再相加
Vector transform(const Matrix& matrix, const Vector& vector) {
    Vector result{};
    for (int i = 0; i < 2; i++) {
        result[i] = matrix[i][0] * vector[0] + matrix[i][1] * vector[1];
    }
    return result;
}

int main() {
    Matrix rotate = {{{0, -1}, {1, 0}}};   // 逆時針轉 90 度
    Matrix shear = {{{1, 1}, {0, 1}}};     // 往右推斜

    Vector moved = transform(rotate, {3, 2});
    std::cout << "rotate (3, 2) -> (" << moved[0] << ", " << moved[1] << ")\\n";
    moved = transform(shear, {2, 3});
    std::cout << "shear (2, 3) -> (" << moved[0] << ", " << moved[1] << ")\\n";
}
`,
      java: `public class Main {
    // 矩陣乘向量：每一列跟向量對應的位置相乘再相加
    static int[] transform(int[][] matrix, int[] vector) {
        int[] result = new int[2];
        for (int i = 0; i < 2; i++) {
            result[i] = matrix[i][0] * vector[0] + matrix[i][1] * vector[1];
        }
        return result;
    }

    public static void main(String[] args) {
        int[][] rotate = {{0, -1}, {1, 0}};   // 逆時針轉 90 度
        int[][] shear = {{1, 1}, {0, 1}};     // 往右推斜

        int[] moved = transform(rotate, new int[] {3, 2});
        System.out.println("rotate (3, 2) -> (" + moved[0] + ", " + moved[1] + ")");
        moved = transform(shear, new int[] {2, 3});
        System.out.println("shear (2, 3) -> (" + moved[0] + ", " + moved[1] + ")");
    }
}
`,
      python: `def transform(matrix, vector):
    """矩陣乘向量：每一列跟向量對應的位置相乘再相加"""
    return [row[0] * vector[0] + row[1] * vector[1] for row in matrix]


rotate = [[0, -1], [1, 0]]   # 逆時針轉 90 度
shear = [[1, 1], [0, 1]]     # 往右推斜

moved = transform(rotate, [3, 2])
print(f"rotate (3, 2) -> ({moved[0]}, {moved[1]})")
moved = transform(shear, [2, 3])
print(f"shear (2, 3) -> ({moved[0]}, {moved[1]})")
`,
      output: 'rotate (3, 2) -> (-2, 3)\nshear (2, 3) -> (5, 3)',
    },
    uses: [
      '修圖和相機：旋轉、縮放、翻面、校正歪斜的照片，每一種都是一個矩陣，套在每個像素的位置上。',
      '字型：字型檔裡沒有斜體的時候，瀏覽器和文書軟體會把正體字往右推斜來代替，用的就是這一頁的推斜矩陣。',
      '遊戲和 3D 繪圖：模型上每個頂點的位置都是一個向量，轉動視角、移動鏡頭時，顯示卡每一個畫面要對幾百萬個頂點做矩陣乘法。',
      '機器學習：神經網路的每一層，主要的計算就是一個矩陣乘上一個向量。',
    ],
    sandbox,
  };

  // 座標圖：淡藍色是被搬動之後的格線，黃色是原本的單位正方形，藍、橘兩枝是 e₁、e₂ 的新位置，綠色是 (2, 1) 被搬到的地方。
  // 互動圖的格線和圖形都跟著 e₁、e₂ 的箭頭端算，拖的時候整張圖一起動
  const COLOR = { 1: '#2563eb', 2: '#b45309', result: '#15803d' };
  page.draw = (kit, s, { sandbox: live = false, act } = {}) => kit.board({ range: 5, live }, (board) => {
    const still = { fixed: true, highlight: false };
    const tip = (k) => {
      const point = board.create('point', column(s.m, k), { name: '', size: live ? 5 : 0, color: COLOR[k], fixed: !live, snapToGrid: true, showInfobox: false });
      if (!live) return point;
      point.on('drag', () => { if (clamp(point.X()) !== point.X() || clamp(point.Y()) !== point.Y()) point.moveTo([clamp(point.X()), clamp(point.Y())]); });
      point.on('up', () => act(['drag', k, point.X(), point.Y()]));
      return point;
    };
    const e1 = tip(1), e2 = tip(2);
    const moved = kit.movedPlane(board, e1, e2);   // 原本在 (x, y) 的點被搬到 x 倍的新 e₁ 加 y 倍的新 e₂
    board.create('polygon', [moved(0, 0), e1, moved(1, 1), e2], { fillColor: kit.NEW, fillOpacity: 0.6, borders: { strokeColor: kit.INK, strokeWidth: 1, ...still }, ...still });
    const arrow = (to, color) => board.create('arrow', [[0, 0], to], { strokeColor: color, strokeWidth: 3, lastArrow: { type: 2, size: 4 }, ...still });
    // 名字寫在箭頭端往外一點的地方：沿著箭頭的方向再多走半格
    const name = (point, text, color) => {
      const out = (n) => n + 0.55 * n / (Math.hypot(point.X(), point.Y()) || 1);
      board.create('text', [() => out(point.X()), () => out(point.Y()), text], { fontSize: 18, color, anchorX: 'middle', anchorY: 'middle', ...still });
    };
    arrow(moved(...SAMPLE), COLOR.result);
    arrow(e1, COLOR[1]); name(e1, 'e₁', COLOR[1]);
    arrow(e2, COLOR[2]); name(e2, 'e₂', COLOR[2]);
  });

  page.math = { PRESETS, LIMIT, SAMPLE, column, apply };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'linear_transformation', page);
})(typeof window !== 'undefined' ? window : globalThis);
