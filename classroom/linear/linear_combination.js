// classroom/linear/linear_combination.js — 線性代數小教室「線性組合與生成」這一頁：講義內容、調兩枝箭頭倍數的沙盒、座標圖（寫法見 classroom-handout skill）
(function (root) {
  const A = [2, 1];
  const B = { apart: [-1, 2], same: [-1, -0.5] };   // same：把 b 換成跟 a 同一條線的箭頭
  const LIMIT = 2;   // 倍數 −2～2，組合出來的位置都還在圖裡
  const num = (n) => (n < 0 ? `−${-n}` : String(n));   // 負號用數學的減號，跟內文一致
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const by = (n) => (n < 0 ? `(${num(n)})` : String(n));   // 負的倍數加括號：2a + (−1)b
  const bOf = (s) => (s.same ? B.same : B.apart);
  const combine = (s, a, t, b) => [s * a[0] + t * b[0], s * a[1] + t * b[1]];
  const at = (s) => combine(s.s, A, s.t, bOf(s));

  const sandbox = {
    hint: '只用 a 和 b 兩枝箭頭，綠色的點走得到平面上的每一格嗎？調它們的倍數試試看；最後按「b 換方向」，看有什麼不一樣。',
    ops: [
      { op: 'a+', label: 'a 多一倍' }, { op: 'a-', label: 'a 少一倍' },
      { op: 'b+', label: 'b 多一倍' }, { op: 'b-', label: 'b 少一倍' },
      { op: 'swap', label: 'b 換方向' },
    ],
    errors: { limit: '倍數先停在 −2～2，圖才放得下。式子本身沒有這個限制，幾倍都可以。' },
    init: () => ({ s: 1, t: 0, same: false }),
    apply(state, op) {
      const s = { ...state, error: undefined };
      if (op === 'swap') return { ...s, same: !s.same };
      const key = op[0] === 'a' ? 's' : 't';
      const next = s[key] + (op[1] === '+' ? 1 : -1);
      return Math.abs(next) > LIMIT ? { ...s, error: 'limit' } : { ...s, [key]: next };
    },
    label(op, s) {
      const b = bOf(s);
      const line = `${num(s.s)}a + ${by(s.t)}b = ${by(s.s)} × ${pair(A)} + ${by(s.t)} × ${pair(b)} = ${pair(at(s))}`;
      return s.same ? `${line}\nb 跟 a 在同一條線上，怎麼組合都離不開這條線` : line;
    },
  };

  const page = {
    layout: 'math',
    analogy: '螢幕上每個像素只有紅、綠、藍三個小光點。那你現在看到的黃色，是從哪裡來的？',
    summary: '螢幕上的黃色，是紅色和綠色的光點一起亮：1 份紅、1 份綠、0 份藍。三個光點各自調亮度再加起來，就生成了螢幕顯示得出來的每一種顏色。下次看到有人用幾樣基本的東西調出各種結果，調色盤、飲料的甜度、混音台的推桿，你可以問兩件事：這幾樣東西到得了哪些地方？有沒有哪一樣其實是多的？',
    review: [
      { text: '上一頁認識了向量的兩個動作：相加，和乘上一個數字伸縮。', see: 'vector' },
      { quote: '把這兩個動作合在一起用：每一枝先各自伸縮，再全部加起來。' },
      '這個合起來的動作有自己的名字，也是整門線性代數「線性」兩個字的來源。',
    ],
    frames: ['b+', 'a+', 'b-', 'b-', 'swap'],
    concept: [
      '手上有兩枝箭頭 $\\vec{a}$ 和 $\\vec{b}$。各自乘上一個數字，再加起來，得到的 $c_1\\vec{a} + c_2\\vec{b}$ 叫做 $\\vec{a}$、$\\vec{b}$ 的線性組合（linear combination），$c_1$、$c_2$ 是係數。係數可以是任何數字：負的、分數、0 都可以。',
      '在圖上看，線性組合是一段路：先沿著 $\\vec{a}$ 的方向走 $c_1$ 倍，再沿著 $\\vec{b}$ 的方向走 $c_2$ 倍。例如 $\\vec{a} = (2, 1)$、$\\vec{b} = (-1, 2)$，那麼 $2\\vec{a} + (-1)\\vec{b} = (4, 2) + (1, -2) = (5, 0)$：沿 $\\vec{a}$ 走兩倍，再倒著走一次 $\\vec{b}$。',
      '把係數換過所有可能的數字，線性組合到得了的所有位置合起來，叫做這幾枝箭頭的生成（span）。圖上的灰點是係數取整數時到得了的地方；係數也可以取 0.5、1.37 這種數字，所以灰點之間的空隙其實全部都到得了。',
      '兩枝箭頭方向不同的時候，它們的生成是整個平面：平面上隨便指一個位置，都找得到一組係數走得到。',
      '兩枝箭頭在同一條線上的時候（一枝是另一枝的倍數），不管怎麼調係數，都只能在那條線上來回，生成只剩一條直線。這時候第二枝沒有帶來任何新的方向。',
      '分量有三個的時候道理一樣：空間裡兩枝不同方向的箭頭生成一個平面，要再加一枝不在那個平面上的，才到得了整個空間。開頭的螢幕就是這種情況：紅 $(1, 0, 0)$、綠 $(0, 1, 0)$、藍 $(0, 0, 1)$ 是三個方向，一個顏色是這三枝的線性組合，係數是三個光點各自的亮度。',
    ],
    traps: [
      { wrong: '線性組合的係數只能是正整數', right: '係數可以是任何實數。負的係數是倒著走，分數是只走一部分，0 是這一枝完全不用。' },
      { wrong: '兩枝箭頭的生成，是它們中間夾的那一塊扇形', right: '係數可以是負的，所以兩枝的反方向也到得了。兩枝不同方向的箭頭，生成的是整個平面。' },
      { wrong: '只要有兩枝箭頭，就能生成整個平面', right: '要兩枝方向不同才行。$(2, 1)$ 和 $(4, 2)$ 在同一條線上，生成的只有那條線。' },
      { wrong: '箭頭越多，生成的範圍就越大', right: '平面上兩枝不同方向的箭頭已經到得了每個位置，再加第三枝、第四枝，生成的還是同一個平面。' },
      { wrong: '生成是圖上那些一格一格的點', right: '圖上只畫了係數是整數的位置。係數可以是任何實數，所以點和點之間也全部到得了，生成是一整片，不是一顆一顆的點。' },
    ],
    examples: [
      { title: '例題 1：$\\vec{a} = (2, 1)$、$\\vec{b} = (-1, 2)$，算 $3\\vec{a} - 2\\vec{b}$。',
        steps: [
          { line: '$3\\vec{a} = (3 \\times 2,\\ 3 \\times 1) = (6, 3)$', why: '先各自伸縮：$\\vec{a}$ 的每個分量乘 3。' },
          { line: '$-2\\vec{b} = (-2 \\times (-1),\\ -2 \\times 2) = (2, -4)$', why: '減 $2\\vec{b}$ 就是加上 $-2$ 倍的 $\\vec{b}$。負負得正，第一個分量是 2。' },
          { line: '$3\\vec{a} - 2\\vec{b} = (6 + 2,\\ 3 + (-4)) = (8, -1)$', why: '再相加：同一個位置的分量各自相加。' },
        ],
        answer: '$3\\vec{a} - 2\\vec{b} = (8, -1)$。' },
      { title: '例題 2：螢幕上的顏色用三個 0～255 的數字表示（紅、綠、藍各多亮）。紅光點全亮、綠光點開六成、藍光點不開，是什麼顏色？',
        steps: [
          { line: '紅 $= (255, 0, 0)$　綠 $= (0, 255, 0)$　藍 $= (0, 0, 255)$', why: '三個光點各自全亮時的顏色，當成三枝箭頭。' },
          { line: '$1 \\times (255, 0, 0) + 0.6 \\times (0, 255, 0) + 0 \\times (0, 0, 255)$', why: '亮度就是係數：全亮是 1，六成是 0.6，不開是 0。' },
          { line: '$= (255, 0, 0) + (0, 153, 0) + (0, 0, 0) = (255, 153, 0)$', why: '各自伸縮再相加：$0.6 \\times 255 = 153$。' },
        ],
        answer: '$(255, 153, 0)$ 是橘色。把綠的係數調回 1 就是開頭的黃色 $(255, 255, 0)$。' },
      { title: '例題 3：反過來問。$\\vec{a} = (2, 1)$、$\\vec{b} = (-1, 2)$，要走到 $(4, 7)$，兩枝各要幾倍？',
        steps: [
          { line: '$c_1 (2, 1) + c_2 (-1, 2) = (4, 7)$', why: '把還不知道的兩個係數叫 $c_1$、$c_2$。' },
          { line: ['$2c_1 - c_2 = 4$', '$c_1 + 2c_2 = 7$'], why: '兩個分量各寫成一條式子：第一個分量要等於 4，第二個分量要等於 7。' },
          { line: '$c_2 = 2c_1 - 4$', why: '從第一條式子把 $c_2$ 用 $c_1$ 表示。' },
          { line: '$c_1 + 2(2c_1 - 4) = 7 \\ \\Rightarrow\\ 5c_1 - 8 = 7 \\ \\Rightarrow\\ c_1 = 3$', why: '代進第二條式子，只剩一個未知數。' },
          { line: '$c_2 = 2 \\times 3 - 4 = 2$', why: '把 $c_1 = 3$ 代回去。' },
        ],
        answer: '$3\\vec{a} + 2\\vec{b} = (6, 3) + (-2, 4) = (4, 7)$，驗算正確。「要幾倍才到得了」其實是在解聯立方程式，後面有一頁專門講怎麼有系統地解。' },
    ],
    tryit: [
      { prompt: '$\\vec{a} = (1, 3)$、$\\vec{b} = (2, -1)$，$2\\vec{a} - \\vec{b}$ 是多少？',
        options: ['$(4, 5)$', '$(0, 7)$', '$(3, 2)$', '$(0, 5)$'], answer: 1,
        why: [
          '這是 $2\\vec{a} + \\vec{b}$：$(2, 6) + (2, -1)$。題目是減。',
          '$2\\vec{a} = (2, 6)$，減掉 $\\vec{b} = (2, -1)$：$(2 - 2,\\ 6 - (-1)) = (0, 7)$。',
          '這是 $\\vec{a} + \\vec{b}$，忘了先把 $\\vec{a}$ 乘 2。',
          '第二個分量算成 $6 - 1$ 了。減掉 $-1$ 是加 1，所以是 7。',
        ] },
      { prompt: '哪一組向量的生成是整個平面？',
        options: ['$(1, 2)$ 和 $(2, 4)$', '$(3, -3)$ 和 $(-1, 1)$', '$(1, 2)$ 和 $(2, 1)$', '$(0, 0)$ 和 $(1, 1)$'], answer: 2,
        why: [
          '$(2, 4) = 2 \\times (1, 2)$，兩枝在同一條線上，生成的只有那條線。',
          '$(3, -3) = -3 \\times (-1, 1)$，方向相反但還是在同一條線上。',
          '$(2, 1)$ 不是 $(1, 2)$ 的倍數，兩枝方向不同，生成整個平面。',
          '零向量乘上任何數字都還是 $(0, 0)$，沒有帶來方向，剩下 $(1, 1)$ 一枝只能生成一條線。',
        ] },
      { prompt: '$\\vec{a} = (1, 1)$、$\\vec{b} = (1, -1)$。$(7, 1)$ 等於幾倍的 $\\vec{a}$ 加幾倍的 $\\vec{b}$？',
        options: ['$7\\vec{a} + 1\\vec{b}$', '$3\\vec{a} + 4\\vec{b}$', '$4\\vec{a} + 3\\vec{b}$', '$8\\vec{a} + 6\\vec{b}$'], answer: 2,
        why: [
          '$7\\vec{a} + \\vec{b} = (7, 7) + (1, -1) = (8, 6)$。目標的分量不能直接拿來當係數。',
          '$3\\vec{a} + 4\\vec{b} = (3, 3) + (4, -4) = (7, -1)$，第二個分量的正負號反了。',
          '兩條式子是 $c_1 + c_2 = 7$、$c_1 - c_2 = 1$。相加得 $2c_1 = 8$，所以 $c_1 = 4$、$c_2 = 3$：$(4, 4) + (3, -3) = (7, 1)$。',
          '這是把 $c_1 + c_2$、$c_1 - c_2$ 算出來的 8 和 6 當成了係數，還要各除以 2。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 線性組合：每一枝乘上自己的係數，再把同一個位置的分量加起來 */
void combine(int count, int size, double vectors[][3], double coefficients[], double result[]) {
    for (int j = 0; j < size; j++) {
        result[j] = 0;
        for (int i = 0; i < count; i++) {
            result[j] += coefficients[i] * vectors[i][j];
        }
    }
}

int main(void) {
    double arrows[2][3] = {{2, 1}, {-1, 2}};
    double weights[2] = {3, -2};
    double point[2];
    combine(2, 2, arrows, weights, point);
    printf("3a - 2b = (%.0f, %.0f)\\n", point[0], point[1]);

    double lights[3][3] = {{255, 0, 0}, {0, 255, 0}, {0, 0, 255}};   /* 紅、綠、藍 */
    double brightness[3] = {1, 0.6, 0};
    double orange[3];
    combine(3, 3, lights, brightness, orange);
    printf("orange = (%.0f, %.0f, %.0f)\\n", orange[0], orange[1], orange[2]);
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <vector>

// 線性組合：每一枝乘上自己的係數，再把同一個位置的分量加起來
std::vector<double> combine(const std::vector<std::vector<double>>& vectors, const std::vector<double>& coefficients) {
    std::vector<double> result(vectors[0].size(), 0);
    for (size_t i = 0; i < vectors.size(); i++) {
        for (size_t j = 0; j < result.size(); j++) {
            result[j] += coefficients[i] * vectors[i][j];
        }
    }
    return result;
}

int main() {
    auto point = combine({{2, 1}, {-1, 2}}, {3, -2});
    std::printf("3a - 2b = (%.0f, %.0f)\\n", point[0], point[1]);

    // 紅、綠、藍三個光點，係數是各自的亮度
    auto orange = combine({{255, 0, 0}, {0, 255, 0}, {0, 0, 255}}, {1, 0.6, 0});
    std::printf("orange = (%.0f, %.0f, %.0f)\\n", orange[0], orange[1], orange[2]);
}
`,
      java: `public class Main {
    // 線性組合：每一枝乘上自己的係數，再把同一個位置的分量加起來
    static double[] combine(double[][] vectors, double[] coefficients) {
        double[] result = new double[vectors[0].length];
        for (int i = 0; i < vectors.length; i++) {
            for (int j = 0; j < result.length; j++) {
                result[j] += coefficients[i] * vectors[i][j];
            }
        }
        return result;
    }

    public static void main(String[] args) {
        double[] point = combine(new double[][] {{2, 1}, {-1, 2}}, new double[] {3, -2});
        System.out.printf("3a - 2b = (%.0f, %.0f)%n", point[0], point[1]);

        // 紅、綠、藍三個光點，係數是各自的亮度
        double[] orange = combine(new double[][] {{255, 0, 0}, {0, 255, 0}, {0, 0, 255}}, new double[] {1, 0.6, 0});
        System.out.printf("orange = (%.0f, %.0f, %.0f)%n", orange[0], orange[1], orange[2]);
    }
}
`,
      python: `def combine(vectors, coefficients):
    """線性組合：每一枝乘上自己的係數，再把同一個位置的分量加起來"""
    result = [0] * len(vectors[0])
    for vector, coefficient in zip(vectors, coefficients):
        for j, component in enumerate(vector):
            result[j] += coefficient * component
    return result


point = combine([[2, 1], [-1, 2]], [3, -2])
print(f"3a - 2b = ({point[0]}, {point[1]})")

# 紅、綠、藍三個光點，係數是各自的亮度
orange = combine([[255, 0, 0], [0, 255, 0], [0, 0, 255]], [1, 0.6, 0])
print(f"orange = ({orange[0]:.0f}, {orange[1]:.0f}, {orange[2]:.0f})")
`,
      output: '3a - 2b = (8, -1)\norange = (255, 153, 0)',
    },
    uses: [
      '螢幕和調色：每一種顏色都是紅、綠、藍三個光點的線性組合。修圖軟體的色彩滑桿調的就是三個係數。',
      '混音：錄音室裡每一軌的聲音是一個向量，推桿是係數，你聽到的成品是各軌的線性組合。',
      '動畫的補間：物體從位置 $P$ 移到 $Q$，中間每一格畫在 $(1 - t)P + tQ$，$t$ 從 0 慢慢變到 1。這也是兩個向量的線性組合。',
      '機器學習：神經網路裡的每個節點，都先算輸入的線性組合（每個輸入乘上自己的權重再相加），訓練就是在調這些係數。',
    ],
    sandbox,
  };

  // 座標圖：灰點是倍數取整數時到得了的位置；藍色是 s 倍的 a，橘色從它的箭頭端接上 t 倍的 b，綠點是走到的地方
  const COLOR = { a: '#2563eb', b: '#b45309', result: '#15803d', reach: '#a8a295' };
  page.draw = (kit, s) => kit.board({ range: 8 }, (board) => {
    const b = bOf(s);
    const dot = (xy, more) => board.create('point', xy, { name: '', fixed: true, highlight: false, showInfobox: false, ...more });
    const arrow = (from, to, color) => board.create('arrow', [from, to], { strokeColor: color, strokeWidth: 3, fixed: true, highlight: false });
    // 倍數標在箭頭中段的旁邊（往箭頭的垂直方向挪開一點），side 決定挪哪一邊
    const name = (from, to, text, color, side) => {
      const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.hypot(dx, dy);
      board.create('text', [(from[0] + to[0]) / 2 + side * 0.8 * dy / len, (from[1] + to[1]) / 2 - side * 0.8 * dx / len, text], { fontSize: 16, color, anchorX: 'middle', anchorY: 'middle', fixed: true, highlight: false });
    };
    for (let i = -LIMIT; i <= LIMIT; i += 1) for (let j = -LIMIT; j <= LIMIT; j += 1) dot(combine(i, A, j, b), { size: 2, color: COLOR.reach });
    const turn = combine(s.s, A, 0, b), end = at(s);
    if (s.s) { arrow([0, 0], turn, COLOR.a); name([0, 0], turn, `${num(s.s)}a`, COLOR.a, 1); }
    if (s.t) { arrow(turn, end, COLOR.b); name(turn, end, `${num(s.t)}b`, COLOR.b, -1); }
    dot(end, { size: 5, color: COLOR.result });
  });

  page.math = { A, B, LIMIT, combine, at };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'linear_combination', page);
})(typeof window !== 'undefined' ? window : globalThis);
