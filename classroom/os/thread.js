// classroom/os/thread.js — 作業系統小教室「執行緒 Thread」這一頁：講義內容、沙盒的純函式、行程裡的共用區與各自的堆疊（寫法見 classroom-handout skill）
(function (root) {
  const MAX_THREADS = 4, MAX_DEPTH = 4;
  const LABELS = { spawn: '新增執行緒', switch: '換下一條', call: '呼叫函式', ret: '函式回傳', write: '改共用變數', exit: '結束這條' };

  const page = {
    definition: '執行緒是行程裡實際在 CPU 上跑的一條執行路線；同一個行程可以有好幾條，共用記憶體，各自記著自己跑到哪。',
    analogy: '程式是食譜，行程是照著食譜正在煮的那一鍋，執行緒是一起顧這一鍋的廚師：鍋子和食材大家共用，每個廚師手上的食譜翻到哪一頁、砧板上切的東西，各是各的。',
    summary: '下次看到瀏覽器一邊下載檔案、一邊還能捲網頁，你就知道：那是同一鍋菜有好幾個廚師在顧，鍋子和食材共用，每個人手上的食譜翻到哪一頁，各算各的。',
    frames: ['spawn', 'call', 'switch', 'write', 'switch', 'write'],
    uses: [
      '瀏覽器一邊下載檔案，一邊還能捲網頁：下載和畫面交給不同的執行緒，下載再慢也不會讓畫面卡住。',
      '文書軟體一邊讓你打字，一邊在背景檢查拼字、定時自動存檔。',
      '遊戲同時算物理、播音效、畫畫面，各交給一條執行緒，多核心的電腦可以真的同時跑。',
      '網頁伺服器同時服務很多連線：每個連線交給一條執行緒（或從事先開好的執行緒池拿一條），比每個連線開一個行程省下很多記憶體和切換時間。',
    ],
    concept: [
      '執行緒（thread）是行程裡真正在 CPU 上跑的那一條執行路線。一個行程至少有一條，叫主執行緒，從 main 開始跑；需要同時做好幾件事時，可以再多開幾條。',
      '同一個行程裡的執行緒共用：程式碼、全域變數、heap（執行時動態配置的記憶體）、開啟的檔案。各自有自己的：程式計數器（跑到哪一行）、暫存器、堆疊（函式呼叫和區域變數放這裡）。',
      '所以多開一條執行緒比多開一個行程便宜：不用另外準備一整份記憶體，同一個行程裡的切換也比較快，要交換資料直接讀寫共用的變數就好。代價也從這裡來：大家看得到同一份資料，兩條同時改同一個變數就可能算錯，這是後面「競爭條件」那一頁要處理的。',
      '一顆核心同一時間只跑一條執行緒；多核心的電腦上，同一個行程的好幾條執行緒可以真的同時在不同核心上跑。',
    ],
    traps: [
      { wrong: '執行緒是比較小的行程，每條各有各的記憶體', right: '同一個行程的執行緒共用記憶體（全域變數、heap），各自只有自己的堆疊、程式計數器和暫存器。各有一份記憶體的是行程。' },
      { wrong: '區域變數也是所有執行緒共用的', right: '區域變數放在各自的堆疊上。好幾條執行緒呼叫同一個函式，各拿到自己的一份；共用的是全域變數和 heap 上的東西。' },
      { wrong: '執行緒開越多，程式就跑越快', right: '能同時跑的數量受核心數限制。執行緒比核心多很多時，多出來的只是輪流切換，還多了切換和互相等待的成本。' },
      { wrong: '一條執行緒當掉，只會影響它自己', right: '執行緒共用同一個行程。其中一條存取到不該碰的記憶體，讓行程當掉，其他執行緒也一起結束。彼此隔開、互不影響的是行程。' },
      { wrong: '主執行緒結束了，其他執行緒會自己跑完', right: '看語言。C 的 main 一回傳，整個行程就結束，其他執行緒跟著停；Java 和 Python 會等一般的執行緒跑完才結束（標成 daemon、只在背景幫忙的那種不等）。所以主執行緒通常用 join 等它們做完。' },
    ],
    code: {
      c: {
        builtin: `#include <pthread.h>
#include <stdio.h>

/* C 標準庫沒有執行緒（C11 的 threads.h 很多編譯器沒附），用 POSIX 的 pthread */
int results[3];   /* 全域變數：所有執行緒共用 */

void *work(void *arg) {
    int i = *(int *)arg;
    int total = 0;   /* 區域變數：放在這條執行緒自己的堆疊 */
    for (int x = i * 3 + 1; x <= i * 3 + 3; x++) total += x;
    results[i] = total;   /* 每條只寫自己那一格，不會互相蓋掉 */
    return NULL;
}

int main(void) {
    pthread_t threads[3];
    int ids[3];
    for (int i = 0; i < 3; i++) {
        ids[i] = i;
        pthread_create(&threads[i], NULL, work, &ids[i]);
    }
    for (int i = 0; i < 3; i++) pthread_join(threads[i], NULL);   /* 等三條都做完 */
    printf("%d %d %d total %d\\n", results[0], results[1], results[2], results[0] + results[1] + results[2]);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 執行緒控制區塊：每條執行緒自己的進度 */
struct TCB {
    int tid;
    int next;    /* 下一個要加的數，相當於程式計數器：做到哪 */
    int total;   /* 相當於自己堆疊上的區域變數 */
    int done;
};

int results[3];   /* 行程共用的資料 */

/* 讓這條執行緒跑一步：加一個數，加完三個就把結果寫進共用的格子 */
void step(struct TCB *t) {
    t->total += t->next;
    t->next++;
    if (t->next == t->tid * 3 + 4) {
        results[t->tid] = t->total;
        t->done = 1;
    }
}

int main(void) {
    struct TCB threads[3];
    for (int i = 0; i < 3; i++) threads[i] = (struct TCB){i, i * 3 + 1, 0, 0};
    /* 排程器：輪流讓還沒做完的執行緒各跑一步 */
    int left = 3;
    while (left > 0) {
        for (int i = 0; i < 3; i++) {
            if (threads[i].done) continue;
            step(&threads[i]);
            if (threads[i].done) left--;
        }
    }
    printf("%d %d %d total %d\\n", results[0], results[1], results[2], results[0] + results[1] + results[2]);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <thread>
#include <vector>

int results[3];   // 全域變數：所有執行緒共用

void work(int i) {
    int total = 0;   // 區域變數：放在這條執行緒自己的堆疊
    for (int x = i * 3 + 1; x <= i * 3 + 3; x++) total += x;
    results[i] = total;   // 每條只寫自己那一格，不會互相蓋掉
}

int main() {
    std::vector<std::thread> threads;
    for (int i = 0; i < 3; i++) threads.emplace_back(work, i);
    for (auto &t : threads) t.join();   // 等三條都做完
    std::cout << results[0] << " " << results[1] << " " << results[2]
              << " total " << results[0] + results[1] + results[2] << "\\n";
}
`,
        handmade: `#include <iostream>
#include <vector>

int results[3];   // 行程共用的資料

// 執行緒控制區塊：每條執行緒自己的進度
struct TCB {
    int tid;
    int next;        // 下一個要加的數，相當於程式計數器：做到哪
    int total = 0;   // 相當於自己堆疊上的區域變數
    bool done = false;

    // 跑一步：加一個數，加完三個就把結果寫進共用的格子
    void step() {
        total += next;
        next++;
        if (next == tid * 3 + 4) {
            results[tid] = total;
            done = true;
        }
    }
};

int main() {
    std::vector<TCB> threads;
    for (int i = 0; i < 3; i++) threads.push_back({i, i * 3 + 1});
    // 排程器：輪流讓還沒做完的執行緒各跑一步
    bool all_done = false;
    while (!all_done) {
        all_done = true;
        for (auto &t : threads) {
            if (t.done) continue;
            t.step();
            all_done = all_done && t.done;
        }
    }
    std::cout << results[0] << " " << results[1] << " " << results[2]
              << " total " << results[0] + results[1] + results[2] << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    static int[] results = new int[3];   // 所有執行緒共用

    static void work(int i) {
        int total = 0;   // 區域變數：放在這條執行緒自己的堆疊
        for (int x = i * 3 + 1; x <= i * 3 + 3; x++) total += x;
        results[i] = total;   // 每條只寫自己那一格，不會互相蓋掉
    }

    public static void main(String[] args) throws InterruptedException {
        Thread[] threads = new Thread[3];
        for (int i = 0; i < 3; i++) {
            int id = i;
            threads[i] = new Thread(() -> work(id));
            threads[i].start();
        }
        for (Thread t : threads) t.join();   // 等三條都做完
        System.out.println(results[0] + " " + results[1] + " " + results[2]
                + " total " + (results[0] + results[1] + results[2]));
    }
}
`,
        handmade: `public class Main {
    static int[] results = new int[3];   // 行程共用的資料

    // 執行緒控制區塊：每條執行緒自己的進度
    static class TCB {
        final int tid;
        int next;        // 下一個要加的數，相當於程式計數器：做到哪
        int total = 0;   // 相當於自己堆疊上的區域變數
        boolean done = false;

        TCB(int tid) {
            this.tid = tid;
            this.next = tid * 3 + 1;
        }

        // 跑一步：加一個數，加完三個就把結果寫進共用的格子
        void step() {
            total += next;
            next++;
            if (next == tid * 3 + 4) {
                results[tid] = total;
                done = true;
            }
        }
    }

    public static void main(String[] args) {
        TCB[] threads = {new TCB(0), new TCB(1), new TCB(2)};
        // 排程器：輪流讓還沒做完的執行緒各跑一步
        boolean allDone = false;
        while (!allDone) {
            allDone = true;
            for (TCB t : threads) {
                if (t.done) continue;
                t.step();
                allDone = allDone && t.done;
            }
        }
        System.out.println(results[0] + " " + results[1] + " " + results[2]
                + " total " + (results[0] + results[1] + results[2]));
    }
}
`,
      },
      python: {
        builtin: `import threading

results = [0, 0, 0]  # 全域變數：所有執行緒共用


def work(i):
    total = 0  # 區域變數：放在這條執行緒自己的堆疊
    for x in range(i * 3 + 1, i * 3 + 4):
        total += x
    results[i] = total  # 每條只寫自己那一格，不會互相蓋掉


threads = [threading.Thread(target=work, args=(i,)) for i in range(3)]
for t in threads:
    t.start()
for t in threads:
    t.join()  # 等三條都做完
print(*results, "total", sum(results))
`,
        handmade: `class TCB:
    """執行緒控制區塊：每條執行緒自己的進度"""

    def __init__(self, tid):
        self.tid = tid
        self.next = tid * 3 + 1  # 下一個要加的數，相當於程式計數器：做到哪
        self.total = 0  # 相當於自己堆疊上的區域變數
        self.done = False


results = [0, 0, 0]  # 行程共用的資料


def step(t):
    """讓這條執行緒跑一步：加一個數，加完三個就把結果寫進共用的格子"""
    t.total += t.next
    t.next += 1
    if t.next == t.tid * 3 + 4:
        results[t.tid] = t.total
        t.done = True


threads = [TCB(i) for i in range(3)]
# 排程器：輪流讓還沒做完的執行緒各跑一步
while not all(t.done for t in threads):
    for t in threads:
        if not t.done:
            step(t)
print(*results, "total", sum(results))
`,
      },
      output: '6 15 24 total 45',
    },
    // 沙盒：一個行程，一開始只有主執行緒 T1；正在跑的那條（running）才會呼叫函式、改共用變數、結束
    sandbox: {
      ops: Object.entries(LABELS).map(([op, label]) => ({ op, label })),
      errors: {
        full: `這裡最多放 ${MAX_THREADS} 條執行緒。`,
        alone: '只有一條執行緒，沒有別條可以換。',
        deep: `這裡的堆疊只畫 ${MAX_DEPTH} 層；真的程式遞迴太深，堆疊會滿（stack overflow）。`,
        base: '已經在最外層的函式了，沒有可以回傳的地方。',
        main: 'T1 是主執行緒，它一結束整個行程就跟著結束，其他執行緒也會被收掉。這裡先讓它留著。',
      },
      init() { return { threads: [{ id: 1, depth: 1 }], running: 0, count: 0, next: 2, last: null, error: null }; },
      apply(s, op) {
        const me = s.threads[s.running];
        const fail = (error) => ({ ...s, last: null, error });
        const withMe = (patch) => s.threads.map((t, i) => (i === s.running ? { ...t, ...patch } : t));
        const done = (patch, tid = me.id) => ({ ...s, ...patch, last: { op, tid }, error: null });
        switch (op) {
          case 'spawn':
            if (s.threads.length >= MAX_THREADS) return fail('full');
            return done({ threads: [...s.threads, { id: s.next, depth: 1 }], next: s.next + 1 }, s.next);
          case 'switch': {
            if (s.threads.length === 1) return fail('alone');
            const running = (s.running + 1) % s.threads.length;
            return done({ running }, s.threads[running].id);
          }
          case 'call':
            if (me.depth >= MAX_DEPTH) return fail('deep');
            return done({ threads: withMe({ depth: me.depth + 1 }) });
          case 'ret':
            if (me.depth === 1) return fail('base');
            return done({ threads: withMe({ depth: me.depth - 1 }) });
          case 'write':
            return done({ count: s.count + 1 });
          case 'exit': {
            if (me.id === 1) return fail('main');
            const threads = s.threads.filter((_, i) => i !== s.running);
            return done({ threads, running: s.running % threads.length });
          }
        }
        return s;
      },
      label(op, s) {
        const tid = s.last.tid, t = s.threads.find(x => x.id === tid);
        return {
          spawn: `新增執行緒 T${tid}`,
          switch: `換 T${tid} 執行`,
          call: `T${tid} 呼叫函式：自己的堆疊 ${t && t.depth} 層`,
          ret: `T${tid} 函式回傳：堆疊剩 ${t && t.depth} 層`,
          write: `T${tid} 改共用變數：count = ${s.count}`,
          exit: `T${tid} 結束`,
        }[op];
      },
    },
    // 外框是行程；上排是大家共用的（程式碼、count、heap），下排每條執行緒一欄自己的堆疊；正在跑的那條、剛改過的 count 上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, { threads, running, count, last }) {
      const W = 320, H = 214;
      const svg = svgEl(W, H); const rc = rough.svg(svg); const font = 12;
      const box = (x, y, w, h, fill, seed, solid) => svg.append(rc.rectangle(x, y, w, h,
        { stroke: INK, fill, fillStyle: solid ? 'solid' : 'hachure', hachureGap: 5, roughness: 0.9, seed }));
      svg.append(rc.rectangle(4, 4, 312, 206, { stroke: INK, strokeWidth: 1.6, roughness: 1.1, seed: 1 }));
      svgText(svg, 36, 20, '行程', font);
      // 共用區
      const changed = last && last.op === 'write';
      [['程式碼', null], [`count = ${count}`, changed], ['heap', null]].forEach(([text, hot], i) => {
        const x = 16 + i * 98;
        box(x, 30, 90, 28, hot ? NEW : FILL, 3 + i, hot);
        svgText(svg, x + 45, 44, text, font);
      });
      svgText(svg, 160, 70, '↑ 大家共用　↓ 各自的堆疊', 11);
      // 每條執行緒一欄：外框是它自己的堆疊空間，標題在上、堆疊從底下往上疊
      const colW = 74;
      threads.forEach((t, i) => {
        const x = 12 + i * (colW + 3), now = i === running;
        svg.append(rc.rectangle(x, 80, colW, 126, { stroke: INK, strokeWidth: now ? 2 : 1, roughness: 0.8, seed: 60 + t.id }));
        box(x, 80, colW, 22, now ? NEW : FILL, 20 + t.id, now);
        svgText(svg, x + colW / 2, 91, `T${t.id}${t.id === 1 ? ' main' : ''}`, font);
        for (let d = 0; d < t.depth; d++) {
          const y = 181 - d * 22;
          box(x + 6, y, colW - 12, 19, FILL, 40 + t.id * 5 + d);
          svgText(svg, x + colW / 2, y + 9.5, d === 0 ? (t.id === 1 ? 'main()' : 'run()') : `f${d}()`, font);
        }
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('os', 'thread', page);
})(typeof window !== 'undefined' ? window : globalThis);
