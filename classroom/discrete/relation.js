// classroom/discrete/relation.js — 離散數學小教室「關係與等價關係」這一頁：講義內容、補箭頭的沙盒、四個點的箭頭圖（寫法見 classroom-handout skill）
(function (root) {
  // 集合 {1, 2, 3, 4} 上的關係，一對 (a, b) 記成字串 'a,b'。一開始只有 1→2、2→3
  const NODES = [1, 2, 3, 4], START = ['1,2', '2,3'];
  const key = (a, b) => `${a},${b}`;
  const has = (pairs, a, b) => pairs.includes(key(a, b));
  // 三個性質各自還缺哪些箭頭
  const MISSING = {
    reflexive: (pairs) => NODES.filter(a => !has(pairs, a, a)).map(a => key(a, a)),
    symmetric: (pairs) => pairs.map(p => p.split(',')).filter(([a, b]) => !has(pairs, b, a)).map(([a, b]) => key(b, a)),
    transitive: (pairs) => {
      const add = [];
      for (const p of pairs) for (const q of pairs) {
        const [a, b] = p.split(','), [c, d] = q.split(',');
        if (b === c && !has(pairs, a, d) && !add.includes(key(a, d))) add.push(key(a, d));
      }
      return add;
    },
  };
  const NAMES = { reflexive: '反身', symmetric: '對稱', transitive: '遞移' };
  const holds = (pairs) => Object.keys(MISSING).filter(name => MISSING[name](pairs).length === 0);
  // 等價關係把點分成幾堆：跟同一個點有關係的放一堆
  const classes = (pairs) => {
    const groups = [];
    for (const a of NODES) { const g = groups.find(group => has(pairs, group[0], a)); if (g) g.push(a); else groups.push([a]); }
    return groups;
  };
  const arrows = (list) => list.map(p => p.replace(',', '→')).join('、');

  const page = {
    layout: 'math',
    definition: '關係（relation）記的是「誰跟誰有某種關聯」。等價關係（equivalence relation）是其中一種：它會把東西分成幾堆，每一樣東西恰好在一堆。',
    analogy: '把一整年的發票照月份分堆：同一堆裡任兩張都是「同一個月開的」，每張發票恰好在一堆，不會落單，也不會同時在兩堆。',
    summary: '「同一個月開的」能把發票乾淨地分堆，是因為它同時滿足三件事：每張跟自己同月；甲跟乙同月，乙就跟甲同月；甲跟乙同月、乙跟丙同月，甲就跟丙同月。下次看到資料夾「依類型分組」、通訊錄照姓氏排、程式裡自己寫的「這兩筆算同一個」，你就知道要檢查這三件事，少一件就分不乾淨。',
    frames: ['transitive', 'symmetric', 'reflexive', 'transitive'],
    uses: [
      '分組都是在用等價關係：同一個月的發票、同一個郵遞區號的地址、同一種副檔名的檔案。',
      '程式裡自己定義「兩個物件算不算相等」的時候（Java 的 equals、Python 的 __eq__），語言的文件都會要求它滿足反身、對稱、遞移。少一個，拿它去做去重複或查表就會出現找不到、重複算的怪事。',
      { text: '「這兩個人是不是在同一群」這種問題，資料結構用互斥集合來回答，它存的就是等價關係分出來的那幾堆。', see: 'ds/disjoint_set' },
      { text: '先修課程、工作的先後順序是另一種關係，叫偏序：甲要在乙之前，但有些工作之間沒有規定先後。把它們排成一列是拓撲排序做的事。', see: 'ds/topological_sort' },
    ],
    concept: [
      '從集合 A 拿一個 a、從集合 B 拿一個 b，如果它們有某種關聯，就把這一對 (a, b) 記下來。所有記下來的對放在一起就是一個關係，所以關係是笛卡兒積 A × B 的一個子集合。a 和 b 有關係 R，寫成 a R b。最常見的是 A、B 是同一個集合，這時可以把元素畫成點，每一對 (a, b) 畫成從 a 指向 b 的箭頭。',
      '同一個集合上的關係，有三個常被檢查的性質。反身性（reflexive）：每個元素都跟自己有關係，圖上每個點都有一個指回自己的圈。對稱性（symmetric）：a 到 b 有箭頭，b 到 a 就一定有。遞移性（transitive）：a 到 b、b 到 c 都有箭頭，a 到 c 就一定有。',
      '三個性質都有的關係叫等價關係。它一定會把集合切成不重疊的幾堆，每一堆叫一個等價類（equivalence class），同一堆裡任兩個元素都有關係，不同堆之間都沒有。這種切法叫分割（partition）。',
      '經典的例子是「除以 3 的餘數相同」。它把所有整數分成三堆：餘 0 的 {…, 0, 3, 6, …}、餘 1 的 {…, 1, 4, 7, …}、餘 2 的 {…, 2, 5, 8, …}。',
      '另一種常見的組合是反身、反對稱、遞移，叫偏序（partial order）。反對稱性（antisymmetric）的意思是：a 到 b、b 到 a 都有箭頭的話，a 和 b 一定是同一個元素。「小於等於」和「是…的子集合」都是偏序，它們排的是先後或大小，不是分堆。',
    ],
    examples: [
      { title: '例題 1：整數上的關係「a 和 b 除以 3 的餘數相同」是等價關係嗎？',
        steps: [
          { line: 'a 和 a 的餘數相同', why: '反身性：每個數跟自己的餘數當然一樣。' },
          { line: 'a、b 餘數相同 → b、a 餘數相同', why: '對稱性：「相同」這件事不分誰先誰後。' },
          { line: 'a、b 餘數相同，b、c 餘數相同 → a、c 餘數相同', why: '遞移性：三個數的餘數都是同一個值。' },
        ],
        answer: '三個性質都有，是等價關係。它把整數分成餘 0、餘 1、餘 2 三個等價類。' },
      { title: '例題 2：整數上的關係「a ≤ b」是等價關係嗎？',
        steps: [
          { line: 'a ≤ a', why: '反身性成立。' },
          { line: '2 ≤ 5，但是 5 ≤ 2 不成立', why: '對稱性不成立，一個反例就夠。' },
          { line: 'a ≤ b，b ≤ c → a ≤ c', why: '遞移性成立。' },
          { line: 'a ≤ b 而且 b ≤ a → a = b', why: '雖然不對稱，但它有反對稱性。' },
        ],
        answer: '少了對稱性，不是等價關係。它有反身、反對稱、遞移，是偏序。' },
      { title: '例題 3（反過來問）：把 {1, 2, 3, 4, 5} 分成 {1, 2} 和 {3, 4, 5} 兩堆。對應的等價關係裡一共有幾對 (a, b)？',
        steps: [
          { line: '{1, 2} 這一堆：2 × 2 = 4 對', why: '同一堆裡任兩個元素都有關係，包含自己對自己：(1, 1)、(1, 2)、(2, 1)、(2, 2)。' },
          { line: '{3, 4, 5} 這一堆：3 × 3 = 9 對', why: 'a 有 3 種選擇，b 也有 3 種。' },
          { line: '4 + 9 = 13', why: '不同堆的元素之間沒有關係，所以只要把每一堆的對數加起來。' },
        ],
        answer: '13 對。等價關係決定怎麼分堆，反過來，分好堆也就決定了是哪一個等價關係。' },
    ],
    traps: [
      { wrong: '反對稱就是「不對稱」', right: '兩個是各自獨立的性質。「等於」同時是對稱的，也是反對稱的。{(1, 2), (2, 1), (1, 3)} 這個關係兩個都不是：有 1→3 沒有 3→1，所以不對稱；1→2 和 2→1 都有但 1 ≠ 2，所以也不反對稱。' },
      { wrong: '對稱加上遞移，就一定有反身', right: '不一定。一個元素如果跟誰都沒有關係，對稱和遞移對它沒有要求，它也就沒有指回自己的圈。沙盒裡的 4 就是這樣。' },
      { wrong: '「是朋友」是等價關係', right: '朋友的朋友不一定是朋友，遞移性不成立。所以「朋友」沒辦法把人分成互不重疊的幾群。' },
      { wrong: '同一個元素可以在兩個等價類裡', right: '不會。如果 a 同時在兩堆，靠著對稱和遞移，那兩堆的每個元素彼此都有關係，其實是同一堆。' },
      { wrong: '關係裡每個元素都要跟別的元素配到', right: '關係只是「有記下來的那些對」。一個元素可以一對都沒有，也可以跟很多個元素有關係，這是它跟函數不一樣的地方。' },
    ],
    code: {
      c: `#include <stdbool.h>
#include <stdio.h>

#define N 6  /* 在 0 到 5 這六個數上檢查 */

/* related[a][b] 記 a 跟 b 有沒有關係；三個性質各掃一遍 */
void report(const char *name, bool related[N][N]) {
    bool reflexive = true, symmetric = true, transitive = true;
    for (int a = 0; a < N; a++) {
        if (!related[a][a]) reflexive = false;
        for (int b = 0; b < N; b++) {
            if (related[a][b] && !related[b][a]) symmetric = false;
            for (int c = 0; c < N; c++) {
                if (related[a][b] && related[b][c] && !related[a][c]) transitive = false;
            }
        }
    }
    printf("%s: reflexive %s, symmetric %s, transitive %s\\n", name,
           reflexive ? "yes" : "no", symmetric ? "yes" : "no", transitive ? "yes" : "no");
}

int main(void) {
    bool same_remainder[N][N], at_most[N][N];
    for (int a = 0; a < N; a++) {
        for (int b = 0; b < N; b++) {
            same_remainder[a][b] = a % 3 == b % 3;
            at_most[a][b] = a <= b;
        }
    }
    report("same remainder mod 3", same_remainder);
    report("a <= b", at_most);
    return 0;
}
`,
      cpp: `#include <functional>
#include <iostream>
#include <string>

const int N = 6;  // 在 0 到 5 這六個數上檢查

// related(a, b) 回答 a 跟 b 有沒有關係；三個性質各掃一遍
void report(const std::string &name, const std::function<bool(int, int)> &related) {
    bool reflexive = true, symmetric = true, transitive = true;
    for (int a = 0; a < N; a++) {
        if (!related(a, a)) reflexive = false;
        for (int b = 0; b < N; b++) {
            if (related(a, b) && !related(b, a)) symmetric = false;
            for (int c = 0; c < N; c++) {
                if (related(a, b) && related(b, c) && !related(a, c)) transitive = false;
            }
        }
    }
    std::cout << name << ": reflexive " << (reflexive ? "yes" : "no") << ", symmetric " << (symmetric ? "yes" : "no")
              << ", transitive " << (transitive ? "yes" : "no") << "\\n";
}

int main() {
    report("same remainder mod 3", [](int a, int b) { return a % 3 == b % 3; });
    report("a <= b", [](int a, int b) { return a <= b; });
}
`,
      java: `import java.util.function.BiPredicate;

public class Main {
    static final int N = 6;  // 在 0 到 5 這六個數上檢查

    // related.test(a, b) 回答 a 跟 b 有沒有關係；三個性質各掃一遍
    static void report(String name, BiPredicate<Integer, Integer> related) {
        boolean reflexive = true, symmetric = true, transitive = true;
        for (int a = 0; a < N; a++) {
            if (!related.test(a, a)) reflexive = false;
            for (int b = 0; b < N; b++) {
                if (related.test(a, b) && !related.test(b, a)) symmetric = false;
                for (int c = 0; c < N; c++) {
                    if (related.test(a, b) && related.test(b, c) && !related.test(a, c)) transitive = false;
                }
            }
        }
        System.out.println(name + ": reflexive " + (reflexive ? "yes" : "no") + ", symmetric " + (symmetric ? "yes" : "no")
                + ", transitive " + (transitive ? "yes" : "no"));
    }

    public static void main(String[] args) {
        report("same remainder mod 3", (a, b) -> a % 3 == b % 3);
        report("a <= b", (a, b) -> a <= b);
    }
}
`,
      python: `N = 6  # 在 0 到 5 這六個數上檢查


def yes_no(value):
    return "yes" if value else "no"


def report(name, related):
    """related(a, b) 回答 a 跟 b 有沒有關係；三個性質各掃一遍"""
    numbers = range(N)
    reflexive = all(related(a, a) for a in numbers)
    symmetric = all(related(b, a) for a in numbers for b in numbers if related(a, b))
    transitive = all(related(a, c) for a in numbers for b in numbers for c in numbers
                     if related(a, b) and related(b, c))
    print(f"{name}: reflexive {yes_no(reflexive)}, symmetric {yes_no(symmetric)}, transitive {yes_no(transitive)}")


report("same remainder mod 3", lambda a, b: a % 3 == b % 3)
report("a <= b", lambda a, b: a <= b)
`,
      output: 'same remainder mod 3: reflexive yes, symmetric yes, transitive yes\na <= b: reflexive yes, symmetric no, transitive yes',
    },
    tryit: [
      { prompt: '集合 {1, 2, 3} 上的關係 R = {(1, 1), (2, 2), (3, 3), (1, 2), (2, 1)}。它有哪些性質？',
        options: ['只有反身', '反身和對稱，沒有遞移', '反身、對稱、遞移都有', '對稱和遞移，沒有反身'],
        answer: 2,
        why: ['(1, 2) 和 (2, 1) 都在，對稱性也成立，再檢查遞移。', '遞移要檢查每一組「a 到 b、b 到 c」。1→2、2→1 需要 1→1，有；2→1、1→2 需要 2→2，有。沒有缺的。', '三個點都有指回自己的圈；1→2 和 2→1 成對；遞移需要的箭頭都在。它是等價關係，分成 {1, 2} 和 {3} 兩堆。', '(1, 1)、(2, 2)、(3, 3) 都在，反身性成立。'] },
      { prompt: '下面哪一個關係是等價關係？',
        options: ['人與人之間的「年紀比較大」', '人與人之間的「住在同一個縣市」', '網頁之間的「有連結連過去」', '數字之間的「相差 1」'],
        answer: 1,
        why: ['沒有人比自己年紀大，反身性不成立；也不對稱。', '每個人跟自己同縣市；甲跟乙同縣市則乙跟甲同縣市；甲乙同縣市、乙丙同縣市則甲丙同縣市。三個性質都有，等價類就是各個縣市的居民。', '甲網頁連到乙，乙不一定連回來，不對稱。', '3 和 4 相差 1、4 和 5 相差 1，但 3 和 5 相差 2，遞移性不成立。'] },
      { prompt: '「除以 5 的餘數相同」把所有整數分成幾個等價類？',
        options: ['2 個', '4 個', '5 個', '無限多個'],
        answer: 2,
        why: ['分成 2 堆的是「除以 2 的餘數相同」，也就是奇數和偶數。', '餘數有 0、1、2、3、4 五種，不是四種。', '除以 5 的餘數只可能是 0、1、2、3、4，每一種餘數是一個等價類。', '整數有無限多個，但它們只落在 5 堆裡，每一堆各有無限多個數。'] },
    ],
    // 沙盒：三顆鈕各把一個性質還缺的箭頭補上；補完之後說明現在有哪幾個性質，三個都有就列出分成哪幾堆
    sandbox: {
      hint: '目標：把這個關係補成等價關係。三種性質各缺了哪幾個箭頭？按你想先補的那一種，看補完之後四個人被分成幾群。',
      ops: [{ op: 'reflexive', label: '補上反身' }, { op: 'symmetric', label: '補上對稱' }, { op: 'transitive', label: '補上遞移' }],
      init() { return { pairs: START, added: [], last: null, error: null }; },
      apply(s, op) {
        const added = MISSING[op](s.pairs);
        return { pairs: [...s.pairs, ...added], added, last: { op }, error: null };
      },
      label(op, s) {
        const did = s.added.length ? `${NAMES[op]}還缺 ${arrows(s.added)}，補上了` : `${NAMES[op]}需要的箭頭都在，不用補`;
        const now = holds(s.pairs);
        if (now.length === 3) return `${did}\n三個性質都有，是等價關係：分成 ${classes(s.pairs).map(g => `{${g.join(', ')}}`).join(' 和 ')}`;
        return `${did}\n現在有：${now.length ? now.map(n => NAMES[n]).join('、') : '三個都還沒有'}`;
      },
    },
    // 四個點排成方形，每一對畫成箭頭（指回自己的畫成點旁邊的小圈）；這一步補上的箭頭用橘色粗線
    draw({ rough, svgEl, svgText, INK, FILL }, s) {
      const W = 320, H = 214, R = 16, ADDED = '#d97706'; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const AT = { 1: [96, 56], 2: [224, 56], 3: [224, 150], 4: [96, 150] }, CENTER = [160, 103];
      s.pairs.forEach((pair, i) => {
        const [a, b] = pair.split(',').map(Number), fresh = s.added.includes(pair);
        const style = { stroke: fresh ? ADDED : INK, strokeWidth: fresh ? 2.6 : 1.4, roughness: 0.8, seed: 130 + i };
        const [ax, ay] = AT[a], [bx, by] = AT[b];
        if (a === b) {
          // 圈畫在點的外側（離圖的中心遠的那一邊）
          const dx = ax - CENTER[0], dy = ay - CENTER[1], len = Math.hypot(dx, dy);
          svg.append(rc.circle(ax + dx / len * (R + 7), ay + dy / len * (R + 7), 22, { ...style, fill: 'none' }));
          return;
        }
        // 來回兩個方向的箭頭各往自己的右手邊偏一點，才不會疊在一起
        const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, nx = -uy * 5, ny = ux * 5;
        const from = [ax + ux * R + nx, ay + uy * R + ny], to = [bx - ux * (R + 3) + nx, by - uy * (R + 3) + ny];
        svg.append(rc.line(from[0], from[1], to[0], to[1], style));
        const wing = (side) => [to[0] - ux * 9 + side * -uy * 4.5, to[1] - uy * 9 + side * ux * 4.5];
        svg.append(rc.polygon([to, wing(1), wing(-1)], { ...style, fill: style.stroke, fillStyle: 'solid', roughness: 0.4 }));
      });
      for (const n of NODES) {
        svg.append(rc.circle(AT[n][0], AT[n][1], R * 2, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: FILL, fillStyle: 'solid', seed: 120 + n }));
        svgText(svg, AT[n][0], AT[n][1] + 1, String(n), 15);
      }
      svgText(svg, W / 2, H - 10, '箭頭 a→b：a 跟 b 有關係　橘色：這一步補上的', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'relation', page);
})(typeof window !== 'undefined' ? window : globalThis);
