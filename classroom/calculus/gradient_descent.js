// classroom/calculus/gradient_descent.js — 微積分小教室「梯度下降」這一頁：講義內容、在等高線圖上一步一步往下走的沙盒（三種步伐）（寫法見 classroom-handout skill）
(function (root) {
  // 沿用上一頁的山谷：x 是往東幾格、y 是往北幾格，谷底在正中央
  const height = (x, y) => x * x + 2 * y * y;
  const gradient = (x, y) => [2 * x, 4 * y];
  const START = [3, 2];                                  // 出發的位置
  const RATES = { small: 0.02, good: 0.2, big: 0.55 };   // 三種步伐（學習率）
  const NAMES = { small: '步伐太小', good: '步伐剛好', big: '步伐太大' };
  const MAX_STEPS = 12; const EDGE = 5.6;                // 最多走幾步；地圖畫到東西南北各幾格
  const num = (n) => String(Number(n.toFixed(2)) + 0).replace('-', '−');   // 負號用數學的減號
  // 從 (x, y) 照梯度的反方向走一步，步伐是學習率乘上梯度
  const stepFrom = ([x, y], rate) => { const [east, north] = gradient(x, y); return [x - rate * east, y - rate * north]; };
  const walk = (s) => {
    if (s.path.length - 1 >= MAX_STEPS) return { ...s, error: 'enough' };
    const next = stepFrom(s.path[s.path.length - 1], RATES[s.rate]);
    return Math.abs(next[0]) > EDGE || Math.abs(next[1]) > EDGE ? { ...s, error: 'lost' } : { rate: s.rate, path: [...s.path, next] };
  };
  const COMMENT = {
    small: '步伐 0.02：方向對，但一步只走一點點',
    good: '步伐 0.2：越近谷底坡越緩，步子跟著變小',
    big: '步伐 0.55：跨過谷底，落在對面更高的地方',
  };

  const sandbox = {
    hint: '按「走一步」，看藍點怎麼往谷底走；再換一種步伐，從同一個地方重走一次。',
    ops: [{ op: 'step', label: '走一步' }, ...Object.entries(NAMES).map(([op, label]) => ({ op, label }))],
    errors: {
      enough: `已經走 ${MAX_STEPS} 步了。換一種步伐，從同一個地方再走一次比比看。`,
      lost: '下一步會走出地圖。步伐太大的時候，每一步都跨過谷底，而且越跳越遠。',
    },
    init: () => ({ rate: 'good', path: [START] }),
    apply(state, op) {
      const s = { rate: state.rate, path: state.path.map(p => [...p]) };
      if (op === 'start') return { rate: 'good', path: [START] };
      if (RATES[op]) return { rate: op, path: [START] };
      if (Array.isArray(op)) {   // ['walk', 步伐, 幾步]：換成那種步伐，從出發點連走幾步（分格圖用）
        let next = { rate: op[1], path: [START] };
        for (let k = 0; k < op[2]; k += 1) next = walk(next);
        return next;
      }
      return walk(s);
    },
    label(op, s) {
      const steps = s.path.length - 1; const [x, y] = s.path[steps];
      if (steps === 0) { const [east, north] = gradient(x, y); return `站在 (${num(x)}, ${num(y)})，高度 ${num(height(x, y))}\n梯度 (${num(east)}, ${num(north)})，往反方向走\n${COMMENT[s.rate]}`; }
      const before = height(...s.path[steps - 1]); const now = height(x, y);
      return `第 ${steps} 步走到 (${num(x)}, ${num(y)})\n高度從 ${num(before)} ${now < before ? '降' : '升'}到 ${num(now)}\n${COMMENT[s.rate]}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '起大霧的山上，伸手不見五指，看不到山谷在哪裡，只感覺得到腳下的地面往哪邊斜。要怎麼走，才到得了谷底？',
    summary: '不用看得到谷底。每一步只做一件事：感覺腳下往哪邊上坡最陡，朝它的反方向走一小段。越靠近谷底坡越緩，步子自然跟著變小，最後停在谷底附近。這個走法叫梯度下降，機器學習的模型就是這樣一步一步「學」出來的。這門課從「一瞬間的變化」一路走到這裡；下次聽到 AI 正在訓練，你知道它在做的事是：算坡度、走一步，重複幾百萬次。',
    review: [
      { text: '上一頁學到梯度：把每個方向的坡度排成一個向量，它指向上坡最陡的方向。在山谷 $h(x, y) = x^2 + 2y^2$ 上，站在 $(2, 1)$ 的梯度是 $(4, 4)$。', see: 'gradient' },
      { text: '極值那一頁找最低點的方法是解「導數等於 0」。山谷這種簡單的式子解得出來，但變數有幾百萬個、式子又很複雜的時候，這個方程式解不出來。', see: 'extrema' },
      '先想想看：既然梯度指的是上坡最陡的方向，那想往谷底去，該往哪邊走？一次走多遠？如果一口氣走得太遠，會發生什麼事？',
      { quote: '這一頁要學會的事：每一步都往梯度的反方向走一小段，步伐是學習率乘上梯度；重複很多次，就會走到谷底附近。' },
    ],
    frames: ['start', 'step', 'step', 'step', ['walk', 'small', 3], ['walk', 'big', 3]],
    concept: [
      '梯度指向上坡最陡的方向，所以它的反方向就是下坡最陡的方向。梯度下降（gradient descent）的想法只有一句：站在哪裡，就算哪裡的梯度，然後往反方向走一小步；到了新的位置，再算一次、再走一步。',
      '寫成式子：$(x, y) \\leftarrow (x, y) - \\eta\\,\\nabla h(x, y)$。箭頭的意思是「把位置換成右邊算出來的新位置」。$\\eta$（希臘字母 eta）叫學習率（learning rate），是一個自己選的正數，決定步伐有多大。',
      '每一步走多遠，是學習率乘上梯度的長度。坡很陡的地方梯度大，步子就大；越靠近谷底坡越緩，梯度越小，步子自動變小；到了谷底梯度是 0，就停下來不動了。所以學習率固定，不代表每一步一樣長。',
      '學習率要挑。太小的話方向都對，但要走非常多步。太大的話，一步就跨過谷底、落到對面的山坡上；如果對面比原本還高，下一步會跨得更遠，越走離谷底越遠。挑多少沒有公式，通常是試幾個值，看高度有沒有穩穩地往下降。',
      { text: '梯度下降只看腳下，所以它保證的是「走到附近的低點」。地形如果有好幾個坑，走進哪一個要看從哪裡出發；那個坑不一定是整片地形最低的。這就是極小值和最小值的差別。', see: 'extrema' },
      { text: '在機器學習裡，「高度」是損失函數（loss function），意思是模型的預測跟正確答案差多少；「位置」是模型的所有參數。訓練就是重複做同一件事：算出損失對每個參數的偏導數，把每個參數往反方向調一點點。這些偏導數是用連鎖律一層一層算出來的。', see: 'chain_rule' },
    ],
    traps: [
      { wrong: '要往低的地方去，就照著梯度的方向走', right: '梯度指的是上坡最陡的方向。要下坡，走的是它的反方向，所以式子裡是減號。' },
      { wrong: '學習率越大，走得越快、越早到谷底', right: '學習率太大會跨過谷底。這一頁的山谷用 0.55 的步伐，三步之後反而比出發的地方還高。' },
      { wrong: '學習率固定，所以每一步走的距離都一樣', right: '每一步的距離是學習率乘上梯度的長度。越靠近谷底梯度越小，步子也跟著變小。' },
      { wrong: '梯度下降一定會找到最低的那個點', right: '它只保證走到附近的低點。地形有好幾個坑的時候，從不同的地方出發，可能停在不同的坑裡。' },
      { wrong: '要走到梯度剛好等於 0 才算結束', right: '實際上幾乎不會剛好是 0。通常是梯度夠小、或是高度已經不太往下降了，就停下來。' },
    ],
    examples: [
      { title: '例題 1：開頭的大霧。山谷的高度是 $h(x, y) = x^2 + 2y^2$，站在 $(3, 2)$，學習率 $\\eta = 0.2$。走一步之後站在哪裡？高度降了多少？',
        steps: [
          { line: '$\\nabla h(3, 2) = (2 \\times 3,\\ 4 \\times 2) = (6,\\ 8)$', why: '先算腳下的梯度：往東的坡度 6，往北的坡度 8。' },
          { line: '$(3, 2) - 0.2 \\times (6, 8) = (3 - 1.2,\\ 2 - 1.6) = (1.8,\\ 0.4)$', why: '往反方向走，步伐是學習率乘上梯度。' },
          { line: '$h(3, 2) = 17,\\quad h(1.8, 0.4) = 3.24 + 0.32 = 3.56$', why: '比較走之前和走之後的高度。' },
        ],
        answer: '走到 $(1.8, 0.4)$，高度從 17 降到 3.56。沒有看谷底在哪裡，只用了腳下的梯度。' },
      { title: '例題 2：變化。只有一個變數也一樣走。$f(x) = x^2$，從 $x = 4$ 出發，學習率 $\\eta = 0.1$。走三步，各站在哪裡？',
        steps: [
          { line: '$x \\leftarrow x - 0.1 \\times 2x = 0.8x$', why: '$f\'(x) = 2x$。代進更新的式子整理一下：每走一步，$x$ 變成原本的 0.8 倍。' },
          { line: '$4 \\to 3.2 \\to 2.56 \\to 2.048$', why: '連乘三次 0.8。' },
        ],
        answer: '3.2、2.56、2.048。每一步都更靠近谷底 0，而且步子越來越小：0.8、0.64、0.512。' },
      { title: '例題 3：步伐太大。同樣是 $f(x) = x^2$、從 $x = 4$ 出發，學習率改成 $\\eta = 1.1$。會怎麼走？',
        steps: [
          { line: '$x \\leftarrow x - 1.1 \\times 2x = -1.2x$', why: '每走一步，$x$ 變成原本的 $-1.2$ 倍：換到谷底的另一邊，而且離得更遠。' },
          { line: '$4 \\to -4.8 \\to 5.76 \\to -6.912$', why: '連乘三次 $-1.2$。' },
        ],
        answer: '左右來回跳，而且越跳越遠，永遠到不了谷底。學習率如果剛好是 1，會變成在 4 和 $-4$ 之間一直來回。' },
      { title: '例題 4：反過來問。$f(x) = x^2$，不管從哪裡出發，學習率要是多少才會一步就走到谷底？',
        steps: [
          { line: '$x - \\eta \\times 2x = 0$', why: '走一步之後要剛好站在谷底 $x = 0$。' },
          { line: '$(1 - 2\\eta)\\,x = 0 \\ \\Rightarrow\\ \\eta = 0.5$', why: '要對任何 $x$ 都成立，括號裡要是 0。' },
        ],
        answer: '$\\eta = 0.5$。比它小會慢慢靠近，比它大會跨過谷底，超過 1 就越跳越遠。真實的問題算不出這個剛好的值，所以學習率要用試的。' },
    ],
    tryit: [
      { extends: 'review', prompt: '複習裡的位置：山谷 $h(x, y) = x^2 + 2y^2$，站在 $(2, 1)$，梯度是 $(4, 4)$。學習率 $\\eta = 0.25$，走一步之後站在哪裡？',
        options: ['$(3, 2)$', '$(-2, -3)$', '$(1, 0)$', '$(1.75, 0.75)$'], answer: 2,
        why: [
          '這是往梯度的方向走，會往上坡去。下坡要減掉。',
          '這是直接減掉整個梯度，沒有乘上學習率，一步跨得太遠了。',
          '$(2, 1) - 0.25 \\times (4, 4) = (2 - 1,\\ 1 - 1) = (1, 0)$。高度從 6 降到 1。',
          '這是把學習率 0.25 直接從座標減掉。要減的是學習率乘上梯度。',
        ] },
      { prompt: '$f(x) = x^2$，現在站在 $x = 3$，學習率 $\\eta = 0.1$。走一步之後 $x$ 是多少？',
        options: ['$2.9$', '$2.4$', '$3.6$', '$-3$'], answer: 1,
        why: [
          '這是只減掉學習率。要減的是學習率乘上導數。',
          '$f\'(3) = 6$，$3 - 0.1 \\times 6 = 2.4$。',
          '這是加上去了，方向反了，會往上坡走。',
          '這是減掉整個導數 6，沒有乘上學習率。',
        ] },
      { prompt: '訓練一個模型的時候，發現損失忽高忽低，而且整體越來越大。最可能是哪裡出了問題？',
        options: ['學習率太小', '已經走到最低點了', '梯度剛好是 0', '學習率太大'], answer: 3,
        why: [
          '學習率太小的時候，損失會穩穩地往下降，只是降得很慢。',
          '到了最低點附近，損失會停在一個小的數字附近，不會越來越大。',
          '梯度是 0 的話，參數不會動，損失也不會變。',
          '每一步都跨過谷底、落在對面更高的地方，就會忽高忽低、越來越大。把學習率調小再試一次。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 山谷的高度：x 是往東幾格，y 是往北幾格 */
double height(double x, double y) {
    return x * x + 2 * y * y;
}

int main(void) {
    double x = 3, y = 2;   /* 出發的位置 */
    double rate = 0.2;     /* 學習率 */
    printf("step 0: x = %.4f, y = %.4f, height = %.4f\\n", x, y, height(x, y));
    for (int step = 1; step <= 5; step++) {
        /* 這一點的梯度：往東的坡度 2x，往北的坡度 4y */
        double east = 2 * x, north = 4 * y;
        /* 往梯度的反方向走，步伐是學習率乘上梯度 */
        x -= rate * east;
        y -= rate * north;
        printf("step %d: x = %.4f, y = %.4f, height = %.4f\\n", step, x, y, height(x, y));
    }
    return 0;
}
`,
      cpp: `#include <cstdio>

// 山谷的高度：x 是往東幾格，y 是往北幾格
double height(double x, double y) {
    return x * x + 2 * y * y;
}

int main() {
    double x = 3, y = 2;       // 出發的位置
    const double rate = 0.2;   // 學習率
    std::printf("step 0: x = %.4f, y = %.4f, height = %.4f\\n", x, y, height(x, y));
    for (int step = 1; step <= 5; step++) {
        // 這一點的梯度：往東的坡度 2x，往北的坡度 4y
        double east = 2 * x, north = 4 * y;
        // 往梯度的反方向走，步伐是學習率乘上梯度
        x -= rate * east;
        y -= rate * north;
        std::printf("step %d: x = %.4f, y = %.4f, height = %.4f\\n", step, x, y, height(x, y));
    }
}
`,
      java: `public class Main {
    // 山谷的高度：x 是往東幾格，y 是往北幾格
    static double height(double x, double y) {
        return x * x + 2 * y * y;
    }

    public static void main(String[] args) {
        double x = 3, y = 2;   // 出發的位置
        double rate = 0.2;     // 學習率
        System.out.printf("step 0: x = %.4f, y = %.4f, height = %.4f%n", x, y, height(x, y));
        for (int step = 1; step <= 5; step++) {
            // 這一點的梯度：往東的坡度 2x，往北的坡度 4y
            double east = 2 * x, north = 4 * y;
            // 往梯度的反方向走，步伐是學習率乘上梯度
            x -= rate * east;
            y -= rate * north;
            System.out.printf("step %d: x = %.4f, y = %.4f, height = %.4f%n", step, x, y, height(x, y));
        }
    }
}
`,
      python: `def height(x, y):
    """山谷的高度：x 是往東幾格，y 是往北幾格"""
    return x * x + 2 * y * y


x, y = 3, 2   # 出發的位置
rate = 0.2    # 學習率
print(f"step 0: x = {x:.4f}, y = {y:.4f}, height = {height(x, y):.4f}")
for step in range(1, 6):
    # 這一點的梯度：往東的坡度 2x，往北的坡度 4y
    east, north = 2 * x, 4 * y
    # 往梯度的反方向走，步伐是學習率乘上梯度
    x -= rate * east
    y -= rate * north
    print(f"step {step}: x = {x:.4f}, y = {y:.4f}, height = {height(x, y):.4f}")
`,
      output: 'step 0: x = 3.0000, y = 2.0000, height = 17.0000\nstep 1: x = 1.8000, y = 0.4000, height = 3.5600\nstep 2: x = 1.0800, y = 0.0800, height = 1.1792\nstep 3: x = 0.6480, y = 0.0160, height = 0.4204\nstep 4: x = 0.3888, y = 0.0032, height = 0.1512\nstep 5: x = 0.2333, y = 0.0006, height = 0.0544',
    },
    uses: [
      '調蓮蓬頭的水溫：太燙就往冷的方向轉一點，再感覺一次。一次轉太多會變太冷，來回好幾次才調得好。「感覺一下、往反方向調一點」就是梯度下降，每次轉多少就是學習率。',
      '找最貼近資料的直線：手上有一堆點，想畫一條離它們最近的直線。把「直線離這些點有多遠」寫成斜率和截距的函數，用梯度下降把這兩個數一點一點調到誤差最小。',
      { text: '訓練類神經網路：模型有幾百萬到上千億個參數，損失函數是所有參數的函數。做法是拿一小批資料算出損失、用連鎖律算出每個參數的偏導數、把所有參數往反方向調一小步，然後換下一批資料再來一次。每次只用一小批資料的做法叫隨機梯度下降（stochastic gradient descent）。', see: 'chain_rule' },
      '現在常用的訓練方法（例如 Adam）都是梯度下降的改良版：會記住前幾步的方向、替每個參數各自調整步伐，但核心還是這一頁的那一句，往梯度的反方向走一小步。',
    ],
    sandbox,
  };

  // 等高線圖：灰藍色的橢圓是等高線（高度 2、6、12、20），藍色折線和點是走過的路，大的藍點是現在的位置，紅色箭頭是下一步
  const LEVELS = [2, 6, 12, 20];
  const COLOR = { contour: '#94a3b8', path: '#2563eb', next: '#dc2626' };
  page.draw = (kit, s) => kit.board({ range: EDGE }, (board) => {
    const still = { fixed: true, highlight: false };
    for (const level of LEVELS) {
      const a = Math.sqrt(level); const b = Math.sqrt(level / 2);   // x² + 2y² = level 的橢圓
      board.create('curve', [t => a * Math.cos(t), t => b * Math.sin(t), 0, 2 * Math.PI], { strokeColor: COLOR.contour, strokeWidth: 1.5, ...still });
      board.create('text', [a + 0.08, 0.35, String(level)], { fontSize: 11, strokeColor: COLOR.contour, ...still });
    }
    const here = s.path[s.path.length - 1]; const next = stepFrom(here, RATES[s.rate]);
    s.path.slice(1).forEach((point, k) => board.create('segment', [s.path[k], point], { strokeColor: COLOR.path, strokeWidth: 2, ...still }));
    s.path.forEach((point, k) => board.create('point', point, { name: '', size: k === s.path.length - 1 ? 4 : 2, color: COLOR.path, showInfobox: false, ...still }));
    if (Math.hypot(next[0] - here[0], next[1] - here[1]) > 0.15) board.create('arrow', [here, next], { strokeColor: COLOR.next, strokeWidth: 2.5, lastArrow: { type: 2, size: 4 }, ...still });
  });

  page.math = { height, gradient, START, RATES, MAX_STEPS, EDGE, stepFrom };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'gradient_descent', page);
})(typeof window !== 'undefined' ? window : globalThis);
