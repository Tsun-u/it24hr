// classroom/discrete/proposition.js — 離散數學小教室「命題與真值表」這一頁：講義內容、切換 P 和 Q 的沙盒、真值表的圖（寫法見 classroom-handout skill）
(function (root) {
  const tf = (v) => (v ? 'T' : 'F');
  // 真值表照課本的排法：TT、TF、FT、FF
  const ROWS = [[true, true], [true, false], [false, true], [false, false]];
  const COLUMNS = [
    { head: 'P', of: (p) => p },
    { head: 'Q', of: (p, q) => q },
    { head: '¬P', of: (p) => !p },
    { head: 'P∧Q', of: (p, q) => p && q },
    { head: 'P∨Q', of: (p, q) => p || q },
  ];
  const rowOf = (p, q) => ROWS.findIndex(([a, b]) => a === p && b === q);

  const page = {
    layout: 'math',
    definition: '命題（proposition）是一句只有「對」或「錯」兩種可能的話。真值表（truth table）把幾個命題所有的對錯組合列出來，一列是一種情況。',
    analogy: '領錢要卡片對，而且密碼也對。進大樓刷卡或者按密碼，一種就行。兩句話各有四種情況，哪幾種過得了，可以列成一張表。',
    summary: '領錢是「而且」，四種情況只有一種過得了；門禁是「或者」，四種裡有三種過得了。下次看到 if 裡面一長串 && 和 ||、購物網站一口氣勾了三個篩選條件，你就知道：把每個條件的對錯列成表，一列一列算，結果不用猜。',
    frames: ['q', 'p', 'q', 'p'],
    uses: [
      '購物網站勾「免運」和「四星以上」，出來的是兩個條件都符合的商品，這是「而且」。搜尋時打兩個關鍵字中間加 OR，符合任何一個的都會出現，這是「或者」。',
      '試算表的 AND、OR、NOT 函數：=AND(B2>=60, C2>=60) 兩科都及格才是 TRUE。',
      { text: '程式的 if 條件：&&（Python 寫 and）是「而且」，||（or）是「或者」，!（not）是「不是」。條件寫錯常常是把這三個接錯了。', see: 'programming/selection' },
      '處理器裡最小的零件是邏輯閘：AND 閘兩個輸入都是 1 才輸出 1，OR 閘有一個是 1 就輸出 1。每一個閘的行為就是一張真值表。',
    ],
    concept: [
      '「現在在下雨」「2 + 2 = 5」都是命題：一句是對是錯要看窗外，一句一定是錯的，但它們都只有對、錯兩種可能。「幾點了？」「請關門」不是命題，問句和請求沒有對錯。「x > 3」在還不知道 x 是多少之前也不是命題。',
      '一個命題是對的，就說它的真值是真（true，寫成 T）；是錯的，真值是假（false，寫成 F）。習慣上用大寫字母 P、Q 代表命題，這樣不管句子內容是什麼，都可以用同一套規則算。',
      '用三個連接詞把命題接起來，就得到新的命題。否定 ¬P（not）：P 是真它就是假，P 是假它就是真。且 P ∧ Q（and）：兩個都是真才是真。或 P ∨ Q（or）：至少一個是真就是真，兩個都是真的時候也是真。開頭的領錢是「卡片對 ∧ 密碼對」，門禁是「刷卡 ∨ 按密碼」。',
      '真值表把所有情況列完。兩個命題各有真、假兩種可能，所以有 2 × 2 = 4 列；三個命題有 2 × 2 × 2 = 8 列；n 個命題有 2ⁿ 列。式子比較長的時候，先算括號裡面的，¬ 只管緊接在它後面的那一個。',
      '兩個式子的真值表每一列結果都一樣，就說它們邏輯等價（logically equivalent），寫成 ≡。最常用的一組是笛摩根定律（De Morgan\'s laws，以十九世紀的英國數學家笛摩根命名）：¬(P ∧ Q) ≡ ¬P ∨ ¬Q，¬(P ∨ Q) ≡ ¬P ∧ ¬Q。白話是：否定要分給括號裡的每一個，而且「且」和「或」要互換。',
      '不管 P 是真是假，結果永遠是真的式子叫恆真句（tautology），例如 P ∨ ¬P。永遠是假的叫矛盾（contradiction），例如 P ∧ ¬P。',
    ],
    examples: [
      { title: '例題 1：用真值表檢查笛摩根定律 ¬(P ∧ Q) ≡ ¬P ∨ ¬Q',
        steps: [
          { line: ['P  Q  |  P∧Q', 'T  T  |   T', 'T  F  |   F', 'F  T  |   F', 'F  F  |   F'], mono: true, why: '先列出 P、Q 的四種組合，算括號裡面的 P ∧ Q：只有兩個都是 T 的那一列是 T。' },
          { line: ['P  Q  |  ¬(P∧Q)', 'T  T  |    F', 'T  F  |    T', 'F  T  |    T', 'F  F  |    T'], mono: true, why: '左邊的式子是把上一欄整欄反過來。' },
          { line: ['P  Q  |  ¬P  ¬Q  |  ¬P∨¬Q', 'T  T  |  F   F   |    F', 'T  F  |  F   T   |    T', 'F  T  |  T   F   |    T', 'F  F  |  T   T   |    T'], mono: true, why: '右邊的式子先各自否定，再用「或」接起來：¬P、¬Q 至少一個是 T 就是 T。' },
        ],
        answer: '兩邊的最後一欄都是 F、T、T、T，四列完全一樣，所以 ¬(P ∧ Q) ≡ ¬P ∨ ¬Q。' },
      { title: '例題 2：折扣規則寫的是「不是（會員而且消費滿千）就收運費」，什麼人要付運費？',
        steps: [
          { line: 'P：是會員　　Q：消費滿千', why: '先把句子裡的兩個條件各用一個字母代表。' },
          { line: '收運費 ≡ ¬(P ∧ Q)', why: '「不是（……而且……）」就是把整個括號否定。' },
          { line: '¬(P ∧ Q) ≡ ¬P ∨ ¬Q', why: '用笛摩根定律把否定分進去，「且」換成「或」。' },
        ],
        answer: '不是會員，或者沒有滿千，只要符合一個就要付運費。只有「是會員而且滿千」的人免運。' },
      { title: '例題 3（反過來問）：已知 P ∧ Q 是假，P ∨ Q 是真。P、Q 各是真還是假？',
        steps: [
          { line: 'P ∨ Q 是真 → P、Q 至少一個是真', why: '「或」只有兩個都假的時候是假，所以先排除 P、Q 都是假。' },
          { line: 'P ∧ Q 是假 → P、Q 不是兩個都真', why: '「且」只有兩個都真的時候是真，所以再排除 P、Q 都是真。' },
          { line: '剩下：P 真 Q 假，或者 P 假 Q 真', why: '四列真值表去掉第一列和最後一列，剩中間兩列。' },
        ],
        answer: '一真一假，但從這兩個條件看不出是哪一個真。「至少一個真、而且不是兩個都真」就是日常說的二選一。' },
    ],
    traps: [
      { wrong: '「或者」是二選一，兩個都對就不算', right: '邏輯的「或」包含兩個都對的情況：P、Q 都是 T 時 P ∨ Q 是 T。日常說「咖啡或紅茶」的那種二選一另外有名字，叫互斥或（exclusive or，XOR）。' },
      { wrong: '¬(P ∧ Q) 就是 ¬P ∧ ¬Q，把否定分進去就好', right: '否定分進去的時候，「且」要換成「或」：¬(P ∧ Q) ≡ ¬P ∨ ¬Q。「不是兩個都對」的意思是至少有一個錯，不一定兩個都錯。' },
      { wrong: '錯的句子不是命題', right: '「2 + 2 = 5」是命題，它的真值是假。是不是命題看的是有沒有對錯可言，跟它對不對沒有關係。' },
      { wrong: '三個命題的真值表有 6 列', right: '每多一個命題，列數乘以 2：三個命題是 2 × 2 × 2 = 8 列，不是 2 × 3。' },
      { wrong: '程式裡 a && b || c 是從左到右隨便算', right: '多數語言裡「而且」比「或者」先算，a && b || c 是 (a && b) || c。寫的時候加上括號，讀的人不用背順序。' },
    ],
    code: {
      c: `#include <stdbool.h>
#include <stdio.h>

int main(void) {
    bool values[] = {true, false};
    int same = 0;

    /* 兩個命題各有真假兩種可能，兩層迴圈列出 4 種組合 */
    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 2; j++) {
            bool p = values[i], q = values[j];
            bool left = !(p && q);   /* ¬(P ∧ Q) */
            bool right = !p || !q;   /* ¬P ∨ ¬Q */
            printf("%c %c -> %c %c\\n", p ? 'T' : 'F', q ? 'T' : 'F', left ? 'T' : 'F', right ? 'T' : 'F');
            if (left == right) same++;
        }
    }
    printf("same rows: %d / 4\\n", same);
    return 0;
}
`,
      cpp: `#include <iostream>

char mark(bool value) { return value ? 'T' : 'F'; }

int main() {
    int same = 0;

    // 兩個命題各有真假兩種可能，兩層迴圈列出 4 種組合
    for (bool p : {true, false}) {
        for (bool q : {true, false}) {
            bool left = !(p && q);   // ¬(P ∧ Q)
            bool right = !p || !q;   // ¬P ∨ ¬Q
            std::cout << mark(p) << ' ' << mark(q) << " -> " << mark(left) << ' ' << mark(right) << "\\n";
            if (left == right) same++;
        }
    }
    std::cout << "same rows: " << same << " / 4\\n";
}
`,
      java: `public class Main {
    static char mark(boolean value) {
        return value ? 'T' : 'F';
    }

    public static void main(String[] args) {
        boolean[] values = {true, false};
        int same = 0;

        // 兩個命題各有真假兩種可能，兩層迴圈列出 4 種組合
        for (boolean p : values) {
            for (boolean q : values) {
                boolean left = !(p && q);   // ¬(P ∧ Q)
                boolean right = !p || !q;   // ¬P ∨ ¬Q
                System.out.println(mark(p) + " " + mark(q) + " -> " + mark(left) + " " + mark(right));
                if (left == right) same++;
            }
        }
        System.out.println("same rows: " + same + " / 4");
    }
}
`,
      python: `def mark(value):
    return "T" if value else "F"


same = 0

# 兩個命題各有真假兩種可能，兩層迴圈列出 4 種組合
for p in (True, False):
    for q in (True, False):
        left = not (p and q)        # ¬(P ∧ Q)
        right = (not p) or (not q)  # ¬P ∨ ¬Q
        print(mark(p), mark(q), "->", mark(left), mark(right))
        if left == right:
            same += 1

print(f"same rows: {same} / 4")
`,
      output: 'T T -> F F\nT F -> T T\nF T -> T T\nF F -> T T\nsame rows: 4 / 4',
    },
    tryit: [
      { prompt: '下面哪一句是命題？',
        options: ['今天晚餐吃什麼？', '請把門帶上。', '台北 101 有 200 層樓。', 'x + 1 = 5'],
        answer: 2,
        why: ['問句沒有對錯可言，不是命題。', '這是請求，沒有對錯可言，不是命題。', '這句話是錯的（101 層），但它有對錯可言，所以是命題，真值是假。', '還不知道 x 是多少，沒辦法說它對或錯；x 給定之後才是命題。'] },
      { prompt: 'P 是真、Q 是假的時候，下面哪一個式子是真？',
        options: ['P ∧ Q', '¬P ∨ Q', '¬(P ∨ Q)', 'P ∧ ¬Q'],
        answer: 3,
        why: ['「且」要兩個都真，Q 是假，所以是假。', '¬P 是假、Q 是假，兩個都假，「或」的結果是假。', 'P ∨ Q 是真，否定之後是假。', '¬Q 是真，P 也是真，兩個都真，所以是真。'] },
      { prompt: ['程式裡有一行條件，想改寫成不用最外面那個驚嘆號的寫法，哪一個跟它等價？'],
        lines: 'if (!(age >= 18 || with_parent))', mono: true,
        options: ['age < 18 || !with_parent', 'age < 18 && !with_parent', 'age >= 18 && with_parent', 'age < 18 && with_parent'],
        answer: 1,
        why: ['否定分進去了，但「或」沒有換成「且」。滿 18 歲、沒有家長陪的人原本不會進這個 if，這個寫法卻會。', '笛摩根定律：¬(P ∨ Q) ≡ ¬P ∧ ¬Q。「滿 18 歲」的否定是「未滿 18 歲」，所以是 age < 18 && !with_parent。', '這是把「或」換成「且」但沒有否定，意思完全不同。', '只否定了前半句，後半句也要否定。'] },
    ],
    // 沙盒：P、Q 各是真或假，從兩個都是真開始；按鈕把其中一個反過來
    sandbox: {
      hint: '切換 P 和 Q 的真假，一次看真值表的一列。目標：四列都走過，看 ¬P、P∧Q、P∨Q 各自在什麼時候是 T。',
      ops: [{ op: 'p', label: '切換 P' }, { op: 'q', label: '切換 Q' }],
      init() { return { p: true, q: true, last: null, error: null }; },
      apply(s, op) {
        const next = op === 'p' ? { p: !s.p, q: s.q } : { p: s.p, q: !s.q };
        return { ...next, last: { op }, error: null };
      },
      label(op, s) {
        const name = op.toUpperCase(), now = op === 'p' ? s.p : s.q;
        return `${name} 改成 ${tf(now)}：第 ${rowOf(s.p, s.q) + 1} 列（P=${tf(s.p)}、Q=${tf(s.q)}）\n¬P=${tf(!s.p)}　P∧Q=${tf(s.p && s.q)}　P∨Q=${tf(s.p || s.q)}`;
      },
    },
    // 五欄的真值表（P、Q、¬P、P∧Q、P∨Q），四列全部畫出來；現在這一列上黃色，其他列是 T 的格子上淡色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, CELL_W = 60, CELL_H = 26, LEFT = (W - CELL_W * COLUMNS.length) / 2, TOP = 34;
      const H = TOP + CELL_H * ROWS.length + 26; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const current = rowOf(s.p, s.q);
      COLUMNS.forEach((col, c) => svgText(svg, LEFT + c * CELL_W + CELL_W / 2, 20, col.head, 14));
      ROWS.forEach(([p, q], r) => COLUMNS.forEach((col, c) => {
        const value = col.of(p, q), x = LEFT + c * CELL_W, y = TOP + r * CELL_H;
        const fill = r === current ? NEW : value ? FILL : '#ffffff';
        svg.append(rc.rectangle(x + 2, y + 2, CELL_W - 4, CELL_H - 4, { stroke: INK, strokeWidth: 1.4, fill, fillStyle: 'solid', roughness: 0.9, seed: 11 + r * 5 + c }));
        svgText(svg, x + CELL_W / 2, y + CELL_H / 2 + 1, tf(value), 14);
      }));
      svgText(svg, W / 2, H - 10, '黃色：現在 P、Q 落在這一列', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'proposition', page);
})(typeof window !== 'undefined' ? window : globalThis);
