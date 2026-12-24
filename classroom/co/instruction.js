// classroom/co/instruction.js — 計算機組織小教室「指令與機器語言」這一頁：講義內容、一道一道執行 a = b + c 的迷你處理器沙盒、程式／暫存器／記憶體和指令位元欄位的圖（寫法見 classroom-handout skill）
(function (root) {
  // a = b + c 拆成四道 RISC-V（RV32I）指令，放在位址 0、4、8、12；變數 b、c、a 在位址 100、104、108
  const PROGRAM = [
    { kind: 'lw', rd: 5, rs1: 0, imm: 100, text: 'lw x5, 100(x0)' },
    { kind: 'lw', rd: 6, rs1: 0, imm: 104, text: 'lw x6, 104(x0)' },
    { kind: 'add', rd: 7, rs1: 5, rs2: 6, text: 'add x7, x5, x6' },
    { kind: 'sw', rs2: 7, rs1: 0, imm: 108, text: 'sw x7, 108(x0)' },
  ];
  const VARIABLES = [[100, 'b'], [104, 'c'], [108, 'a']];
  const REGISTERS = [5, 6, 7];
  const OPCODE = { lw: '0000011', add: '0110011', sw: '0100011' };
  const WORD_BYTES = 4;

  const bin = (value, width) => value.toString(2).padStart(width, '0');
  // 一道指令的 32 個位元，從左到右切成欄位：[位元, 欄位名]
  function fields(inst) {
    const rs1 = [bin(inst.rs1, 5), `rs1 x${inst.rs1}`], op = [OPCODE[inst.kind], '運算碼'];
    if (inst.kind === 'add') return [['0000000', 'funct7'], [bin(inst.rs2, 5), `rs2 x${inst.rs2}`], rs1, ['000', 'funct3'], [bin(inst.rd, 5), `rd x${inst.rd}`], op];
    const imm = bin(inst.imm, 12);
    if (inst.kind === 'lw') return [[imm, `立即值 ${inst.imm}`], rs1, ['010', 'funct3'], [bin(inst.rd, 5), `rd x${inst.rd}`], op];
    return [[imm.slice(0, 7), '立即值前 7 位'], [bin(inst.rs2, 5), `rs2 x${inst.rs2}`], rs1, ['010', 'funct3'], [imm.slice(7), '後 5 位'], op];
  }
  const machineCode = (inst) => `0x${parseInt(fields(inst).map(f => f[0]).join(''), 2).toString(16).padStart(8, '0')}`;

  const page = {
    definition: '指令（instruction）是處理器一次做的一個小動作。每道指令存成一串固定格式的 0 和 1，這串 0 和 1 就是機器語言（machine language）。',
    analogy: '處理器像一位只會幾十種固定動作的工人，指令是遞給他的工作單，一張只寫一個動作：做什麼、拿哪幾格的東西、做完放哪一格。暫存器是他手邊的幾個小格子，記憶體是身後的大倉庫。',
    summary: '你寫的每一行程式，最後都被翻成一張張這樣的工作單，處理器照著程式計數器一張一張做。下次下載軟體看到 x64 和 ARM64 兩個版本，你就知道：同一支程式，翻成了兩種處理器各自看得懂的工作單。',
    frames: ['step', 'step', 'step', 'step'],
    uses: [
      '下載軟體時要選 x64 版或 ARM64 版：兩種處理器認得的指令不一樣，同一份機器語言換一種處理器就看不懂。',
      'Mac 在 2020 年把處理器從 Intel 公司的產品換成自家設計、用 ARM 指令集的晶片，舊的 App 要先經過一層轉譯（Rosetta 2），把 Intel 的指令翻成 ARM 的指令才能跑。',
      'RISC-V 是一套公開的指令集，任何人都可以照著它設計處理器，不用付授權費，所以學校的課和新的晶片都越來越常用它。這門課的例子也用 RISC-V。',
      '程式當掉時，除錯工具列出來的「停在哪裡」是一道指令的位址。看得懂指令，才追得到是哪一行程式出事。',
    ],
    concept: [
      '處理器認得的動作是固定的一小組，叫指令集（instruction set）。每個動作都很小：把兩個數相加、從記憶體讀一個數、把一個數存回記憶體、比較兩個數決定下一步去哪裡。常見的指令集有 x86、ARM 和 RISC-V。',
      '暫存器（register）是處理器裡面的小格子，存取比記憶體快得多，但數量很少。RISC-V 有 32 個，叫 x0 到 x31，其中 x0 永遠是 0。運算只在暫存器之間做，所以記憶體裡的資料要先讀進暫存器（load），算完再存回去（store）。',
      '一行 a = b + c 因此要拆成四道指令：lw x5, 100(x0) 把 b 讀進 x5；lw x6, 104(x0) 把 c 讀進 x6；add x7, x5, x6 相加放進 x7；sw x7, 108(x0) 把 x7 存回 a。100(x0) 的意思是「x0 的值加 100」那個位址。這種一行對一道指令、給人讀的寫法叫組合語言（assembly language），組譯器（assembler）再把它翻成機器語言。',
      'RISC-V 的每道指令都是 32 個位元，切成幾個欄位。最右邊 7 個位元是運算碼（opcode），說這是哪一類動作；rd 是放結果的暫存器，rs1、rs2 是拿來算的暫存器，各 5 個位元（剛好能編 32 個暫存器的號碼）；指令裡直接寫的常數叫立即值（immediate）；funct3、funct7 用來區分同一類裡的不同動作。指令的種類不同，欄位的排法也不同，但 rs1、rs2、rd 盡量待在同樣的位置，硬體才好做。',
      { text: '處理器怎麼知道下一道做哪一張？它有一個特別的暫存器叫程式計數器（program counter，PC），記著下一道指令的位址。每做完一道，PC 加 4（一道指令佔 4 個位元組）。分支指令會把 PC 改成別的位址，if 和迴圈就是這樣做出來的。指令和資料都放在同一個記憶體裡，這個做法叫儲存程式（stored program）。', see: 'os/process' },
    ],
    traps: [
      { wrong: '一行程式就是一道指令', right: '一行高階語言通常會翻成好幾道指令。a = b + c 在 RISC-V 是四道：讀、讀、加、存。' },
      { wrong: '組合語言就是機器語言', right: '組合語言是給人讀的文字（add x7, x5, x6），機器語言是處理器讀的位元（0x006283b3）。兩者一行對一道，由組譯器翻譯。' },
      { wrong: '加法指令可以直接把記憶體裡的兩個數加起來', right: 'RISC-V 的運算只在暫存器之間做，記憶體裡的數要先用 lw 讀進暫存器。能碰記憶體的只有讀和存這兩類指令。' },
      { wrong: '每做完一道指令，程式計數器加 1', right: '加 4。PC 記的是位址，每道指令佔 4 個位元組，所以四道指令的位址是 0、4、8、12。' },
      { wrong: 'x0 跟其他暫存器一樣可以拿來存東西', right: 'x0 永遠是 0，寫進去的值會被丟掉。常數 0 很常用，所以特地留一個暫存器給它。' },
      { wrong: '不管哪一家的處理器，機器語言都一樣', right: '每一套指令集有自己的指令和位元排法。x86 的程式不能直接拿到 ARM 或 RISC-V 的處理器上跑，要重新編譯或轉譯。' },
    ],
    extra: [
      '課本的舊版和不少考古題用的是另一套指令集 MIPS，想法一樣，寫法差一點。MIPS 的暫存器名字前面有 $：$zero 永遠是 0，$t0、$t1、$t2 是暫存用的（RISC-V 的 x5、x6、x7 也有別名 t0、t1、t2）。這一頁的四道指令在 MIPS 寫成 lw $t0, 100($zero)、lw $t1, 104($zero)、add $t2, $t0, $t1、sw $t2, 108($zero)。',
      'MIPS 的指令也是 32 個位元，欄位的順序不同：運算碼在最左邊 6 個位元，接著是 rs、rt、rd 各 5 個位元（兩個拿來算的暫存器和一個放結果的暫存器），最後是 shamt（要位移幾個位元）和 funct；RISC-V 把運算碼放在最右邊 7 個位元。看得懂其中一套，另一套對著欄位表就讀得懂。',
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

/* 一道指令寫成一筆資料：哪一種動作，和它用到的暫存器號碼或常數 */
enum kind { LW, ADD, SW };
struct instruction { enum kind kind; int a, b, c; };

int main(void) {
    struct instruction program[] = {
        {LW, 5, 0, 100},  /* lw x5, 100(x0) */
        {LW, 6, 0, 104},  /* lw x6, 104(x0) */
        {ADD, 7, 5, 6},   /* add x7, x5, x6 */
        {SW, 7, 0, 108},  /* sw x7, 108(x0) */
    };
    int x[32] = {0};        /* 32 個暫存器 */
    int memory[128] = {0};  /* 用位址當索引 */
    memory[100] = 5;        /* b */
    memory[104] = 7;        /* c */

    for (int pc = 0; pc < 16; pc += 4) {  /* 每做完一道，PC 加 4 */
        struct instruction now = program[pc / 4];
        if (now.kind == LW) x[now.a] = memory[x[now.b] + now.c];
        else if (now.kind == ADD) x[now.a] = x[now.b] + x[now.c];
        else memory[x[now.b] + now.c] = x[now.a];
        x[0] = 0;  /* x0 永遠是 0 */
    }
    printf("x5 = %d / x6 = %d / x7 = %d / a = %d\\n", x[5], x[6], x[7], memory[108]);
    return 0;
}
`,
        handmade: `#include <stdint.h>
#include <stdio.h>

int main(void) {
    /* 同樣四道指令的機器語言：處理器真正讀到的是這四個 32 位元的數 */
    uint32_t program[] = {0x06402283, 0x06802303, 0x006283b3, 0x06702623};
    int x[32] = {0};
    int memory[128] = {0};
    memory[100] = 5;  /* b */
    memory[104] = 7;  /* c */

    for (int pc = 0; pc < 16; pc += 4) {
        uint32_t word = program[pc / 4];
        /* 解碼：用位移和遮罩把欄位切出來 */
        int opcode = word & 0x7F;
        int rd = (word >> 7) & 0x1F, rs1 = (word >> 15) & 0x1F, rs2 = (word >> 20) & 0x1F;
        /* 這個小程式的立即值都是正的；負的立即值還要做符號延伸 */
        if (opcode == 0x03) {            /* lw：立即值是最左邊 12 個位元 */
            x[rd] = memory[x[rs1] + (int)(word >> 20)];
        } else if (opcode == 0x33) {     /* add */
            x[rd] = x[rs1] + x[rs2];
        } else if (opcode == 0x23) {     /* sw：立即值拆成前 7 位和後 5 位 */
            int imm = (int)((word >> 25) << 5) | rd;
            memory[x[rs1] + imm] = x[rs2];
        }
        x[0] = 0;
    }
    printf("x5 = %d / x6 = %d / x7 = %d / a = %d\\n", x[5], x[6], x[7], memory[108]);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <string>
#include <vector>

// 一道指令寫成一筆資料：動作的名字，和它用到的暫存器號碼或常數
struct Instruction { std::string name; int a, b, c; };

int main() {
    std::vector<Instruction> program = {
        {"lw", 5, 0, 100},  // lw x5, 100(x0)
        {"lw", 6, 0, 104},  // lw x6, 104(x0)
        {"add", 7, 5, 6},   // add x7, x5, x6
        {"sw", 7, 0, 108},  // sw x7, 108(x0)
    };
    std::vector<int> x(32, 0);                            // 32 個暫存器
    std::map<int, int> memory = {{100, 5}, {104, 7}, {108, 0}};  // 位址 → 值：b、c、a

    for (int pc = 0; pc < static_cast<int>(program.size()) * 4; pc += 4) {  // 每做完一道，PC 加 4
        const Instruction &now = program[pc / 4];
        if (now.name == "lw") x[now.a] = memory[x[now.b] + now.c];
        else if (now.name == "add") x[now.a] = x[now.b] + x[now.c];
        else memory[x[now.b] + now.c] = x[now.a];
        x[0] = 0;  // x0 永遠是 0
    }
    std::cout << "x5 = " << x[5] << " / x6 = " << x[6] << " / x7 = " << x[7] << " / a = " << memory[108] << "\\n";
}
`,
        handmade: `#include <cstdint>
#include <iostream>

int main() {
    // 同樣四道指令的機器語言：處理器真正讀到的是這四個 32 位元的數
    std::uint32_t program[] = {0x06402283, 0x06802303, 0x006283b3, 0x06702623};
    int x[32] = {0};
    int memory[128] = {0};
    memory[100] = 5;  // b
    memory[104] = 7;  // c

    for (int pc = 0; pc < 16; pc += 4) {
        std::uint32_t word = program[pc / 4];
        // 解碼：用位移和遮罩把欄位切出來
        int opcode = word & 0x7F;
        int rd = (word >> 7) & 0x1F, rs1 = (word >> 15) & 0x1F, rs2 = (word >> 20) & 0x1F;
        // 這個小程式的立即值都是正的；負的立即值還要做符號延伸
        if (opcode == 0x03) {            // lw：立即值是最左邊 12 個位元
            x[rd] = memory[x[rs1] + static_cast<int>(word >> 20)];
        } else if (opcode == 0x33) {     // add
            x[rd] = x[rs1] + x[rs2];
        } else if (opcode == 0x23) {     // sw：立即值拆成前 7 位和後 5 位
            int imm = static_cast<int>((word >> 25) << 5) | rd;
            memory[x[rs1] + imm] = x[rs2];
        }
        x[0] = 0;
    }
    std::cout << "x5 = " << x[5] << " / x6 = " << x[6] << " / x7 = " << x[7] << " / a = " << memory[108] << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class Main {
    // 一道指令寫成一筆資料：動作的名字，和它用到的暫存器號碼或常數
    record Instruction(String name, int a, int b, int c) {}

    public static void main(String[] args) {
        List<Instruction> program = List.of(
            new Instruction("lw", 5, 0, 100),  // lw x5, 100(x0)
            new Instruction("lw", 6, 0, 104),  // lw x6, 104(x0)
            new Instruction("add", 7, 5, 6),   // add x7, x5, x6
            new Instruction("sw", 7, 0, 108)); // sw x7, 108(x0)
        int[] x = new int[32];                             // 32 個暫存器
        Map<Integer, Integer> memory = new HashMap<>(Map.of(100, 5, 104, 7, 108, 0));  // 位址 → 值：b、c、a

        for (int pc = 0; pc < program.size() * 4; pc += 4) {  // 每做完一道，PC 加 4
            Instruction now = program.get(pc / 4);
            if (now.name().equals("lw")) x[now.a()] = memory.get(x[now.b()] + now.c());
            else if (now.name().equals("add")) x[now.a()] = x[now.b()] + x[now.c()];
            else memory.put(x[now.b()] + now.c(), x[now.a()]);
            x[0] = 0;  // x0 永遠是 0
        }
        System.out.println("x5 = " + x[5] + " / x6 = " + x[6] + " / x7 = " + x[7] + " / a = " + memory.get(108));
    }
}
`,
        handmade: `public class Main {
    public static void main(String[] args) {
        // 同樣四道指令的機器語言：處理器真正讀到的是這四個 32 位元的數
        int[] program = {0x06402283, 0x06802303, 0x006283b3, 0x06702623};
        int[] x = new int[32];
        int[] memory = new int[128];
        memory[100] = 5;  // b
        memory[104] = 7;  // c

        for (int pc = 0; pc < 16; pc += 4) {
            int word = program[pc / 4];
            // 解碼：用位移和遮罩把欄位切出來（>>> 是左邊補 0 的右移）
            int opcode = word & 0x7F;
            int rd = (word >>> 7) & 0x1F, rs1 = (word >>> 15) & 0x1F, rs2 = (word >>> 20) & 0x1F;
            // 這個小程式的立即值都是正的；負的立即值還要做符號延伸
            if (opcode == 0x03) {            // lw：立即值是最左邊 12 個位元
                x[rd] = memory[x[rs1] + (word >>> 20)];
            } else if (opcode == 0x33) {     // add
                x[rd] = x[rs1] + x[rs2];
            } else if (opcode == 0x23) {     // sw：立即值拆成前 7 位和後 5 位
                int imm = ((word >>> 25) << 5) | rd;
                memory[x[rs1] + imm] = x[rs2];
            }
            x[0] = 0;
        }
        System.out.println("x5 = " + x[5] + " / x6 = " + x[6] + " / x7 = " + x[7] + " / a = " + memory[108]);
    }
}
`,
      },
      python: {
        builtin: `# 一道指令寫成一筆資料：動作的名字，和它用到的暫存器號碼或常數
PROGRAM = [
    ("lw", 5, 0, 100),  # lw x5, 100(x0)
    ("lw", 6, 0, 104),  # lw x6, 104(x0)
    ("add", 7, 5, 6),   # add x7, x5, x6
    ("sw", 7, 0, 108),  # sw x7, 108(x0)
]

x = [0] * 32                        # 32 個暫存器
memory = {100: 5, 104: 7, 108: 0}   # 位址 → 值：b、c、a

pc = 0
while pc < len(PROGRAM) * 4:
    name, a, b, c = PROGRAM[pc // 4]
    if name == "lw":
        x[a] = memory[x[b] + c]
    elif name == "add":
        x[a] = x[b] + x[c]
    else:
        memory[x[b] + c] = x[a]
    x[0] = 0  # x0 永遠是 0
    pc += 4   # 每做完一道，PC 加 4

print(f"x5 = {x[5]} / x6 = {x[6]} / x7 = {x[7]} / a = {memory[108]}")
`,
        handmade: `# 同樣四道指令的機器語言：處理器真正讀到的是這四個 32 位元的數
PROGRAM = [0x06402283, 0x06802303, 0x006283b3, 0x06702623]

x = [0] * 32
memory = [0] * 128
memory[100] = 5  # b
memory[104] = 7  # c

pc = 0
while pc < len(PROGRAM) * 4:
    word = PROGRAM[pc // 4]
    # 解碼：用位移和遮罩把欄位切出來
    opcode = word & 0x7F
    rd, rs1, rs2 = (word >> 7) & 0x1F, (word >> 15) & 0x1F, (word >> 20) & 0x1F
    # 這個小程式的立即值都是正的；負的立即值還要做符號延伸
    if opcode == 0x03:    # lw：立即值是最左邊 12 個位元
        x[rd] = memory[x[rs1] + (word >> 20)]
    elif opcode == 0x33:  # add
        x[rd] = x[rs1] + x[rs2]
    elif opcode == 0x23:  # sw：立即值拆成前 7 位和後 5 位
        imm = ((word >> 25) << 5) | rd
        memory[x[rs1] + imm] = x[rs2]
    x[0] = 0
    pc += 4

print(f"x5 = {x[5]} / x6 = {x[6]} / x7 = {x[7]} / a = {memory[108]}")
`,
      },
      output: 'x5 = 5 / x6 = 7 / x7 = 12 / a = 12',
    },
    // 沙盒：一道一道執行。狀態是 PC、三個用到的暫存器、三格記憶體；last 是剛做完的那一道（第幾道、哪一格變了）
    sandbox: {
      ops: [{ op: 'step', label: '執行下一道' }],
      errors: { done: '四道指令都做完了：a = 12。按「重來」再看一次。' },
      init() { return { pc: 0, reg: { 5: 0, 6: 0, 7: 0 }, mem: { 100: 5, 104: 7, 108: 0 }, last: null, error: null }; },
      apply(s) {
        const index = s.pc / WORD_BYTES, inst = PROGRAM[index];
        if (!inst) return { ...s, error: 'done' };
        const reg = { ...s.reg, 0: 0 }, mem = { ...s.mem };
        const address = inst.kind === 'add' ? null : reg[inst.rs1] + inst.imm;
        if (inst.kind === 'lw') reg[inst.rd] = mem[address];
        else if (inst.kind === 'add') reg[inst.rd] = reg[inst.rs1] + reg[inst.rs2];
        else mem[address] = reg[inst.rs2];
        const changed = inst.kind === 'sw' ? `m${address}` : `x${inst.rd}`;
        return { pc: s.pc + WORD_BYTES, reg: Object.fromEntries(REGISTERS.map(r => [r, reg[r]])), mem, last: { index, address, changed, from: s.pc }, error: null };
      },
      label(op, s) {
        const { index, address, from } = s.last, inst = PROGRAM[index];
        const name = (VARIABLES.find(v => v[0] === address) || [])[1];
        const where = address === null ? '' : `位址 ${s.reg[inst.rs1] || 0} + ${inst.imm} = ${address}`;
        const did = inst.kind === 'lw' ? `${where}，把那一格的 ${s.reg[inst.rd]} 讀進 x${inst.rd}`
          : inst.kind === 'add' ? `${s.reg[inst.rs1]} + ${s.reg[inst.rs2]} = ${s.reg[inst.rd]}，放進 x${inst.rd}`
          : `把 x${inst.rs2} 的 ${s.reg[inst.rs2]} 存到${where}，也就是 ${name}`;
        return `${inst.text}：${did}\nPC 從 ${from} 變成 ${s.pc}`;
      },
    },
    // 上半：左邊四道指令（剛做完的上黃色）、中間 PC 和三個暫存器、右邊三格記憶體（這一步變了的上黃色）；下半：剛做完那道指令的 32 個位元切成欄位，和十六進位的機器碼
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 222; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const last = s.last || {};
      const box = (x, y, w, fill, text, seed, size = 11) => {
        svg.append(rc.rectangle(x, y, w, 20, { stroke: INK, fill, fillStyle: 'solid', roughness: 0.6, seed }));
        svgText(svg, x + w / 2, y + 10, text, size);
      };
      const rowY = (i) => 38 + i * 24;
      svgText(svg, W / 2, 11, 'a = b + c 拆成四道指令', 12);
      svgText(svg, 80, 30, '位址：指令', 11); svgText(svg, 196, 30, '暫存器', 11); svgText(svg, 275, 30, '記憶體', 11);
      PROGRAM.forEach((inst, i) => box(8, rowY(i), 144, last.index === i ? NEW : '#ffffff', `${i * WORD_BYTES}：${inst.text}`, 3 + i));
      box(164, rowY(0), 64, FILL, `PC = ${s.pc}`, 10);
      REGISTERS.forEach((r, i) => box(164, rowY(i + 1), 64, last.changed === `x${r}` ? NEW : '#ffffff', `x${r} = ${s.reg[r]}`, 11 + i));
      VARIABLES.forEach(([address, name], i) => box(238, rowY(i), 74, last.changed === `m${address}` ? NEW : '#ffffff', `${address} ${name} = ${s.mem[address]}`, 20 + i));
      if (!s.last) { svgText(svg, W / 2, 170, '按「執行下一道」，看那道指令的 32 個位元', 11); return svg; }
      const inst = PROGRAM[last.index], parts = fields(inst);
      const widths = parts.map(([bits]) => bits.length * 8 + 4), GAP = 4;
      let x = (W - widths.reduce((a, b) => a + b, 0) - GAP * (parts.length - 1)) / 2;
      svgText(svg, W / 2, 146, `${inst.text} 的 32 個位元，切成欄位`, 11);
      parts.forEach(([bits, name], i) => {
        box(x, 156, widths[i], i === parts.length - 1 ? FILL : '#ffffff', bits, 30 + i, 10);
        svgText(svg, x + widths[i] / 2, 186, name, 9);
        x += widths[i] + GAP;
      });
      svgText(svg, W / 2, 208, `機器語言：${machineCode(inst)}`, 12);
      return svg;
    },
    // 給測試對照：每道指令的機器碼
    machineCodes: PROGRAM.map(machineCode),
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('co', 'instruction', page);
})(typeof window !== 'undefined' ? window : globalThis);
