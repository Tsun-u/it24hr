// classroom/ai_intro/agent.js — 人工智慧概論小教室「代理人」這一頁：講義內容、兩個房間的掃地機器人沙盒（寫法見 classroom-handout skill）
(function (root) {
  const ROOMS = ['A', 'B'];
  // 一步：看自己這一間 → 照規則選動作 → 做。memory 是「記得哪幾間乾淨」的那一種
  function decide(s) {
    const known = s.known.map((clean, i) => clean || (s.memory && i === s.at && !s.dirty[i]));
    if (s.dirty[s.at]) return { action: '吸', known };
    if (s.memory && known.every(Boolean)) return { action: '停', known };
    return { action: s.at === 0 ? '往右' : '往左', known };
  }
  const begin = (memory, op) => ({ memory, at: 0, dirty: [true, true], known: [false, false], steps: 0, wasted: 0, action: null, saw: null, last: { op }, error: null });

  const page = {
    definition: '代理人（agent）是一個會感測環境、照看到的情況做決定、再動手改變環境的東西。',
    analogy: '掃地機器人看到牆就轉彎，看到髒就多掃兩圈，快沒電就自己回去充電。你出門的時候，沒有人在旁邊按按鈕。',
    review: [
      '家裡只有 A、B 兩個房間，都髒了。機器人只看得到自己站的這一間髒不髒，會做的事只有三件：吸、往左、往右。換你來當機器人，你會照什麼規則動？先想一想。',
      '最直覺的一條是：髒就吸，乾淨就去另一間。照著走，兩間很快就乾淨了。可是接下來呢？它在 A，看到乾淨，去 B；在 B，看到乾淨，去 A。它不知道自己已經做完了，會一直走到沒電。',
      { quote: '只看眼前，做得完事情，卻不知道做完了；要記得看過什麼，才知道什麼時候可以停。' },
    ],
    summary: '沒有人按按鈕，它也能把家裡掃乾淨，因為它一直在做同樣的三件事：看、決定、動手。這門課後面的每一支程式都可以這樣看：它看得到什麼、它能做什麼、它想達成什麼。下次有人說「讓 AI 代理人幫你處理」，你也可以先問這三件事，就知道它會在哪裡卡住。',
    frames: ['step', 'step', 'step', 'step', 'step', 'step'],
    uses: [
      '冷氣的恆溫控制：看溫度，決定開或關壓縮機，屋子變涼。',
      '遊戲裡的對手：看你站在哪裡，決定追過來、躲起來還是補血。',
      '倉庫的搬貨機器人：看前面有沒有障礙、貨架在哪裡，決定走哪一條路。',
      '會替你操作電腦的 AI 助理：看畫面或檔案的內容，決定點哪裡、改哪一行，做完再看一次結果。',
    ],
    concept: [
      '代理人活在一個環境（environment）裡。它用感測器（sensor）知道環境現在的樣子，用致動器（actuator）做出動作。掃地機器人的感測器是碰撞開關和灰塵偵測，致動器是輪子和吸嘴；一支程式的感測器可以是讀進來的檔案，致動器是它送出去的指令。',
      '怎樣算做得好，要由人先講清楚，例如「地板乾淨，而且少用電」。照著目前知道的事，選出最可能把這件事做好的動作，這種代理人叫理性代理人（rational agent）。理性不代表每次都對：你帶了傘結果沒下雨，照出門前知道的降雨機率，帶傘仍然是合理的決定。',
      '最簡單的一種只看眼前：看到什麼就做什麼，叫反射型代理人（simple reflex agent）。它的規則短、反應快，可是記不得剛才看過什麼。',
      '加上記憶，它就能記住看不到的地方是什麼樣子；再加上目標，它會先想「做了這個動作，離目標會不會近一點」。下一頁開始的搜尋，就是在幫有目標的代理人往前想好幾步。再往後，會從結果調整自己做法的，就是會學習的代理人。',
      '同一個代理人，換一個環境可能就不行了，所以要先看環境：全部都看得到嗎（下棋看得到整個棋盤，打撲克牌看不到別人的牌）？做了動作，結果一定嗎？有沒有別人在跟你搶？這幾個答案，決定了該用後面哪一頁的方法。',
    ],
    traps: [
      { wrong: '代理人一定是機器人，要有身體', right: '只要會感測、會決定、會動手就算。一支只在電腦裡跑的程式，讀進資料、送出指令，也是代理人。' },
      { wrong: '理性代理人每次都會選到最好的結果', right: '它選的是照目前知道的事，看起來最好的那一個。它不知道的事發生了，結果還是可能不好。' },
      { wrong: '規則寫得越多，代理人就越聰明', right: '沙盒裡的機器人缺的是記憶，再多寫幾條「看到乾淨就換一間」，它還是不知道自己做完了。先看它少了什麼資訊。' },
      { wrong: '目標隨便講一下，它自己會懂', right: '它只會照你講的那個去做。只說「吸到越多灰塵越好」，把灰塵倒出來再吸一次，分數也會變高。' },
    ],
    code: {
      c: {
        builtin: `#include <stdbool.h>
#include <stdio.h>

/* 兩個房間的掃地機器人走 steps 步，回傳有用的動作（吸，或去還沒掃過的那一間）有幾次 */
int run(bool has_memory, int steps, int *wasted) {
    bool dirty[2] = {true, true};
    bool known_clean[2] = {false, false};   /* 記得哪幾間是乾淨的 */
    int at = 0, useful = 0;
    *wasted = 0;
    for (int i = 0; i < steps; i++) {
        if (dirty[at]) {                    /* 看到髒：吸 */
            dirty[at] = false;
            useful++;
            continue;
        }
        known_clean[at] = true;
        if (has_memory && known_clean[0] && known_clean[1]) break;   /* 都記得是乾淨的：停 */
        at = 1 - at;                        /* 看到乾淨：去另一間 */
        if (dirty[at]) useful++;
        else (*wasted)++;
    }
    return useful;
}

int main(void) {
    int wasted;
    int useful = run(false, 8, &wasted);
    printf("reflex: %d useful, %d wasted\\n", useful, wasted);
    useful = run(true, 8, &wasted);
    printf("memory: %d useful, %d wasted\\n", useful, wasted);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 用一個整數的兩個位元記兩個房間：第 0 位是 A、第 1 位是 B，1 代表髒（或記得是乾淨的） */
int run(int has_memory, int steps, int *wasted) {
    unsigned dirty = 3, known_clean = 0;    /* 3 的二進位是 11：兩間都髒 */
    int at = 0, useful = 0;
    *wasted = 0;
    for (int i = 0; i < steps; i++) {
        unsigned here = 1u << at;
        if (dirty & here) {
            dirty &= ~here;                 /* 吸：把這一位清成 0 */
            useful++;
            continue;
        }
        known_clean |= here;                /* 記住：把這一位設成 1 */
        if (has_memory && known_clean == 3) break;
        at ^= 1;                            /* 0 變 1、1 變 0：去另一間 */
        if (dirty & (1u << at)) useful++;
        else (*wasted)++;
    }
    return useful;
}

int main(void) {
    int wasted;
    int useful = run(0, 8, &wasted);
    printf("reflex: %d useful, %d wasted\\n", useful, wasted);
    useful = run(1, 8, &wasted);
    printf("memory: %d useful, %d wasted\\n", useful, wasted);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <set>
#include <string>

// 兩個房間的掃地機器人走 steps 步，印出有用和白走的動作各幾次
void run(const std::string &name, bool has_memory, int steps) {
    std::set<char> dirty = {'A', 'B'};
    std::set<char> known_clean;  // 記得哪幾間是乾淨的
    char at = 'A';
    int useful = 0, wasted = 0;
    for (int i = 0; i < steps; i++) {
        if (dirty.count(at)) {  // 看到髒：吸
            dirty.erase(at);
            useful++;
            continue;
        }
        known_clean.insert(at);
        if (has_memory && known_clean.size() == 2) break;  // 都記得是乾淨的：停
        at = at == 'A' ? 'B' : 'A';                        // 看到乾淨：去另一間
        if (dirty.count(at)) useful++;
        else wasted++;
    }
    std::cout << name << ": " << useful << " useful, " << wasted << " wasted\\n";
}

int main() {
    run("reflex", false, 8);
    run("memory", true, 8);
}
`,
        handmade: `#include <iostream>

// 用一個整數的兩個位元記兩個房間：第 0 位是 A、第 1 位是 B，1 代表髒（或記得是乾淨的）
void run(const char *name, bool has_memory, int steps) {
    unsigned dirty = 0b11, known_clean = 0;
    int at = 0, useful = 0, wasted = 0;
    for (int i = 0; i < steps; i++) {
        unsigned here = 1u << at;
        if (dirty & here) {
            dirty &= ~here;  // 吸：把這一位清成 0
            useful++;
            continue;
        }
        known_clean |= here;  // 記住：把這一位設成 1
        if (has_memory && known_clean == 0b11) break;
        at ^= 1;              // 0 變 1、1 變 0：去另一間
        if (dirty & (1u << at)) useful++;
        else wasted++;
    }
    std::cout << name << ": " << useful << " useful, " << wasted << " wasted\\n";
}

int main() {
    run("reflex", false, 8);
    run("memory", true, 8);
}
`,
      },
      java: {
        builtin: `import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    // 兩個房間的掃地機器人走 steps 步，印出有用和白走的動作各幾次
    static void run(String name, boolean hasMemory, int steps) {
        Set<Character> dirty = new HashSet<>(List.of('A', 'B'));
        Set<Character> knownClean = new HashSet<>();  // 記得哪幾間是乾淨的
        char at = 'A';
        int useful = 0, wasted = 0;
        for (int i = 0; i < steps; i++) {
            if (dirty.remove(at)) {  // 看到髒：吸
                useful++;
                continue;
            }
            knownClean.add(at);
            if (hasMemory && knownClean.size() == 2) break;  // 都記得是乾淨的：停
            at = at == 'A' ? 'B' : 'A';                      // 看到乾淨：去另一間
            if (dirty.contains(at)) useful++;
            else wasted++;
        }
        System.out.println(name + ": " + useful + " useful, " + wasted + " wasted");
    }

    public static void main(String[] args) {
        run("reflex", false, 8);
        run("memory", true, 8);
    }
}
`,
        handmade: `public class Main {
    // 用一個整數的兩個位元記兩個房間：第 0 位是 A、第 1 位是 B，1 代表髒（或記得是乾淨的）
    static void run(String name, boolean hasMemory, int steps) {
        int dirty = 0b11, knownClean = 0;
        int at = 0, useful = 0, wasted = 0;
        for (int i = 0; i < steps; i++) {
            int here = 1 << at;
            if ((dirty & here) != 0) {
                dirty &= ~here;  // 吸：把這一位清成 0
                useful++;
                continue;
            }
            knownClean |= here;  // 記住：把這一位設成 1
            if (hasMemory && knownClean == 0b11) break;
            at ^= 1;             // 0 變 1、1 變 0：去另一間
            if ((dirty & (1 << at)) != 0) useful++;
            else wasted++;
        }
        System.out.println(name + ": " + useful + " useful, " + wasted + " wasted");
    }

    public static void main(String[] args) {
        run("reflex", false, 8);
        run("memory", true, 8);
    }
}
`,
      },
      python: {
        builtin: `def run(name, has_memory, steps):
    """兩個房間的掃地機器人走 steps 步，印出有用和白走的動作各幾次"""
    dirty = {"A", "B"}
    known_clean = set()  # 記得哪幾間是乾淨的
    at = "A"
    useful = wasted = 0
    for _ in range(steps):
        if at in dirty:  # 看到髒：吸
            dirty.remove(at)
            useful += 1
            continue
        known_clean.add(at)
        if has_memory and known_clean == {"A", "B"}:
            break        # 都記得是乾淨的：停
        at = "B" if at == "A" else "A"  # 看到乾淨：去另一間
        if at in dirty:
            useful += 1
        else:
            wasted += 1
    print(f"{name}: {useful} useful, {wasted} wasted")


run("reflex", False, 8)
run("memory", True, 8)
`,
        handmade: `def run(name, has_memory, steps):
    """用一個整數的兩個位元記兩個房間：第 0 位是 A、第 1 位是 B，1 代表髒（或記得是乾淨的）"""
    dirty, known_clean = 0b11, 0
    at = useful = wasted = 0
    for _ in range(steps):
        here = 1 << at
        if dirty & here:
            dirty &= ~here   # 吸：把這一位清成 0
            useful += 1
            continue
        known_clean |= here  # 記住：把這一位設成 1
        if has_memory and known_clean == 0b11:
            break
        at ^= 1              # 0 變 1、1 變 0：去另一間
        if dirty & (1 << at):
            useful += 1
        else:
            wasted += 1
    print(f"{name}: {useful} useful, {wasted} wasted")


run("reflex", False, 8)
run("memory", True, 8)
`,
      },
      output: 'reflex: 3 useful, 5 wasted\nmemory: 3 useful, 0 wasted',
    },
    tryit: [
      { prompt: '換成三個房間排成一排：A、B、C，全部都髒，機器人從 A 開始，一次只能走到隔壁。它記得看過的每一間，三間都記得是乾淨的就停。照「髒就吸，乾淨就往還沒看過的那邊走」，一共做幾個動作會停？', extends: 'review',
        options: ['3 個', '5 個', '6 個', '不會停'],
        answer: 1,
        why: ['只算了吸三次，中間還要走過去。', '吸 A、往右、吸 B、往右、吸 C，五個動作之後三間都記得是乾淨的，就停了。', '多算了一個。吸完 C 就知道三間都乾淨，不用再走。', '不會停的是只看眼前的那一種，它不記得哪幾間看過了。'] },
      { prompt: '下面哪一個最適合只看眼前、不用記憶的反射型代理人？',
        options: ['溫度高於 28 度就開、低於 26 度就關的冷氣', '打撲克牌的程式', '幫你規劃三天行程的助理', '在陌生大樓裡找出口的機器人'],
        answer: 0,
        why: ['看到現在的溫度就知道該做什麼，不用記得之前發生過什麼。', '別人出過哪些牌很重要，不記得就猜不出對方手上剩什麼。', '後面的安排要看前面排了什麼，只看眼前排不出來。', '不記得走過哪裡，很容易一直繞圈子。'] },
      { prompt: '氣象說降雨機率 90%，你帶了傘，結果整天出太陽。照這一頁的說法，這個決定理性嗎？',
        options: ['不理性，因為結果用不到傘', '理性，照出門時知道的事，帶傘是合理的選擇', '要等明天的天氣才知道', '理性只能拿來說機器，不能說人'],
        answer: 1,
        why: ['理性看的是做決定那時候知道什麼，不是事後的結果。', '出門時知道九成會下雨，帶傘最可能讓你不淋濕。後來沒下雨，不會讓這個決定變成錯的。', '明天的天氣跟今天出門時的決定沒有關係。', '這個說法本來就是從「怎樣算合理的決定」來的，人和機器都能用。'] },
    ],
    // 沙盒：「下一步」照規則做一個動作；「換成記得看過的」在兩種機器人之間切換，從頭開始
    sandbox: {
      ops: [{ op: 'step', label: '下一步' }, { op: 'swap', label: '換另一種機器人' }],
      hint: '看它做完之後知不知道要停。這一台只看眼前：髒就吸，乾淨就去另一間。先多按幾次「下一步」，再換另一種比比看。',
      errors: { stopped: '它記得兩間都乾淨了，已經停下來。按「換另一種機器人」比比看。' },
      init() { return begin(false, null); },
      apply(s, op) {
        if (op === 'swap') return begin(!s.memory, op);
        if (s.action === '停') return { ...s, last: { op }, error: 'stopped' };
        const { action, known } = decide(s);
        const next = { ...s, known, action, saw: s.dirty[s.at] ? '髒' : '乾淨', last: { op }, error: null };
        if (action === '停') return next;
        if (action === '吸') return { ...next, steps: s.steps + 1, dirty: s.dirty.map((d, i) => d && i !== s.at) };
        const at = 1 - s.at;
        return { ...next, at, steps: s.steps + 1, wasted: s.wasted + (s.dirty[at] ? 0 : 1) };
      },
      label(op, s) {
        if (op === 'swap') return s.memory ? '換成記得看過哪幾間的機器人\n兩間都記得是乾淨的，就會停' : '換成只看眼前的機器人\n髒就吸，乾淨就去另一間';
        const from = s.action === '往右' ? 'A' : s.action === '往左' ? 'B' : ROOMS[s.at];
        const line = `在 ${from} 看到${s.saw}：${s.action}`;
        if (s.action === '停') return `${line}\n兩間都記得是乾淨的，一共 ${s.steps} 個動作`;
        return `${line}\n${s.dirty.some(Boolean) ? `第 ${s.steps} 個動作` : `兩間都乾淨了${s.wasted ? `，它還在走，白走 ${s.wasted} 次` : '，可是它不知道'}`}`;
      },
    },
    // 兩個房間，髒的上斜線灰點、機器人是黃色圓；下面是它記得的事
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 208, ROOM = 146;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      ROOMS.forEach((name, i) => {
        const x = 10 + i * (ROOM + 8);
        svg.append(rc.rectangle(x, 26, ROOM, 112, { ...line, fill: s.dirty[i] ? '#ffffff' : FILL, seed: 580 + i }));
        svgText(svg, x + ROOM / 2, 12, `${name}：${s.dirty[i] ? '髒' : '乾淨'}`, 14);
        if (s.dirty[i]) [[22, 24], [48, 14], [112, 20], [128, 44], [26, 84], [58, 98], [104, 94], [130, 84]].forEach(([dx, dy], k) => svg.append(rc.circle(x + dx, 26 + dy, 7, { ...line, stroke: '#8a7a5c', fill: '#b8a67f', seed: 590 + k })));
      });
      const cx = 10 + s.at * (ROOM + 8) + ROOM / 2;
      svg.append(rc.circle(cx, 82, 54, { ...line, fill: NEW, seed: 610 }));
      svgText(svg, cx, 82, s.action || '？', 14);
      const remembers = ROOMS.filter((_, i) => s.known[i]);
      svgText(svg, W / 2, 160, s.memory ? '會記得看過的機器人' : '只看眼前的機器人', 14);
      svgText(svg, W / 2, 184, s.memory ? `記得乾淨的：${remembers.length ? remembers.join('、') : '還沒有'}` : `動作 ${s.steps} 次，白走 ${s.wasted} 次`, 13);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'agent', page);
})(typeof window !== 'undefined' ? window : globalThis);
