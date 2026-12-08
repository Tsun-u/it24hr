// classroom/os/deadlock.js — 作業系統小教室「死結」這一頁：講義內容、哲學家用餐的沙盒、圓桌的圖（寫法見 classroom-handout skill）
(function (root) {
  // 五位哲學家 P1～P5（程式裡從 0 數）：Pi 左手邊是筷子 i、右手邊是筷子 i+1，最後一位的右手邊繞回第一支
  const N = 5;
  const left = (p) => p, right = (p) => (p + 1) % N;
  // 兩種規則：先拿左手邊；先拿編號小的（固定拿資源的順序，用來預防死結）
  const RULES = {
    left: { name: '先拿左手邊', first: left, second: right },
    ordered: { name: '先拿編號小的', first: (p) => Math.min(left(p), right(p)), second: (p) => Math.max(left(p), right(p)) },
  };
  const COLORS = { eating: null, holding: '#f5c27a' };   // 正在吃的用 NEW（黃）

  const fresh = (rule) => ({ rule, owner: Array(N).fill(null), stage: Array(N).fill(0), meals: Array(N).fill(0), last: null, error: null });
  // stage：0 兩手空空、1 拿著第一支、2 兩支都拿到正在吃
  const deadlocked = (s) => s.stage.every(st => st === 1) && s.stage.every((_, p) => s.owner[RULES[s.rule].second(p)] !== p);
  const sideOf = (p, stick) => (stick === left(p) ? '左手邊' : '右手邊');
  const name = (p) => `P${p + 1}`;
  const stickName = (k) => `筷子 ${k + 1}`;

  const page = {
    definition: '死結是一組行程互相等待對方手上的資源，誰都不先放手，結果全部卡住、永遠等下去。',
    analogy: '你在等同事交報表才能寫週報，同事在等你的週報才能做報表，兩個人都說「等你好了我就好」。這件事要怎麼結束？',
    summary: '兩個人都說「等你好了我就好」，就是死結：每個人手上都拿著對方要的東西，誰都不先放手。要結束它，總得有人打破其中一個條件，例如先把手上那份交出去，或事先約好誰先做。下次程式莫名其妙卡住、CPU 卻閒閒沒事，你就知道：可能有人繞成一圈，在互相等。',
    frames: ['p1', 'p2', 'p3', 'p4', 'p5', 'p1'],
    uses: [
      '十字路口塞死：四個方向的車都開進路口一半，每一台都在等前面那台先動，結果誰都動不了。',
      '窄巷會車：兩台車在只容一台通過的巷子裡對開，誰都不肯倒車。',
      '資料庫：交易 A 鎖住帳戶甲、想要帳戶乙，交易 B 鎖住乙、想要甲。資料庫會偵測到這個圈，挑一筆交易取消重來。',
      '多執行緒程式：兩條執行緒用相反的順序拿兩把鎖，大部分時候沒事，偶爾就整個程式停住不動。',
    ],
    concept: [
      '死結（deadlock）：一組行程裡，每一個都拿著某些資源、又在等別人手上的資源，結果全部卡住。沒有人出錯，只是永遠等下去。',
      '要四個條件同時成立才會發生：互斥（一份資源一次只能給一個人用）、持有並等待（手上拿著，還要更多）、不可搶奪（別人不能硬把資源搶走）、循環等待（等待的關係繞成一圈）。',
      '處理的方法有四種。預防：破壞其中一個條件，最常見的是規定拿資源的順序（大家都先拿編號小的），等待就繞不成圈。避免：每次分配前先算算看，分了之後還能不能讓所有人都做完，銀行家演算法就是這樣，不安全就先不給。偵測與復原：允許發生，定期檢查等待關係有沒有繞成圈，有就挑一個行程取消、放出它的資源。忽略：發生機率很低、處理成本很高時，很多作業系統乾脆假裝不會發生，這叫鴕鳥演算法。',
      { text: '經典模型是哲學家用餐問題：五位哲學家圍著圓桌，每兩人中間放一支筷子，吃飯要同時拿起左右兩支。如果大家同時先拿左手邊那支，每個人手上一支、等著右手邊那支，就死結了。就算沒有死結，規則沒寫好時也可能有人一直搶不到筷子、餓著肚子，那是上一頁講的飢餓。', see: 'priority_scheduling' },
    ],
    traps: [
      { wrong: '死結和飢餓是同一件事', right: '死結是大家互相等、全部不動；飢餓是系統還在跑，只是某一個一直輪不到。哲學家用餐兩種都可能發生：同時先拿左手邊會死結，規則沒寫好也可能有人一直搶不到筷子。' },
      { wrong: '四個條件只要有一個成立就會死結', right: '要四個同時成立才會。反過來說，只要破壞其中任何一個，就不會死結。' },
      { wrong: '死結發生時，程式會當掉或跳出錯誤訊息', right: '通常什麼都不會發生：沒有錯誤，CPU 也很閒，只是那幾個行程永遠在等。這正是它難查的原因。' },
      { wrong: '等久一點，死結就會自己解開', right: '死結裡的每個人都在等別人先放手，沒有外力就會一直等下去。要靠逾時、偵測後取消其中一個，或從設計上預防。' },
      { wrong: '固定拿鎖的順序，就保證完全不用等', right: '固定順序只保證等待不會繞成一圈（不會死結），排隊等鎖還是會有，只是一定等得到。' },
    ],
    complexity: [['偵測死結（在等待圖上找環）', 'O(n + e)'], ['銀行家演算法檢查一次安全狀態', 'O(m × n²)']],
    code: {
      c: {
        builtin: `#include <stdio.h>

#define N 5

/* 五位哲學家 P1～P5（從 0 數）：Pi 左手邊是筷子 i、右手邊是筷子 i+1 */
int left_stick(int p) { return p; }
int right_stick(int p) { return (p + 1) % N; }
int low_stick(int p) { return left_stick(p) < right_stick(p) ? left_stick(p) : right_stick(p); }
int high_stick(int p) { return left_stick(p) > right_stick(p) ? left_stick(p) : right_stick(p); }

/* 大家同時伸手：先各拿第一支，再試第二支，拿不到就記下在等誰（等待圖）。
   C 沒有內建的對照表，用陣列記，-1 代表沒有；規則用函式指標傳進來 */
void wait_for(int (*first)(int), int (*second)(int), int waits[N]) {
    int owner[N], holding[N];
    for (int i = 0; i < N; i++) owner[i] = holding[i] = waits[i] = -1;
    for (int p = 0; p < N; p++) {
        int stick = first(p);
        if (owner[stick] == -1) { owner[stick] = p; holding[p] = stick; }
    }
    for (int p = 0; p < N; p++) {
        int want = holding[p] != -1 ? second(p) : first(p);
        if (owner[want] != -1 && owner[want] != p) waits[p] = owner[want];
        else owner[want] = p;
    }
}

/* 每個人最多等一個人：從每個人沿著等待關係走，走回起點就是一個環。找到就把環寫進 cycle，回傳長度 */
int find_cycle(const int waits[N], int cycle[N + 1]) {
    for (int start = 0; start < N; start++) {
        int len = 0, p = start, seen[N] = {0};
        while (p != -1 && !seen[p]) { seen[p] = 1; cycle[len++] = p; p = waits[p]; }
        if (p == start && len > 0) { cycle[len] = start; return len + 1; }
    }
    return 0;
}

void report(const char *label, int (*first)(int), int (*second)(int)) {
    int waits[N], cycle[N + 1];
    wait_for(first, second, waits);
    int len = find_cycle(waits, cycle);
    printf("%s: ", label);
    if (len == 0) { printf("no deadlock"); return; }
    printf("deadlock");
    for (int i = 0; i < len; i++) printf("%s P%d", i ? " ->" : "", cycle[i] + 1);
}

int main(void) {
    report("naive", left_stick, right_stick);
    printf(" / ");
    report("ordered", low_stick, high_stick);
    printf("\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define N 5

/* 五位哲學家 P1～P5（從 0 數）：Pi 左手邊是筷子 i、右手邊是筷子 i+1。
   ordered 是 0 先拿左手邊，是 1 先拿編號小的 */
int first_stick(int p, int ordered) {
    int l = p, r = (p + 1) % N;
    return ordered && r < l ? r : l;
}

int second_stick(int p, int ordered) {
    int l = p, r = (p + 1) % N;
    return ordered && r < l ? l : r;
}

/* 大家同時伸手：先各拿第一支，再試第二支，拿不到就記下在等誰（等待圖），-1 代表沒有 */
void wait_for(int ordered, int waits[N]) {
    int owner[N], holding[N];
    for (int i = 0; i < N; i++) owner[i] = holding[i] = waits[i] = -1;
    for (int p = 0; p < N; p++) {
        int stick = first_stick(p, ordered);
        if (owner[stick] == -1) { owner[stick] = p; holding[p] = stick; }
    }
    for (int p = 0; p < N; p++) {
        int want = holding[p] != -1 ? second_stick(p, ordered) : first_stick(p, ordered);
        if (owner[want] != -1 && owner[want] != p) waits[p] = owner[want];
        else owner[want] = p;
    }
}

/* 從每個人沿著等待關係走，走回起點就是一個環 */
int find_cycle(const int waits[N], int cycle[N + 1]) {
    for (int start = 0; start < N; start++) {
        int len = 0, p = start, seen[N] = {0};
        while (p != -1 && !seen[p]) { seen[p] = 1; cycle[len++] = p; p = waits[p]; }
        if (p == start && len > 0) { cycle[len] = start; return len + 1; }
    }
    return 0;
}

void report(const char *label, int ordered) {
    int waits[N], cycle[N + 1];
    wait_for(ordered, waits);
    int len = find_cycle(waits, cycle);
    printf("%s: ", label);
    if (len == 0) { printf("no deadlock"); return; }
    printf("deadlock");
    for (int i = 0; i < len; i++) printf("%s P%d", i ? " ->" : "", cycle[i] + 1);
}

int main(void) {
    report("naive", 0);
    printf(" / ");
    report("ordered", 1);
    printf("\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <functional>
#include <iostream>
#include <map>
#include <string>
#include <vector>

const int N = 5;
using Rule = std::function<int(int)>;

// 大家同時伸手：先各拿第一支，再試第二支，拿不到就記下在等誰（等待圖）
std::map<int, int> wait_for(const Rule &first, const Rule &second) {
    std::map<int, int> owner, holding, waits;   // 筷子 → 誰拿著；誰 → 拿著哪支；誰 → 在等誰
    for (int p = 0; p < N; p++) {
        int stick = first(p);
        if (!owner.count(stick)) {
            owner[stick] = p;
            holding[p] = stick;
        }
    }
    for (int p = 0; p < N; p++) {
        int want = holding.count(p) ? second(p) : first(p);
        if (owner.count(want) && owner[want] != p) waits[p] = owner[want];
        else owner[want] = p;
    }
    return waits;
}

// 每個人最多等一個人：從每個人沿著等待關係走，走回起點就是一個環
std::vector<int> find_cycle(const std::map<int, int> &waits) {
    for (int start = 0; start < N; start++) {
        std::vector<int> path;
        int p = start;
        while (waits.count(p) && std::find(path.begin(), path.end(), p) == path.end()) {
            path.push_back(p);
            p = waits.at(p);
        }
        if (p == start && !path.empty()) {
            path.push_back(start);
            return path;
        }
    }
    return {};
}

std::string report(const Rule &first, const Rule &second) {
    std::vector<int> cycle = find_cycle(wait_for(first, second));
    if (cycle.empty()) return "no deadlock";
    std::string out = "deadlock";
    for (size_t i = 0; i < cycle.size(); i++) out += (i ? " -> P" : " P") + std::to_string(cycle[i] + 1);
    return out;
}

int main() {
    Rule left = [](int p) { return p; }, right = [](int p) { return (p + 1) % N; };
    Rule low = [&](int p) { return std::min(left(p), right(p)); }, high = [&](int p) { return std::max(left(p), right(p)); };
    std::cout << "naive: " << report(left, right) << " / ordered: " << report(low, high) << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>

const int N = 5;

// Pi 左手邊是筷子 i、右手邊是筷子 i+1；ordered 是 true 時先拿編號小的
int first_stick(int p, bool ordered) {
    int l = p, r = (p + 1) % N;
    return ordered && r < l ? r : l;
}

int second_stick(int p, bool ordered) {
    int l = p, r = (p + 1) % N;
    return ordered && r < l ? l : r;
}

// 大家同時伸手：先各拿第一支，再試第二支，拿不到就記下在等誰（等待圖），-1 代表沒有
void wait_for(bool ordered, int waits[N]) {
    int owner[N], holding[N];
    for (int i = 0; i < N; i++) owner[i] = holding[i] = waits[i] = -1;
    for (int p = 0; p < N; p++) {
        int stick = first_stick(p, ordered);
        if (owner[stick] == -1) { owner[stick] = p; holding[p] = stick; }
    }
    for (int p = 0; p < N; p++) {
        int want = holding[p] != -1 ? second_stick(p, ordered) : first_stick(p, ordered);
        if (owner[want] != -1 && owner[want] != p) waits[p] = owner[want];
        else owner[want] = p;
    }
}

// 從每個人沿著等待關係走，走回起點就是一個環；回傳環的長度，沒有就回傳 0
int find_cycle(const int waits[N], int cycle[N + 1]) {
    for (int start = 0; start < N; start++) {
        int len = 0, p = start;
        bool seen[N] = {};
        while (p != -1 && !seen[p]) { seen[p] = true; cycle[len++] = p; p = waits[p]; }
        if (p == start && len > 0) { cycle[len] = start; return len + 1; }
    }
    return 0;
}

std::string report(bool ordered) {
    int waits[N], cycle[N + 1];
    wait_for(ordered, waits);
    int len = find_cycle(waits, cycle);
    if (len == 0) return "no deadlock";
    std::string out = "deadlock";
    for (int i = 0; i < len; i++) out += (i ? " -> P" : " P") + std::to_string(cycle[i] + 1);
    return out;
}

int main() {
    std::cout << "naive: " << report(false) << " / ordered: " << report(true) << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.IntUnaryOperator;

public class Main {
    static final int N = 5;

    // 大家同時伸手：先各拿第一支，再試第二支，拿不到就記下在等誰（等待圖）
    static Map<Integer, Integer> waitFor(IntUnaryOperator first, IntUnaryOperator second) {
        Map<Integer, Integer> owner = new HashMap<>(), holding = new HashMap<>(), waits = new HashMap<>();
        for (int p = 0; p < N; p++) {
            int stick = first.applyAsInt(p);
            if (!owner.containsKey(stick)) {
                owner.put(stick, p);
                holding.put(p, stick);
            }
        }
        for (int p = 0; p < N; p++) {
            int want = holding.containsKey(p) ? second.applyAsInt(p) : first.applyAsInt(p);
            if (owner.containsKey(want) && owner.get(want) != p) waits.put(p, owner.get(want));
            else owner.put(want, p);
        }
        return waits;
    }

    // 每個人最多等一個人：從每個人沿著等待關係走，走回起點就是一個環
    static List<Integer> findCycle(Map<Integer, Integer> waits) {
        for (int start = 0; start < N; start++) {
            List<Integer> path = new ArrayList<>();
            int p = start;
            while (waits.containsKey(p) && !path.contains(p)) {
                path.add(p);
                p = waits.get(p);
            }
            if (p == start && !path.isEmpty()) {
                path.add(start);
                return path;
            }
        }
        return List.of();
    }

    static String report(IntUnaryOperator first, IntUnaryOperator second) {
        List<Integer> cycle = findCycle(waitFor(first, second));
        if (cycle.isEmpty()) return "no deadlock";
        StringBuilder out = new StringBuilder("deadlock");
        for (int i = 0; i < cycle.size(); i++) out.append(i > 0 ? " -> P" : " P").append(cycle.get(i) + 1);
        return out.toString();
    }

    public static void main(String[] args) {
        IntUnaryOperator left = p -> p, right = p -> (p + 1) % N;
        IntUnaryOperator low = p -> Math.min(left.applyAsInt(p), right.applyAsInt(p));
        IntUnaryOperator high = p -> Math.max(left.applyAsInt(p), right.applyAsInt(p));
        System.out.println("naive: " + report(left, right) + " / ordered: " + report(low, high));
    }
}
`,
        handmade: `public class Main {
    static final int N = 5;

    // Pi 左手邊是筷子 i、右手邊是筷子 i+1；ordered 是 true 時先拿編號小的
    static int firstStick(int p, boolean ordered) {
        int l = p, r = (p + 1) % N;
        return ordered && r < l ? r : l;
    }

    static int secondStick(int p, boolean ordered) {
        int l = p, r = (p + 1) % N;
        return ordered && r < l ? l : r;
    }

    // 大家同時伸手：先各拿第一支，再試第二支，拿不到就記下在等誰（等待圖），-1 代表沒有
    static int[] waitFor(boolean ordered) {
        int[] owner = new int[N], holding = new int[N], waits = new int[N];
        java.util.Arrays.fill(owner, -1);
        java.util.Arrays.fill(holding, -1);
        java.util.Arrays.fill(waits, -1);
        for (int p = 0; p < N; p++) {
            int stick = firstStick(p, ordered);
            if (owner[stick] == -1) { owner[stick] = p; holding[p] = stick; }
        }
        for (int p = 0; p < N; p++) {
            int want = holding[p] != -1 ? secondStick(p, ordered) : firstStick(p, ordered);
            if (owner[want] != -1 && owner[want] != p) waits[p] = owner[want];
            else owner[want] = p;
        }
        return waits;
    }

    // 從每個人沿著等待關係走，走回起點就是一個環
    static String report(boolean ordered) {
        int[] waits = waitFor(ordered);
        for (int start = 0; start < N; start++) {
            StringBuilder path = new StringBuilder("deadlock");
            boolean[] seen = new boolean[N];
            int p = start, len = 0;
            while (p != -1 && !seen[p]) {
                seen[p] = true;
                path.append(len++ > 0 ? " -> P" : " P").append(p + 1);
                p = waits[p];
            }
            if (p == start && len > 0) return path.append(" -> P").append(start + 1).toString();
        }
        return "no deadlock";
    }

    public static void main(String[] args) {
        System.out.println("naive: " + report(false) + " / ordered: " + report(true));
    }
}
`,
      },
      python: {
        builtin: `N = 5  # 五位哲學家 P1～P5（從 0 數）：Pi 左手邊是筷子 i、右手邊是筷子 i+1


def wait_for(first, second):
    """大家同時伸手：先各拿第一支，再試第二支，拿不到就記下在等誰（等待圖）"""
    owner = {}  # 筷子 → 誰拿著
    holding = {}  # 誰 → 拿著哪支
    for p in range(N):
        stick = first(p)
        if stick not in owner:
            owner[stick] = p
            holding[p] = stick
    waits = {}  # 誰 → 在等誰
    for p in range(N):
        want = second(p) if p in holding else first(p)
        if want in owner and owner[want] != p:
            waits[p] = owner[want]
        else:
            owner[want] = p
    return waits


def find_cycle(waits):
    """每個人最多等一個人：從每個人沿著等待關係走，走回起點就是一個環"""
    for start in range(N):
        path, p = [], start
        while p in waits and p not in path:
            path.append(p)
            p = waits[p]
        if p == start and path:
            return path + [start]
    return None


def report(first, second):
    cycle = find_cycle(wait_for(first, second))
    if cycle is None:
        return "no deadlock"
    return "deadlock " + " -> ".join(f"P{p + 1}" for p in cycle)


def left(p):
    return p


def right(p):
    return (p + 1) % N


print("naive:", report(left, right),
      "/ ordered:", report(lambda p: min(left(p), right(p)), lambda p: max(left(p), right(p))))
`,
        handmade: `N = 5  # 五位哲學家 P1～P5（從 0 數）：Pi 左手邊是筷子 i、右手邊是筷子 i+1


def first_stick(p, ordered):
    l, r = p, (p + 1) % N
    return r if ordered and r < l else l


def second_stick(p, ordered):
    l, r = p, (p + 1) % N
    return l if ordered and r < l else r


def wait_for(ordered):
    """大家同時伸手：先各拿第一支，再試第二支，拿不到就記下在等誰（等待圖），-1 代表沒有"""
    owner = [-1] * N
    holding = [-1] * N
    waits = [-1] * N
    for p in range(N):
        stick = first_stick(p, ordered)
        if owner[stick] == -1:
            owner[stick] = p
            holding[p] = stick
    for p in range(N):
        want = second_stick(p, ordered) if holding[p] != -1 else first_stick(p, ordered)
        if owner[want] != -1 and owner[want] != p:
            waits[p] = owner[want]
        else:
            owner[want] = p
    return waits


def report(ordered):
    """從每個人沿著等待關係走，走回起點就是一個環"""
    waits = wait_for(ordered)
    for start in range(N):
        seen = [False] * N
        path, p = [], start
        while p != -1 and not seen[p]:
            seen[p] = True
            path.append(p)
            p = waits[p]
        if p == start and path:
            return "deadlock " + " -> ".join(f"P{q + 1}" for q in path + [start])
    return "no deadlock"


print("naive:", report(False), "/ ordered:", report(True))
`,
      },
      output: 'naive: deadlock P1 -> P2 -> P3 -> P4 -> P5 -> P1 / ordered: no deadlock',
    },
    // 沙盒：每位哲學家一顆鈕，按一下照順序做一步：拿第一支 → 拿第二支開始吃 → 吃飽放下兩支；規則鈕切換、從頭來
    sandbox: {
      ops: [...Array.from({ length: N }, (_, p) => ({ op: `p${p + 1}`, label: `${name(p)} 動一步` })), { op: 'rule', label: '規則：先拿左手邊／先拿編號小的' }],
      errors: {
        busy: '要的那支筷子在別人手上，只能等他吃完放下。',
        deadlock: '五個人都拿著一支、等著另一支，誰都不會先放手：這就是死結。按「重來」，或換成「先拿編號小的」再試一次。',
      },
      init() { return fresh('left'); },
      apply(s, op) {
        if (op === 'rule') return fresh(s.rule === 'left' ? 'ordered' : 'left');
        const p = Number(op.slice(1)) - 1, rule = RULES[s.rule], st = s.stage[p];
        const set = (arr, i, v) => arr.map((x, j) => (j === i ? v : x));
        if (st === 2) {   // 吃飽放下兩支
          const owner = s.owner.map(o => (o === p ? null : o));
          return { ...s, owner, stage: set(s.stage, p, 0), meals: set(s.meals, p, s.meals[p] + 1), last: { p, kind: 'done' }, error: null };
        }
        const want = st === 0 ? rule.first(p) : rule.second(p);
        if (s.owner[want] !== null) {
          return { ...s, last: { p, kind: 'blocked', want, holder: s.owner[want] }, error: deadlocked(s) ? 'deadlock' : 'busy' };
        }
        return { ...s, owner: set(s.owner, want, p), stage: set(s.stage, p, st + 1), last: { p, kind: st === 0 ? 'first' : 'second', want }, error: null };
      },
      label(op, s) {
        if (op === 'rule') return `換成「${RULES[s.rule].name}」：大家放下筷子，從頭來`;
        const { p, kind, want, holder } = s.last;
        if (kind === 'blocked') return `${name(p)} 想拿${stickName(want)}，可是在 ${name(holder)} 手上${s.error === 'deadlock' ? '\n五個人都在等另一支：死結！' : '，只能等'}`;
        if (kind === 'done') return `${name(p)} 吃飽了，放下兩支筷子`;
        return `${name(p)} 拿起${sideOf(p, want)}的${stickName(want)}${kind === 'second' ? '，開始吃' : ''}`;
      },
    },
    // 圓桌：五位哲學家（正在吃的黃色、手上一支的橘色）和五支筷子（被拿走的往拿的人那邊靠、加粗）
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 248, cx = 160, cy = 134; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const at = (deg, r) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
      const seatDeg = (p) => -90 + p * (360 / N);
      svgText(svg, cx, 11, `規則：${RULES[s.rule].name}`, 12);
      svg.append(rc.circle(cx, cy, 120, { stroke: INK, fill: FILL, fillStyle: 'hachure', hachureGap: 7, roughness: 1, seed: 2 }));
      // 筷子 k 在 P(k-1) 和 Pk 中間（Pk 的左手邊）
      for (let k = 0; k < N; k++) {
        const deg = seatDeg(k) - 180 / N, holder = s.owner[k];
        const pull = holder === null ? 0 : (seatDeg(holder) - deg > 180 ? seatDeg(holder) - 360 - deg : seatDeg(holder) - deg < -180 ? seatDeg(holder) + 360 - deg : seatDeg(holder) - deg) * 0.45;
        const d = deg + pull, [x1, y1] = at(d, 30), [x2, y2] = at(d, 56);
        if (holder !== null) svg.append(rc.line(x1, y1, x2, y2, { stroke: NEW, strokeWidth: 7, roughness: 0.5, seed: 40 + k }));
        svg.append(rc.line(x1, y1, x2, y2, { stroke: INK, strokeWidth: holder === null ? 1.4 : 2.6, roughness: 0.6, seed: 20 + k }));
        const [tx, ty] = at(d, 20); svgText(svg, tx, ty, String(k + 1), 10);
      }
      for (let p = 0; p < N; p++) {
        const [x, y] = at(seatDeg(p), 90), st = s.stage[p];
        svg.append(rc.circle(x, y, 38, { stroke: INK, fill: st === 2 ? NEW : st === 1 ? COLORS.holding : '#ffffff', fillStyle: 'solid', roughness: 0.9, seed: 10 + p }));
        svgText(svg, x, y, name(p), 13);
      }
      const eating = s.stage.map((st, p) => (st === 2 ? name(p) : null)).filter(Boolean);
      svgText(svg, cx, 240, deadlocked(s) ? '死結：五個人都拿著一支、等著另一支' : eating.length ? `正在吃：${eating.join('、')}` : '黃色：正在吃　橘色：手上一支', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('os', 'deadlock', page);
})(typeof window !== 'undefined' ? window : globalThis);
