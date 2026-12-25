// classroom/data_mining/association.js — 資料探勘小教室「關聯規則」這一頁：講義內容、十張發票裡一條一條看規則的支持度、信賴度、提升度的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的十張便利商店發票（編出來的示意資料）。購物袋幾乎每一張都有，是「信賴度很高卻不算發現」的例子
  const RECEIPTS = [
    ['飯糰', '茶', '袋子'], ['飯糰', '茶', '袋子'], ['飯糰', '茶', '袋子'], ['飯糰', '茶', '袋子'], ['飯糰', '咖啡', '袋子'],
    ['咖啡', '麵包', '袋子'], ['咖啡', '麵包', '袋子'], ['茶', '袋子'], ['咖啡', '袋子'], ['麵包', '咖啡'],
  ];
  // 沙盒裡可以看的五條規則：買了 from 的人，也買 to
  const RULES = { onigiri_bag: ['飯糰', '袋子'], onigiri_tea: ['飯糰', '茶'], bread_coffee: ['麵包', '咖啡'], coffee_bread: ['咖啡', '麵包'], onigiri_coffee: ['飯糰', '咖啡'] };
  const MIN_BOTH = 4;   // 一起出現不到這麼多張的規則，先不下結論
  const count = (...items) => RECEIPTS.filter(r => items.every(item => r.includes(item))).length;
  // 一條規則的三個數：支持度（一起出現的比例）、信賴度（買了前一樣的人裡有多少也買後一樣）、提升度（信賴度是後一樣平常比例的幾倍）
  const measure = (from, to) => {
    const both = count(from, to); const withFrom = count(from); const base = count(to) / RECEIPTS.length;
    return { both, withFrom, base, support: both / RECEIPTS.length, confidence: both / withFrom, lift: both / withFrom / base };
  };
  const num = (v) => String(Math.round(v * 100) / 100);

  const sandbox = {
    hint: '老闆要的是「買了這個的人，特別會買那個」的規則。一條一條按，看三個數字。哪一條信賴度很高，卻不算發現？藍色是前一樣，黃色是後一樣。',
    ops: Object.entries(RULES).map(([op, [from, to]]) => ({ op, label: `${from} → ${to}` })),
    init: () => ({ rule: 'onigiri_bag' }),
    apply(s, op) { return { rule: op === 'start' ? 'onigiri_bag' : op }; },
    label(op, s) {
      const [from, to] = RULES[s.rule]; const m = measure(from, to);
      const verdict = m.lift < 1 ? `比平常還低：買了${from}反而少買${to}`
        : m.lift < 1.5 ? `跟平常差不多：${to}本來就很常見`
          : m.both < MIN_BOTH ? `高出很多，但一起出現才 ${m.both} 張` : '高出很多：這一條值得告訴老闆';
      return `支持度 ${m.both}/${RECEIPTS.length} = ${num(m.support)}，信賴度 ${m.both}/${m.withFrom} = ${num(m.confidence)}\n有${to}的本來佔 ${num(m.base)}，提升度 ${num(m.lift)}\n${verdict}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '便利商店分析了發票，發現一條規則：買飯糰的客人，百分之百也買了購物袋。百分之百耶！老闆是不是該把購物袋掛到飯糰旁邊？',
    summary: '不用。十張發票裡本來就有九張買了購物袋，不管客人買什麼，都差不多九成會拿。買飯糰的人是 100%，只比平常的 90% 高一點點，這條規則沒有告訴老闆任何新的事。比較值得看的是「買飯糰的人，八成也買茶」：茶平常只有五成的人買，高出了一大截。一個比例高不高，要跟「本來就有多常見」比才知道。下次看到「買了這個的人，有八成也買那個」，可以先問一句：那樣東西，本來有幾成的人買？',
    review: [
      '第一頁數過「哪兩樣東西常一起出現」，也發現要跟「本來就有多常見」比才算數。這一頁把那個比法寫成三個有名字的數字。',
      '先想想看：十張發票裡，買飯糰的 5 張全都買了購物袋；買飯糰的 5 張裡有 4 張買了茶。「買飯糰的人會買購物袋」和「買飯糰的人會買茶」，哪一條比較值得告訴老闆？只看 100% 和 80% 夠嗎？',
      { quote: '這一頁要學會的事：一條「買了 A 也會買 B」的規則要看三個數。一起出現得多不多（支持度）、買了 A 的人有多少也買 B（信賴度）、這個比例是 B 平常比例的幾倍（提升度）。' },
    ],
    frames: ['onigiri_bag', 'onigiri_tea', 'bread_coffee', 'coffee_bread', 'onigiri_coffee'],
    concept: [
      '關聯規則（association rule）寫成 $A \\rightarrow B$，讀作「有 A 的時候，也常有 B」。一張發票是一筆交易，裡面的東西是一組項目。$A$ 和 $B$ 可以各是一樣東西，也可以是好幾樣。',
      '支持度（support）：$A$ 和 $B$ 一起出現的交易，佔全部交易的比例。它回答「這件事多常發生」。支持度太低的規則，只是少數幾張發票湊巧，不能當成規律。',
      { text: '信賴度（confidence）：有 $A$ 的交易裡，也有 $B$ 的比例，$\\dfrac{A \\text{ 和 } B \\text{ 一起出現的次數}}{A \\text{ 出現的次數}}$。這就是機率統計裡的條件機率 $P(B \\mid A)$。名字雖然像，它跟統計的「信賴區間」沒有關係。', see: 'probability/conditional' },
      '提升度（lift）：信賴度除以 $B$ 平常出現的比例。等於 1，表示買不買 $A$，買 $B$ 的比例都一樣，兩者沒有關係；大於 1，表示買了 $A$ 的人比較常買 $B$；小於 1，表示買了 $A$ 的人反而比較少買 $B$。',
      '規則有方向。$A \\rightarrow B$ 和 $B \\rightarrow A$ 的支持度相同、提升度也相同，但信賴度通常不一樣：買麵包的 3 個人都買了咖啡（100%），買咖啡的 5 個人只有 3 個買了麵包（60%）。',
      '實際的做法是先設門檻：支持度至少多少、信賴度至少多少，把不夠格的規則濾掉，剩下的再用提升度排序。門檻設多高沒有標準答案，要看資料有多少、老闆想知道多細。',
      { text: '規則只說「一起出現」，沒有說誰造成誰。買飯糰的人常買茶，把茶搬到飯糰旁邊會不會賣得更好，要實際試了才知道。', see: 'probability/correlation' },
    ],
    traps: [
      { wrong: '信賴度越高，規則越有價值', right: '信賴度高可能只是因為後面那樣東西本來就很常見。要除以它平常的比例，看提升度是不是明顯大於 1。' },
      { wrong: '「買 A 的人會買 B」成立，「買 B 的人會買 A」也成立', right: '兩個方向的信賴度不一樣。買麵包的人都買咖啡，買咖啡的人卻只有六成買麵包。' },
      { wrong: '支持度最高的規則最重要', right: '支持度最高的往往是大家早就知道的事（什麼都配購物袋）。支持度是門檻，用來確認這不是少數幾張發票的巧合；有沒有新意要看提升度。' },
      { wrong: '提升度大於 1，照著擺貨就會多賣', right: '提升度只描述過去的發票裡一起出現的情形。擺在一起有沒有用，要做實驗比較才知道。' },
      { wrong: '關聯規則的信賴度 0.8，意思是有 80% 的把握這條規則是對的', right: '它只是「買了 A 的交易裡，有 80% 也有 B」，是從這批資料數出來的比例，不是對規則真假的把握。' },
    ],
    examples: [
      { title: '例題 1：開場的規則「飯糰 → 購物袋」。十張發票裡，飯糰 5 張、購物袋 9 張、兩樣都有 5 張。三個數各是多少？',
        steps: [
          { line: '支持度 $= \\dfrac{5}{10} = 0.5$', why: '兩樣都有的 5 張，除以全部 10 張。' },
          { line: '信賴度 $= \\dfrac{5}{5} = 1$', why: '兩樣都有的 5 張，除以有飯糰的 5 張。' },
          { line: '提升度 $= \\dfrac{1}{0.9} \\approx 1.11$', why: '信賴度除以購物袋平常的比例 9 ÷ 10。' },
        ],
        answer: '支持度 0.5、信賴度 1、提升度 1.11。信賴度是滿分，提升度卻幾乎是 1：買飯糰的人拿袋子的比例，跟所有人差不多。' },
      { title: '例題 2：「飯糰 → 茶」。飯糰 5 張、茶 5 張、兩樣都有 4 張。',
        steps: [
          { line: '支持度 $= \\dfrac{4}{10} = 0.4$', why: '兩樣都有的 4 張，除以全部 10 張。' },
          { line: '信賴度 $= \\dfrac{4}{5} = 0.8$', why: '有飯糰的 5 張裡，4 張也有茶。' },
          { line: '提升度 $= \\dfrac{0.8}{0.5} = 1.6$', why: '茶平常的比例是 5 ÷ 10。' },
        ],
        answer: '支持度 0.4、信賴度 0.8、提升度 1.6。信賴度比上一條低，提升度卻高得多：買飯糰的人買茶的比例，是平常的 1.6 倍。' },
      { title: '例題 3：「麵包 → 咖啡」和「咖啡 → 麵包」。麵包 3 張、咖啡 5 張、兩樣都有 3 張。兩個方向的信賴度和提升度各是多少？',
        steps: [
          { line: '麵包 → 咖啡：信賴度 $\\dfrac{3}{3} = 1$，提升度 $\\dfrac{1}{0.5} = 2$', why: '有麵包的 3 張都有咖啡；咖啡平常的比例是 0.5。' },
          { line: '咖啡 → 麵包：信賴度 $\\dfrac{3}{5} = 0.6$，提升度 $\\dfrac{0.6}{0.3} = 2$', why: '有咖啡的 5 張裡 3 張有麵包；麵包平常的比例是 0.3。' },
        ],
        answer: '信賴度一個是 1、一個是 0.6，提升度都是 2。提升度不分方向，信賴度要看是從哪一邊問。另外，兩樣一起出現只有 3 張，下結論之前最好多看一些資料。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣十張發票，反過來問：「茶 → 飯糰」的信賴度是多少？（茶 5 張、飯糰 5 張、兩樣都有 4 張）',
        options: ['0.4', '0.5', '0.8', '1.6'], answer: 2,
        why: [
          '0.4 是支持度：兩樣都有的 4 張除以全部 10 張。',
          '0.5 是飯糰平常的比例。',
          '有茶的 5 張裡，4 張也有飯糰，4 ÷ 5 = 0.8。',
          '1.6 是提升度：0.8 ÷ 0.5。',
        ] },
      { prompt: '一條規則的信賴度是 0.9，後面那樣東西在全部交易裡也佔 0.9。這表示什麼？',
        options: ['這是一條很強的規則', '買不買前面那樣，買後面那樣的比例都一樣', '後面那樣東西很少人買', '資料一定有錯'], answer: 1,
        why: [
          '信賴度雖然高，提升度是 0.9 ÷ 0.9 = 1，沒有比平常高。',
          '提升度是 1：前面那樣東西沒有帶來任何新的資訊。',
          '佔 0.9 表示幾乎每一筆交易都有它。',
          '這種情形很常見，例如幾乎每張發票都有的購物袋。',
        ] },
      { prompt: '100 張發票裡，有 A 的 20 張、有 B 的 50 張、兩樣都有的 15 張。「A → B」的提升度是多少？',
        options: ['0.15', '0.75', '1.5', '3'], answer: 2,
        why: [
          '0.15 是支持度：15 ÷ 100。',
          '0.75 是信賴度：15 ÷ 20。還要再除以 B 平常的比例。',
          '信賴度 0.75，除以 B 平常的比例 0.5，得到 1.5。',
          '3 是把信賴度拿去除以 A 的比例了；要除的是後面那一樣 B 的比例。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 每樣商品用一個位元代表，一張發票就是幾個位元合起來 */
enum { ONIGIRI = 1, TEA = 2, BAG = 4, COFFEE = 8, BREAD = 16 };

int receipts[10] = {
    ONIGIRI | TEA | BAG, ONIGIRI | TEA | BAG, ONIGIRI | TEA | BAG, ONIGIRI | TEA | BAG, ONIGIRI | COFFEE | BAG,
    COFFEE | BREAD | BAG, COFFEE | BREAD | BAG, TEA | BAG, COFFEE | BAG, BREAD | COFFEE,
};

/* 十張發票裡，items 裡的東西全都有的有幾張 */
int count(int items) {
    int total = 0;
    for (int i = 0; i < 10; i++) {
        if ((receipts[i] & items) == items) {
            total++;
        }
    }
    return total;
}

/* 規則「買了 from 也買 to」的支持度、信賴度、提升度 */
void rule(const char *name, int from, int to) {
    double support = count(from | to) / 10.0;
    double confidence = (double)count(from | to) / count(from);
    double lift = confidence / (count(to) / 10.0);
    printf("%s: support %.2f, confidence %.2f, lift %.2f\\n", name, support, confidence, lift);
}

int main(void) {
    rule("onigiri->bag", ONIGIRI, BAG);
    rule("onigiri->tea", ONIGIRI, TEA);
    rule("bread->coffee", BREAD, COFFEE);
    rule("coffee->bread", COFFEE, BREAD);
    return 0;
}
`,
      cpp: `#include <cstdio>

// 每樣商品用一個位元代表，一張發票就是幾個位元合起來
enum { ONIGIRI = 1, TEA = 2, BAG = 4, COFFEE = 8, BREAD = 16 };

const int receipts[10] = {
    ONIGIRI | TEA | BAG, ONIGIRI | TEA | BAG, ONIGIRI | TEA | BAG, ONIGIRI | TEA | BAG, ONIGIRI | COFFEE | BAG,
    COFFEE | BREAD | BAG, COFFEE | BREAD | BAG, TEA | BAG, COFFEE | BAG, BREAD | COFFEE,
};

// 十張發票裡，items 裡的東西全都有的有幾張
int count(int items) {
    int total = 0;
    for (int receipt : receipts) {
        if ((receipt & items) == items) {
            total++;
        }
    }
    return total;
}

// 規則「買了 from 也買 to」的支持度、信賴度、提升度
void rule(const char* name, int from, int to) {
    double support = count(from | to) / 10.0;
    double confidence = static_cast<double>(count(from | to)) / count(from);
    double lift = confidence / (count(to) / 10.0);
    std::printf("%s: support %.2f, confidence %.2f, lift %.2f\\n", name, support, confidence, lift);
}

int main() {
    rule("onigiri->bag", ONIGIRI, BAG);
    rule("onigiri->tea", ONIGIRI, TEA);
    rule("bread->coffee", BREAD, COFFEE);
    rule("coffee->bread", COFFEE, BREAD);
}
`,
      java: `import java.util.List;

public class Main {
    // 十張發票：每一張買了哪些東西
    static List<List<String>> receipts = List.of(
        List.of("onigiri", "tea", "bag"), List.of("onigiri", "tea", "bag"), List.of("onigiri", "tea", "bag"),
        List.of("onigiri", "tea", "bag"), List.of("onigiri", "coffee", "bag"), List.of("coffee", "bread", "bag"),
        List.of("coffee", "bread", "bag"), List.of("tea", "bag"), List.of("coffee", "bag"), List.of("bread", "coffee"));

    // 十張發票裡，items 裡的東西全都有的有幾張
    static int count(String... items) {
        int total = 0;
        for (List<String> receipt : receipts) {
            if (receipt.containsAll(List.of(items))) {
                total++;
            }
        }
        return total;
    }

    // 規則「買了 from 也買 to」的支持度、信賴度、提升度
    static void rule(String from, String to) {
        double support = count(from, to) / 10.0;
        double confidence = (double) count(from, to) / count(from);
        double lift = confidence / (count(to) / 10.0);
        System.out.printf("%s->%s: support %.2f, confidence %.2f, lift %.2f%n", from, to, support, confidence, lift);
    }

    public static void main(String[] args) {
        rule("onigiri", "bag");
        rule("onigiri", "tea");
        rule("bread", "coffee");
        rule("coffee", "bread");
    }
}
`,
      python: `# 十張發票：每一張買了哪些東西
receipts = [
    {"onigiri", "tea", "bag"}, {"onigiri", "tea", "bag"}, {"onigiri", "tea", "bag"},
    {"onigiri", "tea", "bag"}, {"onigiri", "coffee", "bag"}, {"coffee", "bread", "bag"},
    {"coffee", "bread", "bag"}, {"tea", "bag"}, {"coffee", "bag"}, {"bread", "coffee"},
]


def count(*items):
    """十張發票裡，items 裡的東西全都有的有幾張"""
    return sum(1 for receipt in receipts if set(items) <= receipt)


def rule(first, then):
    """規則「買了 first 也買 then」的支持度、信賴度、提升度"""
    support = count(first, then) / len(receipts)
    confidence = count(first, then) / count(first)
    lift = confidence / (count(then) / len(receipts))
    print(f"{first}->{then}: support {support:.2f}, confidence {confidence:.2f}, lift {lift:.2f}")


rule("onigiri", "bag")
rule("onigiri", "tea")
rule("bread", "coffee")
rule("coffee", "bread")
`,
      output: 'onigiri->bag: support 0.50, confidence 1.00, lift 1.11\nonigiri->tea: support 0.40, confidence 0.80, lift 1.60\nbread->coffee: support 0.30, confidence 1.00, lift 2.00\ncoffee->bread: support 0.30, confidence 0.60, lift 2.00',
    },
    uses: [
      '賣場和便利商店：哪些東西適合做組合優惠、擺在同一區。',
      '購物網站的「經常一起購買」：你把一樣東西放進購物車，它列出常跟這樣東西一起被買的其他商品。',
      '網站的瀏覽紀錄：看了這一頁的人，接下來常去哪一頁，用來安排連結和選單。',
      '醫療和藥物安全：從大量的就醫紀錄裡，找出哪些症狀、哪些用藥常常一起出現，當成進一步研究的線索。',
    ],
    sandbox,
  };

  const FROM_INK = '#9cc3f5';   // 規則前面那一樣是藍色，後面那一樣是黃色（kit.NEW）
  // 圖：最上面一行是現在看的規則；十張發票排成兩欄，前一樣塗藍、後一樣塗黃；兩樣都有的那幾張整張加上粗框
  page.draw = (kit, s) => {
    const [from, to] = RULES[s.rule]; const W = 320; const ROW = 32; const TOP = 30; const H = TOP + 8 + ROW * 5; const COL = 154;
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    kit.svgText(svg, W / 2, 17, `買了${from} → 也買${to}`, 13);
    RECEIPTS.forEach((receipt, k) => {
      const x = 8 + Math.floor(k / 5) * COL; const y = TOP + (k % 5) * ROW; const both = receipt.includes(from) && receipt.includes(to);
      add('rect', { x, y: y + 2, width: COL - 6, height: ROW - 6, rx: 5, fill: both ? '#fff7d6' : '#fafaf7', stroke: both ? '#b45309' : '#d9d2c4', 'stroke-width': both ? 2 : 1 });
      kit.svgText(svg, x + 11, y + ROW / 2 - 1, String(k + 1), 10);
      receipt.forEach((item, n) => {
        const left = x + 22 + n * 42;
        add('rect', { x: left, y: y + 7, width: 39, height: ROW - 16, rx: 4, fill: item === from ? FROM_INK : item === to ? kit.NEW : '#eef2f7' });
        kit.svgText(svg, left + 19.5, y + ROW / 2 - 1, item, 11);
      });
    });
    return svg;
  };

  page.math = { RECEIPTS, RULES, count, measure };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'association', page);
})(typeof window !== 'undefined' ? window : globalThis);
