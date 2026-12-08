// classroom/algorithms/sorting_lower_bound.js — 演算法進階篇「比較排序的下界」：觀念頁（layout: 'concept'），沙盒是 4 個包裹、一台天平，看 24 種可能的順序怎麼一次一次被排除
(function (root) {
  const ITEMS = ['A', 'B', 'C', 'D'];
  // 一種「可能的順序」寫成由輕到重的字串，例如 'ADBC'
  const orders = (items) => (items.length < 2 ? [items.join('')]
    : items.flatMap((x, i) => orders([...items.slice(0, i), ...items.slice(i + 1)]).map(rest => x + rest)));
  const ALL = orders(ITEMS);
  const PAIRS = ITEMS.flatMap((x, i) => ITEMS.slice(i + 1).map(y => [x, y]));
  const lighter = (order, x, y) => order.indexOf(x) < order.indexOf(y);
  // 下一次要秤哪兩個：挑把剩下的可能分得最平均的那一對（一樣平均就照 A:B、A:C… 的順序）；只剩一種就不用秤了
  const pick = (left) => {
    let best = null;
    for (const [x, y] of PAIRS) {
      const yes = left.filter(o => lighter(o, x, y)).length, gap = Math.abs(2 * yes - left.length);
      if (yes > 0 && yes < left.length && (!best || gap < best.gap)) best = { x, y, gap };
    }
    return best && [best.x, best.y];
  };
  // n 個東西至少要比幾次：2 的幾次方才裝得下 n! 種順序
  const lowerBound = (n) => {
    let kinds = 1; for (let i = 2; i <= n; i++) kinds *= i;
    let times = 0; while (2 ** times < kinds) times++;
    return { kinds, times };
  };

  const page = {
    layout: 'concept',
    analogy: '桌上有 8 個外觀一樣的包裹，要照重量從輕排到重，手邊只有一台天平，一次只能比兩個哪個輕。運氣最差的時候，最少要比幾次才保證排得對？有沒有哪一種聰明的比法，10 次就夠？',
    // 複習：學過的排序從 n² 進步到 n log n，接下來該往哪裡找；quote 是這頁的核心想法
    review: [
      { text: '我們學過的排序，泡沫、選擇、插入排序是 O(n²)，合併排序和堆積排序進步到 O(n log n)。很自然會想：還有沒有更快的？', see: 'ds/sorting' },
      '可是「找不到更快的」和「沒有更快的」是兩回事。一種一種試下去，永遠不知道是方法還沒被想到，還是根本不存在。',
      { quote: '換一個問法：不管用什麼方法，只要它是靠比大小，至少要比幾次？' },
    ],
    summary: '8 個包裹有 40320 種可能的順序，天平每比一次只有兩種結果，最多把剩下的可能砍掉一半；比 15 次最多分得出 32768 種，不夠，所以再聰明也至少要 16 次。下次聽到有人說他的排序更快，先問一句：它是只靠「兩個比一比」嗎？是的話，n log n 就是底。',
    frames: ['left', 'right', 'left', 'left', 'left'],
    uses: [
      '猜數字和「二十個問題」：每個問題只能答是或不是，20 題最多分得出 2²⁰ 種答案，大約一百萬。所以從一百萬個數字裡猜一個，20 題剛好夠，19 題一定不夠。',
      '天平找假幣的謎題：天平有左邊重、右邊重、一樣重三種結果，秤 2 次最多分得出 9 種情況。先數有幾種可能、再數一次能分出幾種，就知道題目說的次數做不做得到。',
      { text: '知道什麼時候可以停手：合併排序、堆積排序在最差的情況都是 n log n，已經碰到底了，只靠比較的排序不用再找更快的。排一百萬筆，底是大約 1850 萬次比較，合併排序最多比大約 1900 萬次。', see: 'ds/sorting' },
      { text: '想更快就要換一條路：資料是 0 到 100 的分數、固定長度的編號這種時候，可以不比大小、直接照數字放進格子，這條底就管不到它。', see: 'counting_sort' },
      '研究所考試：證明比較排序是 Ω(n log n)，是演算法的經典考題；「這個問題至少要做幾次」的題目，多半也用同一招。',
    ],
    concept: [
      '只靠「拿兩個出來比大小」決定順序的排序，叫比較排序（comparison sort）。泡沫、選擇、插入、合併、快速、堆積排序都是：它們不看資料本身長什麼樣子，只問「這個比那個小嗎」。',
      '把一種排法會問的問題全部畫出來，是一棵樹，叫決策樹（decision tree）：每個分岔是一次比較，往左是「前面那個小」、往右是「後面那個小」，走到底的每片葉子是一個答案，也就是一種順序。排的時候就是從最上面沿著答案一路走到某一片葉子，走了幾步就是比了幾次。',
      'n 個東西有 n! 種可能的順序（n! 讀作 n 階乘，是 1 × 2 × … × n），每一種都可能是正確答案，所以這棵樹至少要有 n! 片葉子。可是每次比較只有兩種結果，走 h 步的樹最多只有 2 的 h 次方片葉子。葉子要夠多，2 的 h 次方就不能比 n! 小，也就是 h 至少是 log₂(n!)。',
      { text: 'log₂(n!) 大約是 n log₂ n。寫成 Ω(n log n)，Ω 讀作 omega，是下界（lower bound）的記號：不是「最多這麼慢」，而是「至少要這麼多」。', see: 'ds/complexity' },
      '這個下界講的是整個問題，不是某一種排法：不管用現在有的、還是以後才發明的方法，只要它只靠比較，運氣最差的時候就是要比這麼多次。合併排序和堆積排序最差是 O(n log n)，上界和下界碰在一起，所以說它們已經是最好的了（asymptotically optimal）。',
    ],
    // 怎麼算：從數得出來的小例子，到 n 個的式子，再回頭對兩個真的排序
    howto: [
      {
        title: '3 個包裹：至少 3 次',
        code: 'A 比 B 輕？\n├─ 是：B 比 C 輕？\n│     ├─ 是：A B C\n│     └─ 否：A 比 C 輕？\n│           ├─ 是：A C B\n│           └─ 否：C A B\n└─ 否：A 比 C 輕？\n      ├─ 是：B A C\n      └─ 否：B 比 C 輕？\n            ├─ 是：B C A\n            └─ 否：C B A',
        note: '3 個有 3! = 6 種順序。比 2 次最多只有 4 種結果，裝不下 6 種，所以至少 3 次。上面這棵樹有 6 片葉子，最深的走 3 步，剛好做到。運氣好的時候 2 次就排完，下界講的是運氣最差的那幾條路。',
      },
      {
        title: 'n 個包裹：2 的幾次方才裝得下 n!',
        code: 'import math\n\nfor n in [3, 4, 8, 10]:\n    kinds = math.factorial(n)\n    times = math.ceil(math.log2(kinds))\n    print(n, kinds, times)\n\n# 3 6 3\n# 4 24 5\n# 8 40320 16\n# 10 3628800 22',
        note: '先算有幾種可能的順序，再看 2 要乘幾次才不比它小。8 個是 40320 種：2¹⁵ = 32768 不夠，2¹⁶ = 65536 才夠，所以至少 16 次；10 次只分得出 1024 種，差得遠。',
      },
      {
        title: 'log₂(n!) 為什麼是 n log n',
        code: 'n! = n × (n−1) × … × 2 × 1\n\n前面一半的數字，每個都不比 n/2 小：\nn! ≥ (n/2) × … × (n/2)   （n/2 個）\n\nlog₂(n!) ≥ (n/2) × log₂(n/2)',
        note: '只留前面一半、每個都當成 n/2，還是有 (n/2) log₂(n/2)，這就是 Ω(n log n)。反過來 n! 不會超過 n 個 n 相乘，所以 log₂(n!) ≤ n log₂ n。兩邊夾起來，log₂(n!) = Θ(n log n)。',
      },
      {
        title: '合併排序排 8 個：最多 17 次',
        code: '切成 4 組 2 個，每組比 1 次：4 × 1 = 4\n合成 2 組 4 個，每組最多 3 次：2 × 3 = 6\n合成 1 組 8 個，最多 7 次：1 × 7 = 7\n\n4 + 6 + 7 = 17',
        note: '合併兩疊共 m 個，最多比 m − 1 次。加起來 17 次，只比下界的 16 多 1 次。真的只用 16 次的比法也有人找到了，叫合併插入排序（merge insertion sort，又叫 Ford–Johnson 演算法）。',
      },
      {
        title: '插入排序碰到排好的資料：只比 n − 1 次',
        code: 'def insertion_sort(a):\n    for i in range(1, len(a)):\n        x, j = a[i], i - 1\n        # 排好的資料：下面這行比 1 次就停\n        while j >= 0 and a[j] > x:\n            a[j + 1] = a[j]\n            j -= 1\n        a[j + 1] = x',
        note: '8 個排好的只比 7 次，比 16 少，沒有矛盾。它的決策樹一樣有 40320 片葉子，只是排好的那一片特別淺，別的葉子就得更深：倒著排的那一片要比 28 次。下界說的是最深的那一片至少多深。',
      },
    ],
    traps: [
      { wrong: 'n log n 只是還沒有人想到更快的比法', right: '這是證明出來的，不是目前的紀錄。n 個東西有 n! 種順序、每次比較只有兩種結果，這兩件事不會變，所以以後發明的比較排序也一樣跨不過去。' },
      { wrong: '下界是說每一次排序都要比這麼多次', right: '它講的是運氣最差的那一次。插入排序碰到本來就排好的資料，只比 n − 1 次；但一定找得到另一種輸入，讓它至少比 log₂(n!) 次。' },
      { wrong: '所以任何排序都不可能比 n log n 快', right: '只管只靠比較的排序。已經知道資料是 0 到 100 的整數這類情況，可以不比大小、直接照數字數有幾個，做得到 O(n)。', see: 'counting_sort' },
      { wrong: '下界 Ω 和 Big-O 是同一件事，只是換個符號', right: 'O 是上界，說「最多這麼慢」；Ω 是下界，說「至少要這麼多」。一個演算法的上界和問題的下界碰在一起，才能說這個演算法是最好的。' },
      { wrong: '照 log₂(n!) 算出來的次數，一定找得到剛好那麼少的比法', right: '它只保證不可能更少，沒有保證做得到。8 個算出來是 16 次、真的做得到；12 個算出來是 29 次，但已經有人證明最少要 30 次。' },
      { wrong: '比較次數碰到下界，這個排序就是最快的', right: '下界只數了比較。搬資料、要不要多一塊記憶體都還沒算進去，所以同樣是 n log n 的合併、快速、堆積排序，實際跑起來還是有快有慢。' },
    ],
    // 實作：合併排序，順便數比了幾次。這 8 個數剛好讓它比到最多的 17 次，只比下界的 16 多 1 次
    code: {
      c: "#include <stdio.h>\n\nint comparisons = 0;                     // 一共比了幾次\n\n// 把 a[lo..hi] 排好；tmp 是合併時暫放的地方\nvoid merge_sort(int a[], int tmp[], int lo, int hi) {\n    if (lo >= hi) {\n        return;\n    }\n    int mid = (lo + hi) / 2;\n    merge_sort(a, tmp, lo, mid);\n    merge_sort(a, tmp, mid + 1, hi);\n    int i = lo, j = mid + 1, k = lo;\n    while (i <= mid && j <= hi) {\n        comparisons += 1;                // 兩疊最前面的各拿一個出來比\n        if (a[i] <= a[j]) {\n            tmp[k++] = a[i++];\n        } else {\n            tmp[k++] = a[j++];\n        }\n    }\n    while (i <= mid) {\n        tmp[k++] = a[i++];\n    }\n    while (j <= hi) {\n        tmp[k++] = a[j++];\n    }\n    for (k = lo; k <= hi; k++) {\n        a[k] = tmp[k];\n    }\n}\n\nint main(void) {\n    int a[] = {1, 5, 3, 7, 2, 6, 4, 8};\n    int tmp[8];\n    merge_sort(a, tmp, 0, 7);\n    for (int i = 0; i < 8; i++) {\n        printf(\"%d \", a[i]);\n    }\n    printf(\"(%d)\\n\", comparisons);\n    return 0;\n}\n",
      cpp: "#include <iostream>\n#include <vector>\n\nint comparisons = 0;                     // 一共比了幾次\n\n// 把 a[lo..hi] 排好；tmp 是合併時暫放的地方\nvoid merge_sort(std::vector<int>& a, std::vector<int>& tmp, int lo, int hi) {\n    if (lo >= hi) {\n        return;\n    }\n    int mid = (lo + hi) / 2;\n    merge_sort(a, tmp, lo, mid);\n    merge_sort(a, tmp, mid + 1, hi);\n    int i = lo, j = mid + 1, k = lo;\n    while (i <= mid && j <= hi) {\n        comparisons += 1;                // 兩疊最前面的各拿一個出來比\n        if (a[i] <= a[j]) {\n            tmp[k++] = a[i++];\n        } else {\n            tmp[k++] = a[j++];\n        }\n    }\n    while (i <= mid) {\n        tmp[k++] = a[i++];\n    }\n    while (j <= hi) {\n        tmp[k++] = a[j++];\n    }\n    for (k = lo; k <= hi; k++) {\n        a[k] = tmp[k];\n    }\n}\n\nint main() {\n    std::vector<int> a = {1, 5, 3, 7, 2, 6, 4, 8};\n    std::vector<int> tmp(a.size());\n    merge_sort(a, tmp, 0, (int)a.size() - 1);\n    for (int x : a) {\n        std::cout << x << \" \";\n    }\n    std::cout << \"(\" << comparisons << \")\\n\";\n    return 0;\n}\n",
      java: "public class Main {\n    static int comparisons = 0;          // 一共比了幾次\n\n    // 把 a[lo..hi] 排好；tmp 是合併時暫放的地方\n    static void mergeSort(int[] a, int[] tmp, int lo, int hi) {\n        if (lo >= hi) {\n            return;\n        }\n        int mid = (lo + hi) / 2;\n        mergeSort(a, tmp, lo, mid);\n        mergeSort(a, tmp, mid + 1, hi);\n        int i = lo, j = mid + 1, k = lo;\n        while (i <= mid && j <= hi) {\n            comparisons += 1;            // 兩疊最前面的各拿一個出來比\n            if (a[i] <= a[j]) {\n                tmp[k++] = a[i++];\n            } else {\n                tmp[k++] = a[j++];\n            }\n        }\n        while (i <= mid) {\n            tmp[k++] = a[i++];\n        }\n        while (j <= hi) {\n            tmp[k++] = a[j++];\n        }\n        for (k = lo; k <= hi; k++) {\n            a[k] = tmp[k];\n        }\n    }\n\n    public static void main(String[] args) {\n        int[] a = {1, 5, 3, 7, 2, 6, 4, 8};\n        mergeSort(a, new int[a.length], 0, a.length - 1);\n        StringBuilder line = new StringBuilder();\n        for (int x : a) {\n            line.append(x).append(\" \");\n        }\n        System.out.println(line + \"(\" + comparisons + \")\");\n    }\n}\n",
      python: "def merge_sort(a, count):                # 回傳排好的新串列；count[0] 記一共比了幾次\n    if len(a) <= 1:\n        return a\n    mid = len(a) // 2\n    left = merge_sort(a[:mid], count)\n    right = merge_sort(a[mid:], count)\n    out, i, j = [], 0, 0\n    while i < len(left) and j < len(right):\n        count[0] += 1                    # 兩疊最前面的各拿一個出來比\n        if left[i] <= right[j]:\n            out.append(left[i])\n            i += 1\n        else:\n            out.append(right[j])\n            j += 1\n    return out + left[i:] + right[j:]\n\n\ncount = [0]\nprint(*merge_sort([1, 5, 3, 7, 2, 6, 4, 8], count), f\"({count[0]})\")\n",
      output: "1 2 3 4 5 6 7 8 (17)",
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: "程式運行追蹤",
        prompt: "下面這段程式算的是：5 個東西只靠比較來排，最差的情況至少要比幾次。它印出什麼？",
        code: {
          c: "int kinds = 1;\nfor (int i = 2; i <= 5; i++) {\n    kinds *= i;\n}\nint times = 0;\nint leaves = 1;\nwhile (leaves < kinds) {\n    leaves *= 2;\n    times += 1;\n}\nprintf(\"%d\\n\", times);",
          cpp: "int kinds = 1;\nfor (int i = 2; i <= 5; i++) {\n    kinds *= i;\n}\nint times = 0;\nint leaves = 1;\nwhile (leaves < kinds) {\n    leaves *= 2;\n    times += 1;\n}\nstd::cout << times << \"\\n\";",
          java: "int kinds = 1;\nfor (int i = 2; i <= 5; i++) {\n    kinds *= i;\n}\nint times = 0;\nint leaves = 1;\nwhile (leaves < kinds) {\n    leaves *= 2;\n    times += 1;\n}\nSystem.out.println(times);",
          python: "kinds = 1\nfor i in range(2, 6):\n    kinds *= i\ntimes = 0\nleaves = 1\nwhile leaves < kinds:\n    leaves *= 2\n    times += 1\nprint(times)",
        },
        options: ["5", "6", "7", "120"],
        answer: 2,
        why: "kinds 是 5 個東西可能的順序，5! = 120 種。leaves 從 1 開始每次乘 2，要到不比 120 小才停：64 還不夠，128 才夠，一共乘了 7 次，所以至少要比 7 次。5 是東西的個數；6 是停在 64，可是 64 種結果裝不下 120 種順序；120 是順序有幾種，不是要比幾次。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int kinds = 1;\n    for (int i = 2; i <= 5; i++) {\n        kinds *= i;\n    }\n    int times = 0;\n    int leaves = 1;\n    while (leaves < kinds) {\n        leaves *= 2;\n        times += 1;\n    }\n    printf(\"%d\\n\", times);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int kinds = 1;\n    for (int i = 2; i <= 5; i++) {\n        kinds *= i;\n    }\n    int times = 0;\n    int leaves = 1;\n    while (leaves < kinds) {\n        leaves *= 2;\n        times += 1;\n    }\n    std::cout << times << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int kinds = 1;\n        for (int i = 2; i <= 5; i++) {\n            kinds *= i;\n        }\n        int times = 0;\n        int leaves = 1;\n        while (leaves < kinds) {\n            leaves *= 2;\n            times += 1;\n        }\n        System.out.println(times);\n    }\n}\n",
          python: "kinds = 1\nfor i in range(2, 6):\n    kinds *= i\ntimes = 0\nleaves = 1\nwhile leaves < kinds:\n    leaves *= 2\n    times += 1\nprint(times)\n",
        },
        output: "7",
      },
      {
        kind: "程式填空",
        prompt: "決策樹每多比一次，結果最多變成幾種？要算出比 h 次最多分得出幾種順序，____ 要填什麼？",
        code: {
          c: "int leaves = 1;\nfor (int step = 0; step < h; step++) {\n    leaves = ____;\n}\nprintf(\"%d\\n\", leaves);",
          cpp: "int leaves = 1;\nfor (int step = 0; step < h; step++) {\n    leaves = ____;\n}\nstd::cout << leaves << \"\\n\";",
          java: "int leaves = 1;\nfor (int step = 0; step < h; step++) {\n    leaves = ____;\n}\nSystem.out.println(leaves);",
          python: "leaves = 1\nfor step in range(h):\n    leaves = ____\nprint(leaves)",
        },
        options: ["leaves + 1", "leaves + 2", "leaves * 2", "leaves * h"],
        answer: 2,
        why: "每一次比較只有兩種結果，所以原本的每一種情況最多再分成兩種，是乘以 2。比 4 次最多 2 × 2 × 2 × 2 = 16 種。加 1、加 2 是以為每比一次只多出一兩種，這樣比 4 次只有 5 種或 9 種，連 4 個東西的 24 種順序都遠遠不夠；乘以 h 沒有道理，一次比較的結果只有兩種，跟比到第幾次無關。",
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int h = 4;\n    int leaves = 1;\n    for (int step = 0; step < h; step++) {\n        int ____ = leaves * 2;\n        leaves = ____;\n    }\n    printf(\"%d\\n\", leaves);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int h = 4;\n    int leaves = 1;\n    for (int step = 0; step < h; step++) {\n        int ____ = leaves * 2;\n        leaves = ____;\n    }\n    std::cout << leaves << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int h = 4;\n        int leaves = 1;\n        for (int step = 0; step < h; step++) {\n            int ____ = leaves * 2;\n            leaves = ____;\n        }\n        System.out.println(leaves);\n    }\n}\n",
          python: "h = 4\nleaves = 1\nfor step in range(h):\n    ____ = leaves * 2\n    leaves = ____\nprint(leaves)\n",
        },
        output: "16",
      },
      {
        kind: "程式效能分析",
        prompt: "a 是已經排好的 1 到 8。下面的插入排序用 comparisons 數比了幾次，印出多少？",
        code: {
          c: "int comparisons = 0;\nfor (int i = 1; i < 8; i++) {\n    int x = a[i];\n    int j = i - 1;\n    while (j >= 0) {\n        comparisons += 1;\n        if (a[j] <= x) {\n            break;\n        }\n        a[j + 1] = a[j];\n        j -= 1;\n    }\n    a[j + 1] = x;\n}\nprintf(\"%d\\n\", comparisons);",
          cpp: "int comparisons = 0;\nfor (int i = 1; i < 8; i++) {\n    int x = a[i];\n    int j = i - 1;\n    while (j >= 0) {\n        comparisons += 1;\n        if (a[j] <= x) {\n            break;\n        }\n        a[j + 1] = a[j];\n        j -= 1;\n    }\n    a[j + 1] = x;\n}\nstd::cout << comparisons << \"\\n\";",
          java: "int comparisons = 0;\nfor (int i = 1; i < 8; i++) {\n    int x = a[i];\n    int j = i - 1;\n    while (j >= 0) {\n        comparisons += 1;\n        if (a[j] <= x) {\n            break;\n        }\n        a[j + 1] = a[j];\n        j -= 1;\n    }\n    a[j + 1] = x;\n}\nSystem.out.println(comparisons);",
          python: "comparisons = 0\nfor i in range(1, 8):\n    x = a[i]\n    j = i - 1\n    while j >= 0:\n        comparisons += 1\n        if a[j] <= x:\n            break\n        a[j + 1] = a[j]\n        j -= 1\n    a[j + 1] = x\nprint(comparisons)",
        },
        options: ["7", "8", "16", "28"],
        answer: 0,
        why: "排好的資料，每個數只跟前一個比 1 次就停，從第 2 個到第 8 個共 7 次。這比下界的 16 次少，沒有矛盾：下界講的是最差的那一份資料，不是每一份。8 是數字的個數，第一個數不用比；16 是 8 個數的下界；28 是資料倒著排的時候，每個數都要一路比到最前面，1 + 2 + … + 7。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int a[] = {1, 2, 3, 4, 5, 6, 7, 8};\n    int comparisons = 0;\n    for (int i = 1; i < 8; i++) {\n        int x = a[i];\n        int j = i - 1;\n        while (j >= 0) {\n            comparisons += 1;\n            if (a[j] <= x) {\n                break;\n            }\n            a[j + 1] = a[j];\n            j -= 1;\n        }\n        a[j + 1] = x;\n    }\n    printf(\"%d\\n\", comparisons);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int a[] = {1, 2, 3, 4, 5, 6, 7, 8};\n    int comparisons = 0;\n    for (int i = 1; i < 8; i++) {\n        int x = a[i];\n        int j = i - 1;\n        while (j >= 0) {\n            comparisons += 1;\n            if (a[j] <= x) {\n                break;\n            }\n            a[j + 1] = a[j];\n            j -= 1;\n        }\n        a[j + 1] = x;\n    }\n    std::cout << comparisons << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int[] a = {1, 2, 3, 4, 5, 6, 7, 8};\n        int comparisons = 0;\n        for (int i = 1; i < 8; i++) {\n            int x = a[i];\n            int j = i - 1;\n            while (j >= 0) {\n                comparisons += 1;\n                if (a[j] <= x) {\n                    break;\n                }\n                a[j + 1] = a[j];\n                j -= 1;\n            }\n            a[j + 1] = x;\n        }\n        System.out.println(comparisons);\n    }\n}\n",
          python: "a = [1, 2, 3, 4, 5, 6, 7, 8]\ncomparisons = 0\nfor i in range(1, 8):\n    x = a[i]\n    j = i - 1\n    while j >= 0:\n        comparisons += 1\n        if a[j] <= x:\n            break\n        a[j + 1] = a[j]\n        j -= 1\n    a[j + 1] = x\nprint(comparisons)\n",
        },
        output: "7",
      },
    ],
    // 沙盒：4 個包裹、24 種可能的順序；程式挑下一次秤哪兩個，讀者當天平回答哪邊輕
    sandbox: {
      ops: [{ op: 'left', label: '左邊輕' }, { op: 'right', label: '右邊輕' }],
      errors: { sorted: '已經排好了，按「重來」再秤一次' },
      init() { return { left: ALL, times: 0, last: null, error: null }; },
      apply(s, op) {
        const pair = pick(s.left);
        if (!pair) return { ...s, error: 'sorted' };
        const [light, heavy] = op === 'left' ? pair : [pair[1], pair[0]];
        return { left: s.left.filter(o => lighter(o, light, heavy)), times: s.times + 1, last: { pair, light }, error: null };
      },
      label(op, { left, times, last: { pair, light } }) {
        const heavy = pair.find(x => x !== light);
        const rest = left.length === 1 ? `只剩 1 種，排好了：${[...left[0]].join(' ')}` : `還剩 ${left.length} 種可能`;
        return `第 ${times} 次：${pair[0]} 和 ${pair[1]} 秤，${light} 比 ${heavy} 輕，${rest}`;
      },
      all: ALL, pick, lowerBound,
    },
    // 上面一行是天平；中間 24 格是 24 種可能的順序（由輕到重），被排除的變淡，只剩一種時上黃色；下面一行是比了幾次、最多分得出幾種
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, { left, times, last }, { sandbox = false } = {}) {
      const COLS = 6, cellW = sandbox ? 52 : 42, cellH = 24, top = 26, w = COLS * cellW + 4;
      const hgt = top + (ALL.length / COLS) * cellH + 30;
      const s = svgEl(w, hgt); const rc = rough.svg(s);
      const start = (x, y, text, size) => { const t = svgText(s, x, y, text, size); t.setAttribute('text-anchor', 'start'); return t; };
      // 沙盒問接下來要秤的那一對；分格圖寫這一格剛秤出來的結果，跟圖說對得上
      const pair = pick(left), heavy = last && last.pair.find(x => x !== last.light);
      const asking = pair ? `天平：左 ${pair[0]}　右 ${pair[1]}，哪邊輕？` : `排好了，由輕到重：${[...left[0]].join(' ')}`;
      start(4, 12, sandbox || !last ? asking : `天平：${last.light} 比 ${heavy} 輕`, 13);
      ALL.forEach((order, i) => {
        const x = 2 + (i % COLS) * cellW, y = top + Math.floor(i / COLS) * cellH, alive = left.includes(order);
        if (alive) {
          s.append(rc.rectangle(x + 2, y + 2, cellW - 4, cellH - 4,
            { stroke: INK, fill: left.length === 1 ? NEW : FILL, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', seed: 80 + i }));
        }
        const t = svgText(s, x + cellW / 2, y + cellH / 2, order, 11);
        if (!alive) t.setAttribute('opacity', '0.25');
      });
      // 2 的次方：次方用小一號的數字往上抬（等寬字型的上標字元太小，看不清楚）
      const y = hgt - 12, head = `比了 ${times} 次，最多分出 2`;
      const headW = [...head].reduce((sum, ch) => sum + (ch.charCodeAt(0) > 0x2e7f ? 12 : 12 * 0.6), 0);
      start(4, y, head, 12); start(4 + headW, y - 5, String(times), 9);
      start(4 + headW + String(times).length * 9 * 0.6 + 2, y, ` = ${2 ** times} 種，剩 ${left.length} 種`, 12);
      return s;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'sorting_lower_bound', page);
})(typeof window !== 'undefined' ? window : globalThis);
