// classroom/calculus/derivative.js — 微積分小教室「導數」這一頁：講義內容、割線越靠越近變成切線的沙盒、步道的函數圖（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的步道：x 是從登山口算起的水平距離（公尺），height 是那裡的高度（公尺）；坡度（導函數）是 x ÷ 1000
  const height = (x) => x * x / 2000;
  const slopeAt = (x) => x / 1000;
  const GAPS = [100, 50, 20, 5];        // 第二個點離多遠（公尺），一步比一步近
  const SPOTS = [50, 100, 150, 200];    // 可以站的位置
  const round = (n) => Number(n.toFixed(4)) + 0;
  const percent = (ratio) => `${round(ratio * 100)}%`;
  // 從站的位置到第二個點的平均坡度（割線的斜率）
  const average = (s) => { const h = GAPS[s.step]; return (height(s.at + h) - height(s.at)) / h; };

  const sandbox = {
    hint: '按「第二個點再靠近」，看橘線的坡度往哪個數字靠過去。',
    ops: [{ op: 'closer', label: '第二個點再靠近' }, { op: 'forward', label: '往前走 50 公尺' }, { op: 'back', label: '往回走 50 公尺' }],
    errors: { closest: '已經很近了。再靠近，坡度靠向的數字也不會變。', edge: '步道只畫到這裡，換個方向走走看。' },
    init: () => ({ at: 100, step: 0 }),
    apply(state, op) {
      const s = { at: state.at, step: state.step };
      if (op === 'start') return { at: 100, step: 0 };
      if (op === 'closer') return s.step === GAPS.length - 1 ? { ...s, error: 'closest' } : { ...s, step: s.step + 1 };
      const next = SPOTS[SPOTS.indexOf(s.at) + (op === 'forward' ? 1 : -1)];
      return next === undefined ? { ...s, error: 'edge' } : { ...s, at: next };
    },
    label(op, s) {
      const h = GAPS[s.step]; const rise = round(height(s.at + h) - height(s.at));
      return `橘線：從 ${s.at} 公尺到 ${s.at + h} 公尺的平均坡度\n上升 ${rise} ÷ 前進 ${h} = ${percent(average(s))}\n綠色虛線：${s.at} 公尺處的坡度 ${percent(slopeAt(s.at))}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '登山步道的告示牌寫「前方坡度 15%」。坡明明是彎的，每一步的陡度都不一樣，「這一點的坡度」是什麼意思？',
    summary: '「這一點的坡度」是這樣來的：在那一點旁邊再取一個點，算兩點之間的平均坡度；讓第二個點越靠越近，平均坡度會靠向一個固定的數，那個數就是這一點的坡度，也是曲線在這裡的切線斜率，叫做導數。下次看到一直在變的東西，速度、價格、氣溫，問一句「現在變得多快」，就是在問它的導數。',
    review: [
      '國中學過直線的斜率：上升的高度除以水平前進的距離。一條直線不管挑哪兩個點來算，答案都一樣。坡度 15% 就是斜率 0.15：每往前 100 公尺，上升 15 公尺。',
      '先想想看：步道是彎的，挑的兩個點不一樣，算出來的坡度就不一樣。如果只剩「一個點」，上升 0 公尺、前進 0 公尺，又是 0 ÷ 0。',
      { text: '上一頁遇過同樣的情況：那一點本身算不出來的時候，改看越來越靠近它的時候結果往哪裡靠。', see: 'limit' },
      { quote: '這一頁要學會的事：曲線在一個點的斜率，是旁邊再取一點連成直線、讓那一點越靠越近的時候，直線的斜率靠向的那個數。' },
    ],
    frames: ['start', 'closer', 'closer', 'closer', 'forward'],
    concept: [
      '曲線上取兩個點連成的直線叫割線（secant line）。割線的斜率是這兩點之間的平均變化率：$\\dfrac{f(a + h) - f(a)}{h}$，分子是函數值變了多少，分母是 $x$ 變了多少。步道上兩點之間的平均坡度就是它。',
      '讓第二個點往第一個點靠近，也就是讓 $h$ 靠近 0，割線會越轉越接近一條固定的直線，叫切線（tangent line）。切線的斜率就是 $f$ 在 $a$ 的導數（derivative），寫成 $f\'(a) = \\displaystyle\\lim_{h \\to 0} \\dfrac{f(a + h) - f(a)}{h}$。它是 $x = a$ 這一瞬間的變化率，也叫瞬時變化率。',
      '每一個位置都可以算一個導數。把「位置」對到「那裡的導數」，得到一個新的函數，叫導函數，寫成 $f\'(x)$，也寫成 $\\dfrac{dy}{dx}$。從 $f$ 求出 $f\'$ 的動作叫微分（differentiation）。',
      '導數的正負號有直接的意思：正的代表往右走是上坡，函數在變大；負的代表下坡，函數在變小；剛好是 0 代表那一點的切線是水平的。數字越大，坡越陡。',
      { text: '導數的單位是「函數的單位除以 $x$ 的單位」。位置（公尺）對時間（秒）的導數是速度（公尺／秒），上一頁玩具車的瞬間速度，算的其實就是位置的導數。', see: 'limit' },
      '不是每一點都有導數。圖形有尖角的地方，從左邊靠近和從右邊靠近，割線會靠向不同的直線，極限不存在，就說函數在那一點不可微分。$|x|$ 在 $x = 0$ 就是這樣：圖形沒有斷，是連續的，但有一個尖角。',
    ],
    traps: [
      { wrong: '切線是只跟曲線碰到一個點的直線', right: '切線的定義是割線的極限，它在那一點跟曲線「方向一樣」。切線可以在別的地方再穿過曲線，只碰到一個點的直線也不一定是切線。' },
      { wrong: '導數就是函數在那一點的值', right: '函數值是高度，導數是坡度。步道 200 公尺處的高度是 20 公尺，坡度是 20%，兩個數字只是剛好一樣，意思完全不同。' },
      { wrong: '位置越高的地方，導數越大', right: '導數看的是變得多快，不是現在多高。山頂最高，但山頂的坡是平的，導數是 0。' },
      { wrong: '導數是 0，代表函數值是 0', right: '導數是 0 代表那一點的切線是水平的，函數值可以是任何數。' },
      { wrong: '圖形沒有斷掉，就一定算得出導數', right: '有尖角的地方圖形是連續的，但左右兩邊的坡度不一樣，沒有導數。連續不保證可微分。' },
    ],
    examples: [
      { title: '例題 1：開頭的步道。離登山口的水平距離是 $x$ 公尺的地方，高度是 $f(x) = \\dfrac{x^2}{2000}$ 公尺。在 $x = 100$ 的地方，坡度是多少？',
        steps: [
          { line: '平均坡度 $= \\dfrac{f(100 + h) - f(100)}{h}$', why: '那一點算不出來，先算「從 100 公尺再往前 $h$ 公尺」這一段的平均坡度：上升的高度除以前進的距離。' },
          { line: '$= \\dfrac{(100 + h)^2 - 100^2}{2000h} = \\dfrac{200h + h^2}{2000h}$', why: '把 $f(x) = \\frac{x^2}{2000}$ 代進去，分子展開：$(100 + h)^2 = 10000 + 200h + h^2$，消掉 10000。' },
          { line: '$= \\dfrac{200 + h}{2000}$', why: '分子分母同除以 $h$（$h$ 只是靠近 0，不等於 0）。' },
          { line: '$f\'(100) = \\displaystyle\\lim_{h \\to 0} \\dfrac{200 + h}{2000} = \\dfrac{200}{2000} = 0.1$', why: '讓 $h$ 靠近 0。' },
        ],
        answer: '100 公尺處的坡度是 0.1，也就是 10%。' },
      { title: '例題 2：變化。不指定位置，直接求任何位置 $x$ 的坡度，也就是導函數 $f\'(x)$。',
        steps: [
          { line: '$\\dfrac{f(x + h) - f(x)}{h} = \\dfrac{(x + h)^2 - x^2}{2000h}$', why: '做法跟上一題一樣，只是把 100 換成 $x$。' },
          { line: '$= \\dfrac{2xh + h^2}{2000h} = \\dfrac{2x + h}{2000}$', why: '展開 $(x + h)^2 = x^2 + 2xh + h^2$，消掉 $x^2$，再約掉 $h$。' },
          { line: '$f\'(x) = \\displaystyle\\lim_{h \\to 0} \\dfrac{2x + h}{2000} = \\dfrac{2x}{2000} = \\dfrac{x}{1000}$', why: '讓 $h$ 靠近 0。' },
        ],
        answer: '$f\'(x) = \\dfrac{x}{1000}$。算一次就知道每個位置的坡度：50 公尺處 5%、100 公尺處 10%、200 公尺處 20%，越往前越陡。' },
      { title: '例題 3：反過來問。那塊寫著「坡度 15%」的告示牌，立在離登山口多遠的地方？',
        steps: [
          { line: '$f\'(x) = 0.15$', why: '坡度 15% 就是導數等於 0.15。' },
          { line: '$\\dfrac{x}{1000} = 0.15 \\ \\Rightarrow\\ x = 150$', why: '把上一題求出的導函數代進去，解出 $x$。' },
        ],
        answer: '離登山口水平距離 150 公尺的地方。告示牌上的 15%，是步道在那一個點的導數。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同一條步道，高度是 $f(x) = \\dfrac{x^2}{2000}$ 公尺。在 $x = 200$ 公尺的地方，「這一點的坡度」是多少？',
        options: ['10%', '20%', '0%，因為一個點上升 0、前進 0', '算不出來，因為是 $\\frac{0}{0}$'], answer: 1,
        why: [
          '10% 是從登山口到 200 公尺這一整段的平均坡度（上升 20 公尺 ÷ 前進 200 公尺），不是 200 公尺那一點的。',
          '從 200 公尺再往前 $h$ 公尺的平均坡度是 $\\dfrac{400 + h}{2000}$，$h$ 靠近 0 時是 0.2，也就是 20%。',
          '$\\frac{0}{0}$ 不等於 0。要看兩點越靠越近的時候，平均坡度往哪裡靠。',
          '直接代一個點才會得到 $\\frac{0}{0}$。先算旁邊一小段的平均坡度、再讓那一段縮短，答案是確定的。',
        ] },
      { prompt: '$f(x) = x^2$。$f\'(-3)$ 是多少？',
        options: ['$9$', '$6$', '$-6$', '$-9$'], answer: 2,
        why: [
          '這是函數值 $f(-3) = 9$，是高度，不是坡度。',
          '正負號反了。$x = -3$ 在拋物線的左半邊，往右走是下坡，導數是負的。',
          '平均變化率是 $\\dfrac{(-3 + h)^2 - 9}{h} = -6 + h$，$h$ 靠近 0 時是 $-6$。',
          '這是把函數值加上負號。導數要用極限算。',
        ] },
      { prompt: '一個函數在某一點的導數是 0。這代表什麼？',
        options: ['函數在那一點的值是 0', '圖形在那一點的切線是水平的', '圖形在那一點斷掉了', '那一點沒有切線'], answer: 1,
        why: [
          '導數是坡度，不是高度。函數值可以是任何數。',
          '導數是切線的斜率。斜率是 0 的直線是水平的。山頂和谷底都是這樣。',
          '圖形斷掉的地方算不出導數，不會是 0。',
          '導數是 0 代表有切線，而且切線是水平的。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 步道：離登山口水平距離 x 公尺的地方，高度幾公尺 */
double height(double x) {
    return x * x / 2000;
}

int main(void) {
    double gaps[] = {20, 2, 0.2, 0.02};
    /* 第二個點越取越近：從 100 公尺到 100 + h 公尺的平均坡度，越來越靠近 0.1 */
    for (int i = 0; i < 4; i++) {
        double h = gaps[i];
        double slope = (height(100 + h) - height(100)) / h;
        printf("h = %g: %.4f\\n", h, slope);
    }
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <initializer_list>

// 步道：離登山口水平距離 x 公尺的地方，高度幾公尺
double height(double x) {
    return x * x / 2000;
}

int main() {
    // 第二個點越取越近：從 100 公尺到 100 + h 公尺的平均坡度，越來越靠近 0.1
    for (double h : {20.0, 2.0, 0.2, 0.02}) {
        double slope = (height(100 + h) - height(100)) / h;
        std::printf("h = %g: %.4f\\n", h, slope);
    }
}
`,
      java: `public class Main {
    // 步道：離登山口水平距離 x 公尺的地方，高度幾公尺
    static double height(double x) {
        return x * x / 2000;
    }

    public static void main(String[] args) {
        String[] names = {"20", "2", "0.2", "0.02"};
        // 第二個點越取越近：從 100 公尺到 100 + h 公尺的平均坡度，越來越靠近 0.1
        for (String name : names) {
            double h = Double.parseDouble(name);
            double slope = (height(100 + h) - height(100)) / h;
            System.out.printf("h = %s: %.4f%n", name, slope);
        }
    }
}
`,
      python: `def height(x):
    """步道：離登山口水平距離 x 公尺的地方，高度幾公尺"""
    return x * x / 2000


# 第二個點越取越近：從 100 公尺到 100 + h 公尺的平均坡度，越來越靠近 0.1
for h in (20, 2, 0.2, 0.02):
    slope = (height(100 + h) - height(100)) / h
    print(f"h = {h}: {slope:.4f}")
`,
      output: 'h = 20: 0.1100\nh = 2: 0.1010\nh = 0.2: 0.1001\nh = 0.02: 0.1000',
    },
    uses: [
      '道路和步道的坡度標誌：標的是那一個位置的坡度，也就是高度對水平距離的導數。',
      '時速表：位置對時間的導數是速度；速度再對時間微分一次是加速度，踩油門、踩煞車改變的就是它。',
      '新聞說「物價上漲的速度趨緩」：物價還在漲（導數是正的），但漲得沒那麼快了（導數在變小）。分清楚「數字本身」和「數字變多快」，很多圖表就讀得懂。',
      '機器學習：訓練模型的時候，要知道把某個參數調大一點點，誤差會變大還是變小、變多少。這個問題的答案就是誤差對那個參數的導數。',
    ],
    sandbox,
  };

  // 函數圖：藍色曲線是步道，藍點是站的位置，橘點是第二個點，橘線是通過兩點的割線，綠色虛線是站的位置的切線
  const COLOR = { curve: '#2563eb', second: '#b45309', tangent: '#15803d' };
  page.draw = (kit, s) => kit.board({ box: [-25, 52, 325, -7] }, (board) => {
    const still = { fixed: true, highlight: false };
    const a = s.at, b = s.at + GAPS[s.step];
    const dot = (x, color) => board.create('point', [x, height(x)], { name: '', size: 4, color, showInfobox: false, ...still });
    // 通過 (x0, height(x0))、斜率 m 的直線，畫滿整張圖
    const line = (x0, m, look) => board.create('line', [[x0, height(x0)], [x0 + 100, height(x0) + 100 * m]], { ...still, ...look });
    board.create('functiongraph', [height, 0, 320], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
    line(a, slopeAt(a), { strokeColor: COLOR.tangent, strokeWidth: 2, dash: 2 });
    line(a, average(s), { strokeColor: COLOR.second, strokeWidth: 2 });
    dot(b, COLOR.second); dot(a, COLOR.curve);
  });

  page.math = { height, slopeAt, GAPS, SPOTS, average };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'derivative', page);
})(typeof window !== 'undefined' ? window : globalThis);
