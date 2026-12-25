// classroom/network/congestion.js — 計算機網路小教室「流量控制與壅塞控制」這一頁：講義內容、一輪一輪調整窗口的沙盒、每一輪窗口大小的長條圖（寫法見 classroom-handout skill）
(function (root) {
  // 窗口：這一輪可以送幾段。START 是起點，THRESHOLD 是一開始的門檻，RECEIVER 是接收端說它一次收得下幾段，ROUNDS 是沙盒最多走幾輪
  const START = 1, THRESHOLD = 8, RECEIVER = 16, ROUNDS = 12;
  // 這一輪都被確認：門檻以下加倍（不超過門檻），門檻以上一輪加 1；怎麼加都不超過接收端收得下的
  const grow = (window, threshold) => Math.min(window < threshold ? Math.min(window * 2, threshold) : window + 1, RECEIVER);
  // 掉了一段：門檻改成現在的一半，窗口也退到那裡
  const halve = (window) => Math.max(Math.floor(window / 2), 1);
  // 照一串結果（'+' 都到了、'-' 掉了一段）走完，回傳每一輪的窗口和最後的門檻
  function walk(events) {
    let window = START, threshold = THRESHOLD;
    const windows = [window];
    for (const event of events) {
      if (event === '-') { threshold = halve(window); window = threshold; } else window = grow(window, threshold);
      windows.push(window);
    }
    return { windows, threshold };
  }

  const page = {
    definition: '流量控制（flow control）讓傳送端不要送得比接收端收得下的還快；壅塞控制（congestion control）讓它不要送得比中間的網路載得動的還快。TCP 兩件事都做，方法是調整「一次可以送出多少還沒被確認的資料」，這個量叫窗口。',
    analogy: '晚上八點，全家都在看影片，隔壁幾戶也是。網路變慢了，卻沒有斷，也沒有哪一台裝置被踢出去。沒有人在指揮，每一台怎麼知道自己該送慢一點？',
    review: [
      '上一頁說，資料掉了，TCP 會重送。可是還有一個問題沒有回答：一開始要送多快？',
      '想像你要把一倉庫的貨送到對面，中間那條路你看不到：不知道有幾線道，也不知道現在有多少別人的車。一次全部派出去，路塞住了，貨在半路被丟掉；一次只派一台，又慢得不得了。而且路上的車一直在變，剛剛量到的寬度，下一分鐘就不準了。',
      { quote: '先少少地送，都送到了就加快；一發現掉了，馬上退一大步。' },
    ],
    summary: '沒有人指揮，每一台裝置都是自己試出來的：都送到了就加快，一掉就退一大步。大家都照這個規則走，一條線才分得出去，不會被最貪心的那一台占滿。下次下載的速度先衝高、忽然掉一截、再慢慢爬回來，你就知道那是它在試這條路現在還載得動多少。',
    frames: ['ok', 'ok', 'ok', 'ok', 'loss', 'ok', 'ok'],
    uses: [
      '下載剛開始的那一兩秒速度是爬上去的，不是一下子就到最快：那是慢啟動，它正在試這條路。',
      '同一條 Wi-Fi 有人開始看影片，你的下載會慢下來、不會斷：兩邊各退一步，再各自慢慢加回去。',
      '手機同時開很多分頁，其中一個分頁卡住不讀資料，伺服器不會一直塞東西給它：接收端回報的窗口變小，傳送端就停下來等，這是流量控制。',
      '作業系統可以換不同的壅塞控制演算法。Linux 預設用 CUBIC，Google 的 BBR 改成量這條路的頻寬和延遲來決定送多快，不只看有沒有掉包。',
    ],
    concept: [
      'TCP 不是送一段、等確認、再送下一段，那樣太慢。它一次送出一批，這一批最多可以有多少，就是窗口（window）。窗口愈大，送得愈快。',
      '窗口受到兩邊的限制。第一個來自接收端：它每次回確認，都會附上「我的緩衝區還收得下多少」，叫接收窗口（receive window）。傳送端不會送超過這個量。這是流量控制，管的是「對方來不來得及收」。接收端回報 0，傳送端就停下來等。',
      '第二個限制來自中間的網路，可是路由器不會告訴你它還有多少空位，傳送端只能自己猜。它自己維護一個數字，叫壅塞窗口（congestion window）。實際能送的量，是接收窗口和壅塞窗口裡比較小的那一個。',
      '壅塞窗口怎麼猜？一開始很小，每一輪都順利被確認，就加倍：1、2、4、8。名字叫慢啟動（slow start），說的是它從很小開始，其實長得很快。加到一個門檻（threshold）之後，改成一輪只加 1，小心地往上試，這一段叫壅塞避免（congestion avoidance）。',
      '掉了一段，就當作路上塞住了：路由器的佇列滿了，才會把後來的封包丟掉。這時把門檻改成現在窗口的一半，窗口也退到那裡，再從那裡一輪加 1。如果嚴重到連重複的確認都收不到、只能等逾時，窗口會直接退回 1，重新慢啟動。',
      '加的時候一次加一點，退的時候一次砍一半，英文叫 AIMD（additive increase, multiplicative decrease）。這樣設計是為了公平：窗口大的人砍掉的比較多，幾輪下來，共用一條線的連線會愈來愈接近平分。',
    ],
    traps: [
      { wrong: '流量控制和壅塞控制是同一件事', right: '流量控制看的是接收端收不收得下，數字是對方回報的；壅塞控制看的是中間的網路載不載得動，數字是傳送端自己猜的。實際能送的量取兩個裡面比較小的。' },
      { wrong: '慢啟動很慢', right: '它是從很小開始，但每一輪加倍，幾輪就衝上去了。「慢」是跟一開始就全速送比。' },
      { wrong: '掉包就是線路品質不好', right: '有線網路裡，掉包多半是路由器的佇列滿了，也就是塞車。所以 TCP 把掉包當成「送太快了」的訊號。無線網路真的會因為訊號不好而掉，這時 TCP 一樣會退，速度就被冤枉地壓低。' },
      { wrong: '窗口愈大愈好，應該一開始就開到最大', right: '大家都這樣做，路由器的佇列馬上滿，掉的封包要重送，重送的又掉，整條路反而送不出東西。1986 年網際網路真的發生過這種壅塞崩潰，現在的做法就是那之後設計的。' },
      { wrong: '網路公司會告訴每一台裝置可以送多快', right: '沒有這個人。每一條連線都只看自己的資料有沒有被確認，自己加、自己退。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

#define RECEIVER 16   /* 接收端一次收得下幾段 */

static int smaller(int a, int b) { return a < b ? a : b; }

int main(void) {
    const char *events = "++++-++";  /* 每一輪的結果：+ 都被確認，- 掉了一段 */
    int window = 1, threshold = 8;

    printf("window: %d", window);
    for (size_t i = 0; i < strlen(events); i++) {
        if (events[i] == '-') {
            threshold = window / 2 > 1 ? window / 2 : 1;   /* 門檻改成一半，窗口退到那裡 */
            window = threshold;
        } else if (window < threshold) {
            window = smaller(window * 2, threshold);        /* 慢啟動：加倍，不超過門檻 */
        } else {
            window = window + 1;                            /* 壅塞避免：一輪加 1 */
        }
        window = smaller(window, RECEIVER);                 /* 不超過接收端收得下的 */
        printf(" %d", window);
    }
    printf("\\nthreshold: %d\\n", threshold);
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define RECEIVER 16   /* 接收端一次收得下幾段 */

int main(void) {
    char events[] = "++++-++";  /* 每一輪的結果：+ 都被確認，- 掉了一段 */
    int window = 1, threshold = 8;

    printf("window: %d", window);
    for (int i = 0; events[i] != '\\0'; i++) {
        if (events[i] == '-') {
            /* 掉了一段：門檻改成現在的一半（最少是 1），窗口退到門檻 */
            threshold = window / 2;
            if (threshold < 1) threshold = 1;
            window = threshold;
        } else if (window < threshold) {
            /* 慢啟動：加倍，加過頭就停在門檻 */
            window = window * 2;
            if (window > threshold) window = threshold;
        } else {
            /* 壅塞避免：一輪只加 1 */
            window = window + 1;
        }
        if (window > RECEIVER) window = RECEIVER;  /* 不超過接收端收得下的 */
        printf(" %d", window);
    }
    printf("\\nthreshold: %d\\n", threshold);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <iostream>
#include <string>

const int RECEIVER = 16;  // 接收端一次收得下幾段

int main() {
    std::string events = "++++-++";  // 每一輪的結果：+ 都被確認，- 掉了一段
    int window = 1, threshold = 8;

    std::cout << "window: " << window;
    for (char event : events) {
        if (event == '-') {
            threshold = std::max(window / 2, 1);            // 門檻改成一半，窗口退到那裡
            window = threshold;
        } else if (window < threshold) {
            window = std::min(window * 2, threshold);       // 慢啟動：加倍，不超過門檻
        } else {
            window = window + 1;                            // 壅塞避免：一輪加 1
        }
        window = std::min(window, RECEIVER);                // 不超過接收端收得下的
        std::cout << ' ' << window;
    }
    std::cout << "\\nthreshold: " << threshold << "\\n";
}
`,
        handmade: `#include <iostream>

const int RECEIVER = 16;  // 接收端一次收得下幾段

int main() {
    char events[] = "++++-++";  // 每一輪的結果：+ 都被確認，- 掉了一段
    int window = 1, threshold = 8;

    std::cout << "window: " << window;
    for (int i = 0; events[i] != '\\0'; i++) {
        if (events[i] == '-') {
            // 掉了一段：門檻改成現在的一半（最少是 1），窗口退到門檻
            threshold = window / 2;
            if (threshold < 1) threshold = 1;
            window = threshold;
        } else if (window < threshold) {
            // 慢啟動：加倍，加過頭就停在門檻
            window = window * 2;
            if (window > threshold) window = threshold;
        } else {
            // 壅塞避免：一輪只加 1
            window = window + 1;
        }
        if (window > RECEIVER) window = RECEIVER;  // 不超過接收端收得下的
        std::cout << ' ' << window;
    }
    std::cout << "\\nthreshold: " << threshold << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    static final int RECEIVER = 16;  // 接收端一次收得下幾段

    public static void main(String[] args) {
        String events = "++++-++";  // 每一輪的結果：+ 都被確認，- 掉了一段
        int window = 1, threshold = 8;
        StringBuilder line = new StringBuilder("window: " + window);

        for (char event : events.toCharArray()) {
            if (event == '-') {
                threshold = Math.max(window / 2, 1);           // 門檻改成一半，窗口退到那裡
                window = threshold;
            } else if (window < threshold) {
                window = Math.min(window * 2, threshold);      // 慢啟動：加倍，不超過門檻
            } else {
                window = window + 1;                           // 壅塞避免：一輪加 1
            }
            window = Math.min(window, RECEIVER);               // 不超過接收端收得下的
            line.append(' ').append(window);
        }
        System.out.println(line);
        System.out.println("threshold: " + threshold);
    }
}
`,
        handmade: `public class Main {
    static final int RECEIVER = 16;  // 接收端一次收得下幾段

    public static void main(String[] args) {
        char[] events = { '+', '+', '+', '+', '-', '+', '+' };  // + 都被確認，- 掉了一段
        int window = 1, threshold = 8;
        String line = "window: " + window;

        for (int i = 0; i < events.length; i++) {
            if (events[i] == '-') {
                // 掉了一段：門檻改成現在的一半（最少是 1），窗口退到門檻
                threshold = window / 2;
                if (threshold < 1) threshold = 1;
                window = threshold;
            } else if (window < threshold) {
                // 慢啟動：加倍，加過頭就停在門檻
                window = window * 2;
                if (window > threshold) window = threshold;
            } else {
                // 壅塞避免：一輪只加 1
                window = window + 1;
            }
            if (window > RECEIVER) window = RECEIVER;  // 不超過接收端收得下的
            line = line + " " + window;
        }
        System.out.println(line);
        System.out.println("threshold: " + threshold);
    }
}
`,
      },
      python: {
        builtin: `RECEIVER = 16  # 接收端一次收得下幾段

events = "++++-++"  # 每一輪的結果：+ 都被確認，- 掉了一段
window, threshold = 1, 8
windows = [window]

for event in events:
    if event == "-":
        threshold = max(window // 2, 1)        # 門檻改成一半，窗口退到那裡
        window = threshold
    elif window < threshold:
        window = min(window * 2, threshold)    # 慢啟動：加倍，不超過門檻
    else:
        window = window + 1                    # 壅塞避免：一輪加 1
    window = min(window, RECEIVER)             # 不超過接收端收得下的
    windows.append(window)

print("window:", *windows)
print("threshold:", threshold)
`,
        handmade: `RECEIVER = 16  # 接收端一次收得下幾段

events = "++++-++"  # 每一輪的結果：+ 都被確認，- 掉了一段
window = 1
threshold = 8
line = "window: " + str(window)

for event in events:
    if event == "-":
        # 掉了一段：門檻改成現在的一半（最少是 1），窗口退到門檻
        threshold = window // 2
        if threshold < 1:
            threshold = 1
        window = threshold
    elif window < threshold:
        # 慢啟動：加倍，加過頭就停在門檻
        window = window * 2
        if window > threshold:
            window = threshold
    else:
        # 壅塞避免：一輪只加 1
        window = window + 1
    if window > RECEIVER:
        window = RECEIVER  # 不超過接收端收得下的
    line += " " + str(window)

print(line)
print("threshold:", threshold)
`,
      },
      output: 'window: 1 2 4 8 9 4 5 6\nthreshold: 4',
    },
    tryit: [
      { extends: 'review',
        prompt: '你照「都送到就加快，掉了就退一大步」出貨：窗口從 1 開始，門檻是 8。前四輪都順利，第五輪掉了一箱。第六輪的窗口是多少？',
        options: ['1', '4', '8', '10'],
        answer: 1,
        why: ['只掉一箱、後面的確認還收得到時，不用退回 1；等到逾時才會。', '四輪順利之後窗口是 1 → 2 → 4 → 8 → 9。掉了一箱，門檻改成 9 的一半（取整數是 4），窗口也退到 4。', '8 是原本的門檻，掉了之後門檻要重算。', '掉了還繼續加，路只會更塞。'] },
      { prompt: '接收端回報「我還收得下 4 段」，傳送端自己猜的壅塞窗口是 10。這一輪最多送幾段？',
        options: ['10', '14', '4', '7'],
        answer: 2,
        why: ['網路載得動 10 段，可是對方只收得下 4 段，多送的會被丟掉。', '兩個是各自的上限，不是加起來。', '取比較小的那一個：對方收得下 4，就送 4。這是流量控制在管。', '不是取平均，兩個上限都不能超過。'] },
      { prompt: '兩條連線共用一條線，甲的窗口是 12，乙的窗口是 4。這時掉包了，兩邊都砍半，之後一輪各加 1。為什麼這樣走下去，兩邊會愈來愈接近？',
        options: ['因為甲被罰得比較久', '因為砍半時甲少了 6、乙只少 2，差距從 8 變成 4；加的時候兩邊一樣多，差距不變', '因為乙加得比甲快', '因為路由器會優先服務窗口小的'],
        answer: 1,
        why: ['兩邊是同時退、同時加的，沒有誰等比較久。', '每掉一次包，差距就砍半一次；中間加的時候差距不變。幾次之後就接近平分了，這就是「加的時候加一點、退的時候砍一半」的用意。', '兩邊都是一輪加 1。', '路由器不知道誰的窗口多大，它只是佇列滿了就丟。'] },
    ],
    // 沙盒：「這一輪都送到了」照規則加大窗口，「這一輪掉了一段」把門檻和窗口砍半
    sandbox: {
      hint: '你看不到這條路多寬，只知道每一輪的資料有沒有都被確認。每按一次是一輪，看窗口怎麼跟著變大、變小。',
      ops: [{ op: 'ok', label: '這一輪都送到了' }, { op: 'loss', label: '這一輪掉了一段' }],
      errors: { full: `已經走了 ${ROUNDS} 輪，圖放不下了。按重來，換一種順序試試看。` },
      init() { return { windows: [START], lost: [], threshold: THRESHOLD, last: null, error: null }; },
      apply(s, op) {
        if (s.windows.length > ROUNDS) return { ...s, last: { op }, error: 'full' };
        const before = s.windows.at(-1), round = s.windows.length - 1;
        if (op === 'loss') {
          const threshold = halve(before);
          return { windows: [...s.windows, threshold], lost: [...s.lost, round], threshold, last: { op, before, phase: 'loss' }, error: null };
        }
        const after = grow(before, s.threshold);
        const phase = before >= RECEIVER ? 'receiver' : before < s.threshold ? 'slow' : 'avoid';
        return { ...s, windows: [...s.windows, after], last: { op, before, phase }, error: null };
      },
      label(op, s) {
        const { before, phase } = s.last, after = s.windows.at(-1);
        if (phase === 'loss') return `這一輪送了 ${before} 段，掉了一段：路上可能塞住了\n門檻改成 ${s.threshold}，窗口退到 ${after}`;
        if (phase === 'receiver') return `這一輪 ${before} 段都被確認\n接收端一次只收得下 ${RECEIVER} 段，窗口停在 ${RECEIVER}`;
        if (phase === 'slow') return `這一輪 ${before} 段都被確認\n還沒到門檻 ${s.threshold}，窗口加倍：${before} → ${after}`;
        return `這一輪 ${before} 段都被確認\n已經到門檻 ${s.threshold}，一輪只加 1：${before} → ${after}`;
      },
    },
    // 每一輪一根長條，高度是那一輪的窗口；最新的一根上黃色，掉包的那一輪在長條上打叉；虛線是現在的門檻，最上面的實線是接收端收得下的量
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 196, LEFT = 30, BASE = 162, TOP = 26, STEP = (W - LEFT - 8) / (ROUNDS + 1), BAR = STEP - 5;
      const y = (window) => BASE - (window / RECEIVER) * (BASE - TOP);
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.2, roughness: 0.6 };
      svg.append(rc.line(LEFT, BASE, W - 6, BASE, { ...line, seed: 601 }));
      svg.append(rc.line(LEFT, y(RECEIVER), W - 6, y(RECEIVER), { ...line, seed: 602 }));
      svgText(svg, 14, y(RECEIVER) + 1, String(RECEIVER), 11);
      svg.append(rc.line(LEFT, y(s.threshold), W - 6, y(s.threshold), { ...line, seed: 603, strokeLineDash: [5, 4] }));
      svgText(svg, 14, y(s.threshold) + 1, String(s.threshold), 11);
      s.windows.forEach((window, i) => {
        const x = LEFT + 3 + i * STEP, top = y(window), latest = i === s.windows.length - 1;
        svg.append(rc.rectangle(x, top, BAR, BASE - top, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', fill: latest ? NEW : FILL, seed: 610 + i }));
        svgText(svg, x + BAR / 2, top - 8, String(window), 11);
        if (s.lost.includes(i)) svgText(svg, x + BAR / 2, BASE - 9, '×', 13);
      });
      svgText(svg, W / 2, 10, `實線：接收端收得下 ${RECEIVER} 段　虛線：門檻`, 11);
      svgText(svg, W / 2, H - 10, '一根是一輪的窗口　黃色：這一輪　×：這一輪掉了一段', 11);
      return svg;
    },
  };
  // 測試拿它對沙盒和範例程式
  page.model = { walk, RECEIVER };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'congestion', page);
})(typeof window !== 'undefined' ? window : globalThis);
