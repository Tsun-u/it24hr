// classroom/co/cache.js — 計算機組織小教室「快取」這一頁：講義內容、四格直接對映快取的沙盒、位址三段與快取表格的圖（寫法見 classroom-handout skill）
(function (root) {
  // 直接對映快取：4 格，一塊 4 個位址；位址 6 個位元，切成標籤 2、索引 2、偏移量 2
  const OFFSET_BITS = 2, INDEX_BITS = 2, ADDRESS_BITS = 6;
  const BLOCK = 1 << OFFSET_BITS, LINES = 1 << INDEX_BITS;
  const ADDRESSES = [20, 21, 36, 8];

  const bin = (value, width) => value.toString(2).padStart(width, '0');
  function split(address) {
    const block = Math.floor(address / BLOCK);
    return { offset: address % BLOCK, index: block % LINES, tag: Math.floor(block / LINES), first: block * BLOCK };
  }
  // 一塊涵蓋的位址，例如「位址 20～23」
  const range = (first) => `位址 ${first}～${first + BLOCK - 1}`;
  const firstOf = (tag, index) => (tag * LINES + index) * BLOCK;

  const page = {
    definition: '快取（cache）是處理器和記憶體之間一塊又小又快的記憶體，把最近用過的資料留一份在手邊，下次再用就不用回記憶體拿。',
    analogy: '你在櫃檯服務，客人要的資料都放在地下室的檔案室，來回一趟要 5 分鐘。櫃檯只有一個小抽屜，放得下 4 份，資料卻有幾千份，放哪 4 份都像在賭。有沒有辦法讓大部分的客人不用等那 5 分鐘？',
    summary: '有：把剛被問過的那一份留在抽屜，連它旁邊的幾份也一起拿上來。客人問的資料不是亂數，剛問過的常常馬上又被問，隔壁的也常常接著被問，所以小小的抽屜就能接住大部分的客人。下次看到處理器規格上的 L1、L2、L3，或手機裡的「清除快取」，你就知道：那是同一個辦法，把最近用過的東西留在比較近的地方。',
    frames: ['a20', 'a21', 'a20', 'a36', 'a20', 'a8'],
    uses: [
      '瀏覽器和 App 的快取：看過的圖片先存一份在手機裡，下次打開同一頁不用重新下載。「清除快取」清掉的就是這些留在手邊的副本。',
      '處理器規格表上的 L1、L2、L3 快取：三層由小到大、由快到慢，L1 最靠近處理器，容量只有幾十 KB，L3 可以到幾十 MB。',
      '處理一張很大的表格時，一列一列走會比一欄一欄走快得多。同一列的資料在記憶體裡是連在一起的，走到第一格時，後面幾格已經跟著進了快取。',
      { text: '陣列的元素連在一起，鏈結串列的節點散在各處。一樣是從頭走到尾，陣列常常快上不少，快取是主要的原因。', see: 'ds/array' },
    ],
    concept: [
      '對應到櫃檯：你是處理器，抽屜是快取，檔案室是記憶體，客人來要一份資料就是程式存取一個位址。處理器一拍不到 1 奈秒，去記憶體拿一次資料卻要幾十到一百奈秒；如果每次都回記憶體拿，前面幾頁讓處理器變快的努力都白費了。',
      '快取靠的是程式的一個習性，叫區域性（locality）。剛用過的資料，很快會再用到，例如迴圈裡的計數變數，這是時間區域性（temporal locality）。剛用過的資料旁邊那幾格，很快也會用到，例如陣列的下一個元素，這是空間區域性（spatial locality）。所以快取不是一次搬一個位址，而是把那個位址所在的一整塊（區塊，block）搬進來。',
      '要的資料在快取裡叫命中（hit），不在叫失誤（miss）。失誤的時候處理器要等記憶體把那一塊送過來，放進快取，再繼續。命中的比例越高，處理器等的時間越少。',
      '資料搬進來要放在快取的哪一格？最簡單的規定是直接對映（direct-mapped）：每一塊只能放在固定的一格。做法是把位址的二進位切成三段。最右邊是偏移量（offset），說這是區塊裡的第幾個位置；中間是索引（index），說這一塊該放快取的第幾格；最左邊剩下的是標籤（tag）。',
      '很多塊的索引一樣，會共用同一格，所以每一格要把標籤也存起來，查的時候比對：索引找到那一格，標籤一樣才是命中。每一格另外有一個有效位元（valid bit），記這一格是不是已經放了東西。舉例：這一頁的快取有 4 格、一塊 4 個位址。位址 20 的二進位是 010100，偏移量 00、索引 01、標籤 01，所以去看第 01 格，標籤是 01 就命中。',
      { text: '直接對映的弱點是互相搶：位址 20 和 36 的索引都是 01，輪流存取就會一直把對方趕出去，就算其他三格空著也沒用。讓每個索引可以放好幾塊的做法叫集合關聯式（set-associative），大部分的處理器都用它。快取、記憶體、硬碟由快到慢、由小到大疊起來，叫記憶體階層（memory hierarchy）；記憶體和硬碟之間的那一層，是作業系統的分頁在管。', see: 'os/page_replacement' },
    ],
    traps: [
      { wrong: '快取裡放的是統計出來最常用的資料', right: '快取只留最近用過的。它沒有統計，靠的是區域性：最近用過的和它旁邊的，接下來很可能再用到。' },
      { wrong: '快取一格放一個變數', right: '一格放一整塊連續的位址，常見的大小是 64 個位元組。所以存取陣列的一個元素，後面幾個元素會一起進快取。' },
      { wrong: '標籤就是位址', right: '標籤只是位址最左邊的那一段。索引決定去看哪一格，標籤用來確認那一格放的是不是我要的那一塊，三段合起來才是完整的位址。' },
      { wrong: '快取失誤代表程式出錯了', right: '失誤只是這次要多等一下：處理器從記憶體把那一塊搬進快取，再繼續做，算出來的結果完全一樣。' },
      { wrong: '快取越大，處理器就越快', right: '快取越大，查一次要的時間越長。所以處理器把快取分成幾層：最靠近的 L1 很小、很快，後面的 L2、L3 比較大、比較慢。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

#define BLOCK 4  /* 一塊 4 個位址 */
#define LINES 4  /* 快取 4 格 */

int main(void) {
    int addresses[] = {20, 21, 20, 36, 20, 8};
    int valid[LINES] = {0}, tags[LINES];  /* 每一格：有沒有放東西、放的那一塊的標籤 */
    int hits = 0;

    for (int i = 0; i < 6; i++) {
        /* 用除法和餘數切位址：先除掉偏移量得到第幾塊，再分成索引和標籤 */
        int block = addresses[i] / BLOCK;
        int index = block % LINES, tag = block / LINES;
        int hit = valid[index] && tags[index] == tag;
        if (hit) hits++;
        else { valid[index] = 1; tags[index] = tag; }  /* 失誤：把這一塊搬進來，原本的被換掉 */
        printf("%d %s / ", addresses[i], hit ? "hit" : "miss");
    }
    printf("hits: %d of 6\\n", hits);
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define OFFSET_BITS 2                        /* 一塊 4 個位址 = 2 的 2 次方 */
#define INDEX_BITS 2                         /* 快取 4 格 = 2 的 2 次方 */
#define INDEX_MASK ((1 << INDEX_BITS) - 1)   /* 二進位 11：取 2 個位元 */

int main(void) {
    int addresses[] = {20, 21, 20, 36, 20, 8};
    int valid[1 << INDEX_BITS] = {0}, tags[1 << INDEX_BITS];
    int hits = 0;

    for (int i = 0; i < 6; i++) {
        /* 硬體的做法：位址的二進位直接切成三段，中間 2 個位元是索引，左邊剩下的是標籤 */
        int index = (addresses[i] >> OFFSET_BITS) & INDEX_MASK;
        int tag = addresses[i] >> (OFFSET_BITS + INDEX_BITS);
        int hit = valid[index] && tags[index] == tag;
        if (hit) hits++;
        else { valid[index] = 1; tags[index] = tag; }
        printf("%d %s / ", addresses[i], hit ? "hit" : "miss");
    }
    printf("hits: %d of 6\\n", hits);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <vector>

const int BLOCK = 4;  // 一塊 4 個位址
const int LINES = 4;  // 快取 4 格

int main() {
    std::vector<int> addresses = {20, 21, 20, 36, 20, 8};
    std::map<int, int> cache;  // 索引 → 那一格放的標籤；還沒放東西的格子不在表裡
    int hits = 0;

    for (int address : addresses) {
        // 用除法和餘數切位址：先除掉偏移量得到第幾塊，再分成索引和標籤
        int block = address / BLOCK;
        int index = block % LINES, tag = block / LINES;
        auto line = cache.find(index);
        bool hit = line != cache.end() && line->second == tag;
        if (hit) hits++;
        else cache[index] = tag;  // 失誤：把這一塊搬進來，原本的被換掉
        std::cout << address << (hit ? " hit / " : " miss / ");
    }
    std::cout << "hits: " << hits << " of " << addresses.size() << "\\n";
}
`,
        handmade: `#include <iostream>

const int OFFSET_BITS = 2;                      // 一塊 4 個位址 = 2 的 2 次方
const int INDEX_BITS = 2;                       // 快取 4 格 = 2 的 2 次方
const int INDEX_MASK = (1 << INDEX_BITS) - 1;   // 二進位 11：取 2 個位元

int main() {
    int addresses[] = {20, 21, 20, 36, 20, 8};
    bool valid[1 << INDEX_BITS] = {false};
    int tags[1 << INDEX_BITS];
    int hits = 0;

    for (int address : addresses) {
        // 硬體的做法：位址的二進位直接切成三段，中間 2 個位元是索引，左邊剩下的是標籤
        int index = (address >> OFFSET_BITS) & INDEX_MASK;
        int tag = address >> (OFFSET_BITS + INDEX_BITS);
        bool hit = valid[index] && tags[index] == tag;
        if (hit) hits++;
        else { valid[index] = true; tags[index] = tag; }
        std::cout << address << (hit ? " hit / " : " miss / ");
    }
    std::cout << "hits: " << hits << " of 6\\n";
}
`,
      },
      java: {
        builtin: `import java.util.HashMap;
import java.util.Map;

public class Main {
    static final int BLOCK = 4;  // 一塊 4 個位址
    static final int LINES = 4;  // 快取 4 格

    public static void main(String[] args) {
        int[] addresses = {20, 21, 20, 36, 20, 8};
        Map<Integer, Integer> cache = new HashMap<>();  // 索引 → 那一格放的標籤；還沒放東西的格子不在表裡
        int hits = 0;
        StringBuilder out = new StringBuilder();

        for (int address : addresses) {
            // 用除法和餘數切位址：先除掉偏移量得到第幾塊，再分成索引和標籤
            int block = address / BLOCK;
            int index = block % LINES, tag = block / LINES;
            boolean hit = cache.containsKey(index) && cache.get(index) == tag;
            if (hit) hits++;
            else cache.put(index, tag);  // 失誤：把這一塊搬進來，原本的被換掉
            out.append(address).append(hit ? " hit / " : " miss / ");
        }
        System.out.println(out + "hits: " + hits + " of " + addresses.length);
    }
}
`,
        handmade: `public class Main {
    static final int OFFSET_BITS = 2;                      // 一塊 4 個位址 = 2 的 2 次方
    static final int INDEX_BITS = 2;                       // 快取 4 格 = 2 的 2 次方
    static final int INDEX_MASK = (1 << INDEX_BITS) - 1;   // 二進位 11：取 2 個位元

    public static void main(String[] args) {
        int[] addresses = {20, 21, 20, 36, 20, 8};
        boolean[] valid = new boolean[1 << INDEX_BITS];
        int[] tags = new int[1 << INDEX_BITS];
        int hits = 0;
        StringBuilder out = new StringBuilder();

        for (int address : addresses) {
            // 硬體的做法：位址的二進位直接切成三段，中間 2 個位元是索引，左邊剩下的是標籤
            int index = (address >> OFFSET_BITS) & INDEX_MASK;
            int tag = address >> (OFFSET_BITS + INDEX_BITS);
            boolean hit = valid[index] && tags[index] == tag;
            if (hit) hits++;
            else { valid[index] = true; tags[index] = tag; }
            out.append(address).append(hit ? " hit / " : " miss / ");
        }
        System.out.println(out + "hits: " + hits + " of " + addresses.length);
    }
}
`,
      },
      python: {
        builtin: `BLOCK = 4  # 一塊 4 個位址
LINES = 4  # 快取 4 格

addresses = [20, 21, 20, 36, 20, 8]
cache = {}  # 索引 → 那一格放的標籤；還沒放東西的格子不在表裡
results = []
hits = 0

for address in addresses:
    # 用除法和餘數切位址：先除掉偏移量得到第幾塊，再分成索引和標籤
    block = address // BLOCK
    tag, index = divmod(block, LINES)
    hit = cache.get(index) == tag
    if hit:
        hits += 1
    else:
        cache[index] = tag  # 失誤：把這一塊搬進來，原本的被換掉
    results.append(f"{address} {'hit' if hit else 'miss'}")

print(" / ".join(results) + f" / hits: {hits} of {len(addresses)}")
`,
        handmade: `OFFSET_BITS = 2                      # 一塊 4 個位址 = 2 的 2 次方
INDEX_BITS = 2                       # 快取 4 格 = 2 的 2 次方
INDEX_MASK = (1 << INDEX_BITS) - 1   # 二進位 11：取 2 個位元

addresses = [20, 21, 20, 36, 20, 8]
valid = [False] * (1 << INDEX_BITS)
tags = [0] * (1 << INDEX_BITS)
results = []
hits = 0

for address in addresses:
    # 硬體的做法：位址的二進位直接切成三段，中間 2 個位元是索引，左邊剩下的是標籤
    index = (address >> OFFSET_BITS) & INDEX_MASK
    tag = address >> (OFFSET_BITS + INDEX_BITS)
    hit = valid[index] and tags[index] == tag
    if hit:
        hits += 1
    else:
        valid[index] = True
        tags[index] = tag
    results.append(f"{address} {'hit' if hit else 'miss'}")

print(" / ".join(results) + f" / hits: {hits} of {len(addresses)}")
`,
      },
      output: '20 miss / 21 hit / 20 hit / 36 miss / 20 miss / 8 miss / hits: 2 of 6',
    },
    // 沙盒：按一個位址就存取一次。lines 是快取四格各放哪個標籤（null 是空的）；last 是這一次的結果
    sandbox: {
      ops: ADDRESSES.map(a => ({ op: `a${a}`, label: `位址 ${a}` })),
      init() { return { lines: Array(LINES).fill(null), hits: 0, total: 0, last: null, error: null }; },
      apply(s, op) {
        const address = Number(op.slice(1)), { offset, index, tag, first } = split(address);
        const before = s.lines[index], hit = before === tag;
        return { lines: s.lines.map((t, i) => (i === index ? tag : t)), hits: s.hits + (hit ? 1 : 0), total: s.total + 1,
          last: { address, offset, index, tag, first, hit, before }, error: null };
      },
      label(op, s) {
        const { address, offset, index, tag, first, hit, before } = s.last;
        const line = `第 ${bin(index, INDEX_BITS)} 格`, tagBits = bin(tag, ADDRESS_BITS - INDEX_BITS - OFFSET_BITS);
        const head = `位址 ${address} = ${bin(address, ADDRESS_BITS)}：標籤 ${tagBits}、索引 ${bin(index, INDEX_BITS)}、偏移量 ${bin(offset, OFFSET_BITS)}`;
        if (hit) return `${head}\n${line}的標籤也是 ${tagBits}：命中`;
        if (before === null) return `${head}\n${line}是空的：失誤，把${range(first)} 這一塊搬進來`;
        return `${head}\n${line}的標籤是 ${bin(before, 2)}，不一樣：失誤，換成${range(first)} 這一塊`;
      },
    },
    // 上面是這次的位址切成三段；中間是快取四格（索引、有效位元、標籤、放的是哪一塊），這次用到的那一格黃色；下面是命中或失誤和累計
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 214; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const last = s.last;
      const box = (x, y, w, fill, text, seed, size = 12) => {
        svg.append(rc.rectangle(x, y, w, 22, { stroke: INK, fill, fillStyle: 'solid', roughness: 0.6, seed }));
        svgText(svg, x + w / 2, y + 11, text, size);
      };
      svgText(svg, W / 2, 12, last ? `位址 ${last.address}，二進位 ${bin(last.address, ADDRESS_BITS)}，切成三段` : '按一個位址，看它去快取的哪一格找', 12);
      const tagBits = (tag) => bin(tag, ADDRESS_BITS - INDEX_BITS - OFFSET_BITS);
      [['標籤', last && tagBits(last.tag)], ['索引', last && bin(last.index, INDEX_BITS)], ['偏移量', last && bin(last.offset, OFFSET_BITS)]]
        .forEach(([name, bits], i) => box(34 + i * 88, 22, 76, i === 1 && last ? NEW : '#ffffff', last ? `${name} ${bits}` : name, 3 + i));
      svgText(svg, 40, 64, '索引', 11); svgText(svg, 96, 64, '有效', 11); svgText(svg, 152, 64, '標籤', 11); svgText(svg, 246, 64, '這一格放的區塊', 11);
      s.lines.forEach((tag, i) => {
        const y = 72 + i * 26, used = last && last.index === i, fill = used ? NEW : tag === null ? '#ffffff' : FILL;
        box(16, y, 48, used ? NEW : '#ffffff', bin(i, INDEX_BITS), 10 + i);
        box(72, y, 48, fill, tag === null ? '0' : '1', 20 + i);
        box(128, y, 48, fill, tag === null ? '' : tagBits(tag), 30 + i);
        box(184, y, 124, fill, tag === null ? '空' : range(firstOf(tag, i)), 40 + i, 11);
      });
      if (last) svgText(svg, W / 2, 186, last.hit ? '標籤一樣：命中' : last.before === null ? '這一格是空的：失誤，搬進來' : '標籤不一樣：失誤，換掉原本那一塊', 13);
      svgText(svg, W / 2, 204, `命中 ${s.hits} 次／存取 ${s.total} 次　黃色：這次用到的那一格`, 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('co', 'cache', page);
})(typeof window !== 'undefined' ? window : globalThis);
