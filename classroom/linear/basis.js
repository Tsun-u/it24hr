// classroom/linear/basis.js — 線性代數小教室「線性獨立、基底與維度」這一頁：講義內容、挑幾枝箭頭看夠不夠、多不多的沙盒、座標圖（寫法見 classroom-handout skill）
(function (root) {
  const ARROWS = { a: [2, 1], b: [-1, 2], c: [1, 3], d: [4, 2] };   // c = a + b，d = 2a
  const NAMES = Object.keys(ARROWS);
  const cross = (u, v) => u[0] * v[1] - u[1] * v[0];   // 0 代表兩枝在同一條線上
  // 選到的箭頭生成的維度：沒選是 0，全部在同一條線上是 1，否則是整個平面 2
  function dimension(on) {
    if (!on.length) return 0;
    const first = ARROWS[on[0]];
    return on.every(k => cross(first, ARROWS[k]) === 0) ? 1 : 2;
  }
  const independent = (on) => on.length === dimension(on);   // 沒有任何一枝是多的
  const isBasis = (on) => independent(on) && dimension(on) === 2;
  // 相依的時候，哪一枝是多的（用其他幾枝寫得出來）
  function extra(on) {
    const has = (...keys) => keys.every(k => on.includes(k));
    if (has('a', 'd')) return 'd = 2a';
    if (has('a', 'b', 'c')) return 'c = a + b';
    return 'd = 2c − 2b';   // 剩下的相依組合只有 b、c、d
  }
  function describe(on) {
    if (!on.length) return '一枝都沒選：哪裡都去不了，只有原點';
    const reach = dimension(on) === 2 ? '整個平面' : '一條線';
    const picked = `選了 ${on.join('、')}`;
    if (!independent(on)) return `${picked}：線性相依（${extra(on)}，是多的），${dimension(on) === 2 ? '生成的還是整個平面' : '只生成一條線'}`;
    return isBasis(on) ? `${picked}：線性獨立，生成${reach}，是平面的一組基底` : `${picked}：線性獨立，但只生成${reach}，還不夠當平面的基底`;
  }

  const sandbox = {
    hint: '按箭頭的名字把它選進來，再按一次拿掉。看淡綠色的範圍和下面的說明。',
    ops: NAMES.map(k => ({ op: k, label: `${k} = (${ARROWS[k].join(', ').replace(/-/g, '−')})` })),
    init: () => ({ on: ['a'] }),
    // 選了的拿掉、沒選的加進來；順序固定照 a、b、c、d
    apply: (s, op) => ({ on: NAMES.filter(k => (k === op ? !s.on.includes(k) : s.on.includes(k))) }),
    label: (op, s) => describe(s.on),
  };

  const page = {
    layout: 'math',
    analogy: '在棋盤式的街道上指路，會說「往東幾個路口」和「往北幾個路口」，就到得了每一個路口。再多學一句「往東北」，並沒有多到得了任何新的地方。',
    summary: '「往東」和「往北」不多不少，是這張街道圖的一組基底；「往東北」用它們就拼得出來，是多的。下次要描述一堆東西的時候，你可以問兩件事：最少要幾樣基本的才夠？手上的這幾樣，有沒有哪一樣其實是多的？',
    review: [
      { text: '線性組合那一頁看過：兩枝方向不同的箭頭，生成整個平面；兩枝在同一條線上，只生成那條線，第二枝沒有帶來新的方向。', see: 'linear_combination' },
      { text: '行列式那一頁也碰過同一件事：矩陣的兩行在同一條線上，行列式就是 0。', see: 'determinant' },
      { quote: '「這一枝有沒有帶來新的方向」和「一共要幾枝才夠」，這兩件事各有一個名字。' },
    ],
    frames: ['b', 'c', 'b', 'c', 'd'],
    concept: [
      '一組箭頭裡，如果有某一枝可以用其他幾枝的線性組合寫出來，這一組就叫線性相依（linearly dependent）：那一枝是多的，拿掉它，生成的範圍不會變小。沒有任何一枝是多的，就叫線性獨立（linearly independent）。',
      '課本上的定義是同一件事的另一種說法：$c_1\\vec{v_1} + c_2\\vec{v_2} + \\cdots + c_k\\vec{v_k} = \\vec{0}$ 這條式子，如果只有係數全部是 0 的時候才成立，這組箭頭就線性獨立。因為只要有一個係數不是 0，就可以把那一枝移到等號另一邊，用其他幾枝表示它。',
      '一組箭頭如果同時做到兩件事：生成整個空間（夠用），而且線性獨立（沒有多的），就叫這個空間的一組基底（basis）。基底是「不多不少剛剛好」的一組。',
      '同一個空間可以有很多組基底，但每一組的箭頭數量一定一樣多。這個數量叫空間的維度（dimension）。平面的維度是 2：任何兩枝不在同一條線上的箭頭都是一組基底，三枝以上一定有多的。我們住的空間維度是 3。',
      '最常用的基底是 $\\vec{e_1} = (1, 0)$、$\\vec{e_2} = (0, 1)$，叫標準基底（standard basis）。平常寫的座標 $(4, 7)$，意思就是 $4\\vec{e_1} + 7\\vec{e_2}$。換一組基底，同一個位置會有另一組座標；而且因為基底線性獨立，每個位置的座標只有一種寫法。',
      '平面裡一條通過原點的直線，自己也是一個小一號的空間，叫子空間（subspace）：線上的箭頭相加、伸縮之後還在線上。它的基底只要一枝箭頭，維度是 1。',
    ],
    traps: [
      { wrong: '一個空間的基底只有一組，就是 (1, 0) 和 (0, 1)', right: '那是最常用的一組，叫標準基底。平面上任何兩枝不在同一條線上的箭頭都是一組基底，有無限多組。' },
      { wrong: '線性獨立的意思是箭頭互相垂直', right: '只要沒有哪一枝能用其他幾枝寫出來就是獨立，不需要垂直。$(2, 1)$ 和 $(1, 3)$ 不垂直，但線性獨立。' },
      { wrong: '三枝箭頭兩兩都不在同一條線上，就線性獨立', right: '在平面上，三枝箭頭一定線性相依：前兩枝已經生成整個平面，第三枝一定寫得成它們的線性組合。' },
      { wrong: '箭頭多一點比較保險，多的也可以算進基底', right: '基底裡不能有多的。有多的那一枝，同一個位置就會有不只一種寫法，座標就不唯一了。' },
      { wrong: '維度就是向量裡有幾個數字', right: '維度是需要幾枝箭頭當基底。空間裡 $(1, 2, 3)$ 的所有倍數有三個分量，但它們排成一條線，這條線的維度是 1。' },
    ],
    examples: [
      { title: '例題 1：$\\vec{a} = (2, 1)$、$\\vec{b} = (-1, 2)$ 是不是平面的一組基底？',
        steps: [
          { line: '$\\begin{bmatrix} 2 & -1 \\\\ 1 & 2 \\end{bmatrix}$', why: '把兩枝箭頭當成矩陣的兩行。' },
          { line: '$\\det = 2 \\times 2 - (-1) \\times 1 = 5$', why: '算行列式：不是 0，代表兩行不在同一條線上。' },
          { line: '兩枝線性獨立，而且平面的維度是 2', why: '兩枝獨立的箭頭剛好夠生成整個平面，不多也不少。' },
        ],
        answer: '是。兩枝箭頭的時候，「線性獨立」和「行列式不是 0」是同一件事。' },
      { title: '例題 2：變化，三個分量。$(1, 2, 3)$、$(2, 4, 6)$、$(0, 1, 1)$ 線性獨立嗎？它們生成的空間維度是多少？',
        steps: [
          { line: '$(2, 4, 6) = 2 \\times (1, 2, 3)$', why: '第二枝是第一枝的 2 倍，所以這三枝線性相依，第二枝是多的。' },
          { line: '剩下 $(1, 2, 3)$ 和 $(0, 1, 1)$', why: '拿掉多的那一枝，生成的範圍不變。' },
          { line: '$(0, 1, 1)$ 不是 $(1, 2, 3)$ 的倍數', why: '第一個分量一個是 0、一個是 1，不可能差一個倍數。這兩枝線性獨立。' },
        ],
        answer: '線性相依。它們生成的是空間裡的一個平面，維度是 2，$(1, 2, 3)$ 和 $(0, 1, 1)$ 是這個平面的一組基底。' },
      { title: '例題 3：反過來問。用 $\\vec{a} = (2, 1)$、$\\vec{b} = (-1, 2)$ 當基底，$(4, 7)$ 這個位置的座標是多少？',
        steps: [
          { line: '$c_1 \\begin{bmatrix} 2 \\\\ 1 \\end{bmatrix} + c_2 \\begin{bmatrix} -1 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 4 \\\\ 7 \\end{bmatrix}$', why: '在這組基底下的座標，就是線性組合的兩個係數。' },
          { line: ['$2c_1 - c_2 = 4$', '$c_1 + 2c_2 = 7$'], why: '兩個分量各寫成一條式子。' },
          { line: '$c_1 = 3$、$c_2 = 2$', why: '第一條乘 2 再加第二條：$5c_1 = 15$，所以 $c_1 = 3$；代回去 $c_2 = 2 \\times 3 - 4 = 2$。' },
        ],
        answer: '座標是 $(3, 2)$：$3\\vec{a} + 2\\vec{b} = (6, 3) + (-2, 4) = (4, 7)$。同一個位置，用標準基底寫是 $(4, 7)$，用 $\\vec{a}$、$\\vec{b}$ 寫是 $(3, 2)$。' },
    ],
    tryit: [
      { prompt: '哪一組是平面的基底？',
        options: ['$(1, 2)$、$(2, 4)$', '$(1, 0)$、$(0, 1)$、$(1, 1)$', '$(3, 1)$、$(1, 3)$', '$(0, 0)$、$(1, 1)$'], answer: 2,
        why: [
          '$(2, 4) = 2 \\times (1, 2)$，兩枝在同一條線上，只生成一條線。',
          '生成整個平面沒問題，但 $(1, 1) = (1, 0) + (0, 1)$ 是多的，不是線性獨立。',
          '行列式是 $3 \\times 3 - 1 \\times 1 = 8$，不是 0：兩枝獨立，剛好生成平面。',
          '零向量可以寫成 0 倍的 $(1, 1)$，所以這一組線性相依，而且只生成一條線。',
        ] },
      { prompt: '空間裡的三枝箭頭 $(1, 0, 0)$、$(0, 1, 0)$、$(1, 1, 0)$，生成的空間維度是多少？',
        options: ['$0$', '$1$', '$2$', '$3$'], answer: 2,
        why: [
          '維度 0 只有原點一個點。這裡至少有不是零向量的箭頭。',
          '$(1, 0, 0)$ 和 $(0, 1, 0)$ 不在同一條線上，生成的不只一條線。',
          '$(1, 1, 0)$ 是前兩枝相加，是多的。剩下兩枝獨立，生成一個平面（第三個分量都是 0 的那一片）。',
          '三枝箭頭的第三個分量都是 0，怎麼組合都離不開那一片平面，到不了整個空間。',
        ] },
      { prompt: '下面哪一句是對的？',
        options: ['平面上任意兩枝不在同一條線上的箭頭，都是一組基底', '基底裡的箭頭一定要互相垂直', '一個空間的每一組基底，箭頭的數量可以不一樣', '把一組基底再加一枝箭頭，還是一組基底'], answer: 0,
        why: [
          '不在同一條線上就是線性獨立；兩枝獨立的箭頭剛好生成維度 2 的平面。',
          '不需要垂直，只要線性獨立而且生成整個空間。',
          '同一個空間的每一組基底數量都一樣，這個數量就是維度。',
          '基底已經生成整個空間，新加的那一枝一定寫得成原本幾枝的線性組合，變成線性相依。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 兩枝箭頭排成矩陣的行列式：不是 0 就線性獨立，是平面的一組基底 */
double det(double u[2], double v[2]) {
    return u[0] * v[1] - v[0] * u[1];
}

void report(const char *names, double u[2], double v[2]) {
    printf("%s: %s\\n", names, det(u, v) != 0 ? "basis" : "not a basis");
}

int main(void) {
    double a[2] = {2, 1}, b[2] = {-1, 2}, d[2] = {4, 2}, target[2] = {4, 7};

    report("a, b", a, b);
    /* target 在基底 a、b 下的座標（克拉瑪公式）：把其中一行換成 target 再算行列式 */
    double c1 = det(target, b) / det(a, b);
    double c2 = det(a, target) / det(a, b);
    printf("(4, 7) = %.0fa + %.0fb\\n", c1, c2);
    report("a, d", a, d);
    return 0;
}
`,
      cpp: `#include <array>
#include <cstdio>
#include <string>

using Vector = std::array<double, 2>;

// 兩枝箭頭排成矩陣的行列式：不是 0 就線性獨立，是平面的一組基底
double det(const Vector& u, const Vector& v) {
    return u[0] * v[1] - v[0] * u[1];
}

void report(const std::string& names, const Vector& u, const Vector& v) {
    std::printf("%s: %s\\n", names.c_str(), det(u, v) != 0 ? "basis" : "not a basis");
}

int main() {
    Vector a = {2, 1}, b = {-1, 2}, d = {4, 2}, target = {4, 7};

    report("a, b", a, b);
    // target 在基底 a、b 下的座標（克拉瑪公式）：把其中一行換成 target 再算行列式
    double c1 = det(target, b) / det(a, b);
    double c2 = det(a, target) / det(a, b);
    std::printf("(4, 7) = %.0fa + %.0fb\\n", c1, c2);
    report("a, d", a, d);
}
`,
      java: `public class Main {
    // 兩枝箭頭排成矩陣的行列式：不是 0 就線性獨立，是平面的一組基底
    static double det(double[] u, double[] v) {
        return u[0] * v[1] - v[0] * u[1];
    }

    static void report(String names, double[] u, double[] v) {
        System.out.println(names + ": " + (det(u, v) != 0 ? "basis" : "not a basis"));
    }

    public static void main(String[] args) {
        double[] a = {2, 1}, b = {-1, 2}, d = {4, 2}, target = {4, 7};

        report("a, b", a, b);
        // target 在基底 a、b 下的座標（克拉瑪公式）：把其中一行換成 target 再算行列式
        double c1 = det(target, b) / det(a, b);
        double c2 = det(a, target) / det(a, b);
        System.out.printf("(4, 7) = %.0fa + %.0fb%n", c1, c2);
        report("a, d", a, d);
    }
}
`,
      python: `def det(u, v):
    """兩枝箭頭排成矩陣的行列式：不是 0 就線性獨立，是平面的一組基底"""
    return u[0] * v[1] - v[0] * u[1]


def report(names, u, v):
    print(f"{names}: {'basis' if det(u, v) != 0 else 'not a basis'}")


a, b, d, target = [2, 1], [-1, 2], [4, 2], [4, 7]

report("a, b", a, b)
# target 在基底 a、b 下的座標（克拉瑪公式）：把其中一行換成 target 再算行列式
c1 = det(target, b) / det(a, b)
c2 = det(a, target) / det(a, b)
print(f"(4, 7) = {c1:.0f}a + {c2:.0f}b")
report("a, d", a, d)
`,
      output: 'a, b: basis\n(4, 7) = 3a + 2b\na, d: not a basis',
    },
    uses: [
      '地址和座標：同一個地點，可以用經緯度說，也可以用「某某路口往東兩個街口、往北一個街口」說。兩種都是在一組基底下報座標，只是基底不同。',
      '印表機的墨水：青、洋紅、黃三色理論上已經混得出黑色，黑色墨水算是「多的」那一枝。印表機還是裝了它，因為用三色疊出來的黑不夠黑，也比較費墨。',
      '壓縮：一張照片換一組基底來描述（從「每個像素多亮」換成「各種粗細的條紋各佔多少」），大部分的係數會變得很小，丟掉也幾乎看不出來。照片最常用的 JPEG 格式就是這樣把檔案變小的。',
      '資料分析：問卷有 50 題，如果其中很多題其實在問同一件事，真正獨立的方向可能只有五六個。找出這幾個方向，就能用少很多的數字描述每一個人。',
    ],
    sandbox,
  };

  // 座標圖：選到的箭頭各有顏色；淡綠色是它們生成的範圍（一條線，或整張圖）
  const COLOR = { a: '#2563eb', b: '#b45309', c: '#7c3aed', d: '#0f766e', reach: '#15803d' };
  const RANGE = 6;
  page.draw = (kit, s) => kit.board({ range: RANGE }, (board) => {
    const still = { fixed: true, highlight: false };
    const dim = dimension(s.on);
    if (dim === 2) board.create('polygon', [[-RANGE, -RANGE], [RANGE, -RANGE], [RANGE, RANGE], [-RANGE, RANGE]], { fillColor: COLOR.reach, fillOpacity: 0.12, borders: { visible: false }, vertices: { visible: false }, ...still });
    if (dim === 1) board.create('line', [[0, 0], ARROWS[s.on[0]]], { strokeColor: COLOR.reach, strokeWidth: 10, strokeOpacity: 0.25, ...still });
    // 長的先畫，同一條線上短的那一枝才不會被蓋住
    for (const k of [...s.on].sort((p, q) => Math.hypot(...ARROWS[q]) - Math.hypot(...ARROWS[p]))) {
      const [x, y] = ARROWS[k], len = Math.hypot(x, y);
      board.create('arrow', [[0, 0], [x, y]], { strokeColor: COLOR[k], strokeWidth: 3, ...still });
      board.create('text', [x + 0.6 * x / len, y + 0.6 * y / len, k], { fontSize: 18, color: COLOR[k], anchorX: 'middle', anchorY: 'middle', ...still });
    }
    if (!s.on.length) board.create('point', [0, 0], { name: '', size: 4, color: COLOR.reach, showInfobox: false, ...still });
  });

  page.math = { ARROWS, dimension, independent, isBasis, cross };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'basis', page);
})(typeof window !== 'undefined' ? window : globalThis);
