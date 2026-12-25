// classroom/linear/dot_product.js — 線性代數小教室「內積、正交與投影」這一頁：講義內容、拖兩枝箭頭看影子的沙盒、座標圖（寫法見 classroom-handout skill）
(function (root) {
  const PRESETS = {
    pull: { name: '拉行李箱', a: [4, 3], b: [3, 0] },
    same: { name: '同方向', a: [2, 1], b: [4, 2] },
    perp: { name: '垂直', a: [-2, 4], b: [4, 2] },
    opposite: { name: '偏反方向', a: [-3, 1], b: [4, 0] },
  };
  const LIMIT = 4;   // 箭頭端可以拖到的範圍
  const clamp = (n) => Math.max(-LIMIT, Math.min(LIMIT, Math.round(n)));
  const round = (n) => Number(n.toFixed(2)) + 0;   // 顯示到小數兩位；加 0 把 −0 歸成 0
  const num = (n) => (round(n) < 0 ? `−${-round(n)}` : String(round(n)));   // 負號用數學的減號，跟內文一致
  const by = (n) => (round(n) < 0 ? `(${num(n)})` : num(n));   // 負數放進算式時加括號
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const dot = (u, v) => u.reduce((sum, x, i) => sum + x * v[i], 0);
  const length = (u) => Math.sqrt(dot(u, u));
  // a 在 b 上的投影：b 的方向上、離 a 的箭頭端最近的那一枝
  const project = (a, b) => b.map(x => x * dot(a, b) / dot(b, b));

  const sandbox = {
    hint: '綠色那一段是 a 落在 b 上的影子。按下面的鈕或拖圓點，看影子落在 b 的哪一邊，內積是正的、0，還是負的。',
    drag: '這張也可以按住箭頭端的圓點拖動',
    ops: Object.entries(PRESETS).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ a: PRESETS.pull.a, b: PRESETS.pull.b }),
    apply(s, op) {
      if (typeof op === 'string') return { a: PRESETS[op].a, b: PRESETS[op].b };
      const [, which, x, y] = op;   // drag：拖 a 或 b 的箭頭端
      return { ...s, [which]: [clamp(x), clamp(y)] };
    },
    label(op, { a, b }) {
      const d = dot(a, b);
      const first = `a · b = ${by(a[0])} × ${by(b[0])} + ${by(a[1])} × ${by(b[1])} = ${num(d)}`;
      if (!dot(b, b)) return `${first}\nb 沒有方向，沒辦法投影`;
      const shadow = project(a, b);
      const side = d > 0 ? '內積是正的：影子落在 b 的方向上' : d < 0 ? '內積是負的：影子落在 b 的反方向' : '內積是 0：兩枝垂直，a 在 b 的方向上沒有影子';
      return `${first}\na 在 b 上的投影是 ${pair(shadow)}，長度 ${num(length(shadow))}\n${side}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '拉行李箱的時候拉桿是斜的。你出的力氣裡，有多少真的用在把箱子往前拉？',
    summary: '假設拉力是往前 4、往上 3，大小是 5。真的在把箱子往前拉的，只有落在前進方向上的那一段：拉力和前進方向做內積得到 4，是八成；剩下的在把箱子往上提。下次想知道「這裡面有多少是朝著我要的方向」，出的力氣、兩個人的喜好像不像、光照在斜面上有多亮，都是內積在回答。',
    review: [
      { text: '向量那一頁學過長度：$(4, 3)$ 的長度是 $\\sqrt{4^2 + 3^2} = 5$。長度量的是一枝箭頭自己有多長。', see: 'vector' },
      { quote: '兩枝箭頭之間的關係呢？它們有多朝同一個方向，能不能也用一個數字說出來？' },
    ],
    frames: ['pull', 'same', 'perp', 'opposite'],
    concept: [
      '兩個向量的內積（dot product，也叫 inner product），算法是對應的分量相乘、再全部加起來：$\\vec{a} \\cdot \\vec{b} = a_1b_1 + a_2b_2$。分量有三個、一百個的時候算法一樣。要注意內積的結果是一個數字，不是向量。',
      '這個數字的意思，可以從影子來看。把 $\\vec{a}$ 的箭頭端垂直地落到 $\\vec{b}$ 所在的直線上，從原點到落點的那一枝，叫做 $\\vec{a}$ 在 $\\vec{b}$ 上的投影（projection，高中課本叫正射影）。內積等於「影子的長度」乘上「$\\vec{b}$ 的長度」；影子落在 $\\vec{b}$ 的反方向時算成負的。',
      '所以內積的正負號說了兩枝箭頭的方向關係：正的代表大致朝同一邊，負的代表大致朝相反的方向，剛好是 0 代表兩枝垂直。線性代數裡把垂直叫做正交（orthogonal）。',
      '投影本身也算得出來：$\\vec{a}$ 在 $\\vec{b}$ 上的投影是 $\\dfrac{\\vec{a} \\cdot \\vec{b}}{\\vec{b} \\cdot \\vec{b}}\\,\\vec{b}$。前面那個分數是「要幾倍的 $\\vec{b}$」，乘上 $\\vec{b}$ 就是影子那一枝。$\\vec{a}$ 減掉投影，剩下的部分一定跟 $\\vec{b}$ 垂直。',
      '長度和角度都可以用內積表示。一個向量跟自己的內積是長度的平方：$\\vec{a} \\cdot \\vec{a} = \\lVert \\vec{a} \\rVert^2$。兩個向量的夾角 $\\theta$ 滿足 $\\cos\\theta = \\dfrac{\\vec{a} \\cdot \\vec{b}}{\\lVert \\vec{a} \\rVert\\,\\lVert \\vec{b} \\rVert}$：這個值是 1 代表方向完全相同，0 代表垂直，−1 代表完全相反。',
      { text: '前面其實已經用過內積了。矩陣相乘的時候，每一格都是左邊的一列和右邊的一行的內積。', see: 'matrix_multiplication' },
    ],
    traps: [
      { wrong: '兩個向量的內積還是一個向量', right: '內積是一個數字。相乘的結果是向量的，是另一種只在三個分量時用的乘法，叫外積。' },
      { wrong: '內積是 0，代表其中一個是零向量', right: '兩個都不是零向量也可以內積是 0，只要它們垂直：$(2, 3) \\cdot (3, -2) = 6 - 6 = 0$。' },
      { wrong: 'a 在 b 上的投影，跟 b 在 a 上的投影是同一個', right: '$\\vec{a}$ 在 $\\vec{b}$ 上的投影在 $\\vec{b}$ 的方向上，$\\vec{b}$ 在 $\\vec{a}$ 上的投影在 $\\vec{a}$ 的方向上，是不同的兩枝。內積本身才是誰先誰後都一樣：$\\vec{a} \\cdot \\vec{b} = \\vec{b} \\cdot \\vec{a}$。' },
      { wrong: '內積越大，兩個向量的方向就越接近', right: '內積也會跟著長度變大。要只比方向，得先除以兩個長度，看 $\\cos\\theta$。$(1, 0)$ 和 $(100, 100)$ 的內積是 100，但夾角有 45 度。' },
      { wrong: '兩個向量的內積，等於兩個長度相乘', right: '只有方向完全相同的時候才是。一般情況要再乘上 $\\cos\\theta$，所以內積的絕對值不會超過兩個長度相乘。' },
    ],
    examples: [
      { title: '例題 1：開頭的行李箱。拉力是 $\\vec{F} = (4, 3)$（往前 4、往上 3），箱子前進的方向是 $\\vec{d} = (1, 0)$。拉力有幾成用在往前？',
        steps: [
          { line: '$\\vec{F} \\cdot \\vec{d} = 4 \\times 1 + 3 \\times 0 = 4$', why: '對應的分量相乘再相加。$\\vec{d}$ 的長度是 1，所以這個數字就是拉力落在前進方向上的影子長度。' },
          { line: '$\\lVert \\vec{F} \\rVert = \\sqrt{4^2 + 3^2} = 5$', why: '拉力總共有多大。' },
          { line: '$4 \\div 5 = 0.8$', why: '影子的長度除以拉力的大小。' },
        ],
        answer: '八成。拉力的大小是 5，其中 4 在把箱子往前拉。這個 0.8 也是拉桿和地面夾角的 $\\cos\\theta$。' },
      { title: '例題 2：變化，投影到斜的方向。$\\vec{a} = (3, 4)$ 在 $\\vec{b} = (2, 1)$ 上的投影是多少？$\\vec{a}$ 剩下的部分跟 $\\vec{b}$ 是什麼關係？',
        steps: [
          { line: '$\\vec{a} \\cdot \\vec{b} = 3 \\times 2 + 4 \\times 1 = 10$', why: '先算分子：兩個向量的內積。' },
          { line: '$\\vec{b} \\cdot \\vec{b} = 2 \\times 2 + 1 \\times 1 = 5$', why: '再算分母：$\\vec{b}$ 跟自己的內積（長度的平方）。' },
          { line: '投影 $= \\dfrac{10}{5}\\,\\vec{b} = 2 \\times (2, 1) = (4, 2)$', why: '代進公式：影子是 2 倍的 $\\vec{b}$。' },
          { line: '$\\vec{a} - (4, 2) = (-1, 2)$，$\\quad (-1, 2) \\cdot (2, 1) = -2 + 2 = 0$', why: '$\\vec{a}$ 減掉投影剩下的部分，跟 $\\vec{b}$ 做內積來檢查。' },
        ],
        answer: '投影是 $(4, 2)$。剩下的 $(-1, 2)$ 跟 $\\vec{b}$ 的內積是 0，兩枝垂直：$\\vec{a}$ 被拆成「沿著 $\\vec{b}$」和「垂直 $\\vec{b}$」兩個部分。' },
      { title: '例題 3：反過來問。$k$ 是多少的時候，$(2, k)$ 和 $(3, -1)$ 垂直？',
        steps: [
          { line: '$(2, k) \\cdot (3, -1) = 2 \\times 3 + k \\times (-1) = 6 - k$', why: '先把內積用 $k$ 寫出來。' },
          { line: '$6 - k = 0 \\ \\Rightarrow\\ k = 6$', why: '垂直就是內積等於 0。' },
        ],
        answer: '$k = 6$。驗算：$(2, 6) \\cdot (3, -1) = 6 - 6 = 0$。' },
    ],
    tryit: [
      { prompt: '$(1, 2, 3) \\cdot (4, -5, 6)$ 是多少？',
        options: ['$(4, -10, 18)$', '$12$', '$32$', '$11$'], answer: 1,
        why: [
          '這是只做了對應分量相乘。還要把三個數字加起來，內積的結果是一個數字。',
          '$1 \\times 4 + 2 \\times (-5) + 3 \\times 6 = 4 - 10 + 18 = 12$。',
          '這是把 $-5$ 當成 5：$4 + 10 + 18$。負號要留著。',
          '這是把六個數字全部相加。內積是對應的分量先相乘。',
        ] },
      { prompt: '哪一對向量互相垂直？',
        options: ['$(1, 1)$ 和 $(1, 2)$', '$(2, 0)$ 和 $(1, 1)$', '$(2, 3)$ 和 $(3, -2)$', '$(1, 2)$ 和 $(2, 4)$'], answer: 2,
        why: [
          '內積是 $1 + 2 = 3$，不是 0。',
          '內積是 $2 + 0 = 2$，不是 0。',
          '內積是 $2 \\times 3 + 3 \\times (-2) = 0$，垂直。把兩個分量對調、其中一個變號，就會得到垂直的向量。',
          '內積是 $2 + 8 = 10$。這兩枝在同一條線上，是平行，不是垂直。',
        ] },
      { prompt: '$\\vec{a} = (2, 6)$ 在 $\\vec{b} = (3, 0)$ 上的投影是多少？',
        options: ['$(2, 0)$', '$(6, 0)$', '$(3, 0)$', '$(0, 6)$'], answer: 0,
        why: [
          '$\\vec{a} \\cdot \\vec{b} = 6$、$\\vec{b} \\cdot \\vec{b} = 9$，投影是 $\\frac{6}{9} \\times (3, 0) = (2, 0)$。$\\vec{b}$ 是水平的，影子就是 $\\vec{a}$ 的水平部分。',
          '這是把內積 6 直接當成影子的長度。內積還要除以 $\\vec{b}$ 的長度 3，影子的長度才是 2。',
          '這是 $\\vec{b}$ 自己。影子有多長要看 $\\vec{a}$。',
          '這是 $\\vec{a}$ 垂直於 $\\vec{b}$ 的那一部分，是 $\\vec{a}$ 減掉投影之後剩下的。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

/* 內積：對應的分量相乘，再全部加起來 */
double dot(int n, double u[], double v[]) {
    double sum = 0;
    for (int i = 0; i < n; i++) sum += u[i] * v[i];
    return sum;
}

int main(void) {
    double force[2] = {4, 3}, forward[2] = {1, 0};
    double pulled = dot(2, force, forward);
    printf("F . d = %.0f\\n", pulled);
    /* 影子的長度除以拉力的大小，也就是夾角的 cos */
    printf("share of force = %.2f\\n", pulled / (sqrt(dot(2, force, force)) * sqrt(dot(2, forward, forward))));

    /* a 在 b 上的投影：(a . b) / (b . b) 倍的 b */
    double a[2] = {3, 4}, b[2] = {2, 1};
    double times = dot(2, a, b) / dot(2, b, b);
    printf("projection = (%.2f, %.2f)\\n", times * b[0], times * b[1]);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <vector>

// 內積：對應的分量相乘，再全部加起來
double dot(const std::vector<double>& u, const std::vector<double>& v) {
    double sum = 0;
    for (size_t i = 0; i < u.size(); i++) sum += u[i] * v[i];
    return sum;
}

int main() {
    std::vector<double> force = {4, 3}, forward = {1, 0};
    double pulled = dot(force, forward);
    std::printf("F . d = %.0f\\n", pulled);
    // 影子的長度除以拉力的大小，也就是夾角的 cos
    std::printf("share of force = %.2f\\n", pulled / (std::sqrt(dot(force, force)) * std::sqrt(dot(forward, forward))));

    // a 在 b 上的投影：(a . b) / (b . b) 倍的 b
    std::vector<double> a = {3, 4}, b = {2, 1};
    double times = dot(a, b) / dot(b, b);
    std::printf("projection = (%.2f, %.2f)\\n", times * b[0], times * b[1]);
}
`,
      java: `public class Main {
    // 內積：對應的分量相乘，再全部加起來
    static double dot(double[] u, double[] v) {
        double sum = 0;
        for (int i = 0; i < u.length; i++) sum += u[i] * v[i];
        return sum;
    }

    public static void main(String[] args) {
        double[] force = {4, 3}, forward = {1, 0};
        double pulled = dot(force, forward);
        System.out.printf("F . d = %.0f%n", pulled);
        // 影子的長度除以拉力的大小，也就是夾角的 cos
        System.out.printf("share of force = %.2f%n", pulled / (Math.sqrt(dot(force, force)) * Math.sqrt(dot(forward, forward))));

        // a 在 b 上的投影：(a . b) / (b . b) 倍的 b
        double[] a = {3, 4}, b = {2, 1};
        double times = dot(a, b) / dot(b, b);
        System.out.printf("projection = (%.2f, %.2f)%n", times * b[0], times * b[1]);
    }
}
`,
      python: `import math


def dot(u, v):
    """內積：對應的分量相乘，再全部加起來"""
    return sum(x * y for x, y in zip(u, v))


force, forward = [4, 3], [1, 0]
pulled = dot(force, forward)
print(f"F . d = {pulled}")
# 影子的長度除以拉力的大小，也就是夾角的 cos
print(f"share of force = {pulled / (math.sqrt(dot(force, force)) * math.sqrt(dot(forward, forward))):.2f}")

# a 在 b 上的投影：(a . b) / (b . b) 倍的 b
a, b = [3, 4], [2, 1]
times = dot(a, b) / dot(b, b)
print(f"projection = ({times * b[0]:.2f}, {times * b[1]:.2f})")
`,
      output: 'F . d = 4\nshare of force = 0.80\nprojection = (4.00, 2.00)',
    },
    uses: [
      '物理的「功」：用力推東西，真正算數的是力落在移動方向上的那一段，功就是力和位移的內積。提著重物水平走，手很痠，但對重物做的功是 0，因為力朝上、位移朝前，兩個垂直。',
      '搜尋和推薦：把兩篇文章、兩首歌各自變成向量，算夾角的 $\\cos\\theta$（叫餘弦相似度），越接近 1 代表越像。搜尋引擎、推薦系統和 AI 的語意搜尋都在用。',
      '3D 繪圖的打光：一個面有多亮，看的是面朝的方向和光線方向的內積。正對著光最亮，側著越來越暗，背對著光（內積是負的）就不亮。',
      '找最貼近的直線：一堆資料點不會剛好排成一條線，「最貼近的那條線」是把資料投影到所有直線組成的空間上得到的。這個方法叫最小平方法，統計和機器學習的第一課。',
    ],
    sandbox,
  };

  // 座標圖：a 藍色、b 橘色，箭頭端可以拖；綠色那一段粗線是 a 在 b 上的投影，灰色虛線從 a 的箭頭端垂直落到 b 所在的直線上
  const COLOR = { a: '#2563eb', b: '#b45309', shadow: '#15803d', drop: '#8a8478' };
  page.draw = (kit, s, { sandbox: live = false, act } = {}) => kit.board({ range: 6, live }, (board) => {
    const still = { fixed: true, highlight: false };
    const tip = (which) => kit.tip(board, s[which], { live, limit: LIMIT, color: COLOR[which], onUp: (x, y) => act(['drag', which, x, y]) });
    const a = tip('a'), b = tip('b');
    // 投影的落點跟著兩個箭頭端算；b 在原點時沒有方向，落點留在原點
    const times = () => { const bb = b.X() * b.X() + b.Y() * b.Y(); return bb ? (a.X() * b.X() + a.Y() * b.Y()) / bb : 0; };
    const foot = board.create('point', [() => times() * b.X(), () => times() * b.Y()], { visible: false });
    board.create('line', [[0, 0], b], { strokeColor: COLOR.b, strokeWidth: 1, dash: 1, strokeOpacity: 0.6, ...still });
    board.create('segment', [a, foot], { strokeColor: COLOR.drop, strokeWidth: 2, dash: 2, ...still });
    board.create('segment', [[0, 0], foot], { strokeColor: COLOR.shadow, strokeWidth: 9, strokeOpacity: 0.5, ...still });
    const name = (point, text, color) => board.create('text', [() => point.X() + 0.3, () => point.Y() + 0.5, text], { fontSize: 18, color, anchorY: 'middle', ...still });
    board.create('arrow', [[0, 0], b], { strokeColor: COLOR.b, strokeWidth: 3, ...still }); name(b, 'b', COLOR.b);
    board.create('arrow', [[0, 0], a], { strokeColor: COLOR.a, strokeWidth: 3, ...still }); name(a, 'a', COLOR.a);
  });

  page.math = { PRESETS, LIMIT, dot, length, project };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'dot_product', page);
})(typeof window !== 'undefined' ? window : globalThis);
