// classroom/os/race_condition.js — 作業系統小教室「競爭情況與互斥鎖」這一頁：講義內容、沙盒的純函式、兩條執行緒搶最後一張票（寫法見 classroom-handout skill）
(function (root) {
  // 每條執行緒賣票的步驟：沒有鎖是三步，有鎖多一步上鎖、寫回時一起解鎖
  const STEPS = { plain: ['read', 'check', 'write'], lock: ['acquire', 'read', 'check', 'release'] };
  const STEP_ZH = { acquire: '上鎖', read: '讀剩餘票數', check: '檢查有沒有票', write: '寫回、出票', release: '寫回、出票、解鎖' };
  const TICKETS = 1;

  const fresh = (locked) => ({ locked, tickets: TICKETS, sold: [], holder: null, threads: [{ pc: 0, seen: null, ok: null }, { pc: 0, seen: null, ok: null }], last: null, error: null });
  const stepsOf = (s) => STEPS[s.locked ? 'lock' : 'plain'];
  const allDone = (s) => s.threads.every(t => t.pc === stepsOf(s).length);
  const name = (i) => `T${i + 1}`;

  const page = {
    definition: '競爭情況是好幾條執行緒同時讀寫同一份資料，結果要看誰先誰後；互斥鎖讓同一時間只有一條執行緒能進到改這份資料的那段程式。',
    analogy: '演唱會剩最後一張票，兩個人同一秒按下購買，系統說兩個人都買到了。怎麼會？',
    summary: '兩個人都買到最後一張票，是因為「讀票數、檢查、出票」其實是三步，兩邊的三步交錯了；互斥鎖把三步綁成一整段，第二個人進來時就會看到 0 張。下次遇到「同時」發生的事，你就知道要先問：它們會不會碰到同一份資料，中間有沒有人在排隊。',
    frames: ['t1', 't2', 't1', 't2', 't1', 't2'],
    uses: [
      '搶票、搶購限量商品：同一秒有好多人按下購買，最後一張只能賣給一個人。',
      '共用的銀行帳戶：兩張提款卡同時在不同的提款機領錢，餘額要扣兩次，不能只扣一次。',
      '線上文件和資料庫：好幾個人同時改同一筆資料時，系統要讓他們排隊，免得後存的蓋掉先存的。',
      '作業系統內部：好幾顆核心同時改同一份核心資料（例如就緒佇列），也要靠鎖保護。',
    ],
    concept: [
      '競爭情況（race condition）：兩條以上的執行緒同時讀寫同一份資料，結果要看誰先誰後。賣一張票看起來是一個動作，其實是三步：讀出剩餘票數、檢查還有沒有、寫回並出票。兩條執行緒的三步交錯時，兩條都可能讀到「還剩 1 張」，最後一張就賣了兩次。',
      '臨界區間（critical section）：程式裡讀寫共用資料的那一段。要算對，同一時間只能有一條執行緒在裡面，這叫互斥（mutual exclusion）。',
      '互斥鎖（mutex）：進臨界區間之前先上鎖，出來時解鎖；鎖被別人拿著，就停在門口等。三步因此變成一整段，不會被另一條插進來。',
      '鎖有代價：等鎖的時候那條執行緒什麼都不能做，鎖住的範圍越大，大家排隊越久；拿鎖的順序沒安排好，好幾條執行緒還可能互相等對方的鎖、全部卡住，這是下一頁要講的死結。',
    ],
    traps: [
      { wrong: 'count = count + 1 只有一行，不會被打斷', right: '一行程式到了 CPU 上是好幾步：讀出、加一、寫回。任兩步中間都可能被換去跑別的執行緒。' },
      { wrong: '測了很多次都沒出錯，就代表沒有競爭情況', right: '競爭情況要剛好在某兩步之間被打斷才會發生，測一百次都對、上線後第一千次才錯是常態。要從設計上把臨界區間鎖好，不能靠測試碰運氣。' },
      { wrong: '只要把寫回的那一行鎖起來就好', right: '讀、檢查、寫回要一起包在鎖裡。只鎖寫回，兩條還是可能都先讀到 1 張、都以為還有票。' },
      { wrong: '鎖住的範圍越大越安全', right: '鎖住的範圍越大，其他執行緒排隊等得越久，開好幾條執行緒就跟一條差不多。只鎖讀寫共用資料的那段就好。' },
      { wrong: '單核心的電腦一次只跑一條執行緒，不會有競爭情況', right: '單核心也會在任兩步之間被換掉（時間片到了就換人），三步一樣會交錯。' },
      { wrong: 'Python 有 GIL，所以不用上鎖', right: 'GIL（global interpreter lock，Python 直譯器裡的一把大鎖）只保證同一時間只有一條執行緒在跑 Python 的位元碼。count += 1 會拆成好幾個位元碼，中間一樣可能被換掉。' },
    ],
    code: {
      c: {
        builtin: `#include <pthread.h>
#include <stdio.h>

static int tickets = 1000;   /* 剩餘票數：兩條執行緒共用 */
static int sold[2];          /* 各自賣出幾張 */
static pthread_mutex_t mutex = PTHREAD_MUTEX_INITIALIZER;

void *sell(void *arg) {
    int me = *(int *)arg;
    for (;;) {
        pthread_mutex_lock(&mutex);   /* 讀、檢查、寫回三步包在鎖裡 */
        if (tickets == 0) {
            pthread_mutex_unlock(&mutex);
            break;
        }
        tickets--;
        sold[me]++;
        pthread_mutex_unlock(&mutex);
    }
    return NULL;
}

int main(void) {
    pthread_t threads[2];
    int ids[2] = {0, 1};
    for (int i = 0; i < 2; i++) pthread_create(&threads[i], NULL, sell, &ids[i]);
    for (int i = 0; i < 2; i++) pthread_join(threads[i], NULL);
    printf("sold %d left %d\\n", sold[0] + sold[1], tickets);
    return 0;
}
`,
        handmade: `#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>

/* Peterson 演算法：兩條執行緒的互斥鎖。用 atomic 讀寫，讓它們照程式寫的順序發生 */
static atomic_int flag[2];   /* flag[i]：第 i 條想進臨界區間 */
static atomic_int turn;      /* 兩條都想進的時候，讓 turn 指的那條先 */
static int tickets = 1000, sold[2];

void lock(int me) {
    int other = 1 - me;
    atomic_store(&flag[me], 1);
    atomic_store(&turn, other);   /* 先禮讓對方 */
    while (atomic_load(&flag[other]) && atomic_load(&turn) == other) { }   /* 對方也想進、又輪到它，就等 */
}

void unlock(int me) {
    atomic_store(&flag[me], 0);
}

void *sell(void *arg) {
    int me = *(int *)arg;
    for (;;) {
        lock(me);
        if (tickets == 0) {
            unlock(me);
            break;
        }
        tickets--;
        sold[me]++;
        unlock(me);
    }
    return NULL;
}

int main(void) {
    pthread_t threads[2];
    int ids[2] = {0, 1};
    for (int i = 0; i < 2; i++) pthread_create(&threads[i], NULL, sell, &ids[i]);
    for (int i = 0; i < 2; i++) pthread_join(threads[i], NULL);
    printf("sold %d left %d\\n", sold[0] + sold[1], tickets);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <mutex>
#include <thread>

int tickets = 1000;   // 剩餘票數：兩條執行緒共用
int sold[2];          // 各自賣出幾張
std::mutex mutex;

void sell(int me) {
    for (;;) {
        std::lock_guard<std::mutex> guard(mutex);   // 讀、檢查、寫回三步包在鎖裡；離開這一圈自動解鎖
        if (tickets == 0) break;
        tickets--;
        sold[me]++;
    }
}

int main() {
    std::thread t1(sell, 0), t2(sell, 1);
    t1.join();
    t2.join();
    std::cout << "sold " << sold[0] + sold[1] << " left " << tickets << "\\n";
}
`,
        handmade: `#include <atomic>
#include <iostream>
#include <thread>

// Peterson 演算法：兩條執行緒的互斥鎖。std::atomic 預設的讀寫會照程式寫的順序發生
std::atomic<int> flag[2];   // flag[i]：第 i 條想進臨界區間
std::atomic<int> turn;      // 兩條都想進的時候，讓 turn 指的那條先
int tickets = 1000, sold[2];

void lock(int me) {
    int other = 1 - me;
    flag[me] = 1;
    turn = other;   // 先禮讓對方
    while (flag[other] && turn == other) { }   // 對方也想進、又輪到它，就等
}

void unlock(int me) {
    flag[me] = 0;
}

void sell(int me) {
    for (;;) {
        lock(me);
        if (tickets == 0) {
            unlock(me);
            break;
        }
        tickets--;
        sold[me]++;
        unlock(me);
    }
}

int main() {
    std::thread t1(sell, 0), t2(sell, 1);
    t1.join();
    t2.join();
    std::cout << "sold " << sold[0] + sold[1] << " left " << tickets << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    static int tickets = 1000;   // 剩餘票數：兩條執行緒共用
    static final int[] sold = new int[2];
    static final Object lock = new Object();

    static void sell(int me) {
        while (true) {
            synchronized (lock) {   // 讀、檢查、寫回三步包在鎖裡
                if (tickets == 0) return;
                tickets--;
                sold[me]++;
            }
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread t1 = new Thread(() -> sell(0)), t2 = new Thread(() -> sell(1));
        t1.start();
        t2.start();
        t1.join();
        t2.join();
        System.out.println("sold " + (sold[0] + sold[1]) + " left " + tickets);
    }
}
`,
        handmade: `import java.util.concurrent.atomic.AtomicIntegerArray;

public class Main {
    // Peterson 演算法：兩條執行緒的互斥鎖。AtomicIntegerArray 和 volatile 的讀寫會照程式寫的順序發生
    static final AtomicIntegerArray flag = new AtomicIntegerArray(2);   // flag[i]：第 i 條想進臨界區間
    static volatile int turn;   // 兩條都想進的時候，讓 turn 指的那條先
    static int tickets = 1000;
    static final int[] sold = new int[2];

    static void lock(int me) {
        int other = 1 - me;
        flag.set(me, 1);
        turn = other;   // 先禮讓對方
        while (flag.get(other) == 1 && turn == other) Thread.onSpinWait();   // 對方也想進、又輪到它，就等
    }

    static void unlock(int me) {
        flag.set(me, 0);
    }

    static void sell(int me) {
        while (true) {
            lock(me);
            if (tickets == 0) {
                unlock(me);
                return;
            }
            tickets--;
            sold[me]++;
            unlock(me);
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Thread t1 = new Thread(() -> sell(0)), t2 = new Thread(() -> sell(1));
        t1.start();
        t2.start();
        t1.join();
        t2.join();
        System.out.println("sold " + (sold[0] + sold[1]) + " left " + tickets);
    }
}
`,
      },
      python: {
        builtin: `import threading

tickets = 1000  # 剩餘票數：兩條執行緒共用
sold = [0, 0]  # 各自賣出幾張
lock = threading.Lock()


def sell(me):
    global tickets
    while True:
        with lock:  # 讀、檢查、寫回三步包在鎖裡
            if tickets == 0:
                return
            tickets -= 1
            sold[me] += 1


threads = [threading.Thread(target=sell, args=(i,)) for i in range(2)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print("sold", sum(sold), "left", tickets)
`,
        handmade: `import threading
import time

# Peterson 演算法：兩條執行緒的互斥鎖
flag = [False, False]  # flag[i]：第 i 條想進臨界區間
turn = 0  # 兩條都想進的時候，讓 turn 指的那條先
tickets = 1000
sold = [0, 0]


def lock(me):
    global turn
    other = 1 - me
    flag[me] = True
    turn = other  # 先禮讓對方
    while flag[other] and turn == other:  # 對方也想進、又輪到它，就等
        time.sleep(0)  # 等的時候讓出 CPU，對方才有機會往下走


def unlock(me):
    flag[me] = False


def sell(me):
    global tickets
    while True:
        lock(me)
        if tickets == 0:
            unlock(me)
            return
        tickets -= 1
        sold[me] += 1
        unlock(me)


threads = [threading.Thread(target=sell, args=(i,)) for i in range(2)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print("sold", sum(sold), "left", tickets)
`,
      },
      output: 'sold 1000 left 0',
    },
    // 沙盒：剩 1 張票，讀者決定 T1、T2 誰先走一步；互斥鎖開關從頭來
    sandbox: {
      ops: [{ op: 't1', label: 'T1 走一步' }, { op: 't2', label: 'T2 走一步' }, { op: 'lock', label: '互斥鎖：開／關' }],
      errors: {
        wait: '另一條執行緒拿著鎖，這條只能在門口等它寫完、把鎖放開。',
        done: '這條執行緒已經做完了，按另一條，或按「重來」。',
      },
      init() { return fresh(false); },
      apply(s, op) {
        if (op === 'lock') return fresh(!s.locked);
        const i = op === 't1' ? 0 : 1, t = s.threads[i], steps = stepsOf(s);
        if (t.pc === steps.length) return { ...s, last: null, error: 'done' };
        const step = steps[t.pc];
        if (step === 'acquire' && s.holder !== null && s.holder !== i) return { ...s, last: null, error: 'wait' };
        let { tickets, sold, holder } = s;
        const me = { ...t, pc: t.pc + 1 };
        if (step === 'acquire') holder = i;
        if (step === 'read') me.seen = tickets;
        if (step === 'check') me.ok = me.seen > 0;
        if (step === 'write' || step === 'release') {
          if (me.ok) { tickets = me.seen - 1; sold = [...sold, i]; }
          if (step === 'release') holder = null;
        }
        return { ...s, tickets, sold, holder, threads: s.threads.map((x, j) => (j === i ? me : x)), last: { i, step }, error: null };
      },
      label(op, s) {
        if (op === 'lock') return `${s.locked ? '加上' : '拿掉'}互斥鎖：從頭再來一次`;
        const { i, step } = s.last, t = s.threads[i], who = name(i);
        const sale = `剩 ${s.tickets} 張，出票給 ${who} 的客人`;
        const text = {
          acquire: `${who} 上鎖`,
          read: `${who} 讀剩餘票數：看到 ${t.seen} 張`,
          check: `${who} 檢查：${t.ok ? '還有票，準備賣' : '沒票了，不賣'}`,
          write: t.ok ? `${who} 寫回：${sale}` : `${who}：跟客人說賣完了`,
          release: t.ok ? `${who} 寫回並解鎖：${sale}` : `${who} 解鎖：跟客人說賣完了`,
        }[step];
        if (!allDone(s)) return text;
        // 結果另起一行：分格圖的圖說照換行分兩行，沙盒的說明文字裡換行只是一個空白
        const n = s.sold.length;
        return `${text}\n${n > TICKETS ? `結果：賣出 ${n} 張，最後一張賣了兩次！` : `結果：賣出 ${n} 張、剩 ${s.tickets} 張`}`;
      },
    },
    // 上方是共用的剩餘票數（剛寫過上黃色）和鎖在誰手上；下面兩欄是 T1、T2 的步驟（做完打勾、下一步加箭頭）和自己看到的票數
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 206; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const box = (x, y, w, h, hot, seed) => svg.append(rc.rectangle(x, y, w, h, { stroke: INK, fill: hot ? NEW : FILL, fillStyle: hot ? 'solid' : 'hachure', hachureGap: 5, roughness: 0.9, seed }));
      const wrote = s.last && (s.last.step === 'write' || s.last.step === 'release') && s.threads[s.last.i].ok;
      svgText(svg, 160, 11, `互斥鎖：${s.locked ? '開' : '關'}`, 12);
      box(s.locked ? 40 : 90, 22, 140, 30, wrote, 3);
      svgText(svg, s.locked ? 110 : 160, 37, `剩餘票數 ${s.tickets}`, 13);
      if (s.locked) {
        box(196, 22, 110, 30, s.holder !== null, 4);
        svgText(svg, 251, 37, s.holder === null ? '鎖：空著' : `鎖：${name(s.holder)} 拿著`, 12);
      }
      const steps = stepsOf(s);
      s.threads.forEach((t, i) => {
        const x = 12 + i * 152, cx = x + 70;
        box(x, 64, 140, 22, s.last && s.last.i === i, 10 + i);
        svgText(svg, cx, 75, name(i), 13);
        steps.forEach((step, k) => {
          const mark = k < t.pc ? '✓ ' : k === t.pc ? '▶ ' : '　';
          svgText(svg, cx, 100 + k * 18, `${mark}${STEP_ZH[step]}`, 11);
        });
        svgText(svg, cx, 106 + steps.length * 18, `看到的票數：${t.seen === null ? '—' : t.seen}`, 11);
      });
      svgText(svg, 160, 196, s.sold.length ? `出票給：${s.sold.map(i => `${name(i)} 的客人`).join('、')}` : '還沒出票', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('os', 'race_condition', page);
})(typeof window !== 'undefined' ? window : globalThis);
