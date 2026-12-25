// classroom/data_mining/hierarchical.js — 資料探勘小教室「階層式分群與分幾群」這一頁：講義內容、每次把最近的兩群合起來、畫出樹狀圖的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的六位客人（編出來的示意資料）：每個月來店的次數
  const VALUES = [1, 2, 5, 11, 13, 20];
  // 兩群之間的距離：兩邊最近的兩個點相距多少（單一連結）
  const between = (a, b) => Math.min(...a.flatMap(i => b.map(j => Math.abs(VALUES[i] - VALUES[j]))));
  // 從每個點自己一群開始，每次合併最近的兩群。回傳每一次合併：合的是哪兩群（成員是 VALUES 的第幾個）、相距多少
  const MERGES = (() => {
    let groups = VALUES.map((_, i) => [i]); const merges = [];
    while (groups.length > 1) {
      let best = null;
      for (let a = 0; a < groups.length; a += 1) for (let b = a + 1; b < groups.length; b += 1) { const far = between(groups[a], groups[b]); if (!best || far < best.far) best = { a, b, far }; }
      merges.push({ left: groups[best.a], right: groups[best.b], far: best.far });
      groups = [...groups.filter((_, k) => k !== best.a && k !== best.b), [...groups[best.a], ...groups[best.b]]].sort((x, y) => x[0] - y[0]);
    }
    return merges;
  })();
  // 合併了 n 次之後，現在有哪幾群
  const groupsAfter = (n) => MERGES.slice(0, n).reduce((groups, m) => [...groups.filter(g => g[0] !== m.left[0] && g[0] !== m.right[0]), [...m.left, ...m.right]].sort((x, y) => x[0] - y[0]), VALUES.map((_, i) => [i]));
  // 相鄰兩次合併的距離差最多的那一步：在它前面停下來（JUMP_AFTER 是已經合併了幾次）
  const JUMP_AFTER = MERGES.slice(1).reduce((best, m, k) => (m.far - MERGES[k].far > MERGES[best].far - MERGES[best - 1].far ? k + 1 : best), 1);
  const span = (group) => (group.length === 1 ? String(VALUES[group[0]]) : `${VALUES[group[0]]}～${VALUES[group[group.length - 1]]}`);
  const braces = (group) => `{${group.map(i => VALUES[i]).join(', ')}}`;

  const sandbox = {
    hint: '不用先說好分幾群。從每位客人自己一群開始，每按一次就把最近的兩群合起來（虛線是下一次要合的）。注意每次合併「相距多少」：哪一次突然變得很遠？',
    ops: [{ op: 'merge', label: '合併最近的兩群' }, { op: 'split', label: '拆開上一次' }],
    errors: { end: '已經全部合成一群了。按「拆開上一次」可以往回看。', first: '還沒有合併過，每位客人都是自己一群。' },
    init: () => ({ merged: 0 }),
    apply(s, op) {
      if (op === 'start') return { merged: 0 };
      const merged = s.merged + (op === 'merge' ? 1 : -1);
      if (merged > MERGES.length) return { merged: s.merged, error: 'end' };
      if (merged < 0) return { merged: s.merged, error: 'first' };
      return { merged };
    },
    label(op, s) {
      const next = MERGES[s.merged];
      if (s.merged === 0) return `六位客人各自一群\n最近的兩群是 ${braces(next.left)} 和 ${braces(next.right)}，相距 ${next.far}\n按「合併最近的兩群」把它們合起來`;
      const last = MERGES[s.merged - 1]; const groups = groupsAfter(s.merged);
      const head = `第 ${s.merged} 次合併：${braces(last.left)} 和 ${braces(last.right)}，相距 ${last.far}\n現在 ${groups.length} 群：${groups.map(span).join('、')}`;
      if (!next) return `${head}\n回頭看：最大的一步是 ${MERGES[JUMP_AFTER - 1].far} 跳到 ${MERGES[JUMP_AFTER].far}`;
      return `${head}\n${s.merged === JUMP_AFTER ? `下一次相距 ${next.far}，遠了一大截：停在這裡` : `下一次相距 ${next.far}，差不多遠，可以繼續合`}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: 'k-means 要先說好分幾群。可是咖啡店老闆就是不知道客人有幾種，才想請電腦幫忙分的。有沒有一種分法，不用一開始就講好要分幾群？',
    summary: '有。從每位客人自己一群開始，每次把最近的兩群合起來，一路合到只剩一群，再把整個過程畫成一棵樹。想分幾群，就在樹上橫切一刀。六位客人的合併距離依序是 1、2、3、6、7：合到剩三群的時候，下一次要合的兩群突然遠了一倍，所以停在三群最自然，剛好是偶爾來、常來、天天來。在哪裡切還是人決定的，只是現在有一張圖可以看著決定。不知道答案該有幾個的時候，不用急著先選一個數，把從最細到最粗的每一種分法都排出來，再看哪裡最合理。',
    review: [
      '上一頁的 k-means 要先給 k。給 2 就分 2 群，給 3 就分 3 群，可是該給多少，它不會告訴你。',
      '先想想看：六位客人每個月來 1、2、5、11、13、20 次。如果規定「每次只能把最接近的兩個人（或兩群人）併在一起」，你會先併誰？併到剩幾群的時候，你會覺得「再併下去就太勉強了」？',
      { quote: '這一頁要學會的事：階層式分群從每個點自己一群開始，每次把最近的兩群合起來，整個過程畫成一棵樹。要分幾群，就看哪一次合併的距離突然變大，在那之前停下來。' },
    ],
    frames: ['start', 'merge', 'merge', 'merge', 'merge', 'merge'],
    concept: [
      '階層式分群（hierarchical clustering）最常見的做法是由下往上合併：一開始每個點自己是一群，找出最近的兩群合成一群，再找最近的兩群，一直做到全部合成一群為止。$n$ 個點要合併 $n - 1$ 次。',
      '把合併的過程畫出來，是一棵倒過來的樹，叫樹狀圖（dendrogram）：最下面是每一個點，兩群合併的時候用一條橫線接起來，橫線的高度就是合併時兩群相距多遠。在某個高度橫切一刀，切到幾條直線，就是分成幾群。',
      '兩群之間「相距多遠」有幾種算法。看兩邊最近的那兩個點（單一連結，single linkage）、看最遠的那兩個點（完全連結，complete linkage），或是所有配對的平均（平均連結，average linkage）。算法不同，合併的順序和畫出來的樹都可能不同。這一頁用的是最近的兩個點。',
      '要分幾群，就看樹上哪一段特別長：連續好幾次合併的距離都差不多，突然有一次要跨很遠才合得起來，表示再合下去，就是把本來不太像的東西硬湊在一起。在那一次之前停下來。',
      { text: 'k-means 也有類似的看法，叫手肘法（elbow method）：k 從 1、2、3 一路試上去，每次記下「點到自己中心的距離平方和」。k 越大這個數一定越小，要找的是它從掉得很快變成幾乎不掉的那個轉折，形狀像彎起來的手肘。', see: 'kmeans' },
      '另一個常用的指標是輪廓係數（silhouette coefficient）：對每個點比較「離自己這一群多近」和「離最近的別群多遠」，算出 −1 到 1 之間的數，越接近 1 表示分得越清楚。把每一種 k 的平均輪廓係數算出來，挑最高的。',
      '階層式分群的代價是慢：要先算每兩個點之間的距離，$n$ 個點有 $\\dfrac{n(n - 1)}{2}$ 對，一萬個點就是將近五千萬對。資料很多的時候通常用 k-means，或先抽一部分資料畫樹狀圖，看出大概有幾群，再拿這個 k 去跑 k-means。',
    ],
    traps: [
      { wrong: '階層式分群不用決定要分幾群', right: '還是要決定在樹的哪個高度切。差別是不用事先猜，可以把整棵樹畫出來，看著圖再決定。' },
      { wrong: '樹狀圖上排在隔壁的兩個點，就是最像的兩個點', right: '要看它們是在多高的地方才接在一起。每一個分岔的左右兩邊可以對調，所以排在隔壁不代表什麼。' },
      { wrong: '距離平方和越小表示分得越好，所以 k 越大越好', right: 'k 等於資料筆數的時候，每個點自己一群，距離平方和是 0，但這樣等於沒有分。要看的是它在哪裡從掉得快變成掉得慢。' },
      { wrong: '手肘法一定找得到一個清楚的轉折', right: '很多真實的資料畫出來是一條平滑的曲線，沒有明顯的手肘。這時候要搭配其他指標，或是回到「分成幾群才用得上」這個實際的問題。' },
      { wrong: '合得不好的話，之後還可以拆開重新合', right: '由下往上的做法一旦把兩群合起來就不再拆開。前面合錯一次，後面整棵樹都會受影響。' },
    ],
    examples: [
      { title: '例題 1：六位客人每月來 1、2、5、11、13、20 次。第一次該合併哪兩位？第二次呢？',
        steps: [
          { line: '相鄰的差：$2 - 1 = 1$、$5 - 2 = 3$、$11 - 5 = 6$、$13 - 11 = 2$、$20 - 13 = 7$', why: '只有一個數字的時候，最近的一定是排在隔壁的，所以只要看相鄰的差。' },
          { line: '最小的是 1：合併 1 和 2', why: '這是第一次合併，距離 1。' },
          { line: '剩下最小的是 2：合併 11 和 13', why: '這是第二次合併，距離 2。' },
        ],
        answer: '第一次合併 1 和 2（相距 1），第二次合併 11 和 13（相距 2）。' },
      { title: '例題 2：{1, 2} 和 {5} 這兩群相距多遠？分別用最近的兩點和最遠的兩點來算。',
        steps: [
          { line: '最近的兩點：$\\min(|5 - 1|, |5 - 2|) = \\min(4, 3) = 3$', why: '單一連結：兩邊各挑一個點，取最近的那一對。' },
          { line: '最遠的兩點：$\\max(|5 - 1|, |5 - 2|) = \\max(4, 3) = 4$', why: '完全連結：取最遠的那一對。' },
        ],
        answer: '最近的兩點是 3，最遠的兩點是 4。算法不同，數字就不同；這一頁的沙盒用的是 3。' },
      { title: '例題 3：上一頁的八位會員，用 k-means 分成 1、2、3 群，距離平方和分別是 76、8、6。用手肘法該分幾群？',
        steps: [
          { line: '從 1 群到 2 群：$76 - 8 = 68$', why: '多分一群，距離平方和掉了 68。' },
          { line: '從 2 群到 3 群：$8 - 6 = 2$', why: '再多分一群，只掉了 2。' },
        ],
        answer: '分 2 群。從 1 到 2 掉得很多，從 2 到 3 幾乎沒有掉，轉折在 2。這跟上一頁用眼睛看到的兩團是一致的。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣六位客人（1、2、5、11、13、20），照「每次合併最近的兩群，兩群的距離看最近的兩個點」做到只剩 2 群。這 2 群是哪兩群？',
        options: ['{1, 2, 5, 11, 13} 和 {20}', '{1, 2, 5} 和 {11, 13, 20}', '{1, 2} 和 {5, 11, 13, 20}', '{1, 2, 5, 11} 和 {13, 20}'], answer: 0,
        why: [
          '剩 3 群的時候是 {1, 2, 5}、{11, 13}、{20}。5 和 11 相距 6，13 和 20 相距 7，所以先合前兩群，20 留到最後。',
          '13 和 20 相距 7，比 5 和 11 的 6 還遠，所以 20 不會先跟 {11, 13} 合。',
          '2 和 5 相距 3，早在第三次合併就合在一起了。',
          '11 和 13 相距只有 2，第二次合併就在同一群了，不會被拆開。',
        ] },
      { prompt: '在樹狀圖的某個高度橫切一刀，切到 4 條直線。這樣是分成幾群？',
        options: ['3 群', '4 群', '5 群', '要看切的高度是多少'], answer: 1,
        why: [
          '切到幾條直線就是幾群，不用減 1。',
          '每一條被切到的直線下面掛著一群。',
          '切到幾條直線就是幾群，不用加 1。',
          '高度決定會切到幾條；題目已經說切到 4 條了。',
        ] },
      { prompt: '用 k-means 分成 1 到 5 群，距離平方和分別是 100、40、15、13、12。用手肘法該選幾群？',
        options: ['2 群', '3 群', '4 群', '5 群'], answer: 1,
        why: [
          '從 2 到 3 還掉了 25，還在掉得很快的那一段。',
          '每多一群掉了 60、25、2、1。到 3 群之後就幾乎不掉了，轉折在 3。',
          '從 3 到 4 只掉了 2，多分這一群沒有換到什麼。',
          '12 是最小的，但 k 越大本來就越小，不能只挑最小的。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>
#include <stdlib.h>

#define N 6

int main(void) {
    int values[N] = {1, 2, 5, 11, 13, 20};
    int group[N];        /* 每個點現在屬於第幾群 */
    int distances[N];    /* 每一次合併時兩群相距多遠 */
    for (int i = 0; i < N; i++) group[i] = i;

    for (int step = 1; step < N; step++) {
        /* 找出不同群的兩個點裡，最近的那一對 */
        int best_a = -1, best_b = -1, best = 1000000;
        for (int a = 0; a < N; a++) {
            for (int b = a + 1; b < N; b++) {
                if (group[a] != group[b] && abs(values[a] - values[b]) < best) {
                    best = abs(values[a] - values[b]);
                    best_a = a;
                    best_b = b;
                }
            }
        }
        /* 把這兩個點所在的兩群合成一群 */
        int from = group[best_b], to = group[best_a];
        for (int i = 0; i < N; i++) {
            if (group[i] == from) group[i] = to;
        }
        distances[step] = best;
        printf("merge %d: distance %d, clusters %d\\n", step, best, N - step);
    }

    /* 相鄰兩次合併的距離，差最多的是哪一步 */
    int stop = 1;
    for (int step = 2; step < N - 1; step++) {
        if (distances[step + 1] - distances[step] > distances[stop + 1] - distances[stop]) stop = step;
    }
    printf("biggest jump: %d -> %d, stop at %d clusters\\n", distances[stop], distances[stop + 1], N - stop);
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <cstdlib>
#include <vector>

int main() {
    std::vector<int> values = {1, 2, 5, 11, 13, 20};
    int n = values.size();
    std::vector<int> group(n);          // 每個點現在屬於第幾群
    std::vector<int> distances(n);      // 每一次合併時兩群相距多遠
    for (int i = 0; i < n; i++) group[i] = i;

    for (int step = 1; step < n; step++) {
        // 找出不同群的兩個點裡，最近的那一對
        int bestA = -1, bestB = -1, best = 1000000;
        for (int a = 0; a < n; a++) {
            for (int b = a + 1; b < n; b++) {
                if (group[a] != group[b] && std::abs(values[a] - values[b]) < best) {
                    best = std::abs(values[a] - values[b]);
                    bestA = a;
                    bestB = b;
                }
            }
        }
        // 把這兩個點所在的兩群合成一群
        int from = group[bestB], to = group[bestA];
        for (int i = 0; i < n; i++) {
            if (group[i] == from) group[i] = to;
        }
        distances[step] = best;
        std::printf("merge %d: distance %d, clusters %d\\n", step, best, n - step);
    }

    // 相鄰兩次合併的距離，差最多的是哪一步
    int stop = 1;
    for (int step = 2; step < n - 1; step++) {
        if (distances[step + 1] - distances[step] > distances[stop + 1] - distances[stop]) stop = step;
    }
    std::printf("biggest jump: %d -> %d, stop at %d clusters\\n", distances[stop], distances[stop + 1], n - stop);
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        int[] values = {1, 2, 5, 11, 13, 20};
        int n = values.length;
        int[] group = new int[n];         // 每個點現在屬於第幾群
        int[] distances = new int[n];     // 每一次合併時兩群相距多遠
        for (int i = 0; i < n; i++) group[i] = i;

        for (int step = 1; step < n; step++) {
            // 找出不同群的兩個點裡，最近的那一對
            int bestA = -1, bestB = -1, best = 1000000;
            for (int a = 0; a < n; a++) {
                for (int b = a + 1; b < n; b++) {
                    if (group[a] != group[b] && Math.abs(values[a] - values[b]) < best) {
                        best = Math.abs(values[a] - values[b]);
                        bestA = a;
                        bestB = b;
                    }
                }
            }
            // 把這兩個點所在的兩群合成一群
            int from = group[bestB], to = group[bestA];
            for (int i = 0; i < n; i++) {
                if (group[i] == from) group[i] = to;
            }
            distances[step] = best;
            System.out.println("merge " + step + ": distance " + best + ", clusters " + (n - step));
        }

        // 相鄰兩次合併的距離，差最多的是哪一步
        int stop = 1;
        for (int step = 2; step < n - 1; step++) {
            if (distances[step + 1] - distances[step] > distances[stop + 1] - distances[stop]) stop = step;
        }
        System.out.println("biggest jump: " + distances[stop] + " -> " + distances[stop + 1] + ", stop at " + (n - stop) + " clusters");
    }
}
`,
      python: `values = [1, 2, 5, 11, 13, 20]
n = len(values)
group = list(range(n))   # 每個點現在屬於第幾群
distances = [0] * n      # 每一次合併時兩群相距多遠

for step in range(1, n):
    # 找出不同群的兩個點裡，最近的那一對
    best, best_a, best_b = 1000000, -1, -1
    for a in range(n):
        for b in range(a + 1, n):
            if group[a] != group[b] and abs(values[a] - values[b]) < best:
                best, best_a, best_b = abs(values[a] - values[b]), a, b
    # 把這兩個點所在的兩群合成一群
    old, new = group[best_b], group[best_a]
    group = [new if g == old else g for g in group]
    distances[step] = best
    print(f"merge {step}: distance {best}, clusters {n - step}")

# 相鄰兩次合併的距離，差最多的是哪一步
stop = 1
for step in range(2, n - 1):
    if distances[step + 1] - distances[step] > distances[stop + 1] - distances[stop]:
        stop = step
print(f"biggest jump: {distances[stop]} -> {distances[stop + 1]}, stop at {n - stop} clusters")
`,
      output: 'merge 1: distance 1, clusters 5\nmerge 2: distance 2, clusters 4\nmerge 3: distance 3, clusters 3\nmerge 4: distance 6, clusters 2\nmerge 5: distance 7, clusters 1\nbiggest jump: 3 -> 6, stop at 3 clusters',
    },
    uses: [
      '生物分類：界、門、綱、目、科、屬、種本身就是一棵由粗到細的樹。用基因有多像替物種畫出來的演化樹，用的就是階層式分群。',
      '整理資料夾和商品分類：先看出東西自然分成幾大類、每一類底下又有哪幾小類，再決定分類要做幾層。',
      '問卷和訪談：把回答相近的受訪者一層一層併起來，看大方向有幾種人、每一種裡面又有什麼差別。',
      '替 k-means 決定 k：先抽一小部分資料畫樹狀圖，看哪裡切最自然，再用那個群數去分全部的資料。',
    ],
    sandbox,
  };

  // 圖：最下面是一條數線，六位客人照來店次數排在上面；往上是樹狀圖，兩群合併時用一條橫線接起來，橫線的高度是合併時相距多遠。
  // 已經合併的畫實線，下一次要合併的那一條畫虛線
  page.draw = (kit, s) => {
    const W = 320; const STEP = 13; const OX = 40; const RISE = 14; const TOP = 22; const BASE = TOP + 7.5 * RISE; const H = BASE + 46;
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    const write = (x, y, words, size, anchor) => { const t = kit.svgText(svg, x, y, words, size); if (anchor) t.setAttribute('text-anchor', anchor); return t; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    const xOf = (v) => OX + v * STEP; const yOf = (far) => BASE - far * RISE;
    // 左邊的高度刻度：合併時相距多遠
    for (const far of [2, 4, 6]) { add('line', { x1: OX - 8, y1: yOf(far), x2: W - 12, y2: yOf(far), stroke: '#eee9dd', 'stroke-width': 1 }); write(OX - 14, yOf(far), String(far), 11); }
    write(8, 12, '合併時相距多遠', 11, 'start');
    add('line', { x1: OX - 8, y1: BASE, x2: xOf(21), y2: BASE, stroke: kit.INK, 'stroke-width': 1.4 });
    VALUES.forEach((v) => { add('circle', { cx: xOf(v), cy: BASE, r: 5, fill: '#2563eb' }); write(xOf(v), BASE + 15, String(v), 12); });
    write(W - 12, BASE + 34, '每月來幾次', 11, 'end');
    // 每一群在樹上的位置：橫的在兩個孩子的中間，高度是合成它的那一次的距離（單獨一個點的高度是 0）
    const spot = new Map(VALUES.map((v, i) => [String(i), { x: xOf(v), far: 0 }]));
    MERGES.forEach((m, k) => {
      const left = spot.get(m.left.join()); const right = spot.get(m.right.join()); const done = k < s.merged;
      spot.set([...m.left, ...m.right].join(), { x: (left.x + right.x) / 2, far: m.far });
      if (k > s.merged) return;   // 還沒輪到的合併不畫
      const style = done ? { stroke: kit.INK, 'stroke-width': 2 } : { stroke: '#9aa0aa', 'stroke-width': 1.6, 'stroke-dasharray': '4 3' };
      add('path', { d: `M${left.x} ${yOf(left.far)} V${yOf(m.far)} H${right.x} V${yOf(right.far)}`, fill: 'none', ...style });
    });
    return svg;
  };

  page.math = { VALUES, MERGES, JUMP_AFTER, between, groupsAfter };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'hierarchical', page);
})(typeof window !== 'undefined' ? window : globalThis);
