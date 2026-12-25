// classroom/network/reliable.js — 計算機網路小教室「可靠傳輸：三向交握與重送」這一頁：講義內容、送四段資料可以弄丟一段的沙盒、兩邊各收到哪幾段的圖（寫法見 classroom-handout skill）
(function (root) {
  // 一共要送 4 段。sent 是每一段送出去的次數，got 是接收端手上有哪幾段
  const TOTAL = 4;
  const numbers = () => Array.from({ length: TOTAL }, (_, i) => i + 1);
  // 接收端回報的數字：照順序收齊到哪裡，下一個要的是第幾段（全部收齊就是 TOTAL + 1）
  const nextWanted = (got) => numbers().find(n => !got.includes(n)) || TOTAL + 1;
  const unsent = (s) => numbers().find(n => s.sent[n - 1] === 0) || null;
  const transmissions = (s) => s.sent.reduce((a, b) => a + b, 0);

  const page = {
    definition: '可靠傳輸（reliable data transfer）是 TCP 讓資料一段不少、順序不亂地送到的做法：先用三向交握建立連線，之後每一段都編號，對方要回報收到哪裡，沒等到回報就重送。',
    analogy: '視訊卡住的時候，畫面會糊一下再恢復。下載一個檔案，卻連一個位元組都不會少。兩個走的是同一條網路，為什麼一個會掉、一個不會？',
    review: [
      '上一頁說 TCP 保證送到，UDP 不保證。可是它們底下是同一個網路層，而網路層本身會掉封包，也可能讓後送的先到。',
      '想像你只能用一條「會掉信、順序會亂」的郵路，寄一份十頁的合約給對方，而且要確定他每一頁都收到、順序沒錯。只是把十頁丟進郵筒，你不會知道哪一頁沒到；對方少了一頁，也不知道是還在路上，還是根本沒寄。',
      { quote: '每一頁編上號碼，請對方回報收到哪裡；沒等到回報，就再寄一次。' },
    ],
    summary: '下載用的是 TCP：每一段都有編號，對方回報收到哪裡，沒回報的就重送，所以檔案一個位元組都不會少，代價是偶爾要等。視訊用的多半是 UDP：掉了就掉了，畫面糊一下繼續播。下次看到下載的進度條卡住、過一會兒又一口氣往前跳，你就知道它在做什麼：等那一段重送回來，再把後面已經到的接上去。',
    frames: ['send', 'lose', 'send', 'send', 'timeout'],
    uses: [
      '下載檔案、傳訊息、開網頁都靠它：應用程式只管把資料交給 TCP，掉了誰重送、順序怎麼排，它不用自己處理。',
      '網路不穩的時候，網頁不會缺一塊，而是變慢：缺的那一段在等重送，後面到的都先被擋著。',
      '「連線逾時」的錯誤訊息，常常就是三向交握的第一步送出去之後，一直沒等到對方的回覆。',
      '工程師用 ping 看封包掉了多少（packet loss）。掉 1% 對下載幾乎沒感覺，對視訊通話就會開始卡，因為兩邊處理掉包的方式不同。',
    ],
    concept: [
      '開始送資料之前，TCP 先建立連線，一共三步，叫三向交握（three-way handshake）。用戶端送出 SYN：「我想開始，我的編號從這裡起算。」伺服器回 SYN-ACK：「收到，我也準備好了，我的編號從這裡起算。」用戶端再回 ACK：「收到你的了。」三步走完，雙方都確認了兩件事：對方收得到我送的，我也收得到對方送的。',
      '連線建立之後，送出去的每一段資料都帶著序號（sequence number），說明這一段是整份資料的第幾個位元組開始。接收端照序號把資料排好，順序亂了也排得回來，重複收到的直接丟掉。',
      '接收端每收到資料就回一個確認（acknowledgment，簡稱 ACK），裡面的數字是「我接下來要的是哪一個」。這表示在它之前的全部都收齊了，所以叫累積確認。如果中間缺了一段，後面的雖然先到了，它回報的還是缺的那一段。',
      '傳送端每送出一段就開始計時。時間到了還沒等到這一段的確認，就當作它掉了，重送一次，這叫逾時重送（timeout retransmission）。等不到確認有兩種可能：資料在路上掉了，或是資料到了、回報掉了。傳送端分不出來，一律重送；接收端靠序號認出重複的，丟掉並再回報一次。',
      '資料送完，雙方各自送一個 FIN 說「我這邊結束了」，對方確認之後連線才關閉。',
    ],
    traps: [
      { wrong: '用了 TCP，封包就不會掉', right: '封包照樣會掉。TCP 做的是發現掉了、補送回來，所以最後收到的資料是完整的，只是多花了時間。' },
      { wrong: 'ACK 裡的數字是「我收到第幾號」', right: '它是「我接下來要的是哪一個」。回報 3，意思是 3 之前的都收齊了，請送 3。' },
      { wrong: '中間掉了一段，後面已經收到的都要丟掉、整批重來', right: '後面先到的會留著。缺的那一段補回來之後，直接跟留著的接起來，不用重送已經到的。' },
      { wrong: '傳送端重送，一定是因為對方沒收到', right: '也可能是對方收到了、回報在路上掉了。所以接收端一定要能認出重複的資料，丟掉它，再回報一次。' },
      { wrong: '三向交握是在確認對方的身分', right: '它只確認雙方互相收得到，並且講好各自的起始序號。對方是不是真的那個網站，要靠之後的 TLS 驗證。' },
    ],
    code: {
      c: {
        builtin: `#include <stdbool.h>
#include <stdio.h>

#define TOTAL 4

int main(void) {
    bool got[TOTAL + 2] = {false};  /* got[n]：接收端有沒有第 n 段 */
    bool lost_once = false;         /* 第 2 段第一次送的時候掉了 */
    int transmissions = 0;

    printf("acks:");
    /* 先照順序各送一次，再把還沒被確認的重送 */
    for (int round = 0; round < 2; round++) {
        for (int n = 1; n <= TOTAL; n++) {
            if (got[n]) continue;
            transmissions++;
            if (n == 2 && !lost_once) { lost_once = true; continue; }  /* 掉了，沒有回報 */
            got[n] = true;
            int wanted = 1;
            while (got[wanted]) wanted++;   /* 回報：照順序收齊到哪裡，下一個要哪一段 */
            printf(" %d", wanted);
        }
    }
    printf("\\nsent %d times for %d segments\\n", transmissions, TOTAL);
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define TOTAL 4

int got[TOTAL + 2];  /* 接收端手上有哪幾段：1 是有，0 是沒有 */

/* 接收端的回報：從第 1 段往後數，第一個還沒有的就是「下一個要的」 */
int next_wanted(void) {
    int n = 1;
    while (n <= TOTAL && got[n] == 1) n++;
    return n;
}

int main(void) {
    int transmissions = 0;

    printf("acks:");
    /* 第一輪：第 1、3、4 段送到，第 2 段在路上掉了 */
    for (int n = 1; n <= TOTAL; n++) {
        transmissions++;
        if (n == 2) continue;
        got[n] = 1;
        printf(" %d", next_wanted());
    }
    /* 逾時：傳送端一直沒等到第 2 段的確認，重送它 */
    transmissions++;
    got[2] = 1;
    printf(" %d", next_wanted());

    printf("\\nsent %d times for %d segments\\n", transmissions, TOTAL);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <set>

const int TOTAL = 4;

// 接收端的回報：照順序收齊到哪裡，下一個要哪一段
int next_wanted(const std::set<int> &got) {
    int n = 1;
    while (got.count(n)) n++;
    return n;
}

int main() {
    std::set<int> got;      // 接收端手上有哪幾段，std::set 會自己排好
    bool lost_once = false; // 第 2 段第一次送的時候掉了
    int transmissions = 0;

    std::cout << "acks:";
    // 先照順序各送一次，再把還沒被確認的重送
    for (int round = 0; round < 2; round++) {
        for (int n = 1; n <= TOTAL; n++) {
            if (got.count(n)) continue;
            transmissions++;
            if (n == 2 && !lost_once) { lost_once = true; continue; }  // 掉了，沒有回報
            got.insert(n);
            std::cout << ' ' << next_wanted(got);
        }
    }
    std::cout << "\\nsent " << transmissions << " times for " << TOTAL << " segments\\n";
}
`,
        handmade: `#include <iostream>

const int TOTAL = 4;
int got[TOTAL + 2];  // 接收端手上有哪幾段：1 是有，0 是沒有

// 接收端的回報：從第 1 段往後數，第一個還沒有的就是「下一個要的」
int next_wanted() {
    int n = 1;
    while (n <= TOTAL && got[n] == 1) n++;
    return n;
}

int main() {
    int transmissions = 0;

    std::cout << "acks:";
    // 第一輪：第 1、3、4 段送到，第 2 段在路上掉了
    for (int n = 1; n <= TOTAL; n++) {
        transmissions++;
        if (n == 2) continue;
        got[n] = 1;
        std::cout << ' ' << next_wanted();
    }
    // 逾時：傳送端一直沒等到第 2 段的確認，重送它
    transmissions++;
    got[2] = 1;
    std::cout << ' ' << next_wanted();

    std::cout << "\\nsent " << transmissions << " times for " << TOTAL << " segments\\n";
}
`,
      },
      java: {
        builtin: `import java.util.TreeSet;

public class Main {
    static final int TOTAL = 4;

    // 接收端的回報：照順序收齊到哪裡，下一個要哪一段
    static int nextWanted(TreeSet<Integer> got) {
        int n = 1;
        while (got.contains(n)) n++;
        return n;
    }

    public static void main(String[] args) {
        TreeSet<Integer> got = new TreeSet<>();  // 接收端手上有哪幾段，TreeSet 會自己排好
        boolean lostOnce = false;                // 第 2 段第一次送的時候掉了
        int transmissions = 0;
        StringBuilder acks = new StringBuilder("acks:");

        // 先照順序各送一次，再把還沒被確認的重送
        for (int round = 0; round < 2; round++) {
            for (int n = 1; n <= TOTAL; n++) {
                if (got.contains(n)) continue;
                transmissions++;
                if (n == 2 && !lostOnce) { lostOnce = true; continue; }  // 掉了，沒有回報
                got.add(n);
                acks.append(' ').append(nextWanted(got));
            }
        }
        System.out.println(acks);
        System.out.println("sent " + transmissions + " times for " + TOTAL + " segments");
    }
}
`,
        handmade: `public class Main {
    static final int TOTAL = 4;
    static int[] got = new int[TOTAL + 2];  // 接收端手上有哪幾段：1 是有，0 是沒有

    // 接收端的回報：從第 1 段往後數，第一個還沒有的就是「下一個要的」
    static int nextWanted() {
        int n = 1;
        while (n <= TOTAL && got[n] == 1) n++;
        return n;
    }

    public static void main(String[] args) {
        int transmissions = 0;
        StringBuilder acks = new StringBuilder("acks:");

        // 第一輪：第 1、3、4 段送到，第 2 段在路上掉了
        for (int n = 1; n <= TOTAL; n++) {
            transmissions++;
            if (n == 2) continue;
            got[n] = 1;
            acks.append(' ').append(nextWanted());
        }
        // 逾時：傳送端一直沒等到第 2 段的確認，重送它
        transmissions++;
        got[2] = 1;
        acks.append(' ').append(nextWanted());

        System.out.println(acks);
        System.out.println("sent " + transmissions + " times for " + TOTAL + " segments");
    }
}
`,
      },
      python: {
        builtin: `TOTAL = 4


def next_wanted(got):
    """接收端的回報：照順序收齊到哪裡，下一個要哪一段"""
    n = 1
    while n in got:
        n += 1
    return n


got = set()        # 接收端手上有哪幾段
lost_once = False  # 第 2 段第一次送的時候掉了
transmissions = 0
acks = []

# 先照順序各送一次，再把還沒被確認的重送
for _ in range(2):
    for n in range(1, TOTAL + 1):
        if n in got:
            continue
        transmissions += 1
        if n == 2 and not lost_once:
            lost_once = True  # 掉了，沒有回報
            continue
        got.add(n)
        acks.append(next_wanted(got))

print("acks:", *acks)
print(f"sent {transmissions} times for {TOTAL} segments")
`,
        handmade: `TOTAL = 4
got = [0] * (TOTAL + 2)  # 接收端手上有哪幾段：1 是有，0 是沒有


def next_wanted():
    """接收端的回報：從第 1 段往後數，第一個還沒有的就是「下一個要的」"""
    n = 1
    while n <= TOTAL and got[n] == 1:
        n += 1
    return n


transmissions = 0
line = "acks:"

# 第一輪：第 1、3、4 段送到，第 2 段在路上掉了
for n in range(1, TOTAL + 1):
    transmissions += 1
    if n == 2:
        continue
    got[n] = 1
    line += f" {next_wanted()}"

# 逾時：傳送端一直沒等到第 2 段的確認，重送它
transmissions += 1
got[2] = 1
line += f" {next_wanted()}"

print(line)
print(f"sent {transmissions} times for {TOTAL} segments")
`,
      },
      output: 'acks: 2 2 2 5\nsent 5 times for 4 segments',
    },
    tryit: [
      { extends: 'review',
        prompt: '十頁的合約照 TCP 的做法寄：每頁有編號，對方回報「下一個要第幾頁」。第 1 到 3 頁送到了，第 4 頁在路上掉了，第 5、6 頁先到。這時候對方的回報是？',
        options: ['下一個要第 7 頁', '下一個要第 4 頁', '收到第 6 頁', '第 4 頁掉了，請全部重寄'],
        answer: 1,
        why: ['第 7 頁之前並沒有全部收齊，中間還缺第 4 頁。', '回報的是照順序收齊到哪裡。第 1 到 3 頁齊了，所以要的是第 4 頁；第 5、6 頁先留著。', '回報的數字不是「最後收到的是哪一個」，而是「接下來要的是哪一個」。', '已經到的第 5、6 頁會留著，只需要補第 4 頁。'] },
      { prompt: '資料其實送到了，可是對方的回報（ACK）在路上掉了。接下來會發生什麼事？',
        options: ['傳送端以為沒送到，時間到了重送；接收端發現是重複的，丟掉它，再回報一次', '傳送端知道是回報掉了，所以什麼都不做', '接收端發現回報掉了，主動再送一次回報', '連線中斷，要重新三向交握'],
        answer: 0,
        why: ['傳送端分不出是資料掉了還是回報掉了，一律重送。接收端靠序號認出這一段已經有了，丟掉並再回報，兩邊就對上了。', '傳送端沒有辦法知道掉的是哪一邊，它只知道沒等到回報。', '接收端不知道自己的回報有沒有到，它要等到又收到重複的資料才會再回報。', '掉一個回報不會讓連線中斷，重送就解決了。'] },
      { prompt: '三向交握為什麼是三步，不是兩步（用戶端說「開始」、伺服器說「好」）？',
        options: ['第三步用來交換加密的鑰匙', '只有兩步的話，伺服器沒辦法確定用戶端收得到它的回覆', '第三步是送第一筆資料', '因為 TCP 的規格規定最少三個封包'],
        answer: 1,
        why: ['加密是 TLS 的工作，在三向交握之後才開始。', '兩步走完，用戶端知道來回都通；伺服器只知道「我收得到對方」。第三步是用戶端回覆伺服器，伺服器才確定自己送出去的對方也收得到。', '第三步是確認，資料是連線建立之後才送的。', '三步是因為要讓雙方各自確認來回都通，不是為了湊數。'] },
    ],
    // 沙盒：「送下一段」會送到，「下一段弄丟」送出去但沒到，「逾時重送」把接收端還缺的最前面那一段再送一次
    sandbox: {
      hint: '你是傳送端，要把 4 段資料都送到。試著讓其中一段在路上弄丟，看接收端回報什麼，再想想要重送哪一段。',
      ops: [{ op: 'send', label: '送下一段' }, { op: 'lose', label: '下一段弄丟' }, { op: 'timeout', label: '逾時重送' }],
      errors: {
        allSent: `${TOTAL} 段都送過了。有缺的按「逾時重送」，沒有就按重來。`,
        nothingLost: '送出去的都被確認了，沒有需要重送的。',
      },
      init() { return { sent: Array(TOTAL).fill(0), got: [], last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        const bump = (n) => s.sent.map((count, i) => (i === n - 1 ? count + 1 : count));
        if (op === 'timeout') {
          const missing = numbers().find(n => s.sent[n - 1] > 0 && !s.got.includes(n));
          if (!missing) return fail('nothingLost');
          return { sent: bump(missing), got: [...s.got, missing], last: { op, n: missing }, error: null };
        }
        const n = unsent(s);
        if (!n) return fail('allSent');
        return { sent: bump(n), got: op === 'send' ? [...s.got, n] : s.got, last: { op, n }, error: null };
      },
      label(op, s) {
        const n = s.last.n, wanted = nextWanted(s.got), done = wanted > TOTAL;
        const report = done ? `接收端回報：${TOTAL} 段都收齊了` : `接收端回報：下一個要第 ${wanted} 段`;
        if (op === 'lose') return `第 ${n} 段送出去，在路上掉了\n接收端沒收到，不會回報；傳送端還不知道`;
        if (op === 'timeout') return `一直沒等到第 ${n} 段的確認，重送第 ${n} 段\n${report}（先到的那幾段接上去了）`;
        const held = wanted < n ? `（第 ${n} 段先留著，前面還缺）` : '';
        return `第 ${n} 段送到\n${report}${held}`;
      },
    },
    // 上面一列是傳送端的四段：沒送過留白、送過還沒被確認上黃色、被確認了上淡色；下面一列是接收端手上有的段；中間寫接收端回報的數字
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 184, CELL = 58, LEFT = (W - CELL * TOTAL) / 2, TOP = 30, BOTTOM = 112, BOX_H = 34;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const wanted = nextWanted(s.got);
      svgText(svg, W / 2, 14, '傳送端（括號裡是送了幾次）', 12);
      svgText(svg, W / 2, BOTTOM - 10, '接收端', 12);
      numbers().forEach((n, i) => {
        const x = LEFT + i * CELL, times = s.sent[i], acked = n < wanted;
        const style = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', seed: 530 + i };
        svg.append(rc.rectangle(x + 3, TOP, CELL - 6, BOX_H, { ...style, fill: times === 0 ? '#ffffff' : acked ? FILL : NEW }));
        svgText(svg, x + CELL / 2, TOP + BOX_H / 2 + 1, times ? `${n}（${times}）` : String(n), 13);
        const has = s.got.includes(n);
        svg.append(rc.rectangle(x + 3, BOTTOM, CELL - 6, BOX_H, has ? { ...style, seed: 540 + i, fill: FILL } : { ...style, seed: 540 + i, fill: '#ffffff', strokeWidth: 1, strokeLineDash: [4, 4] }));
        if (has) svgText(svg, x + CELL / 2, BOTTOM + BOX_H / 2 + 1, String(n), 13);
      });
      svgText(svg, W / 2, 82, wanted > TOTAL ? '回報：全部收齊' : s.got.length ? `回報：下一個要第 ${wanted} 段` : '還沒有回報', 13);
      svgText(svg, W / 2, H - 10, '黃色：送出去了，還沒被確認　虛線：接收端還沒有', 11);
      return svg;
    },
  };
  // 測試拿它對沙盒和範例程式
  page.model = { nextWanted, transmissions };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'reliable', page);
})(typeof window !== 'undefined' ? window : globalThis);
