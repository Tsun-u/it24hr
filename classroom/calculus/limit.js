// classroom/calculus/limit.js — 微積分小教室「極限」這一頁：講義內容、一步一步靠近的沙盒、函數圖（寫法見 classroom-handout skill）
(function (root) {
  const STEPS = [0.5, 0.25, 0.1, 0.01];   // 離目標還有多遠，一步比一步近
  // 三個情境：at 是要靠近的位置，f 是函數（at 那一點本身可能算不出來），left／right 是從兩邊靠近時結果靠向的數字
  const SCENES = {
    speed: {
      name: '玩具車的速度', at: 0, f: (h) => 2 + h, left: 2, right: 2, defined: false,
      say: (x, y) => `間隔 h = ${x} 秒：平均速度 = ${y} 公尺／秒`,
      toward: '間隔越靠近 0，平均速度越靠近 2；h = 0 本身是 0 ÷ 0，算不出來',
    },
    smooth: {
      name: '平滑的曲線', at: 2, f: (x) => x * x, left: 4, right: 4, defined: true,
      say: (x, y) => `x = ${x}：f(x) = x² = ${y}`,
      toward: 'x 越靠近 2，f(x) 越靠近 4，剛好就是 f(2)',
    },
    jump: {
      name: '停車費', at: 1, f: (x) => (x <= 1 ? 30 : 60), left: 30, right: 60, defined: true,
      say: (x, y) => `停 ${x} 小時：停車費 ${y} 元`,
      toward: '從左邊靠近 1 小時是 30 元，從右邊靠近是 60 元，兩邊不一樣，極限不存在',
    },
  };
  const round = (n) => Number(n.toFixed(4)) + 0;   // 顯示到小數四位；加 0 把 −0 歸成 0
  const num = (n) => (round(n) < 0 ? `−${-round(n)}` : String(round(n)));   // 負號用數學的減號，跟內文一致
  const where = (s) => SCENES[s.kind].at + s.side * STEPS[s.step];   // 現在靠到哪裡
  // 兩邊靠近的結果一樣，極限才存在
  const limitOf = (kind) => (SCENES[kind].left === SCENES[kind].right ? SCENES[kind].left : null);

  const sandbox = {
    hint: '按「再靠近一點」，看結果往哪個數字靠過去；也可以換成從左邊靠近。',
    ops: [
      { op: 'closer', label: '再靠近一點' }, { op: 'left', label: '從左邊' }, { op: 'right', label: '從右邊' },
      ...Object.entries(SCENES).map(([op, { name }]) => ({ op, label: name })),
    ],
    errors: { closest: '已經靠得很近了。再近也只是多幾個小數位，結果靠向的數字不會變。' },
    init: () => ({ kind: 'speed', side: 1, step: 0 }),
    apply(state, op) {
      const s = { kind: state.kind, side: state.side, step: state.step };
      if (SCENES[op]) return { kind: op, side: 1, step: 0 };
      if (op === 'left' || op === 'right') return { ...s, side: op === 'left' ? -1 : 1 };
      return s.step === STEPS.length - 1 ? { ...s, error: 'closest' } : { ...s, step: s.step + 1 };
    },
    label(op, s) {
      const scene = SCENES[s.kind]; const x = where(s);
      return `${scene.say(num(x), num(scene.f(x)))}\n${scene.toward}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '車上的時速表指著 60。你沒有開滿一小時，也沒有開滿 60 公里，這個 60 是怎麼來的？',
    summary: '時速表的 60 不是量了一小時才知道的。它是在很短的一段時間裡，量車子走了多遠、再除以時間；時間取得越短，算出來的數字就越靠近 60。下次遇到「這一瞬間」「剛好在這一點」算不出來的事，你可以換個問法：靠得很近的時候，它往哪個數字靠過去？',
    review: [
      '速度的算法大家都會：走的距離除以花的時間。從家裡到公司 30 公里、開了半小時，平均時速是 60 公里。',
      '先想想看：車子經過某個路口的「那一瞬間」，走的距離是 0，花的時間也是 0。照同一個算法，0 ÷ 0 是多少？',
      { quote: '這一頁要學會的事：那一點本身算不出來的時候，改看「越來越靠近它的時候，結果往哪個數字靠過去」。' },
    ],
    frames: ['speed', 'closer', 'closer', 'closer', 'jump', 'left'],
    concept: [
      '函數 $f(x)$ 在 $x$ 越來越靠近 $a$ 的時候，如果 $f(x)$ 也越來越靠近某一個固定的數 $L$，就說 $f(x)$ 在 $a$ 的極限（limit）是 $L$，寫成 $\\displaystyle\\lim_{x \\to a} f(x) = L$。箭頭讀作「趨近」。',
      '重點在「靠近」這兩個字：極限只看 $a$ 附近發生的事，不看 $a$ 這一點本身。$f(a)$ 可以剛好等於 $L$，可以是別的數字，也可以根本算不出來，都不影響極限是多少。圖上那個空心的圓圈，就是「這一點本身沒有值，但兩邊都往它靠過去」。',
      '靠近有兩個方向。從比 $a$ 小的那一邊靠近，得到左極限；從比 $a$ 大的那一邊靠近，得到右極限。兩邊靠向同一個數，極限才存在；兩邊靠向不同的數，就說極限不存在。',
      '如果極限存在，而且剛好等於那一點的函數值，$\\displaystyle\\lim_{x \\to a} f(x) = f(a)$，就說 $f$ 在 $a$ 連續（continuous）。白話是：圖形畫到這裡不用把筆提起來。多項式這類常見的函數到處都連續，所以它們的極限直接把數字代進去就對了。',
      '真正需要極限的，是代進去會變成 $\\dfrac{0}{0}$ 的時候。$\\dfrac{0}{0}$ 不是 0 也不是 1，它是「還看不出來」的意思：要先把式子整理過（通常是約分），再看它往哪裡靠。開頭的瞬間速度就是這一種。',
    ],
    traps: [
      { wrong: '求極限就是把那個數字代進去算', right: '只有函數在那一點連續的時候才可以直接代。極限看的是附近，代進去變成 $\\frac{0}{0}$ 的時候，那一點本身沒有值，極限卻可能存在。' },
      { wrong: '0 除以 0 等於 0（或等於 1）', right: '$\\frac{0}{0}$ 沒有固定的答案。同樣是分子分母都靠近 0，$\\frac{2h}{h}$ 靠近 2，$\\frac{h^2}{h}$ 靠近 0，要看兩個是怎麼靠近的。' },
      { wrong: '極限是「永遠到不了」的數，所以只是近似值', right: '極限是一個確定的數，不是近似值。靠近的過程到不了，但「它靠向哪裡」有明確的答案：玩具車那一題的極限就是 2，不是大約 2。' },
      { wrong: '每個函數在每一點都有極限', right: '左右兩邊靠向不同的數，極限就不存在。停車費在剛好 1 小時的地方，左邊是 30 元、右邊是 60 元。' },
      { wrong: '那一點有函數值，極限就等於那個值', right: '不一定。停車 1 小時整的費用是 30 元，但極限不存在。要兩邊的極限相同、而且等於函數值，才叫連續。' },
    ],
    examples: [
      { title: '例題 1：開頭的問題換成玩具車。玩具車出發 $t$ 秒後，離起點 $s(t) = t^2$ 公尺。出發後第 1 秒的那一瞬間，速度是多少？',
        steps: [
          { line: '平均速度 $= \\dfrac{s(1 + h) - s(1)}{h}$', why: '那一瞬間算不出來，先算「第 1 秒之後的 $h$ 秒內」的平均速度：走的距離除以花的時間。' },
          { line: '$= \\dfrac{(1 + h)^2 - 1^2}{h} = \\dfrac{1 + 2h + h^2 - 1}{h} = \\dfrac{2h + h^2}{h}$', why: '把 $s(t) = t^2$ 代進去，展開、消掉 1。這時候如果直接代 $h = 0$，會得到 $\\frac{0}{0}$。' },
          { line: '$= 2 + h$', why: '分子分母同除以 $h$。$h$ 不是 0（我們只是讓它靠近 0），所以可以約分。' },
          { line: '$\\displaystyle\\lim_{h \\to 0} (2 + h) = 2$', why: '$h$ 越靠近 0，$2 + h$ 越靠近 2。' },
        ],
        answer: '第 1 秒那一瞬間的速度是每秒 2 公尺。時速表做的是同一件事：取很短的時間，算距離除以時間。' },
      { title: '例題 2：變化。$x$ 靠近 1 的時候，$\\dfrac{x^2 - 1}{x - 1}$ 的極限是多少？',
        steps: [
          { line: '代 $x = 1$：$\\dfrac{1 - 1}{1 - 1} = \\dfrac{0}{0}$', why: '先試著直接代。分子分母都是 0，看不出來，要先整理。' },
          { line: '$\\dfrac{x^2 - 1}{x - 1} = \\dfrac{(x - 1)(x + 1)}{x - 1} = x + 1$', why: '分子因式分解，跟分母約掉 $x - 1$。$x$ 只是靠近 1、不等於 1，所以可以約。' },
          { line: '$\\displaystyle\\lim_{x \\to 1} (x + 1) = 2$', why: '整理之後的式子在 $x = 1$ 連續，直接代進去。' },
        ],
        answer: '極限是 2。原本的式子在 $x = 1$ 沒有定義（圖形上是一條直線挖掉一個點），但極限存在。' },
      { title: '例題 3：反過來問。$f(x)$ 在 $x < 2$ 的時候是 $x + k$，在 $x \\ge 2$ 的時候是 $x^2$。$k$ 是多少，$f$ 在 $x = 2$ 才連續？',
        steps: [
          { line: '左極限：$\\displaystyle\\lim_{x \\to 2^-} (x + k) = 2 + k$', why: '從左邊靠近 2，用的是 $x + k$ 這一段。' },
          { line: '右極限：$\\displaystyle\\lim_{x \\to 2^+} x^2 = 4$，而且 $f(2) = 4$', why: '從右邊靠近 2，用的是 $x^2$ 這一段；$x = 2$ 本身也在這一段。' },
          { line: '$2 + k = 4 \\ \\Rightarrow\\ k = 2$', why: '連續要左極限、右極限、函數值三個都相等。' },
        ],
        answer: '$k = 2$。這時候兩段圖形在 $x = 2$ 剛好接在一起，不用提筆。' },
    ],
    tryit: [
      { prompt: '同一台玩具車，$s(t) = t^2$ 公尺。出發後第 5 秒的那一瞬間，速度是每秒多少公尺？',
        options: ['$5$', '$10$', '$25$', '算不出來，因為是 $\\frac{0}{0}$'], answer: 1,
        why: [
          '這是第 5 秒之前的平均速度：25 公尺除以 5 秒。題目問的是第 5 秒那一瞬間。',
          '平均速度是 $\\dfrac{(5 + h)^2 - 25}{h} = \\dfrac{10h + h^2}{h} = 10 + h$，$h$ 靠近 0 時是 10。',
          '這是第 5 秒時離起點的距離 $s(5)$，不是速度。',
          '直接代 $h = 0$ 才會得到 $\\frac{0}{0}$。先約分成 $10 + h$，再看它靠向哪裡，答案是確定的。',
        ] },
      { prompt: '$x$ 靠近 3 的時候，$\\dfrac{x^2 - 9}{x - 3}$ 的極限是多少？',
        options: ['$0$', '$3$', '$6$', '不存在'], answer: 2,
        why: [
          '分子靠近 0，但分母也靠近 0，不能只看分子。',
          '約分之後是 $x + 3$，不是 $x$。',
          '$\\dfrac{(x - 3)(x + 3)}{x - 3} = x + 3$，$x$ 靠近 3 時是 6。',
          '這個式子在 $x = 3$ 沒有定義，但從兩邊靠近都是 6，極限存在。',
        ] },
      { prompt: '停車費是 1 小時以內 30 元、超過 1 小時 60 元。停車時間靠近「剛好 1 小時」的時候，停車費的極限是多少？',
        options: ['30 元', '60 元', '45 元', '不存在'], answer: 3,
        why: [
          '30 元是從左邊（不到 1 小時）靠近的結果，也是剛好 1 小時的費用，但右邊靠近的是 60 元。',
          '60 元只是從右邊（超過 1 小時）靠近的結果。',
          '極限不是把兩邊平均。兩邊靠向不同的數，就是不存在。',
          '左極限 30、右極限 60，兩邊不一樣，所以極限不存在。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 玩具車出發 t 秒後離起點幾公尺 */
double position(double t) {
    return t * t;
}

int main(void) {
    double gaps[] = {1, 0.1, 0.01, 0.001};
    /* 間隔越取越小：第 1 秒之後 h 秒內的平均速度，越來越靠近 2 */
    for (int i = 0; i < 4; i++) {
        double h = gaps[i];
        double average = (position(1 + h) - position(1)) / h;
        printf("h = %g: %.3f\\n", h, average);
    }
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <initializer_list>

// 玩具車出發 t 秒後離起點幾公尺
double position(double t) {
    return t * t;
}

int main() {
    // 間隔越取越小：第 1 秒之後 h 秒內的平均速度，越來越靠近 2
    for (double h : {1.0, 0.1, 0.01, 0.001}) {
        double average = (position(1 + h) - position(1)) / h;
        std::printf("h = %g: %.3f\\n", h, average);
    }
}
`,
      java: `public class Main {
    // 玩具車出發 t 秒後離起點幾公尺
    static double position(double t) {
        return t * t;
    }

    public static void main(String[] args) {
        String[] names = {"1", "0.1", "0.01", "0.001"};
        // 間隔越取越小：第 1 秒之後 h 秒內的平均速度，越來越靠近 2
        for (String name : names) {
            double h = Double.parseDouble(name);
            double average = (position(1 + h) - position(1)) / h;
            System.out.printf("h = %s: %.3f%n", name, average);
        }
    }
}
`,
      python: `def position(t):
    """玩具車出發 t 秒後離起點幾公尺"""
    return t * t


# 間隔越取越小：第 1 秒之後 h 秒內的平均速度，越來越靠近 2
for h in (1, 0.1, 0.01, 0.001):
    average = (position(1 + h) - position(1)) / h
    print(f"h = {h}: {average:.3f}")
`,
      output: 'h = 1: 3.000\nh = 0.1: 2.100\nh = 0.01: 2.010\nh = 0.001: 2.001',
    },
    uses: [
      '車上的時速表、手機地圖上的「目前時速」：都是取很短的時間，算走了多遠除以時間。',
      '銀行的利息：一年算一次、每個月算一次、每天算一次，算得越頻繁，本利和越靠近某個固定的數。後面講常數 e 的那一頁就是這個極限。',
      '電腦算不了「無限多項加起來」，實際上都是加到夠多項、離極限夠近就停。圓周率、根號、三角函數的值都是這樣算出來的。',
      '下一頁的導數：「曲線在這一點有多陡」也是一個算不出來的那一點，要靠極限才說得清楚。整門微積分都蓋在極限上面。',
    ],
    sandbox,
  };

  // 函數圖：藍色是函數的曲線，目標那一點是空心圓（那一點本身沒有值）或實心圓；橘色的點是現在的位置，虛線連到兩軸
  const COLOR = { curve: '#2563eb', now: '#b45309', guide: '#8a8478' };
  const BOX = { speed: [-0.8, 3.4, 0.8, -0.5], smooth: [-0.6, 8, 3.6, -1], jump: [-0.25, 80, 2.2, -12] };
  page.draw = (kit, s) => kit.board({ box: BOX[s.kind] }, (board) => {
    const scene = SCENES[s.kind]; const x = where(s);
    const still = { fixed: true, highlight: false };
    const dot = (xy, filled, color) => board.create('point', xy, { name: '', size: 4, strokeColor: color, fillColor: filled ? color : '#ffffff', showInfobox: false, ...still });
    const [left, , right] = BOX[s.kind];
    if (s.kind === 'jump') {
      // 兩段水平線：1 小時以內 30 元（含 1），超過 1 小時 60 元（不含 1）
      board.create('segment', [[0, 30], [1, 30]], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
      board.create('segment', [[1, 60], [right, 60]], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
      dot([1, 30], true, COLOR.curve); dot([1, 60], false, COLOR.curve);
    } else {
      board.create('functiongraph', [scene.f, left, right], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
      dot([scene.at, scene.left], scene.defined, COLOR.curve);
    }
    const y = scene.f(x);
    board.create('segment', [[x, 0], [x, y]], { strokeColor: COLOR.guide, strokeWidth: 1, dash: 2, ...still });
    board.create('segment', [[0, y], [x, y]], { strokeColor: COLOR.guide, strokeWidth: 1, dash: 2, ...still });
    dot([x, y], true, COLOR.now);
  });

  page.math = { STEPS, SCENES, where, limitOf };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'limit', page);
})(typeof window !== 'undefined' ? window : globalThis);
