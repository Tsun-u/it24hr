// classroom/algorithms/amortized.js — 演算法進階篇「攤銷分析」：觀念頁（layout: 'concept'），沙盒是兩個書櫃一起買書：一個滿了換大一倍、一個滿了只多一格，比搬書的總帳
(function (root) {
  const MAX = 16;   // 沙盒最多買到 16 本
  // 買一本書：書櫃滿了就先換新的（大一倍或多一格），把原本的書全部搬過去；回傳新的書櫃和這次搬了幾本
  const buyOne = ({ size, cap, total }, grow) => {
    const full = size === cap, moved = full ? size : 0;
    return { size: size + 1, cap: full ? grow(cap) : cap, moved, total: total + moved };
  };
  const GROW = { double: cap => cap * 2, plus: cap => cap + 1 };
  // 從 1 格的空書櫃買到第 n 本，一共搬了幾本
  const totalMoves = (n, how) => {
    let shelf = { size: 0, cap: 1, total: 0 };
    for (let i = 0; i < n; i++) shelf = buyOne(shelf, GROW[how]);
    return shelf.total;
  };
  const COUNT = { buy: 1, buy4: 4 };

  const page = {
    layout: 'concept',
    analogy: '你的書櫃放滿了就換一個大一倍的，再把舊書全部搬過去。從 1 格的小書櫃開始，買到第 1025 本書的那一天，一口氣要搬 1024 本。有時候買一本書要搬一千本，這種買法是不是越來越划不來？程式裡的陣列滿了也是這樣換大的，為什麼大家還說「在尾巴加一筆很快」？',
    // 複習：陣列大小固定、複雜度看最差的那一次，兩件事合起來會估得太悲觀；quote 是這頁的核心想法
    review: [
      { text: '陣列那一頁說過，陣列的大小一開始就固定了，滿了只能另外要一塊更大的，把資料全部搬過去。', see: 'ds/array' },
      { text: '時間複雜度那一頁說過，估快慢通常看最差的那一次。加一筆資料最差要搬 n 筆，是 O(n)；那加 n 筆就是 O(n²) 嗎？可是大部分的時候根本不用搬，這樣估好像哪裡怪怪的。', see: 'ds/complexity' },
      { quote: '不要只看最貴的那一次。把一整串的帳加起來，再平均。' },
    ],
    summary: '搬 1024 本的那一天很累，可是它前面連續 511 本都不用搬。從第 1 本到第 1025 本，全部加起來只搬了 2047 本，攤到每一本書上不到 2 本。攤銷分析算的就是這個：不看最貴的那一次，看一連串操作的總帳再平均。要是每次只換大一格的書櫃，同樣 1025 本要搬 52 萬多本，所以「大一倍」是關鍵。下次看到一個操作偶爾很慢，先別急著說它慢，把一整串的帳加起來看看。',
    frames: ['buy', 'buy', 'buy', 'buy', 'buy', 'buy4'],
    uses: [
      '月票和年費：買的那一天花一大筆，可是攤到每一天、每一次搭車，比每次單買便宜。看划不划算，看的是整段時間的總帳。',
      '手機裡可以一直往下加的清單：聊天訊息、相簿、記帳的明細。底下多半是一個滿了就換大的陣列，偶爾那一次比較慢，平常感覺不到。',
      { text: '程式語言內建的可變長度陣列：Python 的 list.append、C++ 的 vector.push_back、Java 的 ArrayList.add，文件上寫的「O(1)」都是攤銷的 O(1)。', see: 'ds/array' },
      { text: '分析比較複雜的資料結構：並查集的路徑壓縮、伸展樹、斐波那契堆，單看一次操作都可能很慢，要用攤銷分析才說得出它們整體有多快。', see: 'ds/disjoint_set' },
      '研究所考試：動態陣列、二進位計數器、用兩個堆疊做佇列，是攤銷分析最常考的三個例子。',
    ],
    concept: [
      { text: '陣列的大小一開始就固定了。想做出「可以一直往後加」的陣列，做法是滿了就另外要一塊更大的，把原本的資料全部複製過去，這種陣列叫動態陣列（dynamic array）。平常加一筆只要 1 步；剛好滿的那一次，要先搬 n 筆，是 O(n)。', see: 'ds/array' },
      '只看最慢的那一次，會以為「加一筆」是 O(n)，加 n 筆就是 O(n²)，這樣估太悲觀了：很慢的那幾次，中間隔著一大串很快的。攤銷分析（amortized analysis）改成算一連串操作的總成本，再除以操作的次數，得到的叫攤銷成本（amortized cost）。',
      '第一種算法是直接加總，叫聚合法（aggregate method）。書櫃每次換大一倍，搬書只發生在書櫃剛好是 1、2、4、8…格滿的時候，搬的本數就是 1 + 2 + 4 + 8 + …，全部加起來不到書的總數的 2 倍。再加上每本書自己放上去的那 1 步，買 n 本的總成本不到 3n，攤到每一本是 O(1)。',
      '第二種算法像記帳，叫記帳法（accounting method）。每買一本書就先收 3 元：1 元付這本書上架，另外 2 元存在這本書身上。等書櫃滿了要搬，就拿存款付：一本書的 2 元，1 元付自己搬一次，1 元替前半那些存款已經用掉的書付。只要存款永遠不會變成負的，就表示「每次收 3 元」夠付全部的花費，攤銷成本是 3。',
      '第三種叫位能法（potential method），是把存款寫成一條跟著狀態走的式子，例如 Φ = 2 × 書的本數 − 書櫃的格數：書櫃剛換完的時候它接近 0，快滿的時候它接近書的本數，剛好夠付下一次搬家。研究所考試要寫證明的時候，多半用這一種。',
      { text: '攤銷分析裡沒有機率。它是保證：不管操作的順序怎麼排，一整串加起來一定不超過這個數。這跟上一頁的期望時間不一樣，期望時間是運氣的平均，運氣差的時候還是可能超過。', see: 'randomized' },
      '「大一倍」是關鍵。每次只多一格的話，每買一本都要搬全部的書，搬的本數是 1 + 2 + 3 + … + (n − 1)，大約 n²/2，攤到每一本是 O(n)。每次多 10 格、多 100 格也一樣，只是慢得晚一點。要照比例放大才行，乘 2、乘 1.5 都可以。',
    ],
    // 怎麼算：兩種書櫃的總帳、記帳法的存款，再加兩個考試常見的例子
    howto: [
      {
        title: '大一倍的書櫃，買到第 1025 本',
        code: '買第 2 本：搬 1 本\n買第 3 本：搬 2 本\n買第 5 本：搬 4 本\n買第 9 本：搬 8 本\n…\n買第 1025 本：搬 1024 本\n\n1 + 2 + 4 + … + 1024 = 2047',
        note: '每一項都是前一項的兩倍，全部加起來是最後一項的兩倍少 1：2 × 1024 − 1 = 2047。1025 本書一共搬 2047 本，平均每本不到 2 本。',
      },
      {
        title: '只多一格的書櫃，買到第 1025 本',
        code: '買第 2 本：搬 1 本\n買第 3 本：搬 2 本\n買第 4 本：搬 3 本\n…\n買第 1025 本：搬 1024 本\n\n1 + 2 + 3 + … + 1024 = 524800',
        note: '每買一本都要搬。加起來是 1024 × 1025 ÷ 2 = 524800 本，平均每本要搬 512 本。最慢的那一次一樣是搬 1024 本，差別在它發生得多頻繁。',
      },
      {
        title: '記帳法：每買一本收 3 元，看存款夠不夠',
        code: '第幾本  花費（上架＋搬）  存款\n  1        1               2\n  2        1 + 1           3\n  3        1 + 2           3\n  4        1               5\n  5        1 + 4           3\n  6        1               5\n  7        1               7\n  8        1               9\n  9        1 + 8           3',
        note: '每一列都是「存款 + 3 − 花費」。搬完書以後存款回到 3，接下來每買一本多存 2 元，存到下一次搬家剛好夠付。存款從來沒有變成負的，所以每次收 3 元就夠：攤銷成本是 3，也就是 O(1)。',
      },
      {
        title: '二進位計數器：加 1 要改幾個位元',
        code: 'flips = 0\nfor x in range(16):\n    # x 加 1 的時候，改變的位元\n    changed = x ^ (x + 1)\n    flips += bin(changed).count("1")\n\nprint(flips)               # 31',
        note: '0111 加 1 變成 1000，一次改了 4 個位元，看起來很貴。可是最右邊那一位每次都改、右邊數來第二位每 2 次改一次、第三位每 4 次改一次……從 0 數到 16，一共改 16 + 8 + 4 + 2 + 1 = 31 個位元，平均每次不到 2 個。',
      },
      {
        title: '用兩個堆疊做佇列',
        code: 'inbox, outbox = [], []\n\ndef enqueue(x):\n    inbox.append(x)\n\ndef dequeue():\n    if not outbox:\n        # 全部倒過去，順序剛好反過來\n        while inbox:\n            outbox.append(inbox.pop())\n    return outbox.pop()',
        note: 'outbox 空的那一次，dequeue 要把 inbox 整疊倒過去，是 O(n)。可是每個元素一輩子最多進 inbox 一次、倒過去一次、從 outbox 出來一次，一共 3 步。n 個元素總共不超過 3n 步，每個操作攤銷 O(1)。',
      },
    ],
    traps: [
      { wrong: '攤銷 O(1)，表示每一次操作都很快', right: '個別的那一次還是可能 O(n)。攤銷保證的是一整串加起來的總和。動畫、遊戲這種每一格畫面都不能卡的程式，就要小心剛好滿的那一次，常見的做法是一開始就把空間開夠。' },
      { wrong: '攤銷成本就是平均情況、期望時間', right: '那兩個都跟機率有關：資料是隨機的，或是演算法丟了骰子。攤銷分析沒有機率，就算是最刁鑽的一串操作，總和也不會超過。', see: 'randomized' },
      { wrong: '每次多開 10 格、100 格，也是攤銷 O(1)', right: '只要是固定多開幾格，買 n 本要搬的本數還是跟 n² 成正比，攤銷 O(n)。要每次照比例放大，搬書的次數才會越來越稀。' },
      { wrong: '大一倍太浪費，書櫃有一半是空的', right: '最浪費的時候是剛換完，空了將近一半；用掉的空間還是 O(n)。用一倍以內的空間，換到每次操作從 O(n) 變成攤銷 O(1)。' },
      { wrong: '書變少的時候，剩一半就把書櫃縮小一半', right: '這樣在邊界上會出事：剛好滿的時候買一本就放大，再丟一本又縮小，每一次都要搬全部的書。常見的做法是等到只剩四分之一才縮一半，放大和縮小之間留一段緩衝。' },
      { wrong: '攤銷分析是一種讓程式變快的技巧', right: '程式一行都沒改，它只是算帳的方法。它的用處是讓我們有根據地說：這個偶爾很慢的操作，整體用起來是快的。' },
    ],
    // 實作：滿了就換大一倍的動態陣列，順便記一共搬了幾筆。放進 9 筆以後有 16 格、搬了 15 筆，跟沙盒上面那個書櫃一樣
    code: {
      c: "#include <stdio.h>\n#include <stdlib.h>\n\ntypedef struct {\n    int *data;\n    int size;                            // 放了幾筆\n    int capacity;                        // 有幾格\n    int moved;                           // 一共搬了幾筆\n} DynamicArray;\n\nvoid push(DynamicArray *arr, int x) {\n    if (arr->size == arr->capacity) {\n        // 滿了：換一塊大一倍的，全部搬過去\n        int *bigger = malloc(sizeof(int) * arr->capacity * 2);\n        for (int i = 0; i < arr->size; i++) {\n            bigger[i] = arr->data[i];\n        }\n        arr->moved += arr->size;\n        free(arr->data);\n        arr->data = bigger;\n        arr->capacity *= 2;\n    }\n    arr->data[arr->size] = x;\n    arr->size += 1;\n}\n\nint main(void) {\n    DynamicArray books = {malloc(sizeof(int)), 0, 1, 0};   // 一開始只有 1 格\n    for (int x = 1; x <= 9; x++) {\n        push(&books, x);\n    }\n    printf(\"%d %d %d\\n\", books.size, books.capacity, books.moved);\n    free(books.data);\n    return 0;\n}\n",
      cpp: "#include <iostream>\n\nclass DynamicArray {\npublic:\n    int size = 0;                        // 放了幾筆\n    int capacity = 1;                    // 有幾格，一開始只有 1 格\n    int moved = 0;                       // 一共搬了幾筆\n\n    void push(int x) {\n        if (size == capacity) {\n            // 滿了：換一塊大一倍的，全部搬過去\n            int* bigger = new int[capacity * 2];\n            for (int i = 0; i < size; i++) {\n                bigger[i] = data[i];\n            }\n            moved += size;\n            delete[] data;\n            data = bigger;\n            capacity *= 2;\n        }\n        data[size] = x;\n        size += 1;\n    }\n\n    ~DynamicArray() { delete[] data; }\n\nprivate:\n    int* data = new int[1];\n};\n\nint main() {\n    DynamicArray books;\n    for (int x = 1; x <= 9; x++) {\n        books.push(x);\n    }\n    std::cout << books.size << \" \" << books.capacity << \" \" << books.moved << \"\\n\";\n    return 0;\n}\n",
      java: "public class Main {\n    static class DynamicArray {\n        int[] data = new int[1];         // 一開始只有 1 格\n        int size = 0;                    // 放了幾筆\n        int moved = 0;                   // 一共搬了幾筆\n\n        void push(int x) {\n            if (size == data.length) {\n                // 滿了：換一塊大一倍的，全部搬過去\n                int[] bigger = new int[data.length * 2];\n                for (int i = 0; i < size; i++) {\n                    bigger[i] = data[i];\n                }\n                moved += size;\n                data = bigger;\n            }\n            data[size] = x;\n            size += 1;\n        }\n    }\n\n    public static void main(String[] args) {\n        DynamicArray books = new DynamicArray();\n        for (int x = 1; x <= 9; x++) {\n            books.push(x);\n        }\n        System.out.println(books.size + \" \" + books.data.length + \" \" + books.moved);\n    }\n}\n",
      python: "class DynamicArray:\n    def __init__(self):\n        self.data = [None]               # 一開始只有 1 格\n        self.size = 0                    # 放了幾筆\n        self.moved = 0                   # 一共搬了幾筆\n\n    def push(self, x):\n        if self.size == len(self.data):\n            # 滿了：換一塊大一倍的，全部搬過去\n            bigger = [None] * (len(self.data) * 2)\n            for i in range(self.size):\n                bigger[i] = self.data[i]\n            self.moved += self.size\n            self.data = bigger\n        self.data[self.size] = x\n        self.size += 1\n\n\nbooks = DynamicArray()\nfor x in range(1, 10):\n    books.push(x)\nprint(books.size, len(books.data), books.moved)\n",
      output: "9 16 15",
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: "程式運行追蹤",
        prompt: "書櫃從 1 格開始，滿了就換大一倍，moved 記一共搬了幾本。買 17 本書以後，下面這段程式印出什麼？",
        code: {
          c: "int cap = 1;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 17; k++) {\n    if (size == cap) {\n        moved += size;\n        cap *= 2;\n    }\n    size += 1;\n}\nprintf(\"%d\\n\", moved);",
          cpp: "int cap = 1;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 17; k++) {\n    if (size == cap) {\n        moved += size;\n        cap *= 2;\n    }\n    size += 1;\n}\nstd::cout << moved << \"\\n\";",
          java: "int cap = 1;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 17; k++) {\n    if (size == cap) {\n        moved += size;\n        cap *= 2;\n    }\n    size += 1;\n}\nSystem.out.println(moved);",
          python: "cap = 1\nsize = 0\nmoved = 0\nfor k in range(17):\n    if size == cap:\n        moved += size\n        cap *= 2\n    size += 1\nprint(moved)",
        },
        options: ["16", "17", "31", "136"],
        answer: 2,
        why: "書櫃在 1、2、4、8、16 格滿的時候各搬一次，1 + 2 + 4 + 8 + 16 = 31 本。17 本書搬 31 本，平均每本不到 2 本。16 是只算最後那一次；17 是書的本數；136 是每次只多一格的書櫃，1 + 2 + … + 16。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int cap = 1;\n    int size = 0;\n    int moved = 0;\n    for (int k = 0; k < 17; k++) {\n        if (size == cap) {\n            moved += size;\n            cap *= 2;\n        }\n        size += 1;\n    }\n    printf(\"%d\\n\", moved);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int cap = 1;\n    int size = 0;\n    int moved = 0;\n    for (int k = 0; k < 17; k++) {\n        if (size == cap) {\n            moved += size;\n            cap *= 2;\n        }\n        size += 1;\n    }\n    std::cout << moved << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int cap = 1;\n        int size = 0;\n        int moved = 0;\n        for (int k = 0; k < 17; k++) {\n            if (size == cap) {\n                moved += size;\n                cap *= 2;\n            }\n            size += 1;\n        }\n        System.out.println(moved);\n    }\n}\n",
          python: "cap = 1\nsize = 0\nmoved = 0\nfor k in range(17):\n    if size == cap:\n        moved += size\n        cap *= 2\n    size += 1\nprint(moved)\n",
        },
        output: "31",
      },
      {
        kind: "程式填空",
        prompt: "要讓「買一本書」攤銷下來是 O(1)，書櫃滿的時候新的格數 ____ 要填什麼？",
        code: {
          c: "int cap = 1;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 9; k++) {\n    if (size == cap) {\n        moved += size;\n        cap = ____;\n    }\n    size += 1;\n}\nprintf(\"%d\\n\", moved);",
          cpp: "int cap = 1;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 9; k++) {\n    if (size == cap) {\n        moved += size;\n        cap = ____;\n    }\n    size += 1;\n}\nstd::cout << moved << \"\\n\";",
          java: "int cap = 1;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 9; k++) {\n    if (size == cap) {\n        moved += size;\n        cap = ____;\n    }\n    size += 1;\n}\nSystem.out.println(moved);",
          python: "cap = 1\nsize = 0\nmoved = 0\nfor k in range(9):\n    if size == cap:\n        moved += size\n        cap = ____\n    size += 1\nprint(moved)",
        },
        options: ["size", "cap + 1", "cap + 10", "cap * 2"],
        answer: 3,
        why: "要照比例放大，搬書的次數才會越來越稀，所以是 cap * 2；買 9 本一共搬 15 本。cap + 1 每買一本都要搬，9 本就搬 36 本；cap + 10 一開始看起來不錯，可是每 10 本就要搬一次、而且越搬越多，本數一多還是跟 n² 成正比；填 size 的話格數沒有變大（滿的時候 size 就等於 cap），下一本書沒有地方放。",
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int cap = 1;\n    int size = 0;\n    int moved = 0;\n    for (int k = 0; k < 9; k++) {\n        if (size == cap) {\n            moved += size;\n            int ____ = cap * 2;\n            cap = ____;\n        }\n        size += 1;\n    }\n    printf(\"%d\\n\", moved);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int cap = 1;\n    int size = 0;\n    int moved = 0;\n    for (int k = 0; k < 9; k++) {\n        if (size == cap) {\n            moved += size;\n            int ____ = cap * 2;\n            cap = ____;\n        }\n        size += 1;\n    }\n    std::cout << moved << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int cap = 1;\n        int size = 0;\n        int moved = 0;\n        for (int k = 0; k < 9; k++) {\n            if (size == cap) {\n                moved += size;\n                int ____ = cap * 2;\n                cap = ____;\n            }\n            size += 1;\n        }\n        System.out.println(moved);\n    }\n}\n",
          python: "cap = 1\nsize = 0\nmoved = 0\nfor k in range(9):\n    if size == cap:\n        moved += size\n        ____ = cap * 2\n        cap = ____\n    size += 1\nprint(moved)\n",
        },
        output: "15",
      },
      {
        kind: "程式效能分析",
        prompt: "這個書櫃從 10 格開始，滿了就多 10 格。買 100 本書，下面這段程式印出什麼？",
        code: {
          c: "int cap = 10;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 100; k++) {\n    if (size == cap) {\n        moved += size;\n        cap += 10;\n    }\n    size += 1;\n}\nprintf(\"%d\\n\", moved);",
          cpp: "int cap = 10;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 100; k++) {\n    if (size == cap) {\n        moved += size;\n        cap += 10;\n    }\n    size += 1;\n}\nstd::cout << moved << \"\\n\";",
          java: "int cap = 10;\nint size = 0;\nint moved = 0;\nfor (int k = 0; k < 100; k++) {\n    if (size == cap) {\n        moved += size;\n        cap += 10;\n    }\n    size += 1;\n}\nSystem.out.println(moved);",
          python: "cap = 10\nsize = 0\nmoved = 0\nfor k in range(100):\n    if size == cap:\n        moved += size\n        cap += 10\n    size += 1\nprint(moved)",
        },
        options: ["90", "100", "450", "4950"],
        answer: 2,
        why: "書櫃在 10、20、30……90 本滿的時候各搬一次，10 + 20 + … + 90 = 450 本。每 10 本才搬一次，可是每次搬的越來越多；買 1000 本的話要搬 49500 本，書變 10 倍、搬的變 110 倍，還是跟 n² 成正比。90 是只算最後一次；100 是書的本數；4950 是每次只多 1 格的書櫃，1 + 2 + … + 99。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int cap = 10;\n    int size = 0;\n    int moved = 0;\n    for (int k = 0; k < 100; k++) {\n        if (size == cap) {\n            moved += size;\n            cap += 10;\n        }\n        size += 1;\n    }\n    printf(\"%d\\n\", moved);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int cap = 10;\n    int size = 0;\n    int moved = 0;\n    for (int k = 0; k < 100; k++) {\n        if (size == cap) {\n            moved += size;\n            cap += 10;\n        }\n        size += 1;\n    }\n    std::cout << moved << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int cap = 10;\n        int size = 0;\n        int moved = 0;\n        for (int k = 0; k < 100; k++) {\n            if (size == cap) {\n                moved += size;\n                cap += 10;\n            }\n            size += 1;\n        }\n        System.out.println(moved);\n    }\n}\n",
          python: "cap = 10\nsize = 0\nmoved = 0\nfor k in range(100):\n    if size == cap:\n        moved += size\n        cap += 10\n    size += 1\nprint(moved)\n",
        },
        output: "450",
      },
    ],
    // 沙盒：兩個書櫃一起買書，都從 1 格開始；上面的滿了換大一倍，下面的滿了只多一格。看這次各搬幾本、一共搬了幾本
    sandbox: {
      ops: [{ op: 'buy', label: '買一本書' }, { op: 'buy4', label: '買 4 本' }],
      errors: { full: `書房放不下了，這個沙盒最多買 ${MAX} 本` },
      init() {
        const empty = { size: 0, cap: 1, moved: 0, total: 0 };
        return { double: empty, plus: empty, error: null };
      },
      apply(s, op) {
        if (s.double.size + COUNT[op] > MAX) return { ...s, error: 'full' };
        let double = { ...s.double, moved: 0 }, plus = { ...s.plus, moved: 0 };
        // 一次買好幾本的時候，moved 記這幾本合起來搬了幾本
        for (let i = 0; i < COUNT[op]; i++) {
          const d = buyOne(double, GROW.double), p = buyOne(plus, GROW.plus);
          double = { ...d, moved: double.moved + d.moved }; plus = { ...p, moved: plus.moved + p.moved };
        }
        return { double, plus, error: null };
      },
      label(op, { double, plus }) {
        const what = op === 'buy' ? `買第 ${double.size} 本` : `再買 4 本，到第 ${double.size} 本`;
        const top = double.moved ? `換成 ${double.cap} 格、搬 ${double.moved} 本` : '還有空位，不用搬';
        return `${what}：大一倍的書櫃${top}（累計 ${double.total} 本）；多一格的${plus.moved ? `搬 ${plus.moved} 本` : '也不用搬'}（累計 ${plus.total} 本）`;
      },
      totalMoves, max: MAX,
    },
    // 上下兩個書櫃：一格一格畫出現在的容量，放了書的上色、這一次新買的上黃色；每個書櫃下面一行寫這次搬幾本、一共搬了幾本
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, { double, plus }, { sandbox = false } = {}) {
      const cellW = sandbox ? 19 : 15, cellH = 22, left = 6, w = left + MAX * cellW + 8, hgt = 150;
      const s = svgEl(w, hgt); const rc = rough.svg(s);
      const start = (y, text, size) => svgText(s, 4, y, text, size).setAttribute('text-anchor', 'start');
      const shelf = (y, name, { size, cap, moved, total }, seed) => {
        start(y, `${name}：${cap} 格，放了 ${size} 本`, 12);
        const fresh = size - 1;   // 最新買的那一本
        for (let i = 0; i < cap; i++) {
          const fill = i >= size ? 'none' : i >= fresh ? NEW : FILL;
          s.append(rc.rectangle(left + i * cellW + 1, y + 10, cellW - 2, cellH, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', fill, seed: seed + i }));
        }
        start(y + 46, moved ? `這次搬 ${moved} 本，一共搬了 ${total} 本` : `這次不用搬，一共搬了 ${total} 本`, 11);
      };
      shelf(10, '大一倍', double, 20);
      shelf(84, '多一格', plus, 60);
      return s;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'amortized', page);
})(typeof window !== 'undefined' ? window : globalThis);
