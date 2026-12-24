// classroom/os/paging.js — 作業系統小教室「分頁」這一頁：講義內容、載入程式與換算位址的沙盒、程式／分頁表／記憶體三欄的圖（寫法見 classroom-handout skill）
(function (root) {
  // 頁大小 8；程式有 3 頁（邏輯位址 0～23）；實體記憶體 8 個頁框，頁框 0、3、5 是別的程式，空的五格最多兩個連號
  const PAGE_SIZE = 8, PAGE_COUNT = 3, FRAME_COUNT = 8;
  const OTHERS = [0, 3, 5];
  const ADDRESSES = [6, 11, 20, 27];
  const OTHER_FILL = '#d6d6d6';

  const used = (s, frame) => OTHERS.includes(frame) || s.table.includes(frame);
  const split = (address) => ({ page: Math.floor(address / PAGE_SIZE), offset: address % PAGE_SIZE });

  const page = {
    definition: '分頁（paging）是一種管理記憶體的方法：把程式和實體記憶體切成一樣大的格子，再用一張分頁表記下程式的每一格放在記憶體的哪一格。',
    analogy: '遊覽車要三個連在一起的車位才停得下。停車場還有五個空位，可是零零散散，沒有三個連在一起。難道只能請其他車主一台一台來挪車嗎？',
    summary: '遊覽車拆不開，所以五個零散的空位停不下；程式拆得開，切成一樣大的頁，哪一格空就放哪一格，分頁表記著每一頁去了哪裡，不用請誰挪車。下次打開 Windows 的工作管理員（或 Mac 的活動監視器）、看到每個程式各用掉幾百 MB，你就知道：那些記憶體多半不是連在一起的一大塊，而是一頁一頁散在各處，靠分頁表拼回程式眼中那一整段位址。',
    frames: ['load', 'load', 'load', 'a6', 'a20'],
    uses: [
      '你在 Windows 的 C 槽（系統所在的那顆硬碟）看過一個很大的隱藏檔 pagefile.sys 嗎？那是 Windows 的分頁檔：記憶體不夠用時，暫時用不到的頁先搬到硬碟上，要用時再搬回來。Linux、macOS 也有一樣的東西，叫 swap。',
      '同時開很多 App：每個 App 都以為自己有一整段從 0 開始的記憶體，其實它的頁散在記憶體各處，靠自己的分頁表對回去。',
      '同一個程式開兩個視窗：程式碼那幾頁只要在記憶體放一份，兩個行程的分頁表指到同一批頁框，只有資料頁各放各的。',
      '保護：每個行程只查得到自己的分頁表，碰不到別人的頁框。程式寫錯、去讀不屬於它的位址，硬體會攔下來，Windows 顯示「存取違規」，Linux 印出 Segmentation fault。',
    ],
    concept: [
      '先回到停車場：停車場是實體記憶體，遊覽車是要載入的程式。早期的做法是給每個程式一整段連續的空間（連續配置），程式進進出出之後，空位被切得零零碎碎，加起來夠、卻沒有一段夠長，這叫外部碎裂（external fragmentation）。把程式搬一搬、把空位擠到一起叫聚集（compaction），就像請車主一台台挪車，搬的時候大家都得停下來等。',
      '分頁（paging）換了一個想法：遊覽車拆不開，程式拆得開。實體記憶體切成一樣大的格子，叫頁框（frame）；程式也切成同樣大小的頁（page）。每一頁可以放進任何一個空的頁框，不用連在一起。作業系統替每個行程準備一張分頁表（page table），記下第幾頁放在第幾個頁框。',
      '程式裡用的位址叫邏輯位址（logical address），每次存取都要換成記憶體上真正的實體位址（physical address）：先拆成頁號和頁內偏移量，頁號 = 位址 ÷ 頁大小的商，偏移量 = 餘數；查分頁表拿到頁框號，實體位址 = 頁框號 × 頁大小 + 偏移量。頁大小都取 2 的次方，拆位址只要把二進位切成兩段：頁大小 4 KB（2 的 12 次方）時，最後 12 個位元就是偏移量，前面的是頁號。這件事由 CPU 裡的記憶體管理單元（MMU）每次存取時做。',
      { text: '分頁也有代價。程式的最後一頁通常裝不滿，那一小段浪費叫內部碎裂（internal fragmentation）。分頁表本身也放在記憶體裡，每次存取都要多查一次表，所以 CPU 有一個叫 TLB（轉譯後備緩衝區）的小快取，記住最近查過的頁。分頁表上那一格是空的、代表那一頁還不在記憶體裡，就是分頁錯誤（page fault），作業系統要先把它載入；記憶體滿了要請誰出去，是下一頁的事。', see: 'page_replacement' },
    ],
    traps: [
      { wrong: '用了分頁就完全沒有碎裂', right: '外部碎裂沒了，任何一個空頁框都用得上；但最後一頁通常裝不滿，那一小段浪費是內部碎裂。' },
      { wrong: '頁和頁框是同一個東西', right: '頁是程式那邊切出來的格子，頁框是實體記憶體切出來的格子，兩邊一樣大；分頁表記的就是「第幾頁放在第幾個頁框」。' },
      { wrong: '程式裡的位址就是記憶體上真正的位置', right: '程式用的是邏輯位址，每次存取都由 MMU 查分頁表換成實體位址。兩個程式都用位址 100，對到的是記憶體上不同的地方。' },
      { wrong: '頁內偏移量也要查表換算', right: '只有頁號要換成頁框號，偏移量照抄：在頁裡的第幾個位置，到了頁框還是第幾個位置。' },
      { wrong: '頁越大越好，分頁表比較小', right: '頁大，分頁表小、查表次數少，但最後一頁浪費得多；頁小正好相反。常見的頁大小是 4 KB，也有 2 MB 的大頁給特別吃記憶體的程式用。' },
    ],
    complexity: [['換算一個位址（查分頁表）', 'O(1)'], ['載入 n 頁（從空頁框清單各拿一格）', 'O(n)']],
    code: {
      c: {
        builtin: `#include <stdio.h>

#define PAGE_SIZE 8
#define PAGE_COUNT 3
#define FRAME_COUNT 8

/* 分頁表：第幾頁放在第幾個頁框。C 沒有內建的對照表，用陣列 */
int page_table[PAGE_COUNT];

/* 頁框 0、3、5 是別的程式；每一頁放進編號最小的空頁框 */
void load_pages(void) {
    int used[FRAME_COUNT] = {1, 0, 0, 1, 0, 1, 0, 0};
    for (int page = 0; page < PAGE_COUNT; page++) {
        int frame = 0;
        while (used[frame]) frame++;
        used[frame] = 1;
        page_table[page] = frame;
    }
}

/* 邏輯位址換成實體位址：除法拿頁號、餘數是偏移量；超出程式的範圍回傳 -1 */
int translate(int address) {
    int page = address / PAGE_SIZE, offset = address % PAGE_SIZE;
    if (page >= PAGE_COUNT) return -1;
    return page_table[page] * PAGE_SIZE + offset;
}

int main(void) {
    int addresses[] = {6, 11, 20, 27};
    load_pages();
    for (int i = 0; i < 4; i++) {
        int physical = translate(addresses[i]);
        if (i > 0) printf(" / ");
        if (physical < 0) printf("%d -> out of range", addresses[i]);
        else printf("%d -> %d", addresses[i], physical);
    }
    printf("\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define OFFSET_BITS 3                        /* 頁大小 8 = 2 的 3 次方 */
#define OFFSET_MASK ((1 << OFFSET_BITS) - 1)  /* 二進位 111：取最後 3 個位元 */
#define PAGE_COUNT 3
#define FRAME_COUNT 8

int page_table[PAGE_COUNT];

/* 頁框 0、3、5 是別的程式；每一頁放進編號最小的空頁框 */
void load_pages(void) {
    int used[FRAME_COUNT] = {1, 0, 0, 1, 0, 1, 0, 0};
    for (int page = 0; page < PAGE_COUNT; page++) {
        int frame = 0;
        while (used[frame]) frame++;
        used[frame] = 1;
        page_table[page] = frame;
    }
}

/* 硬體的做法：位址的二進位切成兩段，前面是頁號、最後 3 個位元是偏移量 */
int translate(int address) {
    int page = address >> OFFSET_BITS, offset = address & OFFSET_MASK;
    if (page >= PAGE_COUNT) return -1;
    return (page_table[page] << OFFSET_BITS) | offset;
}

int main(void) {
    int addresses[] = {6, 11, 20, 27};
    load_pages();
    for (int i = 0; i < 4; i++) {
        int physical = translate(addresses[i]);
        if (i > 0) printf(" / ");
        if (physical < 0) printf("%d -> out of range", addresses[i]);
        else printf("%d -> %d", addresses[i], physical);
    }
    printf("\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <optional>
#include <set>
#include <string>
#include <vector>

const int PAGE_SIZE = 8, PAGE_COUNT = 3, FRAME_COUNT = 8;

// 分頁表：第幾頁 → 第幾個頁框。頁框 0、3、5 是別的程式，每一頁放進編號最小的空頁框
std::map<int, int> load_pages() {
    std::set<int> used = {0, 3, 5};
    std::map<int, int> page_table;
    for (int page = 0; page < PAGE_COUNT; page++) {
        int frame = 0;
        while (used.count(frame)) frame++;
        used.insert(frame);
        page_table[page] = frame;
    }
    return page_table;
}

// 邏輯位址換成實體位址：除法拿頁號、餘數是偏移量；分頁表裡沒有這一頁就是超出範圍
std::optional<int> translate(const std::map<int, int> &page_table, int address) {
    int page = address / PAGE_SIZE, offset = address % PAGE_SIZE;
    auto it = page_table.find(page);
    if (it == page_table.end()) return std::nullopt;
    return it->second * PAGE_SIZE + offset;
}

int main() {
    std::map<int, int> page_table = load_pages();
    std::vector<int> addresses = {6, 11, 20, 27};
    std::string out;
    for (size_t i = 0; i < addresses.size(); i++) {
        std::optional<int> physical = translate(page_table, addresses[i]);
        if (i > 0) out += " / ";
        out += std::to_string(addresses[i]) + " -> " + (physical ? std::to_string(*physical) : "out of range");
    }
    std::cout << out << "\\n";
}
`,
        handmade: `#include <iostream>

const int OFFSET_BITS = 3;                      // 頁大小 8 = 2 的 3 次方
const int OFFSET_MASK = (1 << OFFSET_BITS) - 1; // 二進位 111：取最後 3 個位元
const int PAGE_COUNT = 3, FRAME_COUNT = 8;

int page_table[PAGE_COUNT];

// 頁框 0、3、5 是別的程式；每一頁放進編號最小的空頁框
void load_pages() {
    bool used[FRAME_COUNT] = {true, false, false, true, false, true, false, false};
    for (int page = 0; page < PAGE_COUNT; page++) {
        int frame = 0;
        while (used[frame]) frame++;
        used[frame] = true;
        page_table[page] = frame;
    }
}

// 硬體的做法：位址的二進位切成兩段，前面是頁號、最後 3 個位元是偏移量；超出範圍回傳 -1
int translate(int address) {
    int page = address >> OFFSET_BITS, offset = address & OFFSET_MASK;
    if (page >= PAGE_COUNT) return -1;
    return (page_table[page] << OFFSET_BITS) | offset;
}

int main() {
    int addresses[] = {6, 11, 20, 27};
    load_pages();
    for (int i = 0; i < 4; i++) {
        int physical = translate(addresses[i]);
        if (i > 0) std::cout << " / ";
        std::cout << addresses[i] << " -> ";
        if (physical < 0) std::cout << "out of range";
        else std::cout << physical;
    }
    std::cout << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

public class Main {
    static final int PAGE_SIZE = 8, PAGE_COUNT = 3;

    // 分頁表：第幾頁 → 第幾個頁框。頁框 0、3、5 是別的程式，每一頁放進編號最小的空頁框
    static Map<Integer, Integer> loadPages() {
        Set<Integer> used = new HashSet<>(List.of(0, 3, 5));
        Map<Integer, Integer> pageTable = new HashMap<>();
        for (int page = 0; page < PAGE_COUNT; page++) {
            int frame = 0;
            while (used.contains(frame)) frame++;
            used.add(frame);
            pageTable.put(page, frame);
        }
        return pageTable;
    }

    // 邏輯位址換成實體位址：除法拿頁號、餘數是偏移量；分頁表裡沒有這一頁就是超出範圍
    static String translate(Map<Integer, Integer> pageTable, int address) {
        int page = address / PAGE_SIZE, offset = address % PAGE_SIZE;
        if (!pageTable.containsKey(page)) return "out of range";
        return String.valueOf(pageTable.get(page) * PAGE_SIZE + offset);
    }

    public static void main(String[] args) {
        Map<Integer, Integer> pageTable = loadPages();
        List<String> results = new ArrayList<>();
        for (int address : new int[] {6, 11, 20, 27}) results.add(address + " -> " + translate(pageTable, address));
        System.out.println(String.join(" / ", results));
    }
}
`,
        handmade: `public class Main {
    static final int OFFSET_BITS = 3;                      // 頁大小 8 = 2 的 3 次方
    static final int OFFSET_MASK = (1 << OFFSET_BITS) - 1; // 二進位 111：取最後 3 個位元
    static final int PAGE_COUNT = 3, FRAME_COUNT = 8;
    static int[] pageTable = new int[PAGE_COUNT];

    // 頁框 0、3、5 是別的程式；每一頁放進編號最小的空頁框
    static void loadPages() {
        boolean[] used = {true, false, false, true, false, true, false, false};
        for (int page = 0; page < PAGE_COUNT; page++) {
            int frame = 0;
            while (used[frame]) frame++;
            used[frame] = true;
            pageTable[page] = frame;
        }
    }

    // 硬體的做法：位址的二進位切成兩段，前面是頁號、最後 3 個位元是偏移量；超出範圍回傳 -1
    static int translate(int address) {
        int page = address >> OFFSET_BITS, offset = address & OFFSET_MASK;
        if (page >= PAGE_COUNT) return -1;
        return (pageTable[page] << OFFSET_BITS) | offset;
    }

    public static void main(String[] args) {
        loadPages();
        StringBuilder out = new StringBuilder();
        int[] addresses = {6, 11, 20, 27};
        for (int i = 0; i < addresses.length; i++) {
            int physical = translate(addresses[i]);
            if (i > 0) out.append(" / ");
            out.append(addresses[i]).append(" -> ").append(physical < 0 ? "out of range" : String.valueOf(physical));
        }
        System.out.println(out);
    }
}
`,
      },
      python: {
        builtin: `PAGE_SIZE = 8
PAGE_COUNT = 3


def load_pages():
    """分頁表：第幾頁 → 第幾個頁框。頁框 0、3、5 是別的程式，每一頁放進編號最小的空頁框"""
    used = {0, 3, 5}
    page_table = {}
    for page in range(PAGE_COUNT):
        frame = 0
        while frame in used:
            frame += 1
        used.add(frame)
        page_table[page] = frame
    return page_table


def translate(page_table, address):
    """邏輯位址換成實體位址：divmod 一次拿到頁號和偏移量；分頁表裡沒有這一頁就是超出範圍"""
    page, offset = divmod(address, PAGE_SIZE)
    if page not in page_table:
        return None
    return page_table[page] * PAGE_SIZE + offset


page_table = load_pages()
results = []
for address in [6, 11, 20, 27]:
    physical = translate(page_table, address)
    results.append(f"{address} -> {'out of range' if physical is None else physical}")
print(" / ".join(results))
`,
        handmade: `OFFSET_BITS = 3  # 頁大小 8 = 2 的 3 次方
OFFSET_MASK = (1 << OFFSET_BITS) - 1  # 二進位 111：取最後 3 個位元
PAGE_COUNT = 3
FRAME_COUNT = 8


def load_pages():
    """頁框 0、3、5 是別的程式；每一頁放進編號最小的空頁框"""
    used = [True, False, False, True, False, True, False, False]
    page_table = [-1] * PAGE_COUNT
    for page in range(PAGE_COUNT):
        frame = 0
        while used[frame]:
            frame += 1
        used[frame] = True
        page_table[page] = frame
    return page_table


def translate(page_table, address):
    """硬體的做法：位址的二進位切成兩段，前面是頁號、最後 3 個位元是偏移量；超出範圍回傳 -1"""
    page, offset = address >> OFFSET_BITS, address & OFFSET_MASK
    if page >= PAGE_COUNT:
        return -1
    return (page_table[page] << OFFSET_BITS) | offset


page_table = load_pages()
out = []
for address in [6, 11, 20, 27]:
    physical = translate(page_table, address)
    out.append(f"{address} -> {'out of range' if physical < 0 else physical}")
print(" / ".join(out))
`,
      },
      output: '6 -> 14 / 11 -> 19 / 20 -> 36 / 27 -> out of range',
    },
    // 沙盒：一頁一頁載入程式，再挑一個位址換算；那一頁還沒載入是分頁錯誤，超出程式的頁是超出範圍
    sandbox: {
      ops: [{ op: 'load', label: '載入下一頁' }, ...ADDRESSES.map(a => ({ op: `a${a}`, label: `位址 ${a}` }))],
      errors: {
        fault: '這一頁還不在記憶體裡，分頁表上那一格是空的：分頁錯誤（page fault）。作業系統要先把它載入，按「載入下一頁」再查一次。',
        range: '位址 27 在第 3 頁，可是這支程式只有第 0～2 頁：超出範圍，硬體會攔下來，不讓它碰別人的記憶體。',
        full: '三頁都載入了，可以查位址了。',
      },
      init() { return { table: Array(PAGE_COUNT).fill(null), last: null, error: null }; },
      apply(s, op) {
        if (op === 'load') {
          const pageNo = s.table.indexOf(null);
          if (pageNo < 0) return { ...s, last: null, error: 'full' };
          let frame = 0;
          while (used(s, frame)) frame++;
          return { ...s, table: s.table.map((f, i) => (i === pageNo ? frame : f)), last: { kind: 'load', page: pageNo, frame }, error: null };
        }
        const address = Number(op.slice(1)), { page: pageNo, offset } = split(address);
        if (pageNo >= PAGE_COUNT) return { ...s, last: { kind: 'range', address, page: pageNo, offset }, error: 'range' };
        const frame = s.table[pageNo];
        if (frame === null) return { ...s, last: { kind: 'fault', address, page: pageNo, offset }, error: 'fault' };
        return { ...s, last: { kind: 'hit', address, page: pageNo, offset, frame, physical: frame * PAGE_SIZE + offset }, error: null };
      },
      label(op, s) {
        if (s.error === 'full') return page.sandbox.errors.full;
        const { kind, address, page: pageNo, offset, frame, physical } = s.last;
        if (kind === 'load') return `第 ${pageNo} 頁放進頁框 ${frame}（編號最小的空位）`;
        const head = `位址 ${address} ÷ ${PAGE_SIZE} = ${pageNo} 餘 ${offset}：頁號 ${pageNo}、偏移量 ${offset}`;
        if (kind === 'range') return `${head}\n程式只有第 0～${PAGE_COUNT - 1} 頁：超出範圍`;
        if (kind === 'fault') return `${head}\n第 ${pageNo} 頁還沒載入：分頁錯誤`;
        return `${head}\n第 ${pageNo} 頁在頁框 ${frame} → ${frame} × ${PAGE_SIZE} + ${offset} = ${physical}`;
      },
    },
    // 三欄：左邊程式的 3 頁、中間分頁表、右邊 8 個頁框（別的程式灰色、我們的頁藍色、空的白色），這一步動到的上黃色；換算寫在圖說和沙盒的說明
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 286; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const last = s.last || {};
      const pageY = (i) => 48 + i * 34, frameY = (j) => 48 + j * 26;
      svgText(svg, 160, 11, `頁大小 ${PAGE_SIZE}：程式 ${PAGE_COUNT} 頁、記憶體 ${FRAME_COUNT} 個頁框`, 12);
      svgText(svg, 50, 34, '程式', 12); svgText(svg, 150, 34, '分頁表', 12); svgText(svg, 269, 34, '實體記憶體', 12);
      for (let i = 0; i < PAGE_COUNT; i++) {
        const y = pageY(i), frame = s.table[i], focus = last.page === i;
        svg.append(rc.rectangle(12, y, 76, 28, { stroke: INK, fill: focus ? NEW : frame === null ? '#ffffff' : FILL, fillStyle: 'solid', roughness: 0.7, seed: 3 + i }));
        svgText(svg, 50, y + 10, `第 ${i} 頁`, 13);
        svgText(svg, 50, y + 22, `位址 ${i * PAGE_SIZE}～${i * PAGE_SIZE + PAGE_SIZE - 1}`, 10);
        svg.append(rc.line(88, y + 14, 116, y + 14, { stroke: INK, strokeWidth: 0.8, roughness: 0.4, seed: 60 + i }));
        svg.append(rc.rectangle(116, y + 2, 68, 24, { stroke: INK, fill: focus ? NEW : '#ffffff', fillStyle: 'solid', roughness: 0.7, seed: 13 + i }));
        svgText(svg, 150, y + 14, `${i} → ${frame === null ? '空' : frame}`, 13);
        if (frame !== null) svg.append(rc.line(184, y + 14, 228, frameY(frame) + 11, { stroke: INK, strokeWidth: focus ? 2.2 : 0.9, roughness: 0.5, seed: 70 + i }));
      }
      for (let j = 0; j < FRAME_COUNT; j++) {
        const y = frameY(j), mine = s.table.indexOf(j), other = OTHERS.includes(j);
        const fill = last.frame === j ? NEW : other ? OTHER_FILL : mine >= 0 ? FILL : '#ffffff';
        svg.append(rc.rectangle(228, y, 84, 22, { stroke: INK, fill, fillStyle: 'solid', roughness: 0.7, seed: 23 + j }));
        svgText(svg, 239, y + 11, String(j), 11);
        svgText(svg, 278, y + 11, other ? '別的程式' : mine >= 0 ? `第 ${mine} 頁` : '空', 11);
      }
      svgText(svg, 160, 272, '頁框左邊的數字是頁框號　灰色：別的程式　藍色：我們的頁', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('os', 'paging', page);
})(typeof window !== 'undefined' ? window : globalThis);
