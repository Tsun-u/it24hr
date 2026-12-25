// classroom/discrete/recurrence.js — 離散數學小教室「遞迴關係」這一頁：講義內容、一項一項展開河內塔步數的沙盒、遞迴式和公式兩列對照的圖（寫法見 classroom-handout skill）
(function (root) {
  // 河內塔搬 n 片最少要幾步：T(1) = 1，T(n) = 2 × T(n - 1) + 1。圖上最多展開到第 7 項
  const LAST = 7;
  const byRecurrence = (n) => (n === 1 ? 1 : 2 * byRecurrence(n - 1) + 1);
  const byFormula = (n) => 2 ** n - 1;
  // 複利：本金每年乘上 (1 + 利率)
  const compound = (principal, rate, years) => principal * (1 + rate) ** years;

  const page = {
    layout: 'math',
    definition: '遞迴關係（recurrence relation）是一條「用前面幾項算出下一項」的規則，再加上最開頭那幾項的值。',
    analogy: '存 10 萬元定存，年利率 2%，每年的利息都滾進本金繼續生利息。想知道 30 年後有多少錢，要在計算機上按 30 次「乘以 1.02」嗎？',
    summary: '不用按 30 次。每年都是前一年乘以 1.02，連續乘 30 次，一條式子就寫完了：10 萬 × 1.02³⁰，大約 18 萬 1 千元。下次看到貸款試算、一傳十十傳百、遞迴函式要跑多久，你就知道可以這樣做：先寫出「下一項怎麼從前一項來」，再把它展開，找出直接用 n 算的式子。',
    frames: ['next', 'next', 'next', 'formula', 'next'],
    uses: [
      '複利和貸款：每一期的金額是上一期乘上一個固定的比例，再加上或扣掉一筆固定的錢。',
      { text: '河內塔搬 n 片最少要幾步，就是這一頁沙盒裡的數列。要搬 n 片，得先把上面 n - 1 片搬開、搬最大那一片、再把 n - 1 片搬回來。', see: 'ds/stack' },
      { text: '遞迴函式要跑幾步，本身就是一個遞迴關係。合併排序把問題切兩半再合起來，步數是 T(n) = 2T(n / 2) + n。', see: 'algorithms/master_theorem' },
      { text: '動態規劃的「這一格的答案怎麼從前面幾格來」也是遞迴關係，那邊叫轉移式。', see: 'algorithms/dp' },
    ],
    concept: [
      '一個數列的第 n 項寫成 a(n)。遞迴關係告訴你怎麼從前面的項算出 a(n)，例如 a(n) = a(n - 1) + 3。光有這條式子還不夠，要知道從哪裡開始，例如 a(1) = 2，這叫初始條件（initial condition）。兩個都有，整個數列才確定：2、5、8、11…',
      '照遞迴關係算第 100 項，要先算出前 99 項。如果能找到一條直接把 n 代進去就得到 a(n) 的式子，就省事多了，這種式子叫封閉形式（closed form），也有人說是「解」這個遞迴關係。',
      '最基本的解法是展開：把 a(n - 1) 再用遞迴關係換掉，換幾次之後看出規律。每次加固定的數 d（等差）：a(n) = a(1) + (n - 1) × d。每次乘固定的數 r（等比）：a(n) = a(1) × rⁿ⁻¹。開頭的定存是等比，r = 1.02。',
      '有些遞迴關係一次要用到前面兩項。費氏數列（Fibonacci sequence，名字來自十三世紀的義大利數學家費波那契，他在書裡用兔子繁殖的問題帶出這個數列）是 F(n) = F(n - 1) + F(n - 2)，F(1) = F(2) = 1，得到 1、1、2、3、5、8、13…用到前面幾項，就需要幾個初始條件。',
      { text: '展開看出來的規律只是猜測，要確定它對每一個 n 都成立，用數學歸納法證明：初始條件是基底，遞迴關係剛好用來做歸納步驟。', see: 'induction' },
    ],
    examples: [
      { title: '例題 1：10 萬元，年利率 2%，利息每年滾進本金。30 年後有多少？',
        steps: [
          { line: 'a(0) = 100000，a(n) = a(n - 1) × 1.02', why: '把「第 n 年底的錢」叫做 a(n)。每年的錢是前一年的 1.02 倍，一開始是 10 萬。' },
          { line: ['a(n) = a(n - 1) × 1.02', '     = a(n - 2) × 1.02 × 1.02', '     = a(n - 3) × 1.02 × 1.02 × 1.02'], mono: true, why: '展開：把前一項再用同一條規則換掉。每往前換一年，就多乘一個 1.02。' },
          { line: 'a(n) = a(0) × 1.02ⁿ', why: '一路換到 a(0)，一共乘了 n 個 1.02。' },
          { line: 'a(30) = 100000 × 1.02³⁰ ≈ 100000 × 1.8114 = 181140', why: '把 n = 30 代進去。1.02³⁰ 大約是 1.8114。' },
        ],
        answer: '大約 18 萬 1 千元（用更多位小數算是 181,136 元）。' },
      { title: '例題 2：河內塔搬 n 片最少要 T(n) 步，T(1) = 1，T(n) = 2T(n - 1) + 1。求 T(n) 的公式',
        steps: [
          { line: ['T(n) = 2T(n - 1) + 1', '     = 2(2T(n - 2) + 1) + 1', '     = 4T(n - 2) + 2 + 1', '     = 4(2T(n - 3) + 1) + 2 + 1', '     = 8T(n - 3) + 4 + 2 + 1'], mono: true, why: '把 T(n - 1) 用同一條規則換掉、乘開，再換一次。前面的係數每次乘 2，後面多出來的數是 1、2、4…' },
          { line: 'T(n) = 2ⁿ⁻¹ × T(1) + (2ⁿ⁻² + … + 4 + 2 + 1)', why: '一路換到 T(1)，要換 n - 1 次，所以係數是 2ⁿ⁻¹。' },
          { line: 'T(n) = 2ⁿ⁻¹ + (2ⁿ⁻¹ - 1) = 2ⁿ - 1', why: '代入 T(1) = 1。括號裡 1 + 2 + 4 + … + 2ⁿ⁻² 的總和是 2ⁿ⁻¹ - 1。' },
        ],
        answer: 'T(n) = 2ⁿ - 1。驗算：T(3) = 2 × 3 + 1 = 7，公式給 2³ - 1 = 7。' },
      { title: '例題 3（反過來問）：數列的前幾項是 2、5、11、23、47。找出它的遞迴關係和公式',
        steps: [
          { line: '相鄰兩項的差：3、6、12、24', why: '先看每一項比前一項多多少。差每次都翻倍，表示規則裡有「乘以 2」。' },
          { line: '2 × 2 + 1 = 5，2 × 5 + 1 = 11，2 × 11 + 1 = 23，2 × 23 + 1 = 47', why: '試試「前一項的兩倍再加 1」，每一項都符合。' },
          { line: 'a(1) = 2，a(n) = 2a(n - 1) + 1', why: '寫成遞迴關係，別忘了初始條件。' },
          { line: 'a(n) + 1 = 2(a(n - 1) + 1) → a(n) + 1 = 3 × 2ⁿ⁻¹', why: '兩邊各加 1，會發現「每一項加 1」是等比數列：3、6、12、24、48，第一項是 3，每次乘 2。' },
        ],
        answer: 'a(n) = 3 × 2ⁿ⁻¹ - 1。驗算：a(5) = 3 × 16 - 1 = 47。' },
    ],
    traps: [
      { wrong: '有遞迴關係就能確定整個數列', right: '還要有初始條件。a(n) = a(n - 1) + 3 從 2 開始是 2、5、8…，從 10 開始是 10、13、16…，是不同的數列。' },
      { wrong: 'T(n) = 2T(n - 1) + 1 每次只多一點，所以 T(n) 大概是 2n + 1', right: '每一項是前一項的兩倍再加 1，是一直翻倍，T(n) = 2ⁿ - 1。n = 20 的時候已經超過一百萬。' },
      { wrong: '展開幾項、看出規律，就算解出來了', right: '看出來的是猜測。前幾項符合不代表每一項都符合，要用數學歸納法證明猜到的公式對每一個 n 都成立。' },
      { wrong: '遞迴關係就是遞迴函式', right: '遞迴關係是數學上的規則，遞迴函式是程式的寫法。照著遞迴關係直接寫成遞迴函式不一定好：費氏數列那樣寫，同樣的項會被重複算非常多次。' },
      { wrong: '每一個遞迴關係都找得到簡單的公式', right: '等差、等比這類有固定的解法，很多遞迴關係沒有簡單的封閉形式。那時候就照規則一項一項算，或者只估它長得多快。' },
    ],
    code: {
      c: `#include <stdbool.h>
#include <stdio.h>

int main(void) {
    /* 河內塔：照遞迴關係一項一項算，每一項都跟公式 2^n - 1 比 */
    long long steps = 1, tenth = 0;  /* T(1) = 1 */
    bool match = true;
    for (int n = 1; n <= 20; n++) {
        if (n > 1) steps = 2 * steps + 1;       /* T(n) = 2T(n - 1) + 1 */
        if (steps != (1LL << n) - 1) match = false;
        if (n == 10) tenth = steps;
    }
    printf("T(10) = %lld, T(n) = 2^n - 1 for n = 1..20: %s\\n", tenth, match ? "yes" : "no");

    /* 定存：每年乘 1.02，乘 30 次 */
    double money = 100000;
    for (int year = 1; year <= 30; year++) money *= 1.02;
    printf("after 30 years: %lld\\n", (long long)(money + 0.5));
    return 0;
}
`,
      cpp: `#include <iostream>

int main() {
    // 河內塔：照遞迴關係一項一項算，每一項都跟公式 2^n - 1 比
    long long steps = 1, tenth = 0;  // T(1) = 1
    bool match = true;
    for (int n = 1; n <= 20; n++) {
        if (n > 1) steps = 2 * steps + 1;       // T(n) = 2T(n - 1) + 1
        if (steps != (1LL << n) - 1) match = false;
        if (n == 10) tenth = steps;
    }
    std::cout << "T(10) = " << tenth << ", T(n) = 2^n - 1 for n = 1..20: " << (match ? "yes" : "no") << "\\n";

    // 定存：每年乘 1.02，乘 30 次
    double money = 100000;
    for (int year = 1; year <= 30; year++) money *= 1.02;
    std::cout << "after 30 years: " << static_cast<long long>(money + 0.5) << "\\n";
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        // 河內塔：照遞迴關係一項一項算，每一項都跟公式 2^n - 1 比
        long steps = 1, tenth = 0;  // T(1) = 1
        boolean match = true;
        for (int n = 1; n <= 20; n++) {
            if (n > 1) steps = 2 * steps + 1;       // T(n) = 2T(n - 1) + 1
            if (steps != (1L << n) - 1) match = false;
            if (n == 10) tenth = steps;
        }
        System.out.println("T(10) = " + tenth + ", T(n) = 2^n - 1 for n = 1..20: " + (match ? "yes" : "no"));

        // 定存：每年乘 1.02，乘 30 次
        double money = 100000;
        for (int year = 1; year <= 30; year++) money *= 1.02;
        System.out.println("after 30 years: " + Math.round(money));
    }
}
`,
      python: `# 河內塔：照遞迴關係一項一項算，每一項都跟公式 2**n - 1 比
steps = 1  # T(1) = 1
tenth = 0
match = True
for n in range(1, 21):
    if n > 1:
        steps = 2 * steps + 1  # T(n) = 2T(n - 1) + 1
    if steps != 2 ** n - 1:
        match = False
    if n == 10:
        tenth = steps
print(f"T(10) = {tenth}, T(n) = 2^n - 1 for n = 1..20: {'yes' if match else 'no'}")

# 定存：每年乘 1.02，乘 30 次
money = 100000.0
for year in range(30):
    money *= 1.02
print("after 30 years:", round(money))
`,
      output: 'T(10) = 1023, T(n) = 2^n - 1 for n = 1..20: yes\nafter 30 years: 181136',
    },
    tryit: [
      { prompt: '數列的規則是 a(1) = 3，a(n) = a(n - 1) + 4。a(5) 是多少？',
        options: ['15', '19', '20', '23'],
        answer: 1,
        why: ['15 是 a(4)。從 a(1) 到 a(5) 要加 4 次。', '一項一項算：3、7、11、15、19。用公式是 a(1) + (5 - 1) × 4 = 3 + 16 = 19。', '20 是 5 × 4，沒有從 a(1) = 3 開始算。', '23 是 a(6)，多加了一次。'] },
      { prompt: '一則訊息，第 1 輪有 1 個人知道，之後每一輪知道的人數都是上一輪的 3 倍。第 n 輪知道的人數 a(n) 的公式是？',
        options: ['a(n) = 3n', 'a(n) = 3ⁿ', 'a(n) = 3ⁿ⁻¹', 'a(n) = n³'],
        answer: 2,
        why: ['3n 是每一輪多 3 個人的算法。題目是每一輪變成 3 倍。', '代 n = 1 得到 3，但第 1 輪只有 1 個人知道。', '從 a(1) = 1 開始，每往後一輪乘一次 3，到第 n 輪乘了 n - 1 次：a(n) = 1 × 3ⁿ⁻¹。驗算：a(1) = 1，a(2) = 3，a(3) = 9。', 'n³ 在 n = 2 的時候是 8，可是第 2 輪應該是 3 個人。'] },
      { prompt: '費氏數列 F(n) = F(n - 1) + F(n - 2) 需要兩個初始條件，原因是？',
        options: ['數列有兩個方向', '遞迴關係用到前面兩項，只給一項算不出下一項', '這樣算起來比較快', '因為 F(1) 和 F(2) 剛好都是 1'],
        answer: 1,
        why: ['數列只有往後一個方向。', '要算 F(3) 得同時知道 F(2) 和 F(1)。只知道 F(1) 的話，F(2) 沒有前面兩項可以用。', '初始條件是讓數列確定下來，跟算得快不快沒有關係。', '兩個初始條件的值是多少不是重點。換成 F(1) = 2、F(2) = 1 也是一個確定的數列，一樣需要兩個。'] },
    ],
    // 沙盒：「下一項」照遞迴關係多算一項，「切換公式那一列」把 2 的 n 次方減 1 那一列打開或收起來
    sandbox: {
      hint: '只知道第一項和「下一項怎麼從前一項算」。一項一項算下去，再打開公式那一列，看它是不是每一項都對得上。',
      ops: [{ op: 'next', label: '下一項' }, { op: 'formula', label: '切換公式那一列' }],
      errors: { end: `圖上只畫到第 ${LAST} 項。按重來再試。` },
      init() { return { n: 1, formula: false, last: null, error: null }; },
      apply(s, op) {
        if (op === 'formula') return { ...s, formula: !s.formula, last: { op }, error: null };
        if (s.n >= LAST) return { ...s, last: { op }, error: 'end' };
        return { ...s, n: s.n + 1, last: { op }, error: null };
      },
      label(op, s) {
        if (op === 'formula') return s.formula ? `公式那一列打開了：2 的 n 次方減 1\n到第 ${s.n} 項為止，兩列每一格都一樣` : '公式那一列收起來了。';
        const prev = byRecurrence(s.n - 1), now = byRecurrence(s.n);
        return `T(${s.n}) = 2 × T(${s.n - 1}) + 1 = 2 × ${prev} + 1 = ${now}${s.formula ? `\n公式：2 的 ${s.n} 次方減 1 = ${2 ** s.n} - 1 = ${byFormula(s.n)}` : ''}`;
      },
    },
    // 上面一列是照遞迴關係一項一項算出來的 T(n)，下面一列（打開時）是公式算的；剛算出來的那一項上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, CELL = 38, LEFT = 44, TOP = 40, ROW = 46, H = TOP + (s.formula ? ROW * 2 : ROW) + 22;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      svgText(svg, W / 2, 12, '河內塔搬 n 片最少要幾步', 12);
      svgText(svg, 22, 28, 'n', 12); svgText(svg, 22, TOP + 17, 'T(n)', 11);
      if (s.formula) svgText(svg, 22, TOP + ROW + 17, '公式', 11);
      for (let n = 1; n <= LAST; n += 1) {
        const x = LEFT + (n - 1) * CELL, known = n <= s.n, fresh = n === s.n && s.last && s.last.op === 'next' && !s.error;
        svgText(svg, x + CELL / 2, 28, String(n), 12);
        const style = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', seed: 270 + n };
        svg.append(rc.rectangle(x + 2, TOP, CELL - 4, 34, { ...style, fill: fresh ? NEW : known ? FILL : '#ffffff' }));
        if (known) svgText(svg, x + CELL / 2, TOP + 18, String(byRecurrence(n)), 13);
        if (s.formula) {
          svg.append(rc.rectangle(x + 2, TOP + ROW, CELL - 4, 34, { ...style, seed: 290 + n, fill: known ? FILL : '#ffffff' }));
          if (known) svgText(svg, x + CELL / 2, TOP + ROW + 18, String(byFormula(n)), 13);
        }
      }
      svgText(svg, W / 2, H - 8, '每一項是前一項的 2 倍再加 1　黃色：剛算出來的', 11);
      return svg;
    },
  };
  // 內文引用的數字留一個查得到的出口，測試拿它對
  page.numbers = { byRecurrence, byFormula, compound };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'recurrence', page);
})(typeof window !== 'undefined' ? window : globalThis);
