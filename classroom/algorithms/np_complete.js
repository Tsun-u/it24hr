// classroom/algorithms/np_complete.js — 演算法進階篇「NP 完全」這一頁：講義內容、沙盒（拔河分隊：檢查一種分法、從頭找分法、多兩個人）、畫圖（寫法見 classroom-handout skill）
(function (root) {
  // 拔河分隊：能不能把這些人分成總重一樣的兩隊？體重挑過，取前 4、6、8、10 個人的時候都剛好只有一種分法
  const WEIGHTS = [81, 94, 44, 57, 48, 66, 45, 87, 74, 84];
  const START = 4, MAX = WEIGHTS.length;
  const sum = (xs) => xs.reduce((a, b) => a + b, 0);
  // 第一個人固定在左隊，其他人各有左右兩種選擇
  const waysFor = (n) => 2 ** (n - 1);
  // 第 k 種分法（從 0 數）的左隊：k 的第 i 個位元是 1，第 i + 1 個人就在左隊
  const leftOf = (n, k) => WEIGHTS.slice(0, n).filter((w, i) => i === 0 || (k >> (i - 1)) & 1);
  // 從第 1 種分法開始試，回傳第幾種分得平、兩隊各是誰
  function search(n) {
    const people = WEIGHTS.slice(0, n), total = sum(people);
    for (let k = 0; k < waysFor(n); k++) {
      const left = leftOf(n, k);
      if (sum(left) * 2 === total) return { tried: k + 1, left, right: people.filter(w => !left.includes(w)), half: total / 2 };
    }
    return null;
  }
  // 每秒試一百萬種分法，n 個人最差要試多久（秒）
  const secondsFor = (n) => waysFor(n) / 1e6;

  const page = {
    layout: 'concept',
    analogy: '朋友傳來一題數獨，說他解了一個小時。你拿他的答案來檢查：每一行、每一列、每個九宮格的 1 到 9 有沒有重複，兩分鐘就看完了。檢查這麼快，為什麼解題要那麼久？會不會其實有一種很快的解法，只是還沒有人想到？這個問題有人懸賞一百萬美元，到現在還沒有人領走。',
    // 複習：估快慢的方法、把所有可能都試過的回溯；quote 是這頁的核心想法
    review: [
      { text: '時間複雜度那一頁教過怎麼估一個方法的快慢：資料變成兩倍，O(n) 的方法花兩倍時間，O(n²) 花四倍。這些都算快，因為資料再大，時間也只是照固定的倍數長大。', see: 'ds/complexity' },
      { text: '回溯法那一頁教過最老實的做法：把所有可能一個一個試。它一定找得到答案，可是每多一樣東西，可能的組合就多一倍。', see: 'backtracking' },
      '這一路學下來的排序、最短路徑、最大流，都有人找到聰明的方法，不用全部試。很自然會以為：只要夠聰明，每一題都找得到。',
      { quote: '找出答案，和檢查別人給的答案，是兩件事。有一大群題目，檢查很快，找卻沒有人知道快的方法。' },
    ],
    // 分格圖：4 個人、6 個人、8 個人各從頭找一次，最後檢查 8 個人的那個分法
    frames: ['search', 'add', 'search', 'add', 'search', 'check'],
    summary: '答案檢查得快的題目叫 NP，解得快的叫 P。兩邊是不是同一群，就是那一百萬美元的問題，目前沒有人知道。但有一件事是確定的：數獨、排課表、裝背包、找最短的拜訪路線，這一大群題目可以互相改寫，只要其中一題找到快的解法，整群都跟著解決，它們叫 NP 完全。幾十年來全世界最聰明的人都沒找到，所以遇到這一群的題目，不用怪自己想不出又快又完美的解法：資料小就老實地全部試、資料大就改找夠好的答案、或是看看手上的題目有沒有比較好解的特殊條件。下次卡在一題很久的時候，可以先問一句：這題是真的難，還是我還沒想到？',
    concept: [
      '先把題目問成「是或不是」：這題數獨有沒有解？這些人能不能分成一樣重的兩隊？這種題目叫判定問題（decision problem）。下面講的分類，都是在分判定問題。',
      { text: '解得快的題目放在一起，叫 P。「快」的意思是多項式時間（polynomial time）：資料有 n 筆，步數不超過 n 的某個固定次方，像 n、n²、n³。排序、最短路徑、最大流都在 P 裡。', see: ['ds/sorting', 'ds/shortest_path', 'max_flow'] },
      '檢查得快的題目放在一起，叫 NP：答案是「是」的時候，只要有人把證據拿出來（填好的數獨、分好的兩隊），就能在多項式時間裡確認它是對的。P 裡的題目都在 NP 裡，因為自己解得出來，當然也檢查得了。',
      '圖解是拔河分隊。檢查一種分法，只要把兩隊的體重各加一次；人多一個，就多看一個數字。從頭找就不一樣了：每個人不是左隊就是右隊，人多一個，分法就多一倍。',
      '歸約（reduction）是把一題改寫成另一題：如果甲題的每一份資料都能很快改寫成乙題的資料，而且兩邊的答案一樣，那會解乙題的人就會解甲題。所以乙題至少跟甲題一樣難。',
      'NP 裡有一群最難的題目：NP 裡的每一題都能改寫成它。這一群叫 NP 完全（NP-complete）。1971 年 Stephen Cook 證明了第一個（一串邏輯條件能不能同時成立，叫 SAT），隔年 Richard Karp 一口氣列出 21 個。現在知道的有幾千個，推廣到任意大小的數獨、拔河分隊、背包、排課表都在裡面。它們其中一題找到多項式時間的解法，NP 裡所有的題目就都有了。',
      '至少跟 NP 完全一樣難、但不一定在 NP 裡的題目，叫 NP 困難（NP-hard）。「找出最短的拜訪路線」是 NP 困難；把它問成「有沒有一條不超過 100 公里的路線」，就是 NP 完全。平常說排課表、裝背包、拜訪路線是 NP 完全，指的都是這種問成「是或不是」的版本。',
      'P 和 NP 是不是同一群，叫 P 對 NP 問題，是電腦科學最有名的未解問題。2000 年克雷數學研究所把它列進七個千禧年大獎難題，每題懸賞一百萬美元。大多數人相信兩邊不一樣，可是到現在沒有人能證明。',
    ],
    uses: [
      '認出題目：排課表、排班、把貨物裝進最少的箱子、送貨路線，這些工作上常見的需求都是 NP 完全或 NP 困難。先認出來，就不會花好幾個星期去找一個可能不存在的完美解法。',
      { text: '資料小的時候全部試：十幾二十樣東西，回溯加上剪枝，電腦算得完。', see: 'backtracking' },
      { text: '資料大的時候改找夠好的答案：用貪心法、或是從一個答案開始一點一點改好。答案不保證最好，可是幾秒鐘就有，地圖導航和物流排車都是這樣做的。', see: 'greedy' },
      { text: '看看有沒有特殊條件：體重、價錢是不大的整數的時候，背包問題那一頁的動態規劃就能解。', see: 'knapsack' },
      '保護密碼：網路加密靠的也是「知道答案的人檢查很快，不知道的人要試到天荒地老」。它用的題目目前不知道是不是 NP 完全，但想法是同一個。',
    ],
    // 怎麼算：分法的數量怎麼長大、檢查要看幾個數字、電腦變快有沒有用、把一題改寫成另一題
    howto: [
      {
        title: '人多一個，分法多一倍',
        code: `4 個人：2 × 2 × 2 = ${waysFor(4)} 種
6 個人：${waysFor(6)} 種
10 個人：${waysFor(10)} 種
20 個人：${waysFor(20)} 種
n 個人：2ⁿ⁻¹ 種`,
        note: '第一個人固定在左隊（兩隊對調算同一種），其他每個人各有兩種選擇。這是指數成長，寫成 O(2ⁿ)。',
      },
      {
        title: '檢查只要把每個數字看一次',
        code: `10 個人：看 10 個數字
20 個人：看 20 個數字
n 個人：看 n 個數字`,
        note: '把左隊加起來、右隊加起來，比一下一不一樣。這是 O(n)，人再多也很快。',
      },
      {
        title: '每秒試一百萬種，要試多久',
        code: `20 個人：${waysFor(20)} 種，不到 1 秒
40 個人：2³⁹ 種，大約 ${(secondsFor(40) / 86400).toFixed(1)} 天
60 個人：2⁵⁹ 種，大約 ${Math.round(secondsFor(60) / 86400 / 365.25 / 1000) * 1000} 年`,
        note: '這是最差的情況：試到最後一種才找到，或是根本分不平。人數只變成 3 倍，時間從不到 1 秒變成一萬八千年。',
      },
      {
        title: '電腦快一千倍，能多處理幾個人',
        code: `2¹⁰ = 1024
快 1000 倍，大約多 10 個人
快 100 萬倍，大約多 20 個人`,
        note: '每多一個人就要多一倍的時間，所以快一千倍只夠多 10 個人。指數成長的題目，換更快的電腦幫不上什麼忙。',
      },
      {
        title: '把拔河分隊改寫成「湊數字」',
        code: `拔河分隊：81、94、44、57
  能分成一樣重的兩隊嗎？
  總重 ${sum(WEIGHTS.slice(0, 4))}，一隊要 ${sum(WEIGHTS.slice(0, 4)) / 2}
湊數字：81、94、44、57
  挑幾個剛好加起來是 ${sum(WEIGHTS.slice(0, 4)) / 2} 嗎？`,
        note: '挑出來的那幾個人就是其中一隊。兩題的答案一定一樣，改寫只要把總重加起來除以 2。所以會解「湊數字」的人就會解拔河分隊，這就是歸約。',
      },
    ],
    traps: [
      { wrong: 'NP 是「不是多項式」（non-polynomial）的縮寫', right: 'NP 是 nondeterministic polynomial，意思是答案可以在多項式時間裡檢查。P 的題目也都在 NP 裡，所以 NP 不等於「很難」。' },
      { wrong: 'NP 完全的題目解不出來', right: '解得出來，全部試一遍就有答案，只是目前沒有人知道多項式時間的方法。資料小的時候，全部試完全沒問題：10 個人的拔河分隊只有 512 種分法。' },
      { wrong: '已經證明 NP 完全的題目沒有快的解法', right: '沒有人證明過。能證明的話，P 對 NP 問題就解決了。現在只知道很多人找了五十幾年都沒找到。' },
      { wrong: '很難的題目都是 NP 完全', right: '有些題目比 NP 完全更難，連答案都沒辦法很快檢查。也有些題目看起來很難，其實在 P 裡：判斷一個很大的數是不是質數，2002 年才有人找到多項式時間的方法。' },
      { wrong: '換一台更快的電腦就解決了', right: '指數成長的題目，電腦快一千倍只夠多處理 10 個人。資料大的時候要換方法，不是換電腦。' },
      { wrong: '題目是 NP 完全，所以每一份資料都很難', right: '說的是最差的情況。很多實際的資料有規律、很好解；數字是不大的整數的時候，還可以用動態規劃。', see: 'knapsack' },
      { wrong: '說數獨是 NP 完全，指的是報紙上那種 9 × 9 的', right: '指的是推廣以後的數獨：盤面可以是 16 × 16、25 × 25，一直變大。大小固定在 9 × 9 的題目只有有限多種，談不上資料變大以後怎麼樣；它難，是對人來說難。' },
    ],
    // 實作：balanced 檢查一種分法，search 一種一種試。印出前 4、6、8、10 個人各試到第幾種才分得平，跟沙盒的數字一樣
    code: {
      c: "#include <stdio.h>\n\nint weights[] = {81, 94, 44, 57, 48, 66, 45, 87, 74, 84};\n\n// 檢查一種分法：left[i] 是 1 代表第 i 個人在左隊。兩隊一樣重回傳 1\nint balanced(int n, const int left[]) {\n    int left_sum = 0, right_sum = 0;\n    for (int i = 0; i < n; i++) {\n        if (left[i] == 1) {\n            left_sum += weights[i];\n        } else {\n            right_sum += weights[i];\n        }\n    }\n    return left_sum == right_sum;\n}\n\n// 前 n 個人從第 1 種分法開始試，回傳第幾種分得平（都分不平回傳 0）\nint search(int n) {\n    int ways = 1 << (n - 1);                 // 第一個人固定在左隊，其他人各有兩種選擇\n    for (int k = 0; k < ways; k++) {\n        int left[10] = {1};\n        for (int i = 1; i < n; i++) {\n            left[i] = (k >> (i - 1)) & 1;    // k 的每個位元決定一個人去哪一隊\n        }\n        if (balanced(n, left)) {\n            return k + 1;\n        }\n    }\n    return 0;\n}\n\nint main(void) {\n    printf(\"%d %d %d %d\\n\", search(4), search(6), search(8), search(10));\n    return 0;\n}\n",
      cpp: "#include <iostream>\n#include <vector>\n\nconst std::vector<int> weights = {81, 94, 44, 57, 48, 66, 45, 87, 74, 84};\n\n// 檢查一種分法：left[i] 是 1 代表第 i 個人在左隊。兩隊一樣重回傳 true\nbool balanced(int n, const std::vector<int>& left) {\n    int left_sum = 0, right_sum = 0;\n    for (int i = 0; i < n; i++) {\n        if (left[i] == 1) {\n            left_sum += weights[i];\n        } else {\n            right_sum += weights[i];\n        }\n    }\n    return left_sum == right_sum;\n}\n\n// 前 n 個人從第 1 種分法開始試，回傳第幾種分得平（都分不平回傳 0）\nint search(int n) {\n    int ways = 1 << (n - 1);                 // 第一個人固定在左隊，其他人各有兩種選擇\n    for (int k = 0; k < ways; k++) {\n        std::vector<int> left(n, 1);\n        for (int i = 1; i < n; i++) {\n            left[i] = (k >> (i - 1)) & 1;    // k 的每個位元決定一個人去哪一隊\n        }\n        if (balanced(n, left)) {\n            return k + 1;\n        }\n    }\n    return 0;\n}\n\nint main() {\n    std::cout << search(4) << \" \" << search(6) << \" \" << search(8) << \" \" << search(10) << \"\\n\";\n    return 0;\n}\n",
      java: "public class Main {\n    static int[] weights = {81, 94, 44, 57, 48, 66, 45, 87, 74, 84};\n\n    // 檢查一種分法：left[i] 是 1 代表第 i 個人在左隊。兩隊一樣重回傳 true\n    static boolean balanced(int n, int[] left) {\n        int leftSum = 0, rightSum = 0;\n        for (int i = 0; i < n; i++) {\n            if (left[i] == 1) {\n                leftSum += weights[i];\n            } else {\n                rightSum += weights[i];\n            }\n        }\n        return leftSum == rightSum;\n    }\n\n    // 前 n 個人從第 1 種分法開始試，回傳第幾種分得平（都分不平回傳 0）\n    static int search(int n) {\n        int ways = 1 << (n - 1);             // 第一個人固定在左隊，其他人各有兩種選擇\n        for (int k = 0; k < ways; k++) {\n            int[] left = new int[n];\n            left[0] = 1;\n            for (int i = 1; i < n; i++) {\n                left[i] = (k >> (i - 1)) & 1;    // k 的每個位元決定一個人去哪一隊\n            }\n            if (balanced(n, left)) {\n                return k + 1;\n            }\n        }\n        return 0;\n    }\n\n    public static void main(String[] args) {\n        System.out.println(search(4) + \" \" + search(6) + \" \" + search(8) + \" \" + search(10));\n    }\n}\n",
      python: "weights = [81, 94, 44, 57, 48, 66, 45, 87, 74, 84]\n\n\ndef balanced(n, left):\n    # 檢查一種分法：left[i] 是 1 代表第 i 個人在左隊。兩隊一樣重回傳 True\n    left_sum = 0\n    right_sum = 0\n    for i in range(n):\n        if left[i] == 1:\n            left_sum += weights[i]\n        else:\n            right_sum += weights[i]\n    return left_sum == right_sum\n\n\ndef search(n):\n    # 前 n 個人從第 1 種分法開始試，回傳第幾種分得平（都分不平回傳 0）\n    ways = 1 << (n - 1)                      # 第一個人固定在左隊，其他人各有兩種選擇\n    for k in range(ways):\n        left = [1] * n\n        for i in range(1, n):\n            left[i] = (k >> (i - 1)) & 1     # k 的每個位元決定一個人去哪一隊\n        if balanced(n, left):\n            return k + 1\n    return 0\n\n\nprint(search(4), search(6), search(8), search(10))\n",
      output: "5 25 105 391",
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: "程式運行追蹤",
        prompt: "四個人的體重是 81、94、44、57，left 標出誰在左隊（1 是左隊）。下面這段程式檢查這個分法，它印出什麼？",
        code: {
          c: "int weights[] = {81, 94, 44, 57};\nint left[] = {1, 0, 0, 1};\nint left_sum = 0;\nint right_sum = 0;\nfor (int i = 0; i < 4; i++) {\n    if (left[i] == 1) {\n        left_sum += weights[i];\n    } else {\n        right_sum += weights[i];\n    }\n}\nprintf(\"%d %d\\n\", left_sum, right_sum);",
          cpp: "int weights[] = {81, 94, 44, 57};\nint left[] = {1, 0, 0, 1};\nint left_sum = 0;\nint right_sum = 0;\nfor (int i = 0; i < 4; i++) {\n    if (left[i] == 1) {\n        left_sum += weights[i];\n    } else {\n        right_sum += weights[i];\n    }\n}\nstd::cout << left_sum << \" \" << right_sum << \"\\n\";",
          java: "int[] weights = {81, 94, 44, 57};\nint[] left = {1, 0, 0, 1};\nint leftSum = 0;\nint rightSum = 0;\nfor (int i = 0; i < 4; i++) {\n    if (left[i] == 1) {\n        leftSum += weights[i];\n    } else {\n        rightSum += weights[i];\n    }\n}\nSystem.out.println(leftSum + \" \" + rightSum);",
          python: "weights = [81, 94, 44, 57]\nleft = [1, 0, 0, 1]\nleft_sum = 0\nright_sum = 0\nfor i in range(4):\n    if left[i] == 1:\n        left_sum += weights[i]\n    else:\n        right_sum += weights[i]\nprint(left_sum, right_sum)",
        },
        options: ["138 138", "125 151", "175 101", "276 0"],
        answer: 0,
        why: "left 是 1、0、0、1，左隊是第一個和第四個人：81 + 57 = 138；右隊是中間兩個：94 + 44 = 138，兩隊一樣重。整段只把四個數字各看了一次。125 151 是把第一個和第三個人當成左隊；175 101 是把前兩個人當成左隊；276 0 是把所有人都加到左隊，沒有看 left。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int weights[] = {81, 94, 44, 57};\n    int left[] = {1, 0, 0, 1};\n    int left_sum = 0;\n    int right_sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (left[i] == 1) {\n            left_sum += weights[i];\n        } else {\n            right_sum += weights[i];\n        }\n    }\n    printf(\"%d %d\\n\", left_sum, right_sum);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int weights[] = {81, 94, 44, 57};\n    int left[] = {1, 0, 0, 1};\n    int left_sum = 0;\n    int right_sum = 0;\n    for (int i = 0; i < 4; i++) {\n        if (left[i] == 1) {\n            left_sum += weights[i];\n        } else {\n            right_sum += weights[i];\n        }\n    }\n    std::cout << left_sum << \" \" << right_sum << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int[] weights = {81, 94, 44, 57};\n        int[] left = {1, 0, 0, 1};\n        int leftSum = 0;\n        int rightSum = 0;\n        for (int i = 0; i < 4; i++) {\n            if (left[i] == 1) {\n                leftSum += weights[i];\n            } else {\n                rightSum += weights[i];\n            }\n        }\n        System.out.println(leftSum + \" \" + rightSum);\n    }\n}\n",
          python: "weights = [81, 94, 44, 57]\nleft = [1, 0, 0, 1]\nleft_sum = 0\nright_sum = 0\nfor i in range(4):\n    if left[i] == 1:\n        left_sum += weights[i]\n    else:\n        right_sum += weights[i]\nprint(left_sum, right_sum)\n",
        },
        output: "138 138",
      },
      {
        kind: "程式填空",
        prompt: "第一個人固定在左隊，從第 2 個人到第 10 個人各有左隊、右隊兩種選擇。要算出一共有幾種分法，____ 要填什麼？",
        code: {
          c: "int ways = 1;\nfor (int person = 2; person <= 10; person++) {\n    ways = ____;\n}\nprintf(\"%d\\n\", ways);",
          cpp: "int ways = 1;\nfor (int person = 2; person <= 10; person++) {\n    ways = ____;\n}\nstd::cout << ways << \"\\n\";",
          java: "int ways = 1;\nfor (int person = 2; person <= 10; person++) {\n    ways = ____;\n}\nSystem.out.println(ways);",
          python: "ways = 1\nfor person in range(2, 11):\n    ways = ____\nprint(ways)",
        },
        options: ["ways + 1", "ways + 2", "ways * 2", "ways * ways"],
        answer: 2,
        why: "每多一個人，原本的每一種分法都再分成「他去左隊」和「他去右隊」兩種，所以是乘以 2。9 個人各選一次，2 連乘 9 次是 512。填 ways + 1 得到 10、ways + 2 得到 19，都是以為多一個人只多出一兩種；填 ways * ways 的話 1 乘 1 永遠是 1。",
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int ways = 1;\n    for (int person = 2; person <= 10; person++) {\n        int ____ = ways * 2;\n        ways = ____;\n    }\n    printf(\"%d\\n\", ways);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int ways = 1;\n    for (int person = 2; person <= 10; person++) {\n        int ____ = ways * 2;\n        ways = ____;\n    }\n    std::cout << ways << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int ways = 1;\n        for (int person = 2; person <= 10; person++) {\n            int ____ = ways * 2;\n            ways = ____;\n        }\n        System.out.println(ways);\n    }\n}\n",
          python: "ways = 1\nfor person in range(2, 11):\n    ____ = ways * 2\n    ways = ____\nprint(ways)\n",
        },
        output: "512",
      },
      {
        kind: "程式效能分析",
        prompt: "11 個人怎麼分都分不平的時候，要把每一種分法都試過才敢說「分不平」。下面的迴圈數了要試幾種，它印出什麼？",
        code: {
          c: "int n = 11;\nint tried = 0;\nfor (int k = 0; k < (1 << (n - 1)); k++) {\n    tried += 1;\n}\nprintf(\"%d\\n\", tried);",
          cpp: "int n = 11;\nint tried = 0;\nfor (int k = 0; k < (1 << (n - 1)); k++) {\n    tried += 1;\n}\nstd::cout << tried << \"\\n\";",
          java: "int n = 11;\nint tried = 0;\nfor (int k = 0; k < (1 << (n - 1)); k++) {\n    tried += 1;\n}\nSystem.out.println(tried);",
          python: "n = 11\ntried = 0\nfor k in range(1 << (n - 1)):\n    tried += 1\nprint(tried)",
        },
        options: ["11", "121", "1024", "2048"],
        answer: 2,
        why: "1 << (n - 1) 是 2 的 n − 1 次方，11 個人就是 2¹⁰ = 1024 種，剛好是 10 個人（512 種）的兩倍。11 是以為跟人數一樣多；121 是 11 × 11，把它當成兩層迴圈的 O(n²)；2048 是 2¹¹，忘了第一個人固定在左隊。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int n = 11;\n    int tried = 0;\n    for (int k = 0; k < (1 << (n - 1)); k++) {\n        tried += 1;\n    }\n    printf(\"%d\\n\", tried);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int n = 11;\n    int tried = 0;\n    for (int k = 0; k < (1 << (n - 1)); k++) {\n        tried += 1;\n    }\n    std::cout << tried << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int n = 11;\n        int tried = 0;\n        for (int k = 0; k < (1 << (n - 1)); k++) {\n            tried += 1;\n        }\n        System.out.println(tried);\n    }\n}\n",
          python: "n = 11\ntried = 0\nfor k in range(1 << (n - 1)):\n    tried += 1\nprint(tried)\n",
        },
        output: "1024",
      },
    ],
    // 沙盒：拔河分隊。從頭找一種分得平的分法、檢查這個分法、多加兩個人
    sandbox: {
      ops: [{ op: 'search', label: '從頭找分法' }, { op: 'check', label: '檢查這個分法' }, { op: 'add', label: '多兩個人' }],
      errors: { full: `繩子只夠 ${MAX} 個人拉。${MAX} 個人已經有 ${waysFor(MAX)} 種分法了` },
      init() { return { n: START, view: null, error: null }; },
      apply(s, op) {
        if (op !== 'add') return { ...s, view: op, error: null };
        if (s.n === MAX) return { ...s, error: 'full' };
        return { n: s.n + 2, view: null, error: null };
      },
      label(op, s) {
        const found = search(s.n);
        if (op === 'add') return `多兩個人，變成 ${s.n} 個人：分法從 ${waysFor(s.n - 2)} 種變成 ${waysFor(s.n)} 種`;
        if (op === 'check') return `${s.n} 個人：朋友給了分法，兩隊各加一次都是 ${found.half}，看 ${s.n} 個數字就確認`;
        return `${s.n} 個人：一種一種試，第 ${found.tried} 種才分得平（一共 ${waysFor(s.n)} 種）`;
      },
      search, waysFor, secondsFor, weights: WEIGHTS,
    },
    // 還沒分隊時畫一排人（每格寫體重）；找到或檢查的時候畫成左隊、右隊兩排，各寫總重；最下面一行寫這次花了多少工
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const svg = svgEl(320, 150), rc = rough.svg(svg);
      const start = (y, t, size = 12, muted = false) => { const node = svgText(svg, 8, y, t, size); node.setAttribute('text-anchor', 'start'); if (muted) node.setAttribute('fill', '#57606a'); };
      const row = (y, people, fill, seed) => people.forEach((w, i) => {
        svg.append(rc.rectangle(8 + i * 30, y, 27, 24, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', fill, seed: seed + i }));
        svgText(svg, 21.5 + i * 30, y + 12, String(w), 12);
      });
      const people = WEIGHTS.slice(0, s.n);
      if (!s.view) {
        start(12, `${s.n} 個人的體重，總重 ${sum(people)}`);
        row(24, people, FILL, 10);
        start(76, `能分成一樣重的兩隊嗎？分法有 ${waysFor(s.n)} 種`, 12, true);
        return svg;
      }
      const found = search(s.n);
      start(12, `左隊：${found.half}`);
      row(22, found.left, FILL, 20);
      start(66, `右隊：${found.half}`);
      row(76, found.right, NEW, 40);
      start(122, s.view === 'check' ? `檢查：把 ${s.n} 個數字各看一次` : `從頭找：試了 ${found.tried} 種分法`, 12);
      start(140, s.view === 'check' ? '人多一個，只多看一個數字' : `最差要試完 ${waysFor(s.n)} 種；人多一個，多一倍`, 11, true);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'np_complete', page);
})(typeof window !== 'undefined' ? window : globalThis);
