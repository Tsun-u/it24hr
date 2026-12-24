// classroom/os/priority_scheduling.js — 作業系統小教室「優先權排程與飢餓」這一頁：講義內容、沙盒的純函式、甘特圖（寫法見 classroom-handout skill）
(function (root) {
  // 數字越小越優先。第 0 格到一件小事 L；每 2 格進來一件急件 H（第 0 格也有一件）
  const TICKS = 16, AGING_STEP = 2;
  const SMALL = { name: 'L', base: 5, need: 1 };
  const URGENT = { base: 1, need: 2 };
  const COLORS = { H: '#9cc3f5', L: '#f5c27a' };

  const fresh = (aging) => ({ aging, t: 0, jobs: [{ name: SMALL.name, base: SMALL.base, left: SMALL.need, arrive: 0 }], gantt: [], last: null, error: null });
  // 現在算幾級：老化開著時，每在就緒佇列等 AGING_STEP 格升一級，最高到 1
  const priority = (s, job, t = s.t) => (s.aging ? Math.max(1, job.base - Math.floor((t - job.arrive) / AGING_STEP)) : job.base);
  // 跑一格：先看有沒有新急件進來，再從就緒的工作挑最急的；一樣急就先到的先做
  function step(s) {
    const t = s.t, arrived = t % AGING_STEP === 0 ? `H${t / AGING_STEP + 1}` : null;
    let jobs = s.jobs.map(j => ({ ...j }));
    if (arrived) jobs.push({ name: arrived, base: URGENT.base, left: URGENT.need, arrive: t });
    const pick = jobs.filter(j => j.left > 0).reduce((a, b) => {
      const pa = priority(s, a, t), pb = priority(s, b, t);
      return pb < pa || (pb === pa && b.arrive < a.arrive) ? b : a;
    });
    pick.left--; if (!pick.left) pick.finish = t + 1;
    return { ...s, t: t + 1, jobs, gantt: [...s.gantt, pick.name], last: { who: pick.name, finished: !pick.left, arrived }, error: null };
  }
  const small = (s) => s.jobs[0];
  const smallStatus = (s) => {
    const L = small(s);
    if (L.finish) return `L 在第 ${L.finish} 格做完`;
    return `L 等了 ${s.t} 格，${s.aging ? `優先權升到 ${priority(s, L)}` : '還沒輪到'}`;
  };

  const page = {
    definition: '優先權排程是讓每個行程帶著一個優先權，作業系統每次挑最優先的先用 CPU。',
    analogy: '每個人遞過來的工作都標著 Priority。你最早接的那件小事已經放了三天，每天都有更急的插到它前面。照這樣下去，它什麼時候輪得到？',
    summary: '只要一直有更急的插隊，那件小事就永遠輪不到，這叫飢餓；解法是老化：等得越久，它就越急，總有一天排到最前面。下次你的待辦清單裡有件小事被擠了三天，你就知道：它缺的不是更大聲的人，而是讓等待本身也算分數。',
    frames: ['skip:8', 'skip:8', 'aging', 'skip:8', 'tick'],
    uses: [
      '醫院急診照檢傷分級看診，不照掛號順序：最危急的先看，輕症的人在旁邊等上一整晚也是常有的事。',
      '機場報到櫃檯：頭等艙、商務艙的旅客有自己的櫃檯先辦。',
      '電腦一邊播影片、一邊在背景備份檔案：播放跟時間賽跑，作業系統讓它的優先權比較高，背景工作讓一讓，影片就不會卡。',
      'Windows 的排程器會把在就緒狀態等太久的執行緒，暫時調高優先權讓它跑一下，免得它一直等不到：這就是老化的想法。',
    ],
    concept: [
      { text: '優先權排程（priority scheduling）：每個行程有一個優先權，排程器每次挑最優先的先跑。這頁照教科書常見的寫法，數字越小越優先，1 最急。上一頁的 SJF 其實是它的特例：需要的時間越短，優先權越高。', see: 'cpu_scheduling' },
      '搶先式（preemptive）：有更急的進來，正在跑的馬上讓出 CPU；不搶先（non-preemptive）：手上這個做完才挑下一個。這頁的沙盒是搶先式的，每一格都重新挑一次。',
      '飢餓（starvation）：只要一直有更優先的工作進來，優先權低的就算已經就緒、什麼都不缺，也永遠輪不到 CPU。它沒有當掉、沒有出錯，只是一直在等。',
      `老化（aging）：在就緒佇列等得越久，優先權就慢慢往上調。等得夠久的工作總有一天升到最高、輪到它。這頁的沙盒每等 ${AGING_STEP} 格升一級，一樣急的時候先到的先做。`,
    ],
    traps: [
      { wrong: '飢餓就是行程當掉或卡死了', right: '飢餓的行程完全正常，隨時都能跑，只是一直被更優先的插隊。好幾個行程互相等對方、誰都動不了，那是死結，是另一回事。' },
      { wrong: '優先權高的就一定先做完', right: '優先權決定的是誰先拿到 CPU，不是誰先做完。搶先式排程裡，正在跑的工作隨時可能被更急的打斷。' },
      { wrong: '有了老化，大家最後都變成最高優先權，排程就沒意義了', right: '只有在就緒佇列裡等著的才會往上升，拿到 CPU 之後就回到原本的優先權。平常還是急的先做，老化只保證等得夠久的也輪得到。' },
      { wrong: '把重要程式的優先權調到最高就沒事了', right: '最高優先權的程式要是一直在跑，連作業系統的背景工作和其他程式都會被擠到飢餓。用 Windows 的工作管理員改優先權時，系統也會警告這可能讓系統不穩定。' },
      { wrong: '優先權的數字越大就越優先', right: '看系統怎麼約定。教科書和這頁是數字越小越優先，Linux 的 nice 值也是越小越優先；Windows 的優先權等級則是數字越大越優先。讀文件時先看它的約定。' },
    ],
    complexity: [['選最優先的（用堆積）', 'O(log n)'], ['新工作進來（放進堆積）', 'O(log n)'], ['做一次老化（調整所有等待中的）', 'O(n)']],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <stdlib.h>

/* 數字越小越優先。L 是第 0 格到的小事；每 2 格進來一件急件 H */
struct Job {
    int base, left, arrive, finish;   /* finish 是 0 代表還沒做完 */
};

static int aging_on, now;

int priority(const struct Job *j) {
    if (!aging_on) return j->base;
    int p = j->base - (now - j->arrive) / 2;   /* 老化：每等 2 格升 1 級 */
    return p < 1 ? 1 : p;
}

/* 先比優先權，一樣急就先到的先做 */
int by_priority(const void *a, const void *b) {
    const struct Job *x = *(struct Job *const *)a, *y = *(struct Job *const *)b;
    if (priority(x) != priority(y)) return priority(x) - priority(y);
    return x->arrive - y->arrive;
}

/* 回傳 L 在第幾格做完，16 格內沒輪到回傳 0 */
int simulate(int aging) {
    struct Job jobs[16] = {{5, 1, 0, 0}};   /* jobs[0] 是 L */
    int count = 1;
    aging_on = aging;
    for (now = 0; now < 16; now++) {
        if (now % 2 == 0) jobs[count++] = (struct Job){1, 2, now, 0};
        /* C 沒有內建的優先佇列：用標準庫的 qsort 把就緒的工作排好，取第一個 */
        struct Job *ready[16];
        int n = 0;
        for (int i = 0; i < count; i++)
            if (jobs[i].left > 0) ready[n++] = &jobs[i];
        qsort(ready, n, sizeof ready[0], by_priority);
        if (--ready[0]->left == 0) ready[0]->finish = now + 1;
    }
    return jobs[0].finish;
}

void report(const char *label, int finish) {
    if (finish) printf("%s L done at %d", label, finish);
    else printf("%s L waits 16", label);
}

int main(void) {
    report("without aging", simulate(0));
    printf(" / ");
    report("with aging", simulate(1));
    printf("\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 數字越小越優先。L 是第 0 格到的小事；每 2 格進來一件急件 H */
struct Job {
    int base, left, arrive, finish;   /* finish 是 0 代表還沒做完 */
};

int priority(const struct Job *j, int aging, int now) {
    if (!aging) return j->base;
    int p = j->base - (now - j->arrive) / 2;   /* 老化：每等 2 格升 1 級 */
    return p < 1 ? 1 : p;
}

/* 回傳 L 在第幾格做完，16 格內沒輪到回傳 0 */
int simulate(int aging) {
    struct Job jobs[16] = {{5, 1, 0, 0}};   /* jobs[0] 是 L */
    int count = 1;
    for (int now = 0; now < 16; now++) {
        if (now % 2 == 0) jobs[count++] = (struct Job){1, 2, now, 0};
        /* 自己掃一遍：優先權最小的；一樣急就先到的 */
        int pick = -1;
        for (int i = 0; i < count; i++) {
            if (jobs[i].left == 0) continue;
            if (pick == -1) { pick = i; continue; }
            int pi = priority(&jobs[i], aging, now), pp = priority(&jobs[pick], aging, now);
            if (pi < pp || (pi == pp && jobs[i].arrive < jobs[pick].arrive)) pick = i;
        }
        if (--jobs[pick].left == 0) jobs[pick].finish = now + 1;
    }
    return jobs[0].finish;
}

void report(const char *label, int finish) {
    if (finish) printf("%s L done at %d", label, finish);
    else printf("%s L waits 16", label);
}

int main(void) {
    report("without aging", simulate(0));
    printf(" / ");
    report("with aging", simulate(1));
    printf("\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

// 數字越小越優先。L 是第 0 格到的小事；每 2 格進來一件急件 H
struct Job {
    int base, left, arrive, finish = 0;   // finish 是 0 代表還沒做完
};

// 回傳 L 在第幾格做完，16 格內沒輪到回傳 0
int simulate(bool aging) {
    std::vector<Job> jobs = {{5, 1, 0}};   // jobs[0] 是 L
    for (int now = 0; now < 16; now++) {
        if (now % 2 == 0) jobs.push_back({1, 2, now});
        auto priority = [&](const Job &j) {
            return aging ? std::max(1, j.base - (now - j.arrive) / 2) : j.base;   // 老化：每等 2 格升 1 級
        };
        // 就緒的工作裡挑優先權最小的；一樣急就先到的
        auto pick = std::min_element(jobs.begin(), jobs.end(), [&](const Job &a, const Job &b) {
            if (a.left == 0 || b.left == 0) return b.left == 0 && a.left > 0;
            if (priority(a) != priority(b)) return priority(a) < priority(b);
            return a.arrive < b.arrive;
        });
        if (--pick->left == 0) pick->finish = now + 1;
    }
    return jobs[0].finish;
}

std::string report(int finish) {
    return finish ? "L done at " + std::to_string(finish) : "L waits 16";
}

int main() {
    std::cout << "without aging " << report(simulate(false)) << " / with aging " << report(simulate(true)) << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>
#include <vector>

// 數字越小越優先。L 是第 0 格到的小事；每 2 格進來一件急件 H
struct Job {
    int base, left, arrive, finish = 0;   // finish 是 0 代表還沒做完
};

int priority(const Job &j, bool aging, int now) {
    if (!aging) return j.base;
    int p = j.base - (now - j.arrive) / 2;   // 老化：每等 2 格升 1 級
    return p < 1 ? 1 : p;
}

// 回傳 L 在第幾格做完，16 格內沒輪到回傳 0
int simulate(bool aging) {
    std::vector<Job> jobs = {{5, 1, 0}};   // jobs[0] 是 L
    for (int now = 0; now < 16; now++) {
        if (now % 2 == 0) jobs.push_back({1, 2, now});
        // 自己掃一遍：優先權最小的；一樣急就先到的
        int pick = -1;
        for (int i = 0; i < static_cast<int>(jobs.size()); i++) {
            if (jobs[i].left == 0) continue;
            if (pick == -1) { pick = i; continue; }
            int pi = priority(jobs[i], aging, now), pp = priority(jobs[pick], aging, now);
            if (pi < pp || (pi == pp && jobs[i].arrive < jobs[pick].arrive)) pick = i;
        }
        if (--jobs[pick].left == 0) jobs[pick].finish = now + 1;
    }
    return jobs[0].finish;
}

std::string report(int finish) {
    return finish ? "L done at " + std::to_string(finish) : "L waits 16";
}

int main() {
    std::cout << "without aging " << report(simulate(false)) << " / with aging " << report(simulate(true)) << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

public class Main {
    // 數字越小越優先。L 是第 0 格到的小事；每 2 格進來一件急件 H
    static class Job {
        final int base, arrive;
        int left, finish;   // finish 是 0 代表還沒做完

        Job(int base, int left, int arrive) {
            this.base = base;
            this.left = left;
            this.arrive = arrive;
        }
    }

    // 回傳 L 在第幾格做完，16 格內沒輪到回傳 0
    static int simulate(boolean aging) {
        List<Job> jobs = new ArrayList<>();
        jobs.add(new Job(5, 1, 0));   // L
        for (int now = 0; now < 16; now++) {
            if (now % 2 == 0) jobs.add(new Job(1, 2, now));
            final int t = now;
            Comparator<Job> byPriority = Comparator
                    .comparingInt((Job j) -> aging ? Math.max(1, j.base - (t - j.arrive) / 2) : j.base)   // 老化：每等 2 格升 1 級
                    .thenComparingInt(j -> j.arrive);   // 一樣急就先到的先做
            List<Job> ready = new ArrayList<>();
            for (Job j : jobs) if (j.left > 0) ready.add(j);
            Job pick = Collections.min(ready, byPriority);
            if (--pick.left == 0) pick.finish = now + 1;
        }
        return jobs.get(0).finish;
    }

    static String report(int finish) {
        return finish > 0 ? "L done at " + finish : "L waits 16";
    }

    public static void main(String[] args) {
        System.out.println("without aging " + report(simulate(false)) + " / with aging " + report(simulate(true)));
    }
}
`,
        handmade: `import java.util.ArrayList;
import java.util.List;

public class Main {
    // 數字越小越優先。L 是第 0 格到的小事；每 2 格進來一件急件 H
    static class Job {
        final int base, arrive;
        int left, finish;   // finish 是 0 代表還沒做完

        Job(int base, int left, int arrive) {
            this.base = base;
            this.left = left;
            this.arrive = arrive;
        }
    }

    static int priority(Job j, boolean aging, int now) {
        if (!aging) return j.base;
        return Math.max(1, j.base - (now - j.arrive) / 2);   // 老化：每等 2 格升 1 級
    }

    // 回傳 L 在第幾格做完，16 格內沒輪到回傳 0
    static int simulate(boolean aging) {
        List<Job> jobs = new ArrayList<>();
        jobs.add(new Job(5, 1, 0));   // L
        for (int now = 0; now < 16; now++) {
            if (now % 2 == 0) jobs.add(new Job(1, 2, now));
            // 自己掃一遍：優先權最小的；一樣急就先到的
            Job pick = null;
            for (Job j : jobs) {
                if (j.left == 0) continue;
                if (pick == null) { pick = j; continue; }
                int pj = priority(j, aging, now), pp = priority(pick, aging, now);
                if (pj < pp || (pj == pp && j.arrive < pick.arrive)) pick = j;
            }
            if (--pick.left == 0) pick.finish = now + 1;
        }
        return jobs.get(0).finish;
    }

    static String report(int finish) {
        return finish > 0 ? "L done at " + finish : "L waits 16";
    }

    public static void main(String[] args) {
        System.out.println("without aging " + report(simulate(false)) + " / with aging " + report(simulate(true)));
    }
}
`,
      },
      python: {
        builtin: `# 數字越小越優先。L 是第 0 格到的小事；每 2 格進來一件急件 H


def simulate(aging, ticks=16):
    """回傳 L 在第幾格做完，ticks 格內沒輪到回傳 None"""
    jobs = [{"base": 5, "left": 1, "arrive": 0}]  # jobs[0] 是 L
    for now in range(ticks):
        if now % 2 == 0:
            jobs.append({"base": 1, "left": 2, "arrive": now})

        def priority(job):
            if not aging:
                return job["base"]
            return max(1, job["base"] - (now - job["arrive"]) // 2)  # 老化：每等 2 格升 1 級

        ready = [job for job in jobs if job["left"] > 0]
        pick = min(ready, key=lambda job: (priority(job), job["arrive"]))  # 一樣急就先到的先做
        pick["left"] -= 1
        if pick["left"] == 0:
            pick["finish"] = now + 1
    return jobs[0].get("finish")


def report(finish):
    return "L waits 16" if finish is None else f"L done at {finish}"


print("without aging", report(simulate(False)), "/ with aging", report(simulate(True)))
`,
        handmade: `class Job:
    """數字越小越優先"""

    def __init__(self, base, left, arrive):
        self.base = base
        self.left = left
        self.arrive = arrive
        self.finish = None


def priority(job, aging, now):
    if not aging:
        return job.base
    return max(1, job.base - (now - job.arrive) // 2)  # 老化：每等 2 格升 1 級


def simulate(aging, ticks=16):
    """L 是第 0 格到的小事；每 2 格進來一件急件 H。回傳 L 在第幾格做完"""
    jobs = [Job(5, 1, 0)]  # jobs[0] 是 L
    for now in range(ticks):
        if now % 2 == 0:
            jobs.append(Job(1, 2, now))
        # 自己掃一遍：優先權最小的；一樣急就先到的
        pick = None
        for job in jobs:
            if job.left == 0:
                continue
            if pick is None:
                pick = job
                continue
            pj, pp = priority(job, aging, now), priority(pick, aging, now)
            if pj < pp or (pj == pp and job.arrive < pick.arrive):
                pick = job
        pick.left -= 1
        if pick.left == 0:
            pick.finish = now + 1
    return jobs[0].finish


def report(finish):
    return "L waits 16" if finish is None else f"L done at {finish}"


print("without aging", report(simulate(False)), "/ with aging", report(simulate(True)))
`,
      },
      output: 'without aging L waits 16 / with aging L done at 9',
    },
    // 沙盒：老化開關（從第 0 格重來）、跑一格、跑 4 格；skip:<n> 只給分格圖用
    sandbox: {
      ops: [{ op: 'aging', label: '老化：開／關' }, { op: 'tick', label: '跑一格' }, { op: 'skip:4', label: '跑 4 格' }],
      errors: { end: `這裡只模擬 ${TICKS} 格。換一下老化開關，或按「重來」。` },
      init() { return fresh(false); },
      apply(s, op) {
        if (op === 'aging') return fresh(!s.aging);
        const n = op === 'tick' ? 1 : Number(op.split(':')[1]);
        if (s.t >= TICKS) return { ...s, error: 'end' };
        for (let i = 0; i < n && s.t < TICKS; i++) s = step(s);
        return { ...s, last: n === 1 ? s.last : { ...s.last, skipped: true } };
      },
      label(op, s) {
        if (op === 'aging') return `${s.aging ? '打開' : '關掉'}老化：從第 0 格重來`;
        if (op === 'tick') {
          const { who, finished, arrived } = s.last;
          return `第 ${s.t - 1}～${s.t} 格：${arrived ? `${arrived} 進來，` : ''}${who} 用 CPU${finished ? `，${who} 做完` : ''}`;
        }
        return `${s.aging ? '老化' : '沒有老化'}，跑到第 ${s.t} 格：${smallStatus(s)}`;
      },
    },
    // 甘特圖：H 寫編號、L 寫 L，最新一格上黃色；下面一行寫 L 的狀況，沙盒多一排就緒佇列（每件寫現在的優先權）
    draw({ rough, svgEl, svgText, INK, NEW }, s, { sandbox = false } = {}) {
      const W = 320, H = sandbox ? 156 : 92;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const big = 13, small = 11, unit = 18, x0 = 16;
      svgText(svg, 160, 11, `老化：${s.aging ? `開（每等 ${AGING_STEP} 格升 1 級）` : '關'}　第 ${s.t} 格`, big);
      for (let i = 0; i < TICKS; i++) {
        const who = s.gantt[i], x = x0 + i * unit, newest = i === s.gantt.length - 1;
        svg.append(rc.rectangle(x, 22, unit, 24, who
          ? { stroke: INK, fill: newest ? NEW : COLORS[who[0]], fillStyle: 'solid', roughness: 0.7, seed: 5 + i }
          : { stroke: INK, strokeWidth: 0.6, roughness: 0.4, seed: 5 + i }));
        if (who) svgText(svg, x + unit / 2, 34, who === 'L' ? 'L' : who.slice(1), big);
      }
      for (let i = 0; i <= TICKS; i += 4) svgText(svg, x0 + i * unit, 56, String(i), small);
      svgText(svg, 160, 76, `${smallStatus(s)}（原本優先權 ${SMALL.base}）`, big);
      if (sandbox) {
        svgText(svg, 160, 100, '就緒佇列（數字是現在的優先權，越小越優先）', small);
        s.jobs.filter(j => j.left > 0).slice(0, 6).forEach((j, i) => {
          const x = 14 + i * 50;
          svg.append(rc.rectangle(x, 110, 46, 28, { stroke: INK, fill: COLORS[j.name[0]], fillStyle: 'solid', roughness: 0.7, seed: 60 + i }));
          svgText(svg, x + 23, 124, `${j.name}：${priority(s, j)}`, small);
        });
      }
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('os', 'priority_scheduling', page);
})(typeof window !== 'undefined' ? window : globalThis);
