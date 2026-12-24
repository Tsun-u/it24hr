// classroom/co/performance.js — 計算機組織小教室「效能與 Amdahl 定律」這一頁：講義內容、通勤時間的五種加速情境沙盒、原本與現在兩條時間長條的圖（寫法見 classroom-handout skill）
(function (root) {
  // 通勤 60 分鐘：搭車 40 分、走路 20 分。每個情境只加速其中一段；factor 是快幾倍，Infinity 是不花時間
  const PARTS = { ride: { name: '搭車', minutes: 40 }, walk: { name: '走路', minutes: 20 } };
  const TOTAL = PARTS.ride.minutes + PARTS.walk.minutes;
  const CASES = {
    ride2: { part: 'ride', factor: 2 }, ride4: { part: 'ride', factor: 4 }, ride0: { part: 'ride', factor: Infinity },
    walk2: { part: 'walk', factor: 2 }, walk0: { part: 'walk', factor: Infinity },
  };
  const caseLabel = ({ part, factor }) => `${PARTS[part].name}${factor === Infinity ? '不花時間' : `快 ${factor} 倍`}`;
  // 那個情境下兩段各幾分鐘
  function minutes(key) {
    const now = { ride: PARTS.ride.minutes, walk: PARTS.walk.minutes };
    if (key) now[CASES[key].part] /= CASES[key].factor;
    return now;
  }
  const speedup = (key) => { const now = minutes(key); return TOTAL / (now.ride + now.walk); };

  const page = {
    definition: 'Amdahl 定律（Amdahl\'s law，以提出它的電腦架構師 Gene Amdahl 命名）是一條算式：只改善系統的其中一部分時，用它算整體會快多少。',
    analogy: '你每天通勤一小時：搭車 40 分鐘，走路 20 分鐘。最近開了一條新的快線，搭車的速度快了一倍。通勤時間會變成半小時嗎？',
    summary: '不會。搭車從 40 分變成 20 分，走路的 20 分還在，一共 40 分，只快了 1.5 倍；就算搭車完全不花時間，也還有 20 分要走，最多快 3 倍。下次聽到「處理器快兩倍」或「換上八核心」，你可以先問：變快的那一段，原本佔了多少時間？',
    frames: ['ride2', 'ride4', 'ride0', 'walk2', 'walk0'],
    uses: [
      '舊電腦開機很慢，換一顆固態硬碟（SSD）通常比換處理器有感：開機的時間大部分花在從硬碟讀資料，那才是佔最多的那一段。',
      '新手機的廣告說處理器快 20%，打開 App 卻沒有快 20%：打開 App 的時間還包括讀取儲存空間和等網路，處理器在算的只是其中一段。',
      '八核心的處理器不會讓程式快八倍。程式裡總有一段只能一步一步做；假設九成的工作可以分給八個核心，整體大約快 4.7 倍，核心再多也到不了 10 倍。',
      '比較兩顆處理器不能只看時脈幾 GHz。同一支程式在不同的處理器上，要做的指令數、每道指令花幾個時脈週期都可能不一樣。',
    ],
    concept: [
      '在這門課裡，效能（performance）看的是時間：一支程式從開始到跑完要多久，越短越好。說「A 比 B 快 2 倍」，意思是 B 的時間除以 A 的時間等於 2，這個比值叫加速倍數（speedup）。',
      '處理器跑一支程式的時間由三個數字相乘：程式要做幾道指令、平均每道指令花幾個時脈週期（cycles per instruction，CPI）、一個時脈週期多長。例如 10 億道指令、CPI 是 2、時脈 2 GHz（一個週期 0.5 奈秒），就是 10 億 × 2 × 0.5 奈秒 = 1 秒。想讓程式變快，就是想辦法讓這三個數字的其中一個變小，又不讓另外兩個變大太多。',
      '只加速其中一段時，整體快多少？把時間拆成兩塊：會變快的那一塊，和不受影響的那一塊。新的時間 = 不受影響的時間 + 會變快的時間 ÷ 加速的倍數。通勤的例子：20 + 40 ÷ 2 = 40 分，整體快 60 ÷ 40 = 1.5 倍。',
      '寫成公式就是 Amdahl 定律：會變快的那一段原本佔全部的比例是 f，它快了 s 倍，整體的加速倍數 = 1 ÷ ((1 − f) + f ÷ s)。s 再大，f ÷ s 頂多變成 0，所以上限是 1 ÷ (1 − f)。搭車佔三分之二，上限就是 3 倍；走路只佔三分之一，上限是 1.5 倍。',
      '所以改善之前要先量：哪一段佔最多時間，就先改那一段。課本把這個原則叫做「讓常見的情況變快」（make the common case fast）。另外，效能還有另一種看法叫處理量（throughput），看的是單位時間做完幾件工作；伺服器比較在意它，個人裝置比較在意每一件事等多久（回應時間，response time）。',
    ],
    traps: [
      { wrong: '某一段快 2 倍，整體就快 2 倍', right: '整體快多少，要看那一段原本佔多少時間。搭車佔 60 分裡的 40 分，快 2 倍之後整體只快 1.5 倍。' },
      { wrong: '只要把一段加速到夠快，整體可以無限快', right: '沒被加速的那一段還在。上限是 1 ÷ (1 − f)：佔一成的部分就算不花時間，整體也只快 1.11 倍。' },
      { wrong: '兩個改善各快 2 倍和 3 倍，合起來快 5 倍', right: '加速倍數不能直接相加，要回到時間去算。搭車快 2 倍、走路也快 2 倍，是 20 + 10 = 30 分，整體快 2 倍。' },
      { wrong: '時脈越高的處理器一定越快', right: '執行時間 = 指令數 × CPI × 時脈週期。時脈高只代表週期短；如果每道指令要花更多週期，或同一支程式要做更多道指令，不一定比較快。' },
      { wrong: '核心數變兩倍，程式就快兩倍', right: '只有可以同時做的那一段會變快，而且程式要寫成能分工才行。不能分工的那一段，就是通勤裡的走路。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

/* 直接用時間算：原本的時間 ÷ 現在的時間。factor 是那一段快幾倍，0 代表那一段不花時間 */
double speedup(double changed, double untouched, double factor) {
    double now = untouched + (factor > 0 ? changed / factor : 0);
    return (changed + untouched) / now;
}

int main(void) {
    double ride = 40, walk = 20;  /* 搭車 40 分、走路 20 分 */
    /* 執行時間 = 指令數 × CPI ÷ 時脈頻率 */
    double cpu_time = 1e9 * 2 / 2e9;

    printf("ride x2 -> %.2f / ride x4 -> %.2f / walk x2 -> %.2f / limit -> %.2f / cpu time -> %.2f s\\n",
           speedup(ride, walk, 2), speedup(ride, walk, 4), speedup(walk, ride, 2), speedup(ride, walk, 0), cpu_time);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* Amdahl 定律：變快的那一段佔全部的 fraction，快了 factor 倍 */
double amdahl(double fraction, double factor) {
    return 1 / ((1 - fraction) + fraction / factor);
}

/* 那一段不花時間時的上限 */
double limit(double fraction) {
    return 1 / (1 - fraction);
}

int main(void) {
    double ride = 40.0 / 60, walk = 20.0 / 60;  /* 搭車、走路各佔通勤的比例 */
    double cpu_time = 1e9 * 2 / 2e9;            /* 執行時間 = 指令數 × CPI ÷ 時脈頻率 */

    printf("ride x2 -> %.2f / ride x4 -> %.2f / walk x2 -> %.2f / limit -> %.2f / cpu time -> %.2f s\\n",
           amdahl(ride, 2), amdahl(ride, 4), amdahl(walk, 2), limit(ride), cpu_time);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iomanip>
#include <iostream>

// 直接用時間算：原本的時間 ÷ 現在的時間。factor 是那一段快幾倍，0 代表那一段不花時間
double speedup(double changed, double untouched, double factor) {
    double now = untouched + (factor > 0 ? changed / factor : 0);
    return (changed + untouched) / now;
}

int main() {
    double ride = 40, walk = 20;      // 搭車 40 分、走路 20 分
    double cpu_time = 1e9 * 2 / 2e9;  // 執行時間 = 指令數 × CPI ÷ 時脈頻率

    std::cout << std::fixed << std::setprecision(2)
              << "ride x2 -> " << speedup(ride, walk, 2) << " / ride x4 -> " << speedup(ride, walk, 4)
              << " / walk x2 -> " << speedup(walk, ride, 2) << " / limit -> " << speedup(ride, walk, 0)
              << " / cpu time -> " << cpu_time << " s\\n";
}
`,
        handmade: `#include <iomanip>
#include <iostream>

// Amdahl 定律：變快的那一段佔全部的 fraction，快了 factor 倍
double amdahl(double fraction, double factor) {
    return 1 / ((1 - fraction) + fraction / factor);
}

// 那一段不花時間時的上限
double limit(double fraction) {
    return 1 / (1 - fraction);
}

int main() {
    double ride = 40.0 / 60, walk = 20.0 / 60;  // 搭車、走路各佔通勤的比例
    double cpu_time = 1e9 * 2 / 2e9;            // 執行時間 = 指令數 × CPI ÷ 時脈頻率

    std::cout << std::fixed << std::setprecision(2)
              << "ride x2 -> " << amdahl(ride, 2) << " / ride x4 -> " << amdahl(ride, 4)
              << " / walk x2 -> " << amdahl(walk, 2) << " / limit -> " << limit(ride)
              << " / cpu time -> " << cpu_time << " s\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    // 直接用時間算：原本的時間 ÷ 現在的時間。factor 是那一段快幾倍，0 代表那一段不花時間
    static double speedup(double changed, double untouched, double factor) {
        double now = untouched + (factor > 0 ? changed / factor : 0);
        return (changed + untouched) / now;
    }

    public static void main(String[] args) {
        double ride = 40, walk = 20;     // 搭車 40 分、走路 20 分
        double cpuTime = 1e9 * 2 / 2e9;  // 執行時間 = 指令數 × CPI ÷ 時脈頻率

        System.out.println(String.format("ride x2 -> %.2f / ride x4 -> %.2f / walk x2 -> %.2f / limit -> %.2f / cpu time -> %.2f s",
            speedup(ride, walk, 2), speedup(ride, walk, 4), speedup(walk, ride, 2), speedup(ride, walk, 0), cpuTime));
    }
}
`,
        handmade: `public class Main {
    // Amdahl 定律：變快的那一段佔全部的 fraction，快了 factor 倍
    static double amdahl(double fraction, double factor) {
        return 1 / ((1 - fraction) + fraction / factor);
    }

    // 那一段不花時間時的上限
    static double limit(double fraction) {
        return 1 / (1 - fraction);
    }

    public static void main(String[] args) {
        double ride = 40.0 / 60, walk = 20.0 / 60;  // 搭車、走路各佔通勤的比例
        double cpuTime = 1e9 * 2 / 2e9;             // 執行時間 = 指令數 × CPI ÷ 時脈頻率

        System.out.println(String.format("ride x2 -> %.2f / ride x4 -> %.2f / walk x2 -> %.2f / limit -> %.2f / cpu time -> %.2f s",
            amdahl(ride, 2), amdahl(ride, 4), amdahl(walk, 2), limit(ride), cpuTime));
    }
}
`,
      },
      python: {
        builtin: `def speedup(changed, untouched, factor):
    """直接用時間算：原本的時間 ÷ 現在的時間。factor 是那一段快幾倍，0 代表那一段不花時間"""
    now = untouched + (changed / factor if factor else 0)
    return (changed + untouched) / now


ride, walk = 40, 20            # 搭車 40 分、走路 20 分
cpu_time = 1e9 * 2 / 2e9       # 執行時間 = 指令數 × CPI ÷ 時脈頻率

print(f"ride x2 -> {speedup(ride, walk, 2):.2f} / ride x4 -> {speedup(ride, walk, 4):.2f} / "
      f"walk x2 -> {speedup(walk, ride, 2):.2f} / limit -> {speedup(ride, walk, 0):.2f} / cpu time -> {cpu_time:.2f} s")
`,
        handmade: `def amdahl(fraction, factor):
    """Amdahl 定律：變快的那一段佔全部的 fraction，快了 factor 倍"""
    return 1 / ((1 - fraction) + fraction / factor)


def limit(fraction):
    """那一段不花時間時的上限"""
    return 1 / (1 - fraction)


ride, walk = 40 / 60, 20 / 60  # 搭車、走路各佔通勤的比例
cpu_time = 1e9 * 2 / 2e9       # 執行時間 = 指令數 × CPI ÷ 時脈頻率

print(f"ride x2 -> {amdahl(ride, 2):.2f} / ride x4 -> {amdahl(ride, 4):.2f} / "
      f"walk x2 -> {amdahl(walk, 2):.2f} / limit -> {limit(ride):.2f} / cpu time -> {cpu_time:.2f} s")
`,
      },
      output: 'ride x2 -> 1.50 / ride x4 -> 2.00 / walk x2 -> 1.20 / limit -> 3.00 / cpu time -> 1.00 s',
    },
    // 沙盒：五種情境各一顆鈕，每種只加速其中一段；狀態只記現在是哪一種
    sandbox: {
      ops: Object.entries(CASES).map(([key, c]) => ({ op: key, label: caseLabel(c) })),
      init() { return { key: null, error: null }; },
      apply(s, op) { return { key: op, error: null }; },
      label(op, s) {
        const c = CASES[s.key], changed = PARTS[c.part], other = PARTS[c.part === 'ride' ? 'walk' : 'ride'];
        const now = minutes(s.key), total = now.ride + now.walk;
        const times = `整體快 ${TOTAL} ÷ ${total} = ${speedup(s.key)} 倍`;
        if (c.factor === Infinity) return `${caseLabel(c)}：只剩${other.name} ${other.minutes} 分\n${times}，加速${changed.name}最多就是這樣`;
        return `${caseLabel(c)}：${changed.minutes} 分變 ${now[c.part]} 分，加上${other.name} ${other.minutes} 分，一共 ${total} 分\n${times}`;
      },
    },
    // 兩條時間長條，同一個比例尺：上面原本 60 分，下面現在幾分；現在那條裡變快的那一段上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 150; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const LEFT = 20, SCALE = (W - LEFT * 2) / TOTAL, BAR = 26;
      const changedPart = s.key ? CASES[s.key].part : null;
      const bar = (y, mins, seed, highlight) => {
        let x = LEFT;
        for (const part of ['ride', 'walk']) {
          const width = mins[part] * SCALE;
          if (width > 0) {
            const fill = highlight && part === changedPart ? NEW : part === 'ride' ? FILL : '#ffffff';
            svg.append(rc.rectangle(x, y, width, BAR, { stroke: INK, fill, fillStyle: 'solid', roughness: 0.7, seed: seed + (part === 'ride' ? 0 : 1) }));
            if (width >= 44) svgText(svg, x + width / 2, y + BAR / 2, `${PARTS[part].name} ${mins[part]}`, 11);
          }
          x += width;
        }
      };
      const now = minutes(s.key), total = now.ride + now.walk;
      svgText(svg, W / 2, 12, `原本：${TOTAL} 分`, 12);
      bar(22, minutes(null), 3, false);
      svgText(svg, W / 2, 68, s.key ? `${caseLabel(CASES[s.key])}：${total} 分` : '挑一種情境，看通勤變成幾分鐘', 12);
      bar(78, now, 7, true);
      if (s.key) svgText(svg, W / 2, 124, `整體快 ${speedup(s.key)} 倍`, 13);
      svgText(svg, W / 2, 142, '黃色：變快的那一段', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('co', 'performance', page);
})(typeof window !== 'undefined' ? window : globalThis);
