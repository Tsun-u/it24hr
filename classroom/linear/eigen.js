// classroom/linear/eigen.js — 線性代數小教室「特徵值與特徵向量」這一頁：講義內容、拖一枝箭頭找「方向沒變」的沙盒、座標圖（寫法見 classroom-handout skill）
(function (root) {
  // 矩陣寫成 [[a, b], [c, d]]（一列一列寫）
  const MOVES = {
    stretch: { name: '橫向拉寬兩倍', m: [[2, 0], [0, 1]] },
    mix: { name: '斜著拉長', m: [[2, 1], [1, 2]] },
    shear: { name: '往右推斜', m: [[1, 1], [0, 1]] },
    rotate: { name: '逆時針轉 90 度', m: [[0, -1], [1, 0]] },
  };
  const LIMIT = 2;   // v 的箭頭端可以拖到的範圍
  const clamp = (n) => Math.max(-LIMIT, Math.min(LIMIT, Math.round(n)));
  const num = (n) => (n < 0 ? `−${-n}` : String(n));   // 負號用數學的減號，跟內文一致
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const apply = (m, [x, y]) => [m[0][0] * x + m[0][1] * y + 0, m[1][0] * x + m[1][1] * y + 0];
  const isZero = (v) => !v[0] && !v[1];
  // v 被搬動之後還在同一條線上嗎：是的話回傳被拉長的倍數（特徵值），不是回傳 null；v 不能是零向量
  function stretchOf(m, v) {
    const [x, y] = apply(m, v);
    if (x * v[1] !== y * v[0]) return null;
    return v[0] ? x / v[0] : y / v[1];
  }
  // 2 × 2 矩陣的特徵值：解 λ² − (a + d)λ + (ad − bc) = 0，大的在前；沒有實數解回傳 null
  function eigenvalues(m) {
    const sum = m[0][0] + m[1][1], product = m[0][0] * m[1][1] - m[0][1] * m[1][0];
    const inside = sum * sum - 4 * product;
    if (inside < 0) return null;
    return [(sum + Math.sqrt(inside)) / 2, (sum - Math.sqrt(inside)) / 2];
  }

  const sandbox = {
    hint: '拖 v 箭頭端的圓點，找找看哪些方向的 v，被搬動之後還在灰色虛線上。',
    drag: '這張也可以按住箭頭端的圓點拖動',
    ops: Object.entries(MOVES).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ kind: 'stretch', v: [2, 1] }),
    apply(s, op) {
      if (typeof op === 'string') return { ...s, kind: op };
      const [, x, y] = op;   // drag：拖 v 的箭頭端
      return { ...s, v: [clamp(x), clamp(y)] };
    },
    label(op, s) {
      const { name, m } = MOVES[s.kind];
      if (isZero(s.v)) return `${name}：v = (0, 0)\n零向量不算特徵向量，把 v 拖離原點`;
      const first = `${name}：v = ${pair(s.v)} 被搬到 Av = ${pair(apply(m, s.v))}`;
      const times = stretchOf(m, s.v);
      return times === null ? `${first}\nAv 離開了 v 所在的那條線，v 不是特徵向量` : `${first}\nAv = ${num(times)}v：還在同一條線上，v 是特徵向量，特徵值 ${num(times)}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '把一張照片橫向拉寬，照片裡哪些方向的線條，拉完之後還指著原來的方向？',
    summary: '水平和垂直的線條。橫向拉寬把水平方向拉長、垂直方向保持不變，這兩個方向是這個變換的特徵向量，被拉長的倍數是特徵值；其他斜的線條都被拉歪了。下次面對一個複雜的變化，一張被拉扯的照片、一個反覆發生的過程，你可以先找找看：有沒有哪些方向，在裡面只是單純變長或變短？找到它們，事情就簡單很多。',
    review: [
      { text: '線性變換那一頁看過：一個矩陣把整張平面搬動，大部分的箭頭被搬完之後，方向都變了。', see: 'linear_transformation' },
      { quote: '有沒有哪幾枝箭頭比較特別：被搬動之後，還留在自己原本的那條線上？' },
      '如果有，在那個方向上矩陣做的事就很單純，只是乘上一個數字。',
    ],
    frames: ['mix', ['drag', 1, 1], ['drag', 1, -1], 'rotate', 'shear', ['drag', 2, 0]],
    concept: [
      '矩陣 $A$ 搬動平面的時候，如果某一枝不是零向量的箭頭 $\\vec{v}$ 被搬完之後，還在自己原本的那條線上，只是變長、變短或反過來，$\\vec{v}$ 就叫 $A$ 的特徵向量（eigenvector）。寫成式子是 $A\\vec{v} = \\lambda\\vec{v}$，那個倍數 $\\lambda$ 叫特徵值（eigenvalue）。',
      '特徵值說的是那個方向上被拉長幾倍：2 是拉長兩倍，1 是完全沒變，0.5 是縮成一半，負的是反過來，0 是被壓到原點。同一條線上的箭頭會一起留在線上，所以特徵向量講的其實是一個方向：$(1, 1)$ 是特徵向量的話，$(2, 2)$、$(-3, -3)$ 也都是，特徵值也一樣。',
      '怎麼找？把 $A\\vec{v} = \\lambda\\vec{v}$ 移項成 $(A - \\lambda I)\\vec{v} = \\vec{0}$。要有不是零向量的 $\\vec{v}$ 滿足它，$A - \\lambda I$ 這個矩陣就得把某個方向壓到原點，也就是行列式要等於 0。所以先解 $\\det(A - \\lambda I) = 0$ 找出 $\\lambda$；這條式子叫特徵方程式，等號左邊展開是特徵多項式（characteristic polynomial）。',
      '2 × 2 的矩陣 $\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$，特徵方程式是 $\\lambda^2 - (a + d)\\lambda + (ad - bc) = 0$：一次項的係數是對角線相加，常數項是行列式。解出每一個 $\\lambda$ 之後，再各解一次 $(A - \\lambda I)\\vec{v} = \\vec{0}$，得到的就是那個特徵值的特徵向量。',
      '不是每個矩陣都找得到兩個方向。把平面轉 90 度，每一枝箭頭都被轉走了，特徵方程式沒有實數解。往右推斜只有水平方向留在原地，只找得到一個方向。',
      '特徵向量為什麼重要？在特徵向量的方向上，矩陣只是「乘上一個數」。同一個變換連做 $n$ 次，$A^n\\vec{v} = \\lambda^n\\vec{v}$，不用真的把矩陣乘 $n$ 次。如果找得到的特徵向量夠多、能當一組基底，整個變換就可以拆成「幾個方向各自伸縮」來理解。',
    ],
    traps: [
      { wrong: '特徵向量是被搬動之後完全不動的向量', right: '特徵向量可以被拉長、縮短，甚至反過來，只要還在原本那條線上。完全不動的只是特徵值剛好是 1 的那一種。' },
      { wrong: '零向量也是特徵向量，因為 A 乘零向量還是零向量', right: '定義裡特別把零向量排除，不然每個數字都可以當它的特徵值，沒有意義。不過特徵值本身可以是 0：那個方向被壓到原點。' },
      { wrong: '一個特徵值只對到一枝特徵向量', right: '同一條線上所有不是零向量的箭頭都是特徵向量。所以題目問特徵向量時，答案寫 $(1, 1)$ 或 $(2, 2)$ 都對。' },
      { wrong: '特徵值就是矩陣對角線上的數字', right: '只有對角線以外有一邊全是 0 的矩陣（三角矩陣、對角矩陣）才是。$\\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}$ 的對角線是 2、2，特徵值是 3 和 1。' },
      { wrong: '每個 2 × 2 的矩陣都有兩個實數的特徵值', right: '轉 90 度的矩陣沒有任何方向留在原本的線上，沒有實數的特徵值。推斜的矩陣只有一個特徵值、一個方向。' },
    ],
    examples: [
      { title: '例題 1：開頭的照片。橫向拉寬兩倍的矩陣是 $A = \\begin{bmatrix} 2 & 0 \\\\ 0 & 1 \\end{bmatrix}$。$(1, 0)$、$(0, 1)$、$(1, 1)$ 三個方向，哪些是特徵向量？',
        steps: [
          { line: '$A \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix} = \\begin{bmatrix} 2 \\\\ 0 \\end{bmatrix} = 2 \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$', why: '水平的方向：被搬到 $(2, 0)$，是原本的 2 倍，還在同一條線上。' },
          { line: '$A \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} = 1 \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$', why: '垂直的方向：完全沒動，是原本的 1 倍。' },
          { line: '$A \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix} = \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix}$', why: '斜 45 度的方向：$(2, 1)$ 不是 $(1, 1)$ 的倍數，離開了原本那條線。' },
        ],
        answer: '$(1, 0)$ 是特徵向量、特徵值 2；$(0, 1)$ 是特徵向量、特徵值 1；$(1, 1)$ 不是。照片裡水平和垂直的線條方向不變，斜的線條都被拉歪了。' },
      { title: '例題 2：變化，用特徵方程式找。$A = \\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}$ 的特徵值和特徵向量是什麼？',
        steps: [
          { line: '$\\det \\begin{bmatrix} 2 - \\lambda & 1 \\\\ 1 & 2 - \\lambda \\end{bmatrix} = (2 - \\lambda)^2 - 1 \\times 1 = 0$', why: '$A - \\lambda I$ 是把對角線上的數各減掉 $\\lambda$，再令它的行列式等於 0。' },
          { line: '$\\lambda^2 - 4\\lambda + 3 = 0 \\ \\Rightarrow\\ (\\lambda - 3)(\\lambda - 1) = 0$', why: '展開、因式分解：$\\lambda = 3$ 或 $\\lambda = 1$。' },
          { line: '$\\lambda = 3$：$\\begin{bmatrix} -1 & 1 \\\\ 1 & -1 \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix} \\ \\Rightarrow\\ y = x$', why: '把 $\\lambda = 3$ 代回 $A - \\lambda I$。兩列是同一條式子 $-x + y = 0$，解是 $(1, 1)$ 的倍數。' },
          { line: '$\\lambda = 1$：$\\begin{bmatrix} 1 & 1 \\\\ 1 & 1 \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix} \\ \\Rightarrow\\ y = -x$', why: '把 $\\lambda = 1$ 代回去：$x + y = 0$，解是 $(1, -1)$ 的倍數。' },
        ],
        answer: '特徵值 3，特徵向量 $(1, 1)$；特徵值 1，特徵向量 $(1, -1)$。驗算：$A(1, 1) = (3, 3)$、$A(1, -1) = (1, -1)$。' },
      { title: '例題 3：反過來問。已經知道 $(1, 1)$ 是 $A = \\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}$ 的特徵向量、特徵值是 3。同一個變換連做 5 次，$(1, 1)$ 被搬到哪裡？',
        steps: [
          { line: '$A \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix} = 3 \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$', why: '做一次，是把它拉長 3 倍，方向不變。' },
          { line: '$A^2 \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix} = A \\left( 3 \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix} \\right) = 3 \\times 3 \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$', why: '再做一次：它還在同一個方向上，所以又被拉長 3 倍。' },
          { line: '$A^5 \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix} = 3^5 \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix} = 243 \\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$', why: '每做一次就乘一次 3，做 5 次是 $3^5 = 243$。' },
        ],
        answer: '$(243, 243)$。不用把矩陣乘 5 次：在特徵向量的方向上，矩陣只是乘上特徵值。' },
    ],
    tryit: [
      { prompt: '$\\begin{bmatrix} 4 & 1 \\\\ 2 & 3 \\end{bmatrix}$ 的特徵值是多少？',
        options: ['$4$ 和 $3$', '$2$ 和 $5$', '$-2$ 和 $-5$', '$1$ 和 $10$'], answer: 1,
        why: [
          '這是對角線上的數字。對角線以外不是 0 的時候，特徵值通常不是對角線。',
          '對角線相加是 7、行列式是 $4 \\times 3 - 1 \\times 2 = 10$，特徵方程式 $\\lambda^2 - 7\\lambda + 10 = 0$，$(\\lambda - 2)(\\lambda - 5) = 0$。',
          '正負號反了：這是 $\\lambda^2 + 7\\lambda + 10 = 0$ 的解。一次項的係數是對角線相加再加負號。',
          '1 和 10 相乘是 10 沒錯，但相加是 11，不是 7。',
        ] },
      { prompt: '哪一個是 $\\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}$ 的特徵向量？',
        options: ['$(1, 0)$', '$(1, 2)$', '$(2, 2)$', '$(0, 0)$'], answer: 2,
        why: [
          '$(1, 0)$ 被搬到 $(2, 1)$，不是它的倍數。',
          '$(1, 2)$ 被搬到 $(4, 5)$，不是它的倍數。',
          '$(2, 2)$ 被搬到 $(6, 6)$，剛好是 3 倍。它跟 $(1, 1)$ 在同一條線上，一樣是特徵值 3 的特徵向量。',
          '零向量不算特徵向量。',
        ] },
      { prompt: '下面哪一個矩陣沒有實數的特徵值？',
        options: ['$\\begin{bmatrix} 1 & 1 \\\\ 0 & 1 \\end{bmatrix}$', '$\\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$', '$\\begin{bmatrix} 0 & 0 \\\\ 0 & 0 \\end{bmatrix}$', '$\\begin{bmatrix} 2 & 0 \\\\ 0 & 2 \\end{bmatrix}$'], answer: 1,
        why: [
          '推斜：水平方向的箭頭留在原地，特徵值是 1。',
          '逆時針轉 90 度：每一枝箭頭都被轉離原本那條線。特徵方程式是 $\\lambda^2 + 1 = 0$，沒有實數解。',
          '零矩陣把每個方向都壓到原點，每個方向都是特徵向量，特徵值是 0。',
          '放大兩倍：每個方向都留在原本的線上，特徵值是 2。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

/* 2 x 2 矩陣的特徵值：解 λ^2 - (a + d)λ + (ad - bc) = 0 */
void eigenvalues(const char *name, double m[2][2]) {
    double sum = m[0][0] + m[1][1];                             /* 對角線相加 */
    double product = m[0][0] * m[1][1] - m[0][1] * m[1][0];     /* 行列式 */
    double inside = sum * sum - 4 * product;                    /* 根號裡面的數 */
    if (inside < 0) {
        printf("%s: no real eigenvalues\\n", name);
        return;
    }
    printf("%s: %.2f and %.2f\\n", name, (sum + sqrt(inside)) / 2, (sum - sqrt(inside)) / 2);
}

int main(void) {
    double mix[2][2] = {{2, 1}, {1, 2}}, stretch[2][2] = {{2, 0}, {0, 1}}, turn[2][2] = {{0, -1}, {1, 0}};
    eigenvalues("[[2, 1], [1, 2]]", mix);
    eigenvalues("[[2, 0], [0, 1]]", stretch);
    eigenvalues("[[0, -1], [1, 0]]", turn);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <string>
#include <vector>

using Matrix = std::vector<std::vector<double>>;

// 2 x 2 矩陣的特徵值：解 λ^2 - (a + d)λ + (ad - bc) = 0
void eigenvalues(const std::string& name, const Matrix& m) {
    double sum = m[0][0] + m[1][1];                             // 對角線相加
    double product = m[0][0] * m[1][1] - m[0][1] * m[1][0];     // 行列式
    double inside = sum * sum - 4 * product;                    // 根號裡面的數
    if (inside < 0) {
        std::printf("%s: no real eigenvalues\\n", name.c_str());
        return;
    }
    std::printf("%s: %.2f and %.2f\\n", name.c_str(), (sum + std::sqrt(inside)) / 2, (sum - std::sqrt(inside)) / 2);
}

int main() {
    eigenvalues("[[2, 1], [1, 2]]", {{2, 1}, {1, 2}});
    eigenvalues("[[2, 0], [0, 1]]", {{2, 0}, {0, 1}});
    eigenvalues("[[0, -1], [1, 0]]", {{0, -1}, {1, 0}});
}
`,
      java: `public class Main {
    // 2 x 2 矩陣的特徵值：解 λ^2 - (a + d)λ + (ad - bc) = 0
    static void eigenvalues(String name, double[][] m) {
        double sum = m[0][0] + m[1][1];                             // 對角線相加
        double product = m[0][0] * m[1][1] - m[0][1] * m[1][0];     // 行列式
        double inside = sum * sum - 4 * product;                    // 根號裡面的數
        if (inside < 0) {
            System.out.println(name + ": no real eigenvalues");
            return;
        }
        System.out.printf("%s: %.2f and %.2f%n", name, (sum + Math.sqrt(inside)) / 2, (sum - Math.sqrt(inside)) / 2);
    }

    public static void main(String[] args) {
        eigenvalues("[[2, 1], [1, 2]]", new double[][] {{2, 1}, {1, 2}});
        eigenvalues("[[2, 0], [0, 1]]", new double[][] {{2, 0}, {0, 1}});
        eigenvalues("[[0, -1], [1, 0]]", new double[][] {{0, -1}, {1, 0}});
    }
}
`,
      python: `import math


def eigenvalues(m):
    """2 x 2 矩陣的特徵值：解 λ^2 - (a + d)λ + (ad - bc) = 0；沒有實數解回傳 None"""
    total = m[0][0] + m[1][1]                             # 對角線相加
    product = m[0][0] * m[1][1] - m[0][1] * m[1][0]       # 行列式
    inside = total * total - 4 * product                  # 根號裡面的數
    if inside < 0:
        return None
    return (total + math.sqrt(inside)) / 2, (total - math.sqrt(inside)) / 2


for matrix in ([[2, 1], [1, 2]], [[2, 0], [0, 1]], [[0, -1], [1, 0]]):
    found = eigenvalues(matrix)
    if found is None:
        print(f"{matrix}: no real eigenvalues")
    else:
        print(f"{matrix}: {found[0]:.2f} and {found[1]:.2f}")
`,
      output: '[[2, 1], [1, 2]]: 3.00 and 1.00\n[[2, 0], [0, 1]]: 2.00 and 1.00\n[[0, -1], [1, 0]]: no real eigenvalues',
    },
    uses: [
      '網頁排名：把「從一個網頁點連結到另一個網頁」寫成一個很大的矩陣，反覆乘很多次之後，每個網頁留下的比重會穩定下來。那組穩定的比重是這個矩陣特徵值 1 的特徵向量，搜尋引擎最早就是用它來排網頁的重要程度。',
      '長期會變成怎樣：會員每個月有固定比例續訂、退訂、回流，寫成矩陣之後，幾年後各種會員的比例，由特徵值最大的那個方向決定。',
      '橋和大樓的振動：結構有幾個特別容易晃起來的頻率，它們是一個矩陣的特徵值，對應的特徵向量是晃動的樣子。設計時要讓這些頻率避開風和地震常見的頻率。',
      '找資料最主要的方向：一堆資料點在很多維的空間裡散成橢圓形，橢圓最長的那幾根軸是某個矩陣的特徵向量。只留這幾個方向就能把資料降到少少幾維，這個方法叫主成分分析。',
    ],
    sandbox,
  };

  // 座標圖：淡藍色是搬動後的格線；藍色是 v（箭頭端可以拖），虛線是 v 所在的直線；綠色是 Av。Av 還在那條線上時，直線換成黃色粗線
  const COLOR = { v: '#2563eb', moved: '#15803d', line: '#8a8478' };
  page.draw = (kit, s, { sandbox: live = false, act } = {}) => kit.board({ range: 7, live }, (board) => {
    const { m } = MOVES[s.kind];
    const still = { fixed: true, highlight: false };
    const at = (xy) => board.create('point', xy, { visible: false });
    kit.movedPlane(board, at([m[0][0], m[1][0]]), at([m[0][1], m[1][1]]), { span: 10 });
    const stays = !isZero(s.v) && stretchOf(m, s.v) !== null;
    const v = kit.tip(board, s.v, { live, limit: LIMIT, color: COLOR.v, onUp: (x, y) => act(['drag', x, y]) });
    if (!isZero(s.v)) board.create('line', [[0, 0], s.v], stays ? { strokeColor: kit.NEW, strokeWidth: 9, strokeOpacity: 0.8, ...still } : { strokeColor: COLOR.line, strokeWidth: 2, dash: 2, ...still });
    const image = board.create('point', [() => m[0][0] * v.X() + m[0][1] * v.Y(), () => m[1][0] * v.X() + m[1][1] * v.Y()], { visible: false });
    const name = (point, text, color, side) => board.create('text', [() => point.X() + 0.3, () => point.Y() + side * 0.6, text], { fontSize: 18, color, anchorY: 'middle', ...still });
    board.create('arrow', [[0, 0], image], { strokeColor: COLOR.moved, strokeWidth: 3, ...still }); name(image, 'Av', COLOR.moved, 1);
    board.create('arrow', [[0, 0], v], { strokeColor: COLOR.v, strokeWidth: 3, ...still }); name(v, 'v', COLOR.v, -1);
  });

  page.math = { MOVES, LIMIT, apply, stretchOf, eigenvalues };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'eigen', page);
})(typeof window !== 'undefined' ? window : globalThis);
