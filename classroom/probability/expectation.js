// classroom/probability/expectation.js — 機率統計小教室「隨機變數與期望值」這一頁：講義內容、夜市抽抽樂玩很多次看平均往哪裡靠的沙盒（固定種子的模擬）（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的抽抽樂：一次 PRICE 元，100 支籤（抽完放回去）。PRIZES 是每一種籤值多少元、有幾支
  const PRICE = 50;
  const PRIZES = [{ worth: 1000, count: 1, name: '大獎' }, { worth: 200, count: 9, name: '獎品' }, { worth: 10, count: 90, name: '糖果' }];
  const TOTAL = PRIZES.reduce((sum, p) => sum + p.count, 0);
  const EXPECTED = PRIZES.reduce((sum, p) => sum + p.worth * p.count, 0) / TOTAL;   // 期望值：每一次平均拿回多少元
  // 模擬用的亂數：線性同餘產生器，種子固定，所以同樣玩 n 次每次結果都一樣
  const SEED = 77;
  const next = (x) => (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
  const prizeOf = (x) => { const r = (x >> 16) % 100; return r < 1 ? 1000 : r < 10 ? 200 : 10; };   // 抽到第幾支籤 → 值多少元
  const LIMIT = 20000;
  const ADD = { ten: 10, hundred: 100, thousand: 1000 };
  // 玩 n 次：won 是拿回來的東西總共值多少元，trail 是玩到第幾次時「平均每次拿回多少」（畫折線用，最多 240 個點）
  const play = (n) => {
    let x = SEED; let won = 0; const trail = []; const every = Math.max(1, Math.ceil(n / 240));
    for (let i = 1; i <= n; i += 1) { x = next(x); won += prizeOf(x); if (i % every === 0 || i === n) trail.push([i, won / i]); }
    return { n, won, spent: n * PRICE, average: won / n, trail };
  };
  const num = (n) => String(Number(n.toFixed(2)) + 0);

  const sandbox = {
    hint: '按「再玩 100 次」「再玩 1000 次」，看平均每次拿回多少元。',
    ops: [{ op: 'ten', label: '再玩 10 次' }, { op: 'hundred', label: '再玩 100 次' }, { op: 'thousand', label: '再玩 1000 次' }],
    errors: { enough: `已經玩 ${LIMIT} 次了。再玩下去，平均只會更貼近 ${EXPECTED} 元。` },
    init: () => ({ n: 10 }),
    apply(state, op) {
      if (op === 'start') return { n: 10 };
      const n = state.n + ADD[op];
      return n > LIMIT ? { n: state.n, error: 'enough' } : { n };
    },
    label(op, s) {
      const { n, won, spent, average } = play(s.n);
      return `玩了 ${n} 次，花了 ${spent} 元\n拿回值 ${won} 元的東西，平均每次 ${num(average)} 元\n玩得越多，平均越靠近 ${EXPECTED} 元`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '夜市的抽抽樂一次 50 元。100 支籤裡有 1 支是 1000 元的大獎、9 支是 200 元的獎品，其他 90 支是 10 元的糖果。玩一次划算嗎？怎麼算才叫划算？',
    summary: '不划算。把每一種籤值多少錢，乘上抽到它的機率，再全部加起來：1000 元乘百分之一、200 元乘百分之九、10 元乘百分之九十，合起來是 37 元。這個數叫期望值，意思是玩很多很多次之後，平均每次拿回 37 元的東西；每次要付 50 元，所以平均每次虧 13 元。單看一次可能抽到大獎，但期望值告訴我們長期下來會往哪裡去。下次遇到「有機會賺很多」的事，把每一種結果乘上它的機率加起來，再跟要付出的比一比。',
    review: [
      { text: '第一頁說過：機率是長期下來的比例。同一件事重複很多次，某個結果出現的比例會穩在它的機率附近。', see: 'probability' },
      '先想想看：抽抽樂的每一種結果都有機率，百分之一、百分之九、百分之九十。可是「划不划算」問的是錢。玩 100 次、每一種籤都剛好照比例抽到的話，總共會拿回值多少錢的東西？平均一次是多少？',
      { quote: '這一頁要學會的事：把每一種結果的數值乘上它的機率，再加起來，得到期望值。它是重複很多次之後，平均每一次的結果。' },
    ],
    frames: ['start', 'ten', 'hundred', 'thousand', 'thousand'],
    concept: [
      '要算錢，先把「抽到哪一支籤」換成數字。把每一種結果對到一個數的規則，叫隨機變數（random variable），習慣用大寫的 $X$。這裡的 $X$ 是「這一次抽到的東西值多少元」，它可能是 1000、200 或 10。',
      '把 $X$ 可能的每個值和對應的機率列出來，叫機率分布（probability distribution）。抽抽樂的分布是：1000 元的機率 0.01、200 元的機率 0.09、10 元的機率 0.9。所有的機率加起來一定是 1。',
      '期望值（expected value）是把每個值乘上它的機率再加起來：$E(X) = \\sum x \\cdot P(X = x)$。它是一種加權平均：機率大的值份量重，機率小的值份量輕。抽抽樂是 $1000 \\times 0.01 + 200 \\times 0.09 + 10 \\times 0.9 = 37$。',
      '期望值的意思是長期的平均。玩一次不會剛好拿回 37 元（根本沒有一支籤值 37 元）；但玩的次數越多，平均每次拿回的錢會越靠近 37 元。圖上那條線往下面的虛線靠過去，就是這件事。',
      '期望值可以拆開來算：$E(aX + b) = a\\,E(X) + b$，$E(X + Y) = E(X) + E(Y)$。所以「拿回的減掉付出的」的期望值，就是 $37 - 50 = -13$ 元；玩 10 次的期望值就是玩一次的 10 倍。',
      '付出的錢剛好等於期望值的遊戲，叫公平的遊戲：長期下來不賺不賠。夜市、彩券、賭場的遊戲，期望值都比要付的錢少，差的那一塊就是莊家長期的收入。',
    ],
    traps: [
      { wrong: '期望值就是最可能出現的結果', right: '期望值是長期的平均，不一定是最常出現的值，甚至可能根本不會出現。抽抽樂最常抽到的是 10 元的糖果，期望值卻是 37 元。' },
      { wrong: '期望值是 37 元，所以每次大概都會拿回 37 元左右的東西', right: '十次裡有九次只拿到 10 元的糖果。37 元是被少數幾次獎品和大獎拉上去的平均。' },
      { wrong: '一直玩下去，總有一天會抽到大獎、把錢賺回來', right: '玩得越多，平均越靠近期望值。期望值比花的錢少，所以玩得越多，總共虧的錢越多、也越確定。' },
      { wrong: '擲骰子的期望值是 3.5，但骰子沒有 3.5 點，所以這個數字沒有意義', right: '它的意思是擲很多次之後平均每次 3.5 點。期望值不需要是某一次的結果。' },
      { wrong: '期望值是負的事，就不該做', right: '期望值只說了平均。買保險的期望值對保戶來說是負的，但它換來的是「萬一出事不會一次賠光」。除了平均，還要看結果分散的程度，這是下一頁的事。' },
    ],
    examples: [
      { title: '例題 1：開頭的抽抽樂。一次 50 元；100 支籤裡 1 支值 1000 元、9 支值 200 元、90 支值 10 元。平均每次拿回多少？划算嗎？',
        steps: [
          { line: '$P(1000) = 0.01,\\quad P(200) = 0.09,\\quad P(10) = 0.9$', why: '先寫出機率分布：每一種值，和抽到它的機率。' },
          { line: '$E(X) = 1000 \\times 0.01 + 200 \\times 0.09 + 10 \\times 0.9$', why: '每個值乘上它的機率，全部加起來。' },
          { line: '$= 10 + 18 + 9 = 37$', why: '大獎雖然值 1000 元，但機率只有百分之一，平均下來每次只貢獻 10 元。' },
          { line: '$37 - 50 = -13$', why: '拿回來的期望值，減掉每次付的錢。' },
        ],
        answer: '平均每次拿回 37 元的東西，付 50 元，平均每次虧 13 元。不划算。' },
      { title: '例題 2：變化。擲一顆公平的骰子，點數的期望值是多少？',
        steps: [
          { line: '$E(X) = (1 + 2 + 3 + 4 + 5 + 6) \\times \\dfrac{1}{6}$', why: '六種點數的機率都是 $\\dfrac{1}{6}$，可以先加起來再乘。' },
          { line: '$= \\dfrac{21}{6} = 3.5$', why: '每個值一樣可能的時候，期望值就是普通的平均。' },
        ],
        answer: '3.5 點。' },
      { title: '例題 3：保險。一年的保費是 3000 元。一年裡有 1% 的機率出事，出事的話理賠 20 萬元。對買保險的人來說，「理賠減保費」的期望值是多少？',
        steps: [
          { line: '$E(\\text{理賠}) = 200000 \\times 0.01 + 0 \\times 0.99 = 2000$', why: '99% 的情況沒出事，理賠是 0。' },
          { line: '$2000 - 3000 = -1000$', why: '期望值可以拆開算：理賠的期望值減掉固定的保費。' },
        ],
        answer: '平均每年是 $-1000$ 元。這 1000 元是保險公司的收入；保戶付它，換的是出事那一年不用自己拿出 20 萬。' },
      { title: '例題 4：反過來問。抽抽樂的大獎要改成值多少元，這個遊戲才是公平的？（其他的籤不變）',
        steps: [
          { line: '$\\dfrac{x \\times 1 + 200 \\times 9 + 10 \\times 90}{100} = 50$', why: '公平的意思是期望值等於每次付的 50 元。把大獎的價值設成 $x$。' },
          { line: '$x + 2700 = 5000 \\ \\Rightarrow\\ x = 2300$', why: '解出 $x$。' },
        ],
        answer: '大獎要值 2300 元。老闆把它訂在 1000 元，差的部分就是他的利潤。' },
    ],
    tryit: [
      { extends: 'review', prompt: '老闆說為了回饋客人，把抽抽樂的大獎從 1000 元加碼到 2000 元，其他不變，一次還是 50 元。現在玩一次划算了嗎？',
        options: ['划算，大獎變成兩倍，期望值也變成兩倍', '還是不划算，期望值是 47 元', '剛好公平，期望值是 50 元', '划算，期望值是 57 元'], answer: 1,
        why: [
          '變成兩倍的只有大獎那一項（從 10 元變成 20 元），其他兩項沒變。',
          '$2000 \\times 0.01 + 200 \\times 0.09 + 10 \\times 0.9 = 20 + 18 + 9 = 47$，還是比 50 元少。',
          '要到 2300 元才公平。2000 元的時候期望值是 47 元。',
          '大獎那一項是 $2000 \\times 0.01 = 20$，不是 30。',
        ] },
      { prompt: '擲兩顆公平的骰子，點數和的期望值是多少？',
        options: ['$6$', '$6.5$', '$7$', '$12$'], answer: 2,
        why: [
          '一顆骰子的期望值是 3.5，不是 3。',
          '兩顆都要算：$3.5 + 3.5$。',
          '期望值可以拆開加：$E(X + Y) = E(X) + E(Y) = 3.5 + 3.5 = 7$。',
          '12 是點數和最大的可能，不是平均。',
        ] },
      { prompt: '已經知道 $E(X) = 5$。那麼 $E(2X + 3)$ 是多少？',
        options: ['$10$', '$16$', '$8$', '$13$'], answer: 3,
        why: [
          '乘了 2，但後面的 3 沒有加上去。',
          '這是先加 3 再乘 2。式子是先乘 2 再加 3。',
          '這是 $5 + 3$，前面的 2 倍沒有算。',
          '$E(2X + 3) = 2\\,E(X) + 3 = 2 \\times 5 + 3 = 13$。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

int main(void) {
    unsigned int x = 77;   /* 亂數的種子：固定它，每次跑出來的結果都一樣 */
    long long won = 0;
    for (int i = 1; i <= 100000; i++) {
        x = (x * 1103515245u + 12345u) & 0x7fffffffu;
        int ticket = (x >> 16) % 100;   /* 抽到第幾支籤：0 到 99 */
        /* 第 0 支是大獎，第 1 到 9 支是獎品，其他是糖果 */
        won += ticket < 1 ? 1000 : ticket < 10 ? 200 : 10;
        if (i == 100 || i == 10000 || i == 100000) {
            printf("n = %d: average %.2f\\n", i, (double)won / i);
        }
    }
    /* 期望值：每一種的價值乘上機率，加起來 */
    printf("expected: %.2f\\n", 1000 * 0.01 + 200 * 0.09 + 10 * 0.9);
    return 0;
}
`,
      cpp: `#include <cstdio>

int main() {
    unsigned int x = 77;   // 亂數的種子：固定它，每次跑出來的結果都一樣
    long long won = 0;
    for (int i = 1; i <= 100000; i++) {
        x = (x * 1103515245u + 12345u) & 0x7fffffffu;
        int ticket = (x >> 16) % 100;   // 抽到第幾支籤：0 到 99
        // 第 0 支是大獎，第 1 到 9 支是獎品，其他是糖果
        won += ticket < 1 ? 1000 : ticket < 10 ? 200 : 10;
        if (i == 100 || i == 10000 || i == 100000) {
            std::printf("n = %d: average %.2f\\n", i, static_cast<double>(won) / i);
        }
    }
    // 期望值：每一種的價值乘上機率，加起來
    std::printf("expected: %.2f\\n", 1000 * 0.01 + 200 * 0.09 + 10 * 0.9);
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        int x = 77;   // 亂數的種子：固定它，每次跑出來的結果都一樣
        long won = 0;
        for (int i = 1; i <= 100000; i++) {
            x = (x * 1103515245 + 12345) & 0x7fffffff;
            int ticket = (x >> 16) % 100;   // 抽到第幾支籤：0 到 99
            // 第 0 支是大獎，第 1 到 9 支是獎品，其他是糖果
            won += ticket < 1 ? 1000 : ticket < 10 ? 200 : 10;
            if (i == 100 || i == 10000 || i == 100000) {
                System.out.printf("n = %d: average %.2f%n", i, (double) won / i);
            }
        }
        // 期望值：每一種的價值乘上機率，加起來
        System.out.printf("expected: %.2f%n", 1000 * 0.01 + 200 * 0.09 + 10 * 0.9);
    }
}
`,
      python: `x = 77   # 亂數的種子：固定它，每次跑出來的結果都一樣
won = 0
for i in range(1, 100001):
    x = (x * 1103515245 + 12345) & 0x7FFFFFFF
    ticket = (x >> 16) % 100   # 抽到第幾支籤：0 到 99
    # 第 0 支是大獎，第 1 到 9 支是獎品，其他是糖果
    won += 1000 if ticket < 1 else 200 if ticket < 10 else 10
    if i in (100, 10000, 100000):
        print(f"n = {i}: average {won / i:.2f}")

# 期望值：每一種的價值乘上機率，加起來
print(f"expected: {1000 * 0.01 + 200 * 0.09 + 10 * 0.9:.2f}")
`,
      output: 'n = 100: average 37.00\nn = 10000: average 37.33\nn = 100000: average 36.90\nexpected: 37.00',
    },
    uses: [
      '彩券和賭場：每一種玩法的期望值都比下注的錢少，這是設計好的。偶爾有人中大獎，但所有人合起來看，拿回去的一定比付出去的少。',
      '保險：保費比理賠的期望值高一點，高出來的是保險公司的成本和利潤。保戶買的不是期望值，是把「很少發生但很慘」的損失，換成每年固定的小支出。',
      '演算法的平均表現：有些演算法每次跑的步數不一樣（例如會隨機挑一個元素的快速排序），說它「平均很快」，講的就是步數的期望值。',
      '機器學習：訓練模型時要壓低的「平均誤差」，是誤差的期望值；讓電腦學下棋、玩遊戲的強化學習，目標是讓「將來拿到的分數」的期望值最大。',
    ],
    sandbox,
  };

  // 圖：橫軸是玩了幾次，縱軸是平均每次拿回多少元。藍色折線是模擬的結果，綠色虛線是期望值 37 元，紅色虛線是每次付的 50 元
  const COLOR = { average: '#2563eb', expected: '#15803d', price: '#dc2626' };
  page.draw = (kit, s) => {
    const { n, trail } = play(s.n);
    return kit.board({ box: [-n * 0.14, 66, n * 1.06, -8] }, (board) => {
      const still = { fixed: true, highlight: false };
      board.create('segment', [[0, PRICE], [n * 1.06, PRICE]], { strokeColor: COLOR.price, strokeWidth: 1.5, dash: 2, ...still });
      board.create('segment', [[0, EXPECTED], [n * 1.06, EXPECTED]], { strokeColor: COLOR.expected, strokeWidth: 2, dash: 2, ...still });
      board.create('text', [n * 0.5, PRICE + 3.5, `每次付 ${PRICE} 元`], { fontSize: 12, strokeColor: COLOR.price, ...still });
      board.create('text', [n * 0.5, EXPECTED + 3.5, `期望值 ${EXPECTED} 元`], { fontSize: 12, strokeColor: COLOR.expected, ...still });
      board.create('curve', [trail.map(p => p[0]), trail.map(p => Math.min(p[1], 64))], { strokeColor: COLOR.average, strokeWidth: 2.5, ...still });
      board.create('point', [n, Math.min(trail[trail.length - 1][1], 64)], { name: '', size: 4, color: COLOR.average, showInfobox: false, ...still });
    });
  };

  page.math = { PRICE, PRIZES, EXPECTED, SEED, next, prizeOf, LIMIT, play };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'expectation', page);
})(typeof window !== 'undefined' ? window : globalThis);
