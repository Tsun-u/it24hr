// classroom/os/process.js — 作業系統小教室「行程 Process」這一頁：講義內容、沙盒的純函式、狀態圖（寫法見 classroom-handout skill）
(function (root) {
  const ZH = { new: '新產生', ready: '就緒', running: '執行', waiting: '等待', terminated: '結束' };
  // 每個事件：從哪個狀態到哪個狀態、按鈕上的字
  const EVENTS = {
    admit: { from: 'new', to: 'ready', label: '允許進入' },
    dispatch: { from: 'ready', to: 'running', label: '排到 CPU' },
    timeout: { from: 'running', to: 'ready', label: '時間到' },
    wait: { from: 'running', to: 'waiting', label: '等 I/O' },
    wake: { from: 'waiting', to: 'ready', label: 'I/O 完成' },
    exit: { from: 'running', to: 'terminated', label: '結束' },
  };

  // 狀態圖的版面（寬 320 的座標）：橢圓中心、箭頭往行進方向的左手邊偏多少（就緒和執行之間有來回兩條，各偏一邊）
  const NODES = { new: [54, 32], terminated: [266, 32], ready: [74, 106], running: [246, 106], waiting: [160, 172] };
  const OFFSET = { dispatch: -10, timeout: -10 };
  const RX = 38, RY = 17;

  const page = {
    definition: '行程是正在執行的程式：作業系統替它準備好記憶體，記著它現在是什麼狀態、跑到哪一行。',
    analogy: '程式是食譜，行程是照著食譜正在煮的那一鍋：同一份食譜可以同時煮好幾鍋，每一鍋各自煮到不同步驟。',
    summary: '下次打開工作管理員、看到同一個程式列了好幾行，你就知道：那是同一份食譜正在煮的好幾鍋，每一鍋記著自己煮到哪，輪流上爐子。',
    frames: ['admit', 'dispatch', 'wait', 'wake', 'dispatch', 'exit'],
    uses: [
      '同時開好幾個記事本視窗，每個視窗打的字互不影響：同一個程式，好幾個行程，各有各的記憶體。',
      '程式「沒有回應」時，在 Windows 的工作管理員（列出現在有哪些程式在跑的工具）按「結束工作」：關掉的是那一個行程，其他程式照樣在跑。',
      '手機切到別的 App 再切回來，剛剛滑到哪裡還在：那個 App 的行程被放到背景，進度記著沒丟。',
      '作業系統內部：每個行程有一張行程控制區塊（PCB），記著它的狀態、下一行要跑哪、暫存器的值。CPU 從一個行程換到另一個，就是把舊的存進 PCB、再把新的載回來。',
    ],
    concept: [
      '程式（program）是存在硬碟上的檔案，本身不會動；行程（process）是把程式載進記憶體、正在執行的那一份。同一個程式可以同時有好幾個行程，每個有自己的記憶體和進度。',
      '行程從出生到結束會經過五個狀態：新產生（new）是剛建立；就緒（ready）是準備好了、在排隊等 CPU；執行（running）是正在 CPU 上跑；等待（waiting）是在等 I/O（輸入和輸出，例如讀寫硬碟、等鍵盤）或某件事發生，例如等硬碟讀完、等使用者按鍵；結束（terminated）是跑完了。',
      '一顆 CPU 核心同一時間只能跑一個行程，所以執行狀態最多只有一個，其他準備好的都在就緒排隊。等待中的行程就算輪到也跑不了，要等它等的事發生、先回到就緒，才能再被排到 CPU。',
      '作業系統用行程控制區塊（Process Control Block，PCB）記住每個行程：狀態、程式計數器（下一行要跑哪）、暫存器的值、用了哪些記憶體和檔案。從一個行程換到另一個叫內文切換（context switch）：先把舊行程的進度存進它的 PCB，再把新行程的載回來。切換的這段時間 CPU 沒在做正事。',
    ],
    traps: [
      { wrong: '程式和行程是同一個東西', right: '程式是硬碟上不會動的檔案，行程是正在執行的那一份。同一個程式開兩次就是兩個行程，各自的記憶體互不影響。' },
      { wrong: 'I/O 一完成，行程就馬上回去執行', right: 'I/O 完成只會讓它回到就緒、重新排隊。CPU 這時可能正在跑別人，要等排程再選到它。' },
      { wrong: '電腦同時開著幾十個程式，所以它們都在執行狀態', right: '一顆核心同一時間只有一個行程在執行。看起來同時，是作業系統每隔幾毫秒就換一個；有幾顆核心，才能真的同時跑幾個。' },
      { wrong: '被換下來的行程，回來時要從頭跑', right: 'PCB 記著它的程式計數器和暫存器，換回來時從上次停的那一行接著跑。' },
      { wrong: '切換越頻繁，每個行程輪得越平均，所以越勤越好', right: '每次內文切換都要存、載 PCB，CPU 在這段時間沒做正事。切得太勤，花在切換上的時間會吃掉真正做事的時間。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

/* C 沒有內建的對照表（map），轉換表用結構陣列，一筆一筆比對 */
struct Transition {
    const char *from, *event, *to;
};

static const struct Transition TABLE[] = {
    {"new", "admit", "ready"},
    {"ready", "dispatch", "running"},
    {"running", "timeout", "ready"},
    {"running", "wait", "waiting"},
    {"waiting", "wake", "ready"},
    {"running", "exit", "terminated"},
};

/* 找得到這個轉換就回傳下一個狀態，找不到回傳 NULL */
const char *next_state(const char *state, const char *event) {
    for (size_t i = 0; i < sizeof TABLE / sizeof TABLE[0]; i++)
        if (strcmp(TABLE[i].from, state) == 0 && strcmp(TABLE[i].event, event) == 0)
            return TABLE[i].to;
    return NULL;
}

int main(void) {
    const char *events[] = {"admit", "dispatch", "wait", "dispatch", "wake", "dispatch", "exit"};
    const char *state = "new";
    for (int i = 0; i < 7; i++) {
        const char *to = next_state(state, events[i]);
        if (to) state = to;
        printf("%s%s", i ? " " : "", to ? to : "refused");
    }
    printf("\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>

enum State { NEW, READY, RUNNING, WAITING, TERMINATED };
static const char *NAMES[] = {"new", "ready", "running", "waiting", "terminated"};

/* 行程控制區塊：作業系統記住一個行程的地方（這裡只記編號和狀態） */
struct PCB {
    int pid;
    enum State state;
};

/* 目前的狀態對了才換，回傳有沒有換成功 */
int move(struct PCB *p, enum State expected, enum State to) {
    if (p->state != expected) return 0;
    p->state = to;
    return 1;
}

int admit(struct PCB *p) { return move(p, NEW, READY); }
int dispatch(struct PCB *p) { return move(p, READY, RUNNING); }
int timeout(struct PCB *p) { return move(p, RUNNING, READY); }
int wait_io(struct PCB *p) { return move(p, RUNNING, WAITING); }
int wake(struct PCB *p) { return move(p, WAITING, READY); }
int finish(struct PCB *p) { return move(p, RUNNING, TERMINATED); }

void report(int ok, const struct PCB *p) {
    static const char *sep = "";
    printf("%s%s", sep, ok ? NAMES[p->state] : "refused");
    sep = " ";
}

int main(void) {
    struct PCB p = {1, NEW};
    report(admit(&p), &p);
    report(dispatch(&p), &p);
    report(wait_io(&p), &p);
    report(dispatch(&p), &p);   /* 還在等 I/O，不能排到 CPU */
    report(wake(&p), &p);
    report(dispatch(&p), &p);
    report(finish(&p), &p);
    printf("\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <string>
#include <utility>
#include <vector>

int main() {
    // 轉換表：(目前狀態, 事件) → 下一個狀態
    const std::map<std::pair<std::string, std::string>, std::string> table = {
        {{"new", "admit"}, "ready"},
        {{"ready", "dispatch"}, "running"},
        {{"running", "timeout"}, "ready"},
        {{"running", "wait"}, "waiting"},
        {{"waiting", "wake"}, "ready"},
        {{"running", "exit"}, "terminated"},
    };
    const std::vector<std::string> events = {"admit", "dispatch", "wait", "dispatch", "wake", "dispatch", "exit"};
    std::string state = "new", sep;
    for (const auto &event : events) {
        auto it = table.find({state, event});
        if (it != table.end()) state = it->second;
        std::cout << sep << (it != table.end() ? it->second : "refused");
        sep = " ";
    }
    std::cout << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>

enum class State { New, Ready, Running, Waiting, Terminated };

const char *name(State s) {
    static const char *names[] = {"new", "ready", "running", "waiting", "terminated"};
    return names[static_cast<int>(s)];
}

// 行程控制區塊：作業系統記住一個行程的地方（這裡只記編號和狀態）
struct PCB {
    int pid;
    State state = State::New;

    // 目前的狀態對了才換，回傳有沒有換成功
    bool move(State expected, State to) {
        if (state != expected) return false;
        state = to;
        return true;
    }
    bool admit() { return move(State::New, State::Ready); }
    bool dispatch() { return move(State::Ready, State::Running); }
    bool timeout() { return move(State::Running, State::Ready); }
    bool wait_io() { return move(State::Running, State::Waiting); }
    bool wake() { return move(State::Waiting, State::Ready); }
    bool finish() { return move(State::Running, State::Terminated); }
};

int main() {
    PCB p{1};
    std::string sep;
    auto report = [&](bool ok) {
        std::cout << sep << (ok ? name(p.state) : "refused");
        sep = " ";
    };
    report(p.admit());
    report(p.dispatch());
    report(p.wait_io());
    report(p.dispatch());   // 還在等 I/O，不能排到 CPU
    report(p.wake());
    report(p.dispatch());
    report(p.finish());
    std::cout << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.HashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        // 轉換表：「目前狀態:事件」→ 下一個狀態
        Map<String, String> table = new HashMap<>();
        table.put("new:admit", "ready");
        table.put("ready:dispatch", "running");
        table.put("running:timeout", "ready");
        table.put("running:wait", "waiting");
        table.put("waiting:wake", "ready");
        table.put("running:exit", "terminated");

        String[] events = {"admit", "dispatch", "wait", "dispatch", "wake", "dispatch", "exit"};
        String state = "new";
        StringBuilder out = new StringBuilder();
        for (String event : events) {
            String to = table.get(state + ":" + event);
            if (to != null) state = to;
            if (out.length() > 0) out.append(' ');
            out.append(to != null ? to : "refused");
        }
        System.out.println(out);
    }
}
`,
        handmade: `public class Main {
    enum State { NEW, READY, RUNNING, WAITING, TERMINATED }

    // 行程控制區塊：作業系統記住一個行程的地方（這裡只記編號和狀態）
    static class PCB {
        final int pid;
        State state = State.NEW;

        PCB(int pid) {
            this.pid = pid;
        }

        // 目前的狀態對了才換，回傳有沒有換成功
        boolean move(State expected, State to) {
            if (state != expected) return false;
            state = to;
            return true;
        }

        boolean admit() { return move(State.NEW, State.READY); }
        boolean dispatch() { return move(State.READY, State.RUNNING); }
        boolean timeout() { return move(State.RUNNING, State.READY); }
        boolean waitIo() { return move(State.RUNNING, State.WAITING); }
        boolean wake() { return move(State.WAITING, State.READY); }
        boolean finish() { return move(State.RUNNING, State.TERMINATED); }
    }

    static final StringBuilder out = new StringBuilder();

    static void report(boolean ok, PCB p) {
        if (out.length() > 0) out.append(' ');
        out.append(ok ? p.state.name().toLowerCase() : "refused");
    }

    public static void main(String[] args) {
        PCB p = new PCB(1);
        report(p.admit(), p);
        report(p.dispatch(), p);
        report(p.waitIo(), p);
        report(p.dispatch(), p);   // 還在等 I/O，不能排到 CPU
        report(p.wake(), p);
        report(p.dispatch(), p);
        report(p.finish(), p);
        System.out.println(out);
    }
}
`,
      },
      python: {
        builtin: `# 轉換表：(目前狀態, 事件) → 下一個狀態
TABLE = {
    ("new", "admit"): "ready",
    ("ready", "dispatch"): "running",
    ("running", "timeout"): "ready",
    ("running", "wait"): "waiting",
    ("waiting", "wake"): "ready",
    ("running", "exit"): "terminated",
}

state = "new"
out = []
for event in ["admit", "dispatch", "wait", "dispatch", "wake", "dispatch", "exit"]:
    to = TABLE.get((state, event))
    if to:
        state = to
    out.append(to or "refused")
print(" ".join(out))
`,
        handmade: `class PCB:
    """行程控制區塊：作業系統記住一個行程的地方（這裡只記編號和狀態）"""

    def __init__(self, pid):
        self.pid = pid
        self.state = "new"

    def move(self, expected, to):
        """目前的狀態對了才換，回傳有沒有換成功"""
        if self.state != expected:
            return False
        self.state = to
        return True

    def admit(self):
        return self.move("new", "ready")

    def dispatch(self):
        return self.move("ready", "running")

    def timeout(self):
        return self.move("running", "ready")

    def wait_io(self):
        return self.move("running", "waiting")

    def wake(self):
        return self.move("waiting", "ready")

    def finish(self):
        return self.move("running", "terminated")


p = PCB(1)
out = []
# 第四步還在等 I/O，不能排到 CPU
for step in (p.admit, p.dispatch, p.wait_io, p.dispatch, p.wake, p.dispatch, p.finish):
    out.append(p.state if step() else "refused")
print(" ".join(out))
`,
      },
      output: 'ready running waiting refused ready running terminated',
    },
    // 沙盒：一個行程的五個狀態，六個事件各是一顆鈕；目前狀態不對的事件按了不會動，說明為什麼不行
    sandbox: {
      ops: Object.entries(EVENTS).map(([op, e]) => ({ op, label: e.label })),
      errors: {
        admit: '只有剛建立的行程，才要等作業系統允許進入；它已經進來了。',
        dispatch: '只有就緒的行程能排到 CPU。在等待的要先等 I/O 完成、回到就緒。',
        timeout: '只有正在執行的行程，才會被時間到打斷。',
        wait: '只有正在執行的行程，才會發出 I/O 請求。',
        wake: '只有在等待的行程，I/O 完成才跟它有關。',
        exit: '行程要在執行中跑完最後一行，才會結束。',
        done: '這個行程已經結束了，按「重來」建立新的。',
      },
      init() { return { state: 'new', last: null, error: null }; },
      apply(s, op) {
        if (s.state === 'terminated') return { ...s, last: null, error: 'done' };
        const e = EVENTS[op];
        if (e.from !== s.state) return { ...s, last: null, error: op };
        return { state: e.to, last: op, error: null };
      },
      label(op) { const e = EVENTS[op]; return `${e.label}：${ZH[e.from]} → ${ZH[e.to]}`; },
    },
    // 五個狀態的橢圓與六條箭頭；目前的狀態上黃色，剛走過的那條箭頭底下墊一條粗黃線
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, { state, last }) {
      const W = 320, H = 200;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const at = (name) => NODES[name];
      // 從橢圓中心往 (ux, uy) 方向走到邊上的距離
      const reach = (ux, uy) => 1 / Math.sqrt((ux / RX) ** 2 + (uy / RY) ** 2);
      Object.entries(EVENTS).forEach(([op, e], i) => {
        const [x1, y1] = at(e.from), [x2, y2] = at(e.to);
        const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
        const off = OFFSET[op] || 0, nx = -uy * off, ny = ux * off, r = reach(ux, uy);
        const sx = x1 + ux * r + nx, sy = y1 + uy * r + ny, ex = x2 - ux * r + nx, ey = y2 - uy * r + ny;
        if (op === last) svg.append(rc.line(sx, sy, ex, ey, { stroke: NEW, strokeWidth: 7, roughness: 0.6, seed: 40 + i }));
        svg.append(rc.line(sx, sy, ex, ey, { stroke: INK, strokeWidth: op === last ? 2.2 : 1.3, roughness: 0.8, seed: 20 + i }));
        for (const turn of [0.45, -0.45]) {
          const a = Math.atan2(uy, ux) + Math.PI + turn;
          svg.append(rc.line(ex, ey, ex + Math.cos(a) * 8, ey + Math.sin(a) * 8, { stroke: INK, strokeWidth: 1.3, roughness: 0.5, seed: 30 + i }));
        }
      });
      Object.keys(NODES).forEach((name, i) => {
        const [x, y] = at(name), now = name === state;
        svg.append(rc.ellipse(x, y, RX * 2, RY * 2,
          { stroke: INK, fill: now ? NEW : FILL, fillStyle: now ? 'solid' : 'hachure', hachureGap: 5, roughness: 1, seed: 10 + i }));
        svgText(svg, x, y, ZH[name], 14);
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('os', 'process', page);
})(typeof window !== 'undefined' ? window : globalThis);
