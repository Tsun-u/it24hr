// classroom/discrete/proof.js — 離散數學小教室「證明的三種走法」這一頁：講義內容、挑一種走法一步一步展開的沙盒、證明步驟的圖（寫法見 classroom-handout skill）
(function (root) {
  // 三種走法各證一句話，每一步是圖上的一格（box）和底下的說明（note）
  const PROOFS = {
    direct: { name: '直接證明', claim: 'n 是偶數 → n 的平方是偶數', steps: [
      { box: '假設前提成立', note: '假設 n 是偶數。' },
      { box: '把前提寫成式子', note: '偶數就是 2 的倍數：n = 2k，k 是整數。' },
      { box: '往結論的方向算', note: 'n² = (2k)² = 4k² = 2(2k²)。' },
      { box: '到達結論', note: '2k² 是整數，所以 n² 是 2 的倍數，是偶數。證完。' },
    ] },
    contrapositive: { name: '證逆反命題', claim: 'n 的平方是偶數 → n 是偶數', steps: [
      { box: '改證逆反命題', note: '逆反命題是「n 是奇數 → n² 是奇數」，它跟原命題等價。' },
      { box: '把新的前提寫成式子', note: '奇數是 2 的倍數再多 1：n = 2k + 1。' },
      { box: '往新的結論算', note: 'n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1。' },
      { box: '逆反成立，原命題也成立', note: 'n² 是 2 的倍數多 1，是奇數。逆反命題成立，所以原命題成立。' },
    ] },
    contradiction: { name: '反證法', claim: '√2 不是分數', steps: [
      { box: '假設要證的事不成立', note: '假設 √2 是分數：√2 = a / b，而且已經約到最簡。' },
      { box: '照著假設往下推', note: '兩邊平方：a² = 2b²，a² 是偶數，所以 a 是偶數（剛剛證過）。' },
      { box: '繼續推', note: '設 a = 2c，代回去得 b² = 2c²，所以 b 也是偶數。' },
      { box: '撞到矛盾', note: 'a、b 都是偶數，還可以約分，跟「已經約到最簡」矛盾。所以假設是錯的，√2 不是分數。' },
    ] },
  };
  const METHODS = Object.keys(PROOFS);

  const page = {
    layout: 'math',
    definition: '證明（proof）是從已經知道是對的事出發，一步一步推到你想說服別人的那句話，每一步都說得出理由。',
    analogy: '你寫了一個函式，丟了一百組測試資料，全部都過。主管問：你能保證第一百零一組也會過嗎？',
    summary: '光靠那一百組測試，保證不了。測試說的是「這一百組沒錯」，證明說的是「不管哪一組都不會錯」。下次有人說「我試過很多次都沒問題」，你就知道那還不是「一定沒問題」：要嘛一步一步講出為什麼每一次都會對，要嘛找一個反例把它推翻。',
    frames: ['contrapositive', 'next', 'next', 'next'],
    uses: [
      '日常的「一定」和「通常」：「這條路我走了十年沒塞過車」是經驗，不是保證。證明處理的是「一定」。',
      '寫程式時說一段程式是對的，意思是所有合法的輸入都會得到對的結果。測試只能檢查有限組，剩下的要靠推理。',
      { text: '演算法課說「貪婪法在這題是對的」，背後都有一個證明，常見的做法就是反證法：假設有更好的答案，推出矛盾。', see: 'algorithms/greedy' },
      '有些事是證明「做不到」：不存在一支程式能判斷任意程式會不會停下來（停機問題）。這種結論只能用反證法得到，試再多次也試不出來。',
    ],
    concept: [
      '要證的句子多半是「若 P 則 Q」。上一頁看過，這句話只有在 P 真、Q 假的時候是假。所以證明要做的事是：說明 P 成立的時候，Q 不可能不成立。',
      '直接證明（direct proof）：假設 P 成立，把它寫成式子，一路算到 Q。例如要證「n 是偶數，n² 就是偶數」，從 n = 2k 出發，算出 n² = 2(2k²)。',
      '證逆反命題（proof by contraposition）：P → Q 和 ¬Q → ¬P 等價，哪一邊好下手就證哪一邊。要證「n² 是偶數，n 就是偶數」，從 n² 出發要開根號，不好算；改證「n 是奇數，n² 就是奇數」，從 n = 2k + 1 出發就順了。',
      '反證法（proof by contradiction）：先假設要證的那句話是錯的，照著推下去，推到一件不可能的事（矛盾）。既然每一步推理都沒問題，錯的只能是一開始的假設，所以原本那句話是對的。「√2 不是分數」（數學上的說法是：√2 不是有理數）就是這樣證的。',
      '反過來，要說一句「所有的…都…」是錯的，不用證明，找一個反例（counterexample）就夠。「所有質數都是奇數」是錯的，因為 2 是質數。',
    ],
    examples: [
      { title: '例題 1（直接證明）：兩個奇數相加是偶數',
        steps: [
          { line: 'a = 2m + 1，b = 2n + 1（m、n 是整數）', why: '假設前提成立，把「a、b 是奇數」寫成式子。兩個數不一定一樣，所以用不同的字母。' },
          { line: 'a + b = 2m + 2n + 2 = 2(m + n + 1)', why: '往結論的方向算：想辦法把 2 提出來。' },
        ],
        answer: 'm + n + 1 是整數，所以 a + b 是 2 的倍數，是偶數。' },
      { title: '例題 2（證逆反命題）：如果 3n + 2 是奇數，n 就是奇數',
        steps: [
          { line: '改證：如果 n 是偶數，3n + 2 就是偶數', why: '從「3n + 2 是奇數」出發不好算出 n。逆反命題從 n 出發，比較順。' },
          { line: 'n = 2k', why: '把新的前提「n 是偶數」寫成式子。' },
          { line: '3n + 2 = 6k + 2 = 2(3k + 1)', why: '代進去，把 2 提出來。' },
        ],
        answer: '3n + 2 是 2 的倍數，是偶數。逆反命題成立，所以原命題成立。' },
      { title: '例題 3（反過來問）：「所有的奇數都是質數」對嗎？',
        steps: [
          { line: '3、5、7 都是質數', why: '先試幾個。前三個都符合，看起來像是對的，可是例子不是證明。' },
          { line: '9 = 3 × 3', why: '再往下試一個：9 是奇數，但它可以拆成 3 × 3，不是質數。' },
          { line: '9 是奇數，而且不是質數', why: '這句話說的是「所有」，找到一個前提成立、結論不成立的例子，就推翻了。' },
        ],
        answer: '不對，9 是反例。要證明一句「所有…都…」得涵蓋每一個；要推翻它，一個反例就夠。' },
    ],
    traps: [
      { wrong: '舉了很多例子都對，就算證明了', right: '例子再多也只是那幾個對。n² + n + 41 在 n 從 0 到 39 的時候全部是質數，到 n = 40 就不是了（等於 41 × 41）。' },
      { wrong: '反證法就是證逆反命題', right: '兩種不一樣。證逆反命題是從 ¬Q 推到 ¬P，終點是確定的。反證法是假設「P 成立而且 Q 不成立」，往下推到任何一個矛盾都可以。' },
      { wrong: '要證 P → Q，可以從 Q 出發推到 P', right: '那樣證到的是逆命題 Q → P，跟原命題不等價。直接證明要從 P 出發；想從另一頭下手，要從 ¬Q 出發推到 ¬P。' },
      { wrong: '反證法一開始要假設要證的那句話成立', right: '要假設的是它不成立。先假設它成立再推出它成立，等於什麼都沒證，這叫循環論證。' },
      { wrong: '要推翻一句「所有的…都…」，也得寫一長串證明', right: '找到一個反例就夠了。反過來，要證明它是對的，一個例子、一百個例子都不夠。' },
    ],
    code: {
      c: `#include <stdbool.h>
#include <stdio.h>

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main(void) {
    /* 「n*n 是偶數，n 就是偶數」：找前提成立、結論不成立的 n */
    int counterexamples = 0;
    for (int n = 1; n <= 1000; n++) {
        if (n * n % 2 == 0 && n % 2 != 0) counterexamples++;
    }
    printf("n*n even -> n even: %d counterexamples in 1..1000\\n", counterexamples);

    /* 「n*n + n + 41 都是質數」：找第一個不是質數的 n */
    int n = 0;
    while (is_prime(n * n + n + 41)) n++;
    printf("n*n + n + 41 is prime: fails at n = %d\\n", n);
    return 0;
}
`,
      cpp: `#include <iostream>

bool is_prime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++) {
        if (n % d == 0) return false;
    }
    return true;
}

int main() {
    // 「n*n 是偶數，n 就是偶數」：找前提成立、結論不成立的 n
    int counterexamples = 0;
    for (int n = 1; n <= 1000; n++) {
        if (n * n % 2 == 0 && n % 2 != 0) counterexamples++;
    }
    std::cout << "n*n even -> n even: " << counterexamples << " counterexamples in 1..1000\\n";

    // 「n*n + n + 41 都是質數」：找第一個不是質數的 n
    int n = 0;
    while (is_prime(n * n + n + 41)) n++;
    std::cout << "n*n + n + 41 is prime: fails at n = " << n << "\\n";
}
`,
      java: `public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int d = 2; d * d <= n; d++) {
            if (n % d == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        // 「n*n 是偶數，n 就是偶數」：找前提成立、結論不成立的 n
        int counterexamples = 0;
        for (int n = 1; n <= 1000; n++) {
            if (n * n % 2 == 0 && n % 2 != 0) counterexamples++;
        }
        System.out.println("n*n even -> n even: " + counterexamples + " counterexamples in 1..1000");

        // 「n*n + n + 41 都是質數」：找第一個不是質數的 n
        int n = 0;
        while (isPrime(n * n + n + 41)) n++;
        System.out.println("n*n + n + 41 is prime: fails at n = " + n);
    }
}
`,
      python: `def is_prime(n):
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True


# 「n*n 是偶數，n 就是偶數」：找前提成立、結論不成立的 n
counterexamples = 0
for n in range(1, 1001):
    if n * n % 2 == 0 and n % 2 != 0:
        counterexamples += 1
print(f"n*n even -> n even: {counterexamples} counterexamples in 1..1000")

# 「n*n + n + 41 都是質數」：找第一個不是質數的 n
n = 0
while is_prime(n * n + n + 41):
    n += 1
print(f"n*n + n + 41 is prime: fails at n = {n}")
`,
      output: 'n*n even -> n even: 0 counterexamples in 1..1000\nn*n + n + 41 is prime: fails at n = 40',
    },
    tryit: [
      { prompt: '有人說「所有的鳥都會飛」。要說這句話是錯的，最省事的做法是？',
        options: ['列出一百種會飛的鳥', '舉出企鵝', '證明「不會飛的都不是鳥」', '假設所有的鳥都會飛，推出矛盾'],
        answer: 1,
        why: ['會飛的鳥再多，也只是在支持這句話，推翻不了它。', '一句「所有的…都…」只要一個反例就倒了。企鵝是鳥，不會飛。', '這是原句的逆反命題，跟原句同真假，證它等於在幫原句說話。', '反證法是用來證明一句話是對的。這句話本身就是錯的，直接給反例最省事。'] },
      { prompt: '要用「證逆反命題」的方式證明「如果 n² 是奇數，n 就是奇數」，第一步該假設什麼？',
        options: ['n² 是奇數', 'n 是奇數', 'n 是偶數', 'n² 是偶數'],
        answer: 2,
        why: ['這是原命題的前提，直接證明才從這裡出發。', '這是原命題的結論。從結論出發推回前提，證到的是逆命題。', '逆反命題是「n 不是奇數 → n² 不是奇數」，也就是從「n 是偶數」出發，推到「n² 是偶數」。', '這是逆反命題的結論，是要推到的終點，不是起點。'] },
      { prompt: '下面這段「證明」想說明「n 是偶數，n² 就是偶數」。問題出在哪裡？',
        lines: ['n = 2 時，n² = 4，是偶數。', 'n = 4 時，n² = 16，是偶數。', 'n = 6 時，n² = 36，是偶數。', '所以 n 是偶數的時候，n² 一定是偶數。'],
        options: ['計算有錯', '只檢查了三個數，沒有涵蓋所有的偶數', '應該改用反證法才對', '結論本身是錯的'],
        answer: 1,
        why: ['4、16、36 都算對了。', '三個例子只說明這三個數成立。要涵蓋所有偶數，得用 n = 2k 這種寫法，一次代表全部。', '這題用直接證明就可以，用哪一種走法沒有規定。問題在沒有涵蓋全部。', '結論是對的，只是這段文字沒有把它證出來。'] },
    ],
    // 沙盒：三顆鈕各挑一種走法（回到第一步），「下一步」往下展開；走完了再按不會動
    sandbox: {
      hint: '要證明的是同一句話。先挑一種證法，再一步一步看它從哪裡出發、每一步用了什麼理由，比較三種證法的起點有什麼不一樣。',
      ops: [...METHODS.map(m => ({ op: m, label: PROOFS[m].name })), { op: 'next', label: '下一步' }],
      init() { return { method: 'direct', step: 0, last: null, error: null }; },
      apply(s, op) {
        if (op !== 'next') return { method: op, step: 0, last: { op }, error: null };
        const end = PROOFS[s.method].steps.length - 1;
        return { method: s.method, step: Math.min(s.step + 1, end), last: { op, stuck: s.step === end }, error: null };
      },
      label(op, s) {
        const proof = PROOFS[s.method];
        if (op === 'next' && s.last.stuck) return `${proof.name}走完了。換一種走法看看。`;
        return `${proof.name}，第 ${s.step + 1} 步：${proof.steps[s.step].note}`;
      },
    },
    // 上面是要證的那句話，下面四格是證明的四步：走過的上淡色、現在這一步上黃色、還沒走到的留白
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const proof = PROOFS[s.method];
      const W = 320, BOX_W = 280, BOX_H = 30, GAP = 10, LEFT = (W - BOX_W) / 2, TOP = 52;
      const H = TOP + proof.steps.length * (BOX_H + GAP) + 16; const svg = svgEl(W, H); const rc = rough.svg(svg);
      svgText(svg, W / 2, 14, `${proof.name}：要證的是`, 12);
      svgText(svg, W / 2, 34, proof.claim, 14);
      proof.steps.forEach((step, i) => {
        const y = TOP + i * (BOX_H + GAP);
        const fill = i === s.step ? NEW : i < s.step ? FILL : '#ffffff';
        svg.append(rc.rectangle(LEFT, y, BOX_W, BOX_H, { stroke: INK, strokeWidth: 1.4, fill, fillStyle: 'solid', roughness: 0.9, seed: 51 + i }));
        svgText(svg, W / 2, y + BOX_H / 2 + 1, i <= s.step ? `${i + 1}. ${step.box}` : `${i + 1}.`, 13);
        if (i < proof.steps.length - 1) svg.append(rc.line(W / 2, y + BOX_H, W / 2, y + BOX_H + GAP, { stroke: INK, strokeWidth: 1.4, roughness: 0.6, seed: 71 + i }));
      });
      svgText(svg, W / 2, H - 8, '黃色：現在這一步', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'proof', page);
})(typeof window !== 'undefined' ? window : globalThis);
