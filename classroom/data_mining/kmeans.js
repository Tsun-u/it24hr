// classroom/data_mining/kmeans.js — 資料探勘小教室「分群：k-means」這一頁：講義內容、自己一步一步做「指派、搬中心」的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的八位會員（編出來的示意資料）：每個月來幾次、每次平均花幾百元。看得出有兩團：偶爾來花得少、常來花得多
  const POINTS = [[1, 2], [2, 1], [2, 3], [3, 2], [6, 5], [7, 6], [7, 4], [8, 5]];
  // 一開始隨便放的中心（分 2 群、分 3 群各一組）
  const STARTS = { 2: [[1, 1], [4, 3]], 3: [[1, 1], [4, 3], [8, 6]] };
  const NAMES = ['藍', '橘', '綠'];
  const far2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;   // 距離的平方
  // 每個點離哪一個中心最近（回傳中心的編號）
  const nearest = (centers) => POINTS.map(p => centers.reduce((best, c, k) => (far2(p, c) < far2(p, centers[best]) ? k : best), 0));
  // 每一群的平均位置
  const means = (groups, k) => Array.from({ length: k }, (_, g) => { const mine = POINTS.filter((p, i) => groups[i] === g); return [0, 1].map(axis => mine.reduce((sum, p) => sum + p[axis], 0) / mine.length); });
  // 每個點到自己那一群中心的距離平方，全部加起來：k-means 想讓這個數越小越好
  const spread = (centers, groups) => POINTS.reduce((sum, p, i) => sum + far2(p, centers[groups[i]]), 0);
  const num = (v) => String(Math.round(v * 100) / 100);
  const pair = (v) => `(${num(v[0])}, ${num(v[1])})`;
  const sizes = (groups, k) => Array.from({ length: k }, (_, g) => `${NAMES[g]} ${groups.filter(x => x === g).length} 個`).join('、');

  const start = (k) => ({ k, centers: STARTS[k], groups: null, round: 0, phase: 'start', changed: 0 });
  const sandbox = {
    hint: '沒有人告訴電腦哪些客人是同一種。你來當 k-means：先「指派」，讓每個點歸給最近的中心；再「搬中心」，把中心搬到自己這一群的平均位置。兩個動作輪流做，做到沒有點換群為止。',
    ops: [{ op: 'assign', label: '指派給最近的中心' }, { op: 'move', label: '把中心搬到平均' }, { op: ['k', 2], label: '分 2 群' }, { op: ['k', 3], label: '分 3 群' }],
    errors: {
      needMove: '點已經分好了。接下來把中心搬到自己這一群的平均位置。',
      needAssign: '中心剛搬過（或還沒分過）。先讓每個點重新歸給最近的中心。',
      done: '已經沒有點換群了，分完了。按「重來」，或換一種群數再分一次。',
    },
    init: () => start(2),
    apply(s, op) {
      if (op === 'start') return start(2);
      if (Array.isArray(op)) return start(op[1]);
      const { k, centers, groups, round, phase, changed } = s; const same = { k, centers, groups, round, phase, changed };
      if (phase === 'done') return { ...same, error: 'done' };
      if (op === 'assign') {
        if (phase === 'assigned') return { ...same, error: 'needMove' };
        const next = nearest(centers); const moved = groups ? next.filter((g, i) => g !== groups[i]).length : next.length;
        return { k, centers, groups: next, round: round + 1, phase: groups && moved === 0 ? 'done' : 'assigned', changed: moved };
      }
      if (phase !== 'assigned') return { ...same, error: 'needAssign' };
      return { k, centers: means(groups, k), groups, round, phase: 'moved', changed };
    },
    label(op, s) {
      if (s.phase === 'start') return `還沒分：先隨便放 ${s.k} 個中心\n中心：${s.centers.map(pair).join('、')}\n接下來：讓每個點歸給最近的中心`;
      const total = `離中心的距離平方加起來：${num(spread(s.centers, s.groups))}`;
      if (s.phase === 'moved') return `第 ${s.round} 輪・搬中心：搬到這一群的平均\n中心：${s.centers.map(pair).join('、')}\n${total}`;
      const head = `第 ${s.round} 輪・指派：每個點歸給最近的中心\n${sizes(s.groups, s.k)}`;
      return s.phase === 'done' ? `${head}\n沒有點換群，分完了` : `${head}\n${total}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '咖啡店有一萬個會員，老闆想替不同的客人寫不同的廣告。可是會員資料裡只有「每個月來幾次」和「每次花多少」，沒有一欄寫著「這是哪一種客人」，店裡也沒有人說得出客人該分成哪幾種。沒有人告訴電腦答案，它有辦法自己把客人分一分嗎？',
    summary: '可以，只要告訴它「像的放在一起」。先隨便放幾個中心，讓每個人歸給離自己最近的中心，再把中心搬到自己這群人的平均位置；兩個動作輪流做，做到沒有人換群為止。八位會員走兩輪，就分成「偶爾來、花得少」和「常來、花得多」兩群。電腦只交出「誰跟誰一群」，這一群叫什麼、該寫什麼廣告，要人看了資料自己決定；要分幾群，也是人說的。沒有標準答案的時候，「讓像的靠在一起」本身就可以當成目標。下次看到「系統把使用者分成五種類型」，可以想一想：五這個數字是誰決定的？',
    review: [
      '前面幾頁找的是「哪些東西常一起出現」。這一頁換一個問題：把一大堆人或東西分成幾堆，像的放在一起。量像不像，用的是相似度那一頁的距離。',
      '先想想看：八位會員的（每月來幾次，每次花幾百元）是 (1, 2)、(2, 1)、(2, 3)、(3, 2)、(6, 5)、(7, 6)、(7, 4)、(8, 5)。畫在方格紙上，你會怎麼圈成兩群？你圈的時候，心裡用的是什麼標準？',
      { quote: '這一頁要學會的事：分群是在沒有答案的情況下，把像的放在一起。k-means 的做法是兩個動作輪流做：每個點歸給最近的中心、每個中心搬到自己這一群的平均位置，做到沒有點換群為止。' },
    ],
    frames: ['start', 'assign', 'move', 'assign', 'move', 'assign'],
    concept: [
      '分群（clustering）要做的事：手上的資料沒有標好「這一筆屬於哪一類」，讓電腦自己把像的放成一群。因為沒有答案可以對照著學，這類方法叫非監督式學習（unsupervised learning）。',
      'k-means 是最常用的分群方法。先決定要分成 $k$ 群，隨便放 $k$ 個中心（centroid）。接著重複兩個動作。指派：每個點看自己離哪一個中心最近，就歸給那一群。更新：每一群算出所有點的平均位置，把中心搬過去。中心搬了，有些點最近的中心可能換了，所以再指派一次；一直做到沒有任何一個點換群。',
      { text: '「最近」用的是歐氏距離，所以做之前每一欄要先調到差不多的範圍，不然數字大的那一欄會自己決定分法。', see: ['similarity', 'preprocessing'] },
      'k-means 想讓一個數字越小越好：每個點到自己那一群中心的距離平方，全部加起來。指派和更新這兩個動作，都只會讓這個數字變小或不變，所以一定會停下來。',
      '停下來的地方跟一開始中心放哪裡有關。運氣不好的時候，會停在一個不算最好的分法。實際使用時會換好幾組起點各跑一次，挑距離平方和最小的那一次。',
      'k 要自己給。叫它分 3 群，它就會交出 3 群，即使資料看起來明明只有兩團。到底該分幾群，是下一頁的主題。',
      { text: 'k-means 適合一團一團、大小差不多的資料。群的形狀是長條或環狀的時候它分不好；一筆離得很遠的資料，也會把中心拉過去，因為中心是用平均算的。', see: 'data_quality' },
    ],
    traps: [
      { wrong: '分群會告訴你每一群是哪一種客人', right: '它只交出「誰跟誰一群」，每一群只有編號。這一群是「學生」還是「上班族」，要人去看這群人的資料才說得出來。' },
      { wrong: '同一份資料，k-means 每次跑出來的結果都一樣', right: '結果跟一開始中心放哪裡有關。起點不同，可能停在不同的分法，所以會多跑幾次再挑。' },
      { wrong: '分出來的群，就是資料裡本來就有的類別', right: '你叫它分幾群，它就交出幾群。分出 3 群不代表客人真的有 3 種，可能只是把一團切成兩半。' },
      { wrong: '每一群的中心，是那一群裡最有代表性的那個人', right: '中心是平均位置，通常不是任何一筆真的資料。(2, 2) 是四個人的平均，這四個人沒有一個剛好是 (2, 2)。' },
      { wrong: '分群和分類是同一件事', right: '分類有標準答案：先拿一批已經知道類別的例子來學，再判斷新的。分群沒有答案，連有幾類都不知道。' },
    ],
    examples: [
      { title: '例題 1：兩個中心在 (1, 1) 和 (4, 3)。點 (2, 3) 該歸給哪一個？',
        steps: [
          { line: '到 (1, 1)：$(2 - 1)^2 + (3 - 1)^2 = 1 + 4 = 5$', why: '比遠近的時候，比距離的平方就夠了，不用開根號。' },
          { line: '到 (4, 3)：$(2 - 4)^2 + (3 - 3)^2 = 4 + 0 = 4$', why: '同樣的算法。' },
          { line: '$4 < 5$', why: '離 (4, 3) 比較近。' },
        ],
        answer: '歸給 (4, 3) 那一群。它看起來明明跟左下角那幾個點是一夥的，但這一輪中心還沒搬好，先照規則走。' },
      { title: '例題 2：第一輪指派完，(1, 1) 那一群有 (1, 2)、(2, 1) 兩個點。中心要搬到哪裡？',
        steps: [
          { line: '橫的：$\\dfrac{1 + 2}{2} = 1.5$', why: '這一群每個點的第一個數字取平均。' },
          { line: '直的：$\\dfrac{2 + 1}{2} = 1.5$', why: '第二個數字也取平均。' },
        ],
        answer: '搬到 (1.5, 1.5)。另一群有六個點，平均是 (5.5, 4.17)。中心搬了之後，(2, 3) 和 (3, 2) 變成離 (1.5, 1.5) 比較近，下一輪就會換群。' },
      { title: '例題 3：分完之後，兩群的中心是 (2, 2) 和 (7, 5)，每群四個點。每個點到自己中心的距離平方，加起來是多少？',
        steps: [
          { line: '左下那一群：$1 + 1 + 1 + 1 = 4$', why: '(1, 2)、(2, 1)、(2, 3)、(3, 2) 到 (2, 2) 的距離平方都是 1。' },
          { line: '右上那一群：$1 + 1 + 1 + 1 = 4$', why: '(6, 5)、(7, 6)、(7, 4)、(8, 5) 到 (7, 5) 的距離平方也都是 1。' },
          { line: '$4 + 4 = 8$', why: '兩群加起來。' },
        ],
        answer: '8。一開始隨便放中心、第一次指派的時候，這個數字是 64，分完降到 8。' },
    ],
    tryit: [
      { extends: 'review', prompt: '分完之後，兩群的中心是 (2, 2) 和 (7, 5)。來了一位新會員 (4, 4)，他該歸給哪一群？',
        options: ['(2, 2) 那一群', '(7, 5) 那一群', '兩群一樣近', '要全部重新分一次才知道'], answer: 0,
        why: [
          '到 (2, 2) 的距離平方是 4 + 4 = 8，到 (7, 5) 是 9 + 1 = 10，前者比較近。',
          '到 (7, 5) 的距離平方是 10，比到 (2, 2) 的 8 大。',
          '8 和 10 不一樣。',
          '判斷一個新的點歸哪一群，只要比它到各個中心的距離。',
        ] },
      { prompt: '一群裡有三個點：(1, 1)、(2, 3)、(6, 2)。這一群的中心要搬到哪裡？',
        options: ['(3, 2)', '(2, 3)', '(2, 2)', '(6, 2)'], answer: 0,
        why: [
          '橫的 (1 + 2 + 6) ÷ 3 = 3，直的 (1 + 3 + 2) ÷ 3 = 2。',
          '(2, 3) 是其中一個點。中心是平均位置，不用是其中一個點。',
          '(2, 2) 是把數字排好取中間的那一個；k-means 用的是平均。',
          '(6, 2) 是離其他人最遠的那個點。',
        ] },
      { prompt: '下面哪一件事，k-means 不會替你做？',
        options: ['決定要分成幾群', '算每個點離哪一個中心最近', '把中心搬到那一群的平均位置', '重複到沒有點換群為止'], answer: 0,
        why: [
          'k 是你給的。給多少，它就分多少。',
          '這是「指派」那個動作。',
          '這是「更新」那個動作。',
          '這是它停下來的條件。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

#define N 8
#define K 2

double points[N][2] = {{1, 2}, {2, 1}, {2, 3}, {3, 2}, {6, 5}, {7, 6}, {7, 4}, {8, 5}};
double centers[K][2] = {{1, 1}, {4, 3}};   /* 一開始隨便放的兩個中心 */
int group[N];                               /* 每個點現在屬於哪一群 */

/* 指派：每個點歸給最近的中心；回傳有幾個點換了群 */
int assign(void) {
    int changed = 0;
    for (int i = 0; i < N; i++) {
        int best = 0;
        double best_far = 1e9;
        for (int k = 0; k < K; k++) {
            double dx = points[i][0] - centers[k][0], dy = points[i][1] - centers[k][1];
            if (dx * dx + dy * dy < best_far) {
                best_far = dx * dx + dy * dy;
                best = k;
            }
        }
        if (group[i] != best) changed++;
        group[i] = best;
    }
    return changed;
}

/* 更新：每個中心搬到自己這一群的平均位置 */
void move(void) {
    for (int k = 0; k < K; k++) {
        double sum_x = 0, sum_y = 0;
        int members = 0;
        for (int i = 0; i < N; i++) {
            if (group[i] == k) {
                sum_x += points[i][0];
                sum_y += points[i][1];
                members++;
            }
        }
        centers[k][0] = sum_x / members;
        centers[k][1] = sum_y / members;
    }
}

int main(void) {
    for (int i = 0; i < N; i++) group[i] = -1;
    for (int round = 1; ; round++) {
        if (assign() == 0) {
            printf("round %d: no change\\n", round);
            break;
        }
        move();
        printf("round %d: (%.2f, %.2f) (%.2f, %.2f)\\n", round, centers[0][0], centers[0][1], centers[1][0], centers[1][1]);
    }
    int first = 0;
    for (int i = 0; i < N; i++) {
        if (group[i] == 0) first++;
    }
    printf("sizes: %d %d\\n", first, N - first);
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <vector>

const int K = 2;
std::vector<std::vector<double>> points = {{1, 2}, {2, 1}, {2, 3}, {3, 2}, {6, 5}, {7, 6}, {7, 4}, {8, 5}};
std::vector<std::vector<double>> centers = {{1, 1}, {4, 3}};   // 一開始隨便放的兩個中心
std::vector<int> group(points.size(), -1);                      // 每個點現在屬於哪一群

// 指派：每個點歸給最近的中心；回傳有幾個點換了群
int assign() {
    int changed = 0;
    for (size_t i = 0; i < points.size(); i++) {
        int best = 0;
        double bestFar = 1e9;
        for (int k = 0; k < K; k++) {
            double dx = points[i][0] - centers[k][0], dy = points[i][1] - centers[k][1];
            if (dx * dx + dy * dy < bestFar) {
                bestFar = dx * dx + dy * dy;
                best = k;
            }
        }
        if (group[i] != best) changed++;
        group[i] = best;
    }
    return changed;
}

// 更新：每個中心搬到自己這一群的平均位置
void move() {
    for (int k = 0; k < K; k++) {
        double sumX = 0, sumY = 0;
        int members = 0;
        for (size_t i = 0; i < points.size(); i++) {
            if (group[i] == k) {
                sumX += points[i][0];
                sumY += points[i][1];
                members++;
            }
        }
        centers[k] = {sumX / members, sumY / members};
    }
}

int main() {
    for (int round = 1; ; round++) {
        if (assign() == 0) {
            std::printf("round %d: no change\\n", round);
            break;
        }
        move();
        std::printf("round %d: (%.2f, %.2f) (%.2f, %.2f)\\n", round, centers[0][0], centers[0][1], centers[1][0], centers[1][1]);
    }
    int first = 0;
    for (int g : group) {
        if (g == 0) first++;
    }
    std::printf("sizes: %d %d\\n", first, static_cast<int>(points.size()) - first);
}
`,
      java: `public class Main {
    static final int K = 2;
    static double[][] points = {{1, 2}, {2, 1}, {2, 3}, {3, 2}, {6, 5}, {7, 6}, {7, 4}, {8, 5}};
    static double[][] centers = {{1, 1}, {4, 3}};   // 一開始隨便放的兩個中心
    static int[] group = new int[points.length];    // 每個點現在屬於哪一群

    // 指派：每個點歸給最近的中心；回傳有幾個點換了群
    static int assign() {
        int changed = 0;
        for (int i = 0; i < points.length; i++) {
            int best = 0;
            double bestFar = 1e9;
            for (int k = 0; k < K; k++) {
                double dx = points[i][0] - centers[k][0], dy = points[i][1] - centers[k][1];
                if (dx * dx + dy * dy < bestFar) {
                    bestFar = dx * dx + dy * dy;
                    best = k;
                }
            }
            if (group[i] != best) changed++;
            group[i] = best;
        }
        return changed;
    }

    // 更新：每個中心搬到自己這一群的平均位置
    static void move() {
        for (int k = 0; k < K; k++) {
            double sumX = 0, sumY = 0;
            int members = 0;
            for (int i = 0; i < points.length; i++) {
                if (group[i] == k) {
                    sumX += points[i][0];
                    sumY += points[i][1];
                    members++;
                }
            }
            centers[k][0] = sumX / members;
            centers[k][1] = sumY / members;
        }
    }

    public static void main(String[] args) {
        java.util.Arrays.fill(group, -1);
        for (int round = 1; ; round++) {
            if (assign() == 0) {
                System.out.println("round " + round + ": no change");
                break;
            }
            move();
            System.out.printf("round %d: (%.2f, %.2f) (%.2f, %.2f)%n", round, centers[0][0], centers[0][1], centers[1][0], centers[1][1]);
        }
        int first = 0;
        for (int g : group) {
            if (g == 0) first++;
        }
        System.out.println("sizes: " + first + " " + (points.length - first));
    }
}
`,
      python: `points = [(1, 2), (2, 1), (2, 3), (3, 2), (6, 5), (7, 6), (7, 4), (8, 5)]
centers = [(1, 1), (4, 3)]      # 一開始隨便放的兩個中心
group = [-1] * len(points)      # 每個點現在屬於哪一群


def assign():
    """指派：每個點歸給最近的中心；回傳有幾個點換了群"""
    changed = 0
    for i, (x, y) in enumerate(points):
        far = [(x - cx) ** 2 + (y - cy) ** 2 for cx, cy in centers]
        best = far.index(min(far))
        if group[i] != best:
            changed += 1
        group[i] = best
    return changed


def move():
    """更新：每個中心搬到自己這一群的平均位置"""
    for k in range(len(centers)):
        mine = [p for i, p in enumerate(points) if group[i] == k]
        centers[k] = (sum(x for x, _ in mine) / len(mine), sum(y for _, y in mine) / len(mine))


round_number = 1
while True:
    if assign() == 0:
        print(f"round {round_number}: no change")
        break
    move()
    print(f"round {round_number}: " + " ".join(f"({x:.2f}, {y:.2f})" for x, y in centers))
    round_number += 1

print(f"sizes: {group.count(0)} {group.count(1)}")
`,
      output: 'round 1: (1.50, 1.50) (5.50, 4.17)\nround 2: (2.00, 2.00) (7.00, 5.00)\nround 3: no change\nsizes: 4 4',
    },
    uses: [
      '把客人分成幾種：依來店的次數、花的錢、買的東西，分成幾群，再針對每一群設計優惠。',
      '把照片的顏色變少：一張照片有幾十萬種顏色，把相近的顏色分成 16 群，每一群用它的中心那個顏色代替，檔案就小很多。',
      '整理大量的文章或留言：把談同一件事的放成一群，先看每一群在講什麼，不用一篇一篇讀。',
      '替其他方法打底：先分群，再從每一群挑幾筆請人標上答案，可以省下很多人工。',
    ],
    sandbox,
  };

  const INKS = ['#2563eb', '#b45309', '#15803d'];   // 藍、橘、綠三群的顏色
  // 圖：橫軸是每月來幾次、縱軸是每次花幾百元（兩軸一格一樣長）。圓點是會員，還沒分的是灰色，分了之後是那一群的顏色，並用細線連到自己的中心；叉叉是中心
  page.draw = (kit, s) => {
    const W = 320; const UNIT = 28; const OX = 36; const TOPS = 7; const H = TOPS * UNIT + 52; const OY = H - 30; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    const write = (x, y, words, size, anchor) => { const t = kit.svgText(svg, x, y, words, size); if (anchor) t.setAttribute('text-anchor', anchor); return t; };
    const at = ([x, y]) => [OX + x * UNIT, OY - y * UNIT];
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    for (let x = 0; x <= 9; x += 1) add('line', { x1: OX + x * UNIT, y1: OY, x2: OX + x * UNIT, y2: OY - TOPS * UNIT, stroke: '#e6e1d6', 'stroke-width': 1 });
    for (let y = 0; y <= TOPS; y += 1) add('line', { x1: OX, y1: OY - y * UNIT, x2: OX + 9 * UNIT, y2: OY - y * UNIT, stroke: '#e6e1d6', 'stroke-width': 1 });
    add('line', { x1: OX, y1: OY, x2: OX + 9 * UNIT, y2: OY, stroke: kit.INK, 'stroke-width': 1.4 }); add('line', { x1: OX, y1: OY, x2: OX, y2: OY - TOPS * UNIT, stroke: kit.INK, 'stroke-width': 1.4 });
    for (const x of [2, 4, 6, 8]) write(OX + x * UNIT, OY + 12, String(x), 11);
    for (const y of [2, 4, 6]) write(OX - 10, OY - y * UNIT, String(y), 11);
    write(OX + 9 * UNIT, OY + 24, '每月來幾次', 11, 'end'); write(8, 12, '每次花幾百元', 11, 'start');
    POINTS.forEach((p, i) => {
      const [x, y] = at(p); const color = s.groups ? INKS[s.groups[i]] : '#8a8f98';
      if (s.groups) { const [cx, cy] = at(s.centers[s.groups[i]]); add('line', { x1: x, y1: y, x2: cx, y2: cy, stroke: color, 'stroke-width': 1, opacity: 0.55 }); }
      add('circle', { cx: x, cy: y, r: 6, fill: color, stroke: '#fff', 'stroke-width': 1.5 });
    });
    s.centers.forEach((c, k) => {
      const [x, y] = at(c);
      for (const [dx, dy] of [[1, 1], [1, -1]]) { add('line', { x1: x - 8 * dx, y1: y - 8 * dy, x2: x + 8 * dx, y2: y + 8 * dy, stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round' }); }
      for (const [dx, dy] of [[1, 1], [1, -1]]) { add('line', { x1: x - 8 * dx, y1: y - 8 * dy, x2: x + 8 * dx, y2: y + 8 * dy, stroke: INKS[k], 'stroke-width': 3.5, 'stroke-linecap': 'round' }); }
    });
    return svg;
  };

  page.math = { POINTS, STARTS, far2, nearest, means, spread };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'kmeans', page);
})(typeof window !== 'undefined' ? window : globalThis);
