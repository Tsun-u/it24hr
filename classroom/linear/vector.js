// classroom/linear/vector.js — 線性代數小教室「向量」這一頁：講義內容、兩枝可以拖的箭頭（相加、伸縮）的沙盒、座標圖（寫法見 classroom-handout skill）
(function (root) {
  const LIMIT = 3;   // 箭頭端可以拖到的範圍：分量 −3～3，兩枝相加、乘 2 都還在圖裡
  const clamp = (n) => Math.max(-LIMIT, Math.min(LIMIT, Math.round(n)));
  const num = (n) => (n < 0 ? `−${-n}` : String(n));   // 負號用數學的減號，跟內文一致
  const pair = ([x, y]) => `(${num(x)}, ${num(y)})`;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const times = (k, a) => [k * a[0], k * a[1]];
  const length = (a) => Math.hypot(a[0], a[1]);
  const TIMES_NAME = { 2: '2a', '-1': '−a', 0.5: '½a' };
  const TIMES_BY = { 2: '2', '-1': '−1', 0.5: '½' };
  // 一枝箭頭用走路的說法：往右幾格、往上幾格（0 的那個方向不寫）
  function walk([x, y]) {
    const parts = [x && `往${x > 0 ? '右' : '左'} ${Math.abs(x)} 格`, y && `往${y > 0 ? '上' : '下'} ${Math.abs(y)} 格`].filter(Boolean);
    return parts.length ? parts.join('、') : '留在原地';
  }
  const SAY = {
    one: (s) => `a = ${pair(s.a)}：${walk(s.a)}`,
    two: (s) => `a = ${pair(s.a)}、b = ${pair(s.b)}`,
    sum: (s) => `a + b = ${pair(s.a)} + ${pair(s.b)} = ${pair(add(s.a, s.b))}\n相加：先走 a，再接著走 b，各格的數字分開加`,
    scale: (s) => `${TIMES_NAME[s.k]} = ${TIMES_BY[s.k]} × ${pair(s.a)} = ${pair(times(s.k, s.a))}\n伸縮：${s.k < 0 ? '乘負數，方向反過來' : s.k > 1 ? `方向不變，長度變 ${s.k} 倍` : '方向不變，長度剩一半'}`,
  };

  const sandbox = {
    hint: '向量只有兩個動作：相加和伸縮。各按一次，看箭頭怎麼接起來、怎麼變長變短，下面的數字怎麼跟著算。',
    drag: '這張也可以按住箭頭端的圓點拖動',
    ops: [
      { op: ['show', 'sum'], label: 'a + b' },
      { op: ['scale', 2], label: 'a 乘 2' },
      { op: ['scale', -1], label: 'a 乘 −1' },
      { op: ['scale', 0.5], label: 'a 乘 ½' },
    ],
    init: () => ({ a: [3, 1], b: [1, 2], view: 'sum', k: 1 }),
    apply(s, [kind, ...rest]) {
      if (kind === 'show') return { ...s, view: rest[0] };
      if (kind === 'scale') return { ...s, view: 'scale', k: rest[0] };
      const [which, x, y] = rest;   // drag：拖 a 或 b 的箭頭端
      return { ...s, [which]: [clamp(x), clamp(y)] };
    },
    label: (op, s) => SAY[s.view](s),
  };

  const page = {
    layout: 'math',
    analogy: '颱風警報說中心每小時 20 公里前進。只知道這個數字，你能判斷它會不會到你家嗎？',
    summary: '「每小時 20 公里」只說了多快，要再加上「向西北」，才知道颱風往哪裡去：有大小也有方向，這就是一個向量。下次看到只用一個數字描述的事，風有多強、出了多少力、走了多遠，你可以多問一句：往哪個方向？',
    review: [
      '國中算過直角三角形的斜邊，高中的數學課或物理課可能也畫過箭頭、算過位移和力。這一頁把那枝箭頭重新認識一次，因為線性代數整門課用來用去的動作只有兩個：把箭頭相加，和把箭頭伸縮。',
      { quote: '後面每一頁的矩陣、方程組、特徵值，都是從相加和伸縮這兩個動作長出來的。' },
    ],
    frames: [['show', 'one'], ['show', 'two'], ['show', 'sum'], ['scale', 2], ['scale', -1]],
    concept: [
      '向量（vector）是同時有大小和方向的量。颱風的移動、你推門的力、從家裡走到捷運站的那一段路，都要兩件事一起講才講得清楚。只有大小、沒有方向的量叫純量（scalar），像溫度、價錢、體重。',
      '向量畫出來是一枝箭頭：箭頭有多長是大小，指向哪裡是方向。放到座標平面上，一枝「往右 3 格、往上 1 格」的箭頭寫成 $\\vec{a} = (3, 1)$，這兩個數字叫分量（component）。大學的線性代數習慣把分量直的寫：$\\vec{a} = \\begin{bmatrix} 3 \\\\ 1 \\end{bmatrix}$，兩種寫法是同一個向量。',
      '向量只記「怎麼走」，不記「從哪裡出發」。把箭頭平移到圖上任何地方，往右 3 格、往上 1 格都沒有變，所以還是同一個向量。圖上常常從原點畫起，只是因為這樣箭頭端的座標剛好就是分量。',
      '兩個向量相加，是先照第一枝走、再照第二枝走：把 $\\vec{b}$ 的尾巴接到 $\\vec{a}$ 的箭頭端，從起點到終點的那一枝就是 $\\vec{a} + \\vec{b}$。算的時候同一個位置的分量各自相加：$(3, 1) + (1, 2) = (4, 3)$。先走哪一枝，終點都一樣。',
      '向量乘上一個數字叫純量乘法（scalar multiplication，高中課本叫係數積）：每個分量都乘上那個數字。乘 2 是同方向拉長成兩倍，$2\\vec{a} = (6, 2)$；乘 ½ 是縮成一半；乘 −1 是長度不變、方向反過來，$-\\vec{a} = (-3, -1)$；乘 0 會得到零向量 $(0, 0)$，哪裡都沒去。',
      '向量的長度用畢氏定理算：$\\vec{a} = (3, 1)$ 的長度是 $\\lVert \\vec{a} \\rVert = \\sqrt{3^2 + 1^2} = \\sqrt{10}$，大約 3.16。',
      '分量不一定只有兩個。三個數字的向量是空間裡的箭頭；四個、一百個數字的向量畫不出來，但加法和純量乘法的算法完全一樣：同一個位置相加、每個位置都乘。在電腦裡，向量就是一串排好順序的數字。',
    ],
    uses: [
      '氣象報告的風：「東北風 5 級」同時講了方向和強度。地圖導航的「往東 300 公尺、再往北 400 公尺」是兩個向量相加。',
      '遊戲裡角色的移動：角色的位置是一個向量，速度是另一個向量，每一個畫面把速度加到位置上，角色就動了。',
      '螢幕上的顏色：一個像素的顏色是三個數字（紅、綠、藍各多亮），例如 (255, 200, 0)。調亮、混色都是對這三個數字做向量的運算。',
      '搜尋和推薦：把一首歌、一段文字變成幾百個數字的向量，兩個向量指的方向越接近，就代表這兩樣東西越像。AI 模型讀文字的第一步也是把每個詞變成向量。',
    ],
    examples: [
      { title: '例題 1：颱風每小時 20 公里向西北方前進，換成每小時往西 16 公里、往北 12 公里。3 小時後它離現在的位置多遠？',
        steps: [
          { line: '$\\vec{v} = (-16, 12)$', why: '往東、往北當正的方向，所以往西 16 公里寫成 −16。' },
          { line: '$\\lVert \\vec{v} \\rVert = \\sqrt{(-16)^2 + 12^2} = \\sqrt{256 + 144} = \\sqrt{400} = 20$', why: '先檢查：這個向量的長度就是警報說的每小時 20 公里。' },
          { line: '$3\\vec{v} = (3 \\times (-16),\\ 3 \\times 12) = (-48, 36)$', why: '同樣的速度走 3 小時，是把向量乘 3：每個分量都乘 3。' },
          { line: '$\\lVert 3\\vec{v} \\rVert = \\sqrt{(-48)^2 + 36^2} = \\sqrt{3600} = 60$', why: '長度也剛好是 3 倍。' },
        ],
        answer: '3 小時後颱風中心在現在位置的西邊 48 公里、北邊 36 公里，直線距離 60 公里。' },
      { title: '例題 2：導航要你先照 $\\vec{a} = (3, 1)$ 走，再照 $\\vec{b} = (1, 2)$ 走（單位：百公尺）。終點離起點的直線距離是多少？',
        steps: [
          { line: '$\\vec{a} + \\vec{b} = (3 + 1,\\ 1 + 2) = (4, 3)$', why: '一段接一段走，是向量相加：同一個位置的分量相加。' },
          { line: '$\\lVert \\vec{a} + \\vec{b} \\rVert = \\sqrt{4^2 + 3^2} = \\sqrt{25} = 5$', why: '直線距離是相加之後那一枝箭頭的長度。' },
        ],
        answer: '終點在起點的東邊 400 公尺、北邊 300 公尺，直線距離 500 公尺。' },
      { title: '例題 3：反過來問。你要去的地方在起點的 $(4, 3)$，目前已經照 $\\vec{a} = (3, 1)$ 走完第一段。接下來要怎麼走？',
        steps: [
          { line: '$\\vec{a} + \\vec{b} = (4, 3)$', why: '還沒走的那一段叫 $\\vec{b}$：走完 $\\vec{a}$ 再走 $\\vec{b}$ 要剛好到 $(4, 3)$。' },
          { line: '$\\vec{b} = (4, 3) - (3, 1) = (4 - 3,\\ 3 - 1) = (1, 2)$', why: '把已經走的扣掉。向量相減跟相加一樣，同一個位置的分量各自相減。' },
        ],
        answer: '再往東 100 公尺、往北 200 公尺。向量相減回答的是「從這裡到那裡還差多少」。' },
    ],
    traps: [
      { wrong: '向量一定要從原點畫起', right: '向量只記往哪個方向走多遠，平移到哪裡都是同一個向量。從原點畫只是方便讀出分量。' },
      { wrong: '兩個向量相加，長度也是兩個長度相加', right: '只有兩枝同方向的時候才是。$(3, 1)$ 的長度大約 3.16，$(1, 2)$ 大約 2.24，加起來是 5.40；但 $(3, 1) + (1, 2) = (4, 3)$ 的長度是 5。走兩段路的直線距離，不會比兩段路加起來還長。' },
      { wrong: '乘上負數，向量的長度會變成負的', right: '長度不會是負的。乘上 −2 是長度變成 2 倍、方向反過來。' },
      { wrong: '(3, 1) 是一個點，不是向量', right: '同一組數字有兩種讀法：當成點，是「在往右 3、往上 1 的那個位置」；當成向量，是「往右 3 格、往上 1 格」這個移動。從原點畫起的時候兩種讀法剛好疊在一起。' },
      { wrong: '向量就是平面上的箭頭，只有兩個分量', right: '箭頭是兩個、三個分量時畫得出來的樣子。分量可以有任意多個，加法和純量乘法的算法都一樣。' },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

int main(void) {
    double a[2] = {3, 1}, b[2] = {1, 2};
    double sum[2], twice[2];

    /* 同一個位置的分量相加；純量乘法是每個分量都乘 */
    for (int i = 0; i < 2; i++) {
        sum[i] = a[i] + b[i];
        twice[i] = 2 * a[i];
    }
    double length = sqrt(sum[0] * sum[0] + sum[1] * sum[1]);   /* 畢氏定理 */

    printf("a + b = (%.0f, %.0f)\\n", sum[0], sum[1]);
    printf("2a = (%.0f, %.0f)\\n", twice[0], twice[1]);
    printf("|a + b| = %.2f\\n", length);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <vector>

int main() {
    std::vector<double> a = {3, 1}, b = {1, 2};
    std::vector<double> sum(2), twice(2);

    // 同一個位置的分量相加；純量乘法是每個分量都乘
    for (int i = 0; i < 2; i++) {
        sum[i] = a[i] + b[i];
        twice[i] = 2 * a[i];
    }
    double length = std::sqrt(sum[0] * sum[0] + sum[1] * sum[1]);   // 畢氏定理

    std::printf("a + b = (%.0f, %.0f)\\n", sum[0], sum[1]);
    std::printf("2a = (%.0f, %.0f)\\n", twice[0], twice[1]);
    std::printf("|a + b| = %.2f\\n", length);
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        double[] a = {3, 1}, b = {1, 2};
        double[] sum = new double[2], twice = new double[2];

        // 同一個位置的分量相加；純量乘法是每個分量都乘
        for (int i = 0; i < 2; i++) {
            sum[i] = a[i] + b[i];
            twice[i] = 2 * a[i];
        }
        double length = Math.sqrt(sum[0] * sum[0] + sum[1] * sum[1]);   // 畢氏定理

        System.out.printf("a + b = (%.0f, %.0f)%n", sum[0], sum[1]);
        System.out.printf("2a = (%.0f, %.0f)%n", twice[0], twice[1]);
        System.out.printf("|a + b| = %.2f%n", length);
    }
}
`,
      python: `import math

a = [3, 1]
b = [1, 2]

# 同一個位置的分量相加；純量乘法是每個分量都乘
total = [x + y for x, y in zip(a, b)]
twice = [2 * x for x in a]
length = math.sqrt(total[0] ** 2 + total[1] ** 2)   # 畢氏定理

print(f"a + b = ({total[0]}, {total[1]})")
print(f"2a = ({twice[0]}, {twice[1]})")
print(f"|a + b| = {length:.2f}")
`,
      output: 'a + b = (4, 3)\n2a = (6, 2)\n|a + b| = 5.00',
    },
    tryit: [
      { prompt: '$\\vec{a} = (2, -1)$、$\\vec{b} = (-3, 4)$，$\\vec{a} + \\vec{b}$ 是多少？',
        options: ['$(-1, 3)$', '$(5, -5)$', '$(-6, -4)$', '$2$'], answer: 0,
        why: [
          '同一個位置相加：2 + (−3) = −1，−1 + 4 = 3。',
          '這是相減 $\\vec{a} - \\vec{b}$：2 − (−3) = 5，−1 − 4 = −5。',
          '這是同一個位置相乘。向量相加是分量各自相加。',
          '把四個數字全部加在一起了。兩個向量相加的結果還是一個向量，要有兩個分量。',
        ] },
      { prompt: '$\\vec{v} = (6, 8)$ 的長度是多少？',
        options: ['$14$', '$10$', '$100$', '$48$'], answer: 1,
        why: [
          '這是兩個分量直接相加。往右 6、往上 8 的直線距離比 14 短，要用畢氏定理。',
          '$\\sqrt{6^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$。',
          '這是 $6^2 + 8^2$，還要開根號才是長度。',
          '這是兩個分量相乘，跟長度沒有關係。',
        ] },
      { prompt: '$\\vec{a} = (2, 1)$。哪一個向量跟 $\\vec{a}$ 方向相反，長度是 $\\vec{a}$ 的 3 倍？',
        options: ['$(6, 3)$', '$(-2, -1)$', '$(-6, -3)$', '$(-1, -2)$'], answer: 2,
        why: [
          '這是 $3\\vec{a}$：長度是 3 倍，但方向跟 $\\vec{a}$ 相同。',
          '這是 $-\\vec{a}$：方向相反，但長度沒有變。',
          '$-3\\vec{a} = (-3 \\times 2,\\ -3 \\times 1) = (-6, -3)$：負號把方向反過來，3 把長度變成 3 倍。',
          '這是把兩個分量對調再變號，方向跟 $\\vec{a}$ 不在同一條線上。',
        ] },
    ],
    sandbox,
  };

  // 座標圖：a 藍色、b 橘色、算出來的那一枝綠色；互動圖的箭頭端可以拖（吸附整數格、夾在範圍裡），放開時回報給沙盒
  const COLOR = { a: '#2563eb', b: '#b45309', result: '#15803d' };
  page.draw = (kit, s, { sandbox: live = false, act } = {}) => kit.board({ range: 8, live }, (board) => {
    const origin = [0, 0];
    const arrow = (from, to, color, more = {}) => board.create('arrow', [from, to], { strokeColor: color, strokeWidth: 3, fixed: true, highlight: false, ...more });
    // 名字置中寫在箭頭端的外側：箭頭往上的寫在上面，往下的寫在下面
    const name = (point, text, color) => board.create('text', [() => point.X(), () => point.Y() + (point.Y() >= 0 ? 0.7 : -0.7), text], { fontSize: 16, color, anchorX: 'middle', anchorY: 'middle', fixed: true, highlight: false });
    const hidden = (x, y) => board.create('point', [x, y], { visible: false });
    const tip = (which) => {
      const point = board.create('point', s[which], { name: '', size: live ? 5 : 0, color: COLOR[which], fixed: !live, snapToGrid: true, showInfobox: false });
      if (!live) return point;
      point.on('drag', () => { if (clamp(point.X()) !== point.X() || clamp(point.Y()) !== point.Y()) point.moveTo([clamp(point.X()), clamp(point.Y())]); });
      point.on('up', () => act(['drag', which, point.X(), point.Y()]));
      return point;
    };
    const a = tip('a');
    const drawA = () => { arrow(origin, a, COLOR.a); name(a, 'a', COLOR.a); };
    if (s.view === 'scale') {
      const scaled = hidden(() => s.k * a.X(), () => s.k * a.Y());
      const drawScaled = () => { arrow(origin, scaled, COLOR.result); name(scaled, TIMES_NAME[s.k], COLOR.result); };
      // 兩枝疊在同一條線上：長的先畫，短的才不會被蓋住
      if (Math.abs(s.k) > 1) { drawScaled(); drawA(); } else { drawA(); drawScaled(); }
      return;
    }
    drawA();
    if (s.view === 'one') return;
    const b = tip('b');
    arrow(origin, b, COLOR.b); name(b, 'b', COLOR.b);
    if (s.view === 'two') return;
    const sum = hidden(() => a.X() + b.X(), () => a.Y() + b.Y());
    arrow(a, sum, COLOR.b, { dash: 2, strokeWidth: 2 });   // 把 b 的尾巴接到 a 的箭頭端
    arrow(b, sum, COLOR.a, { dash: 2, strokeWidth: 2 });   // 先走 b 再走 a，終點一樣
    arrow(origin, sum, COLOR.result); name(sum, 'a + b', COLOR.result);
  });

  page.math = { LIMIT, add, times, length };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('linear', 'vector', page);
})(typeof window !== 'undefined' ? window : globalThis);
