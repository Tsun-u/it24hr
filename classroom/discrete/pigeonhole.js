// classroom/discrete/pigeonhole.js — 離散數學小教室「鴿籠原理」這一頁：講義內容、把東西放進四個格子的沙盒、格子的圖（寫法見 classroom-handout skill）
(function (root) {
  // 4 個格子，最多放 9 個東西。「盡量分開」放進最空的那一格，「疊上去」放進最滿的那一格
  const HOLES = 4, LIMIT = 9;
  const total = (holes) => holes.reduce((a, b) => a + b, 0);
  // N 個東西放進 k 格，一定有一格至少有幾個：N / k 無條件進位
  const guaranteed = (n, k) => Math.ceil(n / k);
  // 最不巧的情況下，要拿幾個才保證有某一格到 need 個：每格先放 need - 1 個，再多一個
  const worstCase = (k, need) => k * (need - 1) + 1;

  const page = {
    layout: 'math',
    definition: '鴿籠原理（pigeonhole principle）：把 n + 1 個東西放進 n 個格子，一定有一個格子裡至少有兩個。',
    analogy: '抽屜裡黑襪子和白襪子混在一起，停電了什麼都看不到。至少要摸幾隻出來，才保證裡面有一雙同色的？',
    summary: '三隻。顏色只有黑、白兩種，就算前兩隻運氣差到一黑一白，第三隻不管是哪一色，都會跟其中一隻湊成一雙。下次聽到「雜湊表一定會碰撞」「沒有壓縮軟體能把每個檔案都變小」，你就知道背後是同一件事：東西比格子多，一定有擠在一起的，而且不用知道是哪一格。',
    frames: ['spread', 'spread', 'spread', 'spread', 'spread'],
    uses: [
      '13 個人裡面一定有兩個人同一個月生日：月份只有 12 個。367 個人裡面一定有兩個人同一天生日：連 2 月 29 日算進去也只有 366 天。',
      '提款卡密碼是四位數，只有 10,000 種。一家銀行只要有 10,001 個客戶，就一定有兩個人密碼一樣。',
      { text: '雜湊表把很多種可能的資料放進固定幾個格子，資料的種類比格子多，所以不管雜湊函數設計得多好，一定存在會撞在同一格的兩筆資料。', see: 'ds/hashing' },
      '無失真壓縮不可能把每一個檔案都變小：長度 n 個位元的檔案有 2ⁿ 種，比它短的檔案全部加起來只有 2ⁿ - 1 種，一定有兩個不同的檔案被壓成同一個結果，那就還原不回來了。',
    ],
    concept: [
      '把東西想成鴿子，格子想成鴿籠。鴿子比鴿籠多一隻，每隻都要進籠子，就一定有一個籠子擠了兩隻以上。',
      '為什麼一定？用反證法想：假設每個格子最多只有一個，那 n 個格子合起來最多只有 n 個東西，可是明明有 n + 1 個，矛盾。',
      '它可以推廣：把 N 個東西放進 k 個格子，一定有一個格子至少有 N ÷ k 無條件進位那麼多個。9 個東西放進 4 個格子，9 ÷ 4 = 2.25，進位是 3，所以一定有一格至少 3 個。道理一樣：如果每格最多 2 個，4 格最多只裝得下 8 個。',
      '用的時候要講清楚三件事：誰是鴿子、誰是鴿籠、每隻鴿子怎麼決定進哪一籠。襪子題的鴿子是摸出來的襪子，鴿籠是顏色。上一頁的說法是：從鴿子到鴿籠的函數，鴿子比較多的時候不可能是一對一。',
      '鴿籠原理只保證「有」，不會告訴你是哪一格，也不會告訴你那一格到底有幾個。這種只說存在的結論，在離散數學裡很常見。',
    ],
    examples: [
      { title: '例題 1：抽屜裡有黑、白兩種顏色的襪子，至少要摸幾隻才保證有一雙同色？',
        steps: [
          { line: '鴿子：摸出來的襪子　　鴿籠：顏色（2 個）', why: '先講清楚誰是鴿子、誰是鴿籠。每隻襪子照自己的顏色進籠子。' },
          { line: '摸 2 隻：可能一黑一白', why: '兩隻襪子、兩個籠子，有可能剛好一籠一隻，所以 2 隻不保證。' },
          { line: '摸 3 隻：3 > 2', why: '襪子比顏色多一隻，一定有一個顏色至少兩隻。' },
        ],
        answer: '至少 3 隻。注意題目問的是「保證」，所以要用最不巧的情況來想。' },
      { title: '例題 2：襪子有黑、白、灰三種顏色，至少要摸幾隻才保證有 3 隻同色？',
        steps: [
          { line: '最不巧的情況：每種顏色都剛好 2 隻', why: '想讓「3 隻同色」越晚發生越好，就是每個顏色都停在差一隻的地方。' },
          { line: '這時一共有 3 × 2 = 6 隻', why: '3 種顏色，各 2 隻。6 隻還不保證。' },
          { line: '再摸 1 隻：6 + 1 = 7', why: '第 7 隻不管是什麼顏色，那個顏色都會變成 3 隻。' },
        ],
        answer: '至少 7 隻。用推廣的鴿籠原理驗算：7 ÷ 3 = 2.33…，無條件進位是 3。' },
      { title: '例題 3（反過來問）：有 10 顆球。箱子最多可以有幾個，還能保證「一定有一箱至少 4 顆」？',
        steps: [
          { line: '3 個箱子：10 ÷ 3 = 3.33…，進位是 4', why: '代推廣的鴿籠原理：一定有一箱至少 4 顆。如果每箱最多 3 顆，3 箱只裝得下 9 顆。' },
          { line: '4 個箱子：10 ÷ 4 = 2.5，進位是 3', why: '只保證有一箱至少 3 顆。實際上可以放成 3、3、2、2，沒有任何一箱到 4 顆。' },
        ],
        answer: '最多 3 個箱子。箱子越多，保證得到的數字越小。' },
    ],
    traps: [
      { wrong: '要放到 n + 1 個，才會出現兩個在同一格', right: 'n + 1 是「保證」會出現的數量。更少也可能出現：兩隻襪子就可能剛好同色，只是不保證。' },
      { wrong: '鴿籠原理會告訴你是哪一格擠了兩個', right: '它只說「一定有這樣的格子」，是哪一格、擠了幾個都不知道。' },
      { wrong: '東西比格子多的時候，每一格都至少有一個', right: '不保證。全部放進同一格也是一種放法，其他格子可以是空的。鴿籠原理說的是最滿的那一格，沒有說最空的那一格。' },
      { wrong: '23 個人就有一半的機會兩人同生日，所以 23 個人就夠了', right: '那是機率的結論（生日問題），說的是「很可能」。鴿籠原理說的是「一定」，要保證有兩人同一天生日需要 367 個人。' },
      { wrong: '9 個東西放進 4 格，一定有一格至少 9 ÷ 4 = 2 個', right: '除不盡的時候要無條件進位，不是捨去。9 ÷ 4 = 2.25，一定有一格至少 3 個；如果每格最多 2 個，最多只放得下 8 個。' },
    ],
    code: {
      c: `#include <stdio.h>

/* 最不巧的摸法：每次都摸到目前最少的那個顏色，數到有一個顏色達到 need 隻為止 */
int worst_case(int colors, int need) {
    int count[12] = {0};
    int drawn = 0;
    while (1) {
        int fewest = 0;
        for (int c = 1; c < colors; c++) {
            if (count[c] < count[fewest]) fewest = c;
        }
        count[fewest]++;
        drawn++;
        if (count[fewest] == need) return drawn;
    }
}

int main(void) {
    printf("2 colors, 2 of a kind: %d\\n", worst_case(2, 2));
    printf("3 colors, 3 of a kind: %d\\n", worst_case(3, 3));
    printf("12 months, 2 in the same month: %d\\n", worst_case(12, 2));
    return 0;
}
`,
      cpp: `#include <algorithm>
#include <iostream>
#include <vector>

// 最不巧的摸法：每次都摸到目前最少的那個顏色，數到有一個顏色達到 need 隻為止
int worst_case(int colors, int need) {
    std::vector<int> count(colors, 0);
    int drawn = 0;
    while (true) {
        auto fewest = std::min_element(count.begin(), count.end());
        (*fewest)++;
        drawn++;
        if (*fewest == need) return drawn;
    }
}

int main() {
    std::cout << "2 colors, 2 of a kind: " << worst_case(2, 2) << "\\n";
    std::cout << "3 colors, 3 of a kind: " << worst_case(3, 3) << "\\n";
    std::cout << "12 months, 2 in the same month: " << worst_case(12, 2) << "\\n";
}
`,
      java: `public class Main {
    // 最不巧的摸法：每次都摸到目前最少的那個顏色，數到有一個顏色達到 need 隻為止
    static int worstCase(int colors, int need) {
        int[] count = new int[colors];
        int drawn = 0;
        while (true) {
            int fewest = 0;
            for (int c = 1; c < colors; c++) {
                if (count[c] < count[fewest]) fewest = c;
            }
            count[fewest]++;
            drawn++;
            if (count[fewest] == need) return drawn;
        }
    }

    public static void main(String[] args) {
        System.out.println("2 colors, 2 of a kind: " + worstCase(2, 2));
        System.out.println("3 colors, 3 of a kind: " + worstCase(3, 3));
        System.out.println("12 months, 2 in the same month: " + worstCase(12, 2));
    }
}
`,
      python: `def worst_case(colors, need):
    """最不巧的摸法：每次都摸到目前最少的那個顏色，數到有一個顏色達到 need 隻為止"""
    count = [0] * colors
    drawn = 0
    while True:
        fewest = count.index(min(count))
        count[fewest] += 1
        drawn += 1
        if count[fewest] == need:
            return drawn


print("2 colors, 2 of a kind:", worst_case(2, 2))
print("3 colors, 3 of a kind:", worst_case(3, 3))
print("12 months, 2 in the same month:", worst_case(12, 2))
`,
      output: '2 colors, 2 of a kind: 3\n3 colors, 3 of a kind: 7\n12 months, 2 in the same month: 13',
    },
    tryit: [
      { prompt: '一個班有 30 個學生。下面哪一句「一定」對？',
        options: ['有兩個人同一天生日', '有三個人同一個月生日', '每個月都有人生日', '有五個人同一個月生日'],
        answer: 1,
        why: ['一年有 365 天以上，30 個人可以每個人生日都不同，不保證。', '30 個人放進 12 個月，30 ÷ 12 = 2.5，無條件進位是 3，一定有一個月至少 3 個人。', '不保證。30 個人可以全部在同一個月生日。', '如果每個月最多 4 個人，12 個月裝得下 48 個人，30 個人不保證有哪個月到 5 個。'] },
      { prompt: '撲克牌有 4 種花色。至少要抽幾張，才保證有 2 張同花色？',
        options: ['2 張', '4 張', '5 張', '14 張'],
        answer: 2,
        why: ['2 張可能是不同花色。', '4 張可能剛好四種花色各一張，還不保證。', '鴿籠是 4 種花色，抽 5 張時牌比花色多一張，一定有兩張同花色。', '14 張當然保證，但不是「至少」。題目問的是最少要幾張。'] },
      { prompt: '要用鴿籠原理說明「任意 6 個整數裡，一定有兩個除以 5 的餘數相同」，鴿子和鴿籠各是什麼？',
        options: ['鴿子是 5 種餘數，鴿籠是 6 個整數', '鴿子是 6 個整數，鴿籠是 5 種餘數', '鴿子是 6 個整數，鴿籠是所有整數', '鴿子是 5，鴿籠是 6'],
        answer: 1,
        why: ['方向反了。要被放進格子的是那 6 個整數。', '每個整數照自己的餘數進籠子。餘數只有 0 到 4 五種，6 個整數放進 5 個籠子，一定有兩個同一籠。', '整數有無限多個，拿它當鴿籠得不到「一定有兩個擠在一起」。', '鴿子和鴿籠要是具體的東西和分類，還要說清楚每隻鴿子怎麼決定進哪一籠。'] },
    ],
    // 沙盒：「盡量分開」把下一個放進最空的格子，「疊上去」放進最滿的格子；放到 9 個為止
    sandbox: {
      hint: '四個格子，東西一個一個放。目標是每一格最多放一個，看你最多撐到第幾個。',
      ops: [{ op: 'spread', label: '盡量分開放' }, { op: 'pile', label: '疊在最多的那格' }],
      errors: { full: `已經放了 ${LIMIT} 個。按重來再試。` },
      init() { return { holes: Array(HOLES).fill(0), at: null, last: null, error: null }; },
      apply(s, op) {
        if (total(s.holes) >= LIMIT) return { ...s, last: { op }, error: 'full' };
        const target = op === 'spread' ? Math.min(...s.holes) : Math.max(...s.holes);
        const at = s.holes.indexOf(target), holes = s.holes.map((n, i) => (i === at ? n + 1 : n));
        return { holes, at, last: { op }, error: null };
      },
      label(op, s) {
        const n = total(s.holes), most = Math.max(...s.holes), must = guaranteed(n, HOLES);
        const head = `第 ${n} 個放進第 ${s.at + 1} 格，最多的一格有 ${most} 個`;
        if (n <= HOLES) return most > 1 ? `${head}\n${n} 個還不保證會擠，可是這種放法已經擠了` : `${head}\n${n} 個東西、${HOLES} 個格子：還可以一格一個`;
        return `${head}\n${n} 個東西、${HOLES} 個格子：不管怎麼放，一定有一格至少 ${must} 個`;
      },
    },
    // 四個格子排一排，裡面的東西兩個一列往上疊；剛放的那一個上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 178, BOX_W = 58, BOX_H = 112, GAP = 16, LEFT = (W - HOLES * BOX_W - (HOLES - 1) * GAP) / 2, TOP = 28, R = 9;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const n = total(s.holes);
      svgText(svg, W / 2, 12, `放了 ${n} 個，${HOLES} 個格子`, 12);
      s.holes.forEach((count, i) => {
        const x = LEFT + i * (BOX_W + GAP), floor = TOP + BOX_H;
        // 格子沒有蓋子：左、下、右三邊
        svg.append(rc.linearPath([[x, TOP], [x, floor], [x + BOX_W, floor], [x + BOX_W, TOP]], { stroke: INK, strokeWidth: 1.4, roughness: 0.9, seed: 190 + i }));
        for (let k = 0; k < count; k += 1) {
          const cx = x + BOX_W / 2 + (k % 2 === 0 ? -12 : 12), cy = floor - 13 - Math.floor(k / 2) * 21;
          const fresh = i === s.at && k === count - 1;
          svg.append(rc.circle(cx, cy, R * 2, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: fresh ? NEW : FILL, fillStyle: 'solid', seed: 200 + i * 10 + k }));
        }
        svgText(svg, x + BOX_W / 2, floor + 14, `${count} 個`, 12);
      });
      svgText(svg, W / 2, H - 8, '黃色：剛放進去的那一個', 11);
      return svg;
    },
  };
  // 例題和試試看用到的數字留一個查得到的出口，測試拿它對
  page.worstCase = worstCase;
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'pigeonhole', page);
})(typeof window !== 'undefined' ? window : globalThis);
