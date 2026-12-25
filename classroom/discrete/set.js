// classroom/discrete/set.js — 離散數學小教室「集合」這一頁：講義內容、兩個圈的文氏圖沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 宇集 U 是 1 到 8，A、B 各四個元素，重疊的是 3 和 4
  const U = [1, 2, 3, 4, 5, 6, 7, 8], A = [1, 2, 3, 4], B = [3, 4, 5, 6];
  const inA = (x) => A.includes(x), inB = (x) => B.includes(x);
  // 每個運算：式子、白話、哪些元素算在裡面
  const OPS = {
    intersect: { symbol: 'A ∩ B', says: '兩邊都在的', has: (x) => inA(x) && inB(x) },
    union: { symbol: 'A ∪ B', says: '至少在一邊的', has: (x) => inA(x) || inB(x) },
    difference: { symbol: 'A − B', says: '在 A 但不在 B 的', has: (x) => inA(x) && !inB(x) },
    complement: { symbol: 'A′', says: '不在 A 的（宇集裡其他的）', has: (x) => !inA(x) },
  };
  const members = (op) => U.filter(OPS[op].has);
  const braces = (list) => `{${list.join(', ')}}`;
  // 文氏圖的四塊：只在 A、兩邊都在、只在 B、兩個圈外面；每塊用一個代表元素判斷要不要上色
  const REGIONS = { onlyA: 1, both: 3, onlyB: 5, outside: 7 };

  const page = {
    layout: 'math',
    definition: '集合（set）是把一些東西放在一起看成一個整體。它只管「誰在裡面」，不管順序，同一個東西也不會算兩次。',
    analogy: '兩個聊天群組的成員名單：同時在兩群的人、至少在其中一群的人、只在第一群的人，各自又是一份名單。',
    summary: '同時在兩群的是交集，至少在一群的是聯集，只在第一群的是差集。下次在通訊軟體看到「共同好友」、在試算表按「移除重複」、在資料庫把兩張表併起來，你就知道：那是在對兩份名單做集合運算，名單只管誰在裡面，不管順序，也不重複算。',
    frames: ['intersect', 'union', 'difference', 'complement'],
    uses: [
      '「共同好友」是兩個人好友名單的交集。約時間的時候找大家都有空的時段，也是在取交集。',
      '試算表的「移除重複」把一欄資料變成集合：同樣的值只留一個。',
      '資料庫的查詢語言直接有這些運算：UNION 是聯集，INTERSECT 是交集，EXCEPT 是差集。',
      { text: '很多程式語言內建集合型別（Python 的 set、Java 的 HashSet、C++ 的 std::set），問「x 在不在裡面」很快。它們背後常常是雜湊表。', see: 'ds/hashing' },
    ],
    concept: [
      '集合裡的東西叫元素（element）。寫法是用大括號把元素列出來：A = {1, 2, 3, 4}。「3 在 A 裡面」寫成 3 ∈ A，「7 不在 A 裡面」寫成 7 ∉ A。因為只管誰在裡面，{1, 2, 3}、{3, 1, 2}、{1, 1, 2, 3} 是同一個集合。一個元素都沒有的集合叫空集合，寫成 ∅。',
      '如果 A 的每一個元素都在 B 裡面，就說 A 是 B 的子集合（subset），寫成 A ⊆ B。{3, 4} ⊆ {1, 2, 3, 4}。',
      '兩個集合可以做運算，得到新的集合。聯集 A ∪ B：至少在其中一邊的元素。交集 A ∩ B：兩邊都在的元素。差集 A − B：在 A 但不在 B 的元素。如果先講好討論的範圍（叫宇集，寫成 U），補集 A′ 就是 U 裡面不在 A 的元素。',
      '這幾個運算跟第一頁的連接詞是同一回事：聯集對應「或」，交集對應「且」，補集對應「不是」。所以笛摩根定律在集合也成立：(A ∪ B)′ = A′ ∩ B′，(A ∩ B)′ = A′ ∪ B′。',
      '集合的元素個數寫成 |A|。一個集合所有的子集合放在一起，叫它的冪集合（power set）。有 n 個元素的集合有 2ⁿ 個子集合，因為每個元素都有「選」和「不選」兩種可能，空集合和它自己也算在內。',
      '從 A 拿一個、從 B 拿一個配成一對 (a, b)，所有配法的集合叫笛卡兒積（Cartesian product），寫成 A × B，一共有 |A| × |B| 對。試算表的「第幾列、第幾欄」就是這樣的一對。',
    ],
    examples: [
      { title: '例題 1：U = {1, 2, …, 8}，A = {1, 2, 3, 4}，B = {3, 4, 5, 6}。檢查 (A ∪ B)′ = A′ ∩ B′',
        steps: [
          { line: 'A ∪ B = {1, 2, 3, 4, 5, 6}', why: '至少在一邊的元素。3 和 4 兩邊都有，只寫一次。' },
          { line: '(A ∪ B)′ = {7, 8}', why: 'U 裡面不在 A ∪ B 的元素。' },
          { line: 'A′ = {5, 6, 7, 8}　　B′ = {1, 2, 7, 8}', why: '右邊先各自取補集。' },
          { line: 'A′ ∩ B′ = {7, 8}', why: '兩份補集都有的元素。' },
        ],
        answer: '兩邊都是 {7, 8}，笛摩根定律在這個例子成立。' },
      { title: '例題 2：列出 {a, b, c} 所有的子集合',
        steps: [
          { line: '0 個元素：∅', why: '一個都不選也是一種選法，空集合是每一個集合的子集合。' },
          { line: '1 個元素：{a}、{b}、{c}', why: '三個元素各選一個。' },
          { line: '2 個元素：{a, b}、{a, c}、{b, c}', why: '選兩個，等於挑一個不選，也是三種。' },
          { line: '3 個元素：{a, b, c}', why: '全部都選，集合自己也是自己的子集合。' },
        ],
        answer: '一共 1 + 3 + 3 + 1 = 8 個，等於 2³。' },
      { title: '例題 3（反過來問）：已知 A ∪ B = {1, 2, 3, 4, 5}，A ∩ B = {3}，A − B = {1, 2}。B 是什麼？',
        steps: [
          { line: 'A = (A − B) ∪ (A ∩ B) = {1, 2, 3}', why: 'A 的元素分兩種：不在 B 裡的（A − B）和也在 B 裡的（A ∩ B）。合起來就是 A。' },
          { line: '聯集裡不在 A 的元素：4、5', why: 'A ∪ B 有 1 到 5，扣掉 A 的 1、2、3，剩下的一定是只在 B 裡的。' },
          { line: 'B = {3} ∪ {4, 5} = {3, 4, 5}', why: 'B 的元素也分兩種：跟 A 共有的 3，和只在 B 的 4、5。' },
        ],
        answer: 'B = {3, 4, 5}。畫成文氏圖，就是把三塊各自填回去。' },
    ],
    traps: [
      { wrong: '{1, 2, 2, 3} 有四個元素', right: '有三個。集合不重複算，{1, 2, 2, 3} 和 {1, 2, 3} 是同一個集合。' },
      { wrong: '∅ 和 {∅} 是一樣的', right: '∅ 裡面什麼都沒有，元素個數是 0。{∅} 裡面有一個元素（那個元素剛好是空集合），元素個數是 1。空的箱子和「裝著一個空箱子的箱子」不一樣。' },
      { wrong: '∈ 和 ⊆ 可以互換', right: '∈ 的左邊是一個元素，⊆ 的左邊是一個集合。2 ∈ {1, 2, 3} 是對的，{2} ⊆ {1, 2, 3} 是對的，2 ⊆ {1, 2, 3} 的寫法不對。' },
      { wrong: 'A − B 和 B − A 是一樣的', right: '差集有方向。A = {1, 2, 3, 4}、B = {3, 4, 5, 6} 的時候，A − B = {1, 2}，B − A = {5, 6}。' },
      { wrong: 'n 個元素的集合有 2n 個子集合', right: '是 2ⁿ 個。每多一個元素，原本每個子集合都分成「加它」和「不加它」兩種，數量乘以 2。3 個元素是 8 個，不是 6 個。' },
    ],
    code: {
      c: `#include <stdbool.h>
#include <stdio.h>

#define SIZE 9  /* 宇集是 1 到 8，用陣列的第 1 到 8 格記「在不在集合裡」 */

void print_set(const char *name, const bool set[]) {
    printf("%s:", name);
    for (int x = 1; x < SIZE; x++) {
        if (set[x]) printf(" %d", x);
    }
    printf("\\n");
}

int main(void) {
    bool a[SIZE] = {false}, b[SIZE] = {false};
    for (int x = 1; x <= 4; x++) a[x] = true;  /* A = {1, 2, 3, 4} */
    for (int x = 3; x <= 6; x++) b[x] = true;  /* B = {3, 4, 5, 6} */

    bool both[SIZE] = {false}, either[SIZE] = {false}, only_a[SIZE] = {false};
    bool de_morgan = true;
    for (int x = 1; x < SIZE; x++) {
        either[x] = a[x] || b[x];
        both[x] = a[x] && b[x];
        only_a[x] = a[x] && !b[x];
        if (!(a[x] || b[x]) != (!a[x] && !b[x])) de_morgan = false;
    }
    print_set("A | B", either);
    print_set("A & B", both);
    print_set("A - B", only_a);
    printf("De Morgan: %s\\n", de_morgan ? "yes" : "no");

    /* 3 個元素的子集合：每個元素選或不選，用 000 到 111 八個數代表 */
    int subsets = 0;
    for (int mask = 0; mask < (1 << 3); mask++) subsets++;
    printf("subsets of 3 elements: %d\\n", subsets);
    return 0;
}
`,
      cpp: `#include <algorithm>
#include <iostream>
#include <iterator>
#include <set>
#include <string>

void print_set(const std::string &name, const std::set<int> &items) {
    std::cout << name << ":";
    for (int x : items) std::cout << ' ' << x;
    std::cout << "\\n";
}

int main() {
    std::set<int> universe = {1, 2, 3, 4, 5, 6, 7, 8};
    std::set<int> a = {1, 2, 3, 4}, b = {3, 4, 5, 6};

    // std::set 會照大小排好，標準函式庫的集合運算靠這個順序做
    std::set<int> either, both, only_a;
    std::set_union(a.begin(), a.end(), b.begin(), b.end(), std::inserter(either, either.begin()));
    std::set_intersection(a.begin(), a.end(), b.begin(), b.end(), std::inserter(both, both.begin()));
    std::set_difference(a.begin(), a.end(), b.begin(), b.end(), std::inserter(only_a, only_a.begin()));
    print_set("A | B", either);
    print_set("A & B", both);
    print_set("A - B", only_a);

    bool de_morgan = true;
    for (int x : universe) {
        bool left = either.count(x) == 0;                   // 在 (A ∪ B)′ 裡
        bool right = a.count(x) == 0 && b.count(x) == 0;    // 在 A′ ∩ B′ 裡
        if (left != right) de_morgan = false;
    }
    std::cout << "De Morgan: " << (de_morgan ? "yes" : "no") << "\\n";

    // 3 個元素的子集合：每個元素選或不選，用 000 到 111 八個數代表
    int subsets = 0;
    for (int mask = 0; mask < (1 << 3); mask++) subsets++;
    std::cout << "subsets of 3 elements: " << subsets << "\\n";
}
`,
      java: `import java.util.List;
import java.util.Set;
import java.util.TreeSet;

public class Main {
    static void printSet(String name, Set<Integer> items) {
        StringBuilder line = new StringBuilder(name + ":");
        for (int x : items) line.append(' ').append(x);
        System.out.println(line);
    }

    public static void main(String[] args) {
        Set<Integer> universe = new TreeSet<>(List.of(1, 2, 3, 4, 5, 6, 7, 8));
        Set<Integer> a = new TreeSet<>(List.of(1, 2, 3, 4)), b = new TreeSet<>(List.of(3, 4, 5, 6));

        // addAll 是聯集、retainAll 是交集、removeAll 是差集；先複製一份才不會改到 a
        Set<Integer> either = new TreeSet<>(a);
        either.addAll(b);
        Set<Integer> both = new TreeSet<>(a);
        both.retainAll(b);
        Set<Integer> onlyA = new TreeSet<>(a);
        onlyA.removeAll(b);
        printSet("A | B", either);
        printSet("A & B", both);
        printSet("A - B", onlyA);

        boolean deMorgan = true;
        for (int x : universe) {
            boolean left = !either.contains(x);                 // 在 (A ∪ B)′ 裡
            boolean right = !a.contains(x) && !b.contains(x);   // 在 A′ ∩ B′ 裡
            if (left != right) deMorgan = false;
        }
        System.out.println("De Morgan: " + (deMorgan ? "yes" : "no"));

        // 3 個元素的子集合：每個元素選或不選，用 000 到 111 八個數代表
        int subsets = 0;
        for (int mask = 0; mask < (1 << 3); mask++) subsets++;
        System.out.println("subsets of 3 elements: " + subsets);
    }
}
`,
      python: `from itertools import combinations


def show(name, items):
    print(f"{name}:", *sorted(items))


universe = set(range(1, 9))
a = {1, 2, 3, 4}
b = {3, 4, 5, 6}

# Python 的 set 直接有這些運算：| 聯集、& 交集、- 差集
show("A | B", a | b)
show("A & B", a & b)
show("A - B", a - b)

de_morgan = universe - (a | b) == (universe - a) & (universe - b)
print("De Morgan:", "yes" if de_morgan else "no")

# 3 個元素的子集合：選 0 個、1 個、2 個、3 個的選法全部數起來
letters = ["a", "b", "c"]
subsets = sum(len(list(combinations(letters, size))) for size in range(len(letters) + 1))
print("subsets of 3 elements:", subsets)
`,
      output: 'A | B: 1 2 3 4 5 6\nA & B: 3 4\nA - B: 1 2\nDe Morgan: yes\nsubsets of 3 elements: 8',
    },
    tryit: [
      { prompt: 'A = {1, 2, 3, 4}，B = {3, 4, 5, 6}。B − A 是哪一個？',
        options: ['{1, 2}', '{3, 4}', '{5, 6}', '{1, 2, 5, 6}'],
        answer: 2,
        why: ['這是 A − B：在 A 但不在 B 的。題目問的是反過來的 B − A。', '這是交集 A ∩ B：兩邊都有的。', 'B 的元素是 3、4、5、6，拿掉也在 A 裡的 3 和 4，剩下 5 和 6。', '這是「只在其中一邊」的元素，是兩個差集合起來，叫對稱差。'] },
      { prompt: '集合 {∅, {1}, 2} 有幾個元素？',
        options: ['1 個', '2 個', '3 個', '4 個'],
        answer: 2,
        why: ['最外層的大括號裡用逗號隔開的有三樣東西。', '∅ 在這裡是一個元素，也要算。', '三個元素分別是：空集合 ∅、集合 {1}、數字 2。元素本身可以是集合。', '{1} 整個是一個元素，裡面的 1 不另外算。'] },
      { prompt: '一家店的披薩有 5 種配料可以加，每種只能選「加」或「不加」。一共可以做出幾種不同的披薩（什麼都不加也算一種）？',
        options: ['5 種', '10 種', '25 種', '32 種'],
        answer: 3,
        why: ['5 種是「只加一種配料」的選法，還有加兩種、三種的。', '10 是 2 × 5。每種配料的兩個選擇是要乘起來，不是加起來。', '25 是 5 × 5，那是「從 5 種裡挑兩次」的數法，跟這題無關。', '每一種披薩對應配料集合的一個子集合。5 個元素的集合有 2⁵ = 32 個子集合。'] },
    ],
    // 沙盒：四顆鈕各做一種運算，把算在裡面的那幾塊上色
    sandbox: {
      hint: 'A 和 B 是兩個集合，中間重疊的是兩邊都有的元素。先在圖上猜這個運算會留下哪一塊，再按，看塗色的地方跟你想的一不一樣。',
      ops: [{ op: 'intersect', label: '交集 A ∩ B' }, { op: 'union', label: '聯集 A ∪ B' }, { op: 'difference', label: '差集 A − B' }, { op: 'complement', label: '補集 A′' }],
      init() { return { op: null, last: null, error: null }; },
      apply(s, op) { return { op, last: { op }, error: null }; },
      label(op) { const list = members(op); return `${OPS[op].symbol} = ${braces(list)}\n${OPS[op].says}，${list.length} 個元素`; },
    },
    // 文氏圖：方框是宇集，兩個圈是 A 和 B；這一步算在裡面的那幾塊上黃色。圈的外框用 rough 畫，色塊是照圓弧算的路徑
    draw({ rough, svgEl, svgText, INK, NEW }, s) {
      const W = 320, H = 178; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const BOX = { x: 10, y: 22, w: 300, h: 132 }, R = 55, CY = 88, AX = 125, BX = 195;
      const half = Math.sqrt(R * R - ((BX - AX) / 2) ** 2), MID = (AX + BX) / 2, top = CY - half, bottom = CY + half;
      const circle = (cx) => `M${cx - R},${CY} A${R},${R} 0 1,1 ${cx + R},${CY} A${R},${R} 0 1,1 ${cx - R},${CY} Z`;
      const lens = `M${MID},${top} A${R},${R} 0 0,1 ${MID},${bottom} A${R},${R} 0 0,1 ${MID},${top} Z`;
      const frame = `M${BOX.x},${BOX.y} h${BOX.w} v${BOX.h} h${-BOX.w} Z`;
      const SHAPES = { onlyA: circle(AX) + lens, both: lens, onlyB: circle(BX) + lens, outside: frame + circle(AX) + circle(BX) + lens };
      for (const [region, sample] of Object.entries(REGIONS)) {
        if (!s.op || !OPS[s.op].has(sample)) continue;
        const path = svg.ownerDocument.createElementNS(svg.namespaceURI, 'path');
        path.setAttribute('d', SHAPES[region]); path.setAttribute('fill', NEW); path.setAttribute('fill-rule', 'evenodd');
        svg.append(path);
      }
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: 'none' };
      svg.append(rc.rectangle(BOX.x, BOX.y, BOX.w, BOX.h, { ...line, seed: 111 }), rc.circle(AX, CY, R * 2, { ...line, seed: 112 }), rc.circle(BX, CY, R * 2, { ...line, seed: 113 }));
      svgText(svg, 62, 40, 'A', 14); svgText(svg, 258, 40, 'B', 14); svgText(svg, 296, 36, 'U', 12);
      const SPOTS = { 1: [96, 72], 2: [100, 106], 3: [160, 74], 4: [160, 104], 5: [224, 72], 6: [220, 106], 7: [34, 136], 8: [288, 136] };
      for (const x of U) svgText(svg, SPOTS[x][0], SPOTS[x][1], String(x), 14);
      svgText(svg, W / 2, H - 10, s.op ? `黃色：${OPS[s.op].symbol}` : '按一個運算，看哪幾塊算在裡面', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'set', page);
})(typeof window !== 'undefined' ? window : globalThis);
