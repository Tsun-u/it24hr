// classroom/calculus/differentiation_rules.js — 微積分小教室「微分公式」這一頁：講義內容、把多出來的面積拆成兩條邊和一個角落的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 兩個情境共用同一張圖：原本的寬 u、高 v，各多出 du、dv；多出來的面積 = 兩條邊（u × dv + v × du）+ 角落（du × dv）
  const GROW = [5, 2, 1, 0.5];           // 正方形蛋糕：邊長多幾公分，一步比一步少
  const SECONDS = [2, 1, 0.5, 0.25];     // 拉大的視窗：過了幾秒
  const SIDES = [10, 30];                // 正方形的邊長（公分）
  const WINDOWS = [[20, 10], [30, 20]];  // 視窗的 [寬, 高]（公分）
  const RATE = [2, 1];                   // 視窗的寬每秒多 2 公分、高每秒多 1 公分
  const SCENES = { square: '正方形蛋糕', rect: '拉大的視窗' };
  const round = (n) => Number(n.toFixed(4)) + 0;
  // 這個狀態的尺寸：u、v 原本的寬高，du、dv 各多多少，by 是拿來除的量（正方形是邊長多的長度，視窗是秒數）
  const parts = (s) => {
    if (s.kind === 'square') { const x = SIDES[s.size]; const d = GROW[s.step]; return { u: x, v: x, du: d, dv: d, by: d }; }
    const [u, v] = WINDOWS[s.size]; const t = SECONDS[s.step];
    return { u, v, du: RATE[0] * t, dv: RATE[1] * t, by: t };
  };
  const added = (s) => { const { u, v, du, dv } = parts(s); return { strips: u * dv + v * du, corner: du * dv, total: u * dv + v * du + du * dv }; };
  // 多出來的面積除以多出來的量，和它越來越靠近的數（公式算出來的導數）
  const rate = (s) => added(s).total / parts(s).by;
  const exact = (s) => (s.kind === 'square' ? 2 * SIDES[s.size] : WINDOWS[s.size][0] * RATE[1] + WINDOWS[s.size][1] * RATE[0]);

  const sandbox = {
    hint: '按「多出來的再少一點」，看綠色的角落變得多小；再換一個大小比比看。',
    ops: [{ op: 'closer', label: '多出來的再少一點' }, { op: 'other', label: '換一個大小' }, ...Object.entries(SCENES).map(([op, label]) => ({ op, label }))],
    errors: { closest: '已經很少了。再少下去，綠色的角落會小到看不見，剩下橘色那兩條。' },
    init: () => ({ kind: 'square', size: 0, step: 0 }),
    apply(state, op) {
      const s = { kind: state.kind, size: state.size, step: state.step };
      if (op === 'start') return { kind: 'square', size: 0, step: 0 };
      if (SCENES[op]) return { kind: op, size: 0, step: 0 };
      if (op === 'other') return { ...s, size: 1 - s.size };
      return s.step === GROW.length - 1 ? { ...s, error: 'closest' } : { ...s, step: s.step + 1 };
    },
    label(op, s) {
      const { u, v, du, dv, by } = parts(s); const { strips, corner, total } = added(s);
      const n = round;
      if (s.kind === 'square') return `邊長 ${u} 多 ${n(du)} 公分：面積多 ${n(total)}\n橘色 2 × ${u} × ${n(du)} = ${n(strips)}，綠色 ${n(corner)}\n${n(total)} ÷ ${n(by)} = ${n(rate(s))}，靠近 2 × ${u} = ${exact(s)}`;
      return `過 ${n(by)} 秒：寬多 ${n(du)}、高多 ${n(dv)}，面積多 ${n(total)}\n橘色 ${u} × ${n(dv)} + ${v} × ${n(du)} = ${n(strips)}，綠色 ${n(corner)}\n${n(total)} ÷ ${n(by)} = ${n(rate(s))}，靠近 ${u} × ${RATE[1]} + ${v} × ${RATE[0]} = ${exact(s)}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '蛋糕店的正方形蛋糕，邊長 10 公分的小蛋糕和邊長 30 公分的大蛋糕，都把邊長多做 1 公分。兩個蛋糕多出來的份量一樣多嗎？',
    summary: '不一樣多。邊長多 1 公分，小蛋糕的面積多 21 平方公分，大蛋糕多 61 平方公分，差了快三倍：多出來的主要是貼著兩條邊的那兩條，邊越長，那兩條就越大。邊長是 x 公分的蛋糕，邊長每多一點點，面積多出來的大約是那一點點的 2x 倍；這個 2x，就是「x 的平方」的導數。下次看到「尺寸加大一點」的東西，披薩、螢幕、行李箱，可以想想它的面積或體積是跟著尺寸的幾次方在變，就估得出加大那一點值不值得。',
    review: [
      { text: '上一頁用極限算出步道 $\\dfrac{x^2}{2000}$ 的坡度是 $\\dfrac{x}{1000}$：把 $(x + h)^2$ 展開、消掉 $x^2$、約掉 $h$，再讓 $h$ 靠近 0。', see: 'derivative' },
      '先想想看：同樣的方法拿來算 $x^3$ 的導數，要展開 $(x + h)^3$。那 $x^{10}$ 呢？$(x + h)^{10}$ 展開有十一項。每換一個函數就從頭展開一次，很快就算不動了。',
      { quote: '這一頁要學會的事：常見的函數怎麼微分已經整理成幾條公式，次方、常數倍、相加、相乘、相除，照著公式就能直接寫出導函數。' },
    ],
    frames: ['start', 'closer', 'closer', 'closer', 'other', 'rect'],
    concept: [
      '先從圖看 $x^2$。邊長 $x$ 的正方形，邊長多 $h$，多出來的面積是兩條長條（各是 $x \\times h$）加上一個小角落（$h \\times h$）。除以 $h$ 得到 $2x + h$；$h$ 靠近 0 的時候角落小到可以不管，剩下 $2x$。所以 $x^2$ 的導函數是 $2x$。',
      '同樣的想法搬到立方體：邊長 $x$ 的方塊每一邊多 $h$，主要多出三片厚度 $h$ 的板子，每片是 $x^2 \\times h$，所以 $x^3$ 的導函數是 $3x^2$。一路推下去就是次方的微分公式（power rule）：$(x^n)\' = n\\,x^{n-1}$。次方搬到前面當係數，次方自己減 1。兩個特別的情況：$x$ 的導數是 1（斜率是 1 的直線），常數的導數是 0（不會變的東西，變化率是 0）。',
      '常數倍和加減可以一項一項來：$(c\\,f)\' = c\\,f\'$、$(f \\pm g)\' = f\' \\pm g\'$。例如 $(5x^3)\' = 5 \\times 3x^2 = 15x^2$。有了這兩條加上次方的公式，所有的多項式都可以直接微分。',
      '兩個函數相乘要用微分乘法律（product rule）：$(f\\,g)\' = f\'g + f\\,g\'$。圖上是一個寬 $f$、高 $g$ 的長方形，兩邊各自多一點：多出來的面積是「寬多的 × 原本的高」加上「原本的寬 × 高多的」，角落一樣小到可以不管。每次只讓一邊變、另一邊先不動，再把兩次加起來。',
      '兩個函數相除用微分除法律（quotient rule）：$\\left(\\dfrac{f}{g}\\right)\' = \\dfrac{f\'g - f\\,g\'}{g^2}$。分子長得像乘法律，但中間是減號，所以順序不能換：先微分子。分母是原本的分母平方。',
      '導函數自己也是函數，可以再微分一次，叫二階導數（second derivative），寫成 $f\'\'(x)$。位置微分一次是速度，再微分一次是加速度。例如 $f(x) = x^3$，$f\'(x) = 3x^2$，$f\'\'(x) = 6x$。',
    ],
    traps: [
      { wrong: '兩個函數相乘的導數，就是各自的導數相乘', right: '$(f\\,g)\' = f\'g + f\\,g\'$。拿 $x \\times x = x^2$ 檢查：導數是 $2x$；各自微分再相乘只有 $1 \\times 1 = 1$，對不起來。' },
      { wrong: '$x^n$ 微分是 $n\\,x^n$，次方搬到前面就好', right: '次方搬到前面之後，自己還要減 1：$(x^5)\' = 5x^4$。用正方形想：面積（二次）多出來的是長條（一次）。' },
      { wrong: '常數微分還是它自己，所以 $(x^2 + 5)\' = 2x + 5$', right: '常數不會變，變化率是 0，所以 $(x^2 + 5)\' = 2x$。整條曲線往上搬 5，每一點的斜率都沒變。' },
      { wrong: '除法律的分子，哪一個在前面都可以', right: '分子是 $f\'g - f\\,g\'$，順序反過來答案會差一個負號。' },
      { wrong: '$2^x$ 也是次方，所以 $(2^x)\' = x \\cdot 2^{x-1}$', right: '次方的微分公式只管「底是 $x$、次方是固定的數」。$2^x$ 是底固定、次方在變的指數函數，是另一種函數，要用講常數 $e$ 的那一頁的公式。', see: 'exponential' },
    ],
    examples: [
      { title: '例題 1：開頭的蛋糕。邊長 $x$ 公分的正方形蛋糕，面積是 $A(x) = x^2$ 平方公分。邊長 10 公分和 30 公分的蛋糕，邊長每多 1 公分，面積各多多少？',
        steps: [
          { line: '$A\'(x) = 2x$', why: '次方的微分公式：2 搬到前面，次方減 1。' },
          { line: '$A\'(10) = 20,\\quad A\'(30) = 60$', why: '代入兩個邊長。導數是「邊長每多 1 公分，面積大約多幾平方公分」。' },
          { line: '$11^2 - 10^2 = 21,\\quad 31^2 - 30^2 = 61$', why: '實際算一次。各比導數多 1，就是圖上那個 $1 \\times 1$ 的角落。多做的邊長越短，角落佔的比例越小，導數就越準。' },
        ],
        answer: '不一樣多：小蛋糕多 21 平方公分，大蛋糕多 61 平方公分。邊長變三倍，同樣多 1 公分，多出來的蛋糕也差不多三倍。' },
      { title: '例題 2：變化。$f(x) = 3x^4 - 5x^2 + 7x - 2$，求 $f\'(x)$。',
        steps: [
          { line: '$(3x^4)\' = 3 \\times 4x^3 = 12x^3$', why: '一項一項微分。常數倍留著，裡面用次方的公式。' },
          { line: '$(5x^2)\' = 10x,\\quad (7x)\' = 7,\\quad (2)\' = 0$', why: '$x$ 的導數是 1，常數的導數是 0。' },
          { line: '$f\'(x) = 12x^3 - 10x + 7$', why: '照原本的加減號接起來。' },
        ],
        answer: '$f\'(x) = 12x^3 - 10x + 7$。' },
      { title: '例題 3：乘法律。用滑鼠拉大一個視窗：$t$ 秒的時候寬是 $20 + 2t$ 公分、高是 $10 + t$ 公分。剛開始拉的那一瞬間（$t = 0$），視窗的面積每秒多多少？',
        steps: [
          { line: '$A(t) = (20 + 2t)(10 + t)$', why: '面積是寬乘高，兩個都跟著時間在變。' },
          { line: '$A\'(t) = 2 \\times (10 + t) + (20 + 2t) \\times 1$', why: '乘法律：寬的導數（2）乘上原本的高，加上原本的寬乘上高的導數（1）。' },
          { line: '$A\'(0) = 2 \\times 10 + 20 \\times 1 = 40$', why: '代入 $t = 0$。' },
          { line: '$A(t) = 200 + 40t + 2t^2 \\ \\Rightarrow\\ A\'(t) = 40 + 4t$', why: '驗算：先把面積乘開再一項一項微分，$t = 0$ 的時候一樣是 40。' },
        ],
        answer: '每秒多 40 平方公分。其中 20 來自寬度在增加，另外 20 來自高度在增加。' },
      { title: '例題 4：反過來問。$f(x) = x^3 - 12x$ 的圖形，在哪些地方切線是水平的？',
        steps: [
          { line: '$f\'(x) = 3x^2 - 12$', why: '切線水平就是導數等於 0，所以先求導函數。' },
          { line: '$3x^2 - 12 = 0 \\ \\Rightarrow\\ x^2 = 4 \\ \\Rightarrow\\ x = \\pm 2$', why: '解方程式。' },
        ],
        answer: '$x = -2$ 和 $x = 2$ 兩個地方，圖形上的點是 $(-2, 16)$ 和 $(2, -16)$。' },
    ],
    tryit: [
      { extends: 'review', prompt: '複習裡那個要展開十一項的函數：$f(x) = x^{10}$。用這一頁的公式，$f\'(x)$ 是多少？',
        options: ['$10x^{10}$', '$10x^9$', '$x^9$', '$9x^{10}$'], answer: 1,
        why: [
          '次方搬到前面之後，自己還要減 1。',
          '次方 10 搬到前面當係數，次方減 1 變成 9。不用展開就寫得出來。',
          '次方減了 1，但少了搬到前面的 10。',
          '搬到前面的是原本的次方 10，新的次方才是 9。',
        ] },
      { prompt: '$f(x) = (x^2 + 1)(x - 3)$。$f\'(x)$ 是多少？',
        options: ['$2x$', '$2x(x - 3)$', '$3x^2 - 6x + 1$', '$x^2 + 1$'], answer: 2,
        why: [
          '這是把兩個導數 $2x$ 和 $1$ 直接相乘。相乘的函數要用乘法律。',
          '只微了前面那個，少了「前面不動、微後面」的那一半。',
          '乘法律：$2x(x - 3) + (x^2 + 1) \\times 1 = 3x^2 - 6x + 1$。先乘開成 $x^3 - 3x^2 + x - 3$ 再微分，答案一樣。',
          '只微了後面那個，少了「微前面、後面不動」的那一半。',
        ] },
      { prompt: '$f(x) = \\dfrac{x}{x + 1}$。$f\'(x)$ 是多少？',
        options: ['$1$', '$\\dfrac{2x + 1}{(x + 1)^2}$', '$\\dfrac{-1}{(x + 1)^2}$', '$\\dfrac{1}{(x + 1)^2}$'], answer: 3,
        why: [
          '這是分子、分母各自微分再相除。相除的函數要用除法律。',
          '分子中間是減號：$1 \\times (x + 1) - x \\times 1$，不是加號。',
          '分子的順序反了。要先微分子：$1 \\times (x + 1) - x \\times 1 = 1$。',
          '除法律：$\\dfrac{1 \\times (x + 1) - x \\times 1}{(x + 1)^2} = \\dfrac{1}{(x + 1)^2}$。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

double cube(double x) {
    return x * x * x;
}

int main(void) {
    double h = 0.000001;
    /* 用很小的 h 估 x 的三次方在每個點的導數，和公式 3x² 的答案比 */
    for (int x = 1; x <= 3; x++) {
        double estimate = (cube(x + h) - cube(x)) / h;
        printf("x = %d: estimate %.3f, formula %d\\n", x, estimate, 3 * x * x);
    }
    return 0;
}
`,
      cpp: `#include <cstdio>

double cube(double x) {
    return x * x * x;
}

int main() {
    const double h = 0.000001;
    // 用很小的 h 估 x 的三次方在每個點的導數，和公式 3x² 的答案比
    for (int x = 1; x <= 3; x++) {
        double estimate = (cube(x + h) - cube(x)) / h;
        std::printf("x = %d: estimate %.3f, formula %d\\n", x, estimate, 3 * x * x);
    }
}
`,
      java: `public class Main {
    static double cube(double x) {
        return x * x * x;
    }

    public static void main(String[] args) {
        double h = 0.000001;
        // 用很小的 h 估 x 的三次方在每個點的導數，和公式 3x² 的答案比
        for (int x = 1; x <= 3; x++) {
            double estimate = (cube(x + h) - cube(x)) / h;
            System.out.printf("x = %d: estimate %.3f, formula %d%n", x, estimate, 3 * x * x);
        }
    }
}
`,
      python: `def cube(x):
    return x * x * x


h = 0.000001
# 用很小的 h 估 x 的三次方在每個點的導數，和公式 3x² 的答案比
for x in range(1, 4):
    estimate = (cube(x + h) - cube(x)) / h
    print(f"x = {x}: estimate {estimate:.3f}, formula {3 * x * x}")
`,
      output: 'x = 1: estimate 3.000, formula 3\nx = 2: estimate 12.000, formula 12\nx = 3: estimate 27.000, formula 27',
    },
    uses: [
      '換螢幕：長寬比一樣的螢幕，面積跟對角線長度的平方成正比。24 吋換成 27 吋，對角線只多了 12.5%，面積卻多了大約 27%，差不多是兩倍。這個「兩倍」就是 $x^2$ 微分出來的那個 2。',
      '自由落體：不計空氣阻力的時候，掉落的距離是 $\\dfrac{1}{2}g\\,t^2$。微分一次得到速度 $g\\,t$，再微分一次得到加速度 $g$，一個固定的數。',
      '做生意：成本隨產量變化的函數，它的導數叫邊際成本（marginal cost），意思是「再多做一個，成本會多多少」。要不要擴產，看的是這個數字。',
      '機器學習：模型的誤差是一長串加、乘、除組成的式子。深度學習框架的自動微分（automatic differentiation）做的事，就是照著式子的結構，把這一頁和下一頁的規則一條一條套上去；範例程式那種「用很小的 $h$ 估一次、跟公式比」的做法，也常用來檢查微分有沒有寫錯。',
    ],
    sandbox,
  };

  // 圖：藍色是原本的形狀，橘色兩條是「一邊原本的長度 × 另一邊多出來的」，綠色的角落是兩邊多出來的相乘
  const COLOR = { strip: '#f6b26b', corner: '#8fce8f' };
  page.draw = (kit, s) => {
    const { u, v, du, dv } = parts(s);
    const longest = (s.kind === 'square' ? SIDES[s.size] + GROW[0] : WINDOWS[s.size][0] + RATE[0] * SECONDS[0]) * 1.08;
    return kit.board({ box: [-longest * 0.12, longest, longest, -longest * 0.12] }, (board) => {
      const still = { fixed: true, highlight: false };
      const block = (x0, y0, x1, y1, fillColor) => board.create('polygon', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]],
        { fillColor, fillOpacity: 0.85, vertices: { visible: false, ...still }, borders: { strokeColor: kit.INK, strokeWidth: 1.5, ...still }, ...still });
      block(0, 0, u, v, kit.FILL);
      block(u, 0, u + du, v, COLOR.strip);
      block(0, v, u, v + dv, COLOR.strip);
      block(u, v, u + du, v + dv, COLOR.corner);
    });
  };

  page.math = { GROW, SECONDS, SIDES, WINDOWS, RATE, parts, added, rate, exact };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'differentiation_rules', page);
})(typeof window !== 'undefined' ? window : globalThis);
