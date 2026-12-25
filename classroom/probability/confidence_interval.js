// classroom/probability/confidence_interval.js — 機率統計小教室「信賴區間」這一頁：講義內容、重複做 40 次民調各畫一條區間、看有幾條蓋到真正的值的沙盒（固定種子的模擬）（寫法見 classroom-handout skill）
(function (root) {
  const SEED = 2;
  const next = (x) => (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
  const TRUTH = 0.4;   // 母體裡真正的支持比例（做民調的人不知道）
  const POLLS = 40;    // 重複做幾次民調
  const SIZES = { n100: 100, n1000: 1000 };                       // 一次問幾個人
  const WIDTHS = { k1: 1, k2: 2, k3: 3 };                         // 區間取「結果 ± 幾個標準誤」
  const LEVEL = { k1: '68%', k2: '95%', k3: '99.7%' };            // 對應的信心水準（常態分布左右 1、2、3 個標準差）
  // 做 POLLS 次民調：每一次的 share 是樣本的支持比例，error 是用這一次的結果估的標準誤
  const polls = (size) => {
    let x = SEED; const list = [];
    for (let r = 0; r < POLLS; r += 1) {
      let yes = 0;
      for (let i = 0; i < size; i += 1) { x = next(x); yes += (x >> 16) % 100 < TRUTH * 100 ? 1 : 0; }
      const share = yes / size; list.push({ share, error: Math.sqrt(share * (1 - share) / size) });
    }
    return list;
  };
  // 每一次民調的區間 [low, high]，和它有沒有蓋到真正的值
  const intervals = (s) => polls(SIZES[s.size]).map(({ share, error }) => {
    const low = share - WIDTHS[s.width] * error; const high = share + WIDTHS[s.width] * error;
    return { share, low, high, hit: low <= TRUTH && TRUTH <= high };
  });
  const num = (n, digits = 3) => String(Number(n.toFixed(digits)) + 0);

  const sandbox = {
    hint: '每一條橫線是一次民調畫出來的區間。換區間的寬度、換問的人數，看有幾條蓋得到中間那條線。',
    ops: [{ op: 'k1', label: '± 1 個標準誤' }, { op: 'k2', label: '± 2 個標準誤' }, { op: 'k3', label: '± 3 個標準誤' }, { op: 'n100', label: '一次問 100 人' }, { op: 'n1000', label: '一次問 1000 人' }],
    init: () => ({ size: 'n1000', width: 'k2' }),
    apply(state, op) {
      if (op === 'start') return { size: 'n1000', width: 'k2' };
      return SIZES[op] ? { size: op, width: state.width } : { size: state.size, width: op };
    },
    label(op, s) {
      const list = intervals(s); const hits = list.filter(i => i.hit).length;
      const half = list.reduce((sum, i) => sum + (i.high - i.low) / 2, 0) / POLLS;
      return `每次問 ${SIZES[s.size]} 人，區間取結果 ± ${WIDTHS[s.width]} 個標準誤\n${POLLS} 條裡有 ${hits} 條蓋到 ${TRUTH}（信心水準 ${LEVEL[s.width]}）\n區間平均是結果 ± ${num(half)}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '新聞說某位候選人的支持度是 40%，後面接一句：「在 95% 的信心水準下，抽樣誤差為正負 3 個百分點。」這句話到底在保證什麼？',
    summary: '它在說：這份民調問到的是 40%，全體真正的支持度很可能在 37% 到 43% 之間。「95%」保證的是方法：同樣的做法重複很多次，每次都畫出「結果正負 3 個百分點」的區間，大約每 20 次有 19 次，區間會蓋到真正的支持度。它不保證這一次一定蓋到，也只管抽樣帶來的誤差，問法不好、挑的人不對，都不在這 3 個百分點裡。下次看到一個調查出來的數字，找找看它有沒有附上誤差的範圍；沒有附的，就當成它可能差不少。',
    review: [
      { text: '上一頁做的是：已經知道全體有四成的人支持，看每次隨機問一千人會得到什麼。結果大約 95% 落在 37% 到 43% 之間。', see: 'sampling' },
      '先想想看：真實的情況剛好反過來。做民調的人不知道全體真正的比例，手上只有這一次問到的 40%。上一頁的結論能不能倒過來用？如果「樣本的結果通常離真正的值不到 3 個百分點」，那「真正的值」離這一次的結果有多遠？',
      { quote: '這一頁要學會的事：用樣本估計母體的時候，除了估計的值，還要給一個範圍，叫信賴區間。信心水準說的是：照這個方法做，有多大的比例會把真正的值包在區間裡。' },
    ],
    frames: ['start', 'k1', 'k3', 'k2', 'n100'],
    concept: [
      '只報一個數字（40%）叫點估計。它幾乎不會剛好等於真正的值，而且看不出可能差多少。所以再加上一個範圍，寫成「估計值 ± 誤差範圍」，這個範圍叫信賴區間（confidence interval）。',
      { text: '誤差範圍是幾個標準誤。樣本的比例接近常態分布，所以取 1.96 個（大約 2 個）標準誤，就對應 95%：$\\hat{p} \\pm 1.96\\sqrt{\\dfrac{\\hat{p}(1 - \\hat{p})}{n}}$。$\\hat{p}$（唸作 p hat）是樣本算出來的比例，因為真正的 $p$ 不知道，標準誤也用 $\\hat{p}$ 來估。', see: 'sampling' },
      '95% 這個數字叫信心水準（confidence level）。它描述的是方法的命中率：真正的值是固定的，會變的是每次抽樣畫出來的區間。重複做很多次，大約 95% 的區間會蓋到真正的值。圖上每一條橫線是一次民調的區間，紅色的是沒蓋到的那幾次。',
      '想要更有把握，區間就得更寬：99% 的信心水準要取大約 2.58 個標準誤。想要區間更窄又不降低信心水準，只能增加樣本；因為標準誤除的是根號 $n$，區間要窄一半，樣本要四倍。',
      '民調常見的「一千多人、正負 3 個百分點」就是這樣算出來的。$\\hat{p}(1 - \\hat{p})$ 在 $\\hat{p} = 0.5$ 的時候最大，用它算最保守：$1.96\\sqrt{\\dfrac{0.25}{n}} = 0.03$，解出來 $n$ 大約是 1068。',
      '信賴區間只算進「抽樣」造成的誤差，前提是樣本是隨機抽的。題目的問法有引導、接電話的人跟不接的人想法不同、受訪者沒說實話，這些誤差都不在裡面，而且可能比 3 個百分點大得多。',
    ],
    traps: [
      { wrong: '95% 的信心水準，是說有 95% 的民眾支持度在 37% 到 43% 之間', right: '區間說的是「全體的支持比例」這一個數字可能落在哪裡，不是在描述每個人。' },
      { wrong: '真正的支持度有 95% 的機率落在這一次算出來的 37% 到 43% 裡面', right: '真正的支持度是一個固定的數，這個區間不是蓋到就是沒蓋到。比較準確的說法是：用這個方法畫的區間，有 95% 會蓋到它，而我們不知道這一次是不是那幸運的 95%。' },
      { wrong: '甲 42%、乙 39%，誤差正負 3 個百分點，所以甲領先', right: '甲可能在 39% 到 45%，乙可能在 36% 到 42%，兩個區間重疊了一大段。這份民調分不出誰領先。' },
      { wrong: '信心水準越高越好，所以都用 99.9% 就對了', right: '信心水準越高，區間越寬。寬到「支持度在 10% 到 70% 之間」，幾乎一定對，也幾乎沒有用。' },
      { wrong: '誤差正負 3 個百分點，代表這份民調最多只會差 3 個百分點', right: '這只是抽樣的誤差，而且每 20 次還是有 1 次會超過。問法、拒答、樣本挑得不隨機造成的偏差，都沒有算在裡面。' },
    ],
    examples: [
      { title: '例題 1：開頭的民調。隨機問 1000 人，有 40% 支持。算出 95% 的信賴區間。',
        steps: [
          { line: '$\\sqrt{\\dfrac{0.4 \\times 0.6}{1000}} \\approx 0.0155$', why: '先算標準誤，用樣本的比例 0.4 來估。' },
          { line: '$1.96 \\times 0.0155 \\approx 0.030$', why: '95% 的信心水準取 1.96 個標準誤，這就是誤差範圍。' },
          { line: '$0.4 \\pm 0.03 \\ \\Rightarrow\\ [0.37,\\ 0.43]$', why: '估計值往兩邊各加減誤差範圍。' },
        ],
        answer: '37% 到 43%，也就是新聞說的「40%，正負 3 個百分點」。' },
      { title: '例題 2：變化。同一份民調，改成 99% 的信心水準，區間變成多少？',
        steps: [
          { line: '$2.58 \\times 0.0155 \\approx 0.040$', why: '99% 要取大約 2.58 個標準誤。' },
          { line: '$0.4 \\pm 0.04 \\ \\Rightarrow\\ [0.36,\\ 0.44]$', why: '區間變寬了。' },
        ],
        answer: '36% 到 44%。把握從 95% 提高到 99%，代價是區間從正負 3 變成正負 4 個百分點。' },
      { title: '例題 3：比較兩個數字。同一份民調（1000 人），甲的支持度 42%，乙的支持度 39%。可以說甲領先嗎？',
        steps: [
          { line: '甲：$0.42 \\pm 0.03 \\ \\Rightarrow\\ [0.39,\\ 0.45]$', why: '兩個人的誤差範圍都大約是正負 3 個百分點。' },
          { line: '乙：$0.39 \\pm 0.03 \\ \\Rightarrow\\ [0.36,\\ 0.42]$', why: '各自畫出區間。' },
          { line: '$[0.39,\\ 0.42]$ 是兩個區間重疊的部分', why: '兩個人真正的支持度都可能落在這一段，也可能乙比甲高。' },
        ],
        answer: '不能。3 個百分點的差距在抽樣誤差的範圍裡，這份民調只能說兩人很接近。' },
      { title: '例題 4：反過來問。想讓 95% 信心水準下的誤差範圍不超過正負 3 個百分點，至少要隨機問多少人？',
        steps: [
          { line: '$1.96\\sqrt{\\dfrac{0.25}{n}} \\le 0.03$', why: '還不知道結果會是多少，就用最保守的 $\\hat{p} = 0.5$，這時候 $\\hat{p}(1 - \\hat{p})$ 最大。' },
          { line: '$n \\ge \\left(\\dfrac{1.96}{0.03}\\right)^2 \\times 0.25 \\approx 1067.1$', why: '兩邊平方，把 $n$ 解出來。' },
        ],
        answer: '至少 1068 人。這就是很多民調的樣本數都是一千出頭的原因。' },
    ],
    tryit: [
      { extends: 'review', prompt: '另一份民調隨機問了 400 人，有 50% 支持。在 95% 的信心水準下，誤差範圍大約是正負幾個百分點？',
        options: ['大約正負 2.5 個百分點', '大約正負 3 個百分點', '大約正負 5 個百分點', '大約正負 10 個百分點'], answer: 2,
        why: [
          '2.5 個百分點是 1 個標準誤。95% 要取大約 2 個。',
          '正負 3 個百分點是問一千多人的時候。400 人的誤差比較大。',
          '標準誤是 $\\sqrt{\\dfrac{0.5 \\times 0.5}{400}} = 0.025$，乘上 1.96 大約是 0.049。',
          '這是只問 100 人左右的誤差範圍。',
        ] },
      { prompt: '「95% 的信心水準」最準確的意思是哪一個？',
        options: ['有 95% 的受訪者說了實話', '用同樣的方法重複做很多次，大約 95% 的區間會蓋到真正的值', '有 95% 的民眾的想法落在這個區間裡', '這份民調的結果有 95% 是對的'], answer: 1,
        why: [
          '信賴區間管不到受訪者有沒有說實話。',
          '信心水準說的是方法的命中率。圖上 40 條區間裡大約有 38 條蓋到，就是這個意思。',
          '區間講的是「全體的比例」這一個數字，不是每個人的想法。',
          '「95% 是對的」沒有明確的意思。它保證的是方法，不是這一次的結果。',
        ] },
      { prompt: '信心水準不變，想把信賴區間的寬度縮小成一半，樣本的人數要變成原本的幾倍？',
        options: ['2 倍', '一半', '8 倍', '4 倍'], answer: 3,
        why: [
          '標準誤除的是根號 $n$。人數變 2 倍，區間只會變成原本的 0.71 倍左右。',
          '人數變少，區間會變寬。',
          '8 倍的人會讓區間變成原本的 0.35 倍左右，比需要的多。',
          '區間的寬度跟 $\\dfrac{1}{\\sqrt{n}}$ 成正比。要變成一半，$\\sqrt{n}$ 要變成 2 倍，$n$ 要變成 4 倍。',
        ] },
    ],
    code: {
      c: `#include <math.h>   /* 在 Linux 上用 gcc 編譯要加 -lm，才會連結數學函式庫 */
#include <stdio.h>

unsigned int x = 5;   /* 亂數的種子：固定它，每次跑出來的結果都一樣 */

/* 隨機問一個人：全體真正有 40% 的人支持，回傳 1 是支持 */
int ask(void) {
    x = (x * 1103515245u + 12345u) & 0x7fffffffu;
    return (x >> 16) % 100 < 40;
}

int main(void) {
    int covered = 0;
    /* 做 1000 次民調，每次問 1000 人，各算一個 95% 的信賴區間 */
    for (int poll = 0; poll < 1000; poll++) {
        int yes = 0;
        for (int i = 0; i < 1000; i++) {
            yes += ask();
        }
        double share = yes / 1000.0;
        double margin = 1.96 * sqrt(share * (1 - share) / 1000);
        /* 這一次的區間有沒有蓋到真正的 0.4 */
        if (share - margin <= 0.4 && 0.4 <= share + margin) {
            covered++;
        }
    }
    printf("margin for 40%% of 1000: %.3f\\n", 1.96 * sqrt(0.4 * 0.6 / 1000));
    printf("covered: %d of 1000\\n", covered);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>

unsigned int x = 5;   // 亂數的種子：固定它，每次跑出來的結果都一樣

// 隨機問一個人：全體真正有 40% 的人支持，回傳 1 是支持
int ask() {
    x = (x * 1103515245u + 12345u) & 0x7fffffffu;
    return (x >> 16) % 100 < 40;
}

int main() {
    int covered = 0;
    // 做 1000 次民調，每次問 1000 人，各算一個 95% 的信賴區間
    for (int poll = 0; poll < 1000; poll++) {
        int yes = 0;
        for (int i = 0; i < 1000; i++) {
            yes += ask();
        }
        double share = yes / 1000.0;
        double margin = 1.96 * std::sqrt(share * (1 - share) / 1000);
        // 這一次的區間有沒有蓋到真正的 0.4
        if (share - margin <= 0.4 && 0.4 <= share + margin) {
            covered++;
        }
    }
    std::printf("margin for 40%% of 1000: %.3f\\n", 1.96 * std::sqrt(0.4 * 0.6 / 1000));
    std::printf("covered: %d of 1000\\n", covered);
}
`,
      java: `public class Main {
    static int x = 5;   // 亂數的種子：固定它，每次跑出來的結果都一樣

    // 隨機問一個人：全體真正有 40% 的人支持，回傳 1 是支持
    static int ask() {
        x = (x * 1103515245 + 12345) & 0x7fffffff;
        return (x >> 16) % 100 < 40 ? 1 : 0;
    }

    public static void main(String[] args) {
        int covered = 0;
        // 做 1000 次民調，每次問 1000 人，各算一個 95% 的信賴區間
        for (int poll = 0; poll < 1000; poll++) {
            int yes = 0;
            for (int i = 0; i < 1000; i++) {
                yes += ask();
            }
            double share = yes / 1000.0;
            double margin = 1.96 * Math.sqrt(share * (1 - share) / 1000);
            // 這一次的區間有沒有蓋到真正的 0.4
            if (share - margin <= 0.4 && 0.4 <= share + margin) {
                covered++;
            }
        }
        System.out.printf("margin for 40%% of 1000: %.3f%n", 1.96 * Math.sqrt(0.4 * 0.6 / 1000));
        System.out.printf("covered: %d of 1000%n", covered);
    }
}
`,
      python: `import math

x = 5   # 亂數的種子：固定它，每次跑出來的結果都一樣


def ask():
    """隨機問一個人：全體真正有 40% 的人支持，回傳 1 是支持"""
    global x
    x = (x * 1103515245 + 12345) & 0x7FFFFFFF
    return 1 if (x >> 16) % 100 < 40 else 0


covered = 0
# 做 1000 次民調，每次問 1000 人，各算一個 95% 的信賴區間
for _ in range(1000):
    yes = 0
    for _ in range(1000):
        yes += ask()
    share = yes / 1000
    margin = 1.96 * math.sqrt(share * (1 - share) / 1000)
    # 這一次的區間有沒有蓋到真正的 0.4
    if share - margin <= 0.4 <= share + margin:
        covered += 1

print(f"margin for 40% of 1000: {1.96 * math.sqrt(0.4 * 0.6 / 1000):.3f}")
print(f"covered: {covered} of 1000")
`,
      output: 'margin for 40% of 1000: 0.030\ncovered: 953 of 1000',
    },
    uses: [
      '讀民調：正規的民調會寫出樣本數、信心水準和抽樣誤差。兩個數字的差距比誤差範圍小的時候，報導說的「領先」「落後」「上升」「下降」都要打個問號。',
      '醫學研究：一種新藥讓血壓「平均下降 8，95% 信賴區間是 2 到 14」，表示效果可能很小也可能不錯；如果區間是 −1 到 17，連有沒有效果都還不確定。',
      '網站的 A/B 測試：新版本的點擊率高了 0.5 個百分點。這個差距的信賴區間如果包含 0，就還不能說新版本比較好。',
      '機器學習：模型在 1000 題的測試集答對 92%，95% 的信賴區間大約是正負 1.7 個百分點。兩個模型只差 1 個百分點的時候，用這麼小的測試集分不出誰比較好。',
    ],
    sandbox,
  };

  // 圖：直的綠線是真正的支持比例。每一條橫線是一次民調畫出來的區間，中間的小點是那一次的結果；藍色是蓋到的，紅色是沒蓋到的
  const COLOR = { hit: '#2563eb', miss: '#dc2626', truth: '#15803d' };
  page.draw = (kit, s) => {
    const list = intervals(s); const W = 320; const H = 262; const LEFT = 14; const RIGHT = 306; const TOP = 14; const ROW = 5.4; const FROM = 0.1; const TO = 0.7;
    const at = (value) => LEFT + (RIGHT - LEFT) * (Math.min(Math.max(value, FROM), TO) - FROM) / (TO - FROM);
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    const bottom = TOP + POLLS * ROW + 4;
    add('line', { x1: at(TRUTH), y1: TOP - 6, x2: at(TRUTH), y2: bottom, stroke: COLOR.truth, 'stroke-width': 2 });
    list.forEach(({ share, low, high, hit }, k) => {
      const y = TOP + k * ROW + ROW / 2; const color = hit ? COLOR.hit : COLOR.miss;
      add('line', { x1: at(low), y1: y, x2: at(high), y2: y, stroke: color, 'stroke-width': hit ? 1.6 : 2.4 });
      add('circle', { cx: at(share), cy: y, r: 1.8, fill: color });
    });
    add('line', { x1: LEFT, y1: bottom, x2: RIGHT, y2: bottom, stroke: kit.INK, 'stroke-width': 1.5 });
    for (const tick of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]) { add('line', { x1: at(tick), y1: bottom - 3, x2: at(tick), y2: bottom + 3, stroke: kit.INK, 'stroke-width': 1 }); kit.svgText(svg, at(tick), bottom + 13, String(tick), 10); }
    return svg;
  };

  page.math = { SEED, next, TRUTH, POLLS, SIZES, WIDTHS, polls, intervals };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('probability', 'confidence_interval', page);
})(typeof window !== 'undefined' ? window : globalThis);
