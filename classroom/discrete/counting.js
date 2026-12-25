// classroom/discrete/counting.js — 離散數學小教室「排列與組合」這一頁：講義內容、從四個字母挑兩個的沙盒、4 × 4 的結果表（寫法見 classroom-handout skill）
(function (root) {
  // 從 A、B、C、D 挑兩個。表格的列是第一個挑的、欄是第二個挑的，16 格是「順序有差、可以重複」的全部結果
  const LETTERS = ['A', 'B', 'C', 'D'];
  // 一格算不算一種結果：不能重複就去掉對角線；順序沒差的時候 BA 跟 AB 是同一種，只留右上那一半
  const counted = (s, row, col) => (s.repeat || row !== col) && (s.ordered || row <= col);
  const count = (s) => LETTERS.reduce((n, _, r) => n + LETTERS.filter((__, c) => counted(s, r, c)).length, 0);
  const describe = (s) => `${s.ordered ? '順序有差' : '順序沒差'}、${s.repeat ? '可以重複' : '不能重複'}`;
  const FORMULA = {
    'true,true': '4 × 4 = 16 種',
    'true,false': '4 × 3 = 12 種（排列）',
    'false,false': '4 × 3 ÷ 2 = 6 種（組合）',
    'false,true': '6 種不重複的，加上 AA、BB、CC、DD，一共 10 種',
  };
  const factorial = (n) => (n <= 1 ? 1 : n * factorial(n - 1));
  const permutations = (n, k) => factorial(n) / factorial(n - k);
  const combinations = (n, k) => permutations(n, k) / factorial(k);

  const page = {
    layout: 'math',
    definition: '排列（permutation）是挑出幾個東西再排順序，順序不同就算不同的結果。組合（combination）只管挑了哪幾個，不管順序。',
    analogy: '行李箱的四位數密碼忘了，最壞要試幾次？如果你還記得四個數字都不一樣，可以少試幾次？',
    summary: '什麼都不記得，要試 10 × 10 × 10 × 10 = 10,000 次。記得四個數字都不一樣，就只剩 10 × 9 × 8 × 7 = 5,040 次，少了快一半。下次要估「全部試一遍要多久」，或是看到密碼規則、樂透的中獎機率，你就知道先問兩件事：順序有沒有差？能不能重複選？',
    frames: ['repeat', 'order', 'repeat', 'order'],
    uses: [
      '密碼的強度就是「有幾種可能」。四位數字的密碼有 10,000 種，八個字、大小寫字母和數字都能用的密碼有 62⁸ 種，大約 218 兆。',
      '大樂透是從 49 個號碼選 6 個，順序沒差，一共有 13,983,816 種選法，所以包牌要一千三百多萬注。',
      { text: '寫程式解題時，「把每一種排法都試一遍」的做法能不能用，要先數有幾種。10 個東西的排列有 3,628,800 種，15 個就超過一兆了。', see: 'algorithms/backtracking' },
      '撲克牌發 5 張，手牌有 2,598,960 種。「拿到同花順的機率」這種問題，算的就是符合的種數除以全部的種數。',
    ],
    concept: [
      '數東西有兩個最基本的原則。乘法原理：一件事分成幾步做，每一步的選擇數乘起來。穿搭有 3 件上衣、2 條褲子，一共 3 × 2 = 6 種。加法原理：一件事分成幾種不會同時發生的情況，每種情況的做法數加起來。搭車有 3 班公車或 2 班火車可以選，一共 3 + 2 = 5 種。',
      '從 n 個不同的東西挑 k 個排成一列，叫排列。第一個位置有 n 種選擇，第二個剩 n - 1 種，一直到第 k 個位置有 n - k + 1 種，全部乘起來，寫成 P(n, k)。n 個全部排完是 n × (n - 1) × … × 1，叫 n 的階乘，寫成 n!。所以 P(n, k) = n! ÷ (n - k)!。',
      '如果只管挑了哪 k 個、不管順序，叫組合，寫成 C(n, k)。同一組 k 個東西在排列裡會被排成 k! 種順序、算了 k! 次，所以把排列數除以 k!：C(n, k) = P(n, k) ÷ k!。',
      '東西可以重複選的時候，每個位置都有 n 種選擇，k 個位置就是 n × n × … × n = nᵏ 種。密碼、車牌號碼都是這一種。',
      '挑 k 個留下來，等於挑 n - k 個不要，所以 C(n, k) = C(n, n - k)。從 49 個號碼選 6 個，跟選 43 個不要的，選法一樣多。',
    ],
    examples: [
      { title: '例題 1：四位數的密碼鎖，每一位是 0 到 9。全部有幾種？四個數字都不一樣的有幾種？',
        steps: [
          { line: '10 × 10 × 10 × 10 = 10,000', why: '分四步決定每一位。數字可以重複，所以每一步都有 10 種選擇，用乘法原理。' },
          { line: '10 × 9 × 8 × 7 = 5,040', why: '數字不能重複的話，第一位有 10 種，第二位要避開第一位，剩 9 種，再來 8 種、7 種。這是 P(10, 4)。' },
        ],
        answer: '全部 10,000 種，四個數字都不一樣的有 5,040 種。' },
      { title: '例題 2：5 個人裡選 2 個人當值日生，有幾種選法？',
        steps: [
          { line: '先當成有順序：5 × 4 = 20', why: '第一個人有 5 種選擇，第二個人剩 4 種。這是 P(5, 2)。' },
          { line: '同一組人被算了 2! = 2 次', why: '「小明、小華」和「小華、小明」是同一組值日生，在上一步卻算成兩種。' },
          { line: '20 ÷ 2 = 10', why: '除掉重複算的次數，就是 C(5, 2)。' },
        ],
        answer: '10 種。' },
      { title: '例題 3（反過來問）：一個聯盟每兩隊之間都要比一場，整季一共比了 45 場。聯盟有幾隊？',
        steps: [
          { line: 'C(n, 2) = n × (n - 1) ÷ 2 = 45', why: '一場比賽是從 n 隊裡選 2 隊，誰先誰後沒有差，所以是組合。' },
          { line: 'n × (n - 1) = 90', why: '兩邊乘以 2。' },
          { line: '10 × 9 = 90 → n = 10', why: '找兩個相鄰的整數相乘是 90。' },
        ],
        answer: '10 隊。驗算：C(10, 2) = 10 × 9 ÷ 2 = 45。' },
    ],
    traps: [
      { wrong: '密碼鎖的英文叫 combination lock，所以算的是組合', right: '密碼的順序有差（1234 和 4321 是不同的密碼），而且數字可以重複，算的是 10⁴ 這種可重複的排列，跟數學上的組合無關。' },
      { wrong: '選一個班長和一個副班長，跟選兩個代表，選法一樣多', right: '班長和副班長是不同的位置，順序有差，5 個人有 5 × 4 = 20 種。兩個代表沒有分別，是 20 ÷ 2 = 10 種。' },
      { wrong: 'C(n, k) 是把 P(n, k) 再乘上 k!', right: '是除以 k!。不管順序之後，原本算成不同的 k! 種排法併成同一種，結果會變少，不會變多。' },
      { wrong: '0! 等於 0', right: '0! 等於 1。把 0 個東西排成一列只有一種排法，就是什麼都不排。這樣 C(n, 0) = 1 和 C(n, n) = 1 的公式才算得通。' },
      { wrong: '看到好幾個數字就全部乘起來', right: '分成「一步接一步」才用乘的；分成「這種情況或那種情況」要用加的。先搭 3 班公車之一、再轉 2 班火車之一是 3 × 2 種；公車或火車擇一是 3 + 2 種。' },
    ],
    code: {
      c: `#include <stdio.h>

/* C(n, k)：一邊乘一邊除，每一步的結果都是整數，數字才不會衝太大 */
long long combinations(int n, int k) {
    long long result = 1;
    for (int i = 1; i <= k; i++) result = result * (n - k + i) / i;
    return result;
}

int main(void) {
    /* 從 4 個字母挑 2 個，兩層迴圈列出所有 (first, second)，四種規則各數一次 */
    int both = 0, ordered = 0, repeated = 0, neither = 0;
    for (int first = 0; first < 4; first++) {
        for (int second = 0; second < 4; second++) {
            both++;                                    /* 順序有差、可以重複 */
            if (first != second) ordered++;            /* 順序有差、不能重複 */
            if (first <= second) repeated++;           /* 順序沒差、可以重複 */
            if (first < second) neither++;             /* 順序沒差、不能重複 */
        }
    }
    printf("pick 2 of 4: %d %d %d %d\\n", both, ordered, repeated, neither);
    printf("suitcase lock: %d, all different: %d\\n", 10 * 10 * 10 * 10, 10 * 9 * 8 * 7);
    printf("C(5, 2) = %lld, C(49, 6) = %lld\\n", combinations(5, 2), combinations(49, 6));
    return 0;
}
`,
      cpp: `#include <iostream>

// C(n, k)：一邊乘一邊除，每一步的結果都是整數，數字才不會衝太大
long long combinations(int n, int k) {
    long long result = 1;
    for (int i = 1; i <= k; i++) result = result * (n - k + i) / i;
    return result;
}

int main() {
    // 從 4 個字母挑 2 個，兩層迴圈列出所有 (first, second)，四種規則各數一次
    int both = 0, ordered = 0, repeated = 0, neither = 0;
    for (int first = 0; first < 4; first++) {
        for (int second = 0; second < 4; second++) {
            both++;                                    // 順序有差、可以重複
            if (first != second) ordered++;            // 順序有差、不能重複
            if (first <= second) repeated++;           // 順序沒差、可以重複
            if (first < second) neither++;             // 順序沒差、不能重複
        }
    }
    std::cout << "pick 2 of 4: " << both << ' ' << ordered << ' ' << repeated << ' ' << neither << "\\n";
    std::cout << "suitcase lock: " << 10 * 10 * 10 * 10 << ", all different: " << 10 * 9 * 8 * 7 << "\\n";
    std::cout << "C(5, 2) = " << combinations(5, 2) << ", C(49, 6) = " << combinations(49, 6) << "\\n";
}
`,
      java: `public class Main {
    // C(n, k)：一邊乘一邊除，每一步的結果都是整數，數字才不會衝太大
    static long combinations(int n, int k) {
        long result = 1;
        for (int i = 1; i <= k; i++) result = result * (n - k + i) / i;
        return result;
    }

    public static void main(String[] args) {
        // 從 4 個字母挑 2 個，兩層迴圈列出所有 (first, second)，四種規則各數一次
        int both = 0, ordered = 0, repeated = 0, neither = 0;
        for (int first = 0; first < 4; first++) {
            for (int second = 0; second < 4; second++) {
                both++;                                    // 順序有差、可以重複
                if (first != second) ordered++;            // 順序有差、不能重複
                if (first <= second) repeated++;           // 順序沒差、可以重複
                if (first < second) neither++;             // 順序沒差、不能重複
            }
        }
        System.out.println("pick 2 of 4: " + both + " " + ordered + " " + repeated + " " + neither);
        System.out.println("suitcase lock: " + 10 * 10 * 10 * 10 + ", all different: " + 10 * 9 * 8 * 7);
        System.out.println("C(5, 2) = " + combinations(5, 2) + ", C(49, 6) = " + combinations(49, 6));
    }
}
`,
      python: `from itertools import combinations, combinations_with_replacement, permutations, product
from math import comb, perm

letters = "ABCD"

# 標準函式庫的 itertools 直接有這四種列舉方式
both = len(list(product(letters, repeat=2)))                      # 順序有差、可以重複
ordered = len(list(permutations(letters, 2)))                     # 順序有差、不能重複
repeated = len(list(combinations_with_replacement(letters, 2)))   # 順序沒差、可以重複
neither = len(list(combinations(letters, 2)))                     # 順序沒差、不能重複

print("pick 2 of 4:", both, ordered, repeated, neither)
print(f"suitcase lock: {10 ** 4}, all different: {perm(10, 4)}")
print(f"C(5, 2) = {comb(5, 2)}, C(49, 6) = {comb(49, 6)}")
`,
      output: 'pick 2 of 4: 16 12 10 6\nsuitcase lock: 10000, all different: 5040\nC(5, 2) = 10, C(49, 6) = 13983816',
    },
    tryit: [
      { prompt: '8 個人賽跑，取前三名頒金、銀、銅牌。得獎的結果有幾種？',
        options: ['24 種', '56 種', '336 種', '512 種'],
        answer: 2,
        why: ['24 是 8 × 3，三個獎牌的選擇數要一個一個乘：8、7、6。', '56 是 C(8, 3)，只挑出三個人、不分名次。金、銀、銅是不同的位置，順序有差。', '金牌 8 種、銀牌剩 7 種、銅牌剩 6 種：8 × 7 × 6 = 336，就是 P(8, 3)。', '512 是 8 × 8 × 8，那是同一個人可以重複得獎的算法。'] },
      { prompt: '一家飲料店有 6 種配料，你要從裡面選 2 種不同的加進去。有幾種選法？',
        options: ['12 種', '15 種', '30 種', '36 種'],
        answer: 1,
        why: ['12 是 6 × 2，不是這題的算法。', '加珍珠再加椰果，跟加椰果再加珍珠是同一杯，順序沒差：6 × 5 ÷ 2 = 15，就是 C(6, 2)。', '30 是 6 × 5，把「先加哪一種」也算進去了，每一杯被算了兩次。', '36 是 6 × 6，那是順序有差、而且同一種可以選兩次的算法。'] },
      { prompt: '車牌的格式是 3 個英文字母接 4 個數字，字母和數字都可以重複。一共可以編出幾種車牌？',
        options: ['26 × 3 + 10 × 4', '26 × 25 × 24 × 10 × 9 × 8 × 7', '26³ × 10⁴', '(26 + 10)⁷'],
        answer: 2,
        why: ['這是把每一格的選擇數加起來。七個位置是一步接一步決定的，要用乘的。', '這是字母、數字都不能重複的算法。題目說可以重複。', '三個字母的位置各有 26 種、四個數字的位置各有 10 種，全部乘起來：26³ × 10⁴ = 175,760,000。', '這是每個位置都可以放字母或數字的算法。題目規定前三個是字母、後四個是數字。'] },
    ],
    // 沙盒：兩顆鈕各切換一條規則（順序有沒有差、能不能重複），表格上算數的格子跟著變
    sandbox: {
      hint: '四樣東西挑兩樣。切換「順序有沒有差」和「能不能重複」，看 16 種怎麼變多變少，想想少掉的是哪幾種。',
      ops: [{ op: 'order', label: '切換：順序有差／沒差' }, { op: 'repeat', label: '切換：可以重複／不能' }],
      init() { return { ordered: true, repeat: true, last: null, error: null }; },
      apply(s, op) {
        const next = op === 'order' ? { ordered: !s.ordered, repeat: s.repeat } : { ordered: s.ordered, repeat: !s.repeat };
        return { ...next, last: { op, before: count(s) }, error: null };
      },
      label(op, s) { return `${describe(s)}：${s.last.before} 種變成 ${count(s)} 種\n${FORMULA[`${s.ordered},${s.repeat}`]}`; },
    },
    // 4 × 4 的表：列是第一個挑的字母，欄是第二個；算數的格子上淡色，被規則去掉的格子留白、畫虛線
    draw({ rough, svgEl, svgText, INK, FILL }, s) {
      const W = 320, CELL = 46, LEFT = 96, TOP = 46, H = TOP + CELL * LETTERS.length + 30;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      svgText(svg, W / 2, 12, `${describe(s)}：${count(s)} 種`, 13);
      svgText(svg, 46, TOP + CELL * 2, '第一個', 12); svgText(svg, LEFT + CELL * 2, 32, '第二個', 12);
      LETTERS.forEach((first, r) => LETTERS.forEach((second, c) => {
        const x = LEFT + c * CELL, y = TOP + r * CELL, on = counted(s, r, c);
        const style = { stroke: INK, strokeWidth: on ? 1.4 : 0.8, roughness: 0.9, fill: on ? FILL : '#ffffff', fillStyle: 'solid', seed: 220 + r * 4 + c };
        svg.append(rc.rectangle(x + 3, y + 3, CELL - 6, CELL - 6, on ? style : { ...style, strokeLineDash: [4, 4] }));
        const text = svgText(svg, x + CELL / 2, y + CELL / 2 + 1, first + second, 14);
        if (!on) text.setAttribute('opacity', '0.35');
      }));
      svgText(svg, W / 2, H - 10, '藍色：算一種　虛線：被規則去掉，或跟別格是同一種', 11);
      return svg;
    },
  };
  // 內文引用的幾個數字留一個查得到的出口，測試拿它對
  page.numbers = { permutations, combinations, count };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'counting', page);
})(typeof window !== 'undefined' ? window : globalThis);
