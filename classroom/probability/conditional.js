// classroom/probability/conditional.js — 機率統計小教室「條件機率與獨立」這一頁：講義內容、兩個小孩的四種可能被條件劃掉的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 兩個小孩的四種可能，每一種一樣可能：[老大, 老二]，'G' 是女生、'B' 是男生
  const FAMILIES = [['B', 'B'], ['B', 'G'], ['G', 'B'], ['G', 'G']];
  const bothGirls = ([first, second]) => first === 'G' && second === 'G';
  // 可以多知道的事：name 是按鈕和圖說的說法，keep 判斷一種可能還算不算數
  const KNOW = {
    none: { name: '什麼都不知道', keep: () => true },
    atleast: { name: '至少一個是女生', keep: f => f.includes('G') },
    first: { name: '老大是女生', keep: f => f[0] === 'G' },
    same: { name: '兩個性別一樣', keep: f => f[0] === f[1] },
    boy: { name: '老大是男生', keep: f => f[0] === 'B' },
  };
  // 在這個條件下：還剩幾種、其中兩個都是女生的有幾種
  const count = (know) => { const left = FAMILIES.filter(KNOW[know].keep); return { left: left.length, hit: left.filter(bothGirls).length }; };
  const num = (n) => String(Number(n.toFixed(3)) + 0);

  const sandbox = {
    hint: '按一個條件，看哪幾格被劃掉，「兩個都是女生」在剩下的裡面佔多少。',
    ops: Object.entries(KNOW).map(([op, { name }]) => ({ op, label: name })),
    init: () => ({ know: 'none' }),
    apply(state, op) { return { know: op === 'start' ? 'none' : op }; },
    label(op, s) {
      const { left, hit } = count(s.know);
      const head = s.know === 'none' ? '什麼都不知道：4 種都有可能' : `知道「${KNOW[s.know].name}」：剩下 ${left} 種`;
      const exact = Number((hit / left).toFixed(3)) === hit / left;   // 除得盡（到小數第三位）寫等號，除不盡寫約等於
      return `${head}\n其中兩個都是女生的有 ${hit} 種\n機率是 ${hit} ÷ ${left}${exact ? ' = ' : ' ≈ '}${num(hit / left)}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '朋友說他有兩個小孩，而且至少有一個是女生。兩個都是女生的機率是二分之一嗎？',
    summary: '不是二分之一，是三分之一。兩個小孩本來有四種一樣可能的組合：男男、男女、女男、女女。「至少一個是女生」只劃掉了男男，剩下三種，兩個都是女生的佔其中一種。如果朋友說的是「老大是女生」，劃掉的就是兩種，答案才是二分之一。多知道一件事，就是把不可能的結果劃掉，在剩下的裡面重新算比例。下次聽到一個比例或機率，先問一句：這是在哪一群裡面算的？',
    review: [
      { text: '上一頁的做法是把所有一樣可能的結果列出來，再數我們要的佔幾個。兩個小孩（生男生女當成一樣可能、互不影響）有四種：男男、男女、女男、女女，所以兩個都是女生的機率是 $\\dfrac{1}{4}$。', see: 'probability' },
      '先想想看：現在多知道一件事，「至少有一個是女生」。這四種還都算數嗎？哪一種可以劃掉？劃掉之後，剩下的幾種還是一樣可能嗎？',
      { quote: '這一頁要學會的事：多知道一件事，就把不可能的結果劃掉，在剩下的裡面重新算比例，這叫條件機率。知道了也不改變機率的兩件事，叫獨立。' },
    ],
    frames: ['none', 'atleast', 'first', 'same', 'boy'],
    concept: [
      '已經知道事件 $B$ 發生了，在這個前提下 $A$ 發生的機率，叫條件機率（conditional probability），寫成 $P(A \\mid B)$，唸作「在 $B$ 之下 $A$ 的機率」。做法是把樣本空間縮小到 $B$：不屬於 $B$ 的結果都劃掉，再看 $A$ 在剩下的裡面佔多少。',
      '寫成式子：$P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}$。分母是 $B$ 的機率（剩下的那一塊有多大），分子是 $A$ 和 $B$ 同時發生的機率。開頭的問題裡，$B$ 是「至少一個女生」，機率 $\\dfrac{3}{4}$；$A \\cap B$ 是「兩個都是女生」，機率 $\\dfrac{1}{4}$；相除得 $\\dfrac{1}{3}$。',
      '把式子搬一下就是乘法公式：$P(A \\cap B) = P(B) \\times P(A \\mid B)$。兩件事都發生的機率，是「第一件發生」乘上「第一件發生之後，第二件發生」。一步接一步的事（先抽一張牌、再抽一張）用它來算。',
      '如果知道 $B$ 發生了，$A$ 的機率完全沒變，也就是 $P(A \\mid B) = P(A)$，就說 $A$ 和 $B$ 獨立（independent）。這時候乘法公式變成 $P(A \\cap B) = P(A) \\times P(B)$。老大的性別和老二的性別、硬幣的這一次和下一次，都是獨立的。',
      '不獨立的例子：從一副牌抽一張不放回去，再抽第二張。第一張抽走了什麼，會改變第二張的機率，所以兩次抽牌不獨立。抽完放回去重洗，兩次才獨立。',
      { text: '條件寫在哪一邊差很多：$P(A \\mid B)$ 和 $P(B \\mid A)$ 通常不一樣。「兩個都是女生的家庭裡，至少有一個女生」的機率是 1；反過來「至少有一個女生的家庭裡，兩個都是女生」只有 $\\dfrac{1}{3}$。怎麼從一個算出另一個，是下一頁的事。', see: 'bayes' },
    ],
    traps: [
      { wrong: '已經有一個是女生了，另一個不是男就是女，所以是二分之一', right: '「至少一個是女生」沒有說是哪一個。它只劃掉了男男，剩下男女、女男、女女三種一樣可能的組合，兩個都是女生的佔 $\\dfrac{1}{3}$。' },
      { wrong: '$P(A \\mid B)$ 和 $P(B \\mid A)$ 是同一個數', right: '條件不同，算的是不同的一群。下雨的日子裡地是濕的，機率幾乎是 1；地是濕的日子裡有下雨，機率就小得多，因為也可能是灑水車經過。' },
      { wrong: '獨立就是兩件事不會同時發生', right: '不會同時發生叫互斥。互斥的兩件事反而不獨立：知道其中一件發生了，另一件的機率就變成 0。' },
      { wrong: '多知道一件事，機率一定會變大', right: '可能變大、變小或不變。知道「老大是男生」，兩個都是女生的機率就從 $\\dfrac{1}{4}$ 變成 0。' },
      { wrong: '抽了不放回去，每次抽到的機率還是一樣', right: '抽走的牌不會再出現，剩下的牌變了，機率也跟著變。一樣的只有「抽完放回去」的情況。' },
    ],
    examples: [
      { title: '例題 1：開頭的兩個小孩。已經知道至少有一個是女生，兩個都是女生的機率是多少？',
        steps: [
          { line: '全部：男男、男女、女男、女女', why: '先列出四種一樣可能的組合（前面寫老大，後面寫老二）。' },
          { line: '至少一個女生：男女、女男、女女', why: '把不符合條件的男男劃掉，剩三種，而且這三種還是一樣可能。' },
          { line: '$P(\\text{都是女生} \\mid \\text{至少一個女生}) = \\dfrac{1}{3}$', why: '剩下的三種裡，兩個都是女生的只有一種。' },
          { line: '$\\dfrac{P(\\text{都是女生})}{P(\\text{至少一個女生})} = \\dfrac{1/4}{3/4} = \\dfrac{1}{3}$', why: '用公式再算一次，答案相同。' },
        ],
        answer: '$\\dfrac{1}{3}$。' },
      { title: '例題 2：變化。如果朋友說的是「老大是女生」，兩個都是女生的機率是多少？',
        steps: [
          { line: '老大是女生：女男、女女', why: '這次劃掉的是男男和男女，剩兩種。' },
          { line: '$P(\\text{都是女生} \\mid \\text{老大是女生}) = \\dfrac{1}{2}$', why: '兩種裡佔一種。' },
        ],
        answer: '$\\dfrac{1}{2}$，也就是老二是女生的機率。老大是誰不影響老二，這兩件事獨立。跟例題 1 只差一句話，劃掉的格子不同，答案就不同。' },
      { title: '例題 3：乘法公式。一副 52 張的撲克牌有 4 張 A。抽一張不放回去，再抽一張。兩張都是 A 的機率是多少？',
        steps: [
          { line: '$P(\\text{第一張是 A}) = \\dfrac{4}{52}$', why: '第一張：52 張裡有 4 張 A。' },
          { line: '$P(\\text{第二張是 A} \\mid \\text{第一張是 A}) = \\dfrac{3}{51}$', why: '第一張抽走一張 A 之後，剩 51 張，裡面只有 3 張 A。' },
          { line: '$\\dfrac{4}{52} \\times \\dfrac{3}{51} = \\dfrac{12}{2652} = \\dfrac{1}{221}$', why: '乘法公式：第一件發生，乘上第一件發生之後第二件發生。' },
        ],
        answer: '$\\dfrac{1}{221}$，大約 0.0045。' },
      { title: '例題 4：反過來問。擲一顆骰子，$A$ 是「偶數」，$B$ 是「5 點以上」。這兩件事獨立嗎？',
        steps: [
          { line: '$P(A) = \\dfrac{3}{6} = \\dfrac{1}{2},\\quad P(B) = \\dfrac{2}{6} = \\dfrac{1}{3}$', why: '$A = \\{2, 4, 6\\}$，$B = \\{5, 6\\}$。' },
          { line: '$P(A \\cap B) = \\dfrac{1}{6}$', why: '兩件都成立的只有 6 點。' },
          { line: '$P(A) \\times P(B) = \\dfrac{1}{2} \\times \\dfrac{1}{3} = \\dfrac{1}{6}$', why: '跟同時發生的機率一樣，所以獨立。' },
        ],
        answer: '獨立。知道擲出 5 點以上，偶數的機率還是 $\\dfrac{1}{2}$（5 和 6 裡有一個偶數）。' },
    ],
    tryit: [
      { extends: 'review', prompt: '換成三個小孩，一樣知道「至少有一個是女生」。三個都是女生的機率是多少？',
        options: ['$\\dfrac{1}{8}$', '$\\dfrac{1}{7}$', '$\\dfrac{1}{4}$', '$\\dfrac{1}{3}$'], answer: 1,
        why: [
          '這是什麼都不知道的時候。現在可以劃掉「三個都是男生」那一種。',
          '三個小孩有 8 種一樣可能的組合，劃掉男男男剩 7 種，三個都是女生的佔一種。',
          '這是知道「老大是女生」的時候：剩 4 種，佔一種。',
          '這是兩個小孩的答案。三個小孩要重新列。',
        ] },
      { prompt: '袋子裡有 3 顆紅球、2 顆白球。抽一顆不放回去，再抽一顆。兩顆都是紅球的機率是多少？',
        options: ['$\\dfrac{9}{25}$', '$\\dfrac{3}{5}$', '$\\dfrac{3}{10}$', '$\\dfrac{6}{25}$'], answer: 2,
        why: [
          '這是抽完放回去的算法 $\\dfrac{3}{5} \\times \\dfrac{3}{5}$。不放回去，第二次的機率會變。',
          '這只是第一顆是紅球的機率。',
          '$\\dfrac{3}{5} \\times \\dfrac{2}{4} = \\dfrac{6}{20} = \\dfrac{3}{10}$。第一顆抽走紅球之後，剩 4 顆裡有 2 顆紅球。',
          '第二次抽的時候只剩 4 顆，分母不會是 5。',
        ] },
      { prompt: '擲一顆骰子。$A$ 是「出現 1 點」，$B$ 是「出現 2 點」。下面哪一個說法是對的？',
        options: ['$A$ 和 $B$ 獨立，也互斥', '$A$ 和 $B$ 獨立，不互斥', '$A$ 和 $B$ 不互斥，也不獨立', '$A$ 和 $B$ 互斥，不獨立'], answer: 3,
        why: [
          '它們確實互斥，但互斥的兩件事不會獨立：知道出現 1 點，出現 2 點的機率就變成 0 了。',
          '一顆骰子不會同時出現 1 點和 2 點，所以它們互斥。',
          '一顆骰子不會同時出現 1 點和 2 點，所以它們互斥。',
          '不會同時發生，是互斥。知道 $A$ 發生之後 $B$ 的機率從 $\\dfrac{1}{6}$ 變成 0，所以不獨立。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

unsigned int x = 2026;   /* 亂數的種子：固定它，每次跑出來的結果都一樣 */

/* 生一個小孩：回傳 1 是女生，0 是男生，機會一樣 */
int girl(void) {
    x = (x * 1103515245u + 12345u) & 0x7fffffffu;
    return (x >> 30) & 1;
}

int main(void) {
    int any = 0, both = 0;
    /* 模擬一萬個有兩個小孩的家庭 */
    for (int i = 0; i < 10000; i++) {
        int first = girl();
        int second = girl();
        if (first || second) {
            any++;   /* 只留下「至少一個女生」的家庭 */
            if (first && second) {
                both++;
            }
        }
    }
    printf("at least one girl: %d\\n", any);
    printf("both girls: %d\\n", both);
    printf("ratio: %.3f\\n", (double)both / any);
    return 0;
}
`,
      cpp: `#include <cstdio>

unsigned int x = 2026;   // 亂數的種子：固定它，每次跑出來的結果都一樣

// 生一個小孩：回傳 1 是女生，0 是男生，機會一樣
int girl() {
    x = (x * 1103515245u + 12345u) & 0x7fffffffu;
    return (x >> 30) & 1;
}

int main() {
    int any = 0, both = 0;
    // 模擬一萬個有兩個小孩的家庭
    for (int i = 0; i < 10000; i++) {
        int first = girl();
        int second = girl();
        if (first || second) {
            any++;   // 只留下「至少一個女生」的家庭
            if (first && second) {
                both++;
            }
        }
    }
    std::printf("at least one girl: %d\\n", any);
    std::printf("both girls: %d\\n", both);
    std::printf("ratio: %.3f\\n", static_cast<double>(both) / any);
}
`,
      java: `public class Main {
    static int x = 2026;   // 亂數的種子：固定它，每次跑出來的結果都一樣

    // 生一個小孩：回傳 1 是女生，0 是男生，機會一樣
    static int girl() {
        x = (x * 1103515245 + 12345) & 0x7fffffff;
        return (x >> 30) & 1;
    }

    public static void main(String[] args) {
        int any = 0, both = 0;
        // 模擬一萬個有兩個小孩的家庭
        for (int i = 0; i < 10000; i++) {
            int first = girl();
            int second = girl();
            if (first == 1 || second == 1) {
                any++;   // 只留下「至少一個女生」的家庭
                if (first == 1 && second == 1) {
                    both++;
                }
            }
        }
        System.out.printf("at least one girl: %d%n", any);
        System.out.printf("both girls: %d%n", both);
        System.out.printf("ratio: %.3f%n", (double) both / any);
    }
}
`,
      python: `x = 2026   # 亂數的種子：固定它，每次跑出來的結果都一樣


def girl():
    """生一個小孩：回傳 1 是女生，0 是男生，機會一樣"""
    global x
    x = (x * 1103515245 + 12345) & 0x7FFFFFFF
    return (x >> 30) & 1


any_girl = 0
both = 0
# 模擬一萬個有兩個小孩的家庭
for _ in range(10000):
    first = girl()
    second = girl()
    if first or second:
        any_girl += 1   # 只留下「至少一個女生」的家庭
        if first and second:
            both += 1

print(f"at least one girl: {any_girl}")
print(f"both girls: {both}")
print(f"ratio: {both / any_girl:.3f}")
`,
      output: 'at least one girl: 7506\nboth girls: 2500\nratio: 0.333',
    },
    uses: [
      '看懂統計數字：「騎機車的人車禍死亡率」和「車禍死亡的人裡騎機車的比例」是兩個不同的條件機率。讀到一個比例，先找出它的分母是哪一群人。',
      '購物網站的「買了這個的人也買了…」：在買了 A 的顧客裡，買 B 的比例有多高，就是一個條件機率。',
      { text: '垃圾信過濾：信裡出現「免費」這個詞的時候，它是垃圾信的機率有多高？每多一項線索，就在更小的一群信裡重新算比例。', see: 'ai_intro/uncertainty' },
      '語言模型：寫出下一個字，靠的是「已經有前面這些字的時候，下一個字是它」的條件機率。聊天機器人一個字一個字接下去，每一步都在算這個。',
    ],
    sandbox,
  };

  // 圖：2 × 2 的格子，直的是老大、橫的是老二。被條件劃掉的格子是灰的並畫上斜線，「兩個都是女生」那一格是黃色
  const WORD = { B: '男', G: '女' };
  page.draw = (kit, s) => {
    const W = 320; const H = 270; const LEFT = 92; const TOP = 62; const CELL = 96;   // 格子的底在 62 + 96 × 2 = 254，下面留一點邊
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    kit.svgText(svg, LEFT + CELL, 18, '老二', 13);
    kit.svgText(svg, 26, TOP + CELL, '老大', 13);
    ['B', 'G'].forEach((who, k) => { kit.svgText(svg, LEFT + CELL * (k + 0.5), 44, WORD[who], 14); kit.svgText(svg, 68, TOP + CELL * (k + 0.5), WORD[who], 14); });
    FAMILIES.forEach((family) => {
      const row = family[0] === 'B' ? 0 : 1; const col = family[1] === 'B' ? 0 : 1; const x = LEFT + col * CELL; const y = TOP + row * CELL;
      const kept = KNOW[s.know].keep(family);
      add('rect', { x, y, width: CELL, height: CELL, fill: !kept ? '#e5e7eb' : bothGirls(family) ? kit.NEW : kit.FILL, stroke: kit.INK, 'stroke-width': 1.5 });
      const word = kit.svgText(svg, x + CELL / 2, y + CELL / 2, WORD[family[0]] + WORD[family[1]], 18);
      if (!kept) { word.style.fill = '#9ca3af'; add('line', { x1: x + 12, y1: y + CELL - 12, x2: x + CELL - 12, y2: y + 12, stroke: '#9ca3af', 'stroke-width': 2 }); }
    });
    return svg;
  };

  page.math = { FAMILIES, KNOW, count };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'conditional', page);
})(typeof window !== 'undefined' ? window : globalThis);
