// classroom/probability/bayes.js — 機率統計小教室「貝氏定理」這一頁：講義內容、十萬人做篩檢的沙盒（換得病的比例、換檢驗的準確度，看陽性的人裡有多少真的有病）（寫法見 classroom-handout skill）
(function (root) {
  const PEOPLE = 100000;   // 一起做篩檢的人數，取十萬人讓每一格都是整數
  // 得病的比例（盛行率）和檢驗的準確度：hit 是有病的人驗出陽性的比例，miss 是沒病的人被誤判成陽性的比例
  const PREVALENCE = { rare: { name: '一千人有 1 人得病', rate: 0.001 }, mid: { name: '一百人有 1 人得病', rate: 0.01 }, common: { name: '十人有 1 人得病', rate: 0.1 } };
  const TEST = { sharp: { name: '準確度 99% 的檢驗', hit: 0.99, miss: 0.01 }, weak: { name: '準確度 90% 的檢驗', hit: 0.9, miss: 0.1 } };
  // 十萬人照這個狀態分成四群（都四捨五入成整數；這幾組數字本來就除得盡）
  const crowd = (s) => {
    const sick = Math.round(PEOPLE * PREVALENCE[s.prev].rate); const well = PEOPLE - sick;
    const truePositive = Math.round(sick * TEST[s.test].hit); const falsePositive = Math.round(well * TEST[s.test].miss);
    return { sick, well, truePositive, falsePositive, positive: truePositive + falsePositive, posterior: truePositive / (truePositive + falsePositive) };
  };
  const num = (n) => String(Number(n.toFixed(3)) + 0);

  const sandbox = {
    hint: '先換得病的人有多少，再換檢驗的準確度，看陽性的人裡真的有病的比例怎麼變。',
    ops: [...Object.entries(PREVALENCE).map(([op, { name }]) => ({ op, label: name })), ...Object.entries(TEST).map(([op, { name }]) => ({ op, label: name }))],
    init: () => ({ prev: 'mid', test: 'sharp' }),
    apply(state, op) {
      if (op === 'start') return { prev: 'mid', test: 'sharp' };
      return PREVALENCE[op] ? { prev: op, test: state.test } : { prev: state.prev, test: op };
    },
    label(op, s) {
      const c = crowd(s);
      return `十萬人裡 ${c.sick} 人有病，用${TEST[s.test].name}\n陽性 ${c.positive} 人：有病 ${c.truePositive} 人，沒病 ${c.falsePositive} 人\n陽性的人真的有病：${c.truePositive} ÷ ${c.positive} ${Number(c.posterior.toFixed(3)) === c.posterior ? '=' : '≈'} ${num(c.posterior)}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '某種病一百個人裡有一個人得。篩檢的準確度是 99%，你驗出陽性。你真的得病的機率是 99% 嗎？',
    summary: '不是 99%，是一半。十萬個人去驗，有病的 1000 人裡 990 人驗出陽性；沒病的 99000 人雖然只有 1% 被誤判，也是 990 人。陽性的人一半有病、一半沒病。準確度說的是「有病的人驗出陽性」的機率，你想知道的是反過來的「陽性的人有病」的機率；要把條件倒過來，還得知道本來有多少人得病，這就是貝氏定理。下次看到「準確度 99%」，記得再問一句：它要找的東西，本來有多常見？',
    review: [
      { text: '上一頁最後提到：$P(A \\mid B)$ 和 $P(B \\mid A)$ 通常不一樣，條件寫在哪一邊差很多。', see: 'conditional' },
      '先想想看：「準確度 99%」是哪一個條件機率？是「有病的人，驗出陽性」，還是「驗出陽性的人，有病」？你拿到陽性報告的時候，想知道的又是哪一個？',
      { quote: '這一頁要學會的事：用「這件事本來有多常見」加上「證據有多可靠」，把條件倒過來，算出看到證據之後的機率。這就是貝氏定理。' },
    ],
    frames: ['start', 'rare', 'common', 'mid', 'weak'],
    concept: [
      '先把三個數字分清楚。得病的人佔全部的比例，是還沒驗之前的機率，叫事前機率（prior probability，也叫先驗機率）：$P(\\text{病})$。有病的人驗出陽性的機率 $P(\\text{陽} \\mid \\text{病})$，和沒病的人被誤判成陽性的機率 $P(\\text{陽} \\mid \\text{沒病})$，說的是檢驗有多可靠；後面那一種誤判叫偽陽性（false positive）。',
      '拿到陽性報告的人想知道的是 $P(\\text{病} \\mid \\text{陽})$：看到證據之後的機率，叫事後機率（posterior probability，也叫後驗機率）。它跟 $P(\\text{陽} \\mid \\text{病})$ 的條件剛好相反。',
      '最不容易錯的算法是直接數人頭。想像十萬個人：先照事前機率分成有病、沒病兩群，每一群再照檢驗的可靠度分成陽性、陰性。陽性的人來自兩邊，把「有病又陽性」的人數除以「全部陽性」的人數就是答案。',
      '寫成式子就是貝氏定理（Bayes\' theorem）：$P(A \\mid B) = \\dfrac{P(B \\mid A)\\,P(A)}{P(B)}$。分子是「有病又陽性」；分母 $P(B)$ 是全部的陽性，要把兩群加起來：$P(B) = P(B \\mid A)\\,P(A) + P(B \\mid \\text{非 } A)\\,P(\\text{非 } A)$。',
      '答案為什麼只有一半：有病的人很少，沒病的人很多。很多人的 1%，跟很少人的 99%，人數差不多。忽略「本來有多常見」而只看檢驗的準確度，是很常見的誤判，叫基本比率謬誤（base rate fallacy）。',
      '貝氏定理也是一個「更新」的方法：事前機率遇到一項證據，變成事後機率；再來一項新的證據，就把剛才的事後機率當成新的事前機率，再算一次。證據一項一項進來，判斷一步一步修正。',
    ],
    traps: [
      { wrong: '檢驗的準確度是 99%，所以陽性的人有 99% 真的有病', right: '99% 是「有病的人驗出陽性」的機率。陽性的人有多少真的有病，還要看這種病本來有多常見：一百人有一人得病的時候是 50%，一千人有一人的時候只有 9%。' },
      { wrong: '$P(\\text{陽} \\mid \\text{病})$ 和 $P(\\text{病} \\mid \\text{陽})$ 是同一件事', right: '條件相反，算的是不同的一群人。前一個的分母是所有病人，後一個的分母是所有陽性的人。' },
      { wrong: '陽性也只有一半的機會有病，這種篩檢沒有用', right: '驗之前是 1%，驗出陽性之後變成 50%，已經高了五十倍。而且可以再驗一次：第二次還是陽性，機率會升到 99%。' },
      { wrong: '陽性不太可信，所以陰性也不太可信', right: '陰性非常可信。十萬人裡驗出陰性的有 98020 人，其中有病的只有 10 人，大約是一萬分之一。' },
      { wrong: '事前機率只是猜的，不重要，重要的是檢驗準不準', right: '兩個都重要。同一種檢驗，換一群本來就比較容易得病的人（例如已經有症狀的人），陽性的可信度會高很多。' },
    ],
    examples: [
      { title: '例題 1：開頭的篩檢，用數人頭的方法。一百人有一人得病；有病的人 99% 驗出陽性，沒病的人 1% 被誤判成陽性。陽性的人真的有病的機率是多少？',
        steps: [
          { line: '十萬人：有病 1000 人，沒病 99000 人', why: '先照事前機率 1% 分成兩群。' },
          { line: '有病又陽性：$1000 \\times 0.99 = 990$ 人', why: '有病的那一群，99% 驗出陽性。' },
          { line: '沒病卻陽性：$99000 \\times 0.01 = 990$ 人', why: '沒病的那一群，1% 被誤判。人多，所以 1% 也有 990 人。' },
          { line: '$\\dfrac{990}{990 + 990} = \\dfrac{1}{2}$', why: '陽性的人一共 1980 人，其中真的有病的是 990 人。' },
        ],
        answer: '$\\dfrac{1}{2}$。拿到陽性報告，有病和沒病的機會各一半。' },
      { title: '例題 2：同一題，改用貝氏定理的式子算一次。',
        steps: [
          { line: '$P(\\text{病}) = 0.01,\\quad P(\\text{陽} \\mid \\text{病}) = 0.99,\\quad P(\\text{陽} \\mid \\text{沒病}) = 0.01$', why: '把題目給的三個數字對到符號上。' },
          { line: '$P(\\text{陽}) = 0.99 \\times 0.01 + 0.01 \\times 0.99 = 0.0198$', why: '全部的陽性 = 有病又陽性，加上沒病卻陽性。' },
          { line: '$P(\\text{病} \\mid \\text{陽}) = \\dfrac{0.99 \\times 0.01}{0.0198} = 0.5$', why: '貝氏定理：有病又陽性，除以全部的陽性。' },
        ],
        answer: '0.5，跟數人頭的答案一樣。式子做的事就是數人頭，只是把人數換成比例。' },
      { title: '例題 3：再驗一次。第一次陽性之後，你再做一次同樣的檢驗（兩次的結果互不影響），又是陽性。現在有病的機率是多少？',
        steps: [
          { line: '$P(\\text{病}) = 0.5$', why: '第一次陽性之後的事後機率，變成這一次的事前機率。' },
          { line: '$P(\\text{病} \\mid \\text{陽}) = \\dfrac{0.99 \\times 0.5}{0.99 \\times 0.5 + 0.01 \\times 0.5} = \\dfrac{0.495}{0.5} = 0.99$', why: '同一條式子再算一次，只是事前機率從 0.01 換成 0.5。' },
        ],
        answer: '0.99。同樣是陽性，第二次的份量重得多，因為這時候你已經不是「一百人裡的一個」了。' },
      { title: '例題 4：反過來問。同一種篩檢，驗出陰性的人，其實有病的機率是多少？',
        steps: [
          { line: '有病卻陰性：$1000 - 990 = 10$ 人', why: '十萬人裡，有病的 1000 人有 10 人沒被驗出來。' },
          { line: '沒病又陰性：$99000 - 990 = 98010$ 人', why: '沒病的人絕大多數是陰性。' },
          { line: '$\\dfrac{10}{10 + 98010} = \\dfrac{10}{98020} \\approx 0.0001$', why: '陰性的人裡，有病的佔多少。' },
        ],
        answer: '大約一萬分之一。這種篩檢的陰性很可靠，陽性則需要再確認。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同一種檢驗（有病的人 99% 陽性，沒病的人 1% 誤判），這次的病比較少見：一千個人裡只有一個人得。驗出陽性的人，真的有病的機率大約是多少？',
        options: ['大約 99%', '大約 50%', '大約 9%', '大約 0.1%'], answer: 2,
        why: [
          '99% 是有病的人驗出陽性的機率，條件倒過來了。',
          '50% 是一百人有一人得病時的答案。病越少見，陽性裡的誤判佔得越多。',
          '十萬人裡有病 100 人，99 人陽性；沒病 99900 人，999 人被誤判。$\\dfrac{99}{99 + 999} \\approx 0.09$。',
          '0.1% 是還沒驗之前的機率。驗出陽性之後，機率已經高了很多。',
        ] },
      { prompt: '信箱裡有 20% 是垃圾信。垃圾信有 60% 會出現「免費」，正常信有 5% 會出現「免費」。一封信裡有「免費」，它是垃圾信的機率是多少？',
        options: ['$0.6$', '$0.12$', '$0.92$', '$0.75$'], answer: 3,
        why: [
          '0.6 是「垃圾信裡出現免費」的機率，條件倒過來了。',
          '0.12 是「是垃圾信而且有免費」佔全部信的比例，還沒有除以「有免費」的信。',
          '這是沒有考慮垃圾信只佔 20% 的算法：$\\dfrac{0.6}{0.6 + 0.05}$。',
          '垃圾信又有免費：$0.2 \\times 0.6 = 0.12$；正常信卻有免費：$0.8 \\times 0.05 = 0.04$。$\\dfrac{0.12}{0.12 + 0.04} = 0.75$。',
        ] },
      { prompt: '同一種檢驗，下面哪一種情況，陽性的結果最可信？',
        options: ['給所有人做，不管有沒有症狀', '只給已經有症狀、醫師覺得可能得病的人做', '給完全沒有風險的人做', '可信的程度都一樣，因為是同一種檢驗'], answer: 1,
        why: [
          '所有人裡得病的很少，陽性裡會混進很多誤判。',
          '有症狀的人裡，本來得病的比例就高（事前機率高），陽性裡真的有病的比例也跟著高。',
          '事前機率越低，陽性越可能是誤判。',
          '檢驗一樣，但事後機率還要看事前機率，不同的族群答案不同。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 貝氏定理：prior 是事前機率，hit 是有病的人驗出陽性的機率，miss 是沒病的人被誤判的機率 */
double posterior(double prior, double hit, double miss) {
    double sick_and_positive = hit * prior;
    double well_and_positive = miss * (1 - prior);
    return sick_and_positive / (sick_and_positive + well_and_positive);
}

int main(void) {
    double priors[] = {0.001, 0.01, 0.1};
    /* 同一種檢驗，病越少見，陽性的人真的有病的機率越低 */
    for (int i = 0; i < 3; i++) {
        printf("prior %.3f: %.3f\\n", priors[i], posterior(priors[i], 0.99, 0.01));
    }
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <initializer_list>

// 貝氏定理：prior 是事前機率，hit 是有病的人驗出陽性的機率，miss 是沒病的人被誤判的機率
double posterior(double prior, double hit, double miss) {
    double sick_and_positive = hit * prior;
    double well_and_positive = miss * (1 - prior);
    return sick_and_positive / (sick_and_positive + well_and_positive);
}

int main() {
    // 同一種檢驗，病越少見，陽性的人真的有病的機率越低
    for (double prior : {0.001, 0.01, 0.1}) {
        std::printf("prior %.3f: %.3f\\n", prior, posterior(prior, 0.99, 0.01));
    }
}
`,
      java: `public class Main {
    // 貝氏定理：prior 是事前機率，hit 是有病的人驗出陽性的機率，miss 是沒病的人被誤判的機率
    static double posterior(double prior, double hit, double miss) {
        double sickAndPositive = hit * prior;
        double wellAndPositive = miss * (1 - prior);
        return sickAndPositive / (sickAndPositive + wellAndPositive);
    }

    public static void main(String[] args) {
        double[] priors = {0.001, 0.01, 0.1};
        // 同一種檢驗，病越少見，陽性的人真的有病的機率越低
        for (double prior : priors) {
            System.out.printf("prior %.3f: %.3f%n", prior, posterior(prior, 0.99, 0.01));
        }
    }
}
`,
      python: `def posterior(prior, hit, miss):
    """貝氏定理：prior 是事前機率，hit 是有病的人驗出陽性的機率，miss 是沒病的人被誤判的機率"""
    sick_and_positive = hit * prior
    well_and_positive = miss * (1 - prior)
    return sick_and_positive / (sick_and_positive + well_and_positive)


# 同一種檢驗，病越少見，陽性的人真的有病的機率越低
for prior in (0.001, 0.01, 0.1):
    print(f"prior {prior:.3f}: {posterior(prior, 0.99, 0.01):.3f}")
`,
      output: 'prior 0.001: 0.090\nprior 0.010: 0.500\nprior 0.100: 0.917',
    },
    uses: [
      '健康檢查：大規模篩檢驗出陽性，通常會安排第二種檢查來確認，不會直接下診斷。原因就是這一頁：對象是所有人的時候，陽性裡有不少是誤判。',
      '抓壞事的系統：信用卡盜刷偵測、機場安檢、抄襲比對，要找的東西都很少見。就算系統很準，被它攔下來的大多數還是沒有問題的人，所以後面一定要有人工複查。',
      { text: '垃圾信過濾：先有「垃圾信佔多少」的事前機率，每看到一個線索（有沒有「免費」、寄件人認不認識）就更新一次。', see: 'ai_intro/uncertainty' },
      '機器學習：很多方法都是「先有一個看法，再用資料修正」。單純貝氏分類器（naive Bayes classifier）直接用這條公式分類文章；更一般的貝氏方法，把模型的參數也當成有事前機率的東西，看過資料之後得到事後機率。',
    ],
    sandbox,
  };

  // 圖：上面一條是十萬人（紅色有病、藍色沒病），下面一條是驗出陽性的人（紅色真的有病、藍色是誤判）。
  // 兩條各自拉滿整個寬度，看的是每一條裡紅藍的比例；人數寫在旁邊
  const COLOR = { sick: '#dc2626', well: '#93c5fd' };
  page.draw = (kit, s) => {
    const c = crowd(s); const W = 320; const H = 210; const LEFT = 16; const WIDTH = 288; const BAR = 34;
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    const bar = (y, title, red, blue, redWord, blueWord) => {
      const split = Math.max(2, WIDTH * red / (red + blue));   // 紅色那一段至少畫 2px，很少的時候才看得到
      kit.svgText(svg, W / 2, y - 14, title, 13);
      add('rect', { x: LEFT, y, width: split, height: BAR, fill: COLOR.sick });
      add('rect', { x: LEFT + split, y, width: WIDTH - split, height: BAR, fill: COLOR.well });
      add('rect', { x: LEFT, y, width: WIDTH, height: BAR, fill: 'none', stroke: kit.INK, 'stroke-width': 1.5 });
      kit.svgText(svg, W / 2, y + BAR + 14, `${redWord} ${red} 人｜${blueWord} ${blue} 人`, 11);
    };
    bar(36, `全部 ${PEOPLE} 人`, c.sick, c.well, '有病', '沒病');
    bar(136, `驗出陽性的 ${c.positive} 人`, c.truePositive, c.falsePositive, '有病', '沒病');
    return svg;
  };

  page.math = { PEOPLE, PREVALENCE, TEST, crowd };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'bayes', page);
})(typeof window !== 'undefined' ? window : globalThis);
