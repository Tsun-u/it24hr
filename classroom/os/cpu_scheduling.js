// classroom/os/cpu_scheduling.js — 作業系統小教室「CPU 排程」這一頁：講義內容、沙盒的純函式、甘特圖（寫法見 classroom-handout skill）
(function (root) {
  // 四個工作同時在第 0 格到，數字是需要的 CPU 時間（格）
  const JOBS = [['A', 6], ['B', 2], ['C', 4], ['D', 1]];
  const BURST = Object.fromEntries(JOBS);
  const QUANTUM = 2;
  const NAME = { fcfs: 'FCFS', sjf: 'SJF', rr: 'RR' };
  const COLORS = { A: '#9cc3f5', B: '#b5e3b0', C: '#f5b8c4', D: '#c9b8f5' };
  const TOTAL = JOBS.reduce((sum, [, b]) => sum + b, 0);

  // 從第 0 格開始的一個排法
  const fresh = (algo) => ({ algo, t: 0, rem: { ...BURST }, queue: JOBS.map(([n]) => n), cur: null, slice: 0, gantt: [], finish: {}, last: null, error: null });
  const allDone = (s) => Object.keys(s.finish).length === JOBS.length;
  // 跑一格：沒有人在跑就照排法挑一個；跑完一格看做完了沒、時間片用完了沒
  function step(s) {
    let { queue, cur, slice } = s;
    if (!cur) {
      cur = s.algo === 'sjf' ? queue.reduce((a, b) => (s.rem[b] < s.rem[a] ? b : a)) : queue[0];
      queue = queue.filter(x => x !== cur); slice = 0;
    }
    const rem = { ...s.rem, [cur]: s.rem[cur] - 1 }, t = s.t + 1, gantt = [...s.gantt, cur];
    const finished = rem[cur] === 0, preempted = !finished && s.algo === 'rr' && slice + 1 === QUANTUM;
    return {
      ...s, t, rem, gantt,
      finish: finished ? { ...s.finish, [cur]: t } : s.finish,
      queue: preempted ? [...queue, cur] : queue,
      cur: finished || preempted ? null : cur,
      slice: slice + 1,
      last: { who: cur, finished, preempted }, error: null,
    };
  }
  const runAll = (s) => { while (!allDone(s)) s = step(s); return s; };
  const totalWait = (s) => JOBS.reduce((sum, [n, b]) => sum + s.finish[n] - b, 0);

  const page = {
    definition: 'CPU 排程是作業系統決定「好幾個準備好的行程裡，下一個由誰用 CPU」的規則。',
    analogy: '主管、客戶、同事同時丟三件事給你：一件要 2 小時，一件 10 分鐘，一件 30 分鐘。三個人都在等你回覆，先做哪一件，大家加起來等得最少？',
    summary: '先做最短的那件，三個人加起來等得最少，這就是 SJF；可是如果你永遠只挑短的，2 小時那件會一直往後拖。下次看到電腦同時開著一堆程式還不卡，你就知道：作業系統每一刻都在做這道選擇題，只是它一秒鐘要答好幾百次。',
    frames: ['start', 'run:fcfs', 'run:sjf', 'run:rr'],
    uses: [
      '超商結帳排隊是先到先服務；有些賣場另開「少量商品快速結帳」櫃檯，讓只買一兩樣的人不用排在推滿一車的人後面，就是讓短的先做。',
      '印表機佇列：同一台印表機收到好幾份文件，照送來的順序一份一份印。',
      '電腦同時開著音樂、瀏覽器、通訊軟體都不卡：作業系統讓每個行程一次只用幾毫秒，時間到就換下一個，一圈一圈輪。',
      '伺服器排晚上要跑的批次工作時，會參考每件工作過去跑多久，讓短的先跑完、早點交出結果。',
    ],
    concept: [
      '好幾個行程都在就緒、CPU 卻只有一顆時，作業系統要決定下一個給誰用，這叫 CPU 排程（CPU scheduling），負責挑人的叫排程器（scheduler）。比較排法常看平均等待時間：每個工作在就緒佇列裡乾等了多久，加起來除以工作數。',
      '先到先服務（First-Come, First-Served，FCFS）：照到達的順序，一個做完才換下一個。最簡單，可是只要一個很長的工作排在前面，後面的短工作全部陪它等，平均等待就被拉長。',
      '最短工作優先（Shortest Job First，SJF）：每次挑剩下需要時間最短的先做。工作都已經到齊時，它讓平均等待時間最小。難處是作業系統要先知道每個工作要跑多久，實際上只能用過去的紀錄估。',
      { text: 'Round Robin（RR）：每個行程一次最多用一小段時間，叫時間片（time quantum）；時間到還沒做完，就排回佇列尾巴、換下一個。平均等待不一定最短，但沒有誰要等很久才輪到第一次，所以適合要馬上回應的互動程式。時間片太長就變回 FCFS，太短則每次換人都要內文切換，CPU 花太多時間在換人。', see: 'process' },
    ],
    traps: [
      { wrong: '先到先服務最公平，所以大家等得也最少', right: '公平的是順序，不是等待時間。長工作排第一個時，後面每個人都陪它等：這頁的四個工作，FCFS 平均等 6.5 格，SJF 只要 2.75 格。' },
      { wrong: 'Round Robin 輪得最平均，平均等待時間一定最短', right: '不一定。同一組工作，RR 平均等 5.5 格，比 SJF 的 2.75 格多。RR 換到的是沒有人要等很久才開始：它最晚開始的 D 在第 6 格，SJF 的 A 要等到第 7 格，FCFS 的 D 更要等到第 12 格。' },
      { wrong: '時間片越短越好，大家輪得越快', right: '每次換人都要一次內文切換。時間片短到跟切換的成本差不多時，CPU 大半時間在換人，沒在做事。', see: 'process' },
      { wrong: 'SJF 平均等最少，作業系統直接用它就好', right: '作業系統不知道每個行程還要跑多久，只能估；而且短工作一直進來的話，長工作可能永遠排不到。' },
      { wrong: '等待時間就是從到達到做完的整段時間', right: '從到達到做完的整段叫 turnaround time，它包含真正在跑的時間。等待時間只算在就緒佇列裡乾等的部分：大家都在第 0 格到時，等待時間＝做完的時間－需要的時間。' },
    ],
    complexity: [['FCFS 選下一個（佇列拿頭）', 'O(1)'], ['SJF 選下一個（用堆積）', 'O(log n)'], ['RR 選下一個、放回隊尾', 'O(1)']],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define N 4
static const int BURSTS[N] = {6, 2, 4, 1};   /* A、B、C、D 同時到，需要的 CPU 時間 */

/* 先到先服務：照順序一個做完再換下一個，每個工作開始前等了多久就加進去 */
int fcfs(const int *bursts, int n) {
    int t = 0, wait = 0;
    for (int i = 0; i < n; i++) {
        wait += t;
        t += bursts[i];
    }
    return wait;
}

int by_burst(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}

/* 最短工作優先：大家同時到，用標準庫的 qsort 由短排到長，再照順序做 */
int sjf(const int *bursts, int n) {
    int sorted[N];
    memcpy(sorted, bursts, sizeof sorted);
    qsort(sorted, n, sizeof sorted[0], by_burst);
    return fcfs(sorted, n);
}

/* Round Robin：C 沒有內建的佇列，用陣列加頭尾索引排隊；一次最多跑 quantum 格，沒做完就排回隊尾 */
int rr(const int *bursts, int n, int quantum) {
    int queue[64], left[N], head = 0, tail = 0, t = 0, wait = 0;
    for (int i = 0; i < n; i++) {
        left[i] = bursts[i];
        queue[tail++] = i;
    }
    while (head < tail) {
        int i = queue[head++];
        int run = left[i] < quantum ? left[i] : quantum;
        t += run;
        left[i] -= run;
        if (left[i] > 0) queue[tail++] = i;
        else wait += t - bursts[i];   /* 等待＝做完的時間－需要的時間 */
    }
    return wait;
}

int main(void) {
    printf("FCFS %d SJF %d RR %d\\n", fcfs(BURSTS, N), sjf(BURSTS, N), rr(BURSTS, N, 2));
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define N 4
static const int BURSTS[N] = {6, 2, 4, 1};   /* A、B、C、D 同時到，需要的 CPU 時間 */

int fcfs(const int *bursts, int n) {
    int t = 0, wait = 0;
    for (int i = 0; i < n; i++) {
        wait += t;
        t += bursts[i];
    }
    return wait;
}

/* 最短工作優先：每次從還沒做的工作裡，自己找需要時間最短的 */
int sjf(const int *bursts, int n) {
    int done[N] = {0}, t = 0, wait = 0;
    for (int k = 0; k < n; k++) {
        int pick = -1;
        for (int i = 0; i < n; i++)
            if (!done[i] && (pick == -1 || bursts[i] < bursts[pick])) pick = i;
        wait += t;
        t += bursts[pick];
        done[pick] = 1;
    }
    return wait;
}

/* Round Robin：大家同時到、沒有新工作進來時，排回隊尾就等於照順序一圈一圈輪 */
int rr(const int *bursts, int n, int quantum) {
    int left[N], remaining = n, t = 0, wait = 0;
    for (int i = 0; i < n; i++) left[i] = bursts[i];
    while (remaining > 0) {
        for (int i = 0; i < n; i++) {
            if (left[i] == 0) continue;
            int run = left[i] < quantum ? left[i] : quantum;
            t += run;
            left[i] -= run;
            if (left[i] == 0) {
                wait += t - bursts[i];
                remaining--;
            }
        }
    }
    return wait;
}

int main(void) {
    printf("FCFS %d SJF %d RR %d\\n", fcfs(BURSTS, N), sjf(BURSTS, N), rr(BURSTS, N, 2));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <iostream>
#include <queue>
#include <vector>

const std::vector<int> BURSTS = {6, 2, 4, 1};   // A、B、C、D 同時到，需要的 CPU 時間

// 先到先服務：照順序一個做完再換下一個，每個工作開始前等了多久就加進去
int fcfs(const std::vector<int> &bursts) {
    int t = 0, wait = 0;
    for (int b : bursts) {
        wait += t;
        t += b;
    }
    return wait;
}

// 最短工作優先：大家同時到，由短排到長再照順序做
int sjf(std::vector<int> bursts) {
    std::sort(bursts.begin(), bursts.end());
    return fcfs(bursts);
}

// Round Robin：一次最多跑 quantum 格，沒做完就排回隊尾
int rr(const std::vector<int> &bursts, int quantum) {
    std::vector<int> left = bursts;
    std::queue<int> ready;
    for (int i = 0; i < static_cast<int>(bursts.size()); i++) ready.push(i);
    int t = 0, wait = 0;
    while (!ready.empty()) {
        int i = ready.front();
        ready.pop();
        int run = std::min(quantum, left[i]);
        t += run;
        left[i] -= run;
        if (left[i] > 0) ready.push(i);
        else wait += t - bursts[i];   // 等待＝做完的時間－需要的時間
    }
    return wait;
}

int main() {
    std::cout << "FCFS " << fcfs(BURSTS) << " SJF " << sjf(BURSTS) << " RR " << rr(BURSTS, 2) << "\\n";
}
`,
        handmade: `#include <iostream>

const int N = 4;
const int BURSTS[N] = {6, 2, 4, 1};   // A、B、C、D 同時到，需要的 CPU 時間

int fcfs(const int *bursts, int n) {
    int t = 0, wait = 0;
    for (int i = 0; i < n; i++) {
        wait += t;
        t += bursts[i];
    }
    return wait;
}

// 最短工作優先：每次從還沒做的工作裡，自己找需要時間最短的
int sjf(const int *bursts, int n) {
    bool done[N] = {};
    int t = 0, wait = 0;
    for (int k = 0; k < n; k++) {
        int pick = -1;
        for (int i = 0; i < n; i++)
            if (!done[i] && (pick == -1 || bursts[i] < bursts[pick])) pick = i;
        wait += t;
        t += bursts[pick];
        done[pick] = true;
    }
    return wait;
}

// Round Robin：大家同時到、沒有新工作進來時，排回隊尾就等於照順序一圈一圈輪
int rr(const int *bursts, int n, int quantum) {
    int left[N], remaining = n, t = 0, wait = 0;
    for (int i = 0; i < n; i++) left[i] = bursts[i];
    while (remaining > 0) {
        for (int i = 0; i < n; i++) {
            if (left[i] == 0) continue;
            int run = left[i] < quantum ? left[i] : quantum;
            t += run;
            left[i] -= run;
            if (left[i] == 0) {
                wait += t - bursts[i];
                remaining--;
            }
        }
    }
    return wait;
}

int main() {
    std::cout << "FCFS " << fcfs(BURSTS, N) << " SJF " << sjf(BURSTS, N) << " RR " << rr(BURSTS, N, 2) << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.ArrayDeque;
import java.util.Arrays;

public class Main {
    static final int[] BURSTS = {6, 2, 4, 1};   // A、B、C、D 同時到，需要的 CPU 時間

    // 先到先服務：照順序一個做完再換下一個，每個工作開始前等了多久就加進去
    static int fcfs(int[] bursts) {
        int t = 0, wait = 0;
        for (int b : bursts) {
            wait += t;
            t += b;
        }
        return wait;
    }

    // 最短工作優先：大家同時到，由短排到長再照順序做
    static int sjf(int[] bursts) {
        int[] sorted = bursts.clone();
        Arrays.sort(sorted);
        return fcfs(sorted);
    }

    // Round Robin：一次最多跑 quantum 格，沒做完就排回隊尾
    static int rr(int[] bursts, int quantum) {
        int[] left = bursts.clone();
        ArrayDeque<Integer> ready = new ArrayDeque<>();
        for (int i = 0; i < bursts.length; i++) ready.add(i);
        int t = 0, wait = 0;
        while (!ready.isEmpty()) {
            int i = ready.poll();
            int run = Math.min(quantum, left[i]);
            t += run;
            left[i] -= run;
            if (left[i] > 0) ready.add(i);
            else wait += t - bursts[i];   // 等待＝做完的時間－需要的時間
        }
        return wait;
    }

    public static void main(String[] args) {
        System.out.println("FCFS " + fcfs(BURSTS) + " SJF " + sjf(BURSTS) + " RR " + rr(BURSTS, 2));
    }
}
`,
        handmade: `public class Main {
    static final int[] BURSTS = {6, 2, 4, 1};   // A、B、C、D 同時到，需要的 CPU 時間

    static int fcfs(int[] bursts) {
        int t = 0, wait = 0;
        for (int b : bursts) {
            wait += t;
            t += b;
        }
        return wait;
    }

    // 最短工作優先：每次從還沒做的工作裡，自己找需要時間最短的
    static int sjf(int[] bursts) {
        boolean[] done = new boolean[bursts.length];
        int t = 0, wait = 0;
        for (int k = 0; k < bursts.length; k++) {
            int pick = -1;
            for (int i = 0; i < bursts.length; i++)
                if (!done[i] && (pick == -1 || bursts[i] < bursts[pick])) pick = i;
            wait += t;
            t += bursts[pick];
            done[pick] = true;
        }
        return wait;
    }

    // Round Robin：大家同時到、沒有新工作進來時，排回隊尾就等於照順序一圈一圈輪
    static int rr(int[] bursts, int quantum) {
        int[] left = bursts.clone();
        int remaining = bursts.length, t = 0, wait = 0;
        while (remaining > 0) {
            for (int i = 0; i < left.length; i++) {
                if (left[i] == 0) continue;
                int run = Math.min(quantum, left[i]);
                t += run;
                left[i] -= run;
                if (left[i] == 0) {
                    wait += t - bursts[i];
                    remaining--;
                }
            }
        }
        return wait;
    }

    public static void main(String[] args) {
        System.out.println("FCFS " + fcfs(BURSTS) + " SJF " + sjf(BURSTS) + " RR " + rr(BURSTS, 2));
    }
}
`,
      },
      python: {
        builtin: `from collections import deque

BURSTS = [6, 2, 4, 1]  # A、B、C、D 同時到，需要的 CPU 時間


def fcfs(bursts):
    """先到先服務：照順序一個做完再換下一個，每個工作開始前等了多久就加進去"""
    t = wait = 0
    for b in bursts:
        wait += t
        t += b
    return wait


def sjf(bursts):
    """最短工作優先：大家同時到，由短排到長再照順序做"""
    return fcfs(sorted(bursts))


def rr(bursts, quantum):
    """Round Robin：一次最多跑 quantum 格，沒做完就排回隊尾"""
    left = bursts[:]
    ready = deque(range(len(bursts)))
    t = wait = 0
    while ready:
        i = ready.popleft()
        run = min(quantum, left[i])
        t += run
        left[i] -= run
        if left[i] > 0:
            ready.append(i)
        else:
            wait += t - bursts[i]  # 等待＝做完的時間－需要的時間
    return wait


print("FCFS", fcfs(BURSTS), "SJF", sjf(BURSTS), "RR", rr(BURSTS, 2))
`,
        handmade: `BURSTS = [6, 2, 4, 1]  # A、B、C、D 同時到，需要的 CPU 時間


def fcfs(bursts):
    t = wait = 0
    for b in bursts:
        wait += t
        t += b
    return wait


def sjf(bursts):
    """最短工作優先：每次從還沒做的工作裡，自己找需要時間最短的"""
    done = [False] * len(bursts)
    t = wait = 0
    for _ in bursts:
        pick = -1
        for i, b in enumerate(bursts):
            if not done[i] and (pick == -1 or b < bursts[pick]):
                pick = i
        wait += t
        t += bursts[pick]
        done[pick] = True
    return wait


def rr(bursts, quantum):
    """Round Robin：大家同時到、沒有新工作進來時，排回隊尾就等於照順序一圈一圈輪"""
    left = bursts[:]
    t = wait = 0
    while any(left):
        for i in range(len(left)):
            if left[i] == 0:
                continue
            run = min(quantum, left[i])
            t += run
            left[i] -= run
            if left[i] == 0:
                wait += t - bursts[i]
    return wait


print("FCFS", fcfs(BURSTS), "SJF", sjf(BURSTS), "RR", rr(BURSTS, 2))
`,
      },
      output: 'FCFS 26 SJF 11 RR 22',
    },
    // 沙盒：三顆鈕換排法（從第 0 格重來）、跑一格、跑到完；start、run:<排法> 只給分格圖用
    sandbox: {
      ops: [{ op: 'fcfs', label: 'FCFS' }, { op: 'sjf', label: 'SJF' }, { op: 'rr', label: `RR（時間片 ${QUANTUM}）` }, { op: 'tick', label: '跑一格' }, { op: 'finish', label: '跑到完' }],
      errors: { done: '四個工作都做完了。換一種排法，或按「重來」。' },
      init() { return fresh('fcfs'); },
      apply(s, op) {
        if (op === 'start') return fresh('fcfs');
        if (op.startsWith('run:')) return runAll(fresh(op.slice(4)));
        if (NAME[op]) return fresh(op);
        if (allDone(s)) return { ...s, error: 'done' };
        return op === 'tick' ? step(s) : runAll(s);
      },
      label(op, s) {
        if (op === 'start') return `四個工作同時到：${JOBS.map(([n, b]) => `${n} ${b}`).join('、')} 格`;
        if (NAME[op]) return `換成 ${NAME[op]}：從第 0 格重新開始`;
        if (op === 'tick' && !allDone(s)) {
          const { who, finished, preempted } = s.last;
          return `第 ${s.t - 1}～${s.t} 格：${who} 用 CPU${finished ? `，${who} 做完` : preempted ? '，時間片用完排回隊尾' : ''}`;
        }
        const total = totalWait(s);
        return `${NAME[s.algo]} 跑完：等待時間加總 ${total}，平均 ${total / JOBS.length} 格`;
      },
    },
    // 甘特圖：每格寫哪個工作、各工作一個顏色，最新一格上黃色；沙盒下面多四列寫每個工作的進度（分格圖只比甘特圖和平均）
    draw({ rough, svgEl, svgText, INK, NEW }, s, { sandbox = false } = {}) {
      const W = 320, H = sandbox ? 152 : 84;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const big = 13, small = 11, unit = 22, x0 = 17;
      svgText(svg, 160, 11, `${NAME[s.algo]}${s.algo === 'rr' ? `（時間片 ${QUANTUM}）` : ''}　第 ${s.t} 格`, big);
      for (let i = 0; i < TOTAL; i++) {
        const who = s.gantt[i], x = x0 + i * unit, newest = i === s.gantt.length - 1;
        svg.append(rc.rectangle(x, 24, unit, 26, who
          ? { stroke: INK, fill: newest ? NEW : COLORS[who], fillStyle: 'solid', roughness: 0.7, seed: 5 + i }
          : { stroke: INK, strokeWidth: 0.6, roughness: 0.4, seed: 5 + i }));
        if (who) svgText(svg, x + unit / 2, 37, who, big);
      }
      for (let i = 0; i <= TOTAL; i += 1) if (i % 2 === 0 || i === TOTAL) svgText(svg, x0 + i * unit, 60, String(i), small);
      if (sandbox) JOBS.forEach(([n, b], row) => {
        const y = 76 + row * 17, doneUnits = b - s.rem[n];
        svgText(svg, 26, y + 6, n, big);
        for (let u = 0; u < b; u++) {
          svg.append(rc.rectangle(40 + u * 11, y, 10, 12, u < doneUnits
            ? { stroke: INK, fill: COLORS[n], fillStyle: 'solid', roughness: 0.5, seed: 30 + row * 10 + u }
            : { stroke: INK, strokeWidth: 0.6, roughness: 0.4, seed: 30 + row * 10 + u }));
        }
        const status = s.finish[n] !== undefined ? `做完，等了 ${s.finish[n] - b} 格` : doneUnits ? `還剩 ${s.rem[n]} 格` : '還沒輪到';
        svgText(svg, 220, y + 6, status, small);
      });
      if (allDone(s)) svgText(svg, 160, sandbox ? 146 : 76, `平均等待 ${totalWait(s) / JOBS.length} 格`, big);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('os', 'cpu_scheduling', page);
})(typeof window !== 'undefined' ? window : globalThis);
