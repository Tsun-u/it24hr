// classroom/probability/likelihood.js — 機率統計小教室「最大概似估計」這一頁：講義內容、換不同的猜測看「丟出眼前這批資料的機率」哪裡最大的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 兩批資料：丟 tosses 次、出現 heads 次正面。正面的比例一樣是七成
  const DATA = { d10: { name: '丟 10 次、7 次正面', tosses: 10, heads: 7 }, d100: { name: '丟 100 次、70 次正面', tosses: 100, heads: 70 } };
  const GUESSES = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];   // 可以猜的正面機率
  const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i += 1) c = c * (n - i) / (i + 1); return c; };
  // 概似：如果正面的機率是 p，丟出這批資料的機率
  const likelihood = (data, p) => { const { tosses, heads } = DATA[data]; return choose(tosses, heads) * p ** heads * (1 - p) ** (tosses - heads); };
  const best = (data) => DATA[data].heads / DATA[data].tosses;   // 讓概似最大的 p：正面的比例
  const num = (n) => (n < 0.001 ? n.toExponential(1).replace('e-', ' × 10 的 −') + ' 次方' : String(Number(n.toFixed(3)) + 0));

  const sandbox = {
    hint: '按「猜大一點」「猜小一點」，看哪一個猜測最能解釋丟出來的結果；再換成丟 100 次的資料。',
    ops: [{ op: 'higher', label: '猜大一點' }, { op: 'lower', label: '猜小一點' }, ...Object.entries(DATA).map(([op, { name }]) => ({ op, label: name }))],
    errors: { edge: '可以猜的範圍是 0.1 到 0.9。' },
    init: () => ({ data: 'd10', guess: 4 }),
    apply(state, op) {
      const s = { data: state.data, guess: state.guess };
      if (op === 'start') return { data: 'd10', guess: 4 };
      if (DATA[op]) return { ...s, data: op };
      const next = s.guess + (op === 'higher' ? 1 : -1);
      return GUESSES[next] === undefined ? { ...s, error: 'edge' } : { ...s, guess: next };
    },
    label(op, s) {
      const p = GUESSES[s.guess]; const { tosses, heads } = DATA[s.data]; const top = best(s.data);
      return `猜正面的機率是 ${p}\n這種硬幣丟 ${tosses} 次出現 ${heads} 次正面的機率：${num(likelihood(s.data, p))}\n${p === top ? '這是所有猜測裡最大的' : `猜 ${top} 的時候最大：${num(likelihood(s.data, top))}`}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '撿到一枚形狀不太規則的硬幣，不知道它公不公平。丟了 10 次，出現 7 次正面。這枚硬幣出現正面的機率，你會猜多少？為什麼是那個數字，不是 0.6 或 0.8？',
    summary: '大多數人會猜 0.7，這個直覺背後有一個可以算的理由：把每一種猜測都拿來問「如果真的是這樣，丟出 7 正 3 反的機率有多大」。猜 0.5 的話是 0.117，猜 0.6 是 0.215，猜 0.7 是 0.267，猜 0.8 又降到 0.201。0.7 最能解釋眼前的資料，所以選它。這個做法叫最大概似估計：在所有可能的設定裡，挑出讓「手上這批資料」最可能出現的那一個。機器學習的訓練做的是同一件事，只是要調的數字從一個變成幾百萬個。這門課從「硬幣沒有記憶」走到這裡；下次聽到模型是「從資料學出來的」，你知道它在找的是：哪一組設定，最能解釋這些資料。',
    review: [
      { text: '二項分布那一頁是「已經知道正面的機率 p，算丟出某個結果的機率」：知道規則，算資料。', see: 'binomial' },
      { text: '假設檢定那一頁是「先假設 p = 0.5，看資料跟它合不合」：拿一個指定的規則去對資料。', see: 'hypothesis_test' },
      '先想想看：現在沒有人指定 p 是多少，只有資料（10 次裡 7 次正面）。如果把 p = 0.5、0.6、0.7、0.8 都拿來試，各自算「丟出 7 正 3 反」的機率，哪一個會最大？「最大」的那一個，憑什麼就是比較好的猜測？',
      { quote: '這一頁要學會的事：資料固定、把規則當成可以調的，看哪一個規則讓這批資料出現的機率最大。這個機率叫概似，挑最大的那個叫最大概似估計。' },
    ],
    frames: ['start', 'higher', 'higher', 'higher', 'd100', 'lower'],
    concept: [
      '同一條式子可以從兩個方向讀。$P(\\text{資料} \\mid p)$：固定 $p$，問各種資料出現的機率，這是前面一直在算的機率。反過來，資料已經在手上了，把它固定住、改讓 $p$ 變動，同一個式子就叫概似（likelihood），寫成 $L(p)$。丟 10 次出現 7 次正面的概似是 $L(p) = C^{10}_7\\, p^7 (1 - p)^3$。',
      '概似不是「$p$ 的機率」。把 $L(p)$ 對所有的 $p$ 加起來不會是 1，$L(0.7) = 0.267$ 也不是說「$p$ 是 0.7 的機率有 26.7%」。它的用法是互相比較：$L(0.7)$ 比 $L(0.5)$ 大，表示 0.7 比 0.5 更能解釋這批資料。',
      '讓概似最大的那個參數，叫最大概似估計（maximum likelihood estimation，常簡寫成 MLE），寫成 $\\hat{p}$。它回答的問題是：哪一個設定，最可能丟出我們實際看到的東西？',
      { text: '找最大值可以用微分。概似是一長串相乘，先取對數把相乘變成相加，叫對數概似：$\\ln L(p) = 7 \\ln p + 3 \\ln(1 - p) + \\text{常數}$。對數是一路遞增的函數，所以 $L$ 最大的地方，$\\ln L$ 也最大。對 $p$ 微分得 $\\dfrac{7}{p} - \\dfrac{3}{1 - p}$，讓它等於 0，解出 $p = 0.7$。', see: 'calculus/extrema' },
      '一般的結論很直覺：成功機率的最大概似估計，就是樣本裡成功的比例；常態分布平均的最大概似估計，就是樣本的平均。前幾頁用樣本的比例、樣本的平均去估母體，背後的理由可以這樣說清楚。',
      { text: '資料越多，概似的山峰越尖，旁邊的猜測被排除得越乾淨。資料很少的時候山峰很寬，最大概似估計也可能很離譜：丟 2 次都是正面，它會說「正面的機率是 1」。這時候可以像貝氏定理那樣，把事前的看法也算進去。', see: 'bayes' },
    ],
    traps: [
      { wrong: '概似就是機率，所以 $L(0.7) = 0.267$ 代表 $p$ 是 0.7 的機率是 26.7%', right: '0.267 是「如果 $p$ 真的是 0.7，丟出 7 正 3 反的機率」。它是關於資料的機率，不是關於 $p$ 的。概似只能拿來比較不同的 $p$ 誰比較能解釋資料。' },
      { wrong: '最大概似估計算出 0.7，硬幣真正的機率就是 0.7', right: '它只是「最能解釋這 10 次」的猜測。真正的機率可能是 0.6 或 0.75；要知道可能差多少，得靠信賴區間，或是丟更多次。' },
      { wrong: '最大的概似只有 0.267（丟 100 次的時候更只有 0.087），表示估得很不準', right: '概似的大小本身不重要，重要的是跟別的猜測比。丟的次數越多，每一種特定的結果機率都越小，但山峰反而越尖、估得越準。' },
      { wrong: '取對數之後找到的最大值，位置會跟原本的不一樣', right: '對數是遞增的：原本比較大的，取對數之後還是比較大。所以最大值出現在同一個 $p$，只是式子好算很多。' },
      { wrong: '丟 3 次全是正面，所以這枚硬幣一定只會出現正面', right: '最大概似估計確實是 1，但公平的硬幣丟 3 次全正面的機率也有八分之一。資料太少的時候，不能只看哪一個猜測「最」能解釋資料。' },
    ],
    examples: [
      { title: '例題 1：開頭的硬幣。丟 10 次出現 7 次正面。比較 $p = 0.5$、$0.7$、$0.9$ 三種猜測的概似。',
        steps: [
          { line: '$L(p) = C^{10}_7\\, p^7 (1 - p)^3 = 120\\, p^7 (1 - p)^3$', why: '如果正面的機率是 $p$，丟出 7 正 3 反的機率（二項分布）。' },
          { line: '$L(0.5) = 120 \\times 0.5^{10} \\approx 0.117$', why: '公平的硬幣丟出這個結果的機率。' },
          { line: '$L(0.7) = 120 \\times 0.7^7 \\times 0.3^3 \\approx 0.267$', why: '七成正面的硬幣。' },
          { line: '$L(0.9) = 120 \\times 0.9^7 \\times 0.1^3 \\approx 0.057$', why: '九成正面的硬幣：很難丟出 3 次反面，所以概似很小。' },
        ],
        answer: '0.7 的概似最大。在這三個猜測裡，它最能解釋「7 正 3 反」。' },
      { title: '例題 2：用微分直接找最大值。求讓 $L(p) = 120\\, p^7 (1 - p)^3$ 最大的 $p$。',
        steps: [
          { line: '$\\ln L(p) = \\ln 120 + 7 \\ln p + 3 \\ln(1 - p)$', why: '先取對數，把相乘變成相加。' },
          { line: '$\\dfrac{d}{dp} \\ln L(p) = \\dfrac{7}{p} - \\dfrac{3}{1 - p}$', why: '$\\ln p$ 的導數是 $\\dfrac{1}{p}$；$\\ln(1 - p)$ 用連鎖律，多一個負號。' },
          { line: '$\\dfrac{7}{p} = \\dfrac{3}{1 - p} \\ \\Rightarrow\\ 7(1 - p) = 3p \\ \\Rightarrow\\ p = 0.7$', why: '讓導數等於 0，解出來。' },
        ],
        answer: '$\\hat{p} = 0.7$，剛好是正面的比例 $\\dfrac{7}{10}$。不用一個一個試。' },
      { title: '例題 3：變化。同樣是七成正面，丟 10 次（7 次正面）和丟 100 次（70 次正面），「猜 0.6」跟「猜 0.7」的概似各差幾倍？',
        steps: [
          { line: '丟 10 次：$\\dfrac{L(0.6)}{L(0.7)} \\approx \\dfrac{0.215}{0.267} \\approx 0.81$', why: '只有 10 次的時候，猜 0.6 的概似還有猜 0.7 的八成，兩個猜測差不多一樣合理。' },
          { line: '丟 100 次：$\\dfrac{L(0.6)}{L(0.7)} \\approx \\dfrac{0.0100}{0.0868} \\approx 0.12$', why: '丟了 100 次之後，猜 0.6 的概似只剩一成多。' },
        ],
        answer: '10 次的時候差不到兩成，100 次的時候差了八倍多。最大概似估計一樣是 0.7，但資料越多，旁邊的猜測越站不住腳。' },
      { title: '例題 4：反過來問。另一枚硬幣丟了 20 次，算出來的最大概似估計是 0.25。它出現了幾次正面？',
        steps: [
          { line: '$\\hat{p} = \\dfrac{\\text{正面的次數}}{20} = 0.25$', why: '成功機率的最大概似估計就是成功的比例。' },
          { line: '正面的次數 $= 20 \\times 0.25 = 5$', why: '乘回去。' },
        ],
        answer: '5 次。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同一枚硬幣再丟一輪：這次丟 20 次，出現 12 次正面。只看這一輪的資料，正面機率的最大概似估計是多少？',
        options: ['$0.5$，因為硬幣應該是公平的', '$0.7$，跟上一輪一樣', '$0.6$', '$0.12$'], answer: 2,
        why: [
          '最大概似估計只看資料，不先假設硬幣公平。',
          '題目說只看這一輪的資料。這一輪的比例不是七成。',
          '最大概似估計是成功的比例：$\\dfrac{12}{20} = 0.6$。',
          '0.12 是把 12 次直接當成小數了。要除以丟的次數。',
        ] },
      { prompt: '丟 10 次出現 7 次正面，算出 $L(0.7) \\approx 0.267$。這個 0.267 是什麼意思？',
        options: ['正面的機率是 0.7 的可能性有 26.7%', '如果正面的機率真的是 0.7，丟 10 次剛好出現 7 次正面的機率', '下一次丟出正面的機率', '這枚硬幣不公平的機率'], answer: 1,
        why: [
          '概似不是「$p$ 的機率」。它是關於資料的機率。',
          '概似就是把二項分布的式子，換成固定資料、看不同的 $p$。',
          '依照這個估計，下一次丟出正面的機率是 0.7，不是 0.267。',
          '概似沒有在回答硬幣公不公平，那是假設檢定在做的事。',
        ] },
      { prompt: '找最大概似估計的時候，為什麼常常先把概似取對數？',
        options: ['取對數之後答案會更準確', '因為概似一定是負的', '取對數會讓最大值移到比較好算的位置', '相乘變成相加，比較好微分，而且最大值出現的位置不變'], answer: 3,
        why: [
          '取對數不會改變估計的結果，只是好算。',
          '概似是機率，介於 0 和 1 之間，不是負的（取了對數之後才是負的）。',
          '最大值的位置不會動，這正是可以放心取對數的原因。',
          '很多筆資料的概似是一長串相乘，取對數之後變成相加，逐項微分就好；對數是遞增的，最大值的位置不變。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

/* 對數概似：正面的機率是 p 的時候，丟 10 次出現 7 次正面的機率取對數（省略跟 p 無關的常數） */
double log_likelihood(double p) {
    return 7 * log(p) + 3 * log(1 - p);
}

int main(void) {
    double best = 0.01;
    /* 從 0.01 到 0.99 一個一個試，記下對數概似最大的那一個 */
    for (int i = 1; i <= 99; i++) {
        double p = i / 100.0;
        if (log_likelihood(p) > log_likelihood(best)) {
            best = p;
        }
    }
    printf("best p: %.2f\\n", best);
    /* 概似本身：120 是 10 次裡挑 7 次的組合數 */
    printf("likelihood at 0.5: %.3f\\n", 120 * exp(log_likelihood(0.5)));
    printf("likelihood at 0.7: %.3f\\n", 120 * exp(log_likelihood(0.7)));
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>

// 對數概似：正面的機率是 p 的時候，丟 10 次出現 7 次正面的機率取對數（省略跟 p 無關的常數）
double log_likelihood(double p) {
    return 7 * std::log(p) + 3 * std::log(1 - p);
}

int main() {
    double best = 0.01;
    // 從 0.01 到 0.99 一個一個試，記下對數概似最大的那一個
    for (int i = 1; i <= 99; i++) {
        double p = i / 100.0;
        if (log_likelihood(p) > log_likelihood(best)) {
            best = p;
        }
    }
    std::printf("best p: %.2f\\n", best);
    // 概似本身：120 是 10 次裡挑 7 次的組合數
    std::printf("likelihood at 0.5: %.3f\\n", 120 * std::exp(log_likelihood(0.5)));
    std::printf("likelihood at 0.7: %.3f\\n", 120 * std::exp(log_likelihood(0.7)));
}
`,
      java: `public class Main {
    // 對數概似：正面的機率是 p 的時候，丟 10 次出現 7 次正面的機率取對數（省略跟 p 無關的常數）
    static double logLikelihood(double p) {
        return 7 * Math.log(p) + 3 * Math.log(1 - p);
    }

    public static void main(String[] args) {
        double best = 0.01;
        // 從 0.01 到 0.99 一個一個試，記下對數概似最大的那一個
        for (int i = 1; i <= 99; i++) {
            double p = i / 100.0;
            if (logLikelihood(p) > logLikelihood(best)) {
                best = p;
            }
        }
        System.out.printf("best p: %.2f%n", best);
        // 概似本身：120 是 10 次裡挑 7 次的組合數
        System.out.printf("likelihood at 0.5: %.3f%n", 120 * Math.exp(logLikelihood(0.5)));
        System.out.printf("likelihood at 0.7: %.3f%n", 120 * Math.exp(logLikelihood(0.7)));
    }
}
`,
      python: `import math


def log_likelihood(p):
    """對數概似：正面的機率是 p 的時候，丟 10 次出現 7 次正面的機率取對數（省略跟 p 無關的常數）"""
    return 7 * math.log(p) + 3 * math.log(1 - p)


best = 0.01
# 從 0.01 到 0.99 一個一個試，記下對數概似最大的那一個
for i in range(1, 100):
    p = i / 100
    if log_likelihood(p) > log_likelihood(best):
        best = p

print(f"best p: {best:.2f}")
# 概似本身：120 是 10 次裡挑 7 次的組合數
print(f"likelihood at 0.5: {120 * math.exp(log_likelihood(0.5)):.3f}")
print(f"likelihood at 0.7: {120 * math.exp(log_likelihood(0.7)):.3f}")
`,
      output: 'best p: 0.70\nlikelihood at 0.5: 0.117\nlikelihood at 0.7: 0.267',
    },
    uses: [
      '估計一個比例：網頁按鈕的點擊率、產品的不良率、球員的命中率。用「發生的次數除以總次數」來估，背後的理由就是它讓概似最大。',
      '替資料找最像的分布：量了一百個人的身高，想用一個常態分布來描述。哪一個平均、哪一個標準差最能解釋這一百個數字？用最大概似估計算出來的，就是樣本的平均和標準差。',
      { text: '迴歸直線的另一個讀法：如果假設資料是「一條直線加上常態分布的雜訊」，那麼讓概似最大的直線，剛好就是最小平方法算出來的那一條。', see: 'correlation' },
      '訓練機器學習的模型：模型輸出的是機率（這張圖是貓的機率、下一個字是「的」的機率）。訓練就是調整參數，讓「訓練資料裡實際出現的答案」的概似最大。常聽到的損失函數「交叉熵」，就是把對數概似加上負號；讓它變小，等於讓概似變大。',
    ],
    sandbox,
  };

  // 函數圖：橫軸是猜測的正面機率 p，縱軸是概似（丟出這批資料的機率）。藍色曲線是所有猜測的概似，藍點是現在的猜測，綠色虛線標出最大的地方
  const COLOR = { curve: '#2563eb', best: '#15803d' };
  const TOP = { d10: 0.3, d100: 0.1 };   // 兩批資料的縱軸各畫到多少
  page.draw = (kit, s) => {
    const top = TOP[s.data]; const p = GUESSES[s.guess]; const peak = best(s.data);
    return kit.board({ box: [-0.13, top * 1.06, 1.07, -top * 0.13] }, (board) => {
      const still = { fixed: true, highlight: false };
      board.create('segment', [[peak, 0], [peak, likelihood(s.data, peak)]], { strokeColor: COLOR.best, strokeWidth: 2, dash: 2, ...still });
      board.create('functiongraph', [x => likelihood(s.data, x), 0, 1], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
      board.create('point', [p, likelihood(s.data, p)], { name: '', size: 4.5, color: COLOR.curve, showInfobox: false, ...still });
    });
  };

  page.math = { DATA, GUESSES, choose, likelihood, best };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'likelihood', page);
})(typeof window !== 'undefined' ? window : globalThis);
