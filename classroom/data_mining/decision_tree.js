// classroom/data_mining/decision_tree.js — 資料探勘小教室「決策樹」這一頁：講義內容、自己挑先問哪一個問題、看十個人被分得多乾淨的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的十筆紀錄（編出來的示意資料）：是不是假日、是不是會員、是不是用 iPhone，和那一天有沒有點餐（buy）
  const ROWS = [
    { holiday: 1, member: 1, iphone: 1, buy: 1 }, { holiday: 1, member: 1, iphone: 0, buy: 1 }, { holiday: 0, member: 1, iphone: 1, buy: 1 },
    { holiday: 0, member: 1, iphone: 0, buy: 1 }, { holiday: 0, member: 1, iphone: 0, buy: 0 }, { holiday: 1, member: 0, iphone: 0, buy: 1 },
    { holiday: 0, member: 0, iphone: 1, buy: 0 }, { holiday: 0, member: 0, iphone: 0, buy: 0 }, { holiday: 0, member: 0, iphone: 1, buy: 0 },
    { holiday: 0, member: 0, iphone: 0, buy: 0 },
  ];
  const ASKS = { holiday: '假日嗎', member: '會員嗎', iphone: '用 iPhone 嗎' };
  const tally = (rows) => { const yes = rows.filter(r => r.buy).length; return { yes, no: rows.length - yes }; };
  // 一堆人的熵：一半一半是 1（最難猜），全部一樣是 0
  const entropy = (rows) => {
    const { yes, no } = tally(rows); const part = (n) => (n === 0 ? 0 : -(n / rows.length) * Math.log2(n / rows.length));
    return part(yes) + part(no);
  };
  const pure = (rows) => { const { yes, no } = tally(rows); return yes === 0 || no === 0; };
  const split = (rows, ask) => [rows.filter(r => r[ask]), rows.filter(r => !r[ask])];   // [答「是」的, 答「否」的]
  // 好幾堆合起來的混亂程度：每一堆的熵照人數加權平均
  const mixed = (piles) => piles.reduce((sum, pile) => sum + pile.length / ROWS.length * entropy(pile), 0);
  const gain = (ask) => entropy(ROWS) - mixed(split(ROWS, ask));
  const BEST = Object.keys(ASKS).reduce((best, ask) => (gain(ask) > gain(best) ? ask : best));
  // 照問的順序長出來的樹的每一片葉子：第一題把全部的人分兩堆，第二題只問還混著的那幾堆
  const leaves = (asks) => {
    if (asks.length === 0) return [ROWS];
    const first = split(ROWS, asks[0]);
    return asks.length === 1 ? first : first.flatMap(pile => (pure(pile) ? [pile] : split(pile, asks[1])));
  };
  const num = (v) => String(Math.round(v * 100) / 100);
  const says = (rows) => { const { yes, no } = tally(rows); return `${yes} 買 ${no} 不買`; };

  const sandbox = {
    hint: '十個人裡 5 個點了餐、5 個沒有。你來決定先問哪一個問題，把他們分成兩堆：分完之後，每一堆裡越是同一種人越好。試試三個問題，看哪一個分得最乾淨；再從還混著的那一堆問第二題。',
    ops: Object.entries(ASKS).map(([op, words]) => ({ op, label: `問「${words}」` })),
    errors: { again: '這一題問過了，同一堆人再問一次，分出來還是一樣。', deep: '這裡先問兩層就好。按「重來」，換一個問題當第一題。' },
    init: () => ({ asks: [] }),
    apply(s, op) {
      if (op === 'start') return { asks: [] };
      if (Array.isArray(op)) return { asks: [op[1]] };   // 分格圖用：換一個問題當第一題，從頭問起
      if (s.asks.includes(op)) return { asks: s.asks, error: 'again' };
      if (s.asks.length === 2) return { asks: s.asks, error: 'deep' };
      return { asks: [...s.asks, op] };
    },
    label(op, s) {
      if (s.asks.length === 0) return '10 個人：5 個買、5 個不買\n混亂程度 1：一半一半，最難猜\n挑一個問題，把他們分成兩堆';
      const piles = leaves(s.asks); const level = mixed(piles);
      if (s.asks.length === 1) {
        const [yes, no] = piles; const earned = gain(s.asks[0]);
        const verdict = earned < 0.005 ? '完全沒分開' : s.asks[0] === BEST ? '三題裡分得最乾淨' : '有分開，但還有更好的';
        return `先問「${ASKS[s.asks[0]]}」\n是：${says(yes)}；否：${says(no)}\n混亂程度 1 → ${num(level)}：${verdict}`;
      }
      const before = mixed(leaves(s.asks.slice(0, 1))); const messy = piles.filter(pile => !pure(pile)).length;
      const tail = messy === 0 ? '每一堆都分乾淨了' : before - level < 0.005 ? '這一題沒有幫上忙' : '還混著的，就猜人多的那一邊';
      return `混著的那一堆再問「${ASKS[s.asks[1]]}」\n現在 ${piles.length} 堆，${piles.length - messy} 堆只剩一種人\n混亂程度 → ${num(level)}：${tail}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '外送平台想猜「這位客人今天會不會點餐」。手上有十個人過去的紀錄，每個人知道三件事：那天是不是假日、他是不是會員、他是不是用 iPhone。如果只能先問一個問題，你會先問哪一個？',
    summary: '先問「是不是假日」。這一問，假日的三個人全都點了餐，一整堆直接有答案；問「是不是會員」也分得開，但兩堆裡各混了一個例外；問「是不是用 iPhone」，兩堆還是一半一半，等於沒問。決策樹做的就是這件事：每次挑一個「問完之後每一堆最不混亂」的問題，再對還混著的那幾堆繼續問。問題的先後順序本身就是學到的東西。醫生問診、客服排查、玩二十個問題猜東西，用的都是同一個想法。下次要排查一件事，可以先問那個「不管答案是什麼，都能一口氣排除一大半」的問題。',
    review: [
      '前面幾頁沒有標準答案：分群不知道該分成什麼，關聯規則不知道會找到什麼。從這一頁開始有答案了：每一筆過去的紀錄都寫著結果，要學的是怎麼從條件猜出結果。',
      '先想想看：十個人裡有五個點了餐。假日的 3 個人全都點了；會員的 5 個人裡 4 個點了；用 iPhone 的 4 個人裡 2 個點了。這三個條件，哪一個最能幫你猜對？「最能幫忙」是什麼意思？',
      { quote: '這一頁要學會的事：決策樹用一連串的是非題來做判斷。每一步都挑「問完之後，每一堆裡最接近同一種答案」的那個問題先問；量混亂程度的數字叫熵，問一題讓熵降了多少，叫資訊增益。' },
    ],
    frames: ['start', ['first', 'iphone'], ['first', 'member'], ['first', 'holiday'], 'member'],
    concept: [
      '分類（classification）：有一批已經知道答案的例子（這十個人有沒有點餐），從裡面學出判斷的方法，拿去猜還不知道答案的新例子。因為有答案可以對照，這類方法叫監督式學習（supervised learning）。',
      '決策樹（decision tree）把判斷寫成一連串的問題。最上面是第一個問題，照答案往下走到下一個問題，走到底的那一格寫著結論。它的好處是看得懂：為什麼猜這個人會點餐，可以照著樹一句一句說出理由。',
      '怎麼挑問題？看問完之後每一堆有多「純」。量混亂程度的數字叫熵（entropy）：一堆裡買的佔比例 $p$，熵是 $-p\\log_2 p - (1 - p)\\log_2(1 - p)$。一半一半的時候是 1，最難猜；全部是同一種的時候是 0，不用猜。3 個買、1 個不買大約是 0.81。',
      '資訊增益（information gain）：問之前的熵，減掉問之後各堆的熵（照人數加權平均）。它表示這個問題幫我們消除了多少不確定。每一步都挑資訊增益最大的問題。',
      { text: '分出來的每一堆，如果還混著，就把它當成一份比較小的資料，用同樣的方法再挑一個問題。同一件事對越來越小的資料重複做，是遞迴的想法。', see: 'programming/recursion' },
      '什麼時候停？一堆裡全部是同一種答案、沒有問題可以再問，或是人數已經少到不值得再分。停下來的那一堆如果還混著，就猜人數比較多的那一邊。',
      { text: '數值的欄位（年齡、金額）問的是「有沒有超過某個數」，由演算法去試哪個數分得最乾淨。因為只是在比大小，換單位不會影響結果，所以決策樹不用先調尺度。', see: 'preprocessing' },
    ],
    traps: [
      { wrong: '樹長得越大、問得越細，就越準', right: '問到每一堆只剩一兩個人，樹記住的是這批資料的巧合，拿去猜新的人反而不準。這叫過度配適（過度擬合，overfitting），所以樹要限制深度，或是長完之後修剪。' },
      { wrong: '樹上第一個問的條件，就是造成結果的原因', right: '它只是在這批資料裡最能把答案分開。假日的人都點餐，可能是因為假日比較懶得出門，也可能是那幾天剛好有活動，樹不會告訴你為什麼。' },
      { wrong: '兩個問題分錯的人數一樣多，就一樣好', right: '問假日和問會員，照多數猜都會猜錯 2 個人。但問假日有一整堆完全分乾淨了，熵降得比較多。分錯的人數看不出這個差別。' },
      { wrong: '資訊增益是 0 的問題，永遠派不上用場', right: '單獨問沒有用，不代表跟別的問題搭配也沒用。有些規律要兩個條件一起看才看得出來，一次只挑一題的做法會錯過。' },
      { wrong: '只要問得夠多，一定可以把每個人都分對', right: '有兩個人三個問題的答案都一樣（平日、會員、不用 iPhone），一個點了餐、一個沒有。手上的條件分不開他們，再怎麼問都一樣。' },
    ],
    examples: [
      { title: '例題 1：三堆人的熵各是多少？5 買 5 不買、3 買 0 不買、2 買 5 不買。',
        steps: [
          { line: '5 買 5 不買：$-\\tfrac{1}{2}\\log_2\\tfrac{1}{2} - \\tfrac{1}{2}\\log_2\\tfrac{1}{2} = 1$', why: '一半一半，最難猜。' },
          { line: '3 買 0 不買：$0$', why: '全部是同一種，不用猜。' },
          { line: '2 買 5 不買：$-\\tfrac{2}{7}\\log_2\\tfrac{2}{7} - \\tfrac{5}{7}\\log_2\\tfrac{5}{7} \\approx 0.863$', why: '偏向不買，比一半一半好猜一點。' },
        ],
        answer: '1、0、0.863。越接近一半一半，熵越接近 1。' },
      { title: '例題 2：先問「假日嗎」。假日的 3 個人是 3 買 0 不買，不是假日的 7 個人是 2 買 5 不買。資訊增益是多少？',
        steps: [
          { line: '問之後的熵：$\\dfrac{3}{10} \\times 0 + \\dfrac{7}{10} \\times 0.863 \\approx 0.604$', why: '兩堆的熵照人數加權平均。' },
          { line: '資訊增益：$1 - 0.604 = 0.396$', why: '問之前的熵是 1（5 買 5 不買）。' },
        ],
        answer: '0.396。' },
      { title: '例題 3：另外兩個問題的資訊增益各是多少？會員：4 買 1 不買、非會員：1 買 4 不買。用 iPhone：2 買 2 不買、不用：3 買 3 不買。',
        steps: [
          { line: '會員那一題：兩堆的熵都是 $-\\tfrac{4}{5}\\log_2\\tfrac{4}{5} - \\tfrac{1}{5}\\log_2\\tfrac{1}{5} \\approx 0.722$', why: '4 比 1 和 1 比 4 一樣混亂。' },
          { line: '資訊增益：$1 - 0.722 = 0.278$', why: '兩堆各 5 個人，加權平均還是 0.722。' },
          { line: 'iPhone 那一題：兩堆的熵都是 $1$，資訊增益 $1 - 1 = 0$', why: '2 比 2 和 3 比 3 都是一半一半，問了跟沒問一樣。' },
        ],
        answer: '會員 0.278、iPhone 0。三題裡假日的 0.396 最大，所以先問假日。' },
    ],
    tryit: [
      { extends: 'review', prompt: '先問了「假日嗎」。不是假日的那 7 個人（2 買 5 不買）再問「會員嗎」，會分成怎樣的兩堆？',
        options: ['會員 2 買 1 不買；非會員 0 買 4 不買', '會員 2 買 0 不買；非會員 0 買 5 不買', '會員 1 買 2 不買；非會員 1 買 3 不買', '會員 4 買 1 不買；非會員 1 買 4 不買'], answer: 0,
        why: [
          '平日的會員有 3 位，其中 2 位點了餐；平日的非會員 4 位都沒有點。非會員那一堆分乾淨了。',
          '平日的會員裡有一位沒有點餐，所以那一堆沒辦法完全分乾淨。',
          '這是再問「用 iPhone 嗎」的結果：兩堆都還混著。',
          '這是對全部十個人問會員的結果；這裡只剩不是假日的 7 個人。',
        ] },
      { prompt: '下面哪一堆的熵最大（最難猜）？',
        options: ['4 買 4 不買', '7 買 1 不買', '8 買 0 不買', '1 買 5 不買'], answer: 0,
        why: [
          '一半一半，熵是 1，是兩種答案時的最大值。',
          '大部分都買，猜「買」多半會對。',
          '全部都買，熵是 0。',
          '大部分不買，猜「不買」多半會對。',
        ] },
      { prompt: '一棵決策樹問了 15 層，把手上的資料全部分對了。最該擔心什麼？',
        options: ['它把這批資料的巧合也記下來了，換一批新的資料可能不準', '它問的問題太少', '它的資訊增益算錯了', '樹太高，畫不下來'], answer: 0,
        why: [
          '問到這麼細，很多分法只對這批資料裡的一兩個人成立。這就是過度配適。',
          '15 層是問得太多。',
          '全部分對不代表算錯，問題在於分得太細。',
          '畫不畫得下來不影響準不準。',
        ] },
    ],
    code: {
      c: `#include <math.h>
#include <stdio.h>

/* 十筆紀錄：每一列是 假日、會員、iPhone、有沒有點餐（1 是、0 否） */
int rows[10][4] = {
    {1, 1, 1, 1}, {1, 1, 0, 1}, {0, 1, 1, 1}, {0, 1, 0, 1}, {0, 1, 0, 0},
    {1, 0, 0, 1}, {0, 0, 1, 0}, {0, 0, 0, 0}, {0, 0, 1, 0}, {0, 0, 0, 0},
};

/* yes 個買、no 個不買的一堆人，熵是多少 */
double entropy(int yes, int no) {
    double total = yes + no, result = 0;
    if (yes > 0) result -= yes / total * log2(yes / total);
    if (no > 0) result -= no / total * log2(no / total);
    return result;
}

/* 問第 ask 欄那個問題的資訊增益 */
double gain(int ask) {
    int count[2][2] = {{0, 0}, {0, 0}};   /* count[回答][有沒有點餐] */
    for (int i = 0; i < 10; i++) count[rows[i][ask]][rows[i][3]]++;
    double after = 0;
    for (int answer = 0; answer < 2; answer++) {
        int size = count[answer][0] + count[answer][1];
        after += size / 10.0 * entropy(count[answer][1], count[answer][0]);
    }
    return entropy(5, 5) - after;
}

int main(void) {
    const char *names[3] = {"holiday", "member", "iphone"};
    int best = 0;
    for (int ask = 0; ask < 3; ask++) {
        printf("%s: gain %.3f\\n", names[ask], gain(ask));
        if (gain(ask) > gain(best)) best = ask;
    }
    printf("ask first: %s\\n", names[best]);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <string>
#include <vector>

// 十筆紀錄：每一列是 假日、會員、iPhone、有沒有點餐（1 是、0 否）
const std::vector<std::vector<int>> rows = {
    {1, 1, 1, 1}, {1, 1, 0, 1}, {0, 1, 1, 1}, {0, 1, 0, 1}, {0, 1, 0, 0},
    {1, 0, 0, 1}, {0, 0, 1, 0}, {0, 0, 0, 0}, {0, 0, 1, 0}, {0, 0, 0, 0},
};

// yes 個買、no 個不買的一堆人，熵是多少
double entropy(int yes, int no) {
    double total = yes + no, result = 0;
    if (yes > 0) result -= yes / total * std::log2(yes / total);
    if (no > 0) result -= no / total * std::log2(no / total);
    return result;
}

// 問第 ask 欄那個問題的資訊增益
double gain(int ask) {
    int count[2][2] = {{0, 0}, {0, 0}};   // count[回答][有沒有點餐]
    for (const auto& row : rows) count[row[ask]][row[3]]++;
    double after = 0;
    for (int answer = 0; answer < 2; answer++) {
        int size = count[answer][0] + count[answer][1];
        after += size / 10.0 * entropy(count[answer][1], count[answer][0]);
    }
    return entropy(5, 5) - after;
}

int main() {
    std::vector<std::string> names = {"holiday", "member", "iphone"};
    int best = 0;
    for (int ask = 0; ask < 3; ask++) {
        std::printf("%s: gain %.3f\\n", names[ask].c_str(), gain(ask));
        if (gain(ask) > gain(best)) best = ask;
    }
    std::printf("ask first: %s\\n", names[best].c_str());
}
`,
      java: `public class Main {
    // 十筆紀錄：每一列是 假日、會員、iPhone、有沒有點餐（1 是、0 否）
    static int[][] rows = {
        {1, 1, 1, 1}, {1, 1, 0, 1}, {0, 1, 1, 1}, {0, 1, 0, 1}, {0, 1, 0, 0},
        {1, 0, 0, 1}, {0, 0, 1, 0}, {0, 0, 0, 0}, {0, 0, 1, 0}, {0, 0, 0, 0},
    };

    static double log2(double x) {
        return Math.log(x) / Math.log(2);
    }

    // yes 個買、no 個不買的一堆人，熵是多少
    static double entropy(int yes, int no) {
        double total = yes + no, result = 0;
        if (yes > 0) result -= yes / total * log2(yes / total);
        if (no > 0) result -= no / total * log2(no / total);
        return result;
    }

    // 問第 ask 欄那個問題的資訊增益
    static double gain(int ask) {
        int[][] count = new int[2][2];   // count[回答][有沒有點餐]
        for (int[] row : rows) count[row[ask]][row[3]]++;
        double after = 0;
        for (int answer = 0; answer < 2; answer++) {
            int size = count[answer][0] + count[answer][1];
            after += size / 10.0 * entropy(count[answer][1], count[answer][0]);
        }
        return entropy(5, 5) - after;
    }

    public static void main(String[] args) {
        String[] names = {"holiday", "member", "iphone"};
        int best = 0;
        for (int ask = 0; ask < 3; ask++) {
            System.out.printf("%s: gain %.3f%n", names[ask], gain(ask));
            if (gain(ask) > gain(best)) best = ask;
        }
        System.out.println("ask first: " + names[best]);
    }
}
`,
      python: `import math

# 十筆紀錄：每一列是 假日、會員、iPhone、有沒有點餐（1 是、0 否）
rows = [
    (1, 1, 1, 1), (1, 1, 0, 1), (0, 1, 1, 1), (0, 1, 0, 1), (0, 1, 0, 0),
    (1, 0, 0, 1), (0, 0, 1, 0), (0, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 0),
]
names = ["holiday", "member", "iphone"]


def entropy(yes, no):
    """yes 個買、no 個不買的一堆人，熵是多少"""
    total = yes + no
    return -sum(n / total * math.log2(n / total) for n in (yes, no) if n > 0)


def gain(ask):
    """問第 ask 欄那個問題的資訊增益"""
    after = 0
    for answer in (0, 1):
        pile = [row for row in rows if row[ask] == answer]
        yes = sum(row[3] for row in pile)
        after += len(pile) / len(rows) * entropy(yes, len(pile) - yes)
    return entropy(5, 5) - after


for ask, name in enumerate(names):
    print(f"{name}: gain {gain(ask):.3f}")
print(f"ask first: {names[max(range(3), key=gain)]}")
`,
      output: 'holiday: gain 0.396\nmember: gain 0.278\niphone: gain 0.000\nask first: holiday',
    },
    uses: [
      '客服和報修的流程：「有沒有電？」「燈有沒有亮？」「重開過了嗎？」先問能排除最多可能的那一題。',
      '銀行審核貸款、保險公司核保：規定要能說明為什麼通過或不通過，決策樹每一個判斷都說得出理由。',
      '醫療的初步檢傷：照幾個容易量到的指標（意識、呼吸、血壓）一層一層判斷，決定先看誰。',
      '機器學習裡很常用的隨機森林（random forest）、梯度提升樹（gradient boosting），是把很多棵決策樹的答案合起來，比單獨一棵樹準得多。',
    ],
    sandbox,
  };

  const BUY_INK = '#2563eb'; const PASS_INK = '#b45309';   // 買的是藍色圓點，不買的是橘色圓點
  // 圖：一棵由上往下長的樹。每一格是一堆人（一個圓點一個人），格子下面寫這一堆問了什麼；往左下是答「是」的，往右下是答「否」的
  page.draw = (kit, s) => {
    const W = 320; const LEVEL = 66; const H = 54 + s.asks.length * LEVEL + 22; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    // 一堆人畫成一格：中心在 (cx, top)，裡面一排圓點，下面一行人數
    const pileBox = (rows, cx, top) => {
      const { yes, no } = tally(rows); const wide = Math.max(rows.length * 9 + 10, 62);
      add('rect', { x: cx - wide / 2, y: top, width: wide, height: 30, rx: 6, fill: pure(rows) ? '#f1f8f1' : '#fafaf7', stroke: pure(rows) ? '#15803d' : '#8a8f98', 'stroke-width': pure(rows) ? 1.8 : 1 });
      rows.forEach((r, k) => add('circle', { cx: cx - (rows.length - 1) * 4.5 + k * 9, cy: top + 10, r: 3.6, fill: r.buy ? BUY_INK : PASS_INK }));
      kit.svgText(svg, cx, top + 22, `${yes} 買 ${no} 不買`, 9.5);
    };
    const branch = (fromX, fromY, toX, toY, word) => { add('line', { x1: fromX, y1: fromY, x2: toX, y2: toY, stroke: kit.INK, 'stroke-width': 1.2 }); kit.svgText(svg, (fromX + toX) / 2 + (toX < fromX ? -9 : 9), (fromY + toY) / 2 - 2, word, 10); };
    pileBox(ROWS, W / 2, 8);
    if (s.asks.length >= 1) {
      kit.svgText(svg, W / 2, 47, `${ASKS[s.asks[0]]}？`, 11);
      const piles = split(ROWS, s.asks[0]); const centers = [84, 236];
      piles.forEach((pile, side) => {
        const top = 8 + LEVEL; branch(W / 2, 54, centers[side], top, side === 0 ? '是' : '否'); pileBox(pile, centers[side], top);
        if (s.asks.length < 2 || pure(pile)) return;
        kit.svgText(svg, centers[side], top + 39, `${ASKS[s.asks[1]]}？`, 11);
        split(pile, s.asks[1]).forEach((small, half) => { const cx = centers[side] + (half === 0 ? -40 : 40); branch(centers[side], top + 46, cx, top + LEVEL, half === 0 ? '是' : '否'); if (small.length) pileBox(small, cx, top + LEVEL); });
      });
    }
    add('circle', { cx: 14, cy: H - 11, r: 3.6, fill: BUY_INK }); kit.svgText(svg, 22, H - 11, '買', 10).setAttribute('text-anchor', 'start');
    add('circle', { cx: 46, cy: H - 11, r: 3.6, fill: PASS_INK }); kit.svgText(svg, 54, H - 11, '不買', 10).setAttribute('text-anchor', 'start');
    kit.svgText(svg, W - 10, H - 11, '綠框：這一堆只剩一種人', 10).setAttribute('text-anchor', 'end');
    return svg;
  };

  page.math = { ROWS, ASKS, BEST, tally, entropy, split, mixed, gain, leaves, pure };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'decision_tree', page);
})(typeof window !== 'undefined' ? window : globalThis);
