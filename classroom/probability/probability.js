// classroom/probability/probability.js — 機率統計小教室「機率是什麼」這一頁：講義內容、丟很多次硬幣看比例往哪裡靠的沙盒（固定種子的模擬）（寫法見 classroom-handout skill）
(function (root) {
  // 模擬用的亂數：線性同餘產生器，種子固定，所以同樣丟 n 次每次結果都一樣（分格圖、測試、範例程式才對得起來）
  const SEED = 171;
  const next = (x) => (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
  const isHeads = (x) => ((x >> 30) & 1) === 1;
  const LIMIT = 20000;   // 最多丟幾次
  const ADD = { ten: 10, hundred: 100, thousand: 1000 };
  // 丟 n 次的結果：heads 正面幾次；afterStreak 是「連續五次正面之後的下一次」出現正面、反面各幾回；
  // trail 是丟到第幾次時正面的比例（畫折線用，最多取 240 個點）
  const toss = (n) => {
    let x = SEED; let heads = 0; let streak = 0; const afterStreak = { heads: 0, tails: 0 }; const trail = [];
    const every = Math.max(1, Math.ceil(n / 240));
    for (let i = 1; i <= n; i += 1) {
      x = next(x); const head = isHeads(x);
      if (streak >= 5) afterStreak[head ? 'heads' : 'tails'] += 1;
      streak = head ? streak + 1 : 0; heads += head ? 1 : 0;
      if (i % every === 0 || i === n) trail.push([i, heads / i]);
    }
    return { n, heads, tails: n - heads, afterStreak, trail };
  };
  const num = (n) => String(Number(n.toFixed(3)) + 0);

  const sandbox = {
    hint: '丟越多次，正面的比例越靠近 0.5，但正面和反面的次數不會越來越接近。按「再丟 100 次」「再丟 1000 次」比比看；第三行是「連五次正面之後，下一次有比較容易出反面嗎」。',
    ops: [{ op: 'ten', label: '再丟 10 次' }, { op: 'hundred', label: '再丟 100 次' }, { op: 'thousand', label: '再丟 1000 次' }],
    errors: { enough: `已經丟 ${LIMIT} 次了。再丟下去，比例只會更貼近 0.5。` },
    init: () => ({ n: 10 }),
    apply(state, op) {
      if (op === 'start') return { n: 10 };
      const n = state.n + ADD[op];
      return n > LIMIT ? { n: state.n, error: 'enough' } : { n };
    },
    label(op, s) {
      const { n, heads, tails, afterStreak } = toss(s.n);
      const gap = heads === tails ? '正面和反面一樣多' : `${heads > tails ? '正面比反面' : '反面比正面'}多 ${Math.abs(heads - tails)} 次`;
      return `丟了 ${n} 次：正面 ${heads} 次，比例 ${num(heads / n)}\n${gap}\n連五次正面之後的下一次：正面 ${afterStreak.heads} 回、反面 ${afterStreak.tails} 回`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '硬幣連續出了五次正面。下一次，反面是不是「該來了」？',
    summary: '不會「該來了」。硬幣不記得自己前面出過什麼，下一次正面、反面的機會還是一半一半。「機率是二分之一」說的是另一件事：丟的次數夠多的時候，正面的比例會穩在 0.5 附近。比例會靠近，靠的是後面丟的次數越來越多、把前面那幾次的影響沖淡，不是誰去把多出來的補回來。下次聽到「已經連輸這麼多把，下一把該贏了」，你知道哪裡不對：機率管的是長期的比例，管不到下一次。',
    review: [
      '國中學過：每一種結果一樣可能的時候，機率是「想要的結果有幾種」除以「全部的結果有幾種」。公平的硬幣只有正面、反面兩種，所以出現正面的機率是 $\\dfrac{1}{2}$。',
      '先想想看：「機率是 $\\dfrac{1}{2}$」是說丟 2 次一定一正一反嗎？丟 10 次一定剛好 5 次正面嗎？如果都不是，那這個 $\\dfrac{1}{2}$ 到底在保證什麼？',
      { quote: '這一頁要學會的事：機率說的是長期下來的比例。同樣的事重複很多次，某個結果出現的比例會穩在一個數字附近；它管不到下一次會怎樣。' },
    ],
    frames: ['start', 'ten', 'hundred', 'thousand', 'thousand'],
    concept: [
      '先把話說清楚。做一件結果不確定的事（丟硬幣、擲骰子、抽一張牌），所有可能的結果放在一起，叫樣本空間（sample space）。丟一枚硬幣的樣本空間是 {正, 反}，擲一顆骰子是 {1, 2, 3, 4, 5, 6}。我們關心的那一部分結果叫事件（event），例如「擲出偶數」是 {2, 4, 6}。',
      { text: '每個結果一樣可能的時候，事件 $A$ 的機率是 $P(A) = \\dfrac{A \\text{ 裡的結果數}}{\\text{全部的結果數}}$。擲出偶數的機率是 $\\dfrac{3}{6} = \\dfrac{1}{2}$。結果很多、要有系統地數的時候，用得到排列和組合。', see: 'discrete/counting' },
      '機率一定在 0 和 1 之間：0 是不會發生，1 是一定發生。「$A$ 沒有發生」的機率是 $1 - P(A)$。直接數很麻煩的時候，常常改算「沒發生」的機率再用 1 去減。',
      '這個數字的意思是長期的比例。同一件事重複做很多次，事件發生的比例會越來越靠近它的機率，這叫大數法則（law of large numbers）。丟 10 次硬幣，正面的比例可能是 0.9；丟一萬次，比例會很接近 0.5。',
      '硬幣沒有記憶。每一次丟，都跟前面出過什麼無關，這樣的事叫互相獨立。所以前五次不管是什麼，第六次正面的機率都是 $\\dfrac{1}{2}$。覺得「連出這麼多次，該換了」的直覺有個名字，叫賭徒謬誤（gambler\'s fallacy）。',
      '比例靠近 0.5，不代表正面和反面的次數會拉平。圖上可以看到：丟得越多，正面比反面多出來的次數常常是越來越大的；但它除以越來越大的總次數，比例還是往 0.5 靠。前面多出來的沒有被補回來，只是被沖淡了。',
    ],
    traps: [
      { wrong: '連續出了五次正面，下一次出反面的機率比較高', right: '下一次還是一半一半。硬幣不記得前面的結果，沒有東西會去「平衡」它。' },
      { wrong: '機率是二分之一，所以丟 2 次會一正一反，丟 10 次會剛好 5 次正面', right: '機率說的是很多次之後的比例。次數少的時候什麼都可能發生，丟 10 次出現 9 次正面也不奇怪。' },
      { wrong: '丟得夠多次，正面和反面的次數最後會一樣多', right: '靠近的是比例，不是次數。正面比反面多出來的次數可以越來越大，只是跟總次數比起來越來越不起眼。' },
      { wrong: '兩顆骰子的點數和有 2 到 12 共 11 種，所以每一種的機率是十一分之一', right: '這 11 種不是一樣可能。一樣可能的是 36 種「第一顆幾點、第二顆幾點」的組合：和是 7 的有 6 種，和是 2 的只有 1 種。' },
      { wrong: '連續六次正面的機率只有六十四分之一，所以前五次都是正面的時候，第六次很難再出正面', right: '六十四分之一是「從頭算起六次都正面」的機率。前五次已經發生了，剩下的只是第六次這一丟，機率是二分之一。' },
    ],
    examples: [
      { title: '例題 1：開頭的硬幣。公平的硬幣已經連續出了五次正面，第六次出現正面的機率是多少？',
        steps: [
          { line: '$P(\\text{第六次正面}) = \\dfrac{1}{2}$', why: '每一次丟都跟前面無關。第六次只有正、反兩種一樣可能的結果。' },
          { line: '$P(\\text{正正正正正正}) = \\dfrac{1}{64},\\quad P(\\text{正正正正正反}) = \\dfrac{1}{64}$', why: '換個角度檢查：丟六次一共有 $2^6 = 64$ 種一樣可能的順序。「五正之後接正」和「五正之後接反」各佔一種，一樣難得。' },
        ],
        answer: '$\\dfrac{1}{2}$。五連正之後，接正面和接反面的機會一樣大。' },
      { title: '例題 2：變化。擲兩顆骰子，點數和是 7 的機率是多少？',
        steps: [
          { line: '全部的結果：$6 \\times 6 = 36$ 種', why: '樣本空間是（第一顆的點數, 第二顆的點數），每一種一樣可能。' },
          { line: '和是 7：$(1,6), (2,5), (3,4), (4,3), (5,2), (6,1)$，共 6 種', why: '把事件裡的結果一個一個列出來。' },
          { line: '$P(\\text{和是 } 7) = \\dfrac{6}{36} = \\dfrac{1}{6}$', why: '事件的結果數除以全部的結果數。' },
        ],
        answer: '$\\dfrac{1}{6}$。7 是最容易擲出的點數和。' },
      { title: '例題 3：改算「沒發生」。擲兩顆骰子，至少有一顆是 6 的機率是多少？',
        steps: [
          { line: '$P(\\text{兩顆都不是 } 6) = \\dfrac{5 \\times 5}{36} = \\dfrac{25}{36}$', why: '「至少一顆是 6」要分好幾種情況數，反過來的「一顆 6 都沒有」比較好數：每顆各有 5 種。' },
          { line: '$P(\\text{至少一顆是 } 6) = 1 - \\dfrac{25}{36} = \\dfrac{11}{36}$', why: '用 1 去減。' },
        ],
        answer: '$\\dfrac{11}{36}$，大約 0.306。' },
      { title: '例題 4：反過來問。袋子裡有紅球和白球共 20 顆，大小一樣。隨手抽一顆，抽到紅球的機率是 0.3。紅球有幾顆？',
        steps: [
          { line: '$\\dfrac{\\text{紅球的顆數}}{20} = 0.3$', why: '每一顆被抽到的機會一樣，所以機率是紅球的顆數除以全部的顆數。' },
          { line: '紅球的顆數 $= 20 \\times 0.3 = 6$', why: '解出來。' },
        ],
        answer: '6 顆。' },
    ],
    tryit: [
      { extends: 'review', prompt: '一枚公平的硬幣丟了 1000 次，出現 520 次正面。接下來再丟 1000 次，最合理的預期是哪一個？',
        options: ['反面會比較多，把前面少的 20 次補回來', '正面會繼續比較多，因為這枚硬幣現在偏正面', '這 1000 次大約一半一半；合起來看，正面的比例會比 0.52 更靠近 0.5', '剛好 500 次正面、500 次反面'], answer: 2,
        why: [
          '硬幣不記得前面的結果，不會去補。比例靠近 0.5 是因為被新的一千次沖淡。',
          '題目說硬幣是公平的。1000 次裡出現 520 次正面，是公平的硬幣也常常發生的事。',
          '新的 1000 次大約 500 次正面，合起來大約是 2000 次裡的 1020 次，比例 0.51。多出來的 20 次還在，只是變得不起眼。',
          '「大約一半」不是「剛好一半」。剛好 500 次的機率其實很小。',
        ] },
      { prompt: '擲兩顆骰子，點數和是 2 的機率是多少？',
        options: ['$\\dfrac{1}{11}$', '$\\dfrac{1}{36}$', '$\\dfrac{1}{18}$', '$\\dfrac{1}{6}$'], answer: 1,
        why: [
          '點數和的 11 種可能不是一樣可能的，不能直接除以 11。',
          '36 種一樣可能的結果裡，只有 $(1, 1)$ 的和是 2。',
          '這是和為 3 的機率：$(1, 2)$ 和 $(2, 1)$ 兩種。',
          '這是和為 7 的機率，它有 6 種。',
        ] },
      { prompt: '一枚公平的硬幣丟 3 次，至少出現一次正面的機率是多少？',
        options: ['$\\dfrac{1}{2}$', '$\\dfrac{3}{8}$', '$\\dfrac{3}{2}$', '$\\dfrac{7}{8}$'], answer: 3,
        why: [
          '這是丟一次出現正面的機率。丟三次，機會比較大。',
          '這是「剛好一次正面」的機率。至少一次還包括兩次和三次。',
          '把三次的 $\\dfrac{1}{2}$ 加起來會超過 1，機率不會比 1 大。',
          '改算沒發生：三次都反面的機率是 $\\dfrac{1}{8}$，所以至少一次正面是 $1 - \\dfrac{1}{8} = \\dfrac{7}{8}$。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

int main(void) {
    unsigned int x = 171;   /* 亂數的種子：固定它，每次跑出來的結果都一樣 */
    int heads = 0;
    for (int i = 1; i <= 10000; i++) {
        /* 線性同餘產生器：用上一個數算出下一個看起來很亂的數 */
        x = (x * 1103515245u + 12345u) & 0x7fffffffu;
        /* 看最高的那一個位元：1 當正面，0 當反面 */
        heads += (x >> 30) & 1;
        if (i == 10 || i == 100 || i == 1000 || i == 10000) {
            printf("n = %d: heads %d, ratio %.3f\\n", i, heads, (double)heads / i);
        }
    }
    return 0;
}
`,
      cpp: `#include <cstdio>

int main() {
    unsigned int x = 171;   // 亂數的種子：固定它，每次跑出來的結果都一樣
    int heads = 0;
    for (int i = 1; i <= 10000; i++) {
        // 線性同餘產生器：用上一個數算出下一個看起來很亂的數
        x = (x * 1103515245u + 12345u) & 0x7fffffffu;
        // 看最高的那一個位元：1 當正面，0 當反面
        heads += (x >> 30) & 1;
        if (i == 10 || i == 100 || i == 1000 || i == 10000) {
            std::printf("n = %d: heads %d, ratio %.3f\\n", i, heads, static_cast<double>(heads) / i);
        }
    }
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        int x = 171;   // 亂數的種子：固定它，每次跑出來的結果都一樣
        int heads = 0;
        for (int i = 1; i <= 10000; i++) {
            // 線性同餘產生器：用上一個數算出下一個看起來很亂的數
            x = (x * 1103515245 + 12345) & 0x7fffffff;
            // 看最高的那一個位元：1 當正面，0 當反面
            heads += (x >> 30) & 1;
            if (i == 10 || i == 100 || i == 1000 || i == 10000) {
                System.out.printf("n = %d: heads %d, ratio %.3f%n", i, heads, (double) heads / i);
            }
        }
    }
}
`,
      python: `x = 171   # 亂數的種子：固定它，每次跑出來的結果都一樣
heads = 0
for i in range(1, 10001):
    # 線性同餘產生器：用上一個數算出下一個看起來很亂的數
    x = (x * 1103515245 + 12345) & 0x7FFFFFFF
    # 看最高的那一個位元：1 當正面，0 當反面
    heads += (x >> 30) & 1
    if i in (10, 100, 1000, 10000):
        print(f"n = {i}: heads {heads}, ratio {heads / i:.3f}")
`,
      output: 'n = 10: heads 9, ratio 0.900\nn = 100: heads 60, ratio 0.600\nn = 1000: heads 522, ratio 0.522\nn = 10000: heads 5052, ratio 0.505',
    },
    uses: [
      '遊戲抽卡：頁面寫「機率 1%」，不代表抽 100 次一定會中。抽 100 次至少中一次的機率是 $1 - 0.99^{100}$，大約 63%，也就是有三成多的人抽滿 100 次還是沒有。',
      '保險和賭場：單看一位客人、一把牌，結果誰也說不準；但客人夠多、局數夠多的時候，整體的比例很穩定。保險公司敢收固定的保費，賭場敢保證長期賺錢，靠的都是大數法則。',
      '用程式模擬：很難直接算的機率，可以像範例程式那樣讓電腦重複做幾萬次，再看比例，這個做法叫蒙地卡羅方法（Monte Carlo method）。電腦的「亂數」其實是用公式算出來的，所以固定種子就能重現同樣的結果。',
      '機器學習：模型看完一張照片，輸出的常常是「這是貓的機率 0.92」。這個數字的讀法跟這一頁一樣：模型說 0.92 的那些照片裡，大約九成二真的是貓，才算是一個說話可靠的模型。',
    ],
    sandbox,
  };

  // 圖：橫軸是丟了幾次，縱軸是正面的比例。藍色折線是模擬的結果，綠色虛線是 0.5
  const COLOR = { ratio: '#2563eb', half: '#15803d' };
  page.draw = (kit, s) => {
    const { n, trail } = toss(s.n);
    return kit.board({ box: [-n * 0.12, 1.1, n * 1.06, -0.14] }, (board) => {
      const still = { fixed: true, highlight: false };
      board.create('segment', [[0, 0.5], [n * 1.06, 0.5]], { strokeColor: COLOR.half, strokeWidth: 2, dash: 2, ...still });
      board.create('curve', [trail.map(p => p[0]), trail.map(p => p[1])], { strokeColor: COLOR.ratio, strokeWidth: 2.5, ...still });
      board.create('point', trail[trail.length - 1], { name: '', size: 4, color: COLOR.ratio, showInfobox: false, ...still });
    });
  };

  page.math = { SEED, next, isHeads, LIMIT, toss };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'probability', page);
})(typeof window !== 'undefined' ? window : globalThis);
