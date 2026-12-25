// classroom/data_mining/similarity.js — 資料探勘小教室「相似度與距離」這一頁：講義內容、用距離和用方向各量一次「誰的品味跟你比較像」的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的三個人（編出來的示意資料）：看過的動作片、愛情片各幾部。小華的口味跟你一樣（同樣的比例），只是看得多；k 是他看的量是你的幾倍
  const YOU = [2, 1]; const MEI = [1, 2]; const TIMES = [1, 2, 4];
  const hua = (k) => [YOU[0] * k, YOU[1] * k];
  const length = (v) => Math.hypot(v[0], v[1]);
  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);                 // 歐氏距離：兩個點隔多遠
  const cosine = (a, b) => (a[0] * b[0] + a[1] * b[1]) / (length(a) * length(b));   // 餘弦相似度：兩枝箭頭的方向差多少
  const num = (v) => String(Math.round(v * 100) / 100);
  const pair = (v) => `(${v[0]}, ${v[1]})`;

  const sandbox = {
    hint: '平台要找品味跟你相近的人。先用「量距離」看誰離你近，再換成「量方向」；然後讓小華多看一些，看哪一種量法的答案會跟著變。',
    ops: [{ op: 'distance', label: '量距離' }, { op: 'cosine', label: '量方向' }, { op: 'more', label: '小華多看一倍' }, { op: 'less', label: '小華少看一半' }],
    errors: { most: '圖上畫不下了：小華最多看到 (8, 4)。', least: '小華已經跟你看得一樣多了。' },
    init: () => ({ mode: 'distance', at: TIMES.length - 1 }),
    apply(s, op) {
      if (op === 'start') return sandbox.init();
      if (op === 'distance' || op === 'cosine') return { mode: op, at: s.at };
      const at = s.at + (op === 'more' ? 1 : -1);
      if (at >= TIMES.length) return { mode: s.mode, at: s.at, error: 'most' };
      if (at < 0) return { mode: s.mode, at: s.at, error: 'least' };
      return { mode: s.mode, at };
    },
    label(op, s) {
      const other = hua(TIMES[s.at]);
      if (s.mode === 'cosine') return `小華 ${pair(other)}：相似度 ${num(cosine(YOU, other))}\n小美 ${pair(MEI)}：相似度 ${num(cosine(YOU, MEI))}\n量方向：小華最像，看多看少都一樣`;
      const head = `小華 ${pair(other)}：離你 ${num(distance(YOU, other))}\n小美 ${pair(MEI)}：離你 ${num(distance(YOU, MEI))}`;
      return `${head}\n${distance(YOU, other) < distance(YOU, MEI) ? '量距離：這時候小華跟你一模一樣' : '量距離：小美比較近，小華看得多'}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '你在串流平台看了 2 部動作片、1 部愛情片。小華看了 8 部動作片、4 部愛情片；小美看了 1 部動作片、2 部愛情片。平台想找「品味跟你相近的人」，把他喜歡的片推薦給你。小華和小美，誰的品味跟你比較像？',
    summary: '看你怎麼量。量「數字差多少」，小美離你 1.41、小華離你 6.71，小美比較近；量「方向一不一樣」，小華的相似度是 1、小美是 0.8，小華比較像。小華動作片和愛情片的比例跟你一模一樣，只是看得多，說「品味」的時候我們在意的是比例，所以平台多半用量方向的那一種。電腦不知道什麼叫做像，是寫程式的人選了一種量法，替它決定的。下次看到「跟你相似的人也喜歡」，可以想一想：它是拿什麼來比、怎麼比的？',
    review: [
      '上一頁把「每一欄的差加起來」當成兩個人的差距。那只是其中一種量法，這一頁再看兩種最常用的。',
      '先想想看：把每個人看過的部數當成座標，你是 (2, 1)、小華是 (8, 4)、小美是 (1, 2)，前面是動作片、後面是愛情片。畫在方格紙上，誰的點離你比較近？誰的箭頭跟你指向同一個方向？這兩個問題的答案一樣嗎？',
      { quote: '這一頁要學會的事：「像不像」要先變成一個數才能比。量兩個點隔多遠的是距離，量兩枝箭頭方向差多少的是餘弦相似度。選哪一種，就是在決定什麼叫做像。' },
    ],
    frames: ['start', 'less', 'less', 'cosine', 'more', 'more'],
    concept: [
      { text: '每個人、每樣東西，都可以寫成一串數字：看過的動作片和愛情片各幾部、身高和體重、一篇文章裡每個詞出現幾次。一串數字就是一個向量，可以當成一個點，也可以當成從原點畫過去的一枝箭頭。', see: 'linear/vector' },
      '歐氏距離（Euclidean distance）：兩個點之間的直線距離。每一欄相減、平方、加起來，再開根號：$d = \\sqrt{(a_1 - b_1)^2 + (a_2 - b_2)^2}$。欄位再多也是同一個算法。距離越小越像，一模一樣的時候是 0。',
      { text: '餘弦相似度（cosine similarity）：兩枝箭頭夾角的餘弦，$\\cos\\theta = \\dfrac{\\vec{a} \\cdot \\vec{b}}{\\lVert \\vec{a} \\rVert\\, \\lVert \\vec{b} \\rVert}$。分子是內積，分母是兩個長度相乘。方向完全相同是 1，垂直是 0。它只看方向，把一枝箭頭拉長幾倍，相似度都不變。', see: 'linear/dot_product' },
      '兩種量法在回答不同的問題。數字本身的大小有意義的時候用距離：兩間房子的坪數和屋齡、兩個地點的位置。只在意比例的時候用餘弦相似度：一個人各類影片看的比例、一篇文章各個詞出現的比例。長文章和短文章談同一件事，用距離量會差很遠，用餘弦量會很像。',
      '兩個詞的方向相反：距離是越小越像，相似度是越大越像。讀別人的結果時要先看清楚是哪一種。',
      { text: '量之前，上一頁的調尺度還是要做。不然數字大的那一欄會決定距離，也會決定箭頭往哪邊偏。', see: 'preprocessing' },
      '還有其他量法。上一頁「每一欄的差加起來」叫曼哈頓距離（Manhattan distance），像在棋盤格的街道上走路。只有「有」和「沒有」的資料（買過哪些東西）常用雅卡德相似度（Jaccard similarity）：兩個人都有的數量，除以至少一個人有的數量。',
    ],
    traps: [
      { wrong: '距離最近的，就是最像的', right: '距離近只代表數字差得少。在意的如果是比例（口味、主題），看得多的人會被距離推得很遠，這時候要量方向。' },
      { wrong: '餘弦相似度是 1，表示兩個人看的東西一模一樣', right: '只表示比例一樣。(2, 1) 和 (8, 4) 的相似度是 1，但一個人看了 3 部，另一個人看了 12 部。' },
      { wrong: '相似度很高，就代表兩個人喜歡一樣的東西', right: '只比了有紀錄的那幾欄。沒看過不等於不喜歡，紀錄裡的 0 可能只是還沒遇到。資料少的時候，很高的相似度也可能是碰巧。' },
      { wrong: '餘弦相似度只看方向，所以不用先調尺度', right: '某一欄的數字特別大，箭頭就會被拉向那一欄，方向也跟著變。量方向之前一樣要調。' },
      { wrong: '歐氏距離才是真正的距離，其他都是近似', right: '距離有很多種定義，各自適合不同的資料。在只能沿著街道走的城市裡，曼哈頓距離比直線距離更接近真的要走多遠。' },
    ],
    examples: [
      { title: '例題 1：你 (2, 1)、小華 (8, 4)、小美 (1, 2)。用歐氏距離，誰離你比較近？',
        steps: [
          { line: '小華：$\\sqrt{(8 - 2)^2 + (4 - 1)^2} = \\sqrt{36 + 9} = \\sqrt{45} \\approx 6.71$', why: '動作片差 6 部，愛情片差 3 部。' },
          { line: '小美：$\\sqrt{(1 - 2)^2 + (2 - 1)^2} = \\sqrt{1 + 1} = \\sqrt{2} \\approx 1.41$', why: '兩種片各差 1 部。' },
        ],
        answer: '小美離你 1.41，小華離你 6.71，用距離量是小美比較近。' },
      { title: '例題 2：同樣三個人，用餘弦相似度，誰跟你比較像？',
        steps: [
          { line: '你的長度：$\\sqrt{2^2 + 1^2} = \\sqrt{5}$', why: '先算自己這枝箭頭有多長。' },
          { line: '小華：$\\dfrac{2 \\times 8 + 1 \\times 4}{\\sqrt{5} \\times \\sqrt{80}} = \\dfrac{20}{\\sqrt{400}} = 1$', why: '內積是 20；小華的長度是 $\\sqrt{8^2 + 4^2} = \\sqrt{80}$。' },
          { line: '小美：$\\dfrac{2 \\times 1 + 1 \\times 2}{\\sqrt{5} \\times \\sqrt{5}} = \\dfrac{4}{5} = 0.8$', why: '內積是 4；小美的長度也是 $\\sqrt{5}$。' },
        ],
        answer: '小華 1、小美 0.8，用方向量是小華比較像。小華的 (8, 4) 剛好是你的 4 倍，方向完全相同。' },
      { title: '例題 3：你買過牛奶、麵包、雞蛋；朋友買過麵包、雞蛋、啤酒、洋芋片。雅卡德相似度是多少？',
        steps: [
          { line: '兩個人都買過的：麵包、雞蛋，共 $2$ 樣', why: '這是交集。' },
          { line: '至少一個人買過的：牛奶、麵包、雞蛋、啤酒、洋芋片，共 $5$ 樣', why: '這是聯集，重複的只算一次。' },
          { line: '$2 \\div 5 = 0.4$', why: '交集的數量除以聯集的數量。' },
        ],
        answer: '0.4。兩個人買的東西完全一樣是 1，完全沒有重疊是 0。' },
    ],
    tryit: [
      { extends: 'review', prompt: '小華又多看了一倍，變成 (16, 8)。他跟你 (2, 1) 的歐氏距離和餘弦相似度會怎麼變？',
        options: ['距離變大，相似度不變', '距離和相似度都變大', '兩個都不變', '距離不變，相似度變小'], answer: 0,
        why: [
          '距離從 6.71 變成大約 15.65；方向沒有變，相似度還是 1。',
          '相似度最大就是 1，而且只看方向，多看幾倍都不會動。',
          '點走遠了，距離一定會變。',
          '距離會變大；相似度不受長度影響。',
        ] },
      { prompt: '(3, 0) 和 (0, 4) 的餘弦相似度是多少？',
        options: ['0', '0.5', '1', '5'], answer: 0,
        why: [
          '內積是 3 × 0 + 0 × 4 = 0，兩枝箭頭垂直：一個只看動作片，一個只看愛情片。',
          '兩枝箭頭夾 60 度的時候才是 0.5。',
          '1 是方向完全相同。',
          '5 是這兩個點的歐氏距離，不是相似度。',
        ] },
      { prompt: '下面哪一件事比較適合用餘弦相似度，而不是距離？',
        options: ['比較一篇長文和一篇短文是不是在談同一個主題', '比較兩間房子的坪數和屋齡', '找離你最近的便利商店', '比較兩個人的身高和體重'], answer: 0,
        why: [
          '長文每個詞出現的次數都比較多，用距離量會差很遠；在意的是各個詞的比例，所以量方向。',
          '坪數和屋齡的大小本身有意義，調尺度之後用距離。',
          '這是真的在量位置隔多遠。',
          '身高體重的數字大小本身就是要比的東西。',
        ] },
    ],
    code: {
      c: `#include <math.h>
#include <stdio.h>

/* 歐氏距離：兩個點隔多遠 */
double distance(double a[], double b[]) {
    return sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

/* 餘弦相似度：內積除以兩個長度相乘 */
double cosine(double a[], double b[]) {
    double dot = a[0] * b[0] + a[1] * b[1];
    double length_a = sqrt(a[0] * a[0] + a[1] * a[1]);
    double length_b = sqrt(b[0] * b[0] + b[1] * b[1]);
    return dot / (length_a * length_b);
}

int main(void) {
    double you[2] = {2, 1}, hua[2] = {8, 4}, mei[2] = {1, 2};
    printf("hua: distance %.2f, cosine %.2f\\n", distance(you, hua), cosine(you, hua));
    printf("mei: distance %.2f, cosine %.2f\\n", distance(you, mei), cosine(you, mei));
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <vector>

// 歐氏距離：兩個點隔多遠
double distance(const std::vector<double>& a, const std::vector<double>& b) {
    return std::sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

// 餘弦相似度：內積除以兩個長度相乘
double cosine(const std::vector<double>& a, const std::vector<double>& b) {
    double dot = a[0] * b[0] + a[1] * b[1];
    double lengthA = std::sqrt(a[0] * a[0] + a[1] * a[1]);
    double lengthB = std::sqrt(b[0] * b[0] + b[1] * b[1]);
    return dot / (lengthA * lengthB);
}

int main() {
    std::vector<double> you = {2, 1}, hua = {8, 4}, mei = {1, 2};
    std::printf("hua: distance %.2f, cosine %.2f\\n", distance(you, hua), cosine(you, hua));
    std::printf("mei: distance %.2f, cosine %.2f\\n", distance(you, mei), cosine(you, mei));
}
`,
      java: `public class Main {
    // 歐氏距離：兩個點隔多遠
    static double distance(double[] a, double[] b) {
        return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
    }

    // 餘弦相似度：內積除以兩個長度相乘
    static double cosine(double[] a, double[] b) {
        double dot = a[0] * b[0] + a[1] * b[1];
        double lengthA = Math.sqrt(a[0] * a[0] + a[1] * a[1]);
        double lengthB = Math.sqrt(b[0] * b[0] + b[1] * b[1]);
        return dot / (lengthA * lengthB);
    }

    public static void main(String[] args) {
        double[] you = {2, 1}, hua = {8, 4}, mei = {1, 2};
        System.out.printf("hua: distance %.2f, cosine %.2f%n", distance(you, hua), cosine(you, hua));
        System.out.printf("mei: distance %.2f, cosine %.2f%n", distance(you, mei), cosine(you, mei));
    }
}
`,
      python: `import math


def distance(a, b):
    """歐氏距離：兩個點隔多遠"""
    return math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)


def cosine(a, b):
    """餘弦相似度：內積除以兩個長度相乘"""
    dot = a[0] * b[0] + a[1] * b[1]
    length_a = math.sqrt(a[0] ** 2 + a[1] ** 2)
    length_b = math.sqrt(b[0] ** 2 + b[1] ** 2)
    return dot / (length_a * length_b)


you, hua, mei = [2, 1], [8, 4], [1, 2]
print(f"hua: distance {distance(you, hua):.2f}, cosine {cosine(you, hua):.2f}")
print(f"mei: distance {distance(you, mei):.2f}, cosine {cosine(you, mei):.2f}")
`,
      output: 'hua: distance 6.71, cosine 1.00\nmei: distance 1.41, cosine 0.80',
    },
    uses: [
      '地圖找最近的店、叫車找最近的司機：這是真的在量位置隔多遠，用距離。',
      '影音和購物平台的「跟你相似的人也喜歡」：每個人看過、買過的紀錄是一個向量，找方向最接近的幾個人。',
      '搜尋引擎：把你打的字和每一篇文件都變成向量，方向最接近的排在前面。',
      '人臉辨識、以圖找圖，還有 AI 聊天機器人查資料：先把照片或文字變成幾百個數字的向量，再找相似度最高的。',
    ],
    sandbox,
  };

  const HUA_INK = '#15803d'; const MEI_INK = '#b45309'; const YOU_INK = '#2563eb';   // 你藍色、小華綠色、小美橘色
  // 圖：橫軸是動作片、縱軸是愛情片（兩軸一格一樣長，角度才不會變形），三個人各一枝箭頭。
  // 量距離的時候，從你的點到另外兩個點各畫一條虛線；量方向的時候，把你的箭頭延長成一條淡淡的線，看誰在這條線上
  page.draw = (kit, s) => {
    const W = 320; const H = 204; const UNIT = 30; const OX = 34; const OY = H - 30; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    const write = (x, y, words, size, color, anchor) => { const t = kit.svgText(svg, x, y, words, size); if (color) t.style.fill = color; if (anchor) t.setAttribute('text-anchor', anchor); return t; };
    const at = ([x, y]) => [OX + x * UNIT, OY - y * UNIT];
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    for (let x = 0; x <= 9; x += 1) add('line', { x1: OX + x * UNIT, y1: OY, x2: OX + x * UNIT, y2: OY - 5 * UNIT, stroke: '#e6e1d6', 'stroke-width': 1 });
    for (let y = 0; y <= 5; y += 1) add('line', { x1: OX, y1: OY - y * UNIT, x2: OX + 9 * UNIT, y2: OY - y * UNIT, stroke: '#e6e1d6', 'stroke-width': 1 });
    add('line', { x1: OX, y1: OY, x2: OX + 9 * UNIT, y2: OY, stroke: kit.INK, 'stroke-width': 1.4 }); add('line', { x1: OX, y1: OY, x2: OX, y2: OY - 5 * UNIT, stroke: kit.INK, 'stroke-width': 1.4 });
    for (const x of [2, 4, 6, 8]) write(OX + x * UNIT, OY + 12, String(x), 11);
    for (const y of [2, 4]) write(OX - 10, OY - y * UNIT, String(y), 11);
    write(OX + 9 * UNIT, OY + 24, '動作片（部）', 11, null, 'end'); write(OX - 26, 12, '愛情片（部）', 11, null, 'start');
    const other = hua(TIMES[s.at]); const [yx, yy] = at(YOU);
    if (s.mode === 'cosine') { const [ex, ey] = at([9, 4.5]); add('line', { x1: OX, y1: OY, x2: ex, y2: ey, stroke: '#b7cdf5', 'stroke-width': 7, 'stroke-linecap': 'round' }); }
    const arrow = (v, color, width) => { const [x, y] = at(v); add('line', { x1: OX, y1: OY, x2: x, y2: y, stroke: color, 'stroke-width': width }); add('circle', { cx: x, cy: y, r: 4.5, fill: color }); };
    arrow(other, HUA_INK, 4); arrow(MEI, MEI_INK, 2.5); arrow(YOU, YOU_INK, 2.5);
    // 量距離：從你的點到另外兩個點的虛線（畫在箭頭上面，跟小華的箭頭疊在一起也看得到），旁邊寫隔多遠
    if (s.mode === 'distance') for (const [v, dx, dy] of [[other, 0, 16], [MEI, 16, -4]]) {
      if (distance(YOU, v) === 0) continue;
      const [x, y] = at(v); add('line', { x1: yx, y1: yy, x2: x, y2: y, stroke: kit.INK, 'stroke-width': 2, 'stroke-dasharray': '4 4' });
      write((yx + x) / 2 + dx, (yy + y) / 2 + dy, num(distance(YOU, v)), 12);
    }
    const [hx, hy] = at(other); const [mx, my] = at(MEI);
    write(yx, yy + 16, '你', 12, YOU_INK); write(mx, my - 12, '小美', 12, MEI_INK);
    if (TIMES[s.at] > 1) write(hx + 8, hy - 8, '小華', 12, HUA_INK, 'start'); else write(yx + 30, yy + 13, '小華', 12, HUA_INK, 'start');
    return svg;
  };

  page.math = { YOU, MEI, TIMES, hua, distance, cosine };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'similarity', page);
})(typeof window !== 'undefined' ? window : globalThis);
