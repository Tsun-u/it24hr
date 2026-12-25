// classroom/data_mining/overview.js — 資料探勘小教室「資料探勘在做什麼」這一頁：講義內容、十張發票裡數哪兩樣東西常一起出現的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的十張發票（編出來的示意資料）：每一張買了哪些東西
  const RECEIPTS = [
    ['牛奶', '麵包'], ['牛奶', '麵包', '雞蛋'], ['尿布', '啤酒', '洋芋片'], ['牛奶', '麵包'], ['尿布', '啤酒'],
    ['麵包', '雞蛋'], ['牛奶', '尿布', '啤酒'], ['牛奶', '麵包', '雞蛋'], ['啤酒', '洋芋片'], ['牛奶', '尿布'],
  ];
  // 沙盒裡可以選來數的幾組商品
  const PAIRS = { milk_bread: ['牛奶', '麵包'], diaper_beer: ['尿布', '啤酒'], bread_egg: ['麵包', '雞蛋'], beer_chips: ['啤酒', '洋芋片'], milk_diaper: ['牛奶', '尿布'] };
  const has = (receipt, item) => receipt.includes(item);
  // 這一組在十張發票裡：有第一樣的幾張、有第二樣的幾張、兩樣都有的幾張
  const count = (pair) => {
    const [a, b] = PAIRS[pair];
    return { a, b, withA: RECEIPTS.filter(r => has(r, a)).length, withB: RECEIPTS.filter(r => has(r, b)).length, both: RECEIPTS.filter(r => has(r, a) && has(r, b)).length };
  };

  const sandbox = {
    hint: '老闆想知道哪些東西常被一起買。選兩樣，數一數；再跟「它本來就有多常見」比：比例高出很多的，才算找到一個規律。',
    ops: Object.entries(PAIRS).map(([op, [a, b]]) => ({ op, label: `${a}和${b}` })),
    init: () => ({ pair: 'diaper_beer' }),
    apply(state, op) { return { pair: op === 'start' ? 'diaper_beer' : op }; },
    label(op, s) {
      const { a, b, withA, withB, both } = count(s.pair);
      // 買了 a 的人裡有多少也買 b，跟全部發票裡 b 有多常見比
      const among = Math.round(100 * both / withA); const overall = Math.round(100 * withB / RECEIPTS.length);
      const verdict = among >= overall + 20 ? '高出很多：值得再查為什麼' : among > overall ? '只高一點：可能只是碰巧' : '沒有比較高：不算常一起買';
      return `有${a}的 ${withA} 張裡，${both} 張也有${b}（${among}%）\n全部 ${RECEIPTS.length} 張裡，有${b}的是 ${withB} 張（${overall}%）\n${verdict}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '有個流傳了三十年的故事：一家超市分析發票，發現買尿布的人常常順手買啤酒，於是把這兩樣東西擺在一起，業績大增。這個故事是真的嗎？',
    summary: '一半是真的。1992 年確實有顧問分析了一百多萬筆購物紀錄，發現傍晚有人同時買啤酒和尿布；但那家連鎖店並沒有因此把兩樣東西擺在一起，「業績大增」是後來越傳越精彩的部分。這個故事剛好說明資料探勘的兩件事：從一大堆紀錄裡找出沒人事先知道的規律，是做得到的；但「找到一個規律」離「這個規律有用」還有一段路，中間要有人去問它是不是巧合、為什麼會這樣、照著做划不划算。下次聽到「大數據發現了某某」，可以多問一句：然後呢，有人照著做了嗎？結果怎麼樣？',
    review: [
      '店裡每結一次帳就多一筆紀錄：幾點、買了什麼、花了多少。一家店一天幾千筆，一年就是上百萬筆。這些紀錄本來只是拿來對帳的。',
      '先想想看：老闆想知道「哪些東西常常被一起買」。如果只有十張發票，你會怎麼找？如果是一百萬張、一千種商品呢？你會先猜幾組再去數，還是有辦法讓電腦自己把常見的組合找出來？',
      { quote: '這一頁要學會的事：資料探勘是從大量的紀錄裡，找出事先沒有人知道、而且可能有用的規律。找到之後，還要檢查它是不是真的、有沒有用。' },
    ],
    frames: ['diaper_beer', 'milk_bread', 'bread_egg', 'beer_chips', 'milk_diaper'],
    concept: [
      '資料探勘（data mining）做的事，是從大量的資料裡找出規律（pattern）。跟「查資料」不一樣：查資料是你已經知道要問什麼（這位會員上個月買了什麼），資料探勘是連問題都還沒有，讓資料自己把值得注意的地方浮出來（哪些東西常常一起買、客人可以分成哪幾種）。',
      '它通常分成幾個步驟：把資料收集在一起；清理（補上沒填的、修掉打錯的）；挑方法去找規律；檢查找到的規律可不可信；最後才是拿去用。實際做的時候，大部分的時間花在前兩步。這一整個流程也叫「從資料裡發現知識」（knowledge discovery）。',
      '常見的任務有四種，也是這門課後面的主角。關聯：哪些東西常一起出現。分群：不事先告訴電腦答案，讓它把像的放在一起。分類：有一批已經知道答案的例子，學會判斷新的。異常偵測：找出跟大家都不像的那一個。',
      { text: '找到規律不等於找到原因。兩樣東西常被一起買，可能是一個帶動另一個，也可能只是同一群人、同一個時段的習慣。資料只說了「一起出現」。', see: 'probability/correlation' },
      { text: '找到規律也不等於它是真的。拿一千種商品兩兩去比，有將近五十萬種組合；裡面一定有一些只是碰巧一起出現。找得越多，越要小心把巧合當成發現。', see: 'probability/hypothesis_test' },
      '這門課會跟機率統計、機器學習互相連著用。大致的分工是：統計提供「這是不是巧合」的判斷方法，資料探勘著重從大量資料裡把規律找出來，機器學習著重讓電腦從例子裡學會預測。三邊的界線並不清楚，很多方法三門課都會教。',
    ],
    traps: [
      { wrong: '超市把啤酒和尿布擺在一起之後業績大增，這是資料探勘最有名的成功案例', right: '分析是真的：1992 年有顧問替一家連鎖藥妝店分析了大約 120 萬筆購物紀錄，發現傍晚有人同時買這兩樣。但那家店沒有因此調整貨架，「擺在一起、業績大增」是故事流傳的過程中加上去的。', cite: ['dss', 'forbes'] },
      { wrong: '資料夠多，規律就會自己跳出來，而且一定是對的', right: '資料越多、比的組合越多，碰巧出現的「規律」也越多。找到之後要檢查：換一批資料還在不在？有沒有合理的解釋？' },
      { wrong: '兩樣東西常一起出現，所以一個造成了另一個', right: '一起出現只是相關。買尿布的人順手買啤酒，不代表尿布讓人想喝啤酒；可能只是下班順路採買的同一群人。' },
      { wrong: '資料探勘就是機器學習，只是換個名字', right: '兩者重疊很多，但重點不同。資料探勘常常沒有標準答案，目的是發現；機器學習多半有明確要預測的東西，目的是學會做一件事。' },
      { wrong: '只要是自己手上的資料，想怎麼分析都可以', right: '從購物紀錄可以推測出很多當事人沒有說的事。能分析，不代表可以分析、可以拿來用；個人資料怎麼用有法規，也有該不該的問題。' },
    ],
    examples: [
      { title: '例題 1：開頭的故事。把查得到的部分和查不到的部分分開。',
        steps: [
          { line: '查得到：1992 年，分析約 25 家店、約 120 萬筆購物紀錄', why: '做分析的顧問後來在演講裡提過這件事，也有記者去問過他本人。' },
          { line: '查得到：傍晚 5 點到 7 點，有人同時買啤酒和尿布', why: '這是當時分析出來的幾個發現之一。' },
          { line: '查不到：把兩樣東西擺在一起、業績大增', why: '記者問「店家有沒有因此調整貨架」，得到的回答是沒有。' },
        ],
        answer: '故事的前半是真的，後半是傳說。找到規律是一回事，有沒有人照著做、做了有沒有用，是另一回事。' },
      { title: '例題 2：自己數一次。圖上的十張發票裡，尿布和啤酒一起出現了幾次？有買尿布的發票裡，有多少比例也買了啤酒？',
        steps: [
          { line: '有尿布的發票：第 3、5、7、10 張，共 4 張', why: '先找出有第一樣東西的發票。' },
          { line: '其中也有啤酒的：第 3、5、7 張，共 3 張', why: '在這 4 張裡，再看有沒有第二樣。' },
          { line: '$\\dfrac{3}{4} = 75\\%$', why: '兩樣都有的張數，除以有尿布的張數。' },
        ],
        answer: '一起出現 3 次。有買尿布的發票裡，75% 也買了啤酒。這種「買了 A 的人有多少也買 B」的數法，之後的關聯規則那一頁會正式定義。' },
      { title: '例題 3：反過來問。同樣十張發票，有買牛奶的人裡，有多少比例也買了尿布？這能說明「買牛奶的人會買尿布」嗎？',
        steps: [
          { line: '有牛奶的發票：第 1、2、4、7、8、10 張，共 6 張', why: '先找出有牛奶的發票。' },
          { line: '其中也有尿布的：第 7、10 張，共 2 張', why: '再看這 6 張裡有沒有尿布。' },
          { line: '$\\dfrac{2}{6} \\approx 33\\%$', why: '兩樣都有的，除以有牛奶的。' },
          { line: '全部 10 張裡有尿布的：4 張，也就是 $40\\%$', why: '拿來比較：不管買不買牛奶，本來就有四成的發票有尿布。' },
        ],
        answer: '33%，比全部發票的 40% 還低。買牛奶的人並沒有比較常買尿布。一個比例高不高，要跟「本來就有多常見」比才知道。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣的十張發票，牛奶和麵包一起出現了幾張？',
        options: ['3 張', '4 張', '5 張', '6 張'], answer: 1,
        why: [
          '再數一次：第 1、2、4、8 張都同時有牛奶和麵包。',
          '第 1、2、4、8 張，共 4 張。這是十張裡最常一起出現的一組。',
          '5 是有麵包的發票張數，其中第 6 張沒有牛奶。',
          '6 是有牛奶的發票張數，其中第 7、10 張沒有麵包。',
        ] },
      { prompt: '下面哪一件事最像資料探勘在做的事？',
        options: ['查出某位會員上個月買了哪些東西', '從一百萬筆購物紀錄裡，找出可以把客人分成哪幾種', '算出上個月的總營業額', '把紙本的發票掃描成電子檔'], answer: 1,
        why: [
          '這是查詢：問題很明確，答案就在資料裡。',
          '事先不知道會分成幾種、怎麼分，要讓資料自己顯現出來。這是資料探勘裡的分群。',
          '這是加總，問題和算法都很明確。',
          '這是把資料準備好，還沒有開始找規律。',
        ] },
      { prompt: '關於「啤酒與尿布」的故事，下面哪一個說法跟查得到的事實相符？',
        options: ['整個故事都是編的，從來沒有人做過這個分析', '超市把兩樣東西擺在一起之後，啤酒的銷量翻倍', '有顧問分析過購物紀錄並發現這個現象，但店家沒有因此調整貨架', '這是 2010 年以後才有的大數據案例'], answer: 2,
        why: [
          '分析是真的做過，1992 年。',
          '沒有查到店家因此調整陳列的紀錄，當事人也說沒有。',
          '這是目前查得到的版本：發現是真的，後面的「業績大增」沒有發生。',
          '分析是 1992 年做的，比「大數據」這個詞流行的時間早得多。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 每樣商品用一個位元代表，一張發票就是幾個位元合起來 */
enum { MILK = 1, BREAD = 2, EGG = 4, DIAPER = 8, BEER = 16, CHIPS = 32 };

int receipts[10] = {
    MILK | BREAD, MILK | BREAD | EGG, DIAPER | BEER | CHIPS, MILK | BREAD, DIAPER | BEER,
    BREAD | EGG, MILK | DIAPER | BEER, MILK | BREAD | EGG, BEER | CHIPS, MILK | DIAPER,
};

/* 十張發票裡，a 和 b 兩樣都有的有幾張 */
int together(int a, int b) {
    int count = 0;
    for (int i = 0; i < 10; i++) {
        if ((receipts[i] & a) && (receipts[i] & b)) {
            count++;
        }
    }
    return count;
}

int main(void) {
    printf("milk+bread: %d\\n", together(MILK, BREAD));
    printf("diaper+beer: %d\\n", together(DIAPER, BEER));
    printf("milk+diaper: %d\\n", together(MILK, DIAPER));
    return 0;
}
`,
      cpp: `#include <cstdio>

// 每樣商品用一個位元代表，一張發票就是幾個位元合起來
enum { MILK = 1, BREAD = 2, EGG = 4, DIAPER = 8, BEER = 16, CHIPS = 32 };

const int receipts[10] = {
    MILK | BREAD, MILK | BREAD | EGG, DIAPER | BEER | CHIPS, MILK | BREAD, DIAPER | BEER,
    BREAD | EGG, MILK | DIAPER | BEER, MILK | BREAD | EGG, BEER | CHIPS, MILK | DIAPER,
};

// 十張發票裡，a 和 b 兩樣都有的有幾張
int together(int a, int b) {
    int count = 0;
    for (int receipt : receipts) {
        if ((receipt & a) && (receipt & b)) {
            count++;
        }
    }
    return count;
}

int main() {
    std::printf("milk+bread: %d\\n", together(MILK, BREAD));
    std::printf("diaper+beer: %d\\n", together(DIAPER, BEER));
    std::printf("milk+diaper: %d\\n", together(MILK, DIAPER));
}
`,
      java: `import java.util.List;

public class Main {
    // 十張發票：每一張買了哪些東西
    static List<List<String>> receipts = List.of(
        List.of("milk", "bread"), List.of("milk", "bread", "egg"), List.of("diaper", "beer", "chips"),
        List.of("milk", "bread"), List.of("diaper", "beer"), List.of("bread", "egg"),
        List.of("milk", "diaper", "beer"), List.of("milk", "bread", "egg"), List.of("beer", "chips"),
        List.of("milk", "diaper"));

    // 十張發票裡，a 和 b 兩樣都有的有幾張
    static int together(String a, String b) {
        int count = 0;
        for (List<String> receipt : receipts) {
            if (receipt.contains(a) && receipt.contains(b)) {
                count++;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        System.out.println("milk+bread: " + together("milk", "bread"));
        System.out.println("diaper+beer: " + together("diaper", "beer"));
        System.out.println("milk+diaper: " + together("milk", "diaper"));
    }
}
`,
      python: `# 十張發票：每一張買了哪些東西
receipts = [
    {"milk", "bread"}, {"milk", "bread", "egg"}, {"diaper", "beer", "chips"},
    {"milk", "bread"}, {"diaper", "beer"}, {"bread", "egg"},
    {"milk", "diaper", "beer"}, {"milk", "bread", "egg"}, {"beer", "chips"},
    {"milk", "diaper"},
]


def together(a, b):
    """十張發票裡，a 和 b 兩樣都有的有幾張"""
    count = 0
    for receipt in receipts:
        if a in receipt and b in receipt:
            count += 1
    return count


print(f"milk+bread: {together('milk', 'bread')}")
print(f"diaper+beer: {together('diaper', 'beer')}")
print(f"milk+diaper: {together('milk', 'diaper')}")
`,
      output: 'milk+bread: 4\ndiaper+beer: 3\nmilk+diaper: 2',
    },
    uses: [
      '賣場和網路商店：哪些東西常被一起買，可以拿來決定組合優惠、結帳頁的「順便帶一件」。',
      '銀行和信用卡：從幾百萬筆正常的交易裡，找出跟平常很不一樣的那一筆，在盜刷發生的當下攔住它。',
      '醫院和公共衛生：從就診紀錄裡看出某一區、某一週的某種症狀突然變多，比等通報更早發現疫情。',
      '機器學習和推薦系統：影音平台從大家看過什麼，找出「跟你口味相近的人」，再把他們喜歡、你還沒看過的推薦給你。這是這門課最後一頁的主題。',
    ],
    sources: [
      { id: 'dss', title: 'D. J. Power, "What is the “true story” about data mining, beer and diapers?", DSS News, 2002-11-10', url: 'https://www.dssresources.com/newsletters/66.php' },
      { id: 'forbes', title: 'Forbes, "Birth of a legend", 1998-04-06', url: 'https://www.forbes.com/forbes/1998/0406/6107128s1.html' },
    ],
    sandbox,
  };

  // 圖：十張發票排成兩欄，每一張列出買的東西。選到的兩樣東西標成黃色；兩樣都有的那幾張整張加上粗框
  page.draw = (kit, s) => {
    const [a, b] = PAIRS[s.pair]; const W = 320; const ROW = 34; const H = 16 + ROW * 5; const COL = 154;
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    RECEIPTS.forEach((receipt, k) => {
      const x = 8 + Math.floor(k / 5) * COL; const y = 8 + (k % 5) * ROW; const both = has(receipt, a) && has(receipt, b);
      add('rect', { x, y: y + 2, width: COL - 6, height: ROW - 6, rx: 5, fill: both ? '#fff7d6' : '#fafaf7', stroke: both ? '#b45309' : '#d9d2c4', 'stroke-width': both ? 2 : 1 });
      kit.svgText(svg, x + 11, y + ROW / 2 - 1, String(k + 1), 10);
      receipt.forEach((item, n) => {
        const left = x + 22 + n * 42; const picked = item === a || item === b;
        add('rect', { x: left, y: y + 7, width: 39, height: ROW - 16, rx: 4, fill: picked ? kit.NEW : '#eef2f7' });
        kit.svgText(svg, left + 19.5, y + ROW / 2 - 1, item, 11);
      });
    });
    return svg;
  };

  page.math = { RECEIPTS, PAIRS, count };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'overview', page);
})(typeof window !== 'undefined' ? window : globalThis);
