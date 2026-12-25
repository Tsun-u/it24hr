// classroom/calculus/gradient.js — 微積分小教室「偏導數與梯度」這一頁：講義內容、在等高線圖上拖一個點看梯度箭頭的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 這一頁和下一頁共用的山谷：x 是往東幾格、y 是往北幾格，height 是那裡的高度，谷底在正中央
  const height = (x, y) => x * x + 2 * y * y;
  const gradient = (x, y) => [2 * x, 4 * y];   // [往東走的坡度, 往北走的坡度]
  const LIMIT = 3;                              // 點可以站的範圍：東西、南北各 −3～3 格
  const MOVES = { east: [1, 0], west: [-1, 0], north: [0, 1], south: [0, -1] };
  const num = (n) => String(Number(n.toFixed(2)) + 0).replace('-', '−');   // 負號用數學的減號
  // 位置的說法：東 2、北 1；西 2、南 1；正中央
  const place = (x, y) => [x > 0 && `東 ${x}`, x < 0 && `西 ${-x}`, y > 0 && `北 ${y}`, y < 0 && `南 ${-y}`].filter(Boolean).join('、') || '正中央';

  const sandbox = {
    hint: '拖藍色的點，或按下面的鈕走一格，看紅色箭頭指向哪裡。',
    drag: '這張也可以按住藍點拖動',
    ops: [{ op: 'east', label: '往東一格' }, { op: 'west', label: '往西一格' }, { op: 'north', label: '往北一格' }, { op: 'south', label: '往南一格' }],
    errors: { edge: '圖只畫到這裡，換個方向走走看。' },
    init: () => ({ x: 2, y: 1 }),
    apply(state, op) {
      const s = { x: state.x, y: state.y };
      if (op === 'start') return { x: 2, y: 1 };
      const [dx, dy] = Array.isArray(op) ? [op[1] - s.x, op[2] - s.y] : MOVES[op];   // ['go', x, y] 是在圖上把點拖到那一格
      const next = { x: s.x + dx, y: s.y + dy };
      return Math.abs(next.x) > LIMIT || Math.abs(next.y) > LIMIT ? { ...s, error: 'edge' } : next;
    },
    label(op, s) {
      const [east, north] = gradient(s.x, s.y);
      const head = `站在${place(s.x, s.y)}：高度 ${height(s.x, s.y)}`;
      if (east === 0 && north === 0) return `${head}\n往東、往北的坡度都是 0\n梯度 (0, 0)：每個方向都是平的，這裡是谷底`;
      return `${head}\n往東走的坡度 ${num(east)}，往北走的坡度 ${num(north)}\n梯度 (${num(east)}, ${num(north)})：照紅色箭頭走，上坡最陡`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '站在山坡上，往東走是上坡，往北走也是上坡，但陡的程度不一樣。四面八方那麼多方向，往哪邊走上坡最陡？',
    summary: '先各看一個方向：只往東走的坡度是多少，只往北走的坡度是多少。把這兩個數排成一個箭頭，就是梯度，它指的方向上坡最陡，箭頭越長坡越陡。站在東 2、北 1 的地方，往東和往北的坡度都是 4，所以最陡的方向是東北。下次碰到「結果被好幾個因素一起決定」的事，可以一次只動一個因素、看結果變多少；把每個因素的影響排在一起，就知道往哪個方向調最有效。',
    review: [
      { text: '到目前為止的函數都只有一個變數。站在曲線上的一個點，只能往右或往左走，所以一個點只有一個坡度，就是導數。', see: 'derivative' },
      '先想想看：山坡的高度由兩個位置決定，往東幾格、往北幾格。站在同一個點，往東走一小步和往北走一小步，高度變的量不一樣；往東北、往西、往任何方向走，又各不一樣。那「這一點的坡度」到底該說哪一個？',
      { quote: '這一頁要學會的事：有很多個變數的時候，一次只動一個，得到每個方向各自的坡度（偏導數）；把它們排成一個向量就是梯度，它指向上坡最陡的方向。' },
    ],
    frames: ['start', ['go', 3, 0], ['go', 0, 2], ['go', -2, -1], ['go', 0, 0]],
    concept: [
      '輸入不只一個數的函數叫多變數函數（multivariable function）。這一頁的山谷是 $h(x, y) = x^2 + 2y^2$：$x$ 是往東幾格，$y$ 是往北幾格，$h$ 是那裡的高度。它的圖形是一個立體的碗，畫在紙上就用等高線：同一圈上的高度一樣，圈和圈擠得越近，那裡越陡。',
      '偏導數（partial derivative）的做法是一次只動一個變數，其他的先當成固定的數。$\\dfrac{\\partial h}{\\partial x}$ 是「只往東走」的坡度：把 $y$ 當常數，對 $x$ 微分，得到 $2x$。$\\dfrac{\\partial h}{\\partial y}$ 是「只往北走」的坡度：把 $x$ 當常數，對 $y$ 微分，得到 $4y$。符號 $\\partial$ 是為了跟只有一個變數的 $d$ 區別。',
      { text: '把所有的偏導數排成一個向量，叫梯度（gradient）：$\\nabla h = \\left(\\dfrac{\\partial h}{\\partial x},\\ \\dfrac{\\partial h}{\\partial y}\\right)$。這座山谷的梯度是 $(2x,\\ 4y)$，每個位置各有一個箭頭。', see: 'linear/vector' },
      '梯度有兩個意思。方向：它指向上坡最陡的那個方向。長度：那個方向的坡度有多大。反過來走，就是下坡最陡的方向。',
      { text: '往其他方向走的坡度，是梯度和那個方向（長度 1 的向量）的內積。所以跟梯度垂直的方向坡度是 0，也就是沿著等高線走、高度不變。圖上的紅色箭頭永遠跟等高線垂直，就是這個原因。', see: 'linear/dot_product' },
      { text: '梯度是零向量的地方，每個方向都是平的，山頂和谷底都在這種地方。這是「導數等於 0」在很多個變數時的樣子。變數再多也一樣：有幾個變數，就有幾個偏導數，梯度就是幾維的向量。', see: 'extrema' },
    ],
    traps: [
      { wrong: '算對 $x$ 的偏導數時，$y$ 也要跟著一起微分', right: '算對 $x$ 的偏導數時，$y$ 當成一個固定的數。$x^2 + 2y^2$ 對 $x$ 偏微分，$2y^2$ 是常數、微分是 0，答案是 $2x$。' },
      { wrong: '梯度是一個數，就是這一點的坡度', right: '梯度是一個向量，有方向也有長度。它的長度才是坡度，而且是最陡那個方向的坡度。' },
      { wrong: '梯度指向山頂（或是離谷底最遠）的方向', right: '梯度只看腳下：它指的是這一點附近最陡的方向。站在東 2、北 1，梯度是 $(4, 4)$，指向東北，不是從谷底連過來的方向 $(2, 1)$。' },
      { wrong: '往東的坡度是 4、往北的坡度是 4，所以往東北走的坡度是 $4 + 4 = 8$', right: '最陡的坡度是梯度的長度：$\\sqrt{4^2 + 4^2} \\approx 5.66$。往東北走一步，往東和往北各只走了大約 0.71 步。' },
      { wrong: '沿著等高線走最陡', right: '沿著等高線走，高度不變，坡度是 0。最陡的方向跟等高線垂直。' },
    ],
    examples: [
      { title: '例題 1：開頭的山坡。高度是 $h(x, y) = x^2 + 2y^2$，站在東 2、北 1，也就是 $(2, 1)$。往哪個方向走上坡最陡？有多陡？',
        steps: [
          { line: '$\\dfrac{\\partial h}{\\partial x} = 2x,\\quad \\dfrac{\\partial h}{\\partial y} = 4y$', why: '一次只動一個變數：對 $x$ 微分時 $y$ 當常數，對 $y$ 微分時 $x$ 當常數。' },
          { line: '$\\nabla h(2, 1) = (4,\\ 4)$', why: '把位置代進去：往東走的坡度是 4，往北走的坡度也是 4。排在一起就是梯度。' },
          { line: '$|\\nabla h| = \\sqrt{4^2 + 4^2} = \\sqrt{32} \\approx 5.66$', why: '梯度的長度，就是最陡那個方向的坡度。' },
        ],
        answer: '往 $(4, 4)$ 的方向，也就是東北，上坡最陡，坡度大約是 5.66。' },
      { title: '例題 2：變化。$f(x, y) = x^2 y + 3y$，求它在 $(2, 1)$ 的梯度。',
        steps: [
          { line: '$\\dfrac{\\partial f}{\\partial x} = 2xy$', why: '把 $y$ 當常數。$x^2 y$ 是「常數 $y$ 乘上 $x^2$」，微分得 $2xy$；$3y$ 裡沒有 $x$，微分是 0。' },
          { line: '$\\dfrac{\\partial f}{\\partial y} = x^2 + 3$', why: '把 $x$ 當常數。$x^2 y$ 是「常數 $x^2$ 乘上 $y$」，微分得 $x^2$；$3y$ 微分得 3。' },
          { line: '$\\nabla f(2, 1) = (2 \\times 2 \\times 1,\\ 2^2 + 3) = (4,\\ 7)$', why: '代入 $x = 2$、$y = 1$。' },
        ],
        answer: '$\\nabla f(2, 1) = (4, 7)$。' },
      { title: '例題 3：找谷底。$g(x, y) = (x - 1)^2 + 2(y + 2)^2$ 的最低點在哪裡？',
        steps: [
          { line: '$\\nabla g = \\big(2(x - 1),\\ 4(y + 2)\\big)$', why: '兩個偏導數，各用連鎖律。' },
          { line: '$2(x - 1) = 0,\\quad 4(y + 2) = 0$', why: '最低點每個方向都是平的，所以梯度是零向量：兩個偏導數同時等於 0。' },
          { line: '$x = 1,\\quad y = -2$', why: '解這兩個式子。' },
        ],
        answer: '最低點在 $(1, -2)$，高度是 0。兩個平方項都不會是負的，所以這裡確實是最低的。' },
      { title: '例題 4：反過來問。回到例題 1，站在 $(2, 1)$。往哪個方向走，高度不變？',
        steps: [
          { line: '$\\nabla h(2, 1) = (4,\\ 4)$', why: '例題 1 算過的梯度。' },
          { line: '$(4, 4) \\cdot (1, -1) = 4 - 4 = 0$', why: '某個方向的坡度是梯度和它的內積。要坡度是 0，就找跟梯度垂直的方向。' },
        ],
        answer: '往 $(1, -1)$（東南）或反過來的 $(-1, 1)$（西北）走。這兩個方向剛好沿著等高線。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同一座山谷 $h(x, y) = x^2 + 2y^2$，這次站在東 1、北 2，也就是 $(1, 2)$。往東走和往北走的坡度各是多少？',
        options: ['往東 2，往北 8', '往東 2，往北 4', '往東 1，往北 8', '兩個都是 9'], answer: 0,
        why: [
          '$\\dfrac{\\partial h}{\\partial x} = 2x = 2$，$\\dfrac{\\partial h}{\\partial y} = 4y = 8$。同一個點，往北比往東陡四倍。',
          '往北的坡度是 $4y$，$y = 2$ 的時候是 8。',
          '往東的坡度是 $2x$，不是 $x$。',
          '9 是這一點的高度 $1 + 2 \\times 4$，不是坡度。',
        ] },
      { prompt: '$f(x, y) = 3x^2 y$。$\\dfrac{\\partial f}{\\partial x}$ 是多少？',
        options: ['$6x$', '$3x^2$', '$6xy$', '$6xy + 3x^2$'], answer: 2,
        why: [
          '$y$ 是當成常數，不是消失。它還留在答案裡。',
          '這是對 $y$ 的偏導數 $\\dfrac{\\partial f}{\\partial y}$。',
          '把 $y$ 當常數：$3y$ 是係數，$x^2$ 微分是 $2x$，所以是 $6xy$。',
          '這是把兩個偏導數加在一起。對 $x$ 的偏導數只動 $x$。',
        ] },
      { prompt: '站在某個點，梯度是 $(3, 4)$。朝上坡最陡的方向走，坡度是多少？',
        options: ['$7$', '$12$', '$3.5$', '$5$'], answer: 3,
        why: [
          '這是把兩個方向的坡度直接相加。最陡的坡度是梯度的長度。',
          '這是把兩個數相乘，跟坡度無關。',
          '這是兩個數的平均。',
          '梯度的長度：$\\sqrt{3^2 + 4^2} = 5$。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

/* 山谷的高度：x 是往東幾格，y 是往北幾格 */
double height(double x, double y) {
    return x * x + 2 * y * y;
}

int main(void) {
    double x = 2, y = 1, step = 0.000001;
    /* 一次只動一個方向：只往東走一小步、只往北走一小步，各估一次坡度 */
    double east = (height(x + step, y) - height(x, y)) / step;
    double north = (height(x, y + step) - height(x, y)) / step;
    printf("dh/dx: %.3f\\n", east);
    printf("dh/dy: %.3f\\n", north);
    /* 最陡的坡度是梯度的長度 */
    printf("steepest slope: %.3f\\n", sqrt(east * east + north * north));
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>

// 山谷的高度：x 是往東幾格，y 是往北幾格
double height(double x, double y) {
    return x * x + 2 * y * y;
}

int main() {
    const double x = 2, y = 1, step = 0.000001;
    // 一次只動一個方向：只往東走一小步、只往北走一小步，各估一次坡度
    double east = (height(x + step, y) - height(x, y)) / step;
    double north = (height(x, y + step) - height(x, y)) / step;
    std::printf("dh/dx: %.3f\\n", east);
    std::printf("dh/dy: %.3f\\n", north);
    // 最陡的坡度是梯度的長度
    std::printf("steepest slope: %.3f\\n", std::sqrt(east * east + north * north));
}
`,
      java: `public class Main {
    // 山谷的高度：x 是往東幾格，y 是往北幾格
    static double height(double x, double y) {
        return x * x + 2 * y * y;
    }

    public static void main(String[] args) {
        double x = 2, y = 1, step = 0.000001;
        // 一次只動一個方向：只往東走一小步、只往北走一小步，各估一次坡度
        double east = (height(x + step, y) - height(x, y)) / step;
        double north = (height(x, y + step) - height(x, y)) / step;
        System.out.printf("dh/dx: %.3f%n", east);
        System.out.printf("dh/dy: %.3f%n", north);
        // 最陡的坡度是梯度的長度
        System.out.printf("steepest slope: %.3f%n", Math.sqrt(east * east + north * north));
    }
}
`,
      python: `import math


def height(x, y):
    """山谷的高度：x 是往東幾格，y 是往北幾格"""
    return x * x + 2 * y * y


x, y, step = 2, 1, 0.000001
# 一次只動一個方向：只往東走一小步、只往北走一小步，各估一次坡度
east = (height(x + step, y) - height(x, y)) / step
north = (height(x, y + step) - height(x, y)) / step
print(f"dh/dx: {east:.3f}")
print(f"dh/dy: {north:.3f}")
# 最陡的坡度是梯度的長度
print(f"steepest slope: {math.sqrt(east * east + north * north):.3f}")
`,
      output: 'dh/dx: 4.000\ndh/dy: 4.000\nsteepest slope: 5.657',
    },
    uses: [
      '登山地圖：等高線擠在一起的地方是陡坡，稀疏的地方是緩坡。水往低處流，走的就是梯度的反方向，所以溪流的方向大致跟等高線垂直。',
      '天氣圖：氣壓、溫度在地圖上每個位置都有一個值。等壓線越密的地方，氣壓的梯度越大，風也越強。',
      '修圖和影像辨識：一張照片是「每個位置的亮度」。亮度的梯度很大的地方，就是物體的邊緣；找邊緣是很多影像處理的第一步。',
      { text: '機器學習：模型的誤差是所有參數的函數，參數可能有幾百萬個。誤差對每一個參數各有一個偏導數，全部排起來就是梯度，告訴我們每個參數該往哪邊調、調多少。怎麼照著它一步一步調，是下一頁的事。', see: 'gradient_descent' },
    ],
    sandbox,
  };

  // 等高線圖：灰藍色的橢圓是等高線（高度 2、6、12、20），藍點是站的位置（沙盒裡可以拖）。
  // 橘色箭頭是往東的坡度、綠色箭頭是往北的坡度、紅色粗箭頭是梯度；箭頭的長度是坡度的 SCALE 倍
  const LEVELS = [2, 6, 12, 20]; const SCALE = 0.2;
  const COLOR = { contour: '#94a3b8', point: '#2563eb', east: '#b45309', north: '#15803d', gradient: '#dc2626' };
  page.draw = (kit, s, { sandbox: live = false, act } = {}) => kit.board({ range: 5.6, live }, (board) => {
    const still = { fixed: true, highlight: false };
    for (const level of LEVELS) {
      const a = Math.sqrt(level); const b = Math.sqrt(level / 2);   // x² + 2y² = level 的橢圓
      board.create('curve', [t => a * Math.cos(t), t => b * Math.sin(t), 0, 2 * Math.PI], { strokeColor: COLOR.contour, strokeWidth: 1.5, ...still });
      board.create('text', [a + 0.08, 0.35, String(level)], { fontSize: 11, strokeColor: COLOR.contour, ...still });
    }
    const [east, north] = gradient(s.x, s.y);
    const arrow = (to, strokeColor, strokeWidth) => board.create('arrow', [[s.x, s.y], to], { strokeColor, strokeWidth, lastArrow: { type: 2, size: 4 }, ...still });
    if (east !== 0) arrow([s.x + east * SCALE, s.y], COLOR.east, 2);
    if (north !== 0) arrow([s.x, s.y + north * SCALE], COLOR.north, 2);
    if (east !== 0 || north !== 0) arrow([s.x + east * SCALE, s.y + north * SCALE], COLOR.gradient, 3.5);
    kit.tip(board, [s.x, s.y], { live, limit: LIMIT, color: COLOR.point, onUp: (x, y) => act(['go', x, y]) });
    if (!live) board.create('point', [s.x, s.y], { name: '', size: 4, color: COLOR.point, showInfobox: false, ...still });
  });

  page.math = { height, gradient, LIMIT, place };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'gradient', page);
})(typeof window !== 'undefined' ? window : globalThis);
