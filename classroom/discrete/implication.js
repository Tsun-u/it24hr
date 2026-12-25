// classroom/discrete/implication.js — 離散數學小教室「若 P 則 Q」這一頁：講義內容、切換前提和結論的沙盒、原命題／逆命題／逆反命題的真值表（寫法見 classroom-handout skill）
(function (root) {
  const tf = (v) => (v ? 'T' : 'F');
  const implies = (a, b) => !a || b;
  // 真值表照課本的排法：TT、TF、FT、FF。P＝消費滿千，Q＝拿到停車券
  const ROWS = [[true, true], [true, false], [false, true], [false, false]];
  const COLUMNS = [
    { head: 'P', of: (p) => p },
    { head: 'Q', of: (p, q) => q },
    { head: 'P→Q', of: (p, q) => implies(p, q) },
    { head: 'Q→P', of: (p, q) => implies(q, p) },
    { head: '¬Q→¬P', of: (p, q) => implies(!q, !p) },
  ];
  const rowOf = (p, q) => ROWS.findIndex(([a, b]) => a === p && b === q);
  const scene = (p, q) => `${p ? '滿千' : '沒滿千'}、${q ? '拿到停車券' : '沒拿到停車券'}`;

  const page = {
    layout: 'math',
    definition: '「若 P 則 Q」把兩個命題接成一個新的命題，寫成 P → Q。P 叫前提，Q 叫結論。',
    analogy: '店門口貼著「消費滿千，送停車券」。你只買了三百，結帳時店員還是塞給你一張。他有沒有違反門口那句話？',
    summary: '沒有違反。門口那句話只管滿千的人：滿千卻沒拿到，才算違反。你沒滿千，店員給或不給都不算。下次看到合約條款、公司規定、程式裡的 if，你就知道：一句「若…則…」只在前提成立的時候綁住人；要推翻它，得找到前提成立、結論卻落空的那一次。',
    frames: ['q', 'p', 'q', 'p'],
    uses: [
      '規定和承諾幾乎都是這個句型：「遲到三次扣全勤」「下雨就延期」。要檢查有沒有人違規，只要找前提成立、結論沒發生的情況。',
      '查問題時常用反過來推：已知「設定檔有錯，程式就啟動不了」，現在程式啟動了，所以設定檔沒錯。這是用逆反命題在推理。',
      { text: '程式的測試：「輸入合法的話，輸出要正確」。輸入不合法的時候，這條規格沒有要求輸出是什麼，所以測試只在前提成立時檢查結論。', see: 'programming/selection' },
      '數學定理大多寫成「若…則…」。下一頁的幾種證明方法，差別就在從這個句型的哪一邊下手。',
    ],
    concept: [
      '把 P → Q 當成一句承諾來看。P 是真、Q 也是真：承諾兌現了，整句是真。P 是真、Q 是假：說好的事沒發生，整句是假。P 是假的時候，承諾根本沒有被啟動，不管 Q 是真是假都沒有違反，所以整句算真。四種情況裡，只有「前提真、結論假」那一種是假。',
      '前提是假、所以整句自動是真，這種情況叫空真（vacuous truth）。聽起來怪，但日常也這樣用：「我教室裡的手機都關機了」，教室裡一支手機都沒有的時候，這句話沒有說錯。',
      '把一句 P → Q 的前後對調或加上否定，可以得到另外三句。逆命題（converse）：Q → P。否命題（inverse）：¬P → ¬Q。逆反命題（contrapositive）：¬Q → ¬P。',
      '原命題和逆反命題邏輯等價：一個是真，另一個一定是真。「滿千就有券」等於「沒有券的人一定沒滿千」。逆命題和原命題不等價：「滿千就有券」是真的，不代表「有券的人都滿千」，開頭的你就是反例。',
      'P → Q 還可以寫成 ¬P ∨ Q：要嘛前提沒成立，要嘛結論成立。所以它的否定是 P ∧ ¬Q，也就是「前提成立，而且結論沒成立」。',
      'P → Q 是真的時候，說 P 是 Q 的充分條件（有 P 就夠了），Q 是 P 的必要條件（沒有 Q 就不可能有 P）。兩個方向都成立，寫成 P ↔ Q，讀作「P 若且唯若 Q」（if and only if），這時 P、Q 互為充分必要條件。',
    ],
    examples: [
      { title: '例題 1：用真值表檢查 P → Q ≡ ¬Q → ¬P',
        steps: [
          { line: ['P  Q  |  P→Q', 'T  T  |   T', 'T  F  |   F', 'F  T  |   T', 'F  F  |   T'], mono: true, why: '原命題只有「前提真、結論假」那一列是 F。' },
          { line: ['P  Q  |  ¬Q  ¬P  |  ¬Q→¬P', 'T  T  |  F   F   |    T', 'T  F  |  T   F   |    F', 'F  T  |  F   T   |    T', 'F  F  |  T   T   |    T'], mono: true, why: '逆反命題的前提是 ¬Q、結論是 ¬P。一樣只有「前提真、結論假」是 F，那是 ¬Q 為 T、¬P 為 F 的第二列。' },
        ],
        answer: '兩邊的最後一欄都是 T、F、T、T，所以 P → Q ≡ ¬Q → ¬P。' },
      { title: '例題 2：寫出「如果一個四邊形是正方形，它就是長方形」的逆命題、否命題、逆反命題，各是真是假？',
        steps: [
          { line: 'P：是正方形　　Q：是長方形　　原命題 P → Q：真', why: '正方形四個角都是直角，符合長方形的定義。' },
          { line: '逆命題 Q → P：如果是長方形，就是正方形。假', why: '長 3 寬 2 的長方形不是正方形，一個反例就夠了。' },
          { line: '否命題 ¬P → ¬Q：如果不是正方形，就不是長方形。假', why: '同一個反例：長 3 寬 2 的四邊形不是正方形，卻是長方形。否命題和逆命題互為逆反，所以真假一樣。' },
          { line: '逆反命題 ¬Q → ¬P：如果不是長方形，就不是正方形。真', why: '跟原命題等價，原命題是真，它就是真。' },
        ],
        answer: '原命題和逆反命題同真，逆命題和否命題同假。' },
      { title: '例題 3（反過來問）：已知「若 P 則 Q」是假的。P、Q 各是真還是假？它的逆命題是真還是假？',
        steps: [
          { line: 'P → Q 是假 → P 是真，Q 是假', why: '「若…則…」只有一種情況是假：前提成立、結論沒成立。所以一知道它是假的，P、Q 就都確定了。' },
          { line: '逆命題 Q → P：前提 Q 是假', why: '把 P、Q 的真假代進逆命題。它的前提是 Q，Q 是假。' },
          { line: 'Q → P 是真', why: '前提是假的時候，整句自動是真。' },
        ],
        answer: 'P 真、Q 假；逆命題是真。原命題和逆命題的真假各自獨立，這一題就是一假一真。' },
    ],
    traps: [
      { wrong: '前提是假的時候，「若 P 則 Q」也是假，或者沒有意義', right: '前提是假的時候整句是真。這句話只承諾「P 成立時 Q 會成立」，P 沒成立就沒有違反。' },
      { wrong: 'P → Q 是真，那 Q → P 也是真', right: '逆命題不一定成立。「是正方形就是長方形」是真的，「是長方形就是正方形」是假的。跟原命題同真假的是逆反命題 ¬Q → ¬P。' },
      { wrong: 'P → Q 的否定是 P → ¬Q（若 P 則非 Q）', right: '否定是 P ∧ ¬Q：前提成立，而且結論沒成立。要反駁「滿千就送券」，得找到一個滿千卻沒拿到券的人。' },
      { wrong: 'P → Q 表示 P 造成 Q', right: '邏輯只看真假，不管有沒有因果。「若 1 + 1 = 3，則月亮是方的」前提是假，所以整句是真，雖然兩件事毫不相干。' },
      { wrong: 'P → Q 的時候，P 是 Q 的必要條件', right: '反了。P 是充分條件（有 P 就保證 Q），Q 才是 P 的必要條件（沒有 Q 就不會有 P）。' },
    ],
    code: {
      c: `#include <stdbool.h>
#include <stdio.h>

/* 若 a 則 b：只有 a 真、b 假的時候是假 */
bool implies(bool a, bool b) { return !a || b; }

char mark(bool value) { return value ? 'T' : 'F'; }

int main(void) {
    bool values[] = {true, false};
    int same_contrapositive = 0, same_converse = 0;

    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 2; j++) {
            bool p = values[i], q = values[j];
            bool original = implies(p, q);
            bool contrapositive = implies(!q, !p);  /* 逆反命題 */
            bool converse = implies(q, p);          /* 逆命題 */
            printf("%c %c -> %c %c %c\\n", mark(p), mark(q), mark(original), mark(contrapositive), mark(converse));
            if (original == contrapositive) same_contrapositive++;
            if (original == converse) same_converse++;
        }
    }
    printf("contrapositive: %d / 4, converse: %d / 4\\n", same_contrapositive, same_converse);
    return 0;
}
`,
      cpp: `#include <iostream>

// 若 a 則 b：只有 a 真、b 假的時候是假
bool implies(bool a, bool b) { return !a || b; }

char mark(bool value) { return value ? 'T' : 'F'; }

int main() {
    int same_contrapositive = 0, same_converse = 0;

    for (bool p : {true, false}) {
        for (bool q : {true, false}) {
            bool original = implies(p, q);
            bool contrapositive = implies(!q, !p);  // 逆反命題
            bool converse = implies(q, p);          // 逆命題
            std::cout << mark(p) << ' ' << mark(q) << " -> " << mark(original) << ' ' << mark(contrapositive) << ' ' << mark(converse) << "\\n";
            if (original == contrapositive) same_contrapositive++;
            if (original == converse) same_converse++;
        }
    }
    std::cout << "contrapositive: " << same_contrapositive << " / 4, converse: " << same_converse << " / 4\\n";
}
`,
      java: `public class Main {
    // 若 a 則 b：只有 a 真、b 假的時候是假
    static boolean implies(boolean a, boolean b) {
        return !a || b;
    }

    static char mark(boolean value) {
        return value ? 'T' : 'F';
    }

    public static void main(String[] args) {
        boolean[] values = {true, false};
        int sameContrapositive = 0, sameConverse = 0;

        for (boolean p : values) {
            for (boolean q : values) {
                boolean original = implies(p, q);
                boolean contrapositive = implies(!q, !p);  // 逆反命題
                boolean converse = implies(q, p);          // 逆命題
                System.out.println(mark(p) + " " + mark(q) + " -> " + mark(original) + " " + mark(contrapositive) + " " + mark(converse));
                if (original == contrapositive) sameContrapositive++;
                if (original == converse) sameConverse++;
            }
        }
        System.out.println("contrapositive: " + sameContrapositive + " / 4, converse: " + sameConverse + " / 4");
    }
}
`,
      python: `def implies(a, b):
    """若 a 則 b：只有 a 真、b 假的時候是假"""
    return (not a) or b


def mark(value):
    return "T" if value else "F"


same_contrapositive = 0
same_converse = 0

for p in (True, False):
    for q in (True, False):
        original = implies(p, q)
        contrapositive = implies(not q, not p)  # 逆反命題
        converse = implies(q, p)                # 逆命題
        print(mark(p), mark(q), "->", mark(original), mark(contrapositive), mark(converse))
        if original == contrapositive:
            same_contrapositive += 1
        if original == converse:
            same_converse += 1

print(f"contrapositive: {same_contrapositive} / 4, converse: {same_converse} / 4")
`,
      output: 'T T -> T T T\nT F -> F F T\nF T -> T T F\nF F -> T T T\ncontrapositive: 4 / 4, converse: 2 / 4',
    },
    tryit: [
      { prompt: '公司規定「加班超過晚上十點，可以報計程車費」。下面哪一種情況違反了這條規定？',
        options: ['小陳加班到十一點，報了計程車費', '小陳加班到十一點，公司不讓他報計程車費', '小陳七點下班，報了計程車費', '小陳七點下班，沒有報計程車費'],
        answer: 1,
        why: ['前提成立、結論也成立，規定有兌現。', '前提成立（超過十點），結論卻沒成立（不能報），這是唯一違反規定的情況。', '前提沒成立。這條規定沒有說七點下班不能報，所以沒有違反這一條（別的規定管不管是另一回事）。', '前提沒成立，這條規定沒有被啟動。'] },
      { prompt: '「如果下雨，地就會濕」的逆反命題是哪一句？',
        options: ['如果地濕，就是下雨了', '如果沒下雨，地就不會濕', '如果地沒濕，就是沒下雨', '下雨而且地沒濕'],
        answer: 2,
        why: ['這是逆命題（Q → P），跟原命題不等價：灑水車經過地也會濕。', '這是否命題（¬P → ¬Q），跟原命題不等價。', '逆反命題是 ¬Q → ¬P：結論的否定當前提，前提的否定當結論。', '這是原命題的否定（P ∧ ¬Q），不是逆反命題。'] },
      { prompt: 'P 是假、Q 是假的時候，下面哪一個是假？',
        options: ['P → Q', 'Q → P', '¬Q → ¬P', '¬P → Q'],
        answer: 3,
        why: ['前提 P 是假，整句是真。', '前提 Q 是假，整句是真。', '¬Q 是真、¬P 是真，前提和結論都真，整句是真。', '¬P 是真、Q 是假：前提真、結論假，這是唯一會讓「若…則…」變假的情況。'] },
    ],
    // 沙盒：P（消費滿千）、Q（拿到停車券）各是真或假，從兩個都是真開始；按鈕把其中一個反過來
    sandbox: {
      hint: '老闆說「滿千就送停車券」。切換有沒有滿千、有沒有拿到券，找出四種情況裡，哪一種才算老闆說話不算話。',
      ops: [{ op: 'p', label: '切換 P（滿千）' }, { op: 'q', label: '切換 Q（有券）' }],
      init() { return { p: true, q: true, last: null, error: null }; },
      apply(s, op) {
        const next = op === 'p' ? { p: !s.p, q: s.q } : { p: s.p, q: !s.q };
        return { ...next, last: { op }, error: null };
      },
      label(op, s) {
        const kept = implies(s.p, s.q);
        const verdict = kept ? (s.p ? '說好的有兌現，P→Q 是 T' : '前提沒成立，沒有違反，P→Q 是 T') : '滿千卻沒拿到，P→Q 是 F';
        return `${scene(s.p, s.q)}：${verdict}\n逆反 ¬Q→¬P=${tf(implies(!s.q, !s.p))}　逆命題 Q→P=${tf(implies(s.q, s.p))}`;
      },
    },
    // 五欄的真值表（P、Q、原命題、逆命題、逆反命題），四列全部畫出來；現在這一列上黃色，其他列是 T 的格子上淡色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, CELL_W = 62, CELL_H = 26, LEFT = (W - CELL_W * COLUMNS.length) / 2, TOP = 34;
      const H = TOP + CELL_H * ROWS.length + 26; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const current = rowOf(s.p, s.q);
      COLUMNS.forEach((col, c) => svgText(svg, LEFT + c * CELL_W + CELL_W / 2, 20, col.head, 13));
      ROWS.forEach(([p, q], r) => COLUMNS.forEach((col, c) => {
        const value = col.of(p, q), x = LEFT + c * CELL_W, y = TOP + r * CELL_H;
        const fill = r === current ? NEW : value ? FILL : '#ffffff';
        svg.append(rc.rectangle(x + 2, y + 2, CELL_W - 4, CELL_H - 4, { stroke: INK, strokeWidth: 1.4, fill, fillStyle: 'solid', roughness: 0.9, seed: 31 + r * 5 + c }));
        svgText(svg, x + CELL_W / 2, y + CELL_H / 2 + 1, tf(value), 14);
      }));
      svgText(svg, W / 2, H - 10, 'P：消費滿千　Q：拿到停車券　黃色：現在這一列', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'implication', page);
})(typeof window !== 'undefined' ? window : globalThis);
