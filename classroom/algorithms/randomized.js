// classroom/algorithms/randomized.js — 演算法進階篇「隨機化與期望時間」：觀念頁（layout: 'concept'），沙盒是對一份排好的 1～8 跑快速排序，比「每次挑第一個」和「丟骰子挑」各比了幾次
(function (root) {
  const N = 8, SEED = 352;
  // 沙盒的骰子：照公式從種子算出下一個數（mulberry32），所以同一個種子每次丟出來的順序都一樣
  const roll = (seed) => {
    const next = (seed + 0x6D2B79F5) | 0;
    let r = Math.imul(next ^ (next >>> 15), 1 | next);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return { seed: next, value: ((r ^ (r >>> 14)) >>> 0) / 4294967296 };
  };
  // 對排好的 1～N 跑一次快速排序。一段寫成 [lo, hi]：切 m 個要比 m − 1 次，基準就位，兩邊剩下的到下一層；只剩 1 個的不用再切。
  // 資料是排好的、切的時候兩邊都照原本的順序放，所以每一段的第一個就是那一段最小的
  const sortRun = (mode, seed) => {
    const rows = []; let comps = 0, segs = [[1, N]];
    while (segs.length) {
      const row = segs.map(([lo, hi]) => {
        let pivot = lo;
        if (mode === 'dice') { const r = roll(seed); seed = r.seed; pivot = lo + Math.floor(r.value * (hi - lo + 1)); }
        comps += hi - lo;
        return { lo, hi, pivot };
      });
      rows.push(row);
      segs = row.flatMap(({ lo, hi, pivot }) => [[lo, pivot - 1], [pivot + 1, hi]]).filter(([lo, hi]) => hi > lo);
    }
    return { rows, comps, seed };
  };
  // 隨機挑基準的快速排序排 n 個，比較次數的期望值：2(n + 1)(1 + 1/2 + … + 1/n) − 4n
  const expected = (n) => { let h = 0; for (let i = 1; i <= n; i++) h += 1 / i; return 2 * (n + 1) * h - 4 * n; };
  const MODES = { first: '每次挑第一個', dice: '丟骰子挑' };

  const page = {
    layout: 'concept',
    analogy: '朋友猜拳有個習慣：第一拳一定出石頭。你發現以後，每次都先出布，把把都贏。後來他改成丟骰子決定出什麼，連他自己都不知道下一拳是什麼。他沒有變得比較會猜拳，你卻再也沒辦法穩贏他了。程式也會被人看穿習慣嗎？它也能丟骰子嗎？',
    // 複習：快速排序平均很快、最差很慢，而最差的資料是別人挑得出來的；quote 是這頁的核心想法
    review: [
      { text: '排序那一頁說過，快速排序平常是 O(n log n)，最差是 O(n²)。最差的情況不是碰運氣才會遇到：每次挑第一個當基準的話，一份排好的資料就一定讓它最慢。', see: 'ds/sorting' },
      '程式吃的資料常常是別人給的：考試的測資、網站使用者送來的內容。只要規則是固定的，就有人能照著規則準備最差的那一份。',
      { quote: '規則被看穿才會輸。那就讓規則連自己都猜不到。' },
    ],
    summary: '每次都挑第一個當基準的快速排序，就像第一拳一定出石頭：有人照它的習慣準備一份排好的資料，它就要比 n² 那麼多次。改成隨機挑，就沒有任何一份資料能每次都害到它；運氣差還是可能慢，但要連續挑到很差的基準才會，平均下來大約是 1.39 × n log₂ n 次比較。期望時間說的就是這個平均：同一份資料跑很多次的平均，不是很多份資料的平均。下次看到程式裡有固定的習慣（永遠挑第一個、永遠從左邊開始），可以想一想：有人照著這個習慣出題會怎樣？丟個骰子能不能解決？',
    frames: ['first', 'dice', 'dice', 'dice', 'first'],
    uses: [
      '踢 12 碼：每次都踢左邊的球員，守門員看過影片就知道往哪撲。所以射門的和守門的都要讓對方猜不到，有習慣的那一邊吃虧。',
      '抽籤和洗牌：誰先發球、誰坐哪一桌用抽的，發牌之前先洗牌。重點不是抽出來的結果比較好，而是沒有人能事先安排。',
      '民調：全台灣兩千多萬人，隨機抽一千多人問，就能估出大概的比例。隨機抽的意思是誰都沒辦法挑對自己有利的人來問。',
      { text: '程式裡的快速排序隨機挑基準，就不怕有人故意餵一份排好的資料。雜湊表也一樣：2011 年有人示範，照網站雜湊表的習慣準備一批資料，可以讓伺服器忙到沒空理別人；之後 Python 這些語言每次啟動，都換一個隨機的雜湊種子。', see: 'ds/hashing' },
      '研究所考試：算期望值、分辨「平均情況」和「期望時間」，是隨機化這一章的基本題。',
    ],
    concept: [
      { text: '先回想快速排序：挑一個當基準（pivot），比它小的放左邊、比它大的放右邊，兩邊再各自排。把 m 個切開要比 m − 1 次。基準剛好切在中間，問題每次少一半；基準是最小的那個，另一邊就只少了 1 個。', see: 'ds/sorting' },
      '規則固定，就有一份專門剋它的資料。每次都挑第一個當基準的話，這份資料就是已經排好的 1 到 8：第一個永遠是最小的，要比 7 + 6 + 5 + 4 + 3 + 2 + 1 = 28 次。n 個就是 n(n − 1)/2 次，O(n²)。出題的人只要知道我們的規則，就準備得出這份資料。',
      '隨機化演算法（randomized algorithm）是在執行的時候自己丟骰子做決定。快速排序改成「從這一段裡隨機挑一個當基準」，同一份資料每次跑，過程都不一樣。出題的人不知道骰子會丟出什麼，就沒有哪一份資料能保證害到它：剩下的只有運氣不好，沒有不好的資料。',
      '運氣有好有壞，所以改成看平均，叫期望時間（expected time）。期望值是每種結果乘上它的機率，全部加起來；丟一顆骰子的點數，期望值是 3.5。隨機挑基準的快速排序排 8 個，期望要比 16.92 次；n 很大的時候大約是 1.39 × n log₂ n 次，所以期望時間是 O(n log n)，而且不管給它哪一份資料都成立。',
      '為什麼平均起來會好？隨機挑的基準，有一半的機會落在中間那一半（排名在 25% 到 75% 之間）。這種還不錯的基準，至少把問題縮到剩四分之三。平均每挑兩次就有一次，所以切到底的層數還是 log n 的幾倍，不會變成 n 層。',
      '期望時間和平均情況（average case）講的是兩件事。平均情況是假設「資料是隨機的」，可是資料長什麼樣子不是我們說了算。期望時間的隨機是演算法自己丟的骰子，資料再怎麼刁鑽都一樣。另外，隨機快速排序的答案一定是對的，只有花的時間看運氣，這一類叫 Las Vegas 演算法；也有一類是時間固定、答案有很小的機會出錯，叫 Monte Carlo 演算法。',
    ],
    // 怎麼算：從一顆骰子的期望值，到 3 個數、8 個數的隨機快速排序
    howto: [
      {
        title: '一顆骰子的期望值',
        code: '1 × 1/6 + 2 × 1/6 + 3 × 1/6\n+ 4 × 1/6 + 5 × 1/6 + 6 × 1/6\n= (1 + 2 + 3 + 4 + 5 + 6) / 6\n= 3.5',
        note: '每種結果乘上它的機率，再全部加起來。骰子丟不出 3.5，期望值說的是丟很多次以後的平均，不是某一次會出現的數字。',
      },
      {
        title: '3 個數的隨機快速排序：期望比 8/3 次',
        code: '挑到中間的，機率 1/3：\n  切 3 個比 2 次，兩邊各剩 1 個\n  共 2 次\n挑到最小或最大，機率 2/3：\n  比 2 次，剩 2 個再比 1 次\n  共 3 次\n\n2 × 1/3 + 3 × 2/3 = 8/3 ≈ 2.67',
        note: '最好 2 次、最差 3 次，平均 2.67 次。換成「每次挑第一個」，碰到排好的資料一定是 3 次。',
      },
      {
        title: 'n 個數：把每一種基準的情況平均起來',
        code: '# 0 個、1 個都不用比\ncost = [0, 0]\nfor n in range(2, 9):\n    total = 0\n    for k in range(1, n + 1):\n        total += cost[k - 1]\n        total += cost[n - k]\n    cost.append(n - 1 + total / n)\n\nprint(round(cost[8], 2))   # 16.92',
        note: '切 n 個先比 n − 1 次；基準是第 k 小的話，左邊剩 k − 1 個、右邊剩 n − k 個。k 從 1 到 n 的機率都是 1/n，所以把 n 種情況加起來除以 n。算到 8 個是 16.92 次；解出來的式子是 2(n + 1)(1 + 1/2 + … + 1/n) − 4n。',
      },
      {
        title: '另一種算法：一對一對看會不會被比到',
        code: 'total = 0\nfor i in range(1, 9):\n    for j in range(i + 1, 9):\n        # 第 i 小和第 j 小被比到的機率\n        total += 2 / (j - i + 1)\n\nprint(round(total, 2))     # 16.92',
        note: '第 i 小和第 j 小的兩個數，只有在其中一個當基準、另一個還在同一段的時候才會被比到。看它們和中間夾的那些數，一共 j − i + 1 個：誰最先被挑成基準，機會一樣大；是這兩個其中之一才會比，機率是 2/(j − i + 1)。相鄰的兩個一定會比；8 個裡最小和最大的，只有 2/8 的機會。期望值可以拆開來一對一對加，加起來就是答案。',
      },
      {
        title: '程式只差一行',
        code: 'import random\n\ndef quick_sort(a):\n    if len(a) <= 1:\n        return a\n    # 原本是 pivot = a[0]\n    pivot = random.choice(a)\n    small = [x for x in a if x < pivot]\n    same = [x for x in a if x == pivot]\n    big = [x for x in a if x > pivot]\n    small = quick_sort(small)\n    big = quick_sort(big)\n    return small + same + big',
        note: '把「挑第一個」換成「隨機挑一個」，其他都不用改。排出來的結果每次都一樣、都是對的；不一樣的只有中間切了幾層、比了幾次。',
      },
    ],
    traps: [
      { wrong: '隨機挑基準以後，就不會再有 n² 的情況', right: '還是有，只是要靠運氣很差，不是靠資料很壞。8 個數要每一次都剛好挑到那一段最小或最大的，機率大約千分之三；100 個數的時候，這個機率小到可以當成不會發生。' },
      { wrong: '期望時間就是「資料是隨機的時候」的平均時間', right: '那是平均情況。期望時間裡的隨機是演算法自己丟的骰子：同一份資料跑很多次取平均。所以它對每一份資料都成立，包括別人故意準備的。' },
      { wrong: '用了隨機，排出來的答案也有可能是錯的', right: '隨機快速排序的答案一定對，骰子只影響花多久。答案可能出錯的是另一類隨機化演算法（Monte Carlo），用它的時候會把出錯的機率壓到很小。' },
      { wrong: '期望比 16.92 次，所以每次大概都是 17 次', right: '那是平均。8 個數最少比 13 次、最多 28 次，單獨一次落在哪裡都有可能；跑的次數越多，平均才會越靠近 16.92。' },
      { wrong: '不要挑第一個，改成每次都挑中間那一個就安全了', right: '排好的資料是不怕了，但「挑中間」還是固定的規則，知道規則的人照樣準備得出一份讓它每次都切得很歪的資料。要讓人沒辦法準備，只能讓他猜不到。' },
      { wrong: '電腦丟的骰子是真的亂', right: '多半是照公式算出來的，叫偽亂數（pseudo-random）：從一個叫種子的數開始算，種子一樣，丟出來的順序就一樣。這一頁的沙盒按「重來」之後，骰子的順序也會跟上次一樣。要防別人算計的時候，種子得用對方猜不到的東西。' },
    ],
    // 實作：隨機挑基準的快速排序。每次執行挑到的基準都不一樣，排出來的結果都一樣
    code: {
      c: "#include <stdio.h>\n#include <stdlib.h>\n#include <time.h>\n\nvoid swap(int a[], int i, int j) {\n    int t = a[i];\n    a[i] = a[j];\n    a[j] = t;\n}\n\n// 把 a[lo..hi] 排好\nvoid quick_sort(int a[], int lo, int hi) {\n    if (lo >= hi) {\n        return;\n    }\n    // 丟骰子挑基準，先換到最前面\n    swap(a, lo, lo + rand() % (hi - lo + 1));\n    int pivot = a[lo];\n    int last = lo;                       // a[lo+1..last] 都比基準小\n    for (int i = lo + 1; i <= hi; i++) {\n        if (a[i] < pivot) {\n            last += 1;\n            swap(a, last, i);\n        }\n    }\n    swap(a, lo, last);                   // 基準放到它的位置\n    quick_sort(a, lo, last - 1);\n    quick_sort(a, last + 1, hi);\n}\n\nint main(void) {\n    srand((unsigned)time(NULL));         // 每次執行，骰子的順序都不一樣\n    int a[] = {5, 2, 8, 1, 7, 3, 6, 4};\n    quick_sort(a, 0, 7);\n    for (int i = 0; i < 8; i++) {\n        printf(\"%s%d\", i ? \" \" : \"\", a[i]);\n    }\n    printf(\"\\n\");\n    return 0;\n}\n",
      cpp: "#include <iostream>\n#include <random>\n#include <utility>\n#include <vector>\n\nstd::mt19937 dice(std::random_device{}());   // 每次執行，骰子的順序都不一樣\n\n// 把 a[lo..hi] 排好\nvoid quick_sort(std::vector<int>& a, int lo, int hi) {\n    if (lo >= hi) {\n        return;\n    }\n    // 丟骰子挑基準，先換到最前面\n    std::uniform_int_distribution<int> pick(lo, hi);\n    std::swap(a[lo], a[pick(dice)]);\n    int pivot = a[lo];\n    int last = lo;                       // a[lo+1..last] 都比基準小\n    for (int i = lo + 1; i <= hi; i++) {\n        if (a[i] < pivot) {\n            last += 1;\n            std::swap(a[last], a[i]);\n        }\n    }\n    std::swap(a[lo], a[last]);           // 基準放到它的位置\n    quick_sort(a, lo, last - 1);\n    quick_sort(a, last + 1, hi);\n}\n\nint main() {\n    std::vector<int> a = {5, 2, 8, 1, 7, 3, 6, 4};\n    quick_sort(a, 0, (int)a.size() - 1);\n    for (size_t i = 0; i < a.size(); i++) {\n        std::cout << (i ? \" \" : \"\") << a[i];\n    }\n    std::cout << \"\\n\";\n    return 0;\n}\n",
      java: "import java.util.Random;\n\npublic class Main {\n    static Random dice = new Random();   // 每次執行，骰子的順序都不一樣\n\n    static void swap(int[] a, int i, int j) {\n        int t = a[i];\n        a[i] = a[j];\n        a[j] = t;\n    }\n\n    // 把 a[lo..hi] 排好\n    static void quickSort(int[] a, int lo, int hi) {\n        if (lo >= hi) {\n            return;\n        }\n        // 丟骰子挑基準，先換到最前面\n        swap(a, lo, lo + dice.nextInt(hi - lo + 1));\n        int pivot = a[lo];\n        int last = lo;                   // a[lo+1..last] 都比基準小\n        for (int i = lo + 1; i <= hi; i++) {\n            if (a[i] < pivot) {\n                last += 1;\n                swap(a, last, i);\n            }\n        }\n        swap(a, lo, last);               // 基準放到它的位置\n        quickSort(a, lo, last - 1);\n        quickSort(a, last + 1, hi);\n    }\n\n    public static void main(String[] args) {\n        int[] a = {5, 2, 8, 1, 7, 3, 6, 4};\n        quickSort(a, 0, a.length - 1);\n        StringBuilder line = new StringBuilder();\n        for (int i = 0; i < a.length; i++) {\n            line.append(i > 0 ? \" \" : \"\").append(a[i]);\n        }\n        System.out.println(line);\n    }\n}\n",
      python: "import random\n\n\ndef quick_sort(a, lo, hi):               # 把 a[lo..hi] 排好\n    if lo >= hi:\n        return\n    pick = random.randint(lo, hi)        # 丟骰子挑基準，先換到最前面\n    a[lo], a[pick] = a[pick], a[lo]\n    pivot = a[lo]\n    last = lo                            # a[lo+1..last] 都比基準小\n    for i in range(lo + 1, hi + 1):\n        if a[i] < pivot:\n            last += 1\n            a[last], a[i] = a[i], a[last]\n    a[lo], a[last] = a[last], a[lo]      # 基準放到它的位置\n    quick_sort(a, lo, last - 1)\n    quick_sort(a, last + 1, hi)\n\n\na = [5, 2, 8, 1, 7, 3, 6, 4]\nquick_sort(a, 0, len(a) - 1)\nprint(*a)\n",
      output: "1 2 3 4 5 6 7 8",
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: "程式運行追蹤",
        prompt: "排好的 6 個數、每次都挑第一個當基準：切 n 個要比 n − 1 次，切完另一邊還剩 n − 1 個。下面這段程式印出什麼？",
        code: {
          c: "int compares = 0;\nint n = 6;\nwhile (n > 1) {\n    compares += n - 1;\n    n -= 1;\n}\nprintf(\"%d\\n\", compares);",
          cpp: "int compares = 0;\nint n = 6;\nwhile (n > 1) {\n    compares += n - 1;\n    n -= 1;\n}\nstd::cout << compares << \"\\n\";",
          java: "int compares = 0;\nint n = 6;\nwhile (n > 1) {\n    compares += n - 1;\n    n -= 1;\n}\nSystem.out.println(compares);",
          python: "compares = 0\nn = 6\nwhile n > 1:\n    compares += n - 1\n    n -= 1\nprint(compares)",
        },
        options: ["5", "8", "15", "36"],
        answer: 2,
        why: "基準永遠是最小的，每次只少 1 個：5 + 4 + 3 + 2 + 1 = 15 次。5 是只算了第一次切；8 是每次都剛好切在中間的最好情況（5 + 2 + 1）；36 是 6 × 6，方向對了但多算了，正確是 6 × 5 ÷ 2。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int compares = 0;\n    int n = 6;\n    while (n > 1) {\n        compares += n - 1;\n        n -= 1;\n    }\n    printf(\"%d\\n\", compares);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int compares = 0;\n    int n = 6;\n    while (n > 1) {\n        compares += n - 1;\n        n -= 1;\n    }\n    std::cout << compares << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int compares = 0;\n        int n = 6;\n        while (n > 1) {\n            compares += n - 1;\n            n -= 1;\n        }\n        System.out.println(compares);\n    }\n}\n",
          python: "compares = 0\nn = 6\nwhile n > 1:\n    compares += n - 1\n    n -= 1\nprint(compares)\n",
        },
        output: "15",
      },
      {
        kind: "程式填空",
        prompt: "丟一顆骰子，要算點數的期望值。____ 要填什麼？",
        code: {
          c: "double total = 0;\nfor (int face = 1; face <= 6; face++) {\n    total += ____;\n}\nprintf(\"%.1f\\n\", total / 6);",
          cpp: "double total = 0;\nfor (int face = 1; face <= 6; face++) {\n    total += ____;\n}\nstd::cout << total / 6 << \"\\n\";",
          java: "double total = 0;\nfor (int face = 1; face <= 6; face++) {\n    total += ____;\n}\nSystem.out.println(total / 6);",
          python: "total = 0\nfor face in range(1, 7):\n    total += ____\nprint(total / 6)",
        },
        options: ["1", "6", "face", "face * 6"],
        answer: 2,
        why: "期望值是每種結果乘上它的機率再加起來。六種點數的機率都是 1/6，所以先把點數 face 加起來、最後除以 6，得到 3.5。填 1 是在數有幾種結果，除以 6 得到 1；填 6 每次都加最大的點數，得到 6；填 face * 6 等於沒有除，得到 21。",
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    double total = 0;\n    for (int face = 1; face <= 6; face++) {\n        int ____ = face;\n        total += ____;\n    }\n    printf(\"%.1f\\n\", total / 6);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    double total = 0;\n    for (int face = 1; face <= 6; face++) {\n        int ____ = face;\n        total += ____;\n    }\n    std::cout << total / 6 << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        double total = 0;\n        for (int face = 1; face <= 6; face++) {\n            int ____ = face;\n            total += ____;\n        }\n        System.out.println(total / 6);\n    }\n}\n",
          python: "total = 0\nfor face in range(1, 7):\n    ____ = face\n    total += ____\nprint(total / 6)\n",
        },
        output: "3.5",
      },
      {
        kind: "程式效能分析",
        prompt: "3 個數的隨機快速排序：pivot 是基準排第幾小，三種的機會一樣大。cost 是那一種情況比了幾次。下面這段程式把三種情況加起來，印出多少？",
        code: {
          c: "int total = 0;\nfor (int pivot = 1; pivot <= 3; pivot++) {\n    int left = pivot - 1;\n    int right = 3 - pivot;\n    int cost = 2;\n    if (left == 2 || right == 2) {\n        cost += 1;\n    }\n    total += cost;\n}\nprintf(\"%d\\n\", total);",
          cpp: "int total = 0;\nfor (int pivot = 1; pivot <= 3; pivot++) {\n    int left = pivot - 1;\n    int right = 3 - pivot;\n    int cost = 2;\n    if (left == 2 || right == 2) {\n        cost += 1;\n    }\n    total += cost;\n}\nstd::cout << total << \"\\n\";",
          java: "int total = 0;\nfor (int pivot = 1; pivot <= 3; pivot++) {\n    int left = pivot - 1;\n    int right = 3 - pivot;\n    int cost = 2;\n    if (left == 2 || right == 2) {\n        cost += 1;\n    }\n    total += cost;\n}\nSystem.out.println(total);",
          python: "total = 0\nfor pivot in range(1, 4):\n    left = pivot - 1\n    right = 3 - pivot\n    cost = 2\n    if left == 2 or right == 2:\n        cost += 1\n    total += cost\nprint(total)",
        },
        options: ["3", "6", "8", "9"],
        answer: 2,
        why: "基準是最小或最大的時候，切 3 個比 2 次，另一邊剩 2 個再比 1 次，共 3 次；基準是中間的，兩邊各剩 1 個，只要 2 次。3 + 2 + 3 = 8，除以 3 就是期望值 8/3，大約 2.67 次。6 是每種都只算切的那 2 次；9 是每種都當成最差的 3 次；3 是只看了一種情況。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int total = 0;\n    for (int pivot = 1; pivot <= 3; pivot++) {\n        int left = pivot - 1;\n        int right = 3 - pivot;\n        int cost = 2;\n        if (left == 2 || right == 2) {\n            cost += 1;\n        }\n        total += cost;\n    }\n    printf(\"%d\\n\", total);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int total = 0;\n    for (int pivot = 1; pivot <= 3; pivot++) {\n        int left = pivot - 1;\n        int right = 3 - pivot;\n        int cost = 2;\n        if (left == 2 || right == 2) {\n            cost += 1;\n        }\n        total += cost;\n    }\n    std::cout << total << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int total = 0;\n        for (int pivot = 1; pivot <= 3; pivot++) {\n            int left = pivot - 1;\n            int right = 3 - pivot;\n            int cost = 2;\n            if (left == 2 || right == 2) {\n                cost += 1;\n            }\n            total += cost;\n        }\n        System.out.println(total);\n    }\n}\n",
          python: "total = 0\nfor pivot in range(1, 4):\n    left = pivot - 1\n    right = 3 - pivot\n    cost = 2\n    if left == 2 or right == 2:\n        cost += 1\n    total += cost\nprint(total)\n",
        },
        output: "8",
      },
    ],
    // 沙盒：有人準備了一份排好的 1～8。兩顆鈕各跑一次快速排序：每次挑第一個、丟骰子挑；記下比了幾次，丟骰子的另外算平均
    sandbox: {
      ops: [{ op: 'first', label: '每次挑第一個' }, { op: 'dice', label: '丟骰子挑' }],
      init() { return { mode: null, rows: [], comps: 0, seed: SEED, rolls: 0, total: 0, error: null }; },
      apply(s, op) {
        const run = sortRun(op, s.seed);
        const dice = op === 'dice';
        return { mode: op, rows: run.rows, comps: run.comps, seed: run.seed, rolls: s.rolls + (dice ? 1 : 0), total: s.total + (dice ? run.comps : 0), error: null };
      },
      label(op, { comps, rolls, total, rows }) {
        if (op === 'first') return `每次挑第一個：基準依序是 1、2、3、4、5、6、7，比了 ${comps} 次`;
        return `丟骰子挑（第 ${rolls} 次）：第一個基準抽到 ${rows[0][0].pivot}，比了 ${comps} 次；丟了 ${rolls} 次，平均 ${(total / rolls).toFixed(1)} 次`;
      },
      sortRun, expected, size: N,
    },
    // 一列是一層：還沒就位的每一段畫成一排格子，這一層挑到的基準上黃色；基準就位以後，下一層只剩它左右兩邊。層數越多，比的次數越多
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, { mode, rows, comps }, { sandbox = false } = {}) {
      const cellW = sandbox ? 36 : 30, cellH = 20, top = 24, left = 6, w = left + N * cellW + 6;
      const hgt = top + (N - 1) * cellH + 28;
      const s = svgEl(w, hgt); const rc = rough.svg(s);
      const start = (y, text, size) => svgText(s, 4, y, text, size).setAttribute('text-anchor', 'start');
      const cell = (row, v, fill, seed) => {
        const x = left + (v - 1) * cellW, y = top + row * cellH;
        s.append(rc.rectangle(x + 1, y + 1, cellW - 2, cellH - 2, { stroke: INK, fill, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', seed }));
        svgText(s, x + cellW / 2, y + cellH / 2, String(v), 11);
      };
      if (!mode) {
        start(12, '有人準備了一份排好的資料', 13);
        for (let v = 1; v <= N; v++) cell(0, v, FILL, 30 + v);
        start(hgt - 12, '用哪一種方法挑基準？', 12);
        return s;
      }
      start(12, `${MODES[mode]}當基準`, 13);
      rows.forEach((row, i) => row.forEach(({ lo, hi, pivot }) => {
        for (let v = lo; v <= hi; v++) cell(i, v, v === pivot ? NEW : FILL, 30 + i * N + v);
      }));
      start(hgt - 12, `切了 ${rows.length} 層，比了 ${comps} 次`, 12);
      return s;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'randomized', page);
})(typeof window !== 'undefined' ? window : globalThis);
