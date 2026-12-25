// classroom/discrete/function.js — 離散數學小教室「函數：一對一與映成」這一頁：講義內容、幾種劃位方式的沙盒、客人對座位的箭頭圖（寫法見 classroom-handout skill）
(function (root) {
  // 每一種劃位：有哪些客人、哪些座位、誰坐哪裡（一對 [客人, 座位]）
  const CASES = {
    bijective: { name: '剛好坐滿', people: ['甲', '乙', '丙'], seats: [1, 2, 3], pairs: [['甲', 1], ['乙', 2], ['丙', 3]] },
    injective: { name: '有空位', people: ['甲', '乙', '丙'], seats: [1, 2, 3, 4], pairs: [['甲', 1], ['乙', 2], ['丙', 4]] },
    surjective: { name: '有人擠同一位', people: ['甲', '乙', '丙', '丁'], seats: [1, 2, 3], pairs: [['甲', 1], ['乙', 2], ['丙', 3], ['丁', 3]] },
    neither: { name: '又擠又空', people: ['甲', '乙', '丙'], seats: [1, 2, 3], pairs: [['甲', 1], ['乙', 1], ['丙', 3]] },
    broken: { name: '不是函數', people: ['甲', '乙', '丙'], seats: [1, 2, 3], pairs: [['甲', 1], ['甲', 2], ['乙', 3]] },
  };
  const seatsOf = (c, person) => c.pairs.filter(([p]) => p === person).map(([, s]) => s);
  const peopleAt = (c, seat) => c.pairs.filter(([, s]) => s === seat).map(([p]) => p);
  // 檢查一種劃位：是不是函數（每位客人恰好一個座位）、一對一（沒有兩人同座）、映成（沒有空位）
  const check = (c) => ({
    isFunction: c.people.every(p => seatsOf(c, p).length === 1),
    injective: c.seats.every(s => peopleAt(c, s).length <= 1),
    surjective: c.seats.every(s => peopleAt(c, s).length >= 1),
  });

  const page = {
    layout: 'math',
    definition: '函數（function）是一種對應的規則：左邊集合的每一個元素，都恰好對到右邊集合的一個元素。',
    analogy: '電影院劃位：每位客人恰好一個座位。有沒有兩個人被劃到同一個位子，和有沒有位子空著，是兩件不同的事。',
    summary: '每位客人恰好一個座位，這是函數。沒有兩個人同一個位子，叫一對一；沒有空位，叫映成；兩個都做到，客人和座位就一個配一個，人數一定跟座位數一樣。下次看到帳號配密碼、學號配學生、雜湊表把資料丟進格子，你就可以問這兩件事：會不會撞在一起？有沒有用不到的？',
    frames: ['bijective', 'injective', 'surjective', 'neither'],
    uses: [
      '身分證字號對到人是一對一的：不會有兩個人同一個號碼。生日對到人就不是，同一天生日的人很多。',
      { text: '程式裡的函式名字就是從這裡來的。同樣的輸入每次都得到同樣的輸出，這樣的函式最好測試；會偷看時間、亂數或外面變數的就不符合。', see: 'programming/functions' },
      { text: '雜湊函數把很多種資料對到少少的幾個格子，格子比資料少，所以一定不是一對一，兩筆資料撞到同一格叫碰撞。', see: 'ds/hashing' },
      '加密和無失真壓縮都要能還原，所以一定要是一對一：兩份不同的原文如果變成同一份結果，就不知道要還原成哪一份了。',
    ],
    concept: [
      '函數 f 從集合 A 對到集合 B，寫成 f : A → B。A 叫定義域（domain），B 叫對應域（codomain）。a 對到的那個元素寫成 f(a)。函數只有一個要求：A 的每個元素都要有對象，而且只能有一個。',
      'B 裡面不一定每個元素都被對到。真的被對到的那些元素組成的集合叫值域（range），它是對應域的子集合。',
      '一對一（one-to-one，也叫單射 injective）：不同的輸入一定對到不同的輸出。換句話說，f(a) = f(b) 的話，a 和 b 一定是同一個。',
      '映成（onto，也叫滿射 surjective）：B 的每個元素都至少被一個輸入對到，也就是值域等於對應域。',
      '兩個都成立叫一對一且映成（也叫雙射 bijective），這時 A 和 B 的元素一個配一個，沒有落單的。它可以倒過來對回去，倒過來的函數叫反函數（inverse function）。',
      '元素個數有限的時候，一對一表示 A 的元素不比 B 多，映成表示 A 的元素不比 B 少，兩個都成立就一樣多。所以要比較兩個集合是不是一樣大，找一個一對一且映成的函數就行了。',
    ],
    examples: [
      { title: '例題 1：f(x) = 2x，從整數對到整數。它是一對一嗎？是映成嗎？',
        steps: [
          { line: '假設 f(a) = f(b)，也就是 2a = 2b', why: '檢查一對一：假設兩個輸入對到同一個輸出，看能不能推出它們是同一個。' },
          { line: '兩邊除以 2，得到 a = b', why: '同一個輸出只可能來自同一個輸入，所以是一對一。' },
          { line: '找 x 讓 2x = 3：x = 1.5，不是整數', why: '檢查映成：對應域的 3 沒有任何整數對得到它。一個沒被對到的元素就夠說明不是映成。' },
        ],
        answer: '一對一，但不是映成。值域是所有偶數，比對應域（所有整數）小。' },
      { title: '例題 2：g(x) = x 除以 3 的餘數，從 {0, 1, 2, 3, 4, 5} 對到 {0, 1, 2}。它是一對一嗎？是映成嗎？',
        steps: [
          { line: 'g(0) = 0，g(3) = 0', why: '0 和 3 是不同的輸入，卻對到同一個輸出，所以不是一對一。' },
          { line: 'g(0) = 0，g(1) = 1，g(2) = 2', why: '對應域的 0、1、2 都有輸入對到，所以是映成。' },
        ],
        answer: '映成，但不是一對一。6 個輸入要對到 3 個輸出，本來就不可能一對一。' },
      { title: '例題 3（反過來問）：A 有 4 個元素。想要一個從 A 對到 B、一對一且映成的函數，B 要有幾個元素？這樣的函數有幾個？',
        steps: [
          { line: '一對一 → B 至少 4 個　　映成 → B 最多 4 個', why: '一對一表示 A 的 4 個元素要對到 4 個不同的輸出；映成表示 B 的每個元素都要被對到，B 不能比 A 多。' },
          { line: 'B 剛好 4 個元素', why: '兩個條件一起成立，只能一樣多。' },
          { line: '4 × 3 × 2 × 1 = 24', why: 'A 的第一個元素有 4 個對象可以選，第二個要避開已經用掉的，剩 3 個，再來 2 個、1 個。' },
        ],
        answer: 'B 要有 4 個元素，這樣的函數有 24 個，就是把 4 個東西排順序的方法數。' },
    ],
    traps: [
      { wrong: '兩個輸入對到同一個輸出，就不是函數了', right: '那還是函數，只是不是一對一。不是函數的情況是一個輸入對到兩個輸出，或者有輸入沒有對象。' },
      { wrong: '函數一定寫得出公式', right: '任何「每個輸入恰好一個輸出」的對應都是函數。一張座位表、一份學號對姓名的名單都是函數，不需要公式。' },
      { wrong: '一對一的意思是每個輸出都有被用到', right: '那是映成。一對一只說「不會撞在一起」，沒有說「全部用到」。有空位的劃位是一對一但不是映成。' },
      { wrong: '值域和對應域是同一個東西', right: '對應域是事先講好「輸出會落在哪個集合」，值域是實際被對到的那些。兩個一樣的時候，這個函數才是映成。' },
      { wrong: '同一個公式，一對一或映成的答案是固定的', right: '要看定義域和對應域。f(x) = x² 從整數對到整數不是一對一（2 和 -2 都對到 4）；定義域改成 0 以上的整數，就是一對一了。' },
    ],
    code: {
      c: `#include <stdbool.h>
#include <stdio.h>

#define DOMAIN 6  /* 定義域是 0 到 5 */

int f(int x) { return 2 * x % 7; }    /* 對到 0～6 */
int g(int x) { return x % 3; }        /* 對到 0～2 */
int h(int x) { return (x + 2) % 6; }  /* 對到 0～5 */

/* 數每個輸出被對到幾次：超過一次就不是一對一，有 0 次的就不是映成 */
void report(const char *name, int (*map)(int), int codomain) {
    int hits[7] = {0};
    for (int x = 0; x < DOMAIN; x++) hits[map(x)]++;

    bool injective = true, surjective = true;
    for (int y = 0; y < codomain; y++) {
        if (hits[y] > 1) injective = false;
        if (hits[y] == 0) surjective = false;
    }
    printf("%s: one-to-one %s, onto %s\\n", name, injective ? "yes" : "no", surjective ? "yes" : "no");
}

int main(void) {
    report("2x mod 7", f, 7);
    report("x mod 3", g, 3);
    report("(x + 2) mod 6", h, 6);
    return 0;
}
`,
      cpp: `#include <functional>
#include <iostream>
#include <string>
#include <vector>

const int DOMAIN = 6;  // 定義域是 0 到 5

// 數每個輸出被對到幾次：超過一次就不是一對一，有 0 次的就不是映成
void report(const std::string &name, const std::function<int(int)> &map, int codomain) {
    std::vector<int> hits(codomain, 0);
    for (int x = 0; x < DOMAIN; x++) hits[map(x)]++;

    bool injective = true, surjective = true;
    for (int count : hits) {
        if (count > 1) injective = false;
        if (count == 0) surjective = false;
    }
    std::cout << name << ": one-to-one " << (injective ? "yes" : "no") << ", onto " << (surjective ? "yes" : "no") << "\\n";
}

int main() {
    report("2x mod 7", [](int x) { return 2 * x % 7; }, 7);
    report("x mod 3", [](int x) { return x % 3; }, 3);
    report("(x + 2) mod 6", [](int x) { return (x + 2) % 6; }, 6);
}
`,
      java: `import java.util.function.IntUnaryOperator;

public class Main {
    static final int DOMAIN = 6;  // 定義域是 0 到 5

    // 數每個輸出被對到幾次：超過一次就不是一對一，有 0 次的就不是映成
    static void report(String name, IntUnaryOperator map, int codomain) {
        int[] hits = new int[codomain];
        for (int x = 0; x < DOMAIN; x++) hits[map.applyAsInt(x)]++;

        boolean injective = true, surjective = true;
        for (int count : hits) {
            if (count > 1) injective = false;
            if (count == 0) surjective = false;
        }
        System.out.println(name + ": one-to-one " + (injective ? "yes" : "no") + ", onto " + (surjective ? "yes" : "no"));
    }

    public static void main(String[] args) {
        report("2x mod 7", x -> 2 * x % 7, 7);
        report("x mod 3", x -> x % 3, 3);
        report("(x + 2) mod 6", x -> (x + 2) % 6, 6);
    }
}
`,
      python: `DOMAIN = range(6)  # 定義域是 0 到 5


def yes_no(value):
    return "yes" if value else "no"


def report(name, mapping, codomain):
    """數每個輸出被對到幾次：超過一次就不是一對一，有 0 次的就不是映成"""
    hits = [0] * codomain
    for x in DOMAIN:
        hits[mapping(x)] += 1

    injective = all(count <= 1 for count in hits)
    surjective = all(count >= 1 for count in hits)
    print(f"{name}: one-to-one {yes_no(injective)}, onto {yes_no(surjective)}")


report("2x mod 7", lambda x: 2 * x % 7, 7)
report("x mod 3", lambda x: x % 3, 3)
report("(x + 2) mod 6", lambda x: (x + 2) % 6, 6)
`,
      output: '2x mod 7: one-to-one yes, onto no\nx mod 3: one-to-one no, onto yes\n(x + 2) mod 6: one-to-one yes, onto yes',
    },
    tryit: [
      { prompt: '下面哪一個對應「不是」函數？',
        options: ['每個學生對到他的學號', '每個人對到他的生日', '每個人對到他的手機號碼（有人有兩支手機，有人沒有手機）', '每本書對到它的頁數'],
        answer: 2,
        why: ['每個學生恰好一個學號，是函數（而且一對一）。', '每個人恰好一個生日，是函數。很多人同一天生日，所以不是一對一，但那不影響它是函數。', '有兩支手機的人對到兩個輸出，沒有手機的人沒有輸出，兩種情況都違反「恰好一個」。', '每本書恰好一個頁數，是函數。'] },
      { prompt: '函數 f 從 5 個元素的集合對到 3 個元素的集合。下面哪一句一定對？',
        options: ['f 是一對一', 'f 不是一對一', 'f 是映成', 'f 不是映成'],
        answer: 1,
        why: ['5 個輸入只有 3 個輸出可以對，不可能每個輸入都對到不同的輸出。', '輸入比輸出多，至少有兩個輸入會撞到同一個輸出。下一頁的鴿籠原理講的就是這件事。', '不一定。5 個輸入可以全部對到同一個輸出，那樣另外兩個輸出就沒被對到。', '不一定。5 個輸入有辦法把 3 個輸出都對到。'] },
      { prompt: 'f(x) = x + 1，從整數對到整數。下面哪一個說法正確？',
        options: ['一對一，但不是映成', '映成，但不是一對一', '一對一且映成', '兩個都不是'],
        answer: 2,
        why: ['每個整數 y 都有 x = y - 1 對到它，所以是映成。', 'a + 1 = b + 1 的話 a = b，所以是一對一。', '不同的輸入加 1 之後還是不同，是一對一；每個整數 y 都被 y - 1 對到，是映成。它的反函數是「減 1」。', '兩個性質都成立。'] },
    ],
    // 沙盒：五顆鈕各換一種劃位方式，說明寫它是不是函數、是不是一對一、是不是映成
    sandbox: {
      hint: '三位客人入座。每一種坐法看兩件事：有沒有人擠同一個位子、有沒有位子空著。先猜它是一對一還是映成，再按。',
      ops: Object.entries(CASES).map(([op, c]) => ({ op, label: c.name })),
      init() { return { which: 'bijective', last: null, error: null }; },
      apply(s, op) { return { which: op, last: { op }, error: null }; },
      label(op) {
        const c = CASES[op], { isFunction, injective, surjective } = check(c);
        const size = `${c.people.length} 位客人、${c.seats.length} 個座位`;
        if (!isFunction) {
          const two = c.people.find(p => seatsOf(c, p).length > 1), none = c.people.find(p => seatsOf(c, p).length === 0);
          return `${size}：${two}被劃了兩個位子，${none}沒有位子\n每位客人要恰好一個座位，這不是函數`;
        }
        const crowded = c.seats.find(s => peopleAt(c, s).length > 1), empty = c.seats.find(s => peopleAt(c, s).length === 0);
        const one = injective ? '沒有人同座，是一對一' : `${crowded} 號有兩個人，不是一對一`;
        const onto = surjective ? '沒有空位，是映成' : `${empty} 號空著，不是映成`;
        return `${size}：${one}\n${onto}`;
      },
    },
    // 左邊一排客人、右邊一排座位，箭頭是誰坐哪裡；擠了兩個人的座位上黃色，沒人坐的畫虛線；不是函數時有問題的客人上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const c = CASES[s.which], rows = Math.max(c.people.length, c.seats.length);
      const W = 320, ROW = 42, TOP = 46, H = TOP + rows * ROW + 14, LEFT_X = 78, RIGHT_X = 242, R = 16;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const y = (list, i) => TOP + (rows - list.length) * ROW / 2 + i * ROW + R;
      svgText(svg, LEFT_X, 14, '客人', 12); svgText(svg, RIGHT_X, 14, '座位', 12); svgText(svg, W / 2, 14, c.name, 13);
      c.pairs.forEach(([person, seat], i) => {
        const y1 = y(c.people, c.people.indexOf(person)), y2 = y(c.seats, c.seats.indexOf(seat));
        const x1 = LEFT_X + R + 2, x2 = RIGHT_X - R - 5, len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
        const style = { stroke: INK, strokeWidth: 1.4, roughness: 0.8, seed: 150 + i };
        svg.append(rc.line(x1, y1, x2, y2, style));
        const wing = (side) => [x2 - ux * 9 + side * -uy * 4.5, y2 - uy * 9 + side * ux * 4.5];
        svg.append(rc.polygon([[x2, y2], wing(1), wing(-1)], { ...style, fill: INK, fillStyle: 'solid', roughness: 0.4 }));
      });
      c.people.forEach((person, i) => {
        const bad = seatsOf(c, person).length !== 1;
        svg.append(rc.circle(LEFT_X, y(c.people, i), R * 2, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: bad ? NEW : FILL, fillStyle: 'solid', seed: 160 + i }));
        svgText(svg, LEFT_X, y(c.people, i) + 1, person, 14);
      });
      c.seats.forEach((seat, i) => {
        const count = peopleAt(c, seat).length, cy = y(c.seats, i);
        const style = { stroke: INK, strokeWidth: count ? 1.4 : 1, roughness: 0.9, fill: count > 1 ? NEW : count ? FILL : '#ffffff', fillStyle: 'solid', seed: 170 + i };
        svg.append(rc.rectangle(RIGHT_X - R, cy - R, R * 2, R * 2, count ? style : { ...style, strokeLineDash: [4, 4] }));
        svgText(svg, RIGHT_X, cy + 1, String(seat), 14);
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'function', page);
})(typeof window !== 'undefined' ? window : globalThis);
