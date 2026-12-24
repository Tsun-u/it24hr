// classroom/calculus/chain_rule.js — 微積分小教室「連鎖律」這一頁：講義內容、三條數線的沙盒（一小段從 x 搬到 u 再搬到 y，每搬一次被拉長幾倍）（寫法見 classroom-handout skill）
(function (root) {
  // 兩個情境都是 x → u = g(x) → y = f(u)。dg、df 是兩段各自的倍率（導數），span 是 x 線上那一小段的長度，max 是數線畫到多少
  const SCENES = {
    price: { name: '油價帶動菜價', lines: ['油價', '運費', '菜價'], g: x => 3 * x, dg: () => 3, f: u => 2 * u, df: () => 2, spots: [0, 1, 2], span: 1, max: 18.6 },
    curve: { name: '倍率會變的', lines: ['x', 'u', 'y'], g: x => 2 * x, dg: () => 2, f: u => u * u / 8, df: u => u / 4, spots: [1, 2, 3, 4], span: 0.5, max: 10.4 },
  };
  const round = (n) => Number(n.toFixed(4)) + 0;
  // 這個狀態的三個位置、兩段的倍率、合起來的倍率
  const chain = (s) => {
    const scene = SCENES[s.kind]; const x = scene.spots[s.at]; const u = scene.g(x);
    const inner = scene.dg(x); const outer = scene.df(u);
    return { x, u, y: scene.f(u), inner, outer, total: inner * outer };
  };

  const sandbox = {
    hint: '按「往右一格」，看每一段的倍率有沒有跟著變；再換成「倍率會變的」比比看。',
    ops: [{ op: 'forward', label: '往右一格' }, { op: 'back', label: '往左一格' }, ...Object.entries(SCENES).map(([op, { name }]) => ({ op, label: name }))],
    errors: { edge: '數線只畫到這裡，換個方向走走看。' },
    init: () => ({ kind: 'price', at: 0 }),
    apply(state, op) {
      const s = { kind: state.kind, at: state.at };
      if (op === 'start') return { kind: 'price', at: 0 };
      if (SCENES[op]) return { kind: op, at: 0 };
      const next = s.at + (op === 'forward' ? 1 : -1);
      return SCENES[s.kind].spots[next] === undefined ? { ...s, error: 'edge' } : { ...s, at: next };
    },
    label(op, s) {
      const { x, u, y, inner, outer, total } = chain(s); const n = round;
      if (s.kind === 'price') return `油價漲的第 ${x + 1} 元\n運費多 ${inner} 元（× ${inner}），菜價多 ${total} 元（× ${outer}）\n合起來 ${inner} × ${outer} = ${total} 倍，走到哪裡都一樣`;
      return `x = ${x}：u = 2 × ${x} = ${u}，y = ${u}² ÷ 8 = ${n(y)}\nx 到 u 是 ${inner} 倍，u 到 y 在這裡是 ${n(outer)} 倍\n合起來 ${inner} × ${n(outer)} = ${n(total)} 倍`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '油價每漲 1 元，一箱菜的運費就多 3 元；運費每多 1 元，菜價就多 2 元。油價漲 1 元的時候，菜價是漲 3 + 2 = 5 元，還是 3 × 2 = 6 元？',
    summary: '是 6 元，用乘的。油價漲 1 元，運費多 3 元；這 3 元的每 1 元又讓菜價多 2 元，所以是 3 個 2，不是 3 加 2。函數一層包一層的時候也一樣：從外面一層一層微進去，把每一層的變化率乘起來，這就是連鎖律。下次看到「A 影響 B、B 又影響 C」的事，想知道 A 動一下 C 會動多少，就把中間每一段的倍率乘起來。',
    review: [
      { text: '上一頁的公式可以處理多項式。像 $(3x + 1)^2$，可以先乘開成 $9x^2 + 6x + 1$，再一項一項微分，得到 $18x + 6$。', see: 'differentiation_rules' },
      '先想想看：$(3x + 1)^{10}$ 呢？乘開有十一項，又回到算不動的老問題。$\\sqrt{x^2 + 1}$ 更麻煩，它根本乘不開。這兩個函數有一個共同點：都是「一個函數包著另一個函數」。',
      { quote: '這一頁要學會的事：一個函數包著另一個函數的時候，導數是「外面那層的導數」乘上「裡面那層的導數」。' },
    ],
    frames: ['start', 'forward', 'curve', 'forward', 'forward', 'forward'],
    concept: [
      '把一個函數的輸出拿去當另一個函數的輸入，叫合成函數（composite function），寫成 $y = f(g(x))$。裡面那層是 $u = g(x)$，外面那層是 $y = f(u)$。例如 $(3x + 1)^{10}$：裡面是 $u = 3x + 1$，外面是 $y = u^{10}$。開頭的例子也是：油價決定運費，運費再決定菜價。',
      '連鎖律（chain rule）：$\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\cdot \\dfrac{du}{dx}$。也寫成 $\\big(f(g(x))\\big)\' = f\'(g(x)) \\cdot g\'(x)$。做法是先微外面那層，裡面原封不動放著；再乘上裡面那層的導數。',
      '為什麼是相乘：$x$ 動一點點，$u$ 跟著動，動的量是 $x$ 的 $\\dfrac{du}{dx}$ 倍；$u$ 一動，$y$ 也跟著動，動的量是 $u$ 的 $\\dfrac{dy}{du}$ 倍。一個帶動一個，倍率就乘在一起，跟油價帶動運費、運費帶動菜價是同一件事。',
      '外面那層的倍率，要在「$u$ 現在的位置」算。$y = u^{10}$ 的導數是 $10u^9$，這裡的 $u$ 要放回 $3x + 1$，不能換成 $x$。圖上的第二個情境可以看到：同一個函數，$u$ 走到不同的地方，第二段的倍率就不一樣。',
      '不只兩層：三層就是三個倍率相乘，$\\dfrac{dy}{dx} = \\dfrac{dy}{dv} \\cdot \\dfrac{dv}{du} \\cdot \\dfrac{du}{dx}$，幾層就乘幾次。',
      '$\\dfrac{dy}{du} \\cdot \\dfrac{du}{dx}$ 看起來像把 $du$ 約掉。它們不是真的分數，但這樣記很順：中間那個量上下各出現一次。',
    ],
    traps: [
      { wrong: '外面那層微完就好了：$\\big((3x + 1)^2\\big)\' = 2(3x + 1)$', right: '還要乘上裡面那層的導數 3，答案是 $6(3x + 1) = 18x + 6$。把 $(3x + 1)^2$ 乘開再微分，可以驗算是同一個答案。' },
      { wrong: '微外面那層的時候，順手把裡面換成 $x$ 或換成裡面的導數', right: '微外面那層時，裡面原封不動：$\\big((3x + 1)^{10}\\big)\' = 10(3x + 1)^9 \\times 3$。寫成 $10x^9 \\times 3$ 或 $10 \\cdot 3^9$ 都不對。' },
      { wrong: '兩個函數相乘也是用連鎖律', right: '相乘用乘法律，一個包一個才用連鎖律。$x^2(3x + 1)$ 是相乘，$(3x + 1)^2$ 是 $u^2$ 包著 $3x + 1$。', see: 'differentiation_rules' },
      { wrong: '一個帶動一個，變化率是加起來的', right: '是乘起來的。油價漲 1 元帶來 3 元的運費，每 1 元運費各帶來 2 元的菜價，共 $3 \\times 2 = 6$ 元。' },
      { wrong: '連鎖律一題只會用到一次', right: '有幾層就乘幾次。$\\big((2x + 1)^3 + 5\\big)^4$ 這種三層的，從最外面一層一層微進去。' },
    ],
    examples: [
      { title: '例題 1：開頭的菜價。油價漲了 $x$ 元時，運費多 $u = 3x$ 元；運費多 $u$ 元時，菜價多 $y = 2u$ 元。油價每漲 1 元，菜價漲多少？',
        steps: [
          { line: '$\\dfrac{du}{dx} = 3,\\quad \\dfrac{dy}{du} = 2$', why: '先寫出每一段的變化率：油價帶動運費是 3 倍，運費帶動菜價是 2 倍。' },
          { line: '$\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\cdot \\dfrac{du}{dx} = 2 \\times 3 = 6$', why: '連鎖律：兩段的變化率相乘。' },
          { line: '$y = 2(3x) = 6x$', why: '驗算：直接把 $u$ 代進去，菜價是油價的 6 倍，導數是 6。' },
        ],
        answer: '6 元。' },
      { title: '例題 2：複習裡的 $y = (3x + 1)^2$，改用連鎖律微分。',
        steps: [
          { line: '$u = 3x + 1,\\quad y = u^2$', why: '先分出裡面和外面。' },
          { line: '$\\dfrac{dy}{du} = 2u,\\quad \\dfrac{du}{dx} = 3$', why: '兩層各自微分。' },
          { line: '$\\dfrac{dy}{dx} = 2u \\times 3 = 6(3x + 1) = 18x + 6$', why: '相乘，再把 $u$ 換回 $3x + 1$。跟乘開再微分的答案一樣。' },
        ],
        answer: '$18x + 6$。兩種做法答案相同；次方一大，只有連鎖律做得動。' },
      { title: '例題 3：變化。石頭丟進池塘，漣漪的半徑每秒多 2 公尺，所以第 $t$ 秒的半徑是 $r = 2t$ 公尺，圍起來的面積是 $A = \\pi r^2$ 平方公尺。第 3 秒的那一瞬間，面積每秒多多少？',
        steps: [
          { line: '$\\dfrac{dA}{dr} = 2\\pi r,\\quad \\dfrac{dr}{dt} = 2$', why: '時間帶動半徑，半徑帶動面積。先寫出兩段的變化率。' },
          { line: '$\\dfrac{dA}{dt} = 2\\pi r \\times 2 = 4\\pi r$', why: '連鎖律：兩段相乘。' },
          { line: '$t = 3 \\ \\Rightarrow\\ r = 6 \\ \\Rightarrow\\ \\dfrac{dA}{dt} = 24\\pi \\approx 75.4$', why: '第一段的倍率是固定的 2，第二段的倍率要看半徑現在多大，所以先算出第 3 秒的半徑。' },
        ],
        answer: '每秒大約多 75.4 平方公尺。半徑一直是每秒多 2 公尺，但圈越大，同樣多 2 公尺圍進來的面積越多。' },
      { title: '例題 4：反過來問。開頭的例子裡，如果菜價漲了 12 元，油價漲了多少？',
        steps: [
          { line: '$\\dfrac{dy}{dx} = 6$', why: '例題 1 算過：油價每漲 1 元，菜價漲 6 元。' },
          { line: '$6 \\times \\Delta x = 12 \\ \\Rightarrow\\ \\Delta x = 2$', why: '這條鏈的倍率是固定的，所以直接除回去。' },
        ],
        answer: '油價漲了 2 元。' },
    ],
    tryit: [
      { extends: 'review', prompt: '複習裡那個乘開有十一項的函數：$y = (3x + 1)^{10}$。用連鎖律，$\\dfrac{dy}{dx}$ 是多少？',
        options: ['$10(3x + 1)^9$', '$30x^9$', '$30(3x + 1)^9$', '$10 \\cdot 3^9$'], answer: 2,
        why: [
          '外面那層微對了，但還要乘上裡面 $3x + 1$ 的導數 3。',
          '微外面那層的時候，裡面要原封不動留著，不能換成 $x$。',
          '外面 $u^{10}$ 微分是 $10u^9$，裡面 $3x + 1$ 微分是 3，相乘得 $30(3x + 1)^9$。',
          '這是把裡面換成它的導數 3 再代進去。裡面要原封不動，導數是另外乘上去的。',
        ] },
      { prompt: '$y = (x^2 + 1)^3$。$\\dfrac{dy}{dx}$ 是多少？',
        options: ['$3(x^2 + 1)^2$', '$6x(x^2 + 1)^2$', '$12x^2$', '$2x(x^2 + 1)^3$'], answer: 1,
        why: [
          '少乘了裡面 $x^2 + 1$ 的導數 $2x$。',
          '外面 $u^3$ 微分是 $3u^2$，裡面微分是 $2x$：$3(x^2 + 1)^2 \\times 2x = 6x(x^2 + 1)^2$。',
          '這是 $3(2x)^2$，把裡面換成了它的導數。裡面要原封不動。',
          '只乘了裡面的導數，外面那層沒有微分。',
        ] },
      { prompt: '吹氣球。半徑是 10 公分的那一瞬間，半徑每多 1 公分，體積多 $400\\pi$ 立方公分；這時候半徑每秒多 0.5 公分。體積每秒多多少立方公分？',
        options: ['$400\\pi + 0.5$', '$800\\pi$', '$400\\pi$', '$200\\pi$'], answer: 3,
        why: [
          '一個帶動一個，變化率是相乘，不是相加。',
          '這是除以 0.5。時間帶動半徑、半徑帶動體積，兩段的變化率要相乘。',
          '這是體積對半徑的變化率，還要乘上半徑對時間的變化率。',
          '$400\\pi \\times 0.5 = 200\\pi$。每秒半徑只多半公分，所以體積多的是「每公分 $400\\pi$」的一半。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

#define PI 3.141592653589793

/* 裡面那層：第 t 秒的半徑（公尺） */
double radius(double t) {
    return 2 * t;
}

/* 外面那層：半徑 r 的圓面積（平方公尺） */
double area(double r) {
    return PI * r * r;
}

int main(void) {
    double t = 3, h = 0.000001;
    /* 用很小的 h 直接估「面積對時間」的變化率 */
    double estimate = (area(radius(t + h)) - area(radius(t))) / h;
    /* 連鎖律：面積對半徑的變化率 2πr，乘上半徑對時間的變化率 2 */
    double formula = 2 * PI * radius(t) * 2;
    printf("estimate %.3f\\n", estimate);
    printf("formula %.3f\\n", formula);
    return 0;
}
`,
      cpp: `#include <cstdio>

const double PI = 3.141592653589793;

// 裡面那層：第 t 秒的半徑（公尺）
double radius(double t) {
    return 2 * t;
}

// 外面那層：半徑 r 的圓面積（平方公尺）
double area(double r) {
    return PI * r * r;
}

int main() {
    const double t = 3, h = 0.000001;
    // 用很小的 h 直接估「面積對時間」的變化率
    double estimate = (area(radius(t + h)) - area(radius(t))) / h;
    // 連鎖律：面積對半徑的變化率 2πr，乘上半徑對時間的變化率 2
    double formula = 2 * PI * radius(t) * 2;
    std::printf("estimate %.3f\\n", estimate);
    std::printf("formula %.3f\\n", formula);
}
`,
      java: `public class Main {
    // 裡面那層：第 t 秒的半徑（公尺）
    static double radius(double t) {
        return 2 * t;
    }

    // 外面那層：半徑 r 的圓面積（平方公尺）
    static double area(double r) {
        return Math.PI * r * r;
    }

    public static void main(String[] args) {
        double t = 3, h = 0.000001;
        // 用很小的 h 直接估「面積對時間」的變化率
        double estimate = (area(radius(t + h)) - area(radius(t))) / h;
        // 連鎖律：面積對半徑的變化率 2πr，乘上半徑對時間的變化率 2
        double formula = 2 * Math.PI * radius(t) * 2;
        System.out.printf("estimate %.3f%n", estimate);
        System.out.printf("formula %.3f%n", formula);
    }
}
`,
      python: `import math


def radius(t):
    """裡面那層：第 t 秒的半徑（公尺）"""
    return 2 * t


def area(r):
    """外面那層：半徑 r 的圓面積（平方公尺）"""
    return math.pi * r * r


t, h = 3, 0.000001
# 用很小的 h 直接估「面積對時間」的變化率
estimate = (area(radius(t + h)) - area(radius(t))) / h
# 連鎖律：面積對半徑的變化率 2πr，乘上半徑對時間的變化率 2
formula = 2 * math.pi * radius(t) * 2
print(f"estimate {estimate:.3f}")
print(f"formula {formula:.3f}")
`,
      output: 'estimate 75.398\nformula 75.398',
    },
    uses: [
      '變速腳踏車：踏板踩一圈，後輪轉幾圈，看前後齒輪的齒數比；後輪轉一圈前進多遠，看輪子的周長。前 48 齒、後 16 齒時後輪轉 3 圈，輪子一圈大約 2.1 公尺，所以踩一圈前進 $3 \\times 2.1 = 6.3$ 公尺。換檔改的是第一段的倍率。',
      '連動的變化率：氣球吹多快、漣漪擴多快、水塔的水位降多快。知道其中一個量變多快，想求跟它連動的另一個量變多快，都是把每一段的變化率乘起來。',
      '單位換算：時速 72 公里換成每秒幾公尺，是 $72 \\times 1000 \\div 3600 = 20$。「公里換公尺」「小時換秒」各是一段倍率，一段一段乘過去。',
      '機器學習：類神經網路是一層包一層的函數，輸入經過很多層才變成輸出。訓練的時候要知道每個參數動一點點，最後的誤差會動多少，做法是從輸出那一端一層一層把變化率乘回去，這個演算法叫 backpropagation（反向傳播，也有人譯作倒傳遞），核心就是連鎖律。',
    ],
    sandbox,
  };

  // 圖：上中下三條同一個比例尺的數線。x 線上一小段，搬到 u 線被拉長 inner 倍，再搬到 y 線被拉長 outer 倍；
  // 線段的長度用倍率（那一點的切線）算，所以三段的長度可以直接比
  const COLOR = ['#2563eb', '#b45309', '#15803d'];
  page.draw = (kit, s) => {
    const scene = SCENES[s.kind]; const { x, u, y, inner, outer } = chain(s);
    const W = 320; const H = 236; const LEFT = 52; const RIGHT = 308; const ROWS = [40, 116, 192];
    const at = (value) => LEFT + (RIGHT - LEFT) * value / scene.max;
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });   // 跟座標圖一樣的白底圓角框
    const values = [x, u, y]; const spans = [scene.span, scene.span * inner, scene.span * inner * outer];
    // 兩條線之間的梯形：上面那一小段搬到下面變成多長；左邊標倍率
    for (const k of [0, 1]) {
      const top = ROWS[k] + 6; const bottom = ROWS[k + 1] - 6;
      add('polygon', { points: `${at(values[k])},${top} ${at(values[k] + spans[k])},${top} ${at(values[k + 1] + spans[k + 1])},${bottom} ${at(values[k + 1])},${bottom}`, fill: COLOR[k + 1], 'fill-opacity': 0.18 });
      kit.svgText(svg, 24, (ROWS[k] + ROWS[k + 1]) / 2, `× ${round(k === 0 ? inner : outer)}`, 13);
    }
    const step = scene.max > 12 ? 3 : 1;
    ROWS.forEach((row, k) => {
      add('line', { x1: LEFT, y1: row, x2: RIGHT, y2: row, stroke: kit.INK, 'stroke-width': 1.5 });
      for (let tick = 0; tick <= scene.max; tick += step) {
        add('line', { x1: at(tick), y1: row - 4, x2: at(tick), y2: row + 4, stroke: kit.INK, 'stroke-width': 1 });
        kit.svgText(svg, at(tick), row + 15, String(tick), 10);
      }
      add('rect', { x: at(values[k]), y: row - 5, width: at(values[k] + spans[k]) - at(values[k]), height: 10, fill: COLOR[k], 'fill-opacity': 0.6 });
      add('circle', { cx: at(values[k]), cy: row, r: 5, fill: COLOR[k] });
      kit.svgText(svg, 24, row, scene.lines[k], 13).style.fill = COLOR[k];
    });
    return svg;
  };

  page.math = { SCENES, chain };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'chain_rule', page);
})(typeof window !== 'undefined' ? window : globalThis);
