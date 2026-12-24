// classroom/co/pipeline_hazard.js — 計算機組織小教室「管線危障」這一頁：講義內容、五個情境的時序表沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 五站管線；暫存器在同一拍裡先寫後讀；分支在執行站（第 3 拍）才知道結果，先猜不跳。
  // 數字：x6 = 10、x7 = 5、x9 = 4，x5 原本是 0。add 得 15，sub 應該得 11
  const NORMAL = ['擷', '解', '執', '記', '寫'];
  const WAIT = '等', DROP = '✕';
  const IDLE_FILL = '#d6d6d6';
  // 每個情境：標題、每一列（指令、第幾拍開始、每一拍在哪一站）、關鍵的格子 [第幾列, 第幾格]、圖上的兩行說明、沙盒的說明
  const SCENES = {
    ignore: {
      button: '不處理', title: '什麼都不處理',
      rows: [['add x5, x6, x7', 1, NORMAL], ['sub x8, x5, x9', 2, NORMAL]], marks: [[0, 4], [1, 1]],
      notes: ['sub 第 3 拍讀 x5，add 第 5 拍才寫', '讀到舊的 0：算出 -4，應該是 11'],
      say: '不處理：sub 第 3 拍去讀 x5，add 要到第 5 拍才寫進去\nsub 讀到舊的 0，算出 0 - 4 = -4，答案錯了',
    },
    stall: {
      button: '暫停', title: '暫停：等它寫回',
      rows: [['add x5, x6, x7', 1, NORMAL], ['sub x8, x5, x9', 2, ['擷', WAIT, WAIT, '解', '執', '記', '寫']]], marks: [[0, 4], [1, 3]],
      notes: ['sub 等 2 拍，第 5 拍才讀 x5', '答案對（11），一共 8 拍，多 2 拍'],
      say: '暫停：讓 sub 等 2 拍，第 5 拍 add 寫進 x5 之後才讀\n答案對了（15 - 4 = 11），但多花 2 拍',
    },
    forward: {
      button: '前饋', title: '前饋：算好就直接送過去',
      rows: [['add x5, x6, x7', 1, NORMAL], ['sub x8, x5, x9', 2, NORMAL]], marks: [[0, 2], [1, 2]],
      notes: ['add 第 3 拍算出 15，第 4 拍送進 sub 的 ALU', '答案對（11），一共 6 拍，不用等'],
      say: '前饋：add 第 3 拍就算出 15，第 4 拍直接送進 sub 的 ALU，不等它寫回\n答案對，一拍都不用等',
    },
    load: {
      button: '讀完馬上用', title: '前一道是 lw：讀完馬上用',
      rows: [['lw x5, 100(x0)', 1, NORMAL], ['sub x8, x5, x9', 2, ['擷', '解', WAIT, '執', '記', '寫']]], marks: [[0, 3], [1, 3]],
      notes: ['lw 第 4 拍才從記憶體讀出資料', '前饋也來不及：sub 等 1 拍，一共 7 拍'],
      say: '前一道換成 lw：資料第 4 拍才從記憶體讀出來，sub 的執行站最快第 5 拍\n就算有前饋，也要等 1 拍',
    },
    branch: {
      button: '分支猜錯', title: '分支：猜不跳，結果要跳',
      rows: [['beq（要跳）', 1, NORMAL], ['下一道', 2, ['擷', '解', DROP]], ['再下一道', 3, ['擷', DROP]], ['跳去的那道', 4, NORMAL]], marks: [[0, 2], [3, 0]],
      notes: ['beq 第 3 拍才知道要跳', '先抓進來的兩道丟掉，浪費 2 拍'],
      say: '分支：beq 第 3 拍才知道要跳，後面兩道已經先抓進來了\n丟掉這兩道，從要跳去的地方重新抓，浪費 2 拍',
    },
  };

  const page = {
    definition: '管線危障（pipeline hazard）是管線裡的指令沒辦法照原本的節拍往下走的狀況：下一道要用的東西，上一道還沒準備好。',
    analogy: '你和同事合寫一份報告，你這一段要用到他那一段算出來的總金額。他其實已經算好了，只是要等整段寫完，才會貼進共用文件。你要停下來等他貼，還是有別的辦法？',
    summary: '直接問他那個數字就好，不用等共用文件更新；只有他還沒算出來的時候，才真的需要等。處理器也是這樣：結果一算出來就直接送給下一道指令（前饋），來不及的才停一拍（暫停），遇到分支就先猜一邊、猜錯再丟掉重來。下次聽到「這顆處理器的分支預測很準」，你就知道：它在說猜錯重來的次數很少。',
    frames: ['ignore', 'stall', 'forward', 'load', 'branch'],
    uses: [
      '同一段有 if 的迴圈，資料先排序過再跑，可能快上好幾倍。排序之後 if 的結果很規律，處理器幾乎每次都猜對，不用丟掉重來。',
      '編譯器會調整指令的順序：把「讀記憶體」和「馬上用到它」的兩道指令之間塞一道不相干的指令，剛好補掉要等的那一拍。',
      '現在的處理器裡有專門猜分支的電路（分支預測器），會記住每個分支過去怎麼走，猜對的比例通常超過九成。',
      '2018 年公開的 Spectre 漏洞：處理器猜錯時，先做的那幾道指令雖然被丟掉，卻在快取裡留下痕跡，攻擊者可以從這些痕跡推出不該看到的資料。',
    ],
    concept: [
      '對應到報告：同事算出數字是指令在執行站算出結果；貼進共用文件是寫回暫存器；直接問他是前饋；他還沒算出來、你只能等，是暫停。管線讓好幾道指令同時在不同的站，後面的指令就可能需要前面的指令還沒交出來的東西，這種狀況統稱危障（hazard），分成三種。',
      '第一種是資料危障（data hazard）：下一道指令要讀的暫存器，上一道還沒寫進去。例如 add x5, x6, x7 之後接 sub x8, x5, x9。add 在第 5 拍才把結果寫回 x5，可是 sub 在第 3 拍就進了解碼站去讀 x5。什麼都不處理的話，sub 讀到的是舊的值，答案就錯了。',
      '最直接的解法是暫停（stall）：讓 sub 在原地等，等到 add 寫回的那一拍再讀。等的那幾拍，後面的站沒有事做，像管線裡跑過一顆氣泡（bubble）。答案對了，但多花 2 拍。',
      '比較好的解法是前饋（forwarding，也叫 bypassing）：add 的結果其實在第 3 拍的執行站就算出來了，只是還沒寫回。那就多拉幾條線，把算好的值直接送到下一道指令的 ALU（算術邏輯單元，執行站裡做運算的零件）入口。sub 第 4 拍進執行站時剛好拿到，一拍都不用等。',
      '前饋也有救不了的時候：如果前一道是 lw，資料要到第 4 拍的記憶體站才讀出來，下一道指令第 4 拍就要進執行站，來不及。這種「讀完馬上用」的情況，處理器會先停 1 拍，再把資料前饋過去。',
      '第二種是控制危障（control hazard）：分支指令要算完才知道下一道該拿哪裡的指令，可是管線每一拍都要抓新的指令進來。處理器的做法是先猜一邊繼續抓（分支預測，branch prediction），猜對就沒事；猜錯就把已經抓進來的幾道丟掉（flush），從正確的位址重新抓。這一頁假設分支在執行站才知道結果，所以猜錯要丟 2 道；越晚才知道結果的設計，猜錯丟得越多。',
      '第三種是結構危障（structural hazard）：兩道指令在同一拍要用同一個硬體。五站的設計把指令記憶體和資料記憶體分開、讓暫存器同一拍先寫後讀，就是為了避開它。',
    ],
    traps: [
      { wrong: '有了前饋，資料危障就完全不用等', right: '前一道是 lw、下一道馬上用它讀出來的值時，資料要到記憶體站才有，前饋也來不及，還是要停 1 拍。' },
      { wrong: '前饋是把結果提早寫進暫存器', right: '暫存器還是在寫回站才寫。前饋是另外拉線，把執行站或記憶體站剛算好的值直接送到下一道指令的 ALU 入口。' },
      { wrong: '分支猜錯，程式的結果就會錯', right: '猜錯的那幾道指令在寫進暫存器或記憶體之前就被丟掉，結果不受影響，只是白花了幾拍。' },
      { wrong: '暫停的時候整條管線都停下來', right: '只有等的那道指令和排在它後面的停住。前面的指令繼續往前走，它們走完，等的人才拿得到結果。' },
      { wrong: '危障是程式寫錯造成的', right: '程式沒有錯，這是管線讓指令重疊執行帶來的副作用。處理器的硬體會自己偵測並處理，程式看到的結果跟一道一道做完全一樣。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

#define COUNT 4

/* 指令：名字、寫哪個暫存器（0 代表不寫）、讀哪兩個暫存器 */
struct instruction { const char *name; int rd, rs1, rs2; };
struct instruction program[COUNT] = {{"lw", 5, 0, 0}, {"lw", 6, 0, 0}, {"add", 7, 5, 6}, {"sw", 0, 0, 7}};

int max(int a, int b) { return a > b ? a : b; }

/* 排時刻表：算每道指令的解碼站在第幾拍，回傳總共幾拍。
   mode 0 假設沒有相依；1 沒有前饋，要等寫回；2 有前饋 */
int total_cycles(int mode) {
    int ready[32] = {0};  /* 每個暫存器的新值，最早第幾拍的解碼站可以用 */
    int decode = 1;
    for (int i = 0; i < COUNT; i++) {
        struct instruction now = program[i];
        decode = max(decode + 1, max(ready[now.rs1], ready[now.rs2]));
        if (now.rd == 0 || mode == 0) continue;
        if (mode == 1) ready[now.rd] = decode + 3;                           /* 寫回那一拍才讀得到 */
        else ready[now.rd] = decode + (strcmp(now.name, "lw") == 0 ? 2 : 1); /* lw 要到記憶體站，其他在執行站 */
    }
    return decode + 3;  /* 解碼之後還有執行、記憶體、寫回 */
}

int main(void) {
    printf("no hazards: %d cycles / without forwarding: %d cycles / with forwarding: %d cycles\\n",
           total_cycles(0), total_cycles(1), total_cycles(2));
    return 0;
}
`,
        handmade: `#include <stdio.h>
#include <string.h>

#define COUNT 4

struct instruction { const char *name; int rd, rs1, rs2; };
struct instruction program[COUNT] = {{"lw", 5, 0, 0}, {"lw", 6, 0, 0}, {"add", 7, 5, 6}, {"sw", 0, 0, 7}};

/* 手算的做法：對每個要讀的暫存器，往回找最近一道寫它的指令，看要等到第幾拍。
   gap 是「寫的那道解碼之後，隔幾拍讀的那道才能解碼」：沒有前饋 3；有前饋時 lw 是 2、其他是 1 */
int wait_for(int reg, int i, const int decode[], int forwarding) {
    if (reg == 0) return 0;  /* x0 永遠是 0，不用等 */
    for (int j = i - 1; j >= 0; j--) {
        if (program[j].rd != reg) continue;
        int gap = !forwarding ? 3 : strcmp(program[j].name, "lw") == 0 ? 2 : 1;
        return decode[j] + gap;
    }
    return 0;
}

/* mode 0 假設沒有相依；1 沒有前饋；2 有前饋 */
int total_cycles(int mode) {
    int decode[COUNT];
    for (int i = 0; i < COUNT; i++) {
        decode[i] = i == 0 ? 2 : decode[i - 1] + 1;
        if (mode == 0) continue;
        int need1 = wait_for(program[i].rs1, i, decode, mode == 2);
        int need2 = wait_for(program[i].rs2, i, decode, mode == 2);
        if (need1 > decode[i]) decode[i] = need1;
        if (need2 > decode[i]) decode[i] = need2;
    }
    return decode[COUNT - 1] + 3;
}

int main(void) {
    printf("no hazards: %d cycles / without forwarding: %d cycles / with forwarding: %d cycles\\n",
           total_cycles(0), total_cycles(1), total_cycles(2));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>

// 指令：名字、寫哪個暫存器（0 代表不寫）、讀哪些暫存器
struct Instruction { std::string name; int rd; std::vector<int> sources; };
const std::vector<Instruction> program = {{"lw", 5, {0}}, {"lw", 6, {0}}, {"add", 7, {5, 6}}, {"sw", 0, {7, 0}}};

// 排時刻表：算每道指令的解碼站在第幾拍，回傳總共幾拍。
// mode 0 假設沒有相依；1 沒有前饋，要等寫回；2 有前饋
int total_cycles(int mode) {
    std::map<int, int> ready;  // 暫存器 → 它的新值最早第幾拍的解碼站可以用
    int decode = 1;
    for (const Instruction &now : program) {
        decode += 1;
        for (int reg : now.sources) decode = std::max(decode, ready[reg]);
        if (now.rd == 0 || mode == 0) continue;
        if (mode == 1) ready[now.rd] = decode + 3;                 // 寫回那一拍才讀得到
        else ready[now.rd] = decode + (now.name == "lw" ? 2 : 1);  // lw 要到記憶體站，其他在執行站
    }
    return decode + 3;  // 解碼之後還有執行、記憶體、寫回
}

int main() {
    std::cout << "no hazards: " << total_cycles(0) << " cycles / without forwarding: " << total_cycles(1)
              << " cycles / with forwarding: " << total_cycles(2) << " cycles\\n";
}
`,
        handmade: `#include <iostream>
#include <string>
#include <vector>

struct Instruction { std::string name; int rd, rs1, rs2; };
const std::vector<Instruction> program = {{"lw", 5, 0, 0}, {"lw", 6, 0, 0}, {"add", 7, 5, 6}, {"sw", 0, 0, 7}};

// 手算的做法：對每個要讀的暫存器，往回找最近一道寫它的指令，看要等到第幾拍。
// gap 是「寫的那道解碼之後，隔幾拍讀的那道才能解碼」：沒有前饋 3；有前饋時 lw 是 2、其他是 1
int wait_for(int reg, int i, const std::vector<int> &decode, bool forwarding) {
    if (reg == 0) return 0;  // x0 永遠是 0，不用等
    for (int j = i - 1; j >= 0; j--) {
        if (program[j].rd != reg) continue;
        int gap = !forwarding ? 3 : program[j].name == "lw" ? 2 : 1;
        return decode[j] + gap;
    }
    return 0;
}

// mode 0 假設沒有相依；1 沒有前饋；2 有前饋
int total_cycles(int mode) {
    std::vector<int> decode(program.size());
    for (int i = 0; i < static_cast<int>(program.size()); i++) {
        decode[i] = i == 0 ? 2 : decode[i - 1] + 1;
        if (mode == 0) continue;
        int need1 = wait_for(program[i].rs1, i, decode, mode == 2);
        int need2 = wait_for(program[i].rs2, i, decode, mode == 2);
        if (need1 > decode[i]) decode[i] = need1;
        if (need2 > decode[i]) decode[i] = need2;
    }
    return decode.back() + 3;
}

int main() {
    std::cout << "no hazards: " << total_cycles(0) << " cycles / without forwarding: " << total_cycles(1)
              << " cycles / with forwarding: " << total_cycles(2) << " cycles\\n";
}
`,
      },
      java: {
        builtin: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Main {
    // 指令：名字、寫哪個暫存器（0 代表不寫）、讀哪些暫存器
    record Instruction(String name, int rd, List<Integer> sources) {}

    static final List<Instruction> PROGRAM = List.of(
        new Instruction("lw", 5, List.of(0)), new Instruction("lw", 6, List.of(0)),
        new Instruction("add", 7, List.of(5, 6)), new Instruction("sw", 0, List.of(7, 0)));

    // 排時刻表：算每道指令的解碼站在第幾拍，回傳總共幾拍。
    // mode 0 假設沒有相依；1 沒有前饋，要等寫回；2 有前饋
    static int totalCycles(int mode) {
        Map<Integer, Integer> ready = new HashMap<>();  // 暫存器 → 它的新值最早第幾拍的解碼站可以用
        int decode = 1;
        for (Instruction now : PROGRAM) {
            decode += 1;
            for (int reg : now.sources()) decode = Math.max(decode, ready.getOrDefault(reg, 0));
            if (now.rd() == 0 || mode == 0) continue;
            if (mode == 1) ready.put(now.rd(), decode + 3);                           // 寫回那一拍才讀得到
            else ready.put(now.rd(), decode + (now.name().equals("lw") ? 2 : 1));     // lw 要到記憶體站，其他在執行站
        }
        return decode + 3;  // 解碼之後還有執行、記憶體、寫回
    }

    public static void main(String[] args) {
        System.out.println("no hazards: " + totalCycles(0) + " cycles / without forwarding: " + totalCycles(1)
            + " cycles / with forwarding: " + totalCycles(2) + " cycles");
    }
}
`,
        handmade: `public class Main {
    static final String[] NAME = {"lw", "lw", "add", "sw"};
    static final int[] RD = {5, 6, 7, 0};   // 寫哪個暫存器（0 代表不寫）
    static final int[] RS1 = {0, 0, 5, 0};  // 讀哪兩個暫存器
    static final int[] RS2 = {0, 0, 6, 7};

    // 手算的做法：對每個要讀的暫存器，往回找最近一道寫它的指令，看要等到第幾拍。
    // gap 是「寫的那道解碼之後，隔幾拍讀的那道才能解碼」：沒有前饋 3；有前饋時 lw 是 2、其他是 1
    static int waitFor(int reg, int i, int[] decode, boolean forwarding) {
        if (reg == 0) return 0;  // x0 永遠是 0，不用等
        for (int j = i - 1; j >= 0; j--) {
            if (RD[j] != reg) continue;
            int gap = !forwarding ? 3 : NAME[j].equals("lw") ? 2 : 1;
            return decode[j] + gap;
        }
        return 0;
    }

    // mode 0 假設沒有相依；1 沒有前饋；2 有前饋
    static int totalCycles(int mode) {
        int[] decode = new int[NAME.length];
        for (int i = 0; i < NAME.length; i++) {
            decode[i] = i == 0 ? 2 : decode[i - 1] + 1;
            if (mode == 0) continue;
            decode[i] = Math.max(decode[i], waitFor(RS1[i], i, decode, mode == 2));
            decode[i] = Math.max(decode[i], waitFor(RS2[i], i, decode, mode == 2));
        }
        return decode[NAME.length - 1] + 3;
    }

    public static void main(String[] args) {
        System.out.println("no hazards: " + totalCycles(0) + " cycles / without forwarding: " + totalCycles(1)
            + " cycles / with forwarding: " + totalCycles(2) + " cycles");
    }
}
`,
      },
      python: {
        builtin: `# 指令：名字、寫哪個暫存器（0 代表不寫）、讀哪些暫存器
PROGRAM = [("lw", 5, [0]), ("lw", 6, [0]), ("add", 7, [5, 6]), ("sw", 0, [7, 0])]


def total_cycles(mode):
    """排時刻表：算每道指令的解碼站在第幾拍，回傳總共幾拍。
    mode 0 假設沒有相依；1 沒有前饋，要等寫回；2 有前饋"""
    ready = {}  # 暫存器 → 它的新值最早第幾拍的解碼站可以用
    decode = 1
    for name, rd, sources in PROGRAM:
        decode = max([decode + 1] + [ready.get(reg, 0) for reg in sources])
        if rd == 0 or mode == 0:
            continue
        if mode == 1:
            ready[rd] = decode + 3                         # 寫回那一拍才讀得到
        else:
            ready[rd] = decode + (2 if name == "lw" else 1)  # lw 要到記憶體站，其他在執行站
    return decode + 3  # 解碼之後還有執行、記憶體、寫回


print(f"no hazards: {total_cycles(0)} cycles / without forwarding: {total_cycles(1)} cycles / "
      f"with forwarding: {total_cycles(2)} cycles")
`,
        handmade: `PROGRAM = [("lw", 5, [0]), ("lw", 6, [0]), ("add", 7, [5, 6]), ("sw", 0, [7, 0])]


def wait_for(reg, i, decode, forwarding):
    """手算的做法：對每個要讀的暫存器，往回找最近一道寫它的指令，看要等到第幾拍。
    gap 是「寫的那道解碼之後，隔幾拍讀的那道才能解碼」：沒有前饋 3；有前饋時 lw 是 2、其他是 1"""
    if reg == 0:
        return 0  # x0 永遠是 0，不用等
    for j in range(i - 1, -1, -1):
        name, rd, _ = PROGRAM[j]
        if rd != reg:
            continue
        gap = 3 if not forwarding else 2 if name == "lw" else 1
        return decode[j] + gap
    return 0


def total_cycles(mode):
    """mode 0 假設沒有相依；1 沒有前饋；2 有前饋"""
    decode = []
    for i, (_, _, sources) in enumerate(PROGRAM):
        when = decode[i - 1] + 1 if i else 2
        if mode != 0:
            for reg in sources:
                when = max(when, wait_for(reg, i, decode, mode == 2))
        decode.append(when)
    return decode[-1] + 3


print(f"no hazards: {total_cycles(0)} cycles / without forwarding: {total_cycles(1)} cycles / "
      f"with forwarding: {total_cycles(2)} cycles")
`,
      },
      output: 'no hazards: 8 cycles / without forwarding: 12 cycles / with forwarding: 9 cycles',
    },
    // 沙盒：五個情境各一顆鈕；狀態只記現在看的是哪一個
    sandbox: {
      ops: Object.entries(SCENES).map(([key, scene]) => ({ op: key, label: scene.button })),
      init() { return { key: null, error: null }; },
      apply(s, op) { return { key: op, error: null }; },
      label(op, s) { return SCENES[s.key].say; },
    },
    // 時序表：一列一道指令、一欄一拍。等的格子和丟掉的格子灰色，關鍵的兩格黃色；表格下面兩行說明
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const LEFT = 104, CELL = 26, ROW = 22, TOP = 38, CYCLES = 8;
      const scene = s.key ? SCENES[s.key] : null;
      const below = TOP + (scene ? scene.rows.length : 2) * ROW;   // 表格的下緣：圖的高度跟著列數走
      const W = 320, H = below + 76; const svg = svgEl(W, H); const rc = rough.svg(svg);
      svgText(svg, W / 2, 12, scene ? scene.title : '挑一個情境，看每道指令每一拍在哪一站', 12);
      for (let c = 1; c <= CYCLES; c++) svgText(svg, LEFT + (c - 0.5) * CELL, 30, String(c), 10);
      if (scene) {
        scene.rows.forEach(([text, start, cells], r) => {
          const y = TOP + r * ROW;
          svgText(svg, LEFT / 2, y + ROW / 2, text, 10);
          cells.forEach((cell, k) => {
            const marked = scene.marks.some(([row, index]) => row === r && index === k);
            const fill = cell === WAIT || cell === DROP ? IDLE_FILL : marked ? NEW : FILL;
            svg.append(rc.rectangle(LEFT + (start - 1 + k) * CELL, y + 1, CELL, ROW - 2, { stroke: INK, strokeWidth: 0.8, fill, fillStyle: 'solid', roughness: 0.5, seed: 3 + r * 10 + k }));
            svgText(svg, LEFT + (start - 0.5 + k) * CELL, y + ROW / 2, cell, 12);
          });
        });
        scene.notes.forEach((note, i) => svgText(svg, W / 2, below + 14 + i * 16, note, 11));
      }
      svgText(svg, W / 2, below + 52, '擷取 解碼 執行 記憶體 寫回　等＝停一拍　✕＝丟掉', 10);
      svgText(svg, W / 2, below + 66, '上面的數字是第幾拍　黃色：關鍵的兩格', 10);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('co', 'pipeline_hazard', page);
})(typeof window !== 'undefined' ? window : globalThis);
