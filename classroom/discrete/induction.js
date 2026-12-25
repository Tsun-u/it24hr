// classroom/discrete/induction.js — 離散數學小教室「數學歸納法」這一頁：講義內容、一排骨牌的沙盒、骨牌的圖（寫法見 classroom-handout skill）
(function (root) {
  // 一排 8 張骨牌，第 k 張代表「n = k 的時候公式成立」。公式是 1 + 2 + … + n = n(n + 1) / 2
  const COUNT = 8, GAP_AT = 5;
  const sum = (n) => n * (n + 1) / 2;
  const terms = (n) => Array.from({ length: n }, (_, i) => i + 1).join(' + ');

  const page = {
    layout: 'math',
    definition: '數學歸納法（mathematical induction）用來證明一句話對每一個正整數 n 都成立。它只做兩件事：證明 n = 1 的時候成立，再證明「n = k 成立的話，n = k + 1 也成立」。',
    analogy: '有人告訴你，1 + 2 + 3 + … + n 可以直接用 n × (n + 1) ÷ 2 算。你拿 n = 1 到 10 驗算，都對。可是 n 有無限多個，要怎麼確定每一個都對？',
    summary: '不用一個一個驗。確定第一個是對的，再確定「前一個對，下一個就跟著對」，從 1 開始一路推下去，每一個 n 都會被推到。下次看到遞迴函式、一路傳下去的交接、會跑一億次的迴圈，你就知道該問哪兩件事：起點對不對，還有每一步會不會把「對」傳給下一步。',
    frames: ['step', 'base', 'step', 'step', 'remove', 'step', 'step'],
    uses: [
      '接力傳話：要確定最後一個人會收到消息，不用問每一個人，只要確定第一個人有說，而且每個人都會告訴下一個人。',
      { text: '遞迴函式為什麼是對的：最小的情況直接給答案（對應第一步），其他情況假設「小一號的呼叫是對的」，再說明這一層也會對（對應第二步）。', see: 'programming/recursion' },
      '迴圈跑完之後某件事一定成立：先確定進迴圈之前成立，再確定每跑一圈都會保持成立。',
      { text: '資料結構裡「n 個節點的樹剛好有 n - 1 條邊」這類結論，是對節點數做歸納證出來的。', see: 'ds/tree' },
    ],
    concept: [
      '要證的句子長這樣：對每一個正整數 n，某件事成立。把「n 的時候這件事成立」簡寫成 P(n)，要證的就是 P(1)、P(2)、P(3)…全部是真。',
      '第一步叫基底（basis step）：直接驗算 P(1) 是真。第二步叫歸納步驟（inductive step）：假設 P(k) 是真，推出 P(k + 1) 也是真。這裡的假設叫歸納假設（inductive hypothesis），k 是任何一個正整數。',
      '為什麼兩步就夠？想成一排骨牌，第 n 張代表 P(n)。基底是「第一張會倒」，歸納步驟是「任何一張倒了，都會撞倒下一張」。兩件事都確定，第一張倒、撞倒第二張、第二張撞倒第三張，隨便指哪一張，它都會倒。',
      '歸納步驟沒有假設「全部都成立」，它只證了一句「若 P(k) 則 P(k + 1)」。前面講過，證「若…則…」本來就是從假設前提開始，所以這不是拿結論來證結論。',
      '起點不一定是 1。要證「n ≥ 5 的時候 2ⁿ > n²」，基底就驗 n = 5，歸納步驟的 k 也從 5 起算。有些題目推 P(k + 1) 時要用到前面好幾項，可以把歸納假設換成「P(1) 到 P(k) 全部成立」，這叫強歸納法（strong induction）。',
    ],
    examples: [
      { title: '例題 1：證明對每一個正整數 n，1 + 2 + … + n = n(n + 1) / 2',
        steps: [
          { line: 'n = 1：左邊 = 1，右邊 = 1 × 2 / 2 = 1', why: '基底：直接代 n = 1，兩邊相等。' },
          { line: '假設 1 + 2 + … + k = k(k + 1) / 2', why: '歸納假設：假設 n = k 的時候成立。' },
          { line: ['1 + 2 + … + k + (k + 1)', '= k(k + 1) / 2 + (k + 1)'], why: '要證 n = k + 1 的情況。左邊比 n = k 的時候多加一項 (k + 1)，前面那一段用歸納假設換掉。' },
          { line: ['= (k + 1)(k / 2 + 1)', '= (k + 1)(k + 2) / 2'], why: '把 (k + 1) 提出來。得到的式子正好是把 n = k + 1 代進右邊的樣子。' },
        ],
        answer: '基底和歸納步驟都成立，所以公式對每一個正整數 n 都成立。' },
      { title: '例題 2：證明前 n 個奇數的和是 n²，也就是 1 + 3 + 5 + … + (2n - 1) = n²',
        steps: [
          { line: 'n = 1：左邊 = 1，右邊 = 1² = 1', why: '基底。' },
          { line: '假設 1 + 3 + … + (2k - 1) = k²', why: '歸納假設。' },
          { line: ['1 + 3 + … + (2k - 1) + (2k + 1)', '= k² + (2k + 1)', '= (k + 1)²'], why: '第 k + 1 個奇數是 2(k + 1) - 1 = 2k + 1。前面那一段用歸納假設換成 k²，再配成完全平方。' },
        ],
        answer: '得到的就是 n = k + 1 時的右邊，所以公式對每一個正整數 n 都成立。' },
      { title: '例題 3（反過來問）：2ⁿ > n² 從哪一個 n 開始，之後每一個正整數都成立？',
        steps: [
          { line: ['n = 1：2 > 1 成立　　n = 2：4 > 4 不成立', 'n = 3：8 > 9 不成立　n = 4：16 > 16 不成立', 'n = 5：32 > 25 成立'], why: '先一個一個代。n = 1 成立，接著卻連續三個不成立，所以起點不能選 1。從 n = 5 開始試著證。' },
          { line: '假設 2ᵏ > k²（k ≥ 5）', why: '歸納假設。基底是剛剛驗過的 n = 5。' },
          { line: '2ᵏ⁺¹ = 2 × 2ᵏ > 2k²', why: '要證 n = k + 1 的情況。左邊是 2ᵏ 的兩倍，用歸納假設換掉。' },
          { line: '2k² - (k + 1)² = k² - 2k - 1 = (k - 1)² - 2 > 0', why: '還要說明 2k² 比 (k + 1)² 大。k ≥ 5 的時候 (k - 1)² 至少是 16，減 2 還是正的。' },
        ],
        answer: '從 n = 5 開始。兩個式子接起來是 2ᵏ⁺¹ > 2k² > (k + 1)²，歸納步驟成立。前幾個成立不代表後面都成立，起點要挑對。' },
    ],
    traps: [
      { wrong: '歸納步驟一開始就假設結論成立，這是拿結論證結論', right: '假設的是「n = k 的時候成立」，要推的是「n = k + 1 的時候成立」。證出來的是一句「若 P(k) 則 P(k + 1)」，並沒有假設每一個 n 都成立。' },
      { wrong: '歸納步驟推得出來，基底就可以省略', right: '兩步都要有。「1 + 2 + … + n = n(n + 1) / 2 + 1」這個錯的公式，歸納步驟一樣推得過去，可是 n = 1 的時候左邊是 1、右邊是 2，基底不成立，整排骨牌沒有人推第一張。' },
      { wrong: '多驗算幾個 n 就可以代替歸納步驟', right: '驗算 n = 1 到 10 只是推倒前十張。沒有「每一張都會撞倒下一張」這件事，第十一張之後沒有保證。' },
      { wrong: '數學歸納法只能從 n = 1 開始', right: '起點可以是任何整數，從 0、從 5 都可以，基底驗那個起點就好。結論也只對起點之後的 n 成立。' },
      { wrong: '歸納法證明了 n 是無限大的時候也成立', right: '它證的是每一個正整數 n 都成立。每一個 n 都是有限的數，無限大不是其中之一。' },
    ],
    code: {
      c: `#include <stdbool.h>
#include <stdio.h>

int main(void) {
    bool sum_ok = true, odd_ok = true;
    long long sum = 0, odd_sum = 0;

    /* 一項一項加上去，每加一項就跟公式比一次 */
    for (long long n = 1; n <= 1000; n++) {
        sum += n;              /* 1 + 2 + ... + n */
        odd_sum += 2 * n - 1;  /* 1 + 3 + ... + (2n - 1) */
        if (sum != n * (n + 1) / 2) sum_ok = false;
        if (odd_sum != n * n) odd_ok = false;
    }
    printf("1 + 2 + ... + n = n(n + 1) / 2 for n = 1..1000: %s\\n", sum_ok ? "yes" : "no");
    printf("1 + 3 + ... + (2n - 1) = n * n for n = 1..1000: %s\\n", odd_ok ? "yes" : "no");
    return 0;
}
`,
      cpp: `#include <iostream>

int main() {
    bool sum_ok = true, odd_ok = true;
    long long sum = 0, odd_sum = 0;

    // 一項一項加上去，每加一項就跟公式比一次
    for (long long n = 1; n <= 1000; n++) {
        sum += n;              // 1 + 2 + ... + n
        odd_sum += 2 * n - 1;  // 1 + 3 + ... + (2n - 1)
        if (sum != n * (n + 1) / 2) sum_ok = false;
        if (odd_sum != n * n) odd_ok = false;
    }
    std::cout << "1 + 2 + ... + n = n(n + 1) / 2 for n = 1..1000: " << (sum_ok ? "yes" : "no") << "\\n";
    std::cout << "1 + 3 + ... + (2n - 1) = n * n for n = 1..1000: " << (odd_ok ? "yes" : "no") << "\\n";
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        boolean sumOk = true, oddOk = true;
        long sum = 0, oddSum = 0;

        // 一項一項加上去，每加一項就跟公式比一次
        for (long n = 1; n <= 1000; n++) {
            sum += n;             // 1 + 2 + ... + n
            oddSum += 2 * n - 1;  // 1 + 3 + ... + (2n - 1)
            if (sum != n * (n + 1) / 2) sumOk = false;
            if (oddSum != n * n) oddOk = false;
        }
        System.out.println("1 + 2 + ... + n = n(n + 1) / 2 for n = 1..1000: " + (sumOk ? "yes" : "no"));
        System.out.println("1 + 3 + ... + (2n - 1) = n * n for n = 1..1000: " + (oddOk ? "yes" : "no"));
    }
}
`,
      python: `sum_ok = True
odd_ok = True
total = 0
odd_total = 0

# 一項一項加上去，每加一項就跟公式比一次
for n in range(1, 1001):
    total += n              # 1 + 2 + ... + n
    odd_total += 2 * n - 1  # 1 + 3 + ... + (2n - 1)
    if total != n * (n + 1) // 2:
        sum_ok = False
    if odd_total != n * n:
        odd_ok = False

print("1 + 2 + ... + n = n(n + 1) / 2 for n = 1..1000:", "yes" if sum_ok else "no")
print("1 + 3 + ... + (2n - 1) = n * n for n = 1..1000:", "yes" if odd_ok else "no")
`,
      output: '1 + 2 + ... + n = n(n + 1) / 2 for n = 1..1000: yes\n1 + 3 + ... + (2n - 1) = n * n for n = 1..1000: yes',
    },
    tryit: [
      { prompt: '用數學歸納法證明「對每一個正整數 n，P(n) 成立」，歸納步驟要證的是哪一句？',
        options: ['P(1) 成立', '對每一個 k，P(k) 成立', '如果 P(k) 成立，那麼 P(k + 1) 成立', '如果 P(k + 1) 成立，那麼 P(k) 成立'],
        answer: 2,
        why: ['這是基底，不是歸納步驟。', '這是整個要證的結論。歸納步驟如果直接假設它，就真的是拿結論證結論了。', '歸納步驟是一句「若…則…」：假設 n = k 成立，推出 n = k + 1 成立。', '方向反了。這句話是往回傳，從第一張骨牌推不到後面去。'] },
      { prompt: '小明想證明「每一個正整數 n 都滿足 n = n + 1」。他寫：假設 k = k + 1，兩邊各加 1，得到 k + 1 = k + 2，所以 n = k + 1 的時候也成立。這個「證明」錯在哪裡？',
        options: ['歸納步驟的計算有錯', '沒有做基底，而且 n = 1 的時候 1 = 2 不成立', '歸納假設不能寫成等式', '應該用強歸納法'],
        answer: 1,
        why: ['兩邊各加 1 沒有算錯。「若 k = k + 1 則 k + 1 = k + 2」這句話本身是真的，因為前提永遠是假。', '歸納步驟過了，可是沒有人推第一張骨牌：n = 1 的時候 1 = 2 是假的，所以什麼都沒有證到。', '歸納假設就是把 n = k 代進要證的式子，寫成等式沒有問題。', '換成強歸納法一樣需要基底，問題不在這裡。'] },
      { prompt: '已經證明了兩件事：P(3) 成立；對每一個 k ≥ 3，P(k) 成立的話 P(k + 1) 也成立。可以確定下面哪一個成立？',
        options: ['P(1)', 'P(2)', 'P(100)', '以上全部'],
        answer: 2,
        why: ['起點是 3，往前的 P(1) 沒有被推到。', '同樣，P(2) 在起點之前，沒有保證。', '從 P(3) 開始一路往後推，P(4)、P(5)…一直到 P(100) 都成立。', 'P(1)、P(2) 在起點之前，這兩件事沒有說到它們。'] },
    ],
    // 沙盒：推第一張（基底）、倒下一張（歸納步驟）、抽掉或放回第 5 張（歸納步驟在那裡不成立）
    sandbox: {
      hint: '目標：讓整排骨牌都倒。只做兩件事：推第一張、讓每一張帶倒下一張。試著抽掉第 5 張，看少了哪一件事會怎樣。',
      ops: [{ op: 'base', label: '推第一張' }, { op: 'step', label: '倒下一張' }, { op: 'remove', label: `抽掉／放回第 ${GAP_AT} 張` }],
      init() { return { fallen: 0, gap: false, last: null, error: null }; },
      apply(s, op) {
        if (op === 'base') return { ...s, fallen: Math.max(s.fallen, 1), last: { op, moved: s.fallen === 0 }, error: null };
        if (op === 'remove') {
          if (s.fallen >= GAP_AT) return { ...s, last: { op, late: true }, error: null };
          return { ...s, gap: !s.gap, last: { op }, error: null };
        }
        const next = s.fallen + 1;
        const blocked = s.fallen === 0 ? 'nobase' : next > COUNT ? 'end' : s.gap && next === GAP_AT ? 'gap' : null;
        return { ...s, fallen: blocked ? s.fallen : next, last: { op, blocked }, error: null };
      },
      label(op, s) {
        const n = s.fallen;
        if (op === 'base') return s.last.moved ? `基底：第 1 張倒了。n = 1 時 1 = ${sum(1)}，公式成立` : '第一張已經倒了。';
        if (op === 'remove') {
          if (s.last.late) return `第 ${GAP_AT} 張已經倒了，抽不掉。按重來再試。`;
          return s.gap ? `抽掉第 ${GAP_AT} 張：假裝「第 ${GAP_AT - 1} 張倒了會撞倒第 ${GAP_AT} 張」這一步證不出來` : `第 ${GAP_AT} 張放回去了。`;
        }
        if (s.last.blocked === 'nobase') return '沒有人推第一張，後面每一張都站著。\n少了基底，歸納步驟再對也沒用';
        if (s.last.blocked === 'gap') return `第 ${n} 張倒了，可是撞不到第 ${n + 1} 張。\n歸納步驟只要斷在一個 k，後面全部沒有保證`;
        if (s.last.blocked === 'end') return `畫面上的 ${COUNT} 張都倒了。真正的那一排沒有盡頭，每一張都會倒。`;
        return `歸納步驟：第 ${n - 1} 張撞倒第 ${n} 張。\n${terms(n)} = ${sum(n)} = ${n} × ${n + 1} ÷ 2`;
      },
    },
    // 一排骨牌：站著的是直的白色長方形，倒了的往右斜、上淡色，剛倒的那一張上黃色；抽掉的那一張畫成虛線框
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 150, SPACING = 36, LEFT = (W - SPACING * COUNT) / 2 + 8, BASE = 104, TALL = 60, THICK = 10, LEAN = 22;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      svgText(svg, W / 2, 12, '第 n 張骨牌：n 的時候公式成立', 12);
      svg.append(rc.line(8, BASE + 1, W - 8, BASE + 1, { stroke: INK, strokeWidth: 1.4, roughness: 0.6, seed: 90 }));
      const justFell = s.last && (s.last.op === 'base' ? s.last.moved : s.last.op === 'step' && !s.last.blocked);
      for (let n = 1; n <= COUNT; n += 1) {
        const x = LEFT + (n - 1) * SPACING, style = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', seed: 90 + n };
        if (s.gap && n === GAP_AT) {
          svg.append(rc.rectangle(x, BASE - TALL, THICK, TALL, { ...style, fill: 'none', strokeLineDash: [4, 4], strokeWidth: 1 }));
        } else if (n <= s.fallen) {
          const fill = n === s.fallen && justFell ? NEW : FILL, top = BASE - TALL + 12;
          svg.append(rc.polygon([[x, BASE], [x + THICK, BASE], [x + THICK + LEAN, top], [x + LEAN, top]], { ...style, fill }));
        } else {
          svg.append(rc.rectangle(x, BASE - TALL, THICK, TALL, { ...style, fill: '#ffffff' }));
        }
        svgText(svg, x + THICK / 2, BASE + 16, String(n), 12);
      }
      svgText(svg, W / 2, H - 8, '斜的：倒了　黃色：剛倒的那一張　虛線：抽掉的', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'induction', page);
})(typeof window !== 'undefined' ? window : globalThis);
