// classroom/calculus/extrema.js — 微積分小教室「極值與最佳化」這一頁：講義內容、沿著曲線走看切線什麼時候放平的沙盒、利潤曲線的函數圖（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的飲料店：一杯成本 COST 元，定價 p 元時一天賣 sold(p) 杯
  const COST = 20;
  const sold = (p) => 300 - 5 * p;
  const profit = (p) => (p - COST) * sold(p);
  // 兩個情境：f 是曲線、df 是導函數、ddf 是二階導函數，spots 是可以站的位置，first 是一開始站在第幾個
  const SCENES = {
    shop: { name: '飲料店的利潤', f: profit, df: p => -10 * p + 400, ddf: () => -10, spots: [20, 25, 30, 35, 40, 45, 50, 55, 60], first: 2 },
    cubic: { name: '有高有低的曲線', f: x => x ** 3 - 12 * x, df: x => 3 * x * x - 12, ddf: x => 6 * x, spots: [-3, -2, 0, 2, 3], first: 1 },
  };
  const num = (n) => String(Number(n.toFixed(4)) + 0).replace('-', '−');   // 負號用數學的減號
  const where = (s) => SCENES[s.kind].spots[s.at];
  // 這一點是什麼：'max' 極大、'min' 極小、'up' 上坡、'down' 下坡
  const kindOf = (s) => {
    const scene = SCENES[s.kind]; const x = where(s); const slope = scene.df(x);
    if (slope === 0) return scene.ddf(x) < 0 ? 'max' : 'min';
    return slope > 0 ? 'up' : 'down';
  };

  const sandbox = {
    hint: '按「往右一格」讓定價變貴，看綠色的切線什麼時候放平。',
    ops: [{ op: 'forward', label: '往右一格' }, { op: 'back', label: '往左一格' }, ...Object.entries(SCENES).map(([op, { name }]) => ({ op, label: name }))],
    errors: { edge: '圖只畫到這裡，換個方向走走看。' },
    init: () => ({ kind: 'shop', at: SCENES.shop.first }),
    apply(state, op) {
      const s = { kind: state.kind, at: state.at };
      if (op === 'start') return { kind: 'shop', at: SCENES.shop.first };
      if (SCENES[op]) return { kind: op, at: SCENES[op].first };
      const next = s.at + (op === 'forward' ? 1 : -1);
      return SCENES[s.kind].spots[next] === undefined ? { ...s, error: 'edge' } : { ...s, at: next };
    },
    label(op, s) {
      const scene = SCENES[s.kind]; const x = where(s); const slope = scene.df(x); const what = kindOf(s);
      if (s.kind === 'shop') {
        const tail = { max: '切線是平的（斜率 0）：這裡賺最多', up: `切線往上（斜率 ${num(slope)}）：再漲一點會更賺`, down: `切線往下（斜率 ${num(slope)}）：降一點會更賺` }[what];
        return `定價 ${x} 元：每杯賺 ${x - COST} 元，一天賣 ${sold(x)} 杯\n一天賺 ${x - COST} × ${sold(x)} = ${profit(x)} 元\n${tail}`;
      }
      const tail = {
        max: '左邊上坡、右邊下坡：這裡是極大值\n只是附近最高；x 超過 4 之後還有更高的',
        min: '左邊下坡、右邊上坡：這裡是極小值\n只是附近最低；x 小於 −4 之後還有更低的',
        up: '切線往上：還在上坡', down: '切線往下：還在下坡',
      }[what];
      return `x = ${num(x)}：高度 ${num(scene.f(x))}，切線斜率 ${num(slope)}\n${tail}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '手搖飲一杯成本 20 元。賣 30 元一天賣 150 杯，賣 50 元一天只剩 50 杯。賣貴一點每杯賺得多，但客人變少。定價多少，一天賺最多？',
    summary: '40 元最賺，一天賺 2000 元。賣 30 元和賣 50 元都只賺 1500 元：一邊是每杯賺太少，一邊是客人太少。利潤的曲線先上坡再下坡，最高的地方切線是平的，所以不用一個一個價錢試，解「導數等於 0」就找到了。下次碰到「多一點有好處、但也有代價」的事，價錢、份量、時間怎麼分配，可以想想那條先上後下的曲線：最好的點，在坡度剛好變成 0 的地方。',
    review: [
      { text: '導數那一頁說過：導數是正的代表往右走是上坡，負的代表下坡，剛好是 0 代表那一點的切線是水平的。', see: 'derivative' },
      '先想想看：開頭的飲料店，不知道別的方法的話，可以一個一個價錢算：30 元賺 1500、35 元賺 1875、40 元賺 2000、45 元賺 1875。看起來 40 元最好。但 39 元、41 元呢？39.5 元呢？一個一個試，永遠不確定有沒有漏掉更好的。',
      { quote: '這一頁要學會的事：最高點和最低點的切線是水平的，所以解「導數 = 0」，就能直接找到它們。' },
    ],
    frames: ['start', 'forward', 'forward', 'forward', 'cubic', 'forward', 'forward'],
    concept: [
      '比附近的點都高的地方叫極大值，比附近都低的叫極小值，合起來叫極值（extremum）。「附近」兩個字很重要：極大值只保證是那一帶最高的。整個範圍裡真正最高、最低的，叫最大值、最小值。',
      '平滑的曲線要從上坡變成下坡，中間一定經過「不上也不下」的一點，那裡的切線是水平的，導數是 0。所以找極值的第一步是解 $f\'(x) = 0$。解出來的點叫臨界點（critical point）。',
      '臨界點是哪一種，看導數在它兩邊的正負號。左邊正、右邊負（先上坡再下坡）是極大值；左邊負、右邊正（先下坡再上坡）是極小值；兩邊同號，就只是坡度暫時變平，兩種都不是。',
      '也可以看二階導數，也就是「坡度自己在變大還是變小」。$f\'\'(x) < 0$ 表示坡度一直在變小，曲線像倒過來的碗、凹口向下，臨界點是極大值；$f\'\'(x) > 0$ 表示凹口向上，像正放的碗，臨界點是極小值；$f\'\'(x) = 0$ 的時候這個方法判斷不出來，要回去看兩邊的正負號。',
      '拿導數找「最好的答案」叫最佳化（optimization），步驟是固定的：先把要最大或最小的那個量，寫成一個變數的函數；微分，解導數等於 0；最後比一比每個臨界點的函數值。',
      '如果變數有範圍（例如定價不能超過某個數），範圍的兩端也要一起比。最大值可能就在端點上，那裡的導數不一定是 0。',
    ],
    traps: [
      { wrong: '導數等於 0 的地方，一定是最高點或最低點', right: '不一定。$f(x) = x^3$ 在 $x = 0$ 的導數是 0，但它左右兩邊都是上坡，只是在那裡平了一下。要看兩邊的正負號有沒有變。' },
      { wrong: '極大值就是最大值', right: '極大值只是比附近高。要找最大值，得把所有的極大值和範圍兩端的值放在一起比。' },
      { wrong: '最大值一定出現在導數等於 0 的地方', right: '有範圍的時候，最大值可能在端點。飲料店如果規定最多只能賣 35 元，最賺的就是 35 元，那裡的切線還在往上。' },
      { wrong: '每杯賺越多越好，所以定價越高越賺', right: '一天賺的錢是「每杯賺的」乘上「賣出的杯數」。價錢往上，一個變大、一個變小，要看乘起來的結果。' },
      { wrong: '二階導數是 0，就代表那一點不是極值', right: '二階導數是 0 只代表這個方法判斷不出來。$f(x) = x^4$ 在 $x = 0$ 的二階導數是 0，但那裡是極小值。' },
    ],
    examples: [
      { title: '例題 1：開頭的飲料店。成本 20 元，定價 $p$ 元時一天賣 $300 - 5p$ 杯（30 元賣 150 杯、50 元賣 50 杯）。定價多少，一天賺最多？',
        steps: [
          { line: '$P(p) = (p - 20)(300 - 5p) = -5p^2 + 400p - 6000$', why: '先把要最大的量寫成函數：一天賺的錢 = 每杯賺的 × 賣出的杯數。' },
          { line: '$P\'(p) = -10p + 400$', why: '微分。' },
          { line: '$-10p + 400 = 0 \\ \\Rightarrow\\ p = 40$', why: '解導數等於 0，找到臨界點。' },
          { line: '$P\'\'(p) = -10 < 0$', why: '二階導數是負的，曲線凹口向下，所以這個臨界點是極大值。整條曲線只有這一個高點，它也就是最大值。' },
          { line: '$P(40) = 20 \\times 100 = 2000$', why: '代回去算一天賺多少。' },
        ],
        answer: '定價 40 元，一天賺 2000 元。' },
      { title: '例題 2：變化。$f(x) = x^3 - 12x$ 有哪些極值？',
        steps: [
          { line: '$f\'(x) = 3x^2 - 12 = 0 \\ \\Rightarrow\\ x = \\pm 2$', why: '解導數等於 0，有兩個臨界點。' },
          { line: '$f\'\'(x) = 6x$', why: '用二階導數判斷各是哪一種。' },
          { line: '$f\'\'(-2) = -12 < 0,\\quad f(-2) = 16$', why: '凹口向下，是極大值。' },
          { line: '$f\'\'(2) = 12 > 0,\\quad f(2) = -16$', why: '凹口向上，是極小值。' },
        ],
        answer: '在 $x = -2$ 有極大值 16，在 $x = 2$ 有極小值 $-16$。它們都只是附近的高低點：$x$ 很大的時候 $f(x)$ 比 16 大得多。' },
      { title: '例題 3：有範圍。同一家飲料店，總公司規定定價不能超過 35 元，也就是 $20 \\le p \\le 35$。定價多少最賺？',
        steps: [
          { line: '$P\'(p) = -10p + 400 = 0 \\ \\Rightarrow\\ p = 40$', why: '臨界點跟例題 1 一樣，但 40 不在允許的範圍裡。' },
          { line: '$20 \\le p \\le 35$ 時 $P\'(p) > 0$', why: '範圍裡導數都是正的，一路上坡，越往右越賺。' },
          { line: '$P(35) = 15 \\times 125 = 1875$', why: '所以最大值在右邊的端點。' },
        ],
        answer: '定價 35 元，一天賺 1875 元。最大值在端點上，那裡的導數是 50，不是 0。' },
      { title: '例題 4：反過來問。$f(x) = x^2 + bx$ 在 $x = 3$ 有極小值。$b$ 是多少？',
        steps: [
          { line: '$f\'(x) = 2x + b$', why: '極值的地方導數是 0，所以先微分。' },
          { line: '$f\'(3) = 6 + b = 0 \\ \\Rightarrow\\ b = -6$', why: '把 $x = 3$ 代進去，解出 $b$。' },
          { line: '$f\'\'(x) = 2 > 0$', why: '檢查：凹口向上，確實是極小值。' },
        ],
        answer: '$b = -6$。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同一家飲料店，原料漲價，一杯的成本變成 30 元；定價 $p$ 元時一樣一天賣 $300 - 5p$ 杯。現在定價多少最賺？',
        options: ['40 元，跟原本一樣', '45 元', '50 元', '60 元'], answer: 1,
        why: [
          '成本變了，利潤的函數也變了。40 元時賺 $10 \\times 100 = 1000$ 元，還不是最多。',
          '$P(p) = (p - 30)(300 - 5p)$，$P\'(p) = -10p + 450 = 0$，$p = 45$，一天賺 $15 \\times 75 = 1125$ 元。成本漲 10 元，最賺的定價只漲 5 元。',
          '50 元時賺 $20 \\times 50 = 1000$ 元，比 45 元的 1125 元少。',
          '60 元時一杯都賣不出去。',
        ] },
      { prompt: '$f(x) = x^3$ 在 $x = 0$ 的導數是 0。這一點是什麼？',
        options: ['極大值', '極小值', '最大值', '極大值和極小值都不是'], answer: 3,
        why: [
          '極大值要「左邊上坡、右邊下坡」。這裡右邊還是上坡。',
          '極小值要「左邊下坡、右邊上坡」。這裡左邊也是上坡。',
          '$x$ 越大 $x^3$ 越大，沒有最大值。',
          '$f\'(x) = 3x^2$，在 0 的兩邊都是正的。曲線一路上坡，只是在 0 那裡平了一下。',
        ] },
      { prompt: '$f(x) = x^2 - 4x + 7$ 的最小值是多少？',
        options: ['$2$', '$3$', '$7$', '$0$'], answer: 1,
        why: [
          '2 是最小值出現的位置（$x = 2$），題目問的是那裡的函數值。',
          '$f\'(x) = 2x - 4 = 0$，$x = 2$；$f(2) = 4 - 8 + 7 = 3$。$f\'\'(x) = 2 > 0$，是極小值，也是最小值。',
          '7 是 $f(0)$，不是最低的地方。',
          '$f(x) = (x - 2)^2 + 3$，最低也有 3，不會到 0。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 飲料店：成本 20 元，定價 price 元時一天賣 300 - 5 * price 杯 */
int profit(int price) {
    return (price - 20) * (300 - 5 * price);
}

/* 利潤的導函數：定價再漲 1 元，一天大約多賺多少 */
int slope(int price) {
    return -10 * price + 400;
}

int main(void) {
    int best = 20;
    /* 每個價錢都算一次，記下最賺的 */
    for (int price = 20; price <= 60; price++) {
        if (profit(price) > profit(best)) {
            best = price;
        }
    }
    /* 最賺的價錢左右兩邊：導數從正的變成負的 */
    for (int price = best - 1; price <= best + 1; price++) {
        printf("price %d: profit %d, slope %d\\n", price, profit(price), slope(price));
    }
    printf("best price: %d\\n", best);
    return 0;
}
`,
      cpp: `#include <cstdio>

// 飲料店：成本 20 元，定價 price 元時一天賣 300 - 5 * price 杯
int profit(int price) {
    return (price - 20) * (300 - 5 * price);
}

// 利潤的導函數：定價再漲 1 元，一天大約多賺多少
int slope(int price) {
    return -10 * price + 400;
}

int main() {
    int best = 20;
    // 每個價錢都算一次，記下最賺的
    for (int price = 20; price <= 60; price++) {
        if (profit(price) > profit(best)) {
            best = price;
        }
    }
    // 最賺的價錢左右兩邊：導數從正的變成負的
    for (int price = best - 1; price <= best + 1; price++) {
        std::printf("price %d: profit %d, slope %d\\n", price, profit(price), slope(price));
    }
    std::printf("best price: %d\\n", best);
}
`,
      java: `public class Main {
    // 飲料店：成本 20 元，定價 price 元時一天賣 300 - 5 * price 杯
    static int profit(int price) {
        return (price - 20) * (300 - 5 * price);
    }

    // 利潤的導函數：定價再漲 1 元，一天大約多賺多少
    static int slope(int price) {
        return -10 * price + 400;
    }

    public static void main(String[] args) {
        int best = 20;
        // 每個價錢都算一次，記下最賺的
        for (int price = 20; price <= 60; price++) {
            if (profit(price) > profit(best)) {
                best = price;
            }
        }
        // 最賺的價錢左右兩邊：導數從正的變成負的
        for (int price = best - 1; price <= best + 1; price++) {
            System.out.printf("price %d: profit %d, slope %d%n", price, profit(price), slope(price));
        }
        System.out.printf("best price: %d%n", best);
    }
}
`,
      python: `def profit(price):
    """飲料店：成本 20 元，定價 price 元時一天賣 300 - 5 * price 杯"""
    return (price - 20) * (300 - 5 * price)


def slope(price):
    """利潤的導函數：定價再漲 1 元，一天大約多賺多少"""
    return -10 * price + 400


best = 20
# 每個價錢都算一次，記下最賺的
for price in range(20, 61):
    if profit(price) > profit(best):
        best = price

# 最賺的價錢左右兩邊：導數從正的變成負的
for price in range(best - 1, best + 2):
    print(f"price {price}: profit {profit(price)}, slope {slope(price)}")
print(f"best price: {best}")
`,
      output: 'price 39: profit 1995, slope 10\nprice 40: profit 2000, slope 0\nprice 41: profit 1995, slope -10\nbest price: 40',
    },
    uses: [
      '定價和產量：經濟學說「多賣一單位多收的錢，等於多做一單位多花的錢」時利潤最大，講的就是利潤的導數等於 0。',
      '省材料：同樣容量的圓柱形罐子，高度等於直徑的時候用的鐵皮最少。這個比例是把表面積寫成函數、微分、解導數等於 0 算出來的。',
      '範例程式用的是「每個價錢都試一次」。價錢只有幾十種的時候沒問題；可以選的值很多、或是有小數的時候試不完，導數告訴我們該往哪邊找。',
      { text: '機器學習：訓練模型就是在找「讓誤差最小」的那組參數，是一個最佳化問題。參數有幾百萬個，「導數等於 0」的方程式解不出來，所以改成看著坡度一步一步往下走，這個方法叫梯度下降，是這門課的最後一頁。', see: 'gradient_descent' },
    ],
    sandbox,
  };

  // 函數圖：藍色曲線，藍點是現在站的位置，綠色虛線是那一點的切線
  const COLOR = { curve: '#2563eb', tangent: '#15803d' };
  const VIEW = { shop: { box: [13, 2400, 67, -420], from: 20, to: 60, reach: 9 }, cubic: { box: [-4.4, 26, 4.4, -26], from: -4.4, to: 4.4, reach: 1.1 } };
  page.draw = (kit, s) => {
    const scene = SCENES[s.kind]; const view = VIEW[s.kind]; const x = where(s); const y = scene.f(x); const slope = scene.df(x);
    return kit.board({ box: view.box }, (board) => {
      const still = { fixed: true, highlight: false };
      // 飲料店的圖從 13 元畫起，縱軸（x = 0）不在畫面裡，所以把「一天賺多少」的刻度寫在左邊
      if (s.kind === 'shop') for (const money of [500, 1000, 1500, 2000]) board.create('text', [14, money + 60, String(money)], { fontSize: 12, ...still });
      board.create('functiongraph', [scene.f, view.from, view.to], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
      board.create('segment', [[x - view.reach, y - view.reach * slope], [x + view.reach, y + view.reach * slope]], { strokeColor: COLOR.tangent, strokeWidth: 2, dash: 2, ...still });
      board.create('point', [x, y], { name: '', size: 4, color: COLOR.curve, showInfobox: false, ...still });
    });
  };

  page.math = { COST, sold, profit, SCENES, where, kindOf };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'extrema', page);
})(typeof window !== 'undefined' ? window : globalThis);
