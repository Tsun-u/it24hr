// classroom/ai_intro/expert_system.js — 人工智慧概論小教室「規則與專家系統」這一頁：講義內容、網路故障三條規則往下推與往回問的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 每個節點的名字和圖上的位置；四個觀察到的事、三個推出來的結論
  const NODES = {
    provider: { text: '業者的設備故障', at: [160, 22] },
    line: { text: '外面的線路不通', at: [84, 84] }, neighbor: { text: '鄰居也不能上網', at: [240, 84] },
    outside: { text: '問題不在家裡', at: [84, 146] }, light: { text: '網路燈沒有亮', at: [240, 146] },
    wifi: { text: '連得上 Wi-Fi', at: [84, 208] }, sites: { text: '網站都打不開', at: [240, 208] },
  };
  const FACTS = ['wifi', 'sites', 'light', 'neighbor'];
  const RULES = [{ when: ['wifi', 'sites'], then: 'outside' }, { when: ['outside', 'light'], then: 'line' }, { when: ['line', 'neighbor'], then: 'provider' }];
  const name = (id) => NODES[id].text;
  const ruleText = ({ when, then }) => `如果${when.map(name).join('、')}，就是${name(then)}`;

  // 前向：從看到的事出發，每一步用上一條規則
  const forward = RULES.map((rule, i) => ({ known: [...FACTS, ...RULES.slice(0, i + 1).map(r => r.then)], doubt: [], lit: [...rule.when, rule.then], text: `${ruleText(rule)}\n${i === RULES.length - 1 ? '沒有新的可以推了，這就是結論' : `多知道一件事：${name(rule.then)}`}` }));
  // 反向：從懷疑的事出發，缺什麼就往下找；規則推得出來的先放著，其他的開口問
  function chainBack() {
    const steps = [], known = [], doubt = [];
    const push = (lit, text) => steps.push({ known: [...known], doubt: [...doubt], lit: [lit], text });
    const prove = (id) => {
      const rule = RULES.find(r => r.then === id);
      if (!rule) { known.push(id); push(id, `問客人：是不是「${name(id)}」？\n客人說是`); return; }
      doubt.push(id);
      push(id, `懷疑是「${name(id)}」\n要先確定：${rule.when.map(name).join('、')}`);
      rule.when.forEach(prove);
      doubt.splice(doubt.indexOf(id), 1); known.push(id);
      push(id, `兩件都確定了\n所以「${name(id)}」成立`);
    };
    prove('provider');
    return steps;
  }
  const WAYS = [{ title: '從看到的往上推', start: FACTS, steps: forward }, { title: '從懷疑的往下問', start: [], steps: chainBack() }];

  const page = {
    definition: '專家系統（expert system）把專家的知識寫成很多條「如果……就……」的規則，電腦照著規則一條一條推，推出結論。',
    analogy: '家裡網路斷了，你打給客服。他問你連不連得上 Wi-Fi、是不是每個網站都打不開、機器上的燈有沒有亮、鄰居能不能上網。問完第四題，他就說是他們的設備出問題了。他沒看過你家，怎麼知道的？',
    review: [
      { text: '他手上有一條一條的規則，例如「如果外面的線路不通，而且鄰居也不能上網，就是業者的設備故障」。你已經確定鄰居也不能上網了，能不能直接下結論？', see: 'discrete/implication' },
      '還不行，「外面的線路不通」還沒確定，而它自己也是另一條規則的結論。所以要再往下找：哪一條規則推得出它？那一條又需要知道什麼？一直找到可以直接看到、可以開口問的事為止。',
      { quote: '一條規則的結論，可以拿去當下一條規則的條件，一條接一條串起來。' },
    ],
    summary: '客服不用看過你家，因為老師傅的經驗已經寫成規則，他只是照著規則問缺的那幾件事。規則推出來的答案說得出理由，這是它最大的長處。下次你要教別人做一件事，試著寫成「如果……就……」：寫得出來的，電腦也能學；寫不出來的，要靠後面會講的「從例子學」。',
    frames: ['step', 'step', 'step', 'swap', 'step', 'step', 'step', 'step'],
    uses: [
      '客服的問題流程：問什麼、下一題問什麼，背後就是一套規則。',
      '報稅和保險的計算：規定本來就是一條一條寫好的，程式照著套，每一筆都說得出是依哪一條。',
      '工廠機器的警報：溫度過高而且風扇沒轉，就先停機。這種決定要快，也要看得出原因。',
      { text: '替客人配電腦：1980 年，美國的電腦公司 DEC 已經在工廠裡固定使用一套叫 R1 的專家系統，用 772 條規則替客人訂的電腦配零件。', cite: ['r1'] },
    ],
    concept: [
      '專家系統分成兩個部分。知識庫（knowledge base）放規則和已經知道的事，由懂這一行的人提供；推論引擎（inference engine）負責照規則推，它不懂任何專業。所以換一套規則，同一個引擎就能從修網路變成修冷氣。',
      '往上推的叫前向鏈結（forward chaining，也譯作正向鍊接）：從已經知道的事出發，看哪一條規則的條件都滿足了，就把結論也加進「已經知道」，一直做到沒有新的可以加。適合資料一次就收齊、想看看能推出什麼的時候。',
      '往下問的叫反向鏈結（backward chaining，也譯作反向鍊接）：從懷疑的結論出發，找出哪一條規則推得出它，再去確定那一條的條件，缺什麼才問什麼。適合問一題要花時間的時候，客服就是這樣問你的。',
      { text: '把知識寫成電腦能推的樣子，叫知識表示（knowledge representation）。「如果……就……」的規則是其中一種，更嚴謹的寫法是命題邏輯和一階邏輯，條件和結論的關係跟離散數學講的一樣。', see: ['discrete/proposition', 'discrete/implication'] },
      { text: '它的弱點在知識要從人腦搬出來。很多專家做得到卻說不清楚，規則一多還會互相衝突，情況一變就要有人去改。有名的例子是 1970 年代史丹佛大學做的 MYCIN，它替感染的病人建議用什麼抗生素，是很重要的研究，但開發者自己寫道，它從來沒有真的在照顧病人的日常工作裡使用。', cite: ['mycin'] },
    ],
    traps: [
      { wrong: '有很多如果和就的程式，就是專家系統', right: '關鍵是規則和推論分開放。規則直接寫死在程式裡，改一條就要改程式；專家系統只要換知識庫，引擎不用動。' },
      { wrong: '結論成立了，條件就一定都成立', right: '規則只保證「條件成立，結論就成立」。外面的線路不通，也可能是別的原因造成的，不代表這條規則的條件都發生了。', see: 'discrete/implication' },
      { wrong: '反向鏈結就是把規則倒過來用', right: '規則的方向沒有變，變的是找的順序：先想要證明什麼，再去確定它需要的條件。' },
      { wrong: '專家系統過時了，現在沒有人用', right: '報稅、保險、機器警報這些規定清楚、又要說得出理由的地方，照規則推還是很合適，只是大家不再叫它人工智慧。' },
    ],
    code: {
      c: {
        builtin: `#include <stdbool.h>
#include <stdio.h>
#include <string.h>

typedef struct { const char *when[2]; const char *then; } Rule;
const Rule rules[] = {
    {{"wifi_ok", "sites_down"}, "outside"},
    {{"outside", "light_off"}, "line_down"},
    {{"line_down", "neighbor_down"}, "provider_fault"},
    {{"line_down", "neighbor_ok"}, "home_wire_fault"},
};
const int rule_count = 4;
const char *seen[] = {"wifi_ok", "sites_down", "light_off", "neighbor_down"};   /* 看得到、問得到的事 */

const char *known[16];
int known_count = 0;

bool is_known(const char *fact) {
    for (int i = 0; i < known_count; i++) if (strcmp(known[i], fact) == 0) return true;
    return false;
}

/* 從已知的事往上推，直到沒有新的 */
void forward(void) {
    bool changed = true;
    while (changed) {
        changed = false;
        for (int i = 0; i < rule_count; i++) {
            if (is_known(rules[i].then) || !is_known(rules[i].when[0]) || !is_known(rules[i].when[1])) continue;
            known[known_count++] = rules[i].then;
            printf(" %s", rules[i].then);
            changed = true;
        }
    }
}

/* 想證明 goal：找推得出它的規則，條件一個一個去證明；沒有規則就開口問 */
bool backward(const char *goal) {
    bool has_rule = false;
    for (int i = 0; i < rule_count; i++) {
        if (strcmp(rules[i].then, goal) != 0) continue;
        has_rule = true;
        if (backward(rules[i].when[0]) && backward(rules[i].when[1])) return true;
    }
    if (has_rule) return false;
    printf(" %s?", goal);
    for (int i = 0; i < 4; i++) if (strcmp(seen[i], goal) == 0) return true;
    return false;
}

int main(void) {
    for (int i = 0; i < 4; i++) known[known_count++] = seen[i];
    printf("forward:");
    forward();
    printf("\\nbackward:");
    bool result = backward("provider_fault");
    printf(" -> %s\\n", result ? "yes" : "no");
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 每一件事是一個位元，知道的事合成一個整數；規則 i 是「A[i] 而且 B[i]，就 THEN[i]」 */
enum { WIFI_OK = 1, SITES_DOWN = 2, LIGHT_OFF = 4, NEIGHBOR_DOWN = 8, NEIGHBOR_OK = 16,
       OUTSIDE = 32, LINE_DOWN = 64, PROVIDER_FAULT = 128, HOME_WIRE_FAULT = 256 };
const char *names[] = {"wifi_ok", "sites_down", "light_off", "neighbor_down", "neighbor_ok",
                       "outside", "line_down", "provider_fault", "home_wire_fault"};
const int A[] = {WIFI_OK, OUTSIDE, LINE_DOWN, LINE_DOWN};
const int B[] = {SITES_DOWN, LIGHT_OFF, NEIGHBOR_DOWN, NEIGHBOR_OK};
const int THEN[] = {OUTSIDE, LINE_DOWN, PROVIDER_FAULT, HOME_WIRE_FAULT};
const int seen = WIFI_OK | SITES_DOWN | LIGHT_OFF | NEIGHBOR_DOWN;

const char *name_of(int fact) {
    int i = 0;
    while (fact >> i != 1) i++;
    return names[i];
}

void forward(int known) {
    for (int changed = 1; changed; ) {
        changed = 0;
        for (int i = 0; i < 4; i++) {
            int need = A[i] | B[i];
            if ((known & THEN[i]) || (known & need) != need) continue;
            known |= THEN[i];
            printf(" %s", name_of(THEN[i]));
            changed = 1;
        }
    }
}

int backward(int goal) {
    int has_rule = 0;
    for (int i = 0; i < 4; i++) {
        if (THEN[i] != goal) continue;
        has_rule = 1;
        if (backward(A[i]) && backward(B[i])) return 1;
    }
    if (has_rule) return 0;
    printf(" %s?", name_of(goal));
    return (seen & goal) != 0;
}

int main(void) {
    printf("forward:");
    forward(seen);
    printf("\\nbackward:");
    int result = backward(PROVIDER_FAULT);
    printf(" -> %s\\n", result ? "yes" : "no");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <set>
#include <string>
#include <vector>

struct Rule { std::vector<std::string> when; std::string then; };
const std::vector<Rule> rules = {
    {{"wifi_ok", "sites_down"}, "outside"},
    {{"outside", "light_off"}, "line_down"},
    {{"line_down", "neighbor_down"}, "provider_fault"},
    {{"line_down", "neighbor_ok"}, "home_wire_fault"},
};
const std::set<std::string> seen = {"wifi_ok", "sites_down", "light_off", "neighbor_down"};  // 看得到、問得到的事

// 從已知的事往上推，直到沒有新的
void forward(std::set<std::string> known) {
    bool changed = true;
    while (changed) {
        changed = false;
        for (const Rule &rule : rules) {
            bool ready = !known.count(rule.then);
            for (const std::string &fact : rule.when) ready = ready && known.count(fact);
            if (!ready) continue;
            known.insert(rule.then);
            std::cout << " " << rule.then;
            changed = true;
        }
    }
}

// 想證明 goal：找推得出它的規則，條件一個一個去證明；沒有規則就開口問
bool backward(const std::string &goal) {
    bool has_rule = false;
    for (const Rule &rule : rules) {
        if (rule.then != goal) continue;
        has_rule = true;
        bool ok = true;
        for (const std::string &fact : rule.when) ok = ok && backward(fact);
        if (ok) return true;
    }
    if (has_rule) return false;
    std::cout << " " << goal << "?";
    return seen.count(goal) > 0;
}

int main() {
    std::cout << "forward:";
    forward(seen);
    std::cout << "\\nbackward:";
    bool result = backward("provider_fault");
    std::cout << " -> " << (result ? "yes" : "no") << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>

// 每一件事是一個位元，知道的事合成一個整數；規則 i 是「A[i] 而且 B[i]，就 THEN[i]」
enum { WIFI_OK = 1, SITES_DOWN = 2, LIGHT_OFF = 4, NEIGHBOR_DOWN = 8, NEIGHBOR_OK = 16,
       OUTSIDE = 32, LINE_DOWN = 64, PROVIDER_FAULT = 128, HOME_WIRE_FAULT = 256 };
const std::string names[] = {"wifi_ok", "sites_down", "light_off", "neighbor_down", "neighbor_ok",
                       "outside", "line_down", "provider_fault", "home_wire_fault"};
const int A[] = {WIFI_OK, OUTSIDE, LINE_DOWN, LINE_DOWN};
const int B[] = {SITES_DOWN, LIGHT_OFF, NEIGHBOR_DOWN, NEIGHBOR_OK};
const int THEN[] = {OUTSIDE, LINE_DOWN, PROVIDER_FAULT, HOME_WIRE_FAULT};
const int seen = WIFI_OK | SITES_DOWN | LIGHT_OFF | NEIGHBOR_DOWN;

std::string name_of(int fact) {
    int i = 0;
    while (fact >> i != 1) i++;
    return names[i];
}

void forward(int known) {
    for (bool changed = true; changed; ) {
        changed = false;
        for (int i = 0; i < 4; i++) {
            int need = A[i] | B[i];
            if ((known & THEN[i]) || (known & need) != need) continue;
            known |= THEN[i];
            std::cout << " " << name_of(THEN[i]);
            changed = true;
        }
    }
}

bool backward(int goal) {
    bool has_rule = false;
    for (int i = 0; i < 4; i++) {
        if (THEN[i] != goal) continue;
        has_rule = true;
        if (backward(A[i]) && backward(B[i])) return true;
    }
    if (has_rule) return false;
    std::cout << " " << name_of(goal) << "?";
    return (seen & goal) != 0;
}

int main() {
    std::cout << "forward:";
    forward(seen);
    std::cout << "\\nbackward:";
    bool result = backward(PROVIDER_FAULT);
    std::cout << " -> " << (result ? "yes" : "no") << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class Main {
    record Rule(List<String> when, String then) {}

    static final List<Rule> RULES = List.of(
        new Rule(List.of("wifi_ok", "sites_down"), "outside"),
        new Rule(List.of("outside", "light_off"), "line_down"),
        new Rule(List.of("line_down", "neighbor_down"), "provider_fault"),
        new Rule(List.of("line_down", "neighbor_ok"), "home_wire_fault"));
    static final Set<String> SEEN = Set.of("wifi_ok", "sites_down", "light_off", "neighbor_down");  // 看得到、問得到的事

    // 從已知的事往上推，直到沒有新的
    static void forward(Set<String> known) {
        boolean changed = true;
        while (changed) {
            changed = false;
            for (Rule rule : RULES) {
                if (known.contains(rule.then()) || !known.containsAll(rule.when())) continue;
                known.add(rule.then());
                System.out.print(" " + rule.then());
                changed = true;
            }
        }
    }

    // 想證明 goal：找推得出它的規則，條件一個一個去證明；沒有規則就開口問
    static boolean backward(String goal) {
        boolean hasRule = false;
        for (Rule rule : RULES) {
            if (!rule.then().equals(goal)) continue;
            hasRule = true;
            if (rule.when().stream().allMatch(Main::backward)) return true;
        }
        if (hasRule) return false;
        System.out.print(" " + goal + "?");
        return SEEN.contains(goal);
    }

    public static void main(String[] args) {
        System.out.print("forward:");
        forward(new HashSet<>(SEEN));
        System.out.print("\\nbackward:");
        boolean result = backward("provider_fault");
        System.out.println(" -> " + (result ? "yes" : "no"));
    }
}
`,
        handmade: `public class Main {
    // 每一件事是一個位元，知道的事合成一個整數；規則 i 是「A[i] 而且 B[i]，就 THEN[i]」
    static final int WIFI_OK = 1, SITES_DOWN = 2, LIGHT_OFF = 4, NEIGHBOR_DOWN = 8, NEIGHBOR_OK = 16;
    static final int OUTSIDE = 32, LINE_DOWN = 64, PROVIDER_FAULT = 128, HOME_WIRE_FAULT = 256;
    static final String[] NAMES = {"wifi_ok", "sites_down", "light_off", "neighbor_down", "neighbor_ok",
                                   "outside", "line_down", "provider_fault", "home_wire_fault"};
    static final int[] A = {WIFI_OK, OUTSIDE, LINE_DOWN, LINE_DOWN};
    static final int[] B = {SITES_DOWN, LIGHT_OFF, NEIGHBOR_DOWN, NEIGHBOR_OK};
    static final int[] THEN = {OUTSIDE, LINE_DOWN, PROVIDER_FAULT, HOME_WIRE_FAULT};
    static final int SEEN = WIFI_OK | SITES_DOWN | LIGHT_OFF | NEIGHBOR_DOWN;

    static String nameOf(int fact) {
        int i = 0;
        while (fact >> i != 1) i++;
        return NAMES[i];
    }

    static void forward(int known) {
        for (boolean changed = true; changed; ) {
            changed = false;
            for (int i = 0; i < 4; i++) {
                int need = A[i] | B[i];
                if ((known & THEN[i]) != 0 || (known & need) != need) continue;
                known |= THEN[i];
                System.out.print(" " + nameOf(THEN[i]));
                changed = true;
            }
        }
    }

    static boolean backward(int goal) {
        boolean hasRule = false;
        for (int i = 0; i < 4; i++) {
            if (THEN[i] != goal) continue;
            hasRule = true;
            if (backward(A[i]) && backward(B[i])) return true;
        }
        if (hasRule) return false;
        System.out.print(" " + nameOf(goal) + "?");
        return (SEEN & goal) != 0;
    }

    public static void main(String[] args) {
        System.out.print("forward:");
        forward(SEEN);
        System.out.print("\\nbackward:");
        boolean result = backward(PROVIDER_FAULT);
        System.out.println(" -> " + (result ? "yes" : "no"));
    }
}
`,
      },
      python: {
        builtin: `RULES = [
    (("wifi_ok", "sites_down"), "outside"),
    (("outside", "light_off"), "line_down"),
    (("line_down", "neighbor_down"), "provider_fault"),
    (("line_down", "neighbor_ok"), "home_wire_fault"),
]
SEEN = {"wifi_ok", "sites_down", "light_off", "neighbor_down"}  # 看得到、問得到的事


def forward(known):
    """從已知的事往上推，直到沒有新的"""
    changed = True
    while changed:
        changed = False
        for when, then in RULES:
            if then not in known and known.issuperset(when):
                known.add(then)
                print(f" {then}", end="")
                changed = True


def backward(goal):
    """想證明 goal：找推得出它的規則，條件一個一個去證明；沒有規則就開口問"""
    matching = [when for when, then in RULES if then == goal]
    if matching:
        return any(all(backward(fact) for fact in when) for when in matching)
    print(f" {goal}?", end="")
    return goal in SEEN


print("forward:", end="")
forward(set(SEEN))
print("\\nbackward:", end="")
result = backward("provider_fault")
print(f" -> {'yes' if result else 'no'}")
`,
        handmade: `# 每一件事是一個位元，知道的事合成一個整數；每條規則是 (條件一, 條件二, 結論)
NAMES = ["wifi_ok", "sites_down", "light_off", "neighbor_down", "neighbor_ok",
         "outside", "line_down", "provider_fault", "home_wire_fault"]
WIFI_OK, SITES_DOWN, LIGHT_OFF, NEIGHBOR_DOWN, NEIGHBOR_OK, OUTSIDE, LINE_DOWN, PROVIDER_FAULT, HOME_WIRE_FAULT = (
    1 << i for i in range(9))
RULES = [
    (WIFI_OK, SITES_DOWN, OUTSIDE),
    (OUTSIDE, LIGHT_OFF, LINE_DOWN),
    (LINE_DOWN, NEIGHBOR_DOWN, PROVIDER_FAULT),
    (LINE_DOWN, NEIGHBOR_OK, HOME_WIRE_FAULT),
]
SEEN = WIFI_OK | SITES_DOWN | LIGHT_OFF | NEIGHBOR_DOWN


def name_of(fact):
    i = 0
    while fact >> i != 1:
        i += 1
    return NAMES[i]


def forward(known):
    changed = True
    while changed:
        changed = False
        for a, b, then in RULES:
            need = a | b
            if known & then or known & need != need:
                continue
            known |= then
            print(f" {name_of(then)}", end="")
            changed = True


def backward(goal):
    has_rule = False
    for a, b, then in RULES:
        if then != goal:
            continue
        has_rule = True
        if backward(a) and backward(b):
            return True
    if has_rule:
        return False
    print(f" {name_of(goal)}?", end="")
    return SEEN & goal != 0


print("forward:", end="")
forward(SEEN)
print("\\nbackward:", end="")
result = backward(PROVIDER_FAULT)
print(f" -> {'yes' if result else 'no'}")
`,
      },
      output: 'forward: outside line_down provider_fault\nbackward: wifi_ok? sites_down? light_off? neighbor_down? -> yes',
    },
    tryit: [
      { prompt: '規則有三條：一、下雨而且沒帶傘，就會淋濕。二、淋濕而且吹冷氣，就會著涼。三、著涼就請假。現在知道下雨、沒帶傘、吹冷氣，用前向鏈結，會依序多知道哪些事？', extends: 'review',
        options: ['只有淋濕', '淋濕、著涼', '淋濕、著涼、請假', '請假、著涼、淋濕'],
        answer: 2,
        why: ['淋濕之後，第二條規則的兩個條件都齊了，可以繼續推。', '著涼也是第三條規則的條件，還可以再推一步。', '每推出一件事，就看它能不能湊齊下一條規則，一路推到沒有新的為止。', '請假要先有著涼，著涼要先有淋濕，順序不能倒過來。'] },
      { prompt: '修車師傅問客人一題要等很久才有回答，他想先懷疑一個最可能的原因，只問跟它有關的問題。這比較像哪一種？',
        options: ['前向鏈結', '反向鏈結', '兩種都不像', '從例子學'],
        answer: 1,
        why: ['前向鏈結是先把知道的事都收齊，再看能推出什麼。', '從懷疑的結論出發，缺什麼才問什麼，問的題目會最少。', '先有懷疑再去找證據，就是其中一種。', '他用的是已經知道的經驗，不是現場從很多例子裡找規律。'] },
      { prompt: '想把修網路的專家系統改成修冷氣，主要要換掉哪一個部分？',
        options: ['推論引擎', '知識庫', '兩個都要重寫', '螢幕的配色'],
        answer: 1,
        why: ['引擎只負責照規則推，它不知道規則在講網路還是冷氣。', '換上冷氣師傅的規則就好，推的方法一模一樣。', '這樣就失去把兩個部分分開的好處了。', '顏色不影響推論。'] },
    ],
    sources: [
      { id: 'r1', title: 'R1：替電腦配零件的專家系統論文，1980 年（人工智慧學會，英文）', url: 'https://cdn.aaai.org/AAAI/1980/AAAI80-076.pdf' },
      { id: 'mycin', title: '開發者回顧 MYCIN 的使用情況，1984 年（哥倫比亞大學網頁，英文）', url: 'https://people.dbmi.columbia.edu/~ehs7001/Buchanan-Shortliffe-1984/Chapter-32.pdf' },
    ],
    // 沙盒：「下一步」走一步推論；「換一個方向」在往上推、往下問之間切換，從頭開始
    sandbox: {
      ops: [{ op: 'step', label: '下一步' }, { op: 'swap', label: '換一個方向' }],
      hint: '目標是找出為什麼不能上網。藍色是已經看到的事，按「下一步」，看規則怎麼一條一條推到最上面。',
      errors: { done: '推完了：是業者的設備故障。按「換一個方向」，看客服是怎麼問的。' },
      init() { return { way: 0, step: 0, last: null, error: null }; },
      apply(s, op) {
        if (op === 'swap') return { way: 1 - s.way, step: 0, last: { op }, error: null };
        return s.step === WAYS[s.way].steps.length ? { ...s, last: { op }, error: 'done' } : { ...s, step: s.step + 1, last: { op }, error: null };
      },
      label(op, s) {
        const { title, steps } = WAYS[s.way];
        return op === 'swap' ? `${title}\n${s.way ? '一開始什麼都還不知道，先懷疑一個結論' : '先把看到的事都收齊'}` : steps[s.step - 1].text;
      },
    },
    // 一棵由規則串起來的樹：知道的藍色、懷疑中的寫問號、這一步用到的黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 254, BOX_W = 144, BOX_H = 34;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const { title, start, steps } = WAYS[s.way], { known, doubt, lit } = s.step ? steps[s.step - 1] : { known: start, doubt: [], lit: [] };
      RULES.forEach(({ when, then }, i) => when.forEach((id, j) => {
        const [x1, y1] = NODES[then].at, [x2, y2] = NODES[id].at;
        svg.append(rc.line(x1 + (x2 - x1) * 0.12, y1 + BOX_H / 2, x2, y2 - BOX_H / 2, { ...line, seed: 810 + i * 2 + j }));
      }));
      Object.entries(NODES).forEach(([id, { text, at: [x, y] }], i) => {
        const fill = lit.includes(id) ? NEW : known.includes(id) ? FILL : '#ffffff';
        svg.append(rc.rectangle(x - BOX_W / 2, y - BOX_H / 2, BOX_W, BOX_H, { ...line, fill, seed: 820 + i }));
        svgText(svg, x, y, `${text}${doubt.includes(id) ? '？' : ''}`, 14);
      });
      svgText(svg, W / 2, H - 10, title, 13);
      return svg;
    },
  };
  page.rules = { NODES, FACTS, RULES, WAYS };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'expert_system', page);
})(typeof window !== 'undefined' ? window : globalThis);
