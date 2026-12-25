// classroom/data_mining/anomaly.js — 資料探勘小教室「異常偵測」這一頁：講義內容、自己訂「離平常多遠就警告」的門檻、看抓到幾筆盜刷又誤擋幾筆的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的資料（編出來的示意資料）：過去 12 筆刷卡金額（平均 500 元、標準差 100 元），和 5 筆新的交易（fraud 是盜刷）
  const HISTORY = [350, 350, 400, 450, 450, 500, 500, 550, 550, 600, 650, 650];
  const NEW = [
    { name: '超市', amount: 620, fraud: false }, { name: '加油', amount: 680, fraud: false }, { name: '陌生網站', amount: 720, fraud: true },
    { name: '聚餐', amount: 820, fraud: false }, { name: '國外網站', amount: 1500, fraud: true },
  ];
  const LIMITS = [1, 2, 3, 4];   // 門檻：離平均超過幾個標準差就警告
  const mean = (list) => list.reduce((sum, v) => sum + v, 0) / list.length;
  const deviation = (list) => { const center = mean(list); return Math.sqrt(mean(list.map(v => (v - center) ** 2))); };
  const MEAN = mean(HISTORY); const SD = deviation(HISTORY);
  const score = (amount) => Math.abs(amount - MEAN) / SD;   // 離平常幾個標準差（z 分數的絕對值）
  // 用這個門檻：抓到幾筆盜刷、漏掉幾筆、誤擋了幾筆其實是本人刷的
  const judge = (limit) => {
    const flagged = NEW.filter(t => score(t.amount) > limit);
    return { flagged, caught: flagged.filter(t => t.fraud).length, missed: NEW.filter(t => t.fraud).length - flagged.filter(t => t.fraud).length, alarms: flagged.filter(t => !t.fraud).length };
  };
  const num = (v) => String(Math.round(v * 10) / 10);

  const sandbox = {
    hint: '你來替銀行訂門檻：一筆交易離平常超過幾個標準差就先擋下來問。五筆新交易裡，紅色的兩筆其實是盜刷，藍色的三筆是本人刷的。找得到一個門檻，盜刷都抓到、本人刷的都不擋嗎？',
    ops: LIMITS.map(limit => ({ op: ['limit', limit], label: `超過 ${limit} 個標準差` })),
    init: () => ({ limit: 2 }),
    apply(s, op) { return { limit: op === 'start' ? 2 : op[1] }; },
    label(op, s) {
      const { caught, missed, alarms } = judge(s.limit); const honest = NEW.filter(t => !t.fraud).length;
      return `門檻 ${s.limit} 個標準差：超過 ${MEAN + s.limit * SD} 元就警告\n盜刷 ${caught + missed} 筆：抓到 ${caught} 筆，漏掉 ${missed} 筆\n本人刷的 ${honest} 筆：誤擋 ${alarms} 筆`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '半夜三點，你的信用卡在國外的網站刷了一筆。幾秒鐘之後，銀行的簡訊就來了：「這是您本人的消費嗎？」銀行每天有幾百萬筆交易，不可能有人一筆一筆盯著看。它怎麼知道這一筆不對勁？',
    summary: '因為它記得你平常的樣子：平常刷多少、在哪裡刷、幾點刷。每來一筆新的交易，就量它離「平常的你」有多遠，太遠的先擋下來問。它並不知道那是不是盜刷，只知道「這不像你」。多遠才算太遠是銀行自己訂的：訂得鬆，小額的試刷會溜過去；訂得緊，你難得請朋友吃一頓飯也會被擋。沒有一個門檻兩邊都顧得到，只能選一邊多擔一點。下次接到銀行的確認簡訊，雖然有點煩，可以知道那是系統選了「寧可多問一次」。',
    review: [
      '第 2 頁把離群值當成算平均之前要小心的麻煩。這一頁反過來：那個跟大家都不一樣的，就是我們要找的東西。',
      '先想想看：你過去刷卡的金額大多在 350 到 650 元之間，平均 500 元。現在來了五筆：620、680、720、820、1500 元。哪幾筆你會覺得「不太對」？你是怎麼判斷的？1500 很明顯，那 720 和 820 呢？',
      { quote: '這一頁要學會的事：先從過去的資料知道「平常」是什麼樣子，再量新的一筆離平常有多遠，太遠的就標出來。多遠才算太遠是自己訂的：訂鬆了會漏掉，訂緊了會誤報。' },
    ],
    frames: [['limit', 1], ['limit', 2], ['limit', 3], ['limit', 4]],
    concept: [
      { text: '異常偵測（anomaly detection）要找的，是跟大多數資料很不一樣的那幾筆，也叫離群值偵測（outlier detection）。盜刷、機器快要故障、有人入侵網路，共同點都是「平常不會這樣」。', see: 'data_quality' },
      '不管用哪一種方法，做的都是兩件事。第一，用過去的資料描述「正常」是什麼樣子。第二，替新來的每一筆算一個分數，表示它離正常有多遠；分數超過門檻的就標出來。',
      { text: '只有一個數字的時候，最常用的分數是「離平均幾個標準差」：$z = \\dfrac{x - \\text{平均}}{\\text{標準差}}$。平均 500、標準差 100 的時候，820 元是 3.2 個標準差。資料如果大致是常態分布，超過 3 個標準差的不到千分之三，所以「3 個標準差」是很常見的門檻。', see: ['probability/variance', 'probability/normal'] },
      { text: '實際上不會只看金額，還有時間、地點、商店的種類。把每一筆交易當成一個點，「正常」就是點聚在一起的那幾團；離每一團都很遠的點，就是異常。量遠近用的是相似度那一頁的距離，找出那幾團用的是分群。', see: ['similarity', 'kmeans'] },
      '門檻是一個取捨。沒事卻發出警告叫誤報（false alarm），有事卻沒抓到叫漏報（miss）。門檻訂得鬆，漏報多；訂得緊，誤報多。哪一種比較不能接受，要看後果：漏掉一筆盜刷是賠錢，誤擋一筆是客人被打擾，兩邊的代價不一樣大。',
      '異常本來就很少。一萬筆交易裡可能只有幾筆盜刷，一個什麼都不做、每一筆都說「正常」的系統，答對的比例也超過 99.9%。所以評估異常偵測不能只看「答對幾成」，要分開看抓到多少、誤擋多少。後面講評估的那一頁會再回來談。',
      '「平常」會變。你搬了家、換了工作、出國旅行，消費的樣子就不一樣了。描述正常的那份資料要一直更新，不然系統會把新的日常當成異常。',
    ],
    traps: [
      { wrong: '被標成異常的，就是有問題的', right: '異常只表示「不尋常」。聚餐刷了 820 元很不尋常，但那是本人。標出來之後，還要有人或別的規則來確認。' },
      { wrong: '門檻訂得越嚴越安全', right: '訂得太嚴，警告多到大家開始不理它，或是乾脆關掉。一個天天誤報的警報器，等於沒有警報器。' },
      { wrong: '偵測器的正確率有 99.9%，表示它很厲害', right: '異常只佔萬分之幾的時候，全部說「正常」也有 99.9% 以上。要看的是：真的異常抓到了幾成，被它標出來的又有幾成是真的。' },
      { wrong: '沒有超過門檻的，就一定沒問題', right: '知道有門檻的人會躲在門檻底下：先用小額試刷，或是一點一點慢慢來。所以實際的系統會同時看很多條線索。' },
      { wrong: '「正常」是什麼樣子，學一次就可以一直用', right: '人的習慣會變，機器會老化，季節會換。用舊的「正常」去量現在的資料，誤報會越來越多。' },
    ],
    examples: [
      { title: '例題 1：過去的刷卡金額平均 500 元、標準差 100 元。820 元和 720 元各離平常幾個標準差？',
        steps: [
          { line: '$\\dfrac{820 - 500}{100} = 3.2$', why: '比平均多 320 元，一個標準差是 100 元。' },
          { line: '$\\dfrac{720 - 500}{100} = 2.2$', why: '比平均多 220 元。' },
        ],
        answer: '820 元是 3.2 個標準差，720 元是 2.2 個標準差。' },
      { title: '例題 2：五筆新交易是 620、680、720、820、1500 元，其中 720 和 1500 是盜刷。門檻訂在 2 個標準差，結果如何？',
        steps: [
          { line: '門檻金額：$500 + 2 \\times 100 = 700$', why: '超過 700 元的會被警告。' },
          { line: '被警告的：720、820、1500', why: '這三筆超過 700 元；620 和 680 通過。' },
          { line: '抓到 2 筆盜刷，漏掉 0 筆，誤擋 1 筆', why: '720 和 1500 是盜刷，都抓到了；820 是本人聚餐，被誤擋。' },
        ],
        answer: '兩筆盜刷都抓到，代價是聚餐那一筆被擋下來多問一次。' },
      { title: '例題 3：一萬筆交易裡有 5 筆盜刷。一個系統不管什麼交易都說「正常」，它答對的比例是多少？抓到幾筆盜刷？',
        steps: [
          { line: '答對的：$10000 - 5 = 9995$ 筆', why: '正常的 9995 筆它都說對了，5 筆盜刷說錯。' },
          { line: '$\\dfrac{9995}{10000} = 99.95\\%$', why: '答對的比例。' },
          { line: '抓到的盜刷：$0$ 筆', why: '它從來不發警告。' },
        ],
        answer: '答對 99.95%，一筆盜刷都沒抓到。所以異常偵測不能只看答對的比例。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣五筆交易（超市 620、加油 680、陌生網站 720、聚餐 820、國外網站 1500），門檻改成 3 個標準差。哪幾筆會被警告？',
        options: ['聚餐 820 和國外網站 1500', '只有國外網站 1500', '陌生網站 720、聚餐 820、國外網站 1500', '五筆都會'], answer: 0,
        why: [
          '門檻是 500 + 3 × 100 = 800 元。超過的只有 820 和 1500。盜刷的 720 溜過去了，本人的聚餐反而被擋。',
          '820 元是 3.2 個標準差，也超過 3。',
          '720 元是 2.2 個標準差，沒有超過 3。這是門檻 2 的結果。',
          '這是門檻 1 的結果：超過 600 元的全部被擋。',
        ] },
      { prompt: '某一科的考試平均 60 分、標準差 10 分。有一次你考了 95 分，離平均幾個標準差？',
        options: ['1.5', '2.5', '3.5', '35'], answer: 2,
        why: [
          '1.5 個標準差是 75 分。',
          '2.5 個標準差是 85 分。',
          '(95 − 60) ÷ 10 = 3.5。',
          '35 是差了幾分，還要除以標準差。',
        ] },
      { prompt: '廚房的火災警報器太敏感，每次煎魚就響，最後住戶把它的電池拔掉了。這個故事在說哪一件事？',
        options: ['誤報太多，大家就不再理會警告', '漏報太多，所以沒有人相信它', '警報器的正確率太低', '門檻應該再訂嚴一點'], answer: 0,
        why: [
          '沒有火卻一直響是誤報。誤報多到被關掉，真的失火時就沒有警報了。',
          '漏報是有火卻沒響；這裡的問題剛好相反。',
          '它其實每次失火都會響，問題在沒失火時也響。',
          '已經太嚴了。再訂嚴只會響得更頻繁。',
        ] },
    ],
    code: {
      c: `#include <math.h>
#include <stdio.h>

int main(void) {
    double history[12] = {350, 350, 400, 450, 450, 500, 500, 550, 550, 600, 650, 650};
    const char *names[5] = {"supermarket", "gas", "unknown site", "dinner", "overseas site"};
    double amounts[5] = {620, 680, 720, 820, 1500};
    int fraud[5] = {0, 0, 1, 0, 1};   /* 1 表示這一筆其實是盜刷 */

    /* 先從過去的資料算出「平常」：平均和標準差 */
    double mean = 0, spread = 0;
    for (int i = 0; i < 12; i++) mean += history[i] / 12;
    for (int i = 0; i < 12; i++) spread += (history[i] - mean) * (history[i] - mean) / 12;
    double sd = sqrt(spread);
    printf("mean %.1f, sd %.1f\\n", mean, sd);

    /* 每一筆新交易離平常幾個標準差 */
    for (int i = 0; i < 5; i++) {
        printf("%s %.0f: z %.1f\\n", names[i], amounts[i], (amounts[i] - mean) / sd);
    }

    /* 門檻訂在 2 個和 3 個標準差，各抓到幾筆盜刷、誤擋幾筆 */
    for (int limit = 2; limit <= 3; limit++) {
        int caught = 0, alarms = 0;
        for (int i = 0; i < 5; i++) {
            if ((amounts[i] - mean) / sd > limit) {
                if (fraud[i]) caught++; else alarms++;
            }
        }
        printf("threshold %d: caught %d, false alarms %d\\n", limit, caught, alarms);
    }
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <string>
#include <vector>

int main() {
    std::vector<double> history = {350, 350, 400, 450, 450, 500, 500, 550, 550, 600, 650, 650};
    std::vector<std::string> names = {"supermarket", "gas", "unknown site", "dinner", "overseas site"};
    std::vector<double> amounts = {620, 680, 720, 820, 1500};
    std::vector<bool> fraud = {false, false, true, false, true};   // true 表示這一筆其實是盜刷

    // 先從過去的資料算出「平常」：平均和標準差
    double mean = 0, spread = 0;
    for (double value : history) mean += value / history.size();
    for (double value : history) spread += (value - mean) * (value - mean) / history.size();
    double sd = std::sqrt(spread);
    std::printf("mean %.1f, sd %.1f\\n", mean, sd);

    // 每一筆新交易離平常幾個標準差
    for (size_t i = 0; i < amounts.size(); i++) {
        std::printf("%s %.0f: z %.1f\\n", names[i].c_str(), amounts[i], (amounts[i] - mean) / sd);
    }

    // 門檻訂在 2 個和 3 個標準差，各抓到幾筆盜刷、誤擋幾筆
    for (int limit = 2; limit <= 3; limit++) {
        int caught = 0, alarms = 0;
        for (size_t i = 0; i < amounts.size(); i++) {
            if ((amounts[i] - mean) / sd > limit) {
                if (fraud[i]) caught++; else alarms++;
            }
        }
        std::printf("threshold %d: caught %d, false alarms %d\\n", limit, caught, alarms);
    }
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        double[] history = {350, 350, 400, 450, 450, 500, 500, 550, 550, 600, 650, 650};
        String[] names = {"supermarket", "gas", "unknown site", "dinner", "overseas site"};
        double[] amounts = {620, 680, 720, 820, 1500};
        boolean[] fraud = {false, false, true, false, true};   // true 表示這一筆其實是盜刷

        // 先從過去的資料算出「平常」：平均和標準差
        double mean = 0, spread = 0;
        for (double value : history) mean += value / history.length;
        for (double value : history) spread += (value - mean) * (value - mean) / history.length;
        double sd = Math.sqrt(spread);
        System.out.printf("mean %.1f, sd %.1f%n", mean, sd);

        // 每一筆新交易離平常幾個標準差
        for (int i = 0; i < amounts.length; i++) {
            System.out.printf("%s %.0f: z %.1f%n", names[i], amounts[i], (amounts[i] - mean) / sd);
        }

        // 門檻訂在 2 個和 3 個標準差，各抓到幾筆盜刷、誤擋幾筆
        for (int limit = 2; limit <= 3; limit++) {
            int caught = 0, alarms = 0;
            for (int i = 0; i < amounts.length; i++) {
                if ((amounts[i] - mean) / sd > limit) {
                    if (fraud[i]) caught++; else alarms++;
                }
            }
            System.out.println("threshold " + limit + ": caught " + caught + ", false alarms " + alarms);
        }
    }
}
`,
      python: `import math

history = [350, 350, 400, 450, 450, 500, 500, 550, 550, 600, 650, 650]
# 五筆新交易：名稱、金額、是不是盜刷
new = [("supermarket", 620, False), ("gas", 680, False), ("unknown site", 720, True),
       ("dinner", 820, False), ("overseas site", 1500, True)]

# 先從過去的資料算出「平常」：平均和標準差
mean = sum(history) / len(history)
sd = math.sqrt(sum((value - mean) ** 2 for value in history) / len(history))
print(f"mean {mean:.1f}, sd {sd:.1f}")

# 每一筆新交易離平常幾個標準差
for name, amount, _ in new:
    print(f"{name} {amount}: z {(amount - mean) / sd:.1f}")

# 門檻訂在 2 個和 3 個標準差，各抓到幾筆盜刷、誤擋幾筆
for limit in (2, 3):
    flagged = [fraud for _, amount, fraud in new if (amount - mean) / sd > limit]
    print(f"threshold {limit}: caught {flagged.count(True)}, false alarms {flagged.count(False)}")
`,
      output: 'mean 500.0, sd 100.0\nsupermarket 620: z 1.2\ngas 680: z 1.8\nunknown site 720: z 2.2\ndinner 820: z 3.2\noverseas site 1500: z 10.0\nthreshold 2: caught 2, false alarms 1\nthreshold 3: caught 1, false alarms 1',
    },
    uses: [
      '信用卡和行動支付：每一筆交易在幾百毫秒內被打一個分數，分數太高就先擋下來，或是傳簡訊確認。',
      '工廠的機器和電梯：感測器的溫度、震動、聲音跟平常不一樣，在真的壞掉之前先安排檢修。',
      '網路和資訊安全：半夜突然有大量的登入失敗、一台電腦突然往外傳很多資料，都是值得查的異常。',
      '醫療：心電圖裡跟平常不一樣的那幾下、檢驗數值突然的變化，先標出來請醫師看。',
    ],
    sandbox,
  };

  const SELF_INK = '#2563eb'; const FRAUD_INK = '#d1242f';   // 本人刷的是藍色，盜刷是紅色
  // 圖：五筆新交易各一列，橫條的長度是「離平常幾個標準差」（最長畫到 6.5 個）；直的虛線是門檻，超過的那一列右邊寫「警告」
  page.draw = (kit, s) => {
    const W = 320; const ROW = 26; const TOP = 28; const LEFT = 112; const PER = 23; const CAP = 6.5; const H = TOP + NEW.length * ROW + 46;
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    const write = (x, y, words, size, anchor, color) => { const t = kit.svgText(svg, x, y, words, size); if (anchor) t.setAttribute('text-anchor', anchor); if (color) t.style.fill = color; return t; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    write(8, 15, `平常：平均 ${MEAN} 元、標準差 ${SD} 元`, 11, 'start');
    NEW.forEach((t, k) => {
      const y = TOP + k * ROW; const z = score(t.amount); const flagged = z > s.limit; const color = t.fraud ? FRAUD_INK : SELF_INK;
      write(8, y + 11, `${t.name} ${t.amount}`, 11, 'start');
      add('rect', { x: LEFT, y: y + 3, width: Math.min(z, CAP) * PER, height: 16, rx: 3, fill: color, opacity: 0.85 });
      if (z > CAP) write(LEFT + CAP * PER - 6, y + 11, '…', 11, 'end', '#fff');   // 太長的畫不完
      write(W - 8, y + 11, flagged ? '警告' : '通過', 11, 'end', flagged ? FRAUD_INK : '#646a77');
    });
    const lineX = LEFT + s.limit * PER;
    add('line', { x1: lineX, y1: TOP - 4, x2: lineX, y2: TOP + NEW.length * ROW, stroke: kit.INK, 'stroke-width': 1.6, 'stroke-dasharray': '4 3' });
    write(lineX, TOP + NEW.length * ROW + 9, `門檻 ${s.limit}`, 10);
    // 圖例
    add('rect', { x: 8, y: H - 20, width: 12, height: 12, rx: 2, fill: SELF_INK }); write(26, H - 14, '本人刷的', 11, 'start');
    add('rect', { x: 96, y: H - 20, width: 12, height: 12, rx: 2, fill: FRAUD_INK }); write(114, H - 14, '其實是盜刷', 11, 'start');
    return svg;
  };

  page.math = { HISTORY, NEW, LIMITS, MEAN, SD, score, judge };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'anomaly', page);
})(typeof window !== 'undefined' ? window : globalThis);
