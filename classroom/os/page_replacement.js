// classroom/os/page_replacement.js — 作業系統小教室「分頁替換」這一頁：講義內容、FIFO／LRU／OPT 一步一步換頁的沙盒、參考字串對頁框的表（寫法見 classroom-handout skill）
(function (root) {
  // Belady 異常最常拿來示範的參考字串：FIFO 3 個頁框錯 9 次，4 個頁框反而錯 10 次
  const REFS = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
  const ALGOS = ['fifo', 'lru', 'opt'];
  const NAME = { fifo: 'FIFO', lru: 'LRU', opt: 'OPT' };
  const REASON = { fifo: '最早進來的', lru: '最久沒用到的', opt: '最久以後才會再用到的' };
  const LOADED = '#f5c27a';   // 這一步換進來的格子

  const fresh = (algo, size) => ({
    algo, size, t: 0, faults: 0,
    frames: Array(size).fill(null), loadedAt: Array(size).fill(-1), lastUsed: Array(size).fill(-1),
    cols: [], last: null, error: null,
  });
  const nextUse = (page, t) => { const i = REFS.indexOf(page, t + 1); return i < 0 ? Infinity : i; };
  // 頁框滿了時換出哪一格：FIFO 看放進來的時間、LRU 看最後用到的時間、OPT 看下一次用到的時間（一樣時換最前面那格）
  function victimSlot(s) {
    const score = (i) => (s.algo === 'fifo' ? -s.loadedAt[i] : s.algo === 'lru' ? -s.lastUsed[i] : nextUse(s.frames[i], s.t));
    let best = 0;
    for (let i = 1; i < s.size; i++) if (score(i) > score(best)) best = i;
    return best;
  }
  function step(s) {
    const page = REFS[s.t], set = (arr, i, v) => arr.map((x, j) => (j === i ? v : x));
    const hitSlot = s.frames.indexOf(page);
    if (hitSlot >= 0) {
      return { ...s, t: s.t + 1, lastUsed: set(s.lastUsed, hitSlot, s.t), cols: [...s.cols, { frames: s.frames, changed: null }], last: { kind: 'hit', page }, error: null };
    }
    const empty = s.frames.indexOf(null), slot = empty >= 0 ? empty : victimSlot(s), victim = s.frames[slot];
    const frames = set(s.frames, slot, page);
    return {
      ...s, t: s.t + 1, faults: s.faults + 1, frames,
      loadedAt: set(s.loadedAt, slot, s.t), lastUsed: set(s.lastUsed, slot, s.t),
      cols: [...s.cols, { frames, changed: slot }],
      last: { kind: victim === null ? 'load' : 'swap', page, victim, never: victim !== null && nextUse(victim, s.t) === Infinity },
      error: null,
    };
  }
  const runAll = (s) => { let r = s; while (r.t < REFS.length) r = step(r); return { ...r, last: { kind: 'run' } }; };

  const page = {
    definition: '分頁替換（page replacement）是記憶體滿了、又要載入新的一頁時，作業系統挑一頁換出去的規則。',
    analogy: '書桌只放得下三本書，寫報告要翻的參考書卻有五本。每次要的那本不在桌上，就得起身跑一趟書架，再把桌上某一本放回去。該放回哪一本，才能少跑幾趟？',
    summary: '該放回哪一本？最理想是放回最久以後才會用到的那本，可惜我們看不到未來，所以退而求其次，放回最久沒翻的那本，因為剛翻過的等一下多半還會再翻。下次手機切回一個很久沒開的 App、它從頭重新載入，你就知道：它就是那本被放回書架的書。',
    frames: ['show:fifo:3', 'show:fifo:4', 'show:lru:3', 'show:lru:4', 'show:opt:3'],
    uses: [
      '手機切回一個很久沒開的 App，它從頭重新載入：記憶體不夠時，系統通常先把最久沒用到的背景 App 收掉。',
      '瀏覽器和網站的快取：空間滿了，先丟掉最久沒用到的圖片和檔案，LRU 是快取最常見的策略。',
      '電腦開太多程式：記憶體滿了，作業系統把一些頁換到硬碟上的分頁檔。換得太兇、忙著搬頁沒空做事，整台電腦就會卡住，這叫 thrashing。',
      '資料庫把常用的資料頁留在記憶體裡（緩衝池），滿了也要挑一頁寫回硬碟，用的多半是 LRU 的變形。',
    ],
    concept: [
      { text: '先回到書桌：書桌是記憶體裡的頁框，書架是硬碟，書是程式的頁，跑一趟書架就是分頁錯誤（page fault）。要用的頁不在記憶體，得從硬碟讀進來，硬碟比記憶體慢上千倍以上，所以錯越少越好。頁、頁框、分頁錯誤的意思在上一頁。', see: 'paging' },
      '記憶體滿了又要載入新的一頁，就得先請一頁出去，這叫分頁替換（page replacement）。比較方法好不好，用一串程式依序要用的頁號（參考字串，reference string）來跑，數分頁錯誤幾次。',
      '三種經典的方法。先進先出（FIFO）：換出最早進來的，做起來最簡單，但最早進來的可能正是最常用的。最近最少使用（LRU）：換出最久沒用到的，賭的是「剛用過的等一下還會用」，程式大多是這樣。最佳替換（OPT）：換出最久以後才會再用到的，錯的次數一定最少，可是要知道未來，實際做不出來，拿來當比較的標竿。真正的作業系統多半用 LRU 的近似做法，例如時鐘（clock）演算法，因為每次存取都記時間太貴了。',
      '直覺上，頁框越多，錯的次數只會越少。FIFO 卻不一定：參考字串 1 2 3 4 1 2 5 1 2 3 4 5（最常拿來示範的那串），3 個頁框錯 9 次，給到 4 個頁框反而錯 10 次。這叫 Belady 異常（Belady\'s anomaly，以發現它的電腦科學家 Belady 命名）。LRU 和 OPT 不會這樣：頁框多的時候，記憶體裡的頁一定包含頁框少時的那些，所以只會錯得更少或一樣。',
    ],
    traps: [
      { wrong: '頁框越多，分頁錯誤一定越少', right: 'FIFO 不一定，給更多頁框反而可能錯更多（Belady 異常）；LRU 和 OPT 才保證不會變多。' },
      { wrong: 'OPT 錯得最少，作業系統都用它', right: 'OPT 要知道程式之後會用到哪些頁，實際做不出來，只拿來當比較的標竿。' },
      { wrong: 'LRU 一定比 FIFO 錯得少', right: '大多時候是，但不保證。這一頁的參考字串在 3 個頁框時，LRU 錯 10 次、FIFO 只錯 9 次。' },
      { wrong: 'LRU 是換出被用過次數最少的那頁', right: '那是 LFU（最不常使用）。LRU 看的是最後一次用到是多久以前，不是用了幾次。' },
      { wrong: '分頁錯誤代表程式出錯了', right: '分頁錯誤是正常的事：要的頁不在記憶體，作業系統把它讀進來，程式就接著跑。只有存取不屬於它的位址才是真的錯誤。', see: 'paging' },
    ],
    complexity: [['FIFO 換一頁（佇列）', 'O(1)'], ['LRU 換一頁（雜湊表＋雙向鏈結串列）', 'O(1)'], ['OPT 換一頁（往後找下次用到的時間）', 'O(n)']],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

#define N 12
const int REFS[N] = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};
enum policy { FIFO, LRU, OPT };

/* C 沒有內建的佇列，用陣列排順序：最前面那頁最先被換出去，memmove 把後面的往前挪 */
int find(const int *frames, int count, int page) {
    for (int i = 0; i < count; i++) if (frames[i] == page) return i;
    return -1;
}

void remove_at(int *frames, int *count, int i) {
    memmove(frames + i, frames + i + 1, (size_t)(*count - i - 1) * sizeof(int));
    (*count)--;
}

/* OPT：往後找每一頁下一次用到的時間，回傳最晚（或之後不會再用到）的那個位置 */
int farthest(const int *frames, int count, int t) {
    int best = 0, best_next = -1;
    for (int i = 0; i < count; i++) {
        int next = N;
        for (int j = t + 1; j < N; j++) if (REFS[j] == frames[i]) { next = j; break; }
        if (next > best_next) { best = i; best_next = next; }
    }
    return best;
}

int count_faults(enum policy policy, int size) {
    int frames[N], count = 0, faults = 0;
    for (int t = 0; t < N; t++) {
        int at = find(frames, count, REFS[t]);
        if (at >= 0) {
            /* LRU：用到就排到最後面，最前面永遠是最久沒用到的 */
            if (policy == LRU) { remove_at(frames, &count, at); frames[count++] = REFS[t]; }
            continue;
        }
        faults++;
        if (count == size) remove_at(frames, &count, policy == OPT ? farthest(frames, count, t) : 0);
        frames[count++] = REFS[t];
    }
    return faults;
}

int main(void) {
    printf("FIFO 3: %d / FIFO 4: %d / LRU 3: %d / OPT 3: %d\\n",
           count_faults(FIFO, 3), count_faults(FIFO, 4), count_faults(LRU, 3), count_faults(OPT, 3));
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define N 12
#define MAX_FRAMES 4
const int REFS[N] = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};

int find(const int *frames, int size, int page) {
    for (int i = 0; i < size; i++) if (frames[i] == page) return i;
    return -1;
}

/* 先進先出：頁框排成一圈，next_slot 指著最早放進來的那格 */
int fifo(int size) {
    int frames[MAX_FRAMES], next_slot = 0, faults = 0;
    for (int i = 0; i < size; i++) frames[i] = -1;
    for (int t = 0; t < N; t++) {
        if (find(frames, size, REFS[t]) >= 0) continue;
        faults++;
        frames[next_slot] = REFS[t];
        next_slot = (next_slot + 1) % size;
    }
    return faults;
}

/* 最近最少使用：每格記最後一次用到的時間，換出時間最早的；空格的時間是 -1，會先被用掉 */
int lru(int size) {
    int frames[MAX_FRAMES], last_used[MAX_FRAMES], faults = 0;
    for (int i = 0; i < size; i++) frames[i] = last_used[i] = -1;
    for (int t = 0; t < N; t++) {
        int at = find(frames, size, REFS[t]);
        if (at >= 0) { last_used[at] = t; continue; }
        faults++;
        int slot = 0;
        for (int i = 1; i < size; i++) if (last_used[i] < last_used[slot]) slot = i;
        frames[slot] = REFS[t];
        last_used[slot] = t;
    }
    return faults;
}

/* 最佳替換：每格往後找下一次用到的時間，換出最晚的；有空格先用空格 */
int opt(int size) {
    int frames[MAX_FRAMES], faults = 0;
    for (int i = 0; i < size; i++) frames[i] = -1;
    for (int t = 0; t < N; t++) {
        if (find(frames, size, REFS[t]) >= 0) continue;
        faults++;
        int slot = 0, farthest = -1;
        for (int i = 0; i < size; i++) {
            if (frames[i] == -1) { slot = i; break; }
            int next_use = N;
            for (int j = t + 1; j < N; j++) if (REFS[j] == frames[i]) { next_use = j; break; }
            if (next_use > farthest) { slot = i; farthest = next_use; }
        }
        frames[slot] = REFS[t];
    }
    return faults;
}

int main(void) {
    printf("FIFO 3: %d / FIFO 4: %d / LRU 3: %d / OPT 3: %d\\n", fifo(3), fifo(4), lru(3), opt(3));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <deque>
#include <iostream>
#include <list>
#include <vector>

const std::vector<int> REFS = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};

// 先進先出：佇列記進來的順序，滿了換出最前面的
int fifo(int size) {
    std::deque<int> queue;
    int faults = 0;
    for (int page : REFS) {
        if (std::find(queue.begin(), queue.end(), page) != queue.end()) continue;
        faults++;
        if ((int)queue.size() == size) queue.pop_front();
        queue.push_back(page);
    }
    return faults;
}

// 最近最少使用：list 照最後用到的時間排，用到就搬到最後，滿了換出最前面的
int lru(int size) {
    std::list<int> recent;
    int faults = 0;
    for (int page : REFS) {
        auto it = std::find(recent.begin(), recent.end(), page);
        if (it != recent.end()) {
            recent.splice(recent.end(), recent, it);
            continue;
        }
        faults++;
        if ((int)recent.size() == size) recent.pop_front();
        recent.push_back(page);
    }
    return faults;
}

// 最佳替換：換出最久以後才會再用到的（之後不會再用到的最優先）
int opt(int size) {
    std::vector<int> frames;
    int faults = 0;
    for (size_t t = 0; t < REFS.size(); t++) {
        if (std::find(frames.begin(), frames.end(), REFS[t]) != frames.end()) continue;
        faults++;
        if ((int)frames.size() == size) {
            auto next_use = [&](int page) {
                auto it = std::find(REFS.begin() + t + 1, REFS.end(), page);
                return it - REFS.begin();
            };
            auto victim = std::max_element(frames.begin(), frames.end(),
                                           [&](int a, int b) { return next_use(a) < next_use(b); });
            frames.erase(victim);
        }
        frames.push_back(REFS[t]);
    }
    return faults;
}

int main() {
    std::cout << "FIFO 3: " << fifo(3) << " / FIFO 4: " << fifo(4) << " / LRU 3: " << lru(3)
              << " / OPT 3: " << opt(3) << "\\n";
}
`,
        handmade: `#include <iostream>

const int N = 12, MAX_FRAMES = 4;
const int REFS[N] = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};

int find(const int *frames, int size, int page) {
    for (int i = 0; i < size; i++) if (frames[i] == page) return i;
    return -1;
}

// 先進先出：頁框排成一圈，next_slot 指著最早放進來的那格
int fifo(int size) {
    int frames[MAX_FRAMES], next_slot = 0, faults = 0;
    for (int i = 0; i < size; i++) frames[i] = -1;
    for (int t = 0; t < N; t++) {
        if (find(frames, size, REFS[t]) >= 0) continue;
        faults++;
        frames[next_slot] = REFS[t];
        next_slot = (next_slot + 1) % size;
    }
    return faults;
}

// 最近最少使用：每格記最後一次用到的時間，換出時間最早的；空格的時間是 -1，會先被用掉
int lru(int size) {
    int frames[MAX_FRAMES], last_used[MAX_FRAMES], faults = 0;
    for (int i = 0; i < size; i++) frames[i] = last_used[i] = -1;
    for (int t = 0; t < N; t++) {
        int at = find(frames, size, REFS[t]);
        if (at >= 0) { last_used[at] = t; continue; }
        faults++;
        int slot = 0;
        for (int i = 1; i < size; i++) if (last_used[i] < last_used[slot]) slot = i;
        frames[slot] = REFS[t];
        last_used[slot] = t;
    }
    return faults;
}

// 最佳替換：每格往後找下一次用到的時間，換出最晚的；有空格先用空格
int opt(int size) {
    int frames[MAX_FRAMES], faults = 0;
    for (int i = 0; i < size; i++) frames[i] = -1;
    for (int t = 0; t < N; t++) {
        if (find(frames, size, REFS[t]) >= 0) continue;
        faults++;
        int slot = 0, farthest = -1;
        for (int i = 0; i < size; i++) {
            if (frames[i] == -1) { slot = i; break; }
            int next_use = N;
            for (int j = t + 1; j < N; j++) if (REFS[j] == frames[i]) { next_use = j; break; }
            if (next_use > farthest) { slot = i; farthest = next_use; }
        }
        frames[slot] = REFS[t];
    }
    return faults;
}

int main() {
    std::cout << "FIFO 3: " << fifo(3) << " / FIFO 4: " << fifo(4) << " / LRU 3: " << lru(3)
              << " / OPT 3: " << opt(3) << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Main {
    static final List<Integer> REFS = List.of(1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5);

    // 先進先出：佇列記進來的順序，滿了換出最前面的
    static int fifo(int size) {
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        int faults = 0;
        for (int page : REFS) {
            if (queue.contains(page)) continue;
            faults++;
            if (queue.size() == size) queue.pollFirst();
            queue.addLast(page);
        }
        return faults;
    }

    // 最近最少使用：LinkedHashMap 開「存取順序」，用到的自動排到最後，滿了換出最前面的
    static int lru(int size) {
        Map<Integer, Boolean> recent = new LinkedHashMap<>(16, 0.75f, true);
        int faults = 0;
        for (int page : REFS) {
            if (recent.containsKey(page)) {
                recent.get(page);
                continue;
            }
            faults++;
            if (recent.size() == size) recent.remove(recent.keySet().iterator().next());
            recent.put(page, true);
        }
        return faults;
    }

    // 最佳替換：換出最久以後才會再用到的（之後不會再用到的最優先）
    static int opt(int size) {
        List<Integer> frames = new ArrayList<>();
        int faults = 0;
        for (int t = 0; t < REFS.size(); t++) {
            int page = REFS.get(t);
            if (frames.contains(page)) continue;
            faults++;
            if (frames.size() == size) {
                List<Integer> future = REFS.subList(t + 1, REFS.size());
                int victim = 0, farthest = -1;
                for (int i = 0; i < frames.size(); i++) {
                    int next = future.indexOf(frames.get(i));
                    if (next < 0) next = future.size();
                    if (next > farthest) { victim = i; farthest = next; }
                }
                frames.remove(victim);
            }
            frames.add(page);
        }
        return faults;
    }

    public static void main(String[] args) {
        System.out.println("FIFO 3: " + fifo(3) + " / FIFO 4: " + fifo(4) + " / LRU 3: " + lru(3) + " / OPT 3: " + opt(3));
    }
}
`,
        handmade: `public class Main {
    static final int[] REFS = {1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5};

    static int find(int[] frames, int page) {
        for (int i = 0; i < frames.length; i++) if (frames[i] == page) return i;
        return -1;
    }

    static int[] emptyFrames(int size) {
        int[] frames = new int[size];
        java.util.Arrays.fill(frames, -1);
        return frames;
    }

    // 先進先出：頁框排成一圈，nextSlot 指著最早放進來的那格
    static int fifo(int size) {
        int[] frames = emptyFrames(size);
        int nextSlot = 0, faults = 0;
        for (int page : REFS) {
            if (find(frames, page) >= 0) continue;
            faults++;
            frames[nextSlot] = page;
            nextSlot = (nextSlot + 1) % size;
        }
        return faults;
    }

    // 最近最少使用：每格記最後一次用到的時間，換出時間最早的；空格的時間是 -1，會先被用掉
    static int lru(int size) {
        int[] frames = emptyFrames(size), lastUsed = emptyFrames(size);
        int faults = 0;
        for (int t = 0; t < REFS.length; t++) {
            int at = find(frames, REFS[t]);
            if (at >= 0) { lastUsed[at] = t; continue; }
            faults++;
            int slot = 0;
            for (int i = 1; i < size; i++) if (lastUsed[i] < lastUsed[slot]) slot = i;
            frames[slot] = REFS[t];
            lastUsed[slot] = t;
        }
        return faults;
    }

    // 最佳替換：每格往後找下一次用到的時間，換出最晚的；有空格先用空格
    static int opt(int size) {
        int[] frames = emptyFrames(size);
        int faults = 0;
        for (int t = 0; t < REFS.length; t++) {
            if (find(frames, REFS[t]) >= 0) continue;
            faults++;
            int slot = 0, farthest = -1;
            for (int i = 0; i < size; i++) {
                if (frames[i] == -1) { slot = i; break; }
                int nextUse = REFS.length;
                for (int j = t + 1; j < REFS.length; j++) if (REFS[j] == frames[i]) { nextUse = j; break; }
                if (nextUse > farthest) { slot = i; farthest = nextUse; }
            }
            frames[slot] = REFS[t];
        }
        return faults;
    }

    public static void main(String[] args) {
        System.out.println("FIFO 3: " + fifo(3) + " / FIFO 4: " + fifo(4) + " / LRU 3: " + lru(3) + " / OPT 3: " + opt(3));
    }
}
`,
      },
      python: {
        builtin: `from collections import OrderedDict, deque

REFS = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]


def fifo(size):
    """先進先出：佇列記進來的順序，滿了換出最前面的"""
    queue, faults = deque(), 0
    for page in REFS:
        if page in queue:
            continue
        faults += 1
        if len(queue) == size:
            queue.popleft()
        queue.append(page)
    return faults


def lru(size):
    """最近最少使用：OrderedDict 照最後用到的時間排，用到就搬到最後，滿了換出最前面的"""
    recent, faults = OrderedDict(), 0
    for page in REFS:
        if page in recent:
            recent.move_to_end(page)
            continue
        faults += 1
        if len(recent) == size:
            recent.popitem(last=False)
        recent[page] = True
    return faults


def opt(size):
    """最佳替換：換出最久以後才會再用到的（之後不會再用到的最優先）"""
    frames, faults = [], 0
    for t, page in enumerate(REFS):
        if page in frames:
            continue
        faults += 1
        if len(frames) == size:
            future = REFS[t + 1:]
            frames.remove(max(frames, key=lambda p: future.index(p) if p in future else len(future)))
        frames.append(page)
    return faults


print(f"FIFO 3: {fifo(3)} / FIFO 4: {fifo(4)} / LRU 3: {lru(3)} / OPT 3: {opt(3)}")
`,
        handmade: `REFS = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]


def find(frames, page):
    for i in range(len(frames)):
        if frames[i] == page:
            return i
    return -1


def fifo(size):
    """先進先出：頁框排成一圈，next_slot 指著最早放進來的那格"""
    frames = [-1] * size
    next_slot, faults = 0, 0
    for page in REFS:
        if find(frames, page) >= 0:
            continue
        faults += 1
        frames[next_slot] = page
        next_slot = (next_slot + 1) % size
    return faults


def lru(size):
    """最近最少使用：每格記最後一次用到的時間，換出時間最早的；空格的時間是 -1，會先被用掉"""
    frames = [-1] * size
    last_used = [-1] * size
    faults = 0
    for t in range(len(REFS)):
        at = find(frames, REFS[t])
        if at >= 0:
            last_used[at] = t
            continue
        faults += 1
        slot = 0
        for i in range(1, size):
            if last_used[i] < last_used[slot]:
                slot = i
        frames[slot] = REFS[t]
        last_used[slot] = t
    return faults


def opt(size):
    """最佳替換：每格往後找下一次用到的時間，換出最晚的；有空格先用空格"""
    frames = [-1] * size
    faults = 0
    for t in range(len(REFS)):
        if find(frames, REFS[t]) >= 0:
            continue
        faults += 1
        slot, farthest = 0, -1
        for i in range(size):
            if frames[i] == -1:
                slot = i
                break
            next_use = len(REFS)
            for j in range(t + 1, len(REFS)):
                if REFS[j] == frames[i]:
                    next_use = j
                    break
            if next_use > farthest:
                slot, farthest = i, next_use
        frames[slot] = REFS[t]
    return faults


print(f"FIFO 3: {fifo(3)} / FIFO 4: {fifo(4)} / LRU 3: {lru(3)} / OPT 3: {opt(3)}")
`,
      },
      output: 'FIFO 3: 9 / FIFO 4: 10 / LRU 3: 10 / OPT 3: 7',
    },
    // 沙盒：一頁一頁處理參考字串，或一次跑完；換演算法、換格數都從頭來。分格圖用 show:<演算法>:<格數> 直接跑完一種組合
    sandbox: {
      ops: [{ op: 'step', label: '下一個' }, { op: 'run', label: '跑完' }, { op: 'algo', label: '換演算法' }, { op: 'size', label: '換格數（3／4）' }],
      errors: { done: '參考字串跑完了。換個演算法或格數再比比看。' },
      init() { return fresh('fifo', 3); },
      apply(s, op) {
        if (op.startsWith('show:')) { const [, algo, size] = op.split(':'); return { ...runAll(fresh(algo, Number(size))), last: { kind: 'show' } }; }
        if (op === 'algo') return { ...fresh(ALGOS[(ALGOS.indexOf(s.algo) + 1) % ALGOS.length], s.size), last: { kind: 'reset' } };
        if (op === 'size') return { ...fresh(s.algo, s.size === 3 ? 4 : 3), last: { kind: 'reset' } };
        if (s.t >= REFS.length) return { ...s, error: 'done' };
        return op === 'run' ? runAll(s) : step(s);
      },
      label(op, s) {
        const { kind, page: p, victim, never } = s.last;
        const total = `${NAME[s.algo]}、${s.size} 個頁框：分頁錯誤 ${s.faults} 次`;
        if (kind === 'show' || kind === 'run') return total;
        if (kind === 'reset') return `換成 ${NAME[s.algo]}、${s.size} 個頁框，從頭來`;
        if (kind === 'hit') return `要用第 ${p} 頁：已經在記憶體裡`;
        if (kind === 'load') return `要用第 ${p} 頁：不在記憶體，分頁錯誤，放進空的頁框`;
        return `要用第 ${p} 頁：分頁錯誤\n換出第 ${victim} 頁（${never ? '之後不會再用到' : REASON[s.algo]}）`;
      },
    },
    // 上排參考字串（現在這一格黃色）；下面每個頁框一列，每一欄是處理完那一頁的樣子（這一步換進來的格子橘色）；最下面在分頁錯誤的那一欄打點
    draw({ rough, svgEl, svgText, INK, NEW }, s) {
      const x0 = 44, cell = 22, rowY = (r) => 52 + r * 24, colX = (i) => x0 + i * cell;
      const markY = rowY(s.size) + 8, W = 320, H = markY + 34; const svg = svgEl(W, H); const rc = rough.svg(svg);
      svgText(svg, 160, 11, `${NAME[s.algo]}　${s.size} 個頁框　分頁錯誤 ${s.faults} 次`, 13);
      svgText(svg, 20, 34, '要用', 11);
      REFS.forEach((p, i) => {
        svg.append(rc.rectangle(colX(i), 24, cell, 20, { stroke: INK, fill: i === s.t - 1 ? NEW : '#ffffff', fillStyle: 'solid', roughness: 0.6, seed: 3 + i }));
        svgText(svg, colX(i) + cell / 2, 34, String(p), 12);
      });
      for (let r = 0; r < s.size; r++) {
        svgText(svg, 20, rowY(r) + 10, `頁框${r}`, 10);
        for (let i = 0; i < REFS.length; i++) {
          const col = s.cols[i], changed = col && col.changed === r;
          svg.append(rc.rectangle(colX(i), rowY(r), cell, 20, col
            ? { stroke: INK, fill: changed ? LOADED : '#ffffff', fillStyle: 'solid', roughness: 0.6, seed: 20 + r * 12 + i }
            : { stroke: INK, strokeWidth: 0.5, roughness: 0.4, seed: 20 + r * 12 + i }));
          if (col && col.frames[r] !== null) svgText(svg, colX(i) + cell / 2, rowY(r) + 10, String(col.frames[r]), 12);
        }
      }
      svgText(svg, 20, markY, '錯', 11);
      s.cols.forEach((col, i) => { if (col.changed !== null) svg.append(rc.circle(colX(i) + cell / 2, markY, 9, { stroke: INK, fill: INK, fillStyle: 'solid', roughness: 0.4, seed: 60 + i })); });
      svgText(svg, 160, markY + 24, '黃色：現在這一頁　橘色：這一步換進來的　● 分頁錯誤', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('os', 'page_replacement', page);
})(typeof window !== 'undefined' ? window : globalThis);
