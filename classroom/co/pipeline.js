// classroom/co/pipeline.js — 計算機組織小教室「管線」這一頁：講義內容、三道指令走五站的兩種做法（一次一道／管線）沙盒、一列一道指令一欄一拍的圖（寫法見 classroom-handout skill）
(function (root) {
  // 三道彼此不相干的指令、五站。一次只做一道：每道佔 5 拍；管線：每一拍進來一道
  const STAGES = [['擷取', '擷'], ['解碼', '解'], ['執行', '執'], ['記憶體', '記'], ['寫回', '寫']];
  const COUNT = 3, DEPTH = STAGES.length;
  const GAP = { single: DEPTH, pipe: 1 };   // 下一道指令晚幾拍開始
  const END = { single: COUNT * DEPTH, pipe: DEPTH + COUNT - 1 };
  // 第 cycle 拍（從 1 數）第 i 道指令（從 0 數）在第幾站；還沒開始或做完了回 -1
  const stageAt = (mode, i, cycle) => { const stage = cycle - 1 - i * GAP[mode]; return stage >= 0 && stage < DEPTH ? stage : -1; };

  const page = {
    definition: '管線（pipeline）是把一道指令的工作切成幾站，上一道往下一站走，下一道就跟著進來，讓幾道指令同時各在不同的站。',
    analogy: '手搖飲店只有一位店員，一杯從點單、搖飲料、封膜到結帳要 4 分鐘。現在排了 10 個人，最後一位要等 40 分鐘。老闆多請了三個人，每個人的手腳都跟原本那位一樣快。最後一位可以少等多久？',
    summary: '四個人各顧一站：第一杯還是要 4 分鐘，但從那之後每 1 分鐘就出一杯，10 杯只要 13 分鐘，最後一位少等 27 分鐘。每一杯都沒有做得比較快，變多的是同一段時間裡做完幾杯。下次看到生產線、自助餐的取餐動線，你就知道：那是一條管線，處理器裡每一拍也是這樣同時做著好幾道指令。',
    frames: ['finish', 'switch', 'tick', 'tick', 'finish'],
    uses: [
      '手搖飲店的吧台、自助餐的取餐動線、工廠的生產線：每個人只做一站，東西一站一站往下傳。',
      '洗衣服：第一批進烘衣機的時候，第二批就可以進洗衣機，不用等第一批摺完。',
      '現在手機和電腦的處理器全部都用管線，而且切得比五站更細，常見的是十幾站。',
      '軟體也借了這個想法和名字：資料處理的 pipeline 把工作切成幾個步驟，前一批資料還沒走完，下一批就進來了。',
    ],
    concept: [
      '對應到手搖飲店：一杯飲料是一道指令，吧台的每一站是處理器的一個階段，一個人從頭做到尾就是一次只做一道指令。上一頁的五站（擷取、解碼、執行、記憶體、寫回）正好可以當管線的五站。',
      '一次只做一道的時候，一道指令走完五站，下一道才開始。可是指令 1 在解碼的時候，擷取那一站的硬體是閒著的。管線的想法就是不讓它閒著：指令 1 往前走到解碼，指令 2 馬上進擷取；下一拍兩道各往前一站，指令 3 再進來。',
      '算一下要幾拍。三道指令、五站：一次一道是 3 × 5 = 15 拍。管線的第一道要 5 拍才走完，之後每一拍走完一道，一共 5 + 2 = 7 拍，大約快 2.1 倍。指令越多越接近 5 倍：十萬道指令是 500,000 拍對 100,004 拍。站數就是加速的上限。',
      { text: '管線沒有讓任何一道指令變快，每一道還是要走五站。變多的是每一拍做完幾道，也就是處理量。', see: 'performance' },
      '要讓五站同時做不同的指令，站和站之間要加一組管線暫存器（pipeline register），把這一站算好的東西存起來，下一拍交給下一站，前後兩道指令的資料才不會混在一起。時脈週期照最慢的那一站來定，所以五站的工作量要切得盡量平均。',
      { text: '這一頁的三道指令彼此不相干，所以可以一道接一道進來。如果下一道指令要用上一道還沒算完的結果，管線就得多做一些處理。', see: 'pipeline_hazard' },
    ],
    traps: [
      { wrong: '管線讓每道指令做得比較快', right: '每道指令還是要走完五站。管線讓五站同時各做一道，所以同一段時間做完的指令變多。' },
      { wrong: '管線是把一道指令的五個步驟同時做', right: '同一道指令的五站還是照順序走。同時在做的是五道不同的指令，各在不同的站。' },
      { wrong: '切成五站就一定快五倍', right: '五倍是上限。前面幾拍管線還沒填滿；各站的工作量切不平均，時脈就得照最慢的那一站；指令之間互相等待也會浪費幾拍。' },
      { wrong: '站切得越多越快', right: '每多一站就多一組管線暫存器的時間，而且分支猜錯時要丟掉的指令也變多。切到某個程度，再切反而變慢。' },
      { wrong: '管線要準備五套硬體', right: '還是同一條資料路徑，只是在站和站之間加了暫存器，讓每一站都能同時工作。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

#define STAGES 5

/* 一次只做一道：每道指令佔滿 5 拍 */
long single_cycles(long n) { return n * STAGES; }

/* 管線：第一道要 5 拍，之後每一拍做完一道 */
long pipeline_cycles(long n) { return STAGES + (n - 1); }

int main(void) {
    long n = 3, many = 100000;
    printf("single: %ld cycles / pipeline: %ld cycles / speedup: %.2f / %ld instructions: %.2f\\n",
           single_cycles(n), pipeline_cycles(n), (double)single_cycles(n) / pipeline_cycles(n),
           many, (double)single_cycles(many) / pipeline_cycles(many));
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define STAGES 5

/* 一拍一拍模擬。stage[k] 是第 k 站現在在做第幾道指令（0 是空的）；
   gap 是下一道指令晚幾拍進來：管線是 1，一次只做一道是 5 */
long simulate(long n, int gap) {
    long stage[STAGES] = {0};
    long next = 1, done = 0, cycles = 0;
    while (done < n) {
        for (int k = STAGES - 1; k > 0; k--) stage[k] = stage[k - 1];  /* 每道指令往前一站 */
        stage[0] = (next <= n && cycles % gap == 0) ? next++ : 0;       /* 輪到了才放新的一道進來 */
        cycles++;
        if (stage[STAGES - 1] != 0) done++;                            /* 到了最後一站，這一拍做完 */
    }
    return cycles;
}

int main(void) {
    long n = 3, many = 100000;
    printf("single: %ld cycles / pipeline: %ld cycles / speedup: %.2f / %ld instructions: %.2f\\n",
           simulate(n, STAGES), simulate(n, 1), (double)simulate(n, STAGES) / simulate(n, 1),
           many, (double)simulate(many, STAGES) / simulate(many, 1));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iomanip>
#include <iostream>

const int STAGES = 5;

// 一次只做一道：每道指令佔滿 5 拍
long single_cycles(long n) { return n * STAGES; }

// 管線：第一道要 5 拍，之後每一拍做完一道
long pipeline_cycles(long n) { return STAGES + (n - 1); }

int main() {
    long n = 3, many = 100000;
    std::cout << std::fixed << std::setprecision(2)
              << "single: " << single_cycles(n) << " cycles / pipeline: " << pipeline_cycles(n) << " cycles / speedup: "
              << static_cast<double>(single_cycles(n)) / pipeline_cycles(n) << " / " << many << " instructions: "
              << static_cast<double>(single_cycles(many)) / pipeline_cycles(many) << "\\n";
}
`,
        handmade: `#include <array>
#include <iomanip>
#include <iostream>

const int STAGES = 5;

// 一拍一拍模擬。stage[k] 是第 k 站現在在做第幾道指令（0 是空的）；
// gap 是下一道指令晚幾拍進來：管線是 1，一次只做一道是 5
long simulate(long n, int gap) {
    std::array<long, STAGES> stage{};
    long next = 1, done = 0, cycles = 0;
    while (done < n) {
        for (int k = STAGES - 1; k > 0; k--) stage[k] = stage[k - 1];  // 每道指令往前一站
        stage[0] = (next <= n && cycles % gap == 0) ? next++ : 0;       // 輪到了才放新的一道進來
        cycles++;
        if (stage[STAGES - 1] != 0) done++;                            // 到了最後一站，這一拍做完
    }
    return cycles;
}

int main() {
    long n = 3, many = 100000;
    std::cout << std::fixed << std::setprecision(2)
              << "single: " << simulate(n, STAGES) << " cycles / pipeline: " << simulate(n, 1) << " cycles / speedup: "
              << static_cast<double>(simulate(n, STAGES)) / simulate(n, 1) << " / " << many << " instructions: "
              << static_cast<double>(simulate(many, STAGES)) / simulate(many, 1) << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    static final int STAGES = 5;

    // 一次只做一道：每道指令佔滿 5 拍
    static long singleCycles(long n) { return n * STAGES; }

    // 管線：第一道要 5 拍，之後每一拍做完一道
    static long pipelineCycles(long n) { return STAGES + (n - 1); }

    public static void main(String[] args) {
        long n = 3, many = 100000;
        System.out.println(String.format("single: %d cycles / pipeline: %d cycles / speedup: %.2f / %d instructions: %.2f",
            singleCycles(n), pipelineCycles(n), (double) singleCycles(n) / pipelineCycles(n),
            many, (double) singleCycles(many) / pipelineCycles(many)));
    }
}
`,
        handmade: `public class Main {
    static final int STAGES = 5;

    // 一拍一拍模擬。stage[k] 是第 k 站現在在做第幾道指令（0 是空的）；
    // gap 是下一道指令晚幾拍進來：管線是 1，一次只做一道是 5
    static long simulate(long n, int gap) {
        long[] stage = new long[STAGES];
        long next = 1, done = 0, cycles = 0;
        while (done < n) {
            for (int k = STAGES - 1; k > 0; k--) stage[k] = stage[k - 1];  // 每道指令往前一站
            stage[0] = (next <= n && cycles % gap == 0) ? next++ : 0;       // 輪到了才放新的一道進來
            cycles++;
            if (stage[STAGES - 1] != 0) done++;                            // 到了最後一站，這一拍做完
        }
        return cycles;
    }

    public static void main(String[] args) {
        long n = 3, many = 100000;
        System.out.println(String.format("single: %d cycles / pipeline: %d cycles / speedup: %.2f / %d instructions: %.2f",
            simulate(n, STAGES), simulate(n, 1), (double) simulate(n, STAGES) / simulate(n, 1),
            many, (double) simulate(many, STAGES) / simulate(many, 1)));
    }
}
`,
      },
      python: {
        builtin: `STAGES = 5


def single_cycles(n):
    """一次只做一道：每道指令佔滿 5 拍"""
    return n * STAGES


def pipeline_cycles(n):
    """管線：第一道要 5 拍，之後每一拍做完一道"""
    return STAGES + (n - 1)


n, many = 3, 100000
print(f"single: {single_cycles(n)} cycles / pipeline: {pipeline_cycles(n)} cycles / "
      f"speedup: {single_cycles(n) / pipeline_cycles(n):.2f} / "
      f"{many} instructions: {single_cycles(many) / pipeline_cycles(many):.2f}")
`,
        handmade: `STAGES = 5


def simulate(n, gap):
    """一拍一拍模擬。stage[k] 是第 k 站現在在做第幾道指令（0 是空的）；
    gap 是下一道指令晚幾拍進來：管線是 1，一次只做一道是 5"""
    stage = [0] * STAGES
    next_one, done, cycles = 1, 0, 0
    while done < n:
        stage = [0] + stage[:-1]                # 每道指令往前一站
        if next_one <= n and cycles % gap == 0:  # 輪到了才放新的一道進來
            stage[0] = next_one
            next_one += 1
        cycles += 1
        if stage[-1] != 0:                      # 到了最後一站，這一拍做完
            done += 1
    return cycles


n, many = 3, 100000
print(f"single: {simulate(n, STAGES)} cycles / pipeline: {simulate(n, 1)} cycles / "
      f"speedup: {simulate(n, STAGES) / simulate(n, 1):.2f} / "
      f"{many} instructions: {simulate(many, STAGES) / simulate(many, 1):.2f}")
`,
      },
      output: 'single: 15 cycles / pipeline: 7 cycles / speedup: 2.14 / 100000 instructions: 5.00',
    },
    // 沙盒：兩種做法（single 一次只做一道、pipe 管線）各自從第 0 拍走到做完；換做法會從頭開始
    sandbox: {
      ops: [{ op: 'tick', label: '下一拍' }, { op: 'finish', label: '跑到做完' }, { op: 'switch', label: '換另一種做法' }],
      errors: { done: '三道指令都做完了。按「換另一種做法」比比看，或按「重來」。' },
      init() { return { mode: 'single', cycle: 0, error: null }; },
      apply(s, op) {
        if (op === 'switch') return { mode: s.mode === 'single' ? 'pipe' : 'single', cycle: 0, error: null };
        if (s.cycle === END[s.mode]) return { ...s, error: 'done' };
        return { ...s, cycle: op === 'finish' ? END[s.mode] : s.cycle + 1, error: null };
      },
      label(op, s) {
        if (s.error) return page.sandbox.errors[s.error];
        const pipe = s.mode === 'pipe';
        if (op === 'switch') return pipe ? '換成管線：五站可以同時各做一道指令，從頭開始' : '換成一次只做一道：一道指令走完五站，下一道才開始，從頭開始';
        if (op === 'finish') {
          return pipe ? `管線：第 ${DEPTH} 拍指令 1 做完，之後每一拍做完一道\n${DEPTH} + ${COUNT - 1} = ${END.pipe} 拍，比一次做一道的 ${END.single} 拍快約 ${(END.single / END.pipe).toFixed(1)} 倍`
            : `一次只做一道：每道指令走完五站，下一道才開始\n${COUNT} 道指令 × ${DEPTH} 拍 = ${END.single} 拍`;
        }
        const busy = [...Array(COUNT).keys()].filter(i => stageAt(s.mode, i, s.cycle) >= 0).map(i => `指令 ${i + 1} ${STAGES[stageAt(s.mode, i, s.cycle)][0]}`);
        const head = `第 ${s.cycle} 拍：${busy.join('、')}`;
        return s.cycle === END[s.mode] ? `${head}\n三道指令都做完了，一共 ${s.cycle} 拍` : head;
      },
    },
    // 表格：一列一道指令、一欄一拍，格子裡是那一拍所在的站（一個字）。兩種做法同樣的格寬，所以管線那張比較短；這一拍的格子黃色，之前的藍色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 150; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const LEFT = 46, CELL = 18, ROW = 22, TOP = 40;
      svgText(svg, W / 2, 12, `${s.mode === 'pipe' ? '管線' : '一次只做一道'}：${s.cycle === 0 ? '還沒開始' : `第 ${s.cycle} 拍`}${s.cycle === END[s.mode] ? '，做完了' : ''}`, 12);
      for (let c = 1; c <= END.single; c++) svgText(svg, LEFT + (c - 0.5) * CELL, 32, String(c), 9);
      for (let i = 0; i < COUNT; i++) {
        const y = TOP + i * ROW;
        svgText(svg, 24, y + ROW / 2, `指令 ${i + 1}`, 11);
        for (let c = 1; c <= s.cycle; c++) {
          const stage = stageAt(s.mode, i, c); if (stage < 0) continue;
          svg.append(rc.rectangle(LEFT + (c - 1) * CELL, y + 1, CELL, ROW - 2, { stroke: INK, strokeWidth: 0.8, fill: c === s.cycle ? NEW : FILL, fillStyle: 'solid', roughness: 0.5, seed: 3 + i * 20 + c }));
          svgText(svg, LEFT + (c - 0.5) * CELL, y + ROW / 2, STAGES[stage][1], 12);
        }
      }
      svgText(svg, W / 2, 122, STAGES.map(([name, short]) => `${short}＝${name}`).join('　'), 10);
      svgText(svg, W / 2, 139, '上面的數字是第幾拍　黃色：現在這一拍', 10);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('co', 'pipeline', page);
})(typeof window !== 'undefined' ? window : globalThis);
