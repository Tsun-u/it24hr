// classroom/data_mining/preprocessing.js — 資料探勘小教室「資料前處理」這一頁：講義內容、換收入的單位看「誰跟你最接近」會不會變的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的五個人（編出來的示意資料）：年齡（歲）和年收入（萬元）。你、阿明、老陳是主角，另外兩位決定每一欄的最小值和最大值
  const PEOPLE = { you: { name: '你', age: 28, income: 60 }, ming: { name: '阿明', age: 29, income: 90 }, chen: { name: '老陳', age: 58, income: 61 }, yun: { name: '小芸', age: 20, income: 30 }, boss: { name: '大姐', age: 60, income: 130 } };
  const range = (field) => { const values = Object.values(PEOPLE).map(p => p[field]); return { min: Math.min(...values), max: Math.max(...values) }; };
  // 四種比法：收入用元、萬元、十萬元記（年齡都是歲），或是兩欄都調成 0 到 1
  const MODES = {
    yuan: { label: '收入用元', per: 0.0001 },
    wan: { label: '收入用萬元', per: 1 },
    shiwan: { label: '收入用十萬元', per: 10 },
    scaled: { label: '兩欄都調成 0 到 1' },
  };
  const round = (v) => Math.round(v * 1000) / 1000;
  // 某個人跟「你」的差距：年齡差多少、收入差多少（照這種比法的數字），兩個加起來
  const gap = (mode, who) => {
    const you = PEOPLE.you; const other = PEOPLE[who]; const ages = range('age'); const incomes = range('income');
    const age = mode === 'scaled' ? Math.abs(other.age - you.age) / (ages.max - ages.min) : Math.abs(other.age - you.age);
    const income = mode === 'scaled' ? Math.abs(other.income - you.income) / (incomes.max - incomes.min) : Math.abs(other.income - you.income) / MODES[mode].per;
    return { age: round(age), income: round(income), total: round(age + income) };
  };
  const VERDICT = {
    yuan: '老陳比較近：年齡幾乎沒被算到',
    wan: '一樣近：只換了單位，答案就變了',
    shiwan: '阿明比較近：這次換年齡說了算',
    scaled: '阿明比較近：兩欄一樣重，不看單位',
  };

  const sandbox = {
    hint: '誰跟你的條件最接近，阿明還是老陳？同一份資料，換一種單位記收入，看答案會不會變；最後按「兩欄都調成 0 到 1」。藍色是年齡的差，黃色是收入的差。',
    ops: Object.entries(MODES).map(([op, { label }]) => ({ op, label })),
    init: () => ({ mode: 'yuan' }),
    apply(s, op) { return { mode: op === 'start' ? 'yuan' : op }; },
    label(op, s) {
      const line = (who) => { const g = gap(s.mode, who); return `${PEOPLE[who].name}：年齡 ${g.age} + 收入 ${g.income} = ${g.total}`; };
      return `${line('ming')}\n${line('chen')}\n${VERDICT[s.mode]}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '交友軟體要幫你找「條件最接近」的人。你 28 歲、年收入 60 萬。阿明 29 歲、年收入 90 萬；老陳 58 歲、年收入 61 萬。電腦把年齡差和收入差加起來一算，說老陳跟你最接近。差了 30 歲的人，為什麼會贏？',
    summary: '因為收入是用「元」記的：阿明差你 30 萬元，寫成數字是 300000；老陳只差 1 萬元，是 10000。年齡最多差幾十，加進去幾乎看不出來，等於只比了收入。把兩欄都調到 0 到 1 之後，阿明的差距是 0.325，老陳是 0.76，答案才回到直覺。電腦只看得到數字，不知道哪個數字是歲、哪個是元。下次看到「最相似」「最接近」的結果，可以先問一句：每一欄是用什麼單位比的？',
    review: [
      '上一頁把不該算的資料挑出來了。接下來的方法大多要比較「誰跟誰比較像」，資料還要再整理一次，這個步驟叫前處理（preprocessing）。',
      '先想想看：把「年齡差幾歲」和「收入差多少」加起來當成兩個人的差距。收入用「元」記的時候，阿明和老陳誰跟你比較近？改用「萬元」記呢？同一份資料，答案應該要一樣才對。',
      { quote: '這一頁要學會的事：比較之前，先把每一欄調到同一個範圍，結果才不會被數字大的那一欄牽著走。沒填的要補，類別要換成數字，而且換的方法不能多出原本沒有的意思。' },
    ],
    frames: ['yuan', 'wan', 'shiwan', 'scaled'],
    concept: [
      '前處理做的事，是把資料整理成方法「吃得下」而且「公平」的樣子。常做的有三件：把沒填的補上、把每一欄調到差不多的範圍、把類別換成數字。',
      '調尺度（feature scaling）最直接的做法是最小最大正規化（min-max normalization）：$x\' = \\dfrac{x - \\text{最小值}}{\\text{最大值} - \\text{最小值}}$。這一欄最小的變成 0、最大的變成 1，其他照比例落在中間。年齡 20 到 60 歲，28 歲就是 $\\dfrac{28 - 20}{60 - 20} = 0.2$。',
      { text: '另一種做法是標準化（standardization）：$z = \\dfrac{x - \\text{平均}}{\\text{標準差}}$，意思是「比平均多了幾個標準差」。一欄裡有離群值的時候，最小最大正規化會被那一筆撐開，其他人全擠在 0 附近；標準化受的影響小一些。', see: 'probability/variance' },
      '補值（imputation）：沒填的格子，最簡單是整筆不要，但一份問卷只要有一題沒填就整筆丟掉，很快就剩沒幾筆。常見的做法是補上這一欄的中位數或平均數（數值），或最常出現的那一種（類別）。補上去的是猜的，所以常會另外加一欄，記下「這一格原本有沒有填」。',
      '類別換成數字：血型 A、B、O、AB 如果編成 1、2、3、4，電腦會以為 AB 型是 A 型的四倍、A 和 B 比 A 和 AB 更接近，這些意思原本都沒有。做法是一種類別開一欄，是就填 1、不是就填 0，叫做獨熱編碼（one-hot encoding）：A 型是 (1, 0, 0, 0)，B 型是 (0, 1, 0, 0)。這樣任兩種血型之間都一樣遠。',
      '順序資料（不滿意、普通、滿意）本來就有先後，編成 1、2、3 是合理的；只是要記得「差 1」的意思每一級不一定相同。',
      '調尺度用的最小值、最大值、平均，是從手上這批資料算出來的。之後來了新的一筆，要用同一組數字去調，不能拿新資料重新算一次，否則同一個人前後會得到不同的數字。',
    ],
    traps: [
      { wrong: '單位只是寫法，用元還是用萬元，算出來的結論都一樣', right: '只要方法會把不同欄的數字加在一起（算距離的都是），單位就會決定哪一欄說了算。先調到同一個範圍，結論才不會跟著單位變。' },
      { wrong: '有沒填的就整筆刪掉，剩下的最乾淨', right: '欄位一多，幾乎每一筆都有地方沒填，刪完就沒資料了。而且願意全部填完的人，可能跟其他人不一樣，剩下的不能代表全部。' },
      { wrong: '把血型編成 A = 1、B = 2、O = 3、AB = 4 就可以算了', right: '這樣會多出原本沒有的大小和遠近。沒有順序的類別用獨熱編碼，一種一欄。' },
      { wrong: '補上平均值之後，那一格就等於有資料了', right: '那是猜的。補了很多平均值進去，這一欄看起來會比實際集中，標準差被低估。所以要記下哪些是補的。' },
      { wrong: '不管用什麼方法，都要先調尺度', right: '靠距離的方法（k-means、k 最近鄰）一定要調。決策樹這種一次只看一欄、問「有沒有超過某個數」的方法，換單位不影響結果，不調也可以。' },
    ],
    examples: [
      { title: '例題 1：開場的三個人。收入用「元」記，差距是「年齡差 + 收入差」，阿明和老陳各跟你差多少？',
        steps: [
          { line: '阿明：$|29 - 28| + |900000 - 600000| = 1 + 300000 = 300001$', why: '年齡差 1 歲，收入差 30 萬元。' },
          { line: '老陳：$|58 - 28| + |610000 - 600000| = 30 + 10000 = 10030$', why: '年齡差 30 歲，收入差 1 萬元。' },
          { line: '$10030 < 300001$', why: '加起來老陳小得多。年齡的 30 在 10000 旁邊幾乎看不到。' },
        ],
        answer: '電腦會說老陳比較接近。這不是老陳真的比較像你，是收入的數字太大，把年齡蓋過去了。' },
      { title: '例題 2：五個人的年齡從 20 到 60 歲，年收入從 30 萬到 130 萬。用最小最大正規化之後，阿明和老陳各跟你差多少？',
        steps: [
          { line: '年齡：你 $\\dfrac{28 - 20}{40} = 0.2$，阿明 $\\dfrac{29 - 20}{40} = 0.225$，老陳 $\\dfrac{58 - 20}{40} = 0.95$', why: '年齡的範圍是 60 − 20 = 40。' },
          { line: '收入：你 $\\dfrac{60 - 30}{100} = 0.3$，阿明 $\\dfrac{90 - 30}{100} = 0.6$，老陳 $\\dfrac{61 - 30}{100} = 0.31$', why: '收入的範圍是 130 − 30 = 100（萬元）。' },
          { line: '阿明：$0.025 + 0.3 = 0.325$', why: '年齡差 0.225 − 0.2，收入差 0.6 − 0.3。' },
          { line: '老陳：$0.75 + 0.01 = 0.76$', why: '年齡差 0.95 − 0.2，收入差 0.31 − 0.3。' },
        ],
        answer: '阿明 0.325，老陳 0.76，阿明比較接近。而且收入不管原本用元還是萬元記，調完都是同樣的數字。' },
      { title: '例題 3：會員的方案有月繳、年繳、單次三種。用獨熱編碼之後，月繳和年繳的差距、月繳和單次的差距各是多少？（差距是每一欄的差加起來）',
        steps: [
          { line: '月繳 $(1, 0, 0)$，年繳 $(0, 1, 0)$，單次 $(0, 0, 1)$', why: '一種方案一欄，是就填 1。' },
          { line: '月繳和年繳：$|1 - 0| + |0 - 1| + |0 - 0| = 2$', why: '有兩欄不一樣。' },
          { line: '月繳和單次：$|1 - 0| + |0 - 0| + |0 - 1| = 2$', why: '也是兩欄不一樣。' },
        ],
        answer: '都是 2。任兩種方案之間一樣遠，沒有誰比較大。如果編成 1、2、3，月繳和單次會差 2、月繳和年繳只差 1，多出了原本沒有的遠近。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣三個人，收入改用「千元」記（60 萬是 600、90 萬是 900、61 萬是 610）。差距一樣是年齡差加收入差，誰跟你比較近？',
        options: ['阿明', '老陳', '一樣近', '要看年齡用什麼單位'], answer: 1,
        why: [
          '阿明是 1 + 300 = 301，比老陳大得多。',
          '老陳是 30 + 10 = 40，阿明是 1 + 300 = 301。用千元記，還是收入說了算。',
          '一樣近是用萬元記的時候：兩邊都是 31。',
          '年齡的單位一直是歲。變的是收入的單位，答案就跟著變了，這正是問題所在。',
        ] },
      { prompt: '一欄資料最小是 10、最大是 50。用最小最大正規化，30 會變成多少？',
        options: ['0.3', '0.5', '0.6', '30'], answer: 1,
        why: [
          '0.3 是直接除以 100，沒有用到這一欄的最小值和最大值。',
          '(30 − 10) ÷ (50 − 10) = 20 ÷ 40 = 0.5，剛好在正中間。',
          '0.6 是 30 ÷ 50，忘了先減掉最小值。',
          '調整之後一定落在 0 到 1 之間。',
        ] },
      { prompt: '下面哪一欄適合用獨熱編碼？',
        options: ['年齡', '居住的縣市', '滿意度（不滿意、普通、滿意）', '身高'], answer: 1,
        why: [
          '年齡是數值，調尺度就可以。',
          '縣市是沒有順序的類別：一個縣市一欄，是就填 1。',
          '滿意度有先後，編成 1、2、3 可以保留順序；用獨熱編碼反而把順序丟掉了。',
          '身高是數值。',
        ] },
    ],
    code: {
      c: `#include <math.h>
#include <stdio.h>

/* 五個人的年齡（歲）和年收入（元）：你、阿明、老陳、小芸、大姐 */
double ages[5] = {28, 29, 58, 20, 60};
double incomes[5] = {600000, 900000, 610000, 300000, 1300000};

/* 最小最大正規化：把一欄的值調到 0 到 1 */
void rescale(double from[], double to[], int n) {
    double low = from[0], high = from[0];
    for (int i = 1; i < n; i++) {
        if (from[i] < low) low = from[i];
        if (from[i] > high) high = from[i];
    }
    for (int i = 0; i < n; i++) {
        to[i] = (from[i] - low) / (high - low);
    }
}

/* 第 who 個人跟第 0 個人（你）的差距：兩欄的差加起來 */
double gap(double a[], double b[], int who) {
    return fabs(a[who] - a[0]) + fabs(b[who] - b[0]);
}

int main(void) {
    double age01[5], income01[5];
    printf("raw: ming %.0f, chen %.0f\\n", gap(ages, incomes, 1), gap(ages, incomes, 2));
    rescale(ages, age01, 5);
    rescale(incomes, income01, 5);
    printf("scaled: ming %.3f, chen %.3f\\n", gap(age01, income01, 1), gap(age01, income01, 2));
    return 0;
}
`,
      cpp: `#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>

// 最小最大正規化：把一欄的值調到 0 到 1
std::vector<double> rescale(const std::vector<double>& column) {
    double low = *std::min_element(column.begin(), column.end());
    double high = *std::max_element(column.begin(), column.end());
    std::vector<double> scaled;
    for (double value : column) {
        scaled.push_back((value - low) / (high - low));
    }
    return scaled;
}

// 第 who 個人跟第 0 個人（你）的差距：兩欄的差加起來
double gap(const std::vector<double>& a, const std::vector<double>& b, int who) {
    return std::fabs(a[who] - a[0]) + std::fabs(b[who] - b[0]);
}

int main() {
    // 五個人的年齡（歲）和年收入（元）：你、阿明、老陳、小芸、大姐
    std::vector<double> ages = {28, 29, 58, 20, 60};
    std::vector<double> incomes = {600000, 900000, 610000, 300000, 1300000};
    std::printf("raw: ming %.0f, chen %.0f\\n", gap(ages, incomes, 1), gap(ages, incomes, 2));
    std::vector<double> age01 = rescale(ages), income01 = rescale(incomes);
    std::printf("scaled: ming %.3f, chen %.3f\\n", gap(age01, income01, 1), gap(age01, income01, 2));
}
`,
      java: `public class Main {
    // 最小最大正規化：把一欄的值調到 0 到 1
    static double[] rescale(double[] column) {
        double low = column[0], high = column[0];
        for (double value : column) {
            low = Math.min(low, value);
            high = Math.max(high, value);
        }
        double[] scaled = new double[column.length];
        for (int i = 0; i < column.length; i++) {
            scaled[i] = (column[i] - low) / (high - low);
        }
        return scaled;
    }

    // 第 who 個人跟第 0 個人（你）的差距：兩欄的差加起來
    static double gap(double[] a, double[] b, int who) {
        return Math.abs(a[who] - a[0]) + Math.abs(b[who] - b[0]);
    }

    public static void main(String[] args) {
        // 五個人的年齡（歲）和年收入（元）：你、阿明、老陳、小芸、大姐
        double[] ages = {28, 29, 58, 20, 60};
        double[] incomes = {600000, 900000, 610000, 300000, 1300000};
        System.out.printf("raw: ming %.0f, chen %.0f%n", gap(ages, incomes, 1), gap(ages, incomes, 2));
        double[] age01 = rescale(ages), income01 = rescale(incomes);
        System.out.printf("scaled: ming %.3f, chen %.3f%n", gap(age01, income01, 1), gap(age01, income01, 2));
    }
}
`,
      python: `# 五個人的年齡（歲）和年收入（元）：你、阿明、老陳、小芸、大姐
ages = [28, 29, 58, 20, 60]
incomes = [600000, 900000, 610000, 300000, 1300000]


def rescale(column):
    """最小最大正規化：把一欄的值調到 0 到 1"""
    low, high = min(column), max(column)
    return [(value - low) / (high - low) for value in column]


def gap(a, b, who):
    """第 who 個人跟第 0 個人（你）的差距：兩欄的差加起來"""
    return abs(a[who] - a[0]) + abs(b[who] - b[0])


print(f"raw: ming {gap(ages, incomes, 1):.0f}, chen {gap(ages, incomes, 2):.0f}")
age01, income01 = rescale(ages), rescale(incomes)
print(f"scaled: ming {gap(age01, income01, 1):.3f}, chen {gap(age01, income01, 2):.3f}")
`,
      output: 'raw: ming 300001, chen 10030\nscaled: ming 0.325, chen 0.760',
    },
    uses: [
      '比價：一瓶 600 毫升 25 元、一瓶 1.5 公升 45 元，哪個便宜？先換成「每 100 毫升幾元」才比得出來。調尺度做的是同一件事。',
      '考試成績的 PR 值（百分等級）：不同科目、不同年度的原始分數不能直接比，換成「贏過百分之幾的人」，就落在同一把尺上了。',
      '找相似的人或商品：推薦系統、分群都靠「誰跟誰比較近」，每一欄先調尺度，才不會只有數字最大的那一欄在作用。',
      '機器學習的模型訓練：輸入的每一欄先標準化，是幾乎固定的第一步；類別欄位用獨熱編碼餵給模型。',
    ],
    sandbox,
  };

  const AGE_INK = '#9cc3f5'; const INCOME_INK = '#ffd166';   // 藍色是年齡的差，黃色是收入的差
  // 圖：上面一行是你的條件；阿明和老陳各一條橫條，長度是跟你的差距（最長的那條畫滿），藍色那一段是年齡的差、黃色那一段是收入的差；比較近的那位標出來
  page.draw = (kit, s) => {
    const W = 320; const H = 178; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    const write = (x, y, words, size, anchor) => { const t = kit.svgText(svg, x, y, words, size); if (anchor) t.setAttribute('text-anchor', anchor); return t; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    const says = (p) => `${p.name}　${p.age} 歲・年收入 ${p.income} 萬`;
    write(12, 18, says(PEOPLE.you), 12, 'start');
    const gaps = { ming: gap(s.mode, 'ming'), chen: gap(s.mode, 'chen') }; const longest = Math.max(gaps.ming.total, gaps.chen.total); const FULL = 200;
    const closer = gaps.ming.total === gaps.chen.total ? null : gaps.ming.total < gaps.chen.total ? 'ming' : 'chen';
    ['ming', 'chen'].forEach((who, k) => {
      const top = 36 + k * 56; const g = gaps[who]; const ageW = FULL * g.age / longest; const incomeW = FULL * g.income / longest;
      write(12, top + 10, says(PEOPLE[who]), 12, 'start');
      if (who === closer) write(W - 12, top + 10, '比較近', 12, 'end').style.fill = '#15803d';
      add('rect', { x: 12, y: top + 22, width: Math.max(ageW, 0.01), height: 18, fill: AGE_INK, stroke: kit.INK, 'stroke-width': ageW >= 1 ? 1 : 0 });
      add('rect', { x: 12 + ageW, y: top + 22, width: Math.max(incomeW, 0.01), height: 18, fill: INCOME_INK, stroke: kit.INK, 'stroke-width': incomeW >= 1 ? 1 : 0 });
      write(12 + ageW + incomeW + 6, top + 31, `共 ${g.total}`, 12, 'start');
    });
    // 圖例
    add('rect', { x: 12, y: H - 22, width: 12, height: 12, fill: AGE_INK, stroke: kit.INK }); write(30, H - 16, '年齡的差', 11, 'start');
    add('rect', { x: 100, y: H - 22, width: 12, height: 12, fill: INCOME_INK, stroke: kit.INK }); write(118, H - 16, '收入的差', 11, 'start');
    return svg;
  };

  page.math = { PEOPLE, MODES, gap, range };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'preprocessing', page);
})(typeof window !== 'undefined' ? window : globalThis);
