// classroom/co/datapath.js — 計算機組織小教室「處理器怎麼執行一道指令」這一頁：講義內容、一道指令走過五站的沙盒、五站的圖（寫法見 classroom-handout skill）
(function (root) {
  // 五站：站名、縮寫、那一站的硬體
  const STATIONS = [['擷取', 'IF', '指令記憶體'], ['解碼', 'ID', '暫存器'], ['執行', 'EX', 'ALU'], ['記憶體', 'MEM', '資料記憶體'], ['寫回', 'WB', '暫存器']];
  const LAST = STATIONS.length - 1;
  const IDLE_FILL = '#d6d6d6';
  // 接上一頁的數字：x5 = 5、x6 = 7、x7 = 12，b 在位址 100。每道指令每一站做的事；idle 是這道指令用不到的站
  const STEPS = {
    lw: { text: 'lw x5, 100(x0)', pc: 0, idle: [], says: [
      '從位址 0 拿出指令 lw x5, 100(x0)，PC 加 4', '這是 lw，讀出 x0 = 0，立即值 100', 'ALU 算位址 0 + 100 = 100', '讀位址 100，拿到 5', '把 5 寫進 x5'] },
    add: { text: 'add x7, x5, x6', pc: 8, idle: [3], says: [
      '從位址 8 拿出指令 add x7, x5, x6，PC 加 4', '這是 add，讀出 x5 = 5、x6 = 7', 'ALU 算 5 + 7 = 12', 'add 不碰記憶體，這一站空著', '把 12 寫進 x7'] },
    sw: { text: 'sw x7, 108(x0)', pc: 12, idle: [4], says: [
      '從位址 12 拿出指令 sw x7, 108(x0)，PC 加 4', '這是 sw，讀出 x0 = 0、x7 = 12，立即值 108', 'ALU 算位址 0 + 108 = 108', '把 12 寫進位址 108', 'sw 沒有暫存器要寫，這一站空著'] },
    beq: { text: 'beq x5, x6, 8', pc: 16, idle: [3, 4], says: [
      '從位址 16 拿出指令 beq x5, x6, 8，PC 加 4', '這是 beq，讀出 x5 = 5、x6 = 7', 'ALU 算 5 - 7 = -2，不是 0：兩個數不相等，不跳', 'beq 不碰記憶體，這一站空著', 'beq 沒有暫存器要寫，這一站空著；下一道從位址 20 拿'] },
  };
  const line = (key, stage) => `${STATIONS[stage][0]}：${STEPS[key].says[stage]}`;

  const page = {
    definition: '資料路徑（datapath）是處理器裡資料流過的那條固定路線：指令記憶體、暫存器、算術邏輯單元（ALU）、資料記憶體，照順序接在一起。',
    analogy: '公司健檢有五站：報到、量身高體重、抽血、照 X 光、領報告。每個人要做的項目不一樣，有人不用照 X 光，有人不用抽血。場地只排得出一條動線，要怎麼讓每個人都做完自己的項目？',
    summary: '所有人走同一條動線、五站都經過，手上的檢查單寫著哪一站要做，不用做的那一站直接走過去。處理器也是這樣：每道指令都走同一條資料路徑，控制單元看運算碼開出「檢查單」，決定哪一站動作。下次在規格表看到時脈 3 GHz，你就知道：那是這條動線每秒打幾次節拍。',
    frames: ['lw', 'next', 'next', 'next', 'next'],
    uses: [
      '處理器規格表上的時脈（例如 3 GHz）：處理器照著一個固定的節拍做事，3 GHz 是每秒 30 億拍。每一拍叫一個時脈週期（clock cycle）。',
      '同一顆處理器要能做加法、讀記憶體、存記憶體、比較跳躍，硬體的線路卻是固定的。資料路徑就是讓每一種指令都走得通的那一套線路。',
      '計算機組織課最經典的作業，就是自己用硬體描述語言做出一顆照這五站運作的處理器。',
      '在電腦上玩舊遊戲主機遊戲的模擬器，做的就是同一件事：用軟體照著擷取、解碼、執行的順序，一道一道做另一種處理器的指令。',
    ],
    concept: [
      '回到健檢：受檢的人是指令，檢查站是硬體元件，手上那張檢查單是控制訊號。處理器執行一道指令分五個步驟，每個步驟用到一個元件。',
      '第一站擷取（instruction fetch，IF）：照程式計數器（PC）的位址，從指令記憶體拿出指令，PC 加 4。第二站解碼（instruction decode，ID）：看運算碼知道這是哪一種指令，同時把 rs1、rs2 這兩個拿來算的暫存器的值讀出來。第三站執行（execute，EX）：算術邏輯單元（arithmetic logic unit，ALU）做運算。第四站記憶體存取（memory access，MEM）：讀或寫資料記憶體。第五站寫回（write back，WB）：把結果寫進 rd 暫存器。',
      'ALU 一物多用。add（相加）用它算答案；lw（讀記憶體）和 sw（寫記憶體）用它算位址（暫存器的值加立即值）；beq（兩個數相等就跳到別的地方）用它把兩個數相減，結果是 0 就代表相等。所以五站的順序是先算再碰記憶體：要先有位址，才知道讀寫哪一格。',
      '不是每道指令五站都有事做。lw 五站都用到；add 不碰記憶體，第四站空著；sw 沒有暫存器要寫，第五站空著；beq 第四、五站都空著。誰決定哪一站動作？控制單元（control unit）看運算碼，送出一組控制訊號：要不要寫暫存器、要不要讀記憶體、要不要寫記憶體、ALU 做哪一種運算、寫回去的值來自 ALU 還是記憶體。',
      { text: '一道指令在一個時脈週期裡走完五站，這種設計叫單週期（single-cycle）。時脈週期的長度只有一種，所以要照最慢的指令來定，也就是五站都用到的 lw。add 明明少一站，也得等一樣久。讓五站同時各做一道指令，就不用這樣等。', see: 'pipeline' },
    ],
    traps: [
      { wrong: '每道指令在五站都有事做', right: '只有 lw 五站都用到。add 的記憶體站空著，sw 的寫回站空著，beq 兩站都空著；空著的站由控制訊號關掉，不讀不寫。' },
      { wrong: 'ALU 只有算術指令才用得到', right: 'lw 和 sw 用 ALU 算位址，beq 用 ALU 相減來比較。幾乎每道指令都會經過 ALU。' },
      { wrong: '處理器要先解碼，才知道去哪裡拿指令', right: '順序反過來：先照 PC 把指令拿出來，才有東西可以解碼。PC 記的就是下一道指令的位址。' },
      { wrong: '要等解碼完、知道是哪一種指令，才能去讀暫存器', right: '這門課用的指令集 RISC-V 把 rs1、rs2 放在每種指令的固定位置，所以解碼的同時就能把兩個暫存器讀出來，用不到的值丟掉就好。' },
      { wrong: '單週期處理器裡，簡單的指令比較快做完', right: '每道指令都是剛好一個時脈週期。週期的長度照最慢的 lw 定，add 做完之後剩下的時間只能空等。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

enum kind { LW, ADD, SW };
struct instruction { enum kind kind; int a, b, c; };
/* 控制訊號：這種指令要不要讀記憶體、寫記憶體、寫暫存器 */
struct control { const char *name; int mem_read, mem_write, reg_write; };

int main(void) {
    /* 控制單元寫成一張表，用指令的種類去查 */
    struct control table[] = {{"lw", 1, 0, 1}, {"add", 0, 0, 1}, {"sw", 0, 1, 0}};
    struct instruction program[] = {{LW, 5, 0, 100}, {LW, 6, 0, 104}, {ADD, 7, 5, 6}, {SW, 7, 0, 108}};
    int x[32] = {0};
    int memory[128] = {0};
    memory[100] = 5;
    memory[104] = 7;

    for (int pc = 0; pc < 16; pc += 4) {
        struct instruction now = program[pc / 4];            /* 擷取 */
        struct control signal = table[now.kind];             /* 解碼：查控制訊號，讀暫存器 */
        int left = x[now.b], right = now.kind == ADD ? x[now.c] : now.c;
        int result = left + right;                           /* 執行：ALU 相加（答案或位址） */
        printf("%s IF ID EX", signal.name);
        if (signal.mem_read) { result = memory[result]; printf(" MEM"); }   /* 記憶體 */
        if (signal.mem_write) { memory[result] = x[now.a]; printf(" MEM"); }
        if (signal.reg_write) { x[now.a] = result; printf(" WB"); }         /* 寫回 */
        printf(" / ");
    }
    printf("a = %d\\n", memory[108]);
    return 0;
}
`,
        handmade: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    uint32_t program[] = {0x06402283, 0x06802303, 0x006283b3, 0x06702623};
    int x[32] = {0};
    int memory[128] = {0};
    memory[100] = 5;
    memory[104] = 7;

    for (int pc = 0; pc < 16; pc += 4) {
        uint32_t word = program[pc / 4];                     /* 擷取 */
        /* 解碼：切出欄位，再照運算碼算出控制訊號（控制單元做的事） */
        int opcode = word & 0x7F;
        int rd = (word >> 7) & 0x1F, rs1 = (word >> 15) & 0x1F, rs2 = (word >> 20) & 0x1F;
        int mem_read = opcode == 0x03, mem_write = opcode == 0x23;
        int reg_write = opcode == 0x03 || opcode == 0x33;
        int imm = mem_write ? (int)((word >> 25) << 5) | rd : (int)(word >> 20);
        /* 執行：ALU 的第二個輸入，add 用暫存器，其他用立即值 */
        int result = x[rs1] + (opcode == 0x33 ? x[rs2] : imm);
        printf("%s IF ID EX", mem_read ? "lw" : mem_write ? "sw" : "add");
        if (mem_read) { result = memory[result]; printf(" MEM"); }      /* 記憶體 */
        if (mem_write) { memory[result] = x[rs2]; printf(" MEM"); }
        if (reg_write) { x[rd] = result; printf(" WB"); }               /* 寫回 */
        printf(" / ");
    }
    printf("a = %d\\n", memory[108]);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <string>
#include <vector>

struct Instruction { std::string name; int a, b, c; };
// 控制訊號：這種指令要不要讀記憶體、寫記憶體、寫暫存器
struct Control { bool mem_read, mem_write, reg_write; };

int main() {
    // 控制單元寫成一張表，用指令的名字去查
    std::map<std::string, Control> table = {{"lw", {true, false, true}}, {"add", {false, false, true}}, {"sw", {false, true, false}}};
    std::vector<Instruction> program = {{"lw", 5, 0, 100}, {"lw", 6, 0, 104}, {"add", 7, 5, 6}, {"sw", 7, 0, 108}};
    std::vector<int> x(32, 0);
    std::map<int, int> memory = {{100, 5}, {104, 7}, {108, 0}};

    for (int pc = 0; pc < static_cast<int>(program.size()) * 4; pc += 4) {
        const Instruction &now = program[pc / 4];           // 擷取
        Control signal = table[now.name];                    // 解碼：查控制訊號，讀暫存器
        int left = x[now.b], right = now.name == "add" ? x[now.c] : now.c;
        int result = left + right;                           // 執行：ALU 相加（答案或位址）
        std::cout << now.name << " IF ID EX";
        if (signal.mem_read) { result = memory[result]; std::cout << " MEM"; }   // 記憶體
        if (signal.mem_write) { memory[result] = x[now.a]; std::cout << " MEM"; }
        if (signal.reg_write) { x[now.a] = result; std::cout << " WB"; }         // 寫回
        std::cout << " / ";
    }
    std::cout << "a = " << memory[108] << "\\n";
}
`,
        handmade: `#include <cstdint>
#include <iostream>

int main() {
    std::uint32_t program[] = {0x06402283, 0x06802303, 0x006283b3, 0x06702623};
    int x[32] = {0};
    int memory[128] = {0};
    memory[100] = 5;
    memory[104] = 7;

    for (int pc = 0; pc < 16; pc += 4) {
        std::uint32_t word = program[pc / 4];                // 擷取
        // 解碼：切出欄位，再照運算碼算出控制訊號（控制單元做的事）
        int opcode = word & 0x7F;
        int rd = (word >> 7) & 0x1F, rs1 = (word >> 15) & 0x1F, rs2 = (word >> 20) & 0x1F;
        bool mem_read = opcode == 0x03, mem_write = opcode == 0x23;
        bool reg_write = opcode == 0x03 || opcode == 0x33;
        int imm = mem_write ? static_cast<int>((word >> 25) << 5) | rd : static_cast<int>(word >> 20);
        // 執行：ALU 的第二個輸入，add 用暫存器，其他用立即值
        int result = x[rs1] + (opcode == 0x33 ? x[rs2] : imm);
        std::cout << (mem_read ? "lw" : mem_write ? "sw" : "add") << " IF ID EX";
        if (mem_read) { result = memory[result]; std::cout << " MEM"; }      // 記憶體
        if (mem_write) { memory[result] = x[rs2]; std::cout << " MEM"; }
        if (reg_write) { x[rd] = result; std::cout << " WB"; }               // 寫回
        std::cout << " / ";
    }
    std::cout << "a = " << memory[108] << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Main {
    record Instruction(String name, int a, int b, int c) {}
    // 控制訊號：這種指令要不要讀記憶體、寫記憶體、寫暫存器
    record Control(boolean memRead, boolean memWrite, boolean regWrite) {}

    public static void main(String[] args) {
        // 控制單元寫成一張表，用指令的名字去查
        Map<String, Control> table = Map.of("lw", new Control(true, false, true), "add", new Control(false, false, true), "sw", new Control(false, true, false));
        List<Instruction> program = List.of(new Instruction("lw", 5, 0, 100), new Instruction("lw", 6, 0, 104),
            new Instruction("add", 7, 5, 6), new Instruction("sw", 7, 0, 108));
        int[] x = new int[32];
        Map<Integer, Integer> memory = new HashMap<>(Map.of(100, 5, 104, 7, 108, 0));
        StringBuilder out = new StringBuilder();

        for (int pc = 0; pc < program.size() * 4; pc += 4) {
            Instruction now = program.get(pc / 4);               // 擷取
            Control signal = table.get(now.name());              // 解碼：查控制訊號，讀暫存器
            int left = x[now.b()], right = now.name().equals("add") ? x[now.c()] : now.c();
            int result = left + right;                           // 執行：ALU 相加（答案或位址）
            out.append(now.name()).append(" IF ID EX");
            if (signal.memRead()) { result = memory.get(result); out.append(" MEM"); }   // 記憶體
            if (signal.memWrite()) { memory.put(result, x[now.a()]); out.append(" MEM"); }
            if (signal.regWrite()) { x[now.a()] = result; out.append(" WB"); }           // 寫回
            out.append(" / ");
        }
        System.out.println(out + "a = " + memory.get(108));
    }
}
`,
        handmade: `public class Main {
    public static void main(String[] args) {
        int[] program = {0x06402283, 0x06802303, 0x006283b3, 0x06702623};
        int[] x = new int[32];
        int[] memory = new int[128];
        memory[100] = 5;
        memory[104] = 7;
        StringBuilder out = new StringBuilder();

        for (int pc = 0; pc < 16; pc += 4) {
            int word = program[pc / 4];                          // 擷取
            // 解碼：切出欄位，再照運算碼算出控制訊號（控制單元做的事）
            int opcode = word & 0x7F;
            int rd = (word >>> 7) & 0x1F, rs1 = (word >>> 15) & 0x1F, rs2 = (word >>> 20) & 0x1F;
            boolean memRead = opcode == 0x03, memWrite = opcode == 0x23;
            boolean regWrite = opcode == 0x03 || opcode == 0x33;
            int imm = memWrite ? ((word >>> 25) << 5) | rd : word >>> 20;
            // 執行：ALU 的第二個輸入，add 用暫存器，其他用立即值
            int result = x[rs1] + (opcode == 0x33 ? x[rs2] : imm);
            out.append(memRead ? "lw" : memWrite ? "sw" : "add").append(" IF ID EX");
            if (memRead) { result = memory[result]; out.append(" MEM"); }      // 記憶體
            if (memWrite) { memory[result] = x[rs2]; out.append(" MEM"); }
            if (regWrite) { x[rd] = result; out.append(" WB"); }               // 寫回
            out.append(" / ");
        }
        System.out.println(out + "a = " + memory[108]);
    }
}
`,
      },
      python: {
        builtin: `# 控制單元寫成一張表：這種指令要不要讀記憶體、寫記憶體、寫暫存器
CONTROL = {
    "lw": {"mem_read": True, "mem_write": False, "reg_write": True},
    "add": {"mem_read": False, "mem_write": False, "reg_write": True},
    "sw": {"mem_read": False, "mem_write": True, "reg_write": False},
}
PROGRAM = [("lw", 5, 0, 100), ("lw", 6, 0, 104), ("add", 7, 5, 6), ("sw", 7, 0, 108)]

x = [0] * 32
memory = {100: 5, 104: 7, 108: 0}
trace = []

pc = 0
while pc < len(PROGRAM) * 4:
    name, a, b, c = PROGRAM[pc // 4]           # 擷取
    pc += 4
    signal = CONTROL[name]                     # 解碼：查控制訊號，讀暫存器
    left, right = x[b], (x[c] if name == "add" else c)
    result = left + right                      # 執行：ALU 相加（答案或位址）
    stations = ["IF", "ID", "EX"]
    if signal["mem_read"]:                     # 記憶體
        result = memory[result]
        stations.append("MEM")
    if signal["mem_write"]:
        memory[result] = x[a]
        stations.append("MEM")
    if signal["reg_write"]:                    # 寫回
        x[a] = result
        stations.append("WB")
    trace.append(f"{name} {' '.join(stations)}")

print(" / ".join(trace) + f" / a = {memory[108]}")
`,
        handmade: `PROGRAM = [0x06402283, 0x06802303, 0x006283b3, 0x06702623]

x = [0] * 32
memory = [0] * 128
memory[100] = 5
memory[104] = 7
trace = []

pc = 0
while pc < len(PROGRAM) * 4:
    word = PROGRAM[pc // 4]                    # 擷取
    pc += 4
    # 解碼：切出欄位，再照運算碼算出控制訊號（控制單元做的事）
    opcode = word & 0x7F
    rd, rs1, rs2 = (word >> 7) & 0x1F, (word >> 15) & 0x1F, (word >> 20) & 0x1F
    mem_read, mem_write = opcode == 0x03, opcode == 0x23
    reg_write = opcode in (0x03, 0x33)
    imm = ((word >> 25) << 5) | rd if mem_write else word >> 20
    # 執行：ALU 的第二個輸入，add 用暫存器，其他用立即值
    result = x[rs1] + (x[rs2] if opcode == 0x33 else imm)
    stations = ["IF", "ID", "EX"]
    if mem_read:                               # 記憶體
        result = memory[result]
        stations.append("MEM")
    if mem_write:
        memory[result] = x[rs2]
        stations.append("MEM")
    if reg_write:                              # 寫回
        x[rd] = result
        stations.append("WB")
    name = "lw" if mem_read else "sw" if mem_write else "add"
    trace.append(f"{name} {' '.join(stations)}")

print(" / ".join(trace) + f" / a = {memory[108]}")
`,
      },
      output: 'lw IF ID EX MEM WB / lw IF ID EX MEM WB / add IF ID EX WB / sw IF ID EX MEM / a = 12',
    },
    // 沙盒：挑一道指令（從擷取那一站開始），按「下一站」往後走，走到寫回為止
    sandbox: {
      ops: [...Object.keys(STEPS).map(key => ({ op: key, label: key })), { op: 'next', label: '下一站' }],
      errors: { pick: '先挑一道指令。', done: '這道指令五站都走完了，換一道試試看。' },
      init() { return { key: null, stage: 0, error: null }; },
      apply(s, op) {
        if (op !== 'next') return { key: op, stage: 0, error: null };
        if (!s.key) return { ...s, error: 'pick' };
        if (s.stage === LAST) return { ...s, error: 'done' };
        return { ...s, stage: s.stage + 1, error: null };
      },
      label(op, s) { return s.error ? page.sandbox.errors[s.error] : line(s.key, s.stage); },
    },
    // 一排五站（站名、縮寫、元件）：走到的那一站黃色、走過的藍色、這道指令用不到的灰色；下面每走過一站多一行，寫那一站做了什麼
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 192; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const step = s.key ? STEPS[s.key] : null;
      const BOX = 56, GAP = 8, LEFT = (W - BOX * STATIONS.length - GAP * LAST) / 2;
      svgText(svg, W / 2, 12, step ? `${step.text}（在位址 ${step.pc}）` : '挑一道指令，看它怎麼走過五站', 12);
      STATIONS.forEach(([name, short, part], i) => {
        const x = LEFT + i * (BOX + GAP);
        const reached = step && i <= s.stage, idle = step && step.idle.includes(i);
        const fill = !reached ? '#ffffff' : idle ? IDLE_FILL : i === s.stage ? NEW : FILL;
        svg.append(rc.rectangle(x, 26, BOX, 46, { stroke: INK, fill, fillStyle: 'solid', roughness: 0.7, seed: 3 + i }));
        svgText(svg, x + BOX / 2, 38, `${name} ${short}`, i === 3 ? 10 : 11);
        svgText(svg, x + BOX / 2, 58, part, 9);
        if (i < LAST) svg.append(rc.line(x + BOX, 49, x + BOX + GAP, 49, { stroke: INK, strokeWidth: 1, roughness: 0.4, seed: 20 + i }));
      });
      if (step) for (let i = 0; i <= s.stage; i++) {
        if (i === s.stage) svg.append(rc.rectangle(4, 82 + i * 18, W - 8, 17, { stroke: 'none', fill: step.idle.includes(i) ? IDLE_FILL : NEW, fillStyle: 'solid', roughness: 0.4, seed: 30 + i }));
        svgText(svg, W / 2, 91 + i * 18, line(s.key, i), 10);
      }
      svgText(svg, W / 2, 182, '黃色：走到這一站　藍色：走過了　灰色：這道指令用不到', 10);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('co', 'datapath', page);
})(typeof window !== 'undefined' ? window : globalThis);
