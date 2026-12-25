// classroom/data_mining/apriori.js — 資料探勘小教室「找出常一起出現的組合」這一頁：講義內容、一層一層找頻繁項目集、看哪些組合不用數的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 上一頁（關聯規則）的十張便利商店發票
  const RECEIPTS = [
    ['飯糰', '茶', '袋子'], ['飯糰', '茶', '袋子'], ['飯糰', '茶', '袋子'], ['飯糰', '茶', '袋子'], ['飯糰', '咖啡', '袋子'],
    ['咖啡', '麵包', '袋子'], ['咖啡', '麵包', '袋子'], ['茶', '袋子'], ['咖啡', '袋子'], ['麵包', '咖啡'],
  ];
  const ITEMS = ['飯糰', '茶', '袋子', '咖啡', '麵包'];
  const MINS = [3, 4, 5];   // 門檻：至少要出現在幾張發票裡
  const count = (items) => RECEIPTS.filter(r => items.every(item => r.includes(item))).length;
  // 從 ITEMS 裡挑 size 樣的所有組合（照 ITEMS 的順序）
  const combos = (size, from = 0) => (size === 0 ? [[]] : ITEMS.slice(from).flatMap((item, k) => combos(size - 1, from + k + 1).map(rest => [item, ...rest])));
  const key = (items) => items.join('+');
  // 第 level 層的每一個組合：skip 是不用數的（少掉任何一樣之後，有一組在上一層就不夠多），keep 是數了而且夠多的，drop 是數了但不夠的
  const layer = (min, level) => {
    const below = level === 1 ? null : new Set(layer(min, level - 1).filter(c => c.state === 'keep').map(c => key(c.items)));
    return combos(level).map((items) => {
      const candidate = !below || items.every(left => below.has(key(items.filter(item => item !== left))));
      if (!candidate) return { items, state: 'skip' };
      const times = count(items);
      return { items, times, state: times >= min ? 'keep' : 'drop' };
    });
  };
  const counted = (cells) => cells.filter(c => c.state !== 'skip').length;
  // 從第 1 層數到第 level 層，一共拿發票數了幾種組合
  const countedSoFar = (min, level) => Array.from({ length: level }, (_, k) => counted(layer(min, k + 1))).reduce((a, b) => a + b, 0);
  const ALL = 2 ** ITEMS.length - 1;   // 五樣東西所有的組合數
  const SIZE_WORD = ['一樣東西', '兩樣一組', '三樣一組', '四樣一組', '五樣一組'];

  const sandbox = {
    hint: '目標：找出至少出現在 4 張發票的所有組合，而且拿發票來數的次數越少越好。按「往上一層」，看哪些組合不用數。黃色是夠多的，白色是數了但不夠的，虛線是不用數的。',
    ops: [{ op: 'up', label: '往上一層' }, ...MINS.map(min => ({ op: ['min', min], label: `至少 ${min} 張` }))],
    errors: { done: '上一層沒有留下任何組合，不用再往上了。按「重來」，或換一個門檻。' },
    init: () => ({ min: 4, level: 1 }),
    apply(s, op) {
      if (op === 'start') return sandbox.init();
      if (op !== 'up') return { min: op[1], level: 1 };   // 換門檻：從第 1 層重新開始
      if (s.level === ITEMS.length || counted(layer(s.min, s.level)) === 0) return { min: s.min, level: s.level, error: 'done' };
      return { min: s.min, level: s.level + 1 };
    },
    label(op, s) {
      const cells = layer(s.min, s.level); const tried = counted(cells); const kept = cells.filter(c => c.state === 'keep').length; const skipped = cells.length - tried;
      const head = s.level === 1 ? `第 1 層：一樣東西共 ${cells.length} 種，全部都數` : `第 ${s.level} 層：${SIZE_WORD[s.level - 1]}共 ${cells.length} 種，只數 ${tried} 種`;
      if (tried === 0) return `${head}\n沒有候選了，到這裡結束\n一共數了 ${countedSoFar(s.min, s.level)} 種，全部有 ${ALL} 種`;
      const tail = s.level === 1 ? '不夠的那一樣，含它的組合也不會夠' : skipped ? `省下 ${skipped} 種：裡面有上一層就不夠的` : '這一層沒得省：上一層全都夠多';
      return `${head}\n夠多的（至少 ${s.min} 張）有 ${kept} 種\n${tail}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '上一頁的五條規則，是我們先挑好才去算的。真正的店裡沒有人幫忙挑：1000 種商品，光是兩樣一組就有將近五十萬種組合，三樣一組超過一億六千萬種。每一種組合，都要拿所有的發票來數一遍嗎？',
    summary: '不用。一樣東西如果本身就很少人買，任何包含它的組合只會更少，可以整批不數。所以從一樣東西開始：數一遍、留下夠常見的，再用留下的去組兩樣；兩樣的數完、留下夠常見的，再組三樣。十張發票、五樣東西一共有 31 種組合，門檻訂在 4 張的時候，只要數 12 種就找齊了。商品越多，省下的越可觀。下次遇到「可能性多到數不完」的問題，可以先想：有沒有一條道理，能讓我一次劃掉一大片？',
    review: [
      '上一頁學會了替一條規則打分數。可是規則要從「常一起出現的組合」裡找，而組合的數量大得嚇人。',
      '先想想看：十張發票裡，麵包只出現在 3 張。如果門檻是「至少要 4 張才算常見」，「麵包和咖啡」「麵包和袋子」「麵包、咖啡和袋子」這些組合，還需要一張一張去數嗎？為什麼？',
      { quote: '這一頁要學會的事：一個組合出現的次數，不會比它裡面的任何一部分多。所以不夠常見的組合，再加東西進去也不會變常見，可以整批跳過不數。照這個道理一層一層找的方法，叫 Apriori。' },
    ],
    frames: ['start', 'up', 'up', 'up'],
    concept: [
      '出現次數達到門檻的組合，叫頻繁項目集（frequent itemset）；門檻叫最小支持度（minimum support），可以寫成比例，也可以寫成張數。找關聯規則分兩步：先把頻繁項目集全部找出來，再從裡面產生規則、算上一頁的三個數。難的是第一步。',
      '$n$ 樣東西一共有 $2^n - 1$ 種組合。5 樣是 31 種，20 樣超過一百萬種，100 樣的組合數是一個 31 位數。全部數一遍是不可能的。',
      '關鍵的觀察：有「飯糰、咖啡、袋子」的發票，一定也有「飯糰、咖啡」。所以三樣的組合出現的次數，不會超過其中任何兩樣的次數。反過來說，「飯糰和咖啡」只出現 1 張，不管再加什麼進去，都不可能超過 1 張。',
      'Apriori 演算法（1994 年由 Agrawal 和 Srikant 提出）照這個道理一層一層做。第 1 層：每一樣東西各數一遍，留下夠多的。第 2 層：只用留下的東西組成兩樣一組，數一遍，留下夠多的。第 3 層：三樣一組的候選，必須「拿掉任何一樣之後，剩下的兩樣都在上一層留下來」才需要數。一直做到某一層沒有候選為止。',
      '門檻訂得越高，每一層留下的越少，要數的也越少；但找到的組合也跟著變少。門檻訂得太低，幾乎什麼都留下來，就回到「全部都要數」。',
      '每做一層，都要把所有的發票從頭看一遍。資料很大的時候這還是很花時間，後來有其他方法（例如 FP-growth）把掃描的次數壓得更少，用的仍然是同一個道理：不可能夠多的，就不要拿來數。',
      { text: '「先證明這一整片不可能，就整片跳過」的做法叫剪枝，在需要試很多種可能的問題裡到處都用得到。', see: 'algorithms/backtracking' },
    ],
    traps: [
      { wrong: 'Apriori 找出來的就是關聯規則', right: '它找的是頻繁項目集，也就是常一起出現的組合。規則是下一步：從每個組合裡分出前後，再算信賴度和提升度。' },
      { wrong: '袋子出現在 9 張發票，所以含袋子的組合都很常見', right: '方向反了。組合不會比它的一部分常見：「袋子和麵包」只有 2 張。能確定的只有反過來的那一句：一部分不常見，整個組合就不常見。' },
      { wrong: '門檻訂低一點比較保險，才不會漏掉', right: '門檻一低，每一層留下的組合暴增，要數的也暴增，可能根本跑不完；而且只出現兩三次的組合，多半是巧合。' },
      { wrong: '被跳過不數的組合裡，說不定有其實很常見的', right: '不可能。組合出現的次數不會超過它的任何一部分，這是算術上一定成立的，所以跳過的一定都不夠多。' },
      { wrong: 'Apriori 把資料看一遍就找完了', right: '每一層都要把所有交易從頭看一遍。最大的頻繁項目集有幾樣東西，大約就要看幾遍。' },
    ],
    examples: [
      { title: '例題 1：五樣東西一共有幾種組合？1000 樣東西，兩樣一組有幾種？',
        steps: [
          { line: '$5 + 10 + 10 + 5 + 1 = 31 = 2^5 - 1$', why: '一樣的 5 種、兩樣的 10 種、三樣的 10 種、四樣的 5 種、五樣的 1 種。每樣東西「在或不在」兩種選擇，扣掉什麼都沒有的那一種。' },
          { line: '$\\dfrac{1000 \\times 999}{2} = 499500$', why: '先挑第一樣有 1000 種、再挑第二樣有 999 種，同一組被算了兩次，所以除以 2。' },
        ],
        answer: '31 種；499500 種，將近五十萬。' },
      { title: '例題 2：十張發票，門檻是至少 4 張。照 Apriori 一層一層做，一共要數幾種組合？',
        steps: [
          { line: '第 1 層：飯糰 5、茶 5、袋子 9、咖啡 5、麵包 3', why: '5 樣都數。麵包不到 4 張，不留；其他 4 樣留下。' },
          { line: '第 2 層：飯糰+茶 4、飯糰+袋子 5、飯糰+咖啡 1、茶+袋子 5、茶+咖啡 0、袋子+咖啡 4', why: '只用留下的 4 樣組兩樣，共 6 種。含麵包的 4 種不用數。留下夠多的 4 種。' },
          { line: '第 3 層：飯糰+茶+袋子 4', why: '只有這一組「拿掉任何一樣，剩下的兩樣都在上一層留下」。其他 9 種三樣的組合都不用數。' },
          { line: '第 4 層：沒有候選', why: '上一層只留下一組，組不出四樣的候選，到這裡結束。' },
          { line: '$5 + 6 + 1 = 12$', why: '三層一共數的種數。' },
        ],
        answer: '12 種，全部的組合有 31 種。找到的頻繁項目集是 4 個單樣、4 個兩樣、1 個三樣。' },
      { title: '例題 3：上一層留下的兩樣組合是 {A, B}、{A, C}、{B, C}、{B, D}。{A, B, C} 和 {A, B, D} 哪一個是下一層的候選？',
        steps: [
          { line: '{A, B, C}：拿掉一樣之後是 {B, C}、{A, C}、{A, B}', why: '三個都在上一層留下來了，所以它是候選，要拿資料來數。' },
          { line: '{A, B, D}：拿掉一樣之後是 {B, D}、{A, D}、{A, B}', why: '{A, D} 不在上一層留下的名單裡，表示 A 和 D 一起出現得不夠多。' },
        ],
        answer: '{A, B, C} 是候選；{A, B, D} 不是，不用數。是候選只代表「有可能夠多」，夠不夠還是要數了才知道。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣十張發票（飯糰 5、茶 5、袋子 9、咖啡 5、麵包 3），門檻改成至少 5 張。第 2 層要數幾種兩樣的組合？',
        options: ['4 種', '6 種', '10 種', '1 種'], answer: 1,
        why: [
          '4 是第 1 層留下來的東西有幾樣，還要兩兩配對。',
          '第 1 層留下飯糰、茶、袋子、咖啡 4 樣，兩兩一組是 4 × 3 ÷ 2 = 6 種。',
          '10 是五樣東西全部兩兩配對。麵包只有 3 張，含它的 4 種不用數。',
          '門檻提高，第 1 層留下的東西並沒有變少：除了麵包，其他都剛好有 5 張以上。',
        ] },
      { prompt: '「啤酒和尿布」一起出現了 2 次，門檻是 3 次。「啤酒、尿布和洋芋片」需要數嗎？',
        options: ['不用，它最多也只有 2 次', '要，三樣的組合可能比較常見', '要看洋芋片出現幾次', '要看啤酒出現幾次'], answer: 0,
        why: [
          '有這三樣的交易，一定也有啤酒和尿布，所以不會超過 2 次，一定不到門檻。',
          '加了一樣東西，符合的交易只會變少或一樣，不會變多。',
          '洋芋片再常見也沒用，「啤酒和尿布」這一關已經把上限壓在 2 次。',
          '同樣的道理，單樣東西再常見，也改變不了兩樣一起只有 2 次。',
        ] },
      { prompt: '上一層留下 {A, B}、{A, C}、{B, C}、{B, D}。A、B、C、D 四樣東西可以組出 4 種三樣的組合，其中有幾種是下一層的候選？',
        options: ['1 種', '2 種', '3 種', '4 種'], answer: 0,
        why: [
          '只有 {A, B, C}。{A, B, D} 少了 {A, D}，{A, C, D} 少了 {A, D} 和 {C, D}，{B, C, D} 少了 {C, D}。',
          '{A, B, D} 看起來很像，但 {A, D} 沒有留下來。',
          '含 D 的三樣組合都需要 {A, D} 或 {C, D}，這兩組都不在名單裡。',
          '4 種是不剪枝的時候全部都數。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 五樣商品各用一個位元代表：飯糰 1、茶 2、袋子 4、咖啡 8、麵包 16；一個組合就是幾個位元合起來 */
int receipts[10] = {1 | 2 | 4, 1 | 2 | 4, 1 | 2 | 4, 1 | 2 | 4, 1 | 8 | 4, 8 | 16 | 4, 8 | 16 | 4, 2 | 4, 8 | 4, 16 | 8};
int frequent[32];   /* frequent[組合] 是 1，表示這個組合夠多 */

/* 這個組合裡有幾樣東西 */
int size(int items) {
    int n = 0;
    for (int bit = 1; bit < 32; bit *= 2) {
        if (items & bit) n++;
    }
    return n;
}

/* 拿掉任何一樣之後，剩下的組合都要在上一層留下來，才需要數 */
int is_candidate(int items) {
    for (int bit = 1; bit < 32; bit *= 2) {
        if ((items & bit) && (items - bit) != 0 && !frequent[items - bit]) return 0;
    }
    return 1;
}

int main(void) {
    int min = 4, total = 0;
    for (int level = 1; level <= 5; level++) {
        int counted = 0, kept = 0;
        for (int items = 1; items < 32; items++) {
            if (size(items) != level || !is_candidate(items)) continue;
            int times = 0;
            for (int i = 0; i < 10; i++) {
                if ((receipts[i] & items) == items) times++;
            }
            counted++;
            if (times >= min) {
                frequent[items] = 1;
                kept++;
            }
        }
        if (counted == 0) break;
        printf("level %d: counted %d, frequent %d\\n", level, counted, kept);
        total += counted;
    }
    printf("total counted: %d of 31\\n", total);
    return 0;
}
`,
      cpp: `#include <cstdio>

// 五樣商品各用一個位元代表：飯糰 1、茶 2、袋子 4、咖啡 8、麵包 16；一個組合就是幾個位元合起來
const int receipts[10] = {1 | 2 | 4, 1 | 2 | 4, 1 | 2 | 4, 1 | 2 | 4, 1 | 8 | 4, 8 | 16 | 4, 8 | 16 | 4, 2 | 4, 8 | 4, 16 | 8};
bool frequent[32];   // frequent[組合] 是 true，表示這個組合夠多

// 這個組合裡有幾樣東西
int size(int items) {
    int n = 0;
    for (int bit = 1; bit < 32; bit *= 2) {
        if (items & bit) n++;
    }
    return n;
}

// 拿掉任何一樣之後，剩下的組合都要在上一層留下來，才需要數
bool isCandidate(int items) {
    for (int bit = 1; bit < 32; bit *= 2) {
        if ((items & bit) && (items - bit) != 0 && !frequent[items - bit]) return false;
    }
    return true;
}

int main() {
    int min = 4, total = 0;
    for (int level = 1; level <= 5; level++) {
        int counted = 0, kept = 0;
        for (int items = 1; items < 32; items++) {
            if (size(items) != level || !isCandidate(items)) continue;
            int times = 0;
            for (int receipt : receipts) {
                if ((receipt & items) == items) times++;
            }
            counted++;
            if (times >= min) {
                frequent[items] = true;
                kept++;
            }
        }
        if (counted == 0) break;
        std::printf("level %d: counted %d, frequent %d\\n", level, counted, kept);
        total += counted;
    }
    std::printf("total counted: %d of 31\\n", total);
}
`,
      java: `public class Main {
    // 五樣商品各用一個位元代表：飯糰 1、茶 2、袋子 4、咖啡 8、麵包 16；一個組合就是幾個位元合起來
    static int[] receipts = {1 | 2 | 4, 1 | 2 | 4, 1 | 2 | 4, 1 | 2 | 4, 1 | 8 | 4, 8 | 16 | 4, 8 | 16 | 4, 2 | 4, 8 | 4, 16 | 8};
    static boolean[] frequent = new boolean[32];   // frequent[組合] 是 true，表示這個組合夠多

    // 拿掉任何一樣之後，剩下的組合都要在上一層留下來，才需要數
    static boolean isCandidate(int items) {
        for (int bit = 1; bit < 32; bit *= 2) {
            if ((items & bit) != 0 && (items - bit) != 0 && !frequent[items - bit]) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        int min = 4, total = 0;
        for (int level = 1; level <= 5; level++) {
            int counted = 0, kept = 0;
            for (int items = 1; items < 32; items++) {
                if (Integer.bitCount(items) != level || !isCandidate(items)) continue;
                int times = 0;
                for (int receipt : receipts) {
                    if ((receipt & items) == items) times++;
                }
                counted++;
                if (times >= min) {
                    frequent[items] = true;
                    kept++;
                }
            }
            if (counted == 0) break;
            System.out.println("level " + level + ": counted " + counted + ", frequent " + kept);
            total += counted;
        }
        System.out.println("total counted: " + total + " of 31");
    }
}
`,
      python: `from itertools import combinations

# 十張發票：每一張買了哪些東西
receipts = [
    {"onigiri", "tea", "bag"}, {"onigiri", "tea", "bag"}, {"onigiri", "tea", "bag"},
    {"onigiri", "tea", "bag"}, {"onigiri", "coffee", "bag"}, {"coffee", "bread", "bag"},
    {"coffee", "bread", "bag"}, {"tea", "bag"}, {"coffee", "bag"}, {"bread", "coffee"},
]
items = ["onigiri", "tea", "bag", "coffee", "bread"]
minimum = 4
frequent = set()   # 夠多的組合
total = 0

for level in range(1, len(items) + 1):
    counted, kept = 0, 0
    for combo in combinations(items, level):
        # 拿掉任何一樣之後，剩下的組合都要在上一層留下來，才需要數
        smaller = [frozenset(combo) - {item} for item in combo]
        if level > 1 and not all(part in frequent for part in smaller):
            continue
        times = sum(1 for receipt in receipts if set(combo) <= receipt)
        counted += 1
        if times >= minimum:
            frequent.add(frozenset(combo))
            kept += 1
    if counted == 0:
        break
    print(f"level {level}: counted {counted}, frequent {kept}")
    total += counted

print(f"total counted: {total} of 31")
`,
      output: 'level 1: counted 5, frequent 4\nlevel 2: counted 6, frequent 4\nlevel 3: counted 1, frequent 1\ntotal counted: 12 of 31',
    },
    uses: [
      '賣場的購物籃分析：幾萬種商品、幾百萬張發票，先用這個方法把常一起出現的組合找出來，才有規則可以算。',
      '網站和 App：哪幾個頁面、哪幾個功能常在同一次使用裡一起出現，用來安排版面和捷徑。',
      '文字分析：哪幾個詞常出現在同一篇文章、同一則留言裡，用來整理主題。',
      '更一般的搜尋問題：下棋、排課、解數獨，都會用到同一個想法，先證明某一整片不可能，就整片不試。',
    ],
    sandbox,
  };

  // 圖：最上面一行是這一層在找什麼；下面一格一個組合。黃色是夠多的，白色加刪除線是數了但不夠的，虛線是不用數的。高度跟著這一層有幾個組合走
  page.draw = (kit, s) => {
    const cells = layer(s.min, s.level); const PER_ROW = s.level === 1 ? cells.length : 3; const W = 320; const CELL_W = (W - 16) / PER_ROW; const ROW = 40; const TOP = 30;
    const H = TOP + Math.ceil(cells.length / PER_ROW) * ROW + 6; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    kit.svgText(svg, W / 2, 17, `第 ${s.level} 層：${SIZE_WORD[s.level - 1]}，至少要 ${s.min} 張`, 13);
    cells.forEach((cell, k) => {
      const x = 8 + (k % PER_ROW) * CELL_W; const y = TOP + Math.floor(k / PER_ROW) * ROW; const skip = cell.state === 'skip'; const drop = cell.state === 'drop';
      add('rect', { x: x + 2, y: y + 2, width: CELL_W - 4, height: ROW - 6, rx: 5, fill: cell.state === 'keep' ? kit.NEW : skip ? '#fafaf7' : '#fff', stroke: skip ? '#c9ccd2' : '#8a8f98', 'stroke-dasharray': skip ? '4 3' : '' });
      const names = cell.items.map(item => (cell.items.length >= 4 ? item[0] : item)).join('+');   // 四樣以上的組合只寫每樣的第一個字
      const name = kit.svgText(svg, x + CELL_W / 2, y + 13, names, cell.items.length >= 3 ? 10 : 11); const note = kit.svgText(svg, x + CELL_W / 2, y + 27, skip ? '不用數' : `${cell.times} 張`, 10);
      if (skip || drop) { name.style.fill = '#8a8f98'; note.style.fill = '#8a8f98'; }
      if (drop) add('line', { x1: x + 10, y1: y + 13, x2: x + CELL_W - 10, y2: y + 13, stroke: '#8a8f98', 'stroke-width': 1 });
    });
    return svg;
  };

  page.math = { RECEIPTS, ITEMS, MINS, ALL, count, combos, layer, counted, countedSoFar };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'apriori', page);
})(typeof window !== 'undefined' ? window : globalThis);
