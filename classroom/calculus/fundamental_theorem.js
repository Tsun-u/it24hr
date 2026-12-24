// classroom/calculus/fundamental_theorem.js — 微積分小教室「微積分基本定理」這一頁：講義內容、累積的面積長多快的沙盒、車速曲線底下塗色的函數圖（寫法見 classroom-handout skill）
(function (root) {
  // 沿用上一頁的車：speed 是第 t 秒的車速（公尺／秒），odometer 是它的反導函數，也就是從 0 秒累積到第 t 秒開了多遠（公尺）
  const speed = (t) => 3 * t - 0.15 * t * t;
  const odometer = (t) => 1.5 * t * t - 0.05 * t ** 3;
  const SPOTS = [5, 10, 15];           // 累積到第幾秒
  const WIDTHS = [2, 1, 0.4, 0.1];     // 接下來那一小段（綠條）有多寬，一步比一步窄
  const num = (n, digits = 2) => String(Number(n.toFixed(digits)) + 0);
  // 接下來那一小段多出來的面積，和「平均每秒多多少」
  const extra = (s) => { const t = SPOTS[s.at]; const h = WIDTHS[s.step]; const more = odometer(t + h) - odometer(t); return { t, h, more, rate: more / h }; };

  const sandbox = {
    hint: '按「綠條變窄」，看面積增加的速度往哪個數字靠過去；再往右走，比一比曲線的高度。',
    ops: [{ op: 'thinner', label: '綠條變窄' }, { op: 'forward', label: '往右 5 秒' }, { op: 'back', label: '往左 5 秒' }],
    errors: { thinnest: '已經很窄了。再窄下去，面積增加的速度就是曲線在這裡的高度。', edge: '圖只看這三個時刻，換個方向走走看。' },
    init: () => ({ at: 0, step: 0 }),
    apply(state, op) {
      const s = { at: state.at, step: state.step };
      if (op === 'start') return { at: 0, step: 0 };
      if (op === 'thinner') return s.step === WIDTHS.length - 1 ? { ...s, error: 'thinnest' } : { ...s, step: s.step + 1 };
      const next = s.at + (op === 'forward' ? 1 : -1);
      return SPOTS[next] === undefined ? { ...s, error: 'edge' } : { ...s, at: next };
    },
    label(op, s) {
      const { t, h, more, rate } = extra(s);
      return `到第 ${t} 秒，橘色的面積是 ${num(odometer(t))}\n再多 ${h} 秒，面積多 ${num(more)}，等於每秒 ${num(rate)}\n綠條越窄，越靠近這裡的高度 ${num(speed(t))}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '上一頁把車速的紀錄切成 1000 小段加起來，才算出這一趟開了 200 公尺。但車上還有另一個表：里程表。車速表和里程表之間是什麼關係？有沒有不用切的算法？',
    summary: '有，不用切。車速就是里程表的讀數變得多快；反過來，只要找到一個「微分之後剛好是車速」的函數，它就扮演里程表的角色，把它在終點和起點的讀數相減，就是這一趟開了多遠：200 − 0 = 200 公尺，跟切 1000 段加起來的答案一樣。微分和積分是互相倒回去的兩個動作，這就是微積分基本定理。下次要算「累積了多少」，先問一句：有沒有哪個量，它的變化率剛好是眼前這個函數？',
    review: [
      { text: '導數那一頁說過：位置對時間微分是速度。車上的里程表記的是「到現在開了多遠」，所以里程表的讀數對時間微分，就是車速表的讀數。', see: 'derivative' },
      { text: '上一頁走的是反方向：從車速出發，用很多細長條加出距離。', see: 'integral' },
      '先想想看：既然里程微分是車速，那知道車速 $3t - 0.15t^2$、想找回里程，是不是只要找到一個「微分之後剛好是它」的函數就好了？用次方的微分公式倒著猜，這個函數會長什麼樣子？',
      { quote: '這一頁要學會的事：積分和微分是互相倒回去的兩個動作。找到一個微分之後是 f 的函數 F，定積分就是 F 在兩端的差。' },
    ],
    frames: ['start', 'thinner', 'thinner', 'thinner', 'forward', 'forward'],
    concept: [
      '先定義「累積到 $x$ 的面積」：$A(x) = \\displaystyle\\int_0^x f(t)\\,dt$。它是一個函數：$x$ 往右走，累積的面積跟著變。拿車子來說，$f$ 是車速，$A$ 就是里程表。',
      '$A(x)$ 長得多快？$x$ 再往右一小段 $h$，多出來的是一條細長條，寬 $h$、高大約是 $f(x)$，所以 $\\dfrac{A(x + h) - A(x)}{h} \\approx f(x)$。$h$ 越小越準，取極限就是 $A\'(x) = f(x)$：累積面積的導數，就是原本的函數。這是微積分基本定理（fundamental theorem of calculus）的前半。',
      '微分之後等於 $f$ 的函數，叫 $f$ 的反導函數（antiderivative），習慣寫成大寫的 $F$：$F\'(x) = f(x)$。把微分公式倒過來用就找得到：$x^n$ 的反導函數是 $\\dfrac{x^{n+1}}{n+1}$（次方加 1，再除以新的次方），$e^x$ 的反導函數還是 $e^x$，$\\dfrac{1}{x}$ 的反導函數是 $\\ln x$（$x > 0$）。',
      '反導函數不只一個。$x^2$、$x^2 + 5$、$x^2 - 100$ 微分都是 $2x$，因為常數微分是 0。所以 $f$ 的所有反導函數寫成 $F(x) + C$，$C$ 是任意常數，這個寫法叫不定積分：$\\displaystyle\\int f(x)\\,dx = F(x) + C$。',
      '基本定理的後半拿來算定積分：$\\displaystyle\\int_a^b f(x)\\,dx = F(b) - F(a)$，也寫成 $F(x)\\,\\Big|_a^b$。道理是：累積面積 $A$ 和我們找到的 $F$ 都是 $f$ 的反導函數，兩個只差一個常數；上限減下限的時候，那個常數剛好消掉。',
      '合起來看：微分是「從累積量看它變多快」，積分是「從變多快算回累積了多少」，兩個動作互相倒回去。車速的定積分等於里程表頭尾讀數的差，就是這個意思。',
    ],
    traps: [
      { wrong: '定積分算出來，後面也要加 $C$', right: '定積分是一個數，不加 $C$。$C$ 只出現在不定積分；算定積分時上限減下限，常數會消掉。' },
      { wrong: '$F(b) - F(a)$ 和 $F(a) - F(b)$ 都可以', right: '是上限的值減下限的值。順序反過來，答案會差一個負號。' },
      { wrong: '$x^n$ 的反導函數是次方加 1 就好：$x^{n+1}$', right: '還要除以新的次方：$\\dfrac{x^{n+1}}{n+1}$。不確定的時候微分回去檢查，$\\left(\\dfrac{x^3}{3}\\right)\' = x^2$。' },
      { wrong: '一個函數的反導函數只有一個', right: '有無限多個，彼此只差一個常數。里程表可以從 0 開始算，也可以從 5 萬公里開始算，車速都一樣。' },
      { wrong: '每個函數的反導函數都寫得出公式', right: '有些寫不出來。常態分布用到的 $e^{-x^2}$ 就沒有用一般函數寫得出來的反導函數，要算它的定積分，還是得靠上一頁那種切細加起來的方法。', see: 'integral' },
    ],
    examples: [
      { title: '例題 1：開頭的車。第 $t$ 秒的車速是 $v(t) = 3t - 0.15t^2$ 公尺／秒。不用切，算出 0 到 20 秒開了多遠。',
        steps: [
          { line: '$F(t) = 1.5t^2 - 0.05t^3$', why: '找一個微分之後是 $v(t)$ 的函數。$3t$ 的反導函數是 $\\dfrac{3t^2}{2}$，$0.15t^2$ 的反導函數是 $\\dfrac{0.15t^3}{3}$。' },
          { line: '$F\'(t) = 3t - 0.15t^2$', why: '微分回去檢查，確實是車速。$F$ 就是這輛車的里程表。' },
          { line: '$\\displaystyle\\int_0^{20} v(t)\\,dt = F(20) - F(0) = (600 - 400) - 0 = 200$', why: '終點的讀數減起點的讀數。' },
        ],
        answer: '200 公尺，跟上一頁切 1000 段得到的答案一樣，但只算了一次減法。' },
      { title: '例題 2：變化。求 $\\displaystyle\\int_1^3 x^2\\,dx$。',
        steps: [
          { line: '$F(x) = \\dfrac{x^3}{3}$', why: '$x^2$ 的反導函數：次方加 1，除以新的次方。' },
          { line: '$F(3) - F(1) = \\dfrac{27}{3} - \\dfrac{1}{3} = \\dfrac{26}{3}$', why: '下限不是 0 的時候，兩端都要代。' },
        ],
        answer: '$\\dfrac{26}{3}$，大約 8.67。' },
      { title: '例題 3：指數函數。求 $\\displaystyle\\int_0^1 e^x\\,dx$。',
        steps: [
          { line: '$F(x) = e^x$', why: '$e^x$ 微分是自己，所以它的反導函數也是自己。' },
          { line: '$F(1) - F(0) = e - 1 \\approx 1.718$', why: '$e^0 = 1$，別漏了下限這一項。' },
        ],
        answer: '$e - 1$，大約 1.718。' },
      { title: '例題 4：反過來問。一輛車的里程表在第 $t$ 秒的讀數是 $s(t) = 1.5t^2 - 0.05t^3$ 公尺。第 10 秒的那一瞬間，車速表顯示多少？',
        steps: [
          { line: '$v(t) = s\'(t) = 3t - 0.15t^2$', why: '車速是里程的變化率，所以把里程微分。' },
          { line: '$v(10) = 30 - 15 = 15$', why: '代入 $t = 10$。' },
        ],
        answer: '每秒 15 公尺。例題 1 是從車速積分得到里程，這一題是從里程微分得到車速，兩題走的是同一條路的兩個方向。' },
    ],
    tryit: [
      { extends: 'review', prompt: '開頭那輛車的車速是 $v(t) = 3t - 0.15t^2$，複習裡要找的那個函數是 $F(t) = 1.5t^2 - 0.05t^3$。前 10 秒它開了多遠？',
        options: ['15 公尺', '150 公尺', '100 公尺', '200 公尺'], answer: 2,
        why: [
          '15 是第 10 秒的車速 $v(10)$，不是距離。',
          '這只算了 $1.5t^2$ 那一項，後面的 $-0.05t^3$ 也要代。',
          '$F(10) - F(0) = (150 - 50) - 0 = 100$。車速的曲線左右對稱，前 10 秒剛好開了全程的一半。',
          '200 是整趟 20 秒的距離。',
        ] },
      { prompt: '$\\displaystyle\\int_0^2 3x^2\\,dx$ 是多少？',
        options: ['$12$', '$8$', '$6$', '$4$'], answer: 1,
        why: [
          '這是把 2 直接代進 $3x^2$。要先找反導函數，再代上下限。',
          '$3x^2$ 的反導函數是 $x^3$，$2^3 - 0^3 = 8$。',
          '這是把 $3x^2$ 微分成 $6x$。定積分要找的是反導函數，方向反了。',
          '反導函數是 $x^3$，不是 $x^2$。',
        ] },
      { prompt: '$F(x)$ 是 $f(x)$ 的一個反導函數。下面哪一個也是 $f(x)$ 的反導函數？',
        options: ['$7F(x)$', '$F(x) + x$', '$F(7x)$', '$F(x) + 7$'], answer: 3,
        why: [
          '微分之後是 $7f(x)$，變成 7 倍了。',
          '微分之後是 $f(x) + 1$，多了 1。',
          '用連鎖律微分是 $7f(7x)$，不是 $f(x)$。',
          '常數微分是 0，所以 $\\big(F(x) + 7\\big)\' = f(x)$。反導函數之間只差一個常數。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 第 t 秒的車速（公尺／秒） */
double speed(double t) {
    return 3 * t - 0.15 * t * t;
}

/* 車速的反導函數：扮演里程表（公尺） */
double odometer(double t) {
    return 1.5 * t * t - 0.05 * t * t * t;
}

int main(void) {
    double from = 5, to = 15;
    int n = 1000;
    double width = (to - from) / n;
    /* 做法一：切成 1000 段，每段用開頭的車速，加起來 */
    double sum = 0;
    for (int i = 0; i < n; i++) {
        sum += speed(from + i * width) * width;
    }
    printf("riemann: %.3f\\n", sum);
    /* 做法二：里程表終點的讀數減起點的讀數 */
    printf("formula: %.3f\\n", odometer(to) - odometer(from));
    return 0;
}
`,
      cpp: `#include <cstdio>

// 第 t 秒的車速（公尺／秒）
double speed(double t) {
    return 3 * t - 0.15 * t * t;
}

// 車速的反導函數：扮演里程表（公尺）
double odometer(double t) {
    return 1.5 * t * t - 0.05 * t * t * t;
}

int main() {
    const double from = 5, to = 15;
    const int n = 1000;
    const double width = (to - from) / n;
    // 做法一：切成 1000 段，每段用開頭的車速，加起來
    double sum = 0;
    for (int i = 0; i < n; i++) {
        sum += speed(from + i * width) * width;
    }
    std::printf("riemann: %.3f\\n", sum);
    // 做法二：里程表終點的讀數減起點的讀數
    std::printf("formula: %.3f\\n", odometer(to) - odometer(from));
}
`,
      java: `public class Main {
    // 第 t 秒的車速（公尺／秒）
    static double speed(double t) {
        return 3 * t - 0.15 * t * t;
    }

    // 車速的反導函數：扮演里程表（公尺）
    static double odometer(double t) {
        return 1.5 * t * t - 0.05 * t * t * t;
    }

    public static void main(String[] args) {
        double from = 5, to = 15;
        int n = 1000;
        double width = (to - from) / n;
        // 做法一：切成 1000 段，每段用開頭的車速，加起來
        double sum = 0;
        for (int i = 0; i < n; i++) {
            sum += speed(from + i * width) * width;
        }
        System.out.printf("riemann: %.3f%n", sum);
        // 做法二：里程表終點的讀數減起點的讀數
        System.out.printf("formula: %.3f%n", odometer(to) - odometer(from));
    }
}
`,
      python: `def speed(t):
    """第 t 秒的車速（公尺／秒）"""
    return 3 * t - 0.15 * t * t


def odometer(t):
    """車速的反導函數：扮演里程表（公尺）"""
    return 1.5 * t * t - 0.05 * t * t * t


start, end, n = 5, 15, 1000
width = (end - start) / n
# 做法一：切成 1000 段，每段用開頭的車速，加起來
total = 0
for i in range(n):
    total += speed(start + i * width) * width
print(f"riemann: {total:.3f}")
# 做法二：里程表終點的讀數減起點的讀數
print(f"formula: {odometer(end) - odometer(start):.3f}")
`,
      output: 'riemann: 137.500\nformula: 137.500',
    },
    uses: [
      '車速表和里程表：一個是另一個的變化率，一個是另一個的累積。物理也是這樣一層一層的：加速度積分是速度，速度積分是位置。',
      '面積和體積的公式都是積分算出來的。有個好記的例子：圓面積 $\\pi r^2$ 對半徑微分，剛好是圓周長 $2\\pi r$。半徑多一點點，多出來的就是貼著圓周的那一圈。',
      { text: '寫程式的時候有一個一模一樣的技巧：先把陣列從頭加到每個位置的總和存起來，之後要哪一段的總和，把兩個位置的值相減就好。「一段的累積 = 頭尾的差」，前綴和就是這個定理的離散版本。', see: 'algorithms/prefix_sum' },
      '機率與機器學習：連續的機率分布有兩條曲線，機率密度函數和累積分布函數。前者是後者的導數，後者是前者的積分，所以「落在某個範圍的機率」可以用累積分布函數在兩端的值相減。',
    ],
    sandbox,
  };

  // 函數圖：藍色是車速曲線，橘色是從 0 累積到現在的面積，綠色是接下來那一小段多出來的面積
  const COLOR = { curve: '#2563eb', area: '#f6b26b', extra: '#3f9f4f' };
  page.draw = (kit, s) => kit.board({ box: [-2.2, 18, 22, -3.2] }, (board) => {
    const still = { fixed: true, highlight: false };
    const { t, h } = extra(s);
    // 曲線底下從 from 到 to 的那一塊，沿著曲線取 40 個點圍成多邊形
    const under = (from, to, fillColor, fillOpacity) => {
      const top = Array.from({ length: 41 }, (_, k) => { const x = from + (to - from) * k / 40; return [x, speed(x)]; });
      board.create('polygon', [[from, 0], ...top, [to, 0]], { fillColor, fillOpacity, vertices: { visible: false, ...still }, borders: { visible: false, ...still }, ...still });
    };
    under(0, t, COLOR.area, 0.7);
    under(t, t + h, COLOR.extra, 0.85);
    board.create('functiongraph', [speed, 0, 20], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
    board.create('point', [t, speed(t)], { name: '', size: 4, color: COLOR.curve, showInfobox: false, ...still });
  });

  page.math = { speed, odometer, SPOTS, WIDTHS, extra };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'fundamental_theorem', page);
})(typeof window !== 'undefined' ? window : globalThis);
