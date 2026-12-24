// classroom/co/floating_point.js — 計算機組織小教室「浮點數」這一頁：講義內容、把一個數字拆成符號／指數／小數部分三段的沙盒、32 個位元的圖（寫法見 classroom-handout skill）
(function (root) {
  // IEEE 754 單精度：1 個位元的符號、8 個位元的指數（存的時候加 127）、23 個位元的小數部分
  const EXP_BITS = 8, FRAC_BITS = 23, BIAS = 127;
  // 沙盒只有按鈕，數字用挑的；repeat 是二進位裡一直重複的那一段（寫不完的數字才有）
  const PRESETS = {
    n575: { value: 5.75, text: '5.75' },
    nm575: { value: -5.75, text: '-5.75' },
    n01: { value: 0.1, text: '0.1', repeat: '0011' },
  };
  const LAST_STAGE = 2;

  // 存成單精度之後的三段位元，和實際存進去的值
  function fields(value) {
    const view = new DataView(new ArrayBuffer(4)); view.setFloat32(0, value);
    const all = view.getUint32(0).toString(2).padStart(32, '0');
    const exponent = all.slice(1, 1 + EXP_BITS);
    return { sign: all[0], exponent, fraction: all.slice(1 + EXP_BITS), power: parseInt(exponent, 2) - BIAS, stored: view.getFloat32(0) };
  }
  // 絕對值寫成二進位，小數最多寫 15 位；寫得完 exact 是 true
  function binary(magnitude) {
    let rest = magnitude - Math.floor(magnitude), digits = '';
    while (rest > 0 && digits.length < 15) { rest *= 2; digits += rest >= 1 ? '1' : '0'; if (rest >= 1) rest -= 1; }
    return { text: `${Math.floor(magnitude).toString(2)}${digits ? `.${digits}` : ''}`, exact: rest === 0 };
  }
  // 正規化之後的樣子：1.xxxx，寫不完的只列前 9 位
  const mantissa = (f, exact) => `1.${exact ? f.fraction.replace(/0+$/, '') : `${f.fraction.slice(0, 9)}…`}`;
  // 那個數字每個階段要用到的東西
  function facts(key) {
    const { value, text, repeat } = PRESETS[key];
    const f = fields(value), bin = binary(Math.abs(value));
    return { value, text, repeat, f, bin, mantissa: mantissa(f, bin.exact), exact: f.stored === value };
  }

  const page = {
    definition: '浮點數（floating point）是電腦存小數的方法：像科學記號一樣，拆成正負號、指數、小數三段來存。',
    analogy: '有些網頁的購物車會出現這種小計：0.30000000000000004 美元。你買的是一樣 0.1 美元和一樣 0.2 美元的東西。電腦最擅長的就是算數，這麼小的加法為什麼多出一點？',
    summary: '0.1 和 0.2 在二進位裡都寫不完，電腦各存了一個最接近的值，兩個小小的誤差加起來，剛好跟 0.3 最接近的那個值差一格，多出來的 0.00000000000000004 就露出來了。下次看到一長串 0 後面跟著一個數字，你就知道：電腦沒有算錯，是那個小數在二進位裡本來就寫不完。要比兩個小數相不相等時，改成看它們差得夠不夠小。',
    frames: ['n575', 'next', 'next', 'n01', 'next', 'next'],
    uses: [
      '網頁或 App 上偶爾出現的 29.990000000000002、0.30000000000000004：小數直接用浮點數算，沒有四捨五入就拿去顯示。',
      '跟錢有關的系統多半不用浮點數存金額，改用整數存最小的單位（1.50 美元存成 150 分），或用十進位的型別（Java 的 BigDecimal、Python 的 decimal）。',
      '3D 遊戲的角色走到離地圖原點非常遠的地方，畫面會開始抖動。浮點數的有效位數是固定的，數字越大，相鄰兩個存得下的值就隔得越開，位置只能一格一格跳。',
      '1991 年波灣戰爭期間，美軍部署的一套愛國者飛彈系統（用來在空中攔截敵方的飛彈）連續運作約 100 小時後沒有攔到來襲的飛彈。它的時鐘以 0.1 秒為單位計時，換算成秒的時候只有 24 個位元可以用，每次換算都差一點點，開機越久差越多，100 小時累積起來大約是三分之一秒，追蹤的位置就偏掉了。',
    ],
    concept: [
      '先看科學記號：602,000 可以寫成 6.02 × 10 的 5 次方。這樣寫只要記三樣東西：正負號、有效數字 6.02、指數 5。小數點的位置跟著指數移動，所以叫浮點數。',
      '電腦用的是二進位的科學記號：1.xxxx × 2 的幾次方。最通用的格式是 IEEE 754（電機電子工程師學會 IEEE 訂的第 754 號標準），單精度（C 和 Java 的 float）用 32 個位元：1 個位元的符號（sign，0 是正、1 是負）、8 個位元的指數（exponent）、23 個位元的小數部分（fraction）。倍精度（double，Python 的 float 也是它）用 64 個位元，分成 1、11、52。',
      '存的時候有兩個小設計。第一，二進位的科學記號小數點前面一定是 1（不是 1 就再移一位），既然一定是 1 就不用存，23 個位元全部拿來放小數點後面的數字。第二，指數可能是負的，存之前先加上一個固定的偏移值（bias，單精度是 127、倍精度是 1023），讓存進去的數字都不是負的。',
      '舉例：5.75 的二進位是 101.11（4 + 1 + 0.5 + 0.25）。小數點往左移 2 位，變成 1.0111 × 2 的 2 次方。符號是 0；指數 2 加 127 是 129，二進位 10000001；小數部分填 0111，後面補 0。',
      '為什麼 0.1 存不準？二進位的小數只能用 1/2、1/4、1/8…去湊。0.5、0.25、0.75 湊得剛好，0.1 湊出來是 0.000110011001100…，0011 一直重複，寫不完，就像十進位寫不完 1/3 = 0.3333…。位元有限，只能在某一位捨入，存進去的是最接近 0.1 的那個值。單精度大約有 7 位十進位的有效數字，倍精度大約 15 到 16 位。',
      '指數那一段全部是 0 或全部是 1 的時候另有用途：全部是 0 用來表示 0 和非常接近 0 的數，全部是 1 用來表示無限大和 NaN（Not a Number，例如 0 除以 0 的結果）。',
    ],
    traps: [
      { wrong: '0.1 存進電腦就是 0.1', right: '存進去的是二進位裡最接近 0.1 的值。單精度存的是 0.100000001490116…，倍精度的誤差小得多，但一樣不是剛好 0.1。' },
      { wrong: '兩個小數算出來一樣，就可以用 == 比', right: '算的過程各有各的誤差，0.1 + 0.2 == 0.3 是 false。要比的話，看兩個數的差是不是小於一個很小的範圍。' },
      { wrong: '指數那一段直接存指數', right: '存的是指數加上偏移值。單精度加 127：指數 2 存成 129，指數 -4 存成 123。' },
      { wrong: '小數部分存的是 1.0111 整串', right: '小數點前面那個 1 不存，只存後面的 0111。讀回來的時候再把 1 補上。' },
      { wrong: '浮點數只有很小的小數會不準', right: '很大的整數也會。單精度只有 24 個位元放有效數字，16,777,217 存進去會變成 16,777,216。' },
    ],
    code: {
      c: {
        builtin: `#include <stdint.h>
#include <stdio.h>
#include <string.h>

/* float 的 32 個位元照「符號、指數、小數部分」三段印出來 */
void print_fields(float value) {
    uint32_t bits;
    memcpy(&bits, &value, sizeof bits);  /* 同一塊記憶體，改當成整數讀 */
    for (int i = 31; i >= 0; i--) {
        putchar(((bits >> i) & 1) ? '1' : '0');
        if (i == 31 || i == 23) putchar(' ');
    }
}

int main(void) {
    double sum = 0.1 + 0.2;  /* double 是倍精度 */

    printf("0.1 + 0.2 == 0.3 -> %s / 5.75 -> ", sum == 0.3 ? "true" : "false");
    print_fields(5.75f);
    printf(" / 0.1 -> ");
    print_fields(0.1f);
    printf("\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>

void print_bits(long value, int width) {
    for (int i = width - 1; i >= 0; i--) putchar(((value >> i) & 1) ? '1' : '0');
}

/* 手算的步驟：正負號 → 移成 1.xxxx × 2 的幾次方 → 指數加 127 → 小數部分取 23 個位元。
   只處理一般的非零數字；0、無限大、NaN 另有規定 */
void print_fields(double value) {
    int sign = value < 0;
    double magnitude = sign ? -value : value;
    int exponent = 0;
    while (magnitude >= 2.0) { magnitude /= 2.0; exponent++; }
    while (magnitude < 1.0) { magnitude *= 2.0; exponent--; }
    /* 去掉前面的 1，剩下的乘上 2 的 23 次方再捨入成整數，就是小數部分的 23 個位元 */
    long fraction = (long)((magnitude - 1.0) * 8388608.0 + 0.5);

    print_bits(sign, 1);
    putchar(' ');
    print_bits(exponent + 127, 8);
    putchar(' ');
    print_bits(fraction, 23);
}

int main(void) {
    double sum = 0.1 + 0.2;

    printf("0.1 + 0.2 == 0.3 -> %s / 5.75 -> ", sum == 0.3 ? "true" : "false");
    print_fields(5.75);
    printf(" / 0.1 -> ");
    print_fields(0.1);
    printf("\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <bitset>
#include <cstdint>
#include <cstring>
#include <iostream>
#include <string>

// float 的 32 個位元照「符號、指數、小數部分」三段切開
std::string to_fields(float value) {
    std::uint32_t bits;
    std::memcpy(&bits, &value, sizeof bits);  // 同一塊記憶體，改當成整數讀
    std::string all = std::bitset<32>(bits).to_string();
    return all.substr(0, 1) + " " + all.substr(1, 8) + " " + all.substr(9);
}

int main() {
    double sum = 0.1 + 0.2;  // double 是倍精度

    std::cout << "0.1 + 0.2 == 0.3 -> " << (sum == 0.3 ? "true" : "false")
              << " / 5.75 -> " << to_fields(5.75f) << " / 0.1 -> " << to_fields(0.1f) << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>

std::string to_bits(long value, int width) {
    std::string out;
    for (int i = width - 1; i >= 0; i--) out += ((value >> i) & 1) ? '1' : '0';
    return out;
}

// 手算的步驟：正負號 → 移成 1.xxxx × 2 的幾次方 → 指數加 127 → 小數部分取 23 個位元。
// 只處理一般的非零數字；0、無限大、NaN 另有規定
std::string to_fields(double value) {
    int sign = value < 0;
    double magnitude = sign ? -value : value;
    int exponent = 0;
    while (magnitude >= 2.0) { magnitude /= 2.0; exponent++; }
    while (magnitude < 1.0) { magnitude *= 2.0; exponent--; }
    // 去掉前面的 1，剩下的乘上 2 的 23 次方再捨入成整數，就是小數部分的 23 個位元
    long fraction = static_cast<long>((magnitude - 1.0) * 8388608.0 + 0.5);
    return to_bits(sign, 1) + " " + to_bits(exponent + 127, 8) + " " + to_bits(fraction, 23);
}

int main() {
    double sum = 0.1 + 0.2;

    std::cout << "0.1 + 0.2 == 0.3 -> " << (sum == 0.3 ? "true" : "false")
              << " / 5.75 -> " << to_fields(5.75) << " / 0.1 -> " << to_fields(0.1) << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    // Float.floatToIntBits 把 float 的 32 個位元當成整數拿出來，再照「符號、指數、小數部分」三段切開
    static String toFields(float value) {
        String text = Integer.toBinaryString(Float.floatToIntBits(value));
        String all = "0".repeat(32 - text.length()) + text;
        return all.substring(0, 1) + " " + all.substring(1, 9) + " " + all.substring(9);
    }

    public static void main(String[] args) {
        double sum = 0.1 + 0.2;  // double 是倍精度

        System.out.println("0.1 + 0.2 == 0.3 -> " + (sum == 0.3) + " / 5.75 -> " + toFields(5.75f) + " / 0.1 -> " + toFields(0.1f));
    }
}
`,
        handmade: `public class Main {
    static String toBits(long value, int width) {
        StringBuilder out = new StringBuilder();
        for (int i = width - 1; i >= 0; i--) out.append(((value >> i) & 1) == 1 ? '1' : '0');
        return out.toString();
    }

    // 手算的步驟：正負號 → 移成 1.xxxx × 2 的幾次方 → 指數加 127 → 小數部分取 23 個位元。
    // 只處理一般的非零數字；0、無限大、NaN 另有規定
    static String toFields(double value) {
        int sign = value < 0 ? 1 : 0;
        double magnitude = Math.abs(value);
        int exponent = 0;
        while (magnitude >= 2.0) { magnitude /= 2.0; exponent++; }
        while (magnitude < 1.0) { magnitude *= 2.0; exponent--; }
        // 去掉前面的 1，剩下的乘上 2 的 23 次方再捨入成整數，就是小數部分的 23 個位元
        long fraction = (long) ((magnitude - 1.0) * 8388608.0 + 0.5);
        return toBits(sign, 1) + " " + toBits(exponent + 127, 8) + " " + toBits(fraction, 23);
    }

    public static void main(String[] args) {
        double sum = 0.1 + 0.2;

        System.out.println("0.1 + 0.2 == 0.3 -> " + (sum == 0.3) + " / 5.75 -> " + toFields(5.75) + " / 0.1 -> " + toFields(0.1));
    }
}
`,
      },
      python: {
        builtin: `import struct


def to_fields(value):
    """struct.pack(">f") 把數字存成單精度的 4 個位元組；轉成 32 個位元後照「符號、指數、小數部分」三段切開"""
    bits = format(int.from_bytes(struct.pack(">f", value), "big"), "032b")
    return f"{bits[0]} {bits[1:9]} {bits[9:]}"


total = 0.1 + 0.2  # Python 的 float 是倍精度
print(f"0.1 + 0.2 == 0.3 -> {str(total == 0.3).lower()} / 5.75 -> {to_fields(5.75)} / 0.1 -> {to_fields(0.1)}")
`,
        handmade: `def to_fields(value):
    """手算的步驟：正負號 → 移成 1.xxxx × 2 的幾次方 → 指數加 127 → 小數部分取 23 個位元。
    只處理一般的非零數字；0、無限大、NaN 另有規定"""
    sign = 1 if value < 0 else 0
    magnitude = abs(value)
    exponent = 0
    while magnitude >= 2.0:
        magnitude /= 2.0
        exponent += 1
    while magnitude < 1.0:
        magnitude *= 2.0
        exponent -= 1
    # 去掉前面的 1，剩下的乘上 2 的 23 次方再捨入成整數，就是小數部分的 23 個位元
    fraction = int((magnitude - 1.0) * 8388608.0 + 0.5)
    return f"{sign} {format(exponent + 127, '08b')} {format(fraction, '023b')}"


total = 0.1 + 0.2
print(f"0.1 + 0.2 == 0.3 -> {str(total == 0.3).lower()} / 5.75 -> {to_fields(5.75)} / 0.1 -> {to_fields(0.1)}")
`,
      },
      output: '0.1 + 0.2 == 0.3 -> false / 5.75 -> 0 10000001 01110000000000000000000 / 0.1 -> 0 01111011 10011001100110011001101',
    },
    // 沙盒：先挑一個數字（階段 0：寫成二進位），按「下一步」到階段 1（正規化、算指數）、階段 2（三段填好，看實際存進去的值）
    sandbox: {
      ops: [{ op: 'n575', label: '5.75' }, { op: 'nm575', label: '-5.75' }, { op: 'n01', label: '0.1' }, { op: 'next', label: '下一步' }],
      errors: { pick: '先挑一個數字。', done: '三段都填好了，換一個數字試試看。' },
      init() { return { key: null, stage: 0, error: null }; },
      apply(s, op) {
        if (op !== 'next') return { key: op, stage: 0, error: null };
        if (!s.key) return { ...s, error: 'pick' };
        if (s.stage === LAST_STAGE) return { ...s, error: 'done' };
        return { ...s, stage: s.stage + 1, error: null };
      },
      label(op, s) {
        if (s.error) return page.sandbox.errors[s.error];
        const { value, text, repeat, f, bin, mantissa: m, exact } = facts(s.key);
        if (s.stage === 0) {
          const head = value < 0 ? `${text} 是負數，先看 ${text.slice(1)}：二進位是 ${bin.text}` : `${text} 的二進位是 ${bin.text}`;
          return bin.exact ? head : `${head}…，${repeat} 一直重複，寫不完`;
        }
        if (s.stage === 1) {
          const move = f.power === 0 ? '小數點不用移' : `小數點往${f.power > 0 ? '左' : '右'}移 ${Math.abs(f.power)} 位`;
          return `${move}：${m} × 2 的 ${f.power} 次方\n指數 ${f.power} 加上偏移值 ${BIAS} = ${f.power + BIAS}，二進位 ${f.exponent}`;
        }
        const head = `符號 ${f.sign}（${f.sign === '0' ? '正數' : '負數'}）、指數 ${f.exponent}`;
        if (exact) return `${head}，小數部分填小數點後面的 ${m.slice(2)}、不夠 ${FRAC_BITS} 格補 0\n存進去的值剛好是 ${text}`;
        return `${head}，小數部分只有 ${FRAC_BITS} 格，後面的捨入\n存進去的值是 ${f.stored.toPrecision(15)}…，比 ${text} ${f.stored > value ? '多' : '少'}一點點`;
      },
    },
    // 32 個位元分兩排：上排符號 1 格、指數 8 格，下排小數部分 23 格。階段 1 填指數，階段 2 填符號和小數部分；這一步填的格子上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 196; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const info = s.key ? facts(s.key) : null;
      const cell = (x, y, w, bit, fill, seed, size) => {
        svg.append(rc.rectangle(x, y, w, 22, { stroke: INK, fill, fillStyle: 'solid', roughness: 0.6, seed }));
        if (bit) svgText(svg, x + w / 2, y + 11, bit, size);
      };
      svgText(svg, W / 2, 12, info ? `${info.text} 存成 32 個位元（單精度）` : '挑一個數字，看它怎麼存成 32 個位元', 12);
      if (info) svgText(svg, W / 2, 32, s.stage === 0 ? `二進位：${info.value < 0 ? '-' : ''}${info.bin.text}${info.bin.exact ? '' : '…'}` : `${info.value < 0 ? '-' : ''}${info.mantissa} × 2 的 ${info.f.power} 次方`, 13);
      const expShown = info && s.stage >= 1, restShown = info && s.stage >= 2;
      svgText(svg, 24, 54, '符號', 11); svgText(svg, 108, 54, '指數（8 格）', 11);
      cell(16, 62, 16, restShown ? info.f.sign : '', restShown ? NEW : '#ffffff', 3, 13);
      for (let i = 0; i < EXP_BITS; i++) cell(44 + i * 16, 62, 16, expShown ? info.f.exponent[i] : '', expShown ? (s.stage === 1 ? NEW : FILL) : '#ffffff', 10 + i, 13);
      if (expShown) svgText(svg, 246, 73, `${info.f.power} + ${BIAS} = ${info.f.power + BIAS}`, 12);
      svgText(svg, W / 2, 100, `小數部分（${FRAC_BITS} 格，小數點前面的 1 不存）`, 11);
      for (let i = 0; i < FRAC_BITS; i++) cell(10 + i * 13, 108, 13, restShown ? info.f.fraction[i] : '', restShown ? NEW : '#ffffff', 30 + i, 11);
      if (restShown) {
        svgText(svg, W / 2, 148, `存進去的值：${info.exact ? info.text : `${info.f.stored.toPrecision(15)}…`}`, 13);
        svgText(svg, W / 2, 166, info.exact ? '剛好存得下' : `${FRAC_BITS} 格放不完，只能存最接近的值`, 11);
      }
      svgText(svg, W / 2, 186, '黃色：這一步填的格子', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('co', 'floating_point', page);
})(typeof window !== 'undefined' ? window : globalThis);
