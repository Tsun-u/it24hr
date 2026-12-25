// classroom/probability/data_summary.js — 機率統計小教室「一組資料怎麼描述」這一頁：講義內容、一家小公司的薪水加進老闆之後平均數和中位數怎麼動的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的小公司：九位員工的月薪（萬元），和老闆的月薪（可以加薪）
  const STAFF = [3, 3, 3, 4, 4, 4, 4, 5, 6];
  const BOSS = 44;                                           // 開頭那則廣告裡，老闆的月薪
  const PAY = { low: 14, mid: 24, high: BOSS };              // 沙盒裡可以替老闆選的月薪
  const mean = (data) => data.reduce((sum, x) => sum + x, 0) / data.length;
  // 中位數：排好之後正中間的那一個；個數是偶數就取中間兩個的平均
  const median = (data) => { const sorted = [...data].sort((a, b) => a - b); const mid = sorted.length / 2; return sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2; };
  const people = (s) => (s.boss ? [...STAFF, PAY[s.boss]] : STAFF);   // s.boss 是 null（不算老闆）或 PAY 的鍵
  const num = (n) => String(Number(n.toFixed(2)) + 0);

  const sandbox = {
    hint: '把老闆算進來，再把他的月薪調高，看綠色的平均數和橘色的中位數各動了多少。',
    ops: [{ op: 'without', label: '不算老闆' }, { op: 'low', label: '老闆領 14 萬' }, { op: 'mid', label: '老闆領 24 萬' }, { op: 'high', label: '老闆領 44 萬' }],
    init: () => ({ boss: null }),
    apply(state, op) { return { boss: PAY[op] ? op : null }; },
    label(op, s) {
      const data = people(s); const m = mean(data); const under = data.filter(x => x < m).length;
      const head = s.boss ? `10 個人，老闆月薪 ${PAY[s.boss]} 萬` : '9 位員工，不算老闆';
      return `${head}\n平均數 ${num(m)} 萬，中位數 ${num(median(data))} 萬\n${data.length} 個人裡有 ${under} 個人低於平均`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '一家十個人的小公司在徵人，廣告寫「本公司平均月薪 8 萬」。你去上班之後發現，同事們的月薪都在 3 萬到 6 萬之間。廣告說謊了嗎？',
    summary: '廣告沒有說謊，但它挑了一個對自己有利的數字。九位員工的月薪加起來 36 萬，老闆自己領 44 萬，十個人平均剛好 8 萬；可是十個人裡有九個人低於這個平均。把十個人照薪水排好，站在正中間的人領 4 萬，這個數叫中位數，它比較接近「一般人領多少」。平均數會被少數很大的數字拉走，中位數不會。下次看到「平均」兩個字，薪水、房價、存款，先想一想這組數字裡有沒有幾個特別大的，再問一句：中位數是多少？',
    review: [
      { text: '前面幾頁用期望值描述「中心在哪裡」，用標準差描述「散得多開」。那些是從機率算出來的。', see: 'variance' },
      '先想想看：現在手上沒有機率，只有一堆實際的數字，例如十個人的月薪。要用一個數字代表「這群人大概領多少」，最直接的做法是全部加起來除以人數。如果裡面有一個人領得比別人多十倍，這個算出來的數字還能代表大家嗎？',
      { quote: '這一頁要學會的事：描述一組資料的中心，有平均數和中位數兩種常用的數字。資料裡有極端值的時候，兩個會差很多，要知道各自在說什麼。' },
    ],
    frames: ['without', 'low', 'mid', 'high'],
    concept: [
      '平均數（mean）是全部加起來除以個數。它用到每一個數，可以想成蹺蹺板的平衡點：把每個人放在自己薪水的位置上，支點放在平均數，兩邊剛好平衡。一個坐得很遠的人，會把支點拉過去一大段。',
      '中位數（median）是把資料從小排到大，站在正中間的那一個；個數是偶數的時候，取中間兩個的平均。一半的資料比它小，一半比它大。它只看「排第幾」，不看最大的那個數到底多大。',
      '眾數（mode）是出現最多次的值。它適合描述不能加減的資料，例如最多人穿的鞋號、最多人選的飲料。',
      '比其他資料大很多或小很多的值，叫極端值（outlier）。平均數會被極端值拉走，中位數幾乎不動。薪資、房價、存款這類資料，少數人特別高，分布拖著一條長長的右尾巴，平均數通常比中位數大，比較能代表「一般人」的是中位數。',
      '中位數的想法可以推廣：第 $k$ 百分位數（percentile）是「有 $k\\%$ 的資料小於等於它」的那個值。中位數就是第 50 百分位數；第 25、第 75 百分位數把資料切成四等分。考試的 PR 值也是這個意思：PR 90 代表贏過 90% 的人。',
      { text: '除了中心，還要看分散。一組資料的標準差算法跟上一組一樣：每個值離平均多遠，平方之後取平均，再開根號。手上的資料只是從一大群裡抽出來的一小部分時，習慣把「除以個數 $n$」改成「除以 $n - 1$」，叫樣本標準差。', see: 'variance' },
    ],
    traps: [
      { wrong: '平均數就是排在中間的那個人', right: '排在中間的是中位數。平均數是蹺蹺板的平衡點，可能落在幾乎沒有人的位置。' },
      { wrong: '一定有一半的人高於平均、一半低於平均', right: '那是中位數的性質。這家公司十個人裡有九個人低於平均。' },
      { wrong: '平均很高，代表大部分的人都很高', right: '可能只是少數幾個特別高。平均月薪 8 萬的公司，九位員工都不到 6 萬。' },
      { wrong: '中位數比較誠實，所以永遠該用中位數', right: '看要回答什麼問題。想知道「一般人領多少」用中位數；想知道公司每個月總共要發多少薪水，要用平均數乘上人數，中位數算不出來。' },
      { wrong: 'PR 90 就是考了 90 分', right: 'PR 值說的是名次：贏過 90% 的人。考幾分才會是 PR 90，要看全部的人考得怎麼樣。' },
    ],
    examples: [
      { title: '例題 1：開頭的公司。九位員工的月薪是 3、3、3、4、4、4、4、5、6 萬，老闆是 44 萬。十個人的平均數和中位數各是多少？',
        steps: [
          { line: '$3 + 3 + 3 + 4 + 4 + 4 + 4 + 5 + 6 + 44 = 80$', why: '先把十個人的月薪加起來。員工合起來 36 萬，老闆一個人 44 萬。' },
          { line: '$80 \\div 10 = 8$', why: '平均數：總和除以人數。' },
          { line: '排好：3、3、3、4、4、4、4、5、6、44', why: '中位數要先從小排到大。' },
          { line: '$\\dfrac{4 + 4}{2} = 4$', why: '十個人是偶數，取第 5 個和第 6 個的平均。' },
        ],
        answer: '平均數 8 萬，中位數 4 萬。廣告寫的 8 萬是真的，但九位員工都領不到。' },
      { title: '例題 2：變化。老闆替自己加薪到 84 萬，其他人不變。平均數和中位數變成多少？',
        steps: [
          { line: '$\\dfrac{36 + 84}{10} = 12$', why: '只有一個數變了，平均數就從 8 萬變成 12 萬。' },
          { line: '排好：3、3、3、4、4、4、4、5、6、84', why: '老闆本來就排在最後，加薪之後順序沒有變。' },
          { line: '中位數 $= 4$', why: '中間的兩個人沒有變。' },
        ],
        answer: '平均數變成 12 萬，中位數還是 4 萬。沒有任何一位員工加薪，「平均月薪」卻多了 4 萬。' },
      { title: '例題 3：百分位數。全年級 400 人，你這次考試排第 40 名。你的 PR 值大約是多少？',
        steps: [
          { line: '$400 - 40 = 360$', why: '排第 40 名，表示有 360 個人的成績比你低。' },
          { line: '$\\dfrac{360}{400} = 90\\%$', why: '贏過的人佔全部的比例。' },
        ],
        answer: 'PR 90：你贏過大約 90% 的人，也就是落在第 90 百分位數附近。' },
      { title: '例題 4：反過來問。五個人的平均月薪是 6 萬，其中四個人是 3、4、4、5 萬。第五個人領多少？這五個人的中位數是多少？',
        steps: [
          { line: '$6 \\times 5 = 30$', why: '平均數乘上人數，得到五個人的總和。' },
          { line: '$30 - (3 + 4 + 4 + 5) = 14$', why: '扣掉已經知道的四個人。' },
          { line: '排好：3、4、4、5、14，中位數是 4', why: '五個人是奇數，正中間是第 3 個。' },
        ],
        answer: '第五個人領 14 萬。平均是 6 萬，但中位數只有 4 萬，五個人裡有四個人低於平均。' },
    ],
    tryit: [
      { extends: 'review', prompt: '開頭那家公司（九位員工加上月薪 44 萬的老闆）又請了一位月薪 4 萬的新人，變成 11 個人。平均數和中位數會怎麼變？',
        options: ['兩個都不變', '平均數變小一點，中位數不變', '平均數不變，中位數變小', '兩個都變大'], answer: 1,
        why: [
          '新人的月薪比原本的平均 8 萬低，會把平均數往下拉。',
          '平均數變成 $\\dfrac{84}{11} \\approx 7.64$ 萬。排好之後正中間（第 6 個）還是 4 萬。',
          '多了一個比平均低的人，平均數一定會變。',
          '新人的月薪比平均低，不會讓平均數變大。',
        ] },
      { prompt: '五個數：2、4、4、5、10。下面哪一個說法是對的？',
        options: ['平均數是 4，中位數是 5', '平均數和中位數都是 4', '平均數和中位數都是 5', '平均數是 5，中位數是 4'], answer: 3,
        why: [
          '兩個數字放反了。',
          '平均數是 $\\dfrac{25}{5} = 5$，被 10 拉高了。',
          '排好之後正中間的是第 3 個數 4，不是 5。',
          '總和 25 除以 5 是 5；排好之後正中間的是 4。10 這個比較大的數把平均數拉過去了。',
        ] },
      { prompt: '想讓人知道「這個社區一般的房子大概多少錢」，社區裡有幾戶特別貴的豪宅。用哪一個數字比較合適？',
        options: ['平均數，因為它用到每一戶的價錢', '最貴的那一戶', '中位數，因為它不會被少數豪宅拉高', '眾數，因為它一定存在'], answer: 2,
        why: [
          '用到每一戶正是問題所在：幾戶豪宅就能把平均數拉得比大多數房子都貴。',
          '最貴的那一戶代表不了一般的房子。',
          '一半的房子比它便宜、一半比它貴，幾戶豪宅再貴也只算「比較貴的那一半」。',
          '房價幾乎每一戶都不一樣，眾數沒有什麼意義。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 平均數：全部加起來除以個數 */
double mean(const double data[], int n) {
    double sum = 0;
    for (int i = 0; i < n; i++) {
        sum += data[i];
    }
    return sum / n;
}

/* 中位數：先從小排到大（插入排序），再取正中間；個數是偶數取中間兩個的平均 */
double median(const double data[], int n) {
    double sorted[20];
    for (int i = 0; i < n; i++) {
        int j = i;
        while (j > 0 && sorted[j - 1] > data[i]) {
            sorted[j] = sorted[j - 1];
            j--;
        }
        sorted[j] = data[i];
    }
    return n % 2 == 1 ? sorted[n / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
}

int main(void) {
    /* 老闆放在最前面，九位員工放在後面 */
    double pay[] = {44, 3, 3, 3, 4, 4, 4, 4, 5, 6};
    printf("without boss: mean %.2f, median %.2f\\n", mean(pay + 1, 9), median(pay + 1, 9));
    printf("with boss: mean %.2f, median %.2f\\n", mean(pay, 10), median(pay, 10));
    return 0;
}
`,
      cpp: `#include <algorithm>
#include <cstdio>
#include <vector>

// 平均數：全部加起來除以個數
double mean(const std::vector<double> &data) {
    double sum = 0;
    for (double x : data) {
        sum += x;
    }
    return sum / data.size();
}

// 中位數：先從小排到大，再取正中間；個數是偶數取中間兩個的平均
double median(std::vector<double> data) {
    std::sort(data.begin(), data.end());
    std::size_t n = data.size();
    return n % 2 == 1 ? data[n / 2] : (data[n / 2 - 1] + data[n / 2]) / 2;
}

int main() {
    std::vector<double> staff = {3, 3, 3, 4, 4, 4, 4, 5, 6};
    std::vector<double> everyone = staff;
    everyone.push_back(44);   // 把老闆算進來
    std::printf("without boss: mean %.2f, median %.2f\\n", mean(staff), median(staff));
    std::printf("with boss: mean %.2f, median %.2f\\n", mean(everyone), median(everyone));
}
`,
      java: `import java.util.Arrays;

public class Main {
    // 平均數：全部加起來除以個數
    static double mean(double[] data) {
        double sum = 0;
        for (double x : data) {
            sum += x;
        }
        return sum / data.length;
    }

    // 中位數：先從小排到大，再取正中間；個數是偶數取中間兩個的平均
    static double median(double[] data) {
        double[] sorted = data.clone();
        Arrays.sort(sorted);
        int n = sorted.length;
        return n % 2 == 1 ? sorted[n / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
    }

    public static void main(String[] args) {
        double[] staff = {3, 3, 3, 4, 4, 4, 4, 5, 6};
        double[] everyone = {3, 3, 3, 4, 4, 4, 4, 5, 6, 44};   // 把老闆算進來
        System.out.printf("without boss: mean %.2f, median %.2f%n", mean(staff), median(staff));
        System.out.printf("with boss: mean %.2f, median %.2f%n", mean(everyone), median(everyone));
    }
}
`,
      python: `def mean(data):
    """平均數：全部加起來除以個數"""
    return sum(data) / len(data)


def median(data):
    """中位數：先從小排到大，再取正中間；個數是偶數取中間兩個的平均"""
    ordered = sorted(data)
    n = len(ordered)
    if n % 2 == 1:
        return ordered[n // 2]
    return (ordered[n // 2 - 1] + ordered[n // 2]) / 2


staff = [3, 3, 3, 4, 4, 4, 4, 5, 6]
everyone = staff + [44]   # 把老闆算進來
print(f"without boss: mean {mean(staff):.2f}, median {median(staff):.2f}")
print(f"with boss: mean {mean(everyone):.2f}, median {median(everyone):.2f}")
`,
      output: 'without boss: mean 4.00, median 4.00\nwith boss: mean 8.00, median 4.00',
    },
    uses: [
      '讀薪資和房價的新聞：這類資料少數人特別高，所以「平均」常常比大多數人的實際數字高。看到平均數，找找看同一份資料有沒有附中位數。',
      '比較兩個選擇：兩家餐廳的平均評分一樣，一家是大家都給 4 分，另一家是一半 5 分、一半 3 分。只看平均分不出來，要連分散的程度一起看。',
      '網站的回應速度：工程師很少只看平均回應時間，會看第 95、第 99 百分位數，意思是「最慢的那 5%、1% 的人等了多久」。平均很快，不代表沒有人等很久。',
      '機器學習：訓練模型之前，第一件事是把每一欄資料的平均數、中位數、最大最小值列出來看。平均數和中位數差很多的欄位，通常藏著極端值或打錯的數字，要先處理。',
    ],
    sandbox,
  };

  // 圖：一條數線（月薪，萬元），每個人是一個點，一樣的薪水往上疊。綠色三角形標平均數，橘色三角形標中位數
  const COLOR = { staff: '#2563eb', boss: '#dc2626', mean: '#15803d', median: '#b45309' };
  page.draw = (kit, s) => {
    const data = people(s); const W = 320; const H = 150; const LEFT = 18; const RIGHT = 302; const AXIS = 78; const MAX = 50;
    const at = (value) => LEFT + (RIGHT - LEFT) * value / MAX;
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    add('line', { x1: LEFT, y1: AXIS, x2: RIGHT, y2: AXIS, stroke: kit.INK, 'stroke-width': 1.5 });
    for (let tick = 0; tick <= MAX; tick += 5) { add('line', { x1: at(tick), y1: AXIS - 4, x2: at(tick), y2: AXIS + 4, stroke: kit.INK, 'stroke-width': 1 }); kit.svgText(svg, at(tick), AXIS + 14, String(tick), 10); }
    const stacked = {};   // 同一個薪水已經疊了幾個點
    data.forEach((pay, k) => {
      const level = stacked[pay] = (stacked[pay] || 0) + 1;
      add('circle', { cx: at(pay), cy: AXIS - 3 - level * 7, r: 2.8, fill: s.boss && k === data.length - 1 ? COLOR.boss : COLOR.staff });
    });
    // 兩個三角形指著數線：平均數在上排、中位數在下排，字寫在三角形的旁邊（靠右邊界時改寫在左邊）
    const mark = (value, y, color, word) => {
      const x = at(value); const side = x > W - 110 ? -1 : 1;
      add('polygon', { points: `${x},${y} ${x - 6},${y + 11} ${x + 6},${y + 11}`, fill: color });
      kit.svgText(svg, x + side * 46, y + 6, `${word} ${num(value)}`, 11).style.fill = color;
    };
    mark(mean(data), AXIS + 22, COLOR.mean, '平均數');
    mark(median(data), AXIS + 44, COLOR.median, '中位數');
    return svg;
  };

  page.math = { STAFF, BOSS, PAY, mean, median, people };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'data_summary', page);
})(typeof window !== 'undefined' ? window : globalThis);
