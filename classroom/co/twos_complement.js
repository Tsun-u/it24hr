// classroom/co/twos_complement.js — 計算機組織小教室「2 的補數」這一頁：講義內容、8 個位元的暫存器沙盒、位元與權重的圖（寫法見 classroom-handout skill）
(function (root) {
  // 8 個位元：256 種樣子。當成無號數是 0～255，當成 2 的補數是 -128～127
  const BITS = 8, SIZE = 1 << BITS, TOP = SIZE >> 1, MAX = TOP - 1;
  const WEIGHTS = [-128, 64, 32, 16, 8, 4, 2, 1];

  const bits = (value) => value.toString(2).padStart(BITS, '0');
  const signed = (value) => (value >= TOP ? value - SIZE : value);
  const changed = (before, after) => [...bits(before)].map((b, i) => b !== bits(after)[i]);

  const page = {
    definition: '2 的補數（two\'s complement）是電腦用 0 和 1 存正負整數的方法：最左邊那個位元算負的，其他位元照常相加。',
    analogy: '2014 年底，韓國歌手 PSY 的《江南 Style》音樂錄影帶，在 YouTube 上的觀看次數衝破 2,147,483,647。YouTube 說，還好他們幾個月前就把計數器換成更大的。要是當時沒換，數到 2,147,483,647 之後再多一個人按下播放，觀看次數會變成多少？',
    summary: '要是沒換，再多一次觀看，計數器會從 2,147,483,647 變成 -2,147,483,648：32 個位元裡最左邊那一個算負的，其他 31 個全部用完再加 1，就只剩它是 1。下次看到遊戲裡的數值突然變成負的、聽到有人說 2038 年問題，你就知道：數字沒有壞，是裝它的格子用完了。',
    frames: ['inc', 'neg', 'max', 'inc', 'neg'],
    uses: [
      '寫程式時查 int 能存多大，會看到 -2,147,483,648 到 2,147,483,647：負的那邊比正的多一個。32 個位元用 2 的補數存，範圍就是這樣。',
      '2038 年問題：很多系統用 32 個位元記「從 1970 年 1 月 1 日到現在過了幾秒」。這個數字在 2038 年 1 月 19 日會加到上限，下一秒變成負的，日期通常會跳回 1901 年。現在的系統多半已經換成 64 個位元。',
      '處理器裡沒有另外做一個減法器。要算 a - b，就把 b 取負數（每個位元反過來再加 1），跟 a 一起送進加法器。',
      { text: '把 8 個位元的數字放進 32 個位元的格子時，左邊多出來的位元要全部填成原本最左邊的那一個，值才不會變。這個動作叫符號延伸（sign extension），讀記憶體和處理指令裡的常數時都會用到。', see: 'instruction' },
    ],
    concept: [
      '電腦的每一格只能是 0 或 1。8 個位元排在一起有 256 種樣子，如果只存 0 和正整數（無號數，unsigned），每個位元的份量從右到左是 1、2、4、8、16、32、64、128，全部是 1 就是 255。',
      '要存負數，得從這 256 種樣子裡分一半出來。2 的補數的分法是：最左邊那個位元的份量從 128 改成 -128，其他位元不變。所以 10000000 是 -128，11111111 是 -128 + 127 = -1，能存的範圍是 -128 到 127。最左邊的位元是 1 就是負數，所以它也叫符號位元（sign bit）。',
      '為什麼 11111111 是 -1？想像汽車的里程表：0000 往回轉一格是 9999。二進位也一樣，00000000 往回一格，每一位都要借位，變成 11111111。它加 1 會進位到第 9 個位元，可是格子只有 8 個，進位被丟掉，剩下 00000000，所以它確實是「加 1 會變成 0 的那個數」。',
      '要把一個數變成它的負數，把每個位元反過來（0 變 1、1 變 0，這個動作叫反相），再加 1。例如 5 是 00000101，反過來是 11111010，加 1 是 11111011，也就是 -5。原因是一個數加上它反過來的樣子一定是 11111111（也就是 -1），所以反過來的樣子再加 1，就是原本那個數的負數。',
      '格子的範圍有限，算出來的結果超過範圍叫溢位（overflow）。127 是 01111111，再加 1 變成 10000000，照 2 的補數讀是 -128。判斷的方法：兩個正數加出負數，或兩個負數加出正數，就是溢位；一正一負相加不會溢位。',
    ],
    traps: [
      { wrong: '最左邊的位元是正負號，其他位元是數字的大小', right: '那是另一種叫符號大小（sign-magnitude）的存法。2 的補數裡最左邊的位元份量是 -128，要跟其他位元加起來：10000001 是 -128 + 1 = -127，不是 -1。' },
      { wrong: '把每個位元反過來就是負數', right: '反過來之後還要加 1。只反過來得到的是 -x - 1（那是 1 的補數）：5 反過來是 11111010，照 2 的補數讀是 -6。' },
      { wrong: '正數和負數一樣多', right: '負數多一個。8 個位元是 -128 到 127，沒有 +128；所以 -128 取負數（反過來再加 1）還是 -128。' },
      { wrong: '11111111 是 255，-1 是另一串位元', right: '同一串位元，看你說它是哪一種：當成無號數讀是 255，當成 2 的補數讀是 -1。位元本身沒有記它是哪一種，是程式宣告的型別決定怎麼讀。' },
      { wrong: '數字超過範圍，程式會停下來報錯', right: '大多數語言不會報錯。Java 的 int 會安靜地繞回負數；C 和 C++ 的有號整數溢位是未定義行為，編譯器不保證結果；Python 的整數會自動變長，不會溢位。' },
    ],
    code: {
      c: {
        builtin: `#include <stdint.h>
#include <stdio.h>

/* 從最左邊的位元開始，一個一個印出來 */
void print_bits(uint8_t value) {
    for (int i = 7; i >= 0; i--) putchar(((value >> i) & 1) ? '1' : '0');
}

int main(void) {
    /* int8_t 是 8 個位元的有號整數，編譯器用 2 的補數存 */
    int8_t five = 5, minus_five = -5, max = 127;
    /* max + 1 先用 int 算出 128，存回 8 個位元時只留最後 8 個位元 */
    int8_t wrapped = (int8_t)(max + 1);

    printf("5 -> ");
    print_bits((uint8_t)five);
    printf(" / -5 -> ");
    print_bits((uint8_t)minus_five);
    printf(" / 127 + 1 -> %d\\n", wrapped);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 把 -128～127 的整數編成 8 個位元（存在 0～255 的整數裡）：負數是「絕對值反過來，再加 1」 */
int encode(int value) {
    if (value >= 0) return value;
    int flipped = ~(-value) & 0xFF;  /* 每個位元反過來，只留 8 個位元 */
    return (flipped + 1) & 0xFF;
}

/* 把 8 個位元讀回整數：最左邊的位元份量是 -128，其他 7 個位元照常相加 */
int decode(int pattern) {
    return -128 * (pattern >> 7) + (pattern & 0x7F);
}

void print_bits(int pattern) {
    for (int i = 7; i >= 0; i--) putchar(((pattern >> i) & 1) ? '1' : '0');
}

int main(void) {
    int sum = (encode(127) + encode(1)) & 0xFF;  /* 加法器只有 8 個位元，進位丟掉 */

    printf("5 -> ");
    print_bits(encode(5));
    printf(" / -5 -> ");
    print_bits(encode(-5));
    printf(" / 127 + 1 -> %d\\n", decode(sum));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <bitset>
#include <cstdint>
#include <iostream>

// std::bitset<8> 把一個數的最後 8 個位元印成 0 和 1
std::string to_bits(std::int8_t value) {
    return std::bitset<8>(static_cast<std::uint8_t>(value)).to_string();
}

int main() {
    // int8_t 是 8 個位元的有號整數，用 2 的補數存
    std::int8_t five = 5, minus_five = -5, max = 127;
    // max + 1 先用 int 算出 128，存回 8 個位元時只留最後 8 個位元
    std::int8_t wrapped = static_cast<std::int8_t>(max + 1);

    std::cout << "5 -> " << to_bits(five) << " / -5 -> " << to_bits(minus_five)
              << " / 127 + 1 -> " << static_cast<int>(wrapped) << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>

// 把 -128～127 的整數編成 8 個位元（存在 0～255 的整數裡）：負數是「絕對值反過來，再加 1」
int encode(int value) {
    if (value >= 0) return value;
    int flipped = ~(-value) & 0xFF;  // 每個位元反過來，只留 8 個位元
    return (flipped + 1) & 0xFF;
}

// 把 8 個位元讀回整數：最左邊的位元份量是 -128，其他 7 個位元照常相加
int decode(int pattern) {
    return -128 * (pattern >> 7) + (pattern & 0x7F);
}

std::string to_bits(int pattern) {
    std::string out;
    for (int i = 7; i >= 0; i--) out += ((pattern >> i) & 1) ? '1' : '0';
    return out;
}

int main() {
    int sum = (encode(127) + encode(1)) & 0xFF;  // 加法器只有 8 個位元，進位丟掉

    std::cout << "5 -> " << to_bits(encode(5)) << " / -5 -> " << to_bits(encode(-5))
              << " / 127 + 1 -> " << decode(sum) << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    // byte 是 8 個位元的有號整數，用 2 的補數存；& 0xFF 取出它的 8 個位元再印成 0 和 1
    static String toBits(byte value) {
        String text = Integer.toBinaryString(value & 0xFF);
        return "0".repeat(8 - text.length()) + text;
    }

    public static void main(String[] args) {
        byte five = 5, minusFive = -5, max = 127;
        // max + 1 先用 int 算出 128，轉回 byte 時只留最後 8 個位元
        byte wrapped = (byte) (max + 1);

        System.out.println("5 -> " + toBits(five) + " / -5 -> " + toBits(minusFive) + " / 127 + 1 -> " + wrapped);
    }
}
`,
        handmade: `public class Main {
    // 把 -128～127 的整數編成 8 個位元（存在 0～255 的整數裡）：負數是「絕對值反過來，再加 1」
    static int encode(int value) {
        if (value >= 0) return value;
        int flipped = ~(-value) & 0xFF;  // 每個位元反過來，只留 8 個位元
        return (flipped + 1) & 0xFF;
    }

    // 把 8 個位元讀回整數：最左邊的位元份量是 -128，其他 7 個位元照常相加
    static int decode(int pattern) {
        return -128 * (pattern >> 7) + (pattern & 0x7F);
    }

    static String toBits(int pattern) {
        StringBuilder out = new StringBuilder();
        for (int i = 7; i >= 0; i--) out.append(((pattern >> i) & 1) == 1 ? '1' : '0');
        return out.toString();
    }

    public static void main(String[] args) {
        int sum = (encode(127) + encode(1)) & 0xFF;  // 加法器只有 8 個位元，進位丟掉

        System.out.println("5 -> " + toBits(encode(5)) + " / -5 -> " + toBits(encode(-5)) + " / 127 + 1 -> " + decode(sum));
    }
}
`,
      },
      python: {
        builtin: `def to_bits(value):
    """Python 的整數沒有固定的位元數：& 0xFF 取出最後 8 個位元，再用格式化印成 0 和 1"""
    return format(value & 0xFF, "08b")


def as_signed_byte(value):
    """只留 8 個位元，再照 2 的補數讀回整數"""
    return int.from_bytes(bytes([value & 0xFF]), "big", signed=True)


print(f"5 -> {to_bits(5)} / -5 -> {to_bits(-5)} / 127 + 1 -> {as_signed_byte(127 + 1)}")
`,
        handmade: `def encode(value):
    """把 -128～127 的整數編成 8 個位元（存在 0～255 的整數裡）：負數是「絕對值反過來，再加 1」"""
    if value >= 0:
        return value
    flipped = ~(-value) & 0xFF  # 每個位元反過來，只留 8 個位元
    return (flipped + 1) & 0xFF


def decode(pattern):
    """把 8 個位元讀回整數：最左邊的位元份量是 -128，其他 7 個位元照常相加"""
    return -128 * (pattern >> 7) + (pattern & 0x7F)


def to_bits(pattern):
    return "".join("1" if (pattern >> i) & 1 else "0" for i in range(7, -1, -1))


total = (encode(127) + encode(1)) & 0xFF  # 加法器只有 8 個位元，進位丟掉
print(f"5 -> {to_bits(encode(5))} / -5 -> {to_bits(encode(-5))} / 127 + 1 -> {decode(total)}")
`,
      },
      output: '5 -> 00000101 / -5 -> 11111011 / 127 + 1 -> -128',
    },
    // 沙盒：8 個位元的暫存器，從 00000000 開始。加 1、減 1 超出 8 個位元的進位或借位直接丟掉；取負數是反過來再加 1
    sandbox: {
      ops: [{ op: 'inc', label: '加 1' }, { op: 'dec', label: '減 1' }, { op: 'neg', label: '取負數' }, { op: 'max', label: '跳到 127' }],
      init() { return { value: 0, changed: Array(BITS).fill(false), last: null, error: null }; },
      apply(s, op) {
        const before = s.value;
        const flipped = (SIZE - 1) ^ before;
        const after = { inc: (before + 1) % SIZE, dec: (before + SIZE - 1) % SIZE, neg: (flipped + 1) % SIZE, max: MAX }[op];
        return { value: after, changed: changed(before, after), last: { op, before, after, flipped }, error: null };
      },
      label(op, s) {
        const { before, after, flipped } = s.last;
        const moved = `${signed(before)} → ${signed(after)}`;
        if (op === 'max') return `跳到 ${bits(after)}：${MAX}，8 個位元存得下的最大值`;
        if (op === 'neg') {
          const head = `反相 ${bits(flipped)}，加一 ${bits(after)}：${moved}`;
          return before === TOP ? `${head}\n-128 沒有對應的 +128，取負數還是它自己` : head;
        }
        const head = `${bits(before)} ${op === 'inc' ? '+' : '-'} 1 = ${bits(after)}：${moved}`;
        if (op === 'inc' && before === MAX) return `${head}\n正數加 1 卻變成負數：溢位（overflow）`;
        if (op === 'dec' && before === TOP) return `${head}\n負數減 1 卻變成正數：溢位（overflow）`;
        if (op === 'inc' && before === SIZE - 1) return `${head}\n進位到第 9 個位元，格子裝不下，丟掉`;
        if (op === 'dec' && before === 0) return `${head}\n像里程表從 0000 往回轉一格，每一位都借位`;
        return head;
      },
    },
    // 一排 8 個位元，上面是每一格的份量（最左邊是 -128），下面是同一串位元當成無號數、當成 2 的補數各是多少；這一步變了的位元上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 150; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const CELL = 34, LEFT = (W - CELL * BITS) / 2, TOP_Y = 40;
      svgText(svg, W / 2, 11, '8 個位元，上面是每一格的份量', 12);
      [...bits(s.value)].forEach((bit, i) => {
        const x = LEFT + i * CELL;
        svgText(svg, x + CELL / 2, 30, String(WEIGHTS[i]), 11);
        svg.append(rc.rectangle(x + 2, TOP_Y, CELL - 4, 36, { stroke: INK, fill: s.changed[i] ? NEW : bit === '1' ? FILL : '#ffffff', fillStyle: 'solid', roughness: 0.7, seed: 3 + i }));
        svgText(svg, x + CELL / 2, TOP_Y + 18, bit, 18);
      });
      svgText(svg, W / 2, 98, `當成無號數：${s.value}`, 13);
      svgText(svg, W / 2, 120, `當成 2 的補數：${signed(s.value)}`, 13);
      svgText(svg, W / 2, 140, '黃色：這一步變了的位元', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('co', 'twos_complement', page);
})(typeof window !== 'undefined' ? window : globalThis);
