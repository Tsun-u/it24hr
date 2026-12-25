// classroom/discrete/inclusion_exclusion.js — 離散數學小教室「排容原理」這一頁：講義內容、一步一步加和扣的沙盒、標出每一塊被算了幾次的文氏圖（寫法見 classroom-handout skill）
(function (root) {
  // 聚餐問卷：A 火鍋、B 燒肉、C 甜點。sizes 的鍵是哪幾群的交集，值是人數
  const NAMES = { A: '火鍋', B: '燒肉', C: '甜點' };
  const SIZES = { A: 18, B: 15, C: 12, AB: 8, AC: 6, BC: 5, ABC: 3 };
  const size = (keys) => keys.reduce((n, k) => n + SIZES[k], 0);
  // 每一種情境的步驟：sign 是加還是扣，keys 是這一步用到哪幾個數，what 是這一步在處理哪些人（讀者要決定加還是扣）
  const SCENES = {
    two: { sets: ['A', 'B'], steps: [
      { sign: 1, keys: ['A'], what: '勾火鍋的 18 人', says: '加上勾火鍋的 18 人' },
      { sign: 1, keys: ['B'], what: '勾燒肉的 15 人', says: '加上勾燒肉的 15 人' },
      { sign: -1, keys: ['AB'], what: '兩個都勾的 8 人', says: '扣掉兩個都勾的 8 人' },
    ] },
    three: { sets: ['A', 'B', 'C'], steps: [
      { sign: 1, keys: ['A', 'B', 'C'], what: '三群各自的人數 18、15、12', says: '三群各自加起來：18 + 15 + 12' },
      { sign: -1, keys: ['AB', 'AC', 'BC'], what: '兩兩重疊的 8、6、5 人', says: '扣掉兩兩重疊的：8 + 6 + 5' },
      { sign: 1, keys: ['ABC'], what: '三個都勾的 3 人', says: '加回三個都勾的 3 人' },
    ] },
  };
  // 文氏圖的每一塊（region 是這一塊同時在哪幾群裡）到目前被算了幾次：每一步用到的集合如果包住這一塊，就加一次或扣一次
  const timesCounted = (scene, step, region) => SCENES[scene].steps.slice(0, step)
    .reduce((n, st) => n + st.sign * st.keys.filter(k => [...k].every(set => region.includes(set))).length, 0);
  const runningTotal = (scene, step) => SCENES[scene].steps.slice(0, step).reduce((n, st) => n + st.sign * size(st.keys), 0);
  const regionsOf = (scene) => (scene === 'two' ? ['A', 'B', 'AB'] : ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC']);

  const page = {
    layout: 'math',
    definition: '排容原理（inclusion–exclusion principle）是數「好幾群合起來一共有多少」的方法，群和群之間有重疊的時候用。',
    analogy: '聚餐問卷可以複選：18 個人勾了火鍋，15 個人勾了燒肉。可是填問卷的只有 25 個人，而且每個人至少勾了一個。18 + 15 = 33，多出來的 8 是哪來的？',
    summary: '多出來的 8，是兩個都勾的那 8 個人，他們在火鍋那邊算了一次，在燒肉那邊又算了一次。下次要把兩份名單合起來算人數、統計複選題、算「是 2 的倍數或 3 的倍數」有幾個，你就知道：全部加起來之後，重疊的部分要扣回去；扣過頭的，再加回來。',
    frames: ['add', 'add', 'sub', 'three', 'add', 'sub', 'add'],
    uses: [
      '複選題的統計：每個選項的人數加起來常常超過填答人數，因為勾了兩個選項的人被算了兩次。',
      '把兩份會員名單合併，合併後的人數是兩份的人數相加，再扣掉同時在兩份名單上的人。',
      '資料庫的 UNION 會去掉重複的列，UNION ALL 不會。兩個結果的筆數差多少，就是重疊的部分有多少。',
      '算機率的時候，「A 發生或 B 發生」的機率是兩個機率相加，再扣掉兩個同時發生的機率，是同一條式子。',
    ],
    concept: [
      '兩個集合合起來的元素個數：|A ∪ B| = |A| + |B| - |A ∩ B|。把 |A| 和 |B| 加起來的時候，同時在兩邊的元素被算了兩次，扣掉一次交集，每個元素就恰好算一次。',
      '三個集合的時候：|A ∪ B ∪ C| = |A| + |B| + |C| - |A ∩ B| - |A ∩ C| - |B ∩ C| + |A ∩ B ∩ C|。三個相加之後，在兩個集合裡的元素被算了 2 次，在三個集合裡的被算了 3 次。扣掉三個兩兩的交集之後，在兩個集合裡的變成 1 次，可是三個都在的被扣了 3 次，變成 0 次，所以最後要把三個的交集加回來。',
      '規律是：一個一個的加、兩個兩個的交集扣、三個三個的交集加、四個四個的再扣，一加一扣輪流下去。名字裡的「排」是扣掉，「容」是加進來。',
      '它也常常倒過來用。要算「兩種都不是」的有幾個，先用排容算出「至少是其中一種」的個數，再用全部去扣。',
    ],
    examples: [
      { title: '例題 1：18 個人勾火鍋，15 個人勾燒肉，一共 25 個人填問卷，每個人至少勾一個。有幾個人兩個都勾？',
        steps: [
          { line: '|A ∪ B| = |A| + |B| - |A ∩ B|', why: 'A 是勾火鍋的人，B 是勾燒肉的人。每個人至少勾一個，所以 A ∪ B 就是全部 25 個人。' },
          { line: '25 = 18 + 15 - |A ∩ B|', why: '把知道的三個數字代進去。' },
          { line: '|A ∩ B| = 18 + 15 - 25 = 8', why: '移項，算出交集。' },
        ],
        answer: '有 8 個人兩個都勾。' },
      { title: '例題 2：1 到 100 的整數裡，是 2 的倍數或 3 的倍數的有幾個？',
        steps: [
          { line: '2 的倍數：100 ÷ 2 = 50 個', why: 'A 是 2 的倍數。' },
          { line: '3 的倍數：100 ÷ 3 = 33.3…，有 33 個', why: 'B 是 3 的倍數。除不盡的時候捨去小數，最後一個是 99。' },
          { line: '同時是 2 和 3 的倍數：100 ÷ 6 = 16.6…，有 16 個', why: 'A ∩ B 是 6 的倍數，這些數在前兩步各被算了一次。' },
          { line: '50 + 33 - 16 = 67', why: '代進公式，扣掉重複算的。' },
        ],
        answer: '67 個。所以兩種倍數都不是的有 100 - 67 = 33 個。' },
      { title: '例題 3（三群）：32 個人填問卷，18 人勾火鍋、15 人勾燒肉、12 人勾甜點；火鍋和燒肉都勾的 8 人，火鍋和甜點 6 人，燒肉和甜點 5 人，三個都勾的 3 人。有幾個人一個都沒勾？',
        steps: [
          { line: '18 + 15 + 12 = 45', why: '先把三群各自加起來。' },
          { line: '45 - 8 - 6 - 5 = 26', why: '扣掉兩兩重疊的。這時三個都勾的人被加了 3 次、扣了 3 次，變成沒有算到。' },
          { line: '26 + 3 = 29', why: '把三個都勾的 3 個人加回來。至少勾一個的有 29 人。' },
          { line: '32 - 29 = 3', why: '全部的人扣掉至少勾一個的。' },
        ],
        answer: '有 3 個人一個都沒勾。' },
    ],
    traps: [
      { wrong: '兩群合起來的人數，就是兩群的人數相加', right: '只有兩群完全沒有重疊的時候才對。有重疊的話，重疊的人被算了兩次，要扣掉一次。' },
      { wrong: '三個集合的時候，把兩兩的交集都扣掉就好了', right: '三個集合都在的元素，加了 3 次、又被扣了 3 次，變成沒有算到。最後要把三個的交集加回來。' },
      { wrong: '兩個集合沒有重疊的時候，這個公式不能用', right: '照樣能用，交集的個數是 0，公式就變成單純的相加。' },
      { wrong: '|A| + |B| - |A ∩ B| 算的是「只在其中一邊」的個數', right: '它算的是「至少在一邊」的個數，兩邊都在的也算在內（算一次）。只在其中一邊的要再扣一次交集：|A| + |B| - 2|A ∩ B|。' },
      { wrong: '2 的倍數或 3 的倍數，重複算的是 2 × 3 = 6 個', right: '重複算的是「6 的倍數」有幾個，不是 6 這個數字。1 到 100 裡 6 的倍數有 16 個。' },
    ],
    code: {
      c: `#include <stdio.h>

int main(void) {
    /* 直接一個一個數：是 2 或 3 的倍數、是 2 或 3 或 5 的倍數 */
    int two_or_three = 0, any_of_three = 0;
    for (int n = 1; n <= 100; n++) {
        if (n % 2 == 0 || n % 3 == 0) two_or_three++;
        if (n % 2 == 0 || n % 3 == 0 || n % 5 == 0) any_of_three++;
    }

    /* 用排容原理算：100 / k 是 1 到 100 裡 k 的倍數有幾個（整數除法會捨去小數） */
    int by_formula_two = 100 / 2 + 100 / 3 - 100 / 6;
    int by_formula_three = 100 / 2 + 100 / 3 + 100 / 5 - 100 / 6 - 100 / 10 - 100 / 15 + 100 / 30;

    printf("2 or 3: counted %d, formula %d\\n", two_or_three, by_formula_two);
    printf("2 or 3 or 5: counted %d, formula %d\\n", any_of_three, by_formula_three);
    return 0;
}
`,
      cpp: `#include <iostream>

int main() {
    // 直接一個一個數：是 2 或 3 的倍數、是 2 或 3 或 5 的倍數
    int two_or_three = 0, any_of_three = 0;
    for (int n = 1; n <= 100; n++) {
        if (n % 2 == 0 || n % 3 == 0) two_or_three++;
        if (n % 2 == 0 || n % 3 == 0 || n % 5 == 0) any_of_three++;
    }

    // 用排容原理算：100 / k 是 1 到 100 裡 k 的倍數有幾個（整數除法會捨去小數）
    int by_formula_two = 100 / 2 + 100 / 3 - 100 / 6;
    int by_formula_three = 100 / 2 + 100 / 3 + 100 / 5 - 100 / 6 - 100 / 10 - 100 / 15 + 100 / 30;

    std::cout << "2 or 3: counted " << two_or_three << ", formula " << by_formula_two << "\\n";
    std::cout << "2 or 3 or 5: counted " << any_of_three << ", formula " << by_formula_three << "\\n";
}
`,
      java: `public class Main {
    public static void main(String[] args) {
        // 直接一個一個數：是 2 或 3 的倍數、是 2 或 3 或 5 的倍數
        int twoOrThree = 0, anyOfThree = 0;
        for (int n = 1; n <= 100; n++) {
            if (n % 2 == 0 || n % 3 == 0) twoOrThree++;
            if (n % 2 == 0 || n % 3 == 0 || n % 5 == 0) anyOfThree++;
        }

        // 用排容原理算：100 / k 是 1 到 100 裡 k 的倍數有幾個（整數除法會捨去小數）
        int byFormulaTwo = 100 / 2 + 100 / 3 - 100 / 6;
        int byFormulaThree = 100 / 2 + 100 / 3 + 100 / 5 - 100 / 6 - 100 / 10 - 100 / 15 + 100 / 30;

        System.out.println("2 or 3: counted " + twoOrThree + ", formula " + byFormulaTwo);
        System.out.println("2 or 3 or 5: counted " + anyOfThree + ", formula " + byFormulaThree);
    }
}
`,
      python: `numbers = range(1, 101)

# 直接一個一個數：是 2 或 3 的倍數、是 2 或 3 或 5 的倍數
two_or_three = sum(1 for n in numbers if n % 2 == 0 or n % 3 == 0)
any_of_three = sum(1 for n in numbers if n % 2 == 0 or n % 3 == 0 or n % 5 == 0)

# 用排容原理算：100 // k 是 1 到 100 裡 k 的倍數有幾個（// 會捨去小數）
by_formula_two = 100 // 2 + 100 // 3 - 100 // 6
by_formula_three = 100 // 2 + 100 // 3 + 100 // 5 - 100 // 6 - 100 // 10 - 100 // 15 + 100 // 30

print(f"2 or 3: counted {two_or_three}, formula {by_formula_two}")
print(f"2 or 3 or 5: counted {any_of_three}, formula {by_formula_three}")
`,
      output: '2 or 3: counted 67, formula 67\n2 or 3 or 5: counted 74, formula 74',
    },
    tryit: [
      { prompt: '班上 40 個人，25 個人會騎腳踏車，20 個人會游泳，10 個人兩個都會。兩個都不會的有幾個人？',
        options: ['0 個', '5 個', '10 個', '15 個'],
        answer: 1,
        why: ['25 + 20 = 45 看起來超過 40，但兩個都會的 10 個人被算了兩次，至少會一樣的其實沒有那麼多。', '至少會一樣的有 25 + 20 - 10 = 35 個人，全班 40 個人，兩個都不會的是 40 - 35 = 5 個。', '10 是兩個都會的人數，題目問的是兩個都不會的。', '15 是只會騎腳踏車的人數（25 - 10）。'] },
      { prompt: '三個集合相加之後、扣掉三個兩兩的交集，這時候「三個集合都在」的元素被算了幾次？',
        options: ['3 次', '1 次', '0 次', '-1 次'],
        answer: 2,
        why: ['3 次是還沒扣之前的狀況。', '最後的結果要是 1 次，但那是把三個的交集加回來之後。', '相加的時候算了 3 次；它同時在三個兩兩的交集裡，所以被扣了 3 次，3 - 3 = 0。', '它被扣了 3 次，不是 4 次。'] },
      { prompt: '1 到 60 的整數裡，是 4 的倍數或 6 的倍數的有幾個？',
        options: ['25 個', '23 個', '20 個', '15 個'],
        answer: 2,
        why: ['25 是 15 + 10，沒有扣掉重複算的。', '23 是扣了 24 的倍數（2 個）。同時是 4 和 6 的倍數的數是 12 的倍數，不用到 24。', '4 的倍數 15 個，6 的倍數 10 個，同時是兩者倍數的是 12 的倍數，有 5 個：15 + 10 - 5 = 20。', '15 只是 4 的倍數的個數。'] },
    ],
    // 沙盒：先挑兩群或三群。每一步畫面會說接下來輪到哪些人，讀者決定這一項要加上去還是扣掉；選錯不前進，會指出圖上哪幾塊被算了幾次
    sandbox: {
      hint: '目標：算出至少勾一樣的有幾個人，而且每個人只算一次。圖上每一塊的數字是它被算了幾次。輪到勾火鍋的 18 人：要加上去，還是扣掉？',
      ops: [{ op: 'two', label: '兩群' }, { op: 'three', label: '三群' }, { op: 'add', label: '這一項加上去' }, { op: 'sub', label: '這一項扣掉' }],
      errors: {
        shouldSub: '這些人已經被算了不只一次，再加只會更多。看圖上黃色的那幾塊：多算的要扣掉。',
        shouldAdd: '這些人現在一次都沒被算到，扣掉會變成負的。看圖上是 0 的那幾塊：沒算到的要加上去。',
        done: '這一組算完了，每個人恰好算 1 次。換另一組，或按重來。',
      },
      init() { return { scene: 'two', step: 0, last: null, error: null }; },
      apply(s, op) {
        if (op === 'two' || op === 'three') return { scene: op, step: 0, last: { op }, error: null };
        const fail = (error) => ({ ...s, last: { op }, error });
        const next = SCENES[s.scene].steps[s.step];
        if (!next) return fail('done');
        if (op === 'add' && next.sign < 0) return fail('shouldSub');
        if (op === 'sub' && next.sign > 0) return fail('shouldAdd');
        return { scene: s.scene, step: s.step + 1, last: { op }, error: null };
      },
      label(op, s) {
        const scene = SCENES[s.scene], next = scene.steps[s.step];
        const then = next ? `輪到${next.what}：要加上去，還是扣掉？` : `算完了：至少勾一個的有 ${runningTotal(s.scene, s.step)} 人。`;
        if (op === 'two' || op === 'three') return `${scene.sets.map(k => NAMES[k]).join('、')}${scene.sets.length === 2 ? '兩' : '三'}群，還沒開始算。\n${then}`;
        const total = runningTotal(s.scene, s.step), counts = regionsOf(s.scene).map(r => timesCounted(s.scene, s.step, r));
        const done = s.step === scene.steps.length, over = counts.some(n => n > 1), wipedOut = !done && timesCounted(s.scene, s.step, 'ABC') === 0 && s.step > 1;
        const state = done ? '每個人恰好算 1 次' : over ? '重疊的地方被算了不只一次' : wipedOut ? '三個都勾的人被扣光了，變成 0 次' : '還有人沒算到';
        return `${scene.steps[s.step - 1].says}：目前 ${total}\n${state}\n${then}`;
      },
    },
    // 文氏圖：每一塊中間的圓點寫它到目前被算了幾次。1 次上淡色，超過 1 次上黃色，0 次留白
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const three = s.scene === 'three', W = 320, H = three ? 232 : 176, R = 58;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const CENTERS = three ? { A: [124, 84], B: [196, 84], C: [160, 144] } : { A: [124, 88], B: [196, 88] };
      const LABELS = three ? { A: [72, 34], B: [248, 34], C: [160, 216] } : { A: [72, 38], B: [248, 38] };
      const SPOTS = three
        ? { A: [98, 70], B: [222, 70], C: [160, 174], AB: [160, 62], AC: [126, 124], BC: [194, 124], ABC: [160, 104] }
        : { A: [96, 88], B: [224, 88], AB: [160, 88] };
      Object.entries(CENTERS).forEach(([k, [cx, cy]], i) => {
        svg.append(rc.circle(cx, cy, R * 2, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: 'none', seed: 240 + i }));
        svgText(svg, LABELS[k][0], LABELS[k][1], `${k} ${NAMES[k]}`, 12);
      });
      regionsOf(s.scene).forEach((region, i) => {
        const n = timesCounted(s.scene, s.step, region), [x, y] = SPOTS[region];
        svg.append(rc.circle(x, y, 24, { stroke: INK, strokeWidth: 1.2, roughness: 0.7, fill: n > 1 ? NEW : n === 1 ? FILL : '#ffffff', fillStyle: 'solid', seed: 250 + i }));
        svgText(svg, x, y + 1, String(n), 13);
      });
      // 三群的時候圖的正下方是 C 的名字，說明靠左放
      svgText(svg, three ? 62 : W / 2, H - 8, three ? '數字：被算了幾次' : '圓點裡的數字：這一塊被算了幾次', 11);
      return svg;
    },
  };
  // 內文引用的數字留一個查得到的出口，測試拿它對
  page.numbers = { runningTotal, timesCounted, regionsOf };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'inclusion_exclusion', page);
})(typeof window !== 'undefined' ? window : globalThis);
