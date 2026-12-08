// classroom/algorithms/master_theorem.js — 演算法進階篇「遞迴式與主定理」：觀念頁（layout: 'concept'），沙盒是一棵 n = 16、每次切一半的遞迴樹
(function (root) {
  // 沙盒固定 n = 16、每次切一半（b = 2），所以樹有 5 層：小問題的大小是 16、8、4、2、1
  const N = 16, DEPTH = 4;
  // 這一層自己花的工 f(n) = n 的 d 次方；text 給按鈕和圖說，parts 給圖（次方另外畫，見 write）
  const WORKS = [
    { text: '1', parts: ['1'] },
    { text: 'n', parts: ['n'] },
    { text: 'n²', parts: [['n', '2']] },
  ];
  // 最底層說了算時的答案 n^(log₂ a)
  const LEAVES = {
    2: { text: 'n', parts: ['n'] },
    3: { text: 'n^1.58', parts: [['n', '1.58']] },
    4: { text: 'n²', parts: [['n', '2']] },
  };
  // 每層一樣重時的答案：一層的量乘上層數
  const TIES = [
    { text: 'log n', parts: ['log n'] },
    { text: 'n log n', parts: ['n log n'] },
    { text: 'n² log n', parts: [['n', '2'], ' log n'] },
  ];
  const HEAVY = { bottom: '最底層最重', same: '每層一樣重', top: '最上層最重' };
  // 長得像這組數字的程式（a、d）
  const EXAMPLES = { '1,0': '猜數字', '2,0': '淘汰賽', '2,1': '合併排序', '3,1': 'Karatsuba 大數乘法', '4,1': '乘法切四塊' };

  // 第 i 層有 a 的 i 次方個小問題，每個大小 16 / 2^i、花 f(那個大小)
  const levels = (a, d) => Array.from({ length: DEPTH + 1 }, (_, i) => {
    const count = a ** i, size = N / 2 ** i;
    return { count, size, work: count * size ** d };
  });
  // 主定理的三種情況：拿 a 跟 2 的 d 次方比（等於拿 n^(log₂ a) 跟 n^d 比）
  const verdict = (a, d) => {
    if (a > 2 ** d) return { heavy: 'bottom', theta: LEAVES[a] };
    if (a === 2 ** d) return { heavy: 'same', theta: TIES[d] };
    return { heavy: 'top', theta: WORKS[d] };
  };
  const OPS = {
    a1: { a: 1 }, a2: { a: 2 }, a3: { a: 3 }, a4: { a: 4 },
    f1: { d: 0 }, fn: { d: 1 }, fn2: { d: 2 },
  };

  const page = {
    layout: 'concept',
    analogy: '從 1 到 1000 猜一個數字，每次都猜中間，最多 10 次一定猜到。1024 隊打單淘汰賽，每一輪也是淘汰一半，10 輪打完，卻要辦 1023 場比賽。同樣是每次少一半，為什麼一個只做 10 件事，一個要做 1023 件？',
    // 複習：分治法那頁是把每一層畫出來數；quote 是這頁的核心想法
    review: [
      { text: '分治法那一頁，我們把問題切一半、解完小的再合起來：快速冪每次只做其中一半，合併排序兩半都要排。那時候要知道它跑多久，是把每一層畫出來，一層一層數。', see: 'divide_conquer' },
      '可是每碰到一種新的切法（做 3 個小的、合起來要花 n²……），就得重畫一棵樹、重加一次。考試的時候一題一題畫，時間不夠用。',
      { quote: '每一層加起來的量只有三種走向。先把三種的答案算好，之後看一眼式子就知道是哪一種。' },
    ],
    summary: '猜數字每次只往其中一半走，每一層做 1 件事，10 層就是 10 件；淘汰賽兩個半區都要打，越往下場次越多，光第一輪就 512 場。下次看到一個會呼叫自己的函式，先問三件事：切成幾份、每份剩多大、切和合花多少工，三個數字就估得出它要跑多久。',
    frames: ['f1', 'a2', 'fn', 'a1', 'a4'],
    uses: [
      '辦比賽：1024 隊打單淘汰要幾輪、幾場？把對戰表一層一層加起來就知道。遞迴式做的是同一件事，只是把對戰表換成程式。',
      { text: '分治的程式寫完，不用跑就知道會不會太慢：合併排序、二分搜尋、快速冪，都是看它切成幾份、每份多大、合起來花多少工。', see: 'divide_conquer' },
      '判斷新方法值不值得：兩個 n 位數相乘，各切一半直接做，要乘 4 次小的；Karatsuba 想辦法省成 3 次，n² 就變成 n^1.58。矩陣乘法的 Strassen 把 8 次省成 7 次，也是同一招。少做一個小問題，差的是次方。',
      '研究所考試和面試：演算法的題目常常直接給一條遞迴式，問它的時間複雜度。',
    ],
    concept: [
      '一個會呼叫自己的函式要跑多久，可以寫成一條式子，叫遞迴式（recurrence）。分治最常見的長相是 T(n) = a T(n/b) + f(n)：a 是要往下做的小問題有幾個，n/b 是每個小問題剩多大，f(n) 是這一層自己切開、合起來花的工。合併排序切成 2 半、兩半都要排、合起來要看過 n 個，所以是 T(n) = 2T(n/2) + n。',
      '把它畫成一棵樹，叫遞迴樹（recursion tree），然後一層一層加：最上面是原本的問題，花 f(n)；下一層有 a 個小問題，每個花 f(n/b)；再下一層有 a² 個……一直切到剩 1 個、直接知道答案為止。要切 log_b n 次（以 b 為底的 log），最底層有 a 的 log_b n 次方個，也可以寫成 n^(log_b a)。a = 2、b = 2 的時候，它剛好是 n。',
      '每一層加起來的量只有三種走向，主定理（Master Theorem）就是把這三種的答案先算好。越往下越重：最底層說了算，T(n) = Θ(n^(log_b a))。每一層一樣重：一層的量乘上層數，T(n) = Θ(n^(log_b a) · log n)。越往下越輕：最上層說了算，T(n) = Θ(f(n))。要知道是哪一種，就拿 f(n) 跟 n^(log_b a) 比誰長得快。',
      { text: 'Θ 讀作 theta，意思是上界和下界都對得上：不只是「最多長這麼快」，而是「就是長這麼快」。', see: 'ds/complexity' },
      '考試用的正式寫法：f(n) = O(n^(log_b a − ε)) 是第一種；f(n) = Θ(n^(log_b a)) 是第二種；f(n) = Ω(n^(log_b a + ε))，而且有一個 c < 1 讓 a · f(n/b) ≤ c · f(n)，是第三種。ε 是一個大於 0 的常數，意思是兩邊要差到一個 n 的次方；只差一個 log 不算。第三種多的那個條件叫正則條件（regularity condition），確認每往下一層，工作量真的有變少。',
    ],
    // 怎麼算：六個會呼叫自己的函式，各自讀出 a、b、f(n) 再對三種情況（程式用 Python 寫，其他語言的讀法一樣）
    howto: [
      {
        title: 'T(n) = T(n/2) + 1：二分搜尋',
        code: 'def search(a, lo, hi, x):\n    if lo > hi:\n        return -1\n    mid = (lo + hi) // 2\n    if a[mid] == x:\n        return mid\n    if a[mid] < x:\n        return search(a, mid + 1, hi, x)\n    return search(a, lo, mid - 1, x)',
        note: '程式裡有兩個呼叫，但每次只會走其中一個，所以 a = 1；範圍剩一半，b = 2；這一層只比一次，f(n) = 1。n^(log₂ 1) = n⁰ = 1，跟 f(n) 一樣大，每層一樣重：Θ(log n)。',
      },
      {
        title: 'T(n) = 2T(n/2) + 1：切兩半找最大',
        code: 'def biggest(a, lo, hi):\n    if lo == hi:\n        return a[lo]\n    mid = (lo + hi) // 2\n    return max(biggest(a, lo, mid), biggest(a, mid + 1, hi))',
        note: '兩半都要做，a = 2、b = 2；合起來只比一次，f(n) = 1。n^(log₂ 2) = n，長得比 1 快，最底層說了算：Θ(n)。單淘汰賽就是這個形狀。',
      },
      {
        title: 'T(n) = 2T(n/2) + n：合併排序',
        code: 'def merge_sort(a):\n    if len(a) <= 1:\n        return a\n    mid = len(a) // 2\n    left = merge_sort(a[:mid])\n    right = merge_sort(a[mid:])\n    return merge(left, right)      # 合：看過 n 個',
        note: 'a = 2、b = 2，合起來要看過 n 個，f(n) = n。n^(log₂ 2) = n，跟 f(n) 一樣大，每層都是 n，共 log n 層：Θ(n log n)。',
      },
      {
        title: 'T(n) = T(n/2) + n：看過全部，再往其中一半做',
        code: 'def halving_total(a):\n    if len(a) <= 1:\n        return sum(a)\n    return sum(a) + halving_total(a[:len(a) // 2])   # 加總看過 n 個',
        note: 'a = 1、b = 2、f(n) = n。n^(log₂ 1) = 1，長得比 n 慢，最上層說了算：Θ(n)。實際加起來是 n + n/2 + n/4 + …，不會超過 2n。',
      },
      {
        title: 'T(n) = 3T(n/2) + n：Karatsuba 大數乘法',
        code: 'def multiply(x, y, n):              # x、y 都是 n 位數，n 是 2 的次方\n    if n == 1:\n        return x * y\n    half = n // 2\n    a, b = split(x, half)           # x = a · 10^half + b\n    c, d = split(y, half)\n    ac = multiply(a, c, half)\n    bd = multiply(b, d, half)\n    cross = multiply(a + b, c + d, half) - ac - bd   # 用第三次乘法換到 ad + bc\n    return ac * 10 ** n + cross * 10 ** half + bd',
        note: '只呼叫自己 3 次，a = 3、b = 2；加減和補零要看過 n 位，f(n) = n。n^(log₂ 3) 大約是 n^1.58，長得比 n 快，最底層說了算：Θ(n^1.58)。這段是示意：a + b 可能多進一位，真的實作要多處理。',
      },
      {
        title: 'T(n) = T(n − 1) + 1：套不進去的',
        code: 'def count_down(n):\n    if n == 0:\n        return\n    count_down(n - 1)',
        note: '每次只少 1，不是除以 b，主定理管不到。這時候自己畫遞迴樹：n 層、每層 1 件事，Θ(n)。河內塔的 T(n) = 2T(n − 1) + 1 也一樣，每層翻倍，加起來是 2ⁿ − 1。',
      },
    ],
    traps: [
      { wrong: '每個遞迴式都能套主定理', right: '它只管 T(n) = a T(n/b) + f(n) 這個長相。每次只少 1 的 T(n − 1) + 1、切得不一樣大的 T(n/3) + T(2n/3) + n 都套不進去，要自己畫遞迴樹一層一層加。' },
      { wrong: 'a 是切成幾份', right: 'a 是真的要往下做的小問題有幾個。二分搜尋把資料切成 2 半，但只往其中一半找，所以 a = 1、b = 2；合併排序兩半都要排，才是 a = 2。' },
      { wrong: '最底層只是剩 1 個、直接回答，可以不用算', right: '最底層的個數常常最多。16 隊的淘汰賽切到底有 16 個「剩一隊」，上面四層的比賽加起來才 15 場；a 再大一點，整個答案就是最底層決定的。' },
      { wrong: '每層一樣重的時候，答案就是一層的量', right: '還要乘上層數。合併排序每層都是 n，共 log n 層，所以是 Θ(n log n)，不是 Θ(n)。' },
      { wrong: 'f(n) 只要比 n^(log_b a) 大，就是最上層說了算', right: '要大到差一個 n 的次方才算。T(n) = 2T(n/2) + n log n 的 f(n) 只比 n 多一個 log，三種情況都對不上；畫遞迴樹加起來是 Θ(n log² n)。' },
      { wrong: '小問題切得越多份，程式就越快', right: '要看份數和大小怎麼搭。乘法切一半、做 4 個小的是 Θ(n²)，跟不切一樣；少做一個變成 3 個，才降到 Θ(n^1.58)。' },
    ],
    // 實作：三個會呼叫自己的函式，回傳自己一共做了幾步；n = 16 的時候就是沙盒裡那三組的總和
    code: {
      c: `#include <stdio.h>

// T(n) = T(n/2) + 1：每次只往其中一半走
int halve(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + halve(n / 2);
}

// T(n) = 2T(n/2) + 1：兩半都要做
int both(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + both(n / 2) + both(n / 2);
}

// T(n) = 2T(n/2) + n：兩半都要做，這一層還要看過 n 個
int both_scan(int n) {
    if (n == 1) {
        return 1;
    }
    return n + both_scan(n / 2) + both_scan(n / 2);
}

int main(void) {
    printf("%d %d %d\\n", halve(16), both(16), both_scan(16));
    return 0;
}
`,
      cpp: `#include <iostream>

// T(n) = T(n/2) + 1：每次只往其中一半走
int halve(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + halve(n / 2);
}

// T(n) = 2T(n/2) + 1：兩半都要做
int both(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + both(n / 2) + both(n / 2);
}

// T(n) = 2T(n/2) + n：兩半都要做，這一層還要看過 n 個
int both_scan(int n) {
    if (n == 1) {
        return 1;
    }
    return n + both_scan(n / 2) + both_scan(n / 2);
}

int main() {
    std::cout << halve(16) << " " << both(16) << " " << both_scan(16) << "\\n";
    return 0;
}
`,
      java: `public class Main {
    // T(n) = T(n/2) + 1：每次只往其中一半走
    static int halve(int n) {
        if (n == 1) {
            return 1;
        }
        return 1 + halve(n / 2);
    }

    // T(n) = 2T(n/2) + 1：兩半都要做
    static int both(int n) {
        if (n == 1) {
            return 1;
        }
        return 1 + both(n / 2) + both(n / 2);
    }

    // T(n) = 2T(n/2) + n：兩半都要做，這一層還要看過 n 個
    static int bothScan(int n) {
        if (n == 1) {
            return 1;
        }
        return n + bothScan(n / 2) + bothScan(n / 2);
    }

    public static void main(String[] args) {
        System.out.println(halve(16) + " " + both(16) + " " + bothScan(16));
    }
}
`,
      python: `def halve(n):                # T(n) = T(n/2) + 1：每次只往其中一半走
    if n == 1:
        return 1
    return 1 + halve(n // 2)


def both(n):                 # T(n) = 2T(n/2) + 1：兩半都要做
    if n == 1:
        return 1
    return 1 + both(n // 2) + both(n // 2)


def both_scan(n):            # T(n) = 2T(n/2) + n：兩半都要做，這一層還要看過 n 個
    if n == 1:
        return 1
    return n + both_scan(n // 2) + both_scan(n // 2)


print(halve(16), both(16), both_scan(16))
`,
      output: '5 31 80',
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: '程式運行追蹤',
        prompt: '下面的函式每次呼叫自己 3 次，回傳一共呼叫了幾次。count(8) 印出什麼？',
        code: {
          c: `int count(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + count(n / 2) + count(n / 2) + count(n / 2);
}`,
          cpp: `int count(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + count(n / 2) + count(n / 2) + count(n / 2);
}`,
          java: `static int count(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + count(n / 2) + count(n / 2) + count(n / 2);
}`,
          python: `def count(n):
    if n == 1:
        return 1
    return 1 + count(n // 2) + count(n // 2) + count(n // 2)`,
        },
        options: ['13', '15', '27', '40'],
        answer: 3,
        why: '畫成樹：大小 8 的 1 個、大小 4 的 3 個、大小 2 的 9 個、大小 1 的 27 個，1 + 3 + 9 + 27 = 40。13 是只加到大小 2 那一層，漏了最底層，而最底層的 27 個比上面三層加起來還多；27 是只算了最底層；15 是當成每次呼叫 2 次：1 + 2 + 4 + 8。',
        program: {
          c: `#include <stdio.h>
int count(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + count(n / 2) + count(n / 2) + count(n / 2);
}
int main(void) {
    printf("%d\\n", count(8));
    return 0;
}
`,
          cpp: `#include <iostream>
int count(int n) {
    if (n == 1) {
        return 1;
    }
    return 1 + count(n / 2) + count(n / 2) + count(n / 2);
}
int main() {
    std::cout << count(8) << "\\n";
}
`,
          java: `public class Main {
    static int count(int n) {
        if (n == 1) {
            return 1;
        }
        return 1 + count(n / 2) + count(n / 2) + count(n / 2);
    }
    public static void main(String[] args) {
        System.out.println(count(8));
    }
}
`,
          python: `def count(n):
    if n == 1:
        return 1
    return 1 + count(n // 2) + count(n // 2) + count(n // 2)
print(count(8))
`,
        },
        output: '40',
      },
      {
        kind: '程式填空',
        prompt: 'steps 是這一層自己花的工。要讓這個函式的遞迴式是 T(n) = 2T(n/2) + n，____ 要填什麼？',
        code: {
          c: `int work(int n) {
    if (n == 1) {
        return 1;
    }
    int steps = ____;
    return steps + work(n / 2) + work(n / 2);
}`,
          cpp: `int work(int n) {
    if (n == 1) {
        return 1;
    }
    int steps = ____;
    return steps + work(n / 2) + work(n / 2);
}`,
          java: `static int work(int n) {
    if (n == 1) {
        return 1;
    }
    int steps = ____;
    return steps + work(n / 2) + work(n / 2);
}`,
          python: `def work(n):
    if n == 1:
        return 1
    steps = ____
    return steps + work(n // 2) + work(n // 2)`,
        },
        options: ['1', '2', 'n', 'n * n'],
        answer: 2,
        why: '式子最後面的 + n 就是這一層自己花的工，所以填 n。兩次 work(n / 2) 對到前面的 2T(n/2)，已經寫好了。填 1 是 T(n) = 2T(n/2) + 1，最底層最重，Θ(n)；填 2 還是常數，一樣是 Θ(n)，前面的 2 指的是呼叫幾次，不是這一層的工；填 n * n 是 T(n) = 2T(n/2) + n²，最上層最重，Θ(n²)。',
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: `#include <stdio.h>
int work(int n) {
    if (n == 1) {
        return 1;
    }
    int ____ = n;
    int steps = ____;
    return steps + work(n / 2) + work(n / 2);
}
int main(void) {
    printf("%d\\n", work(8));
    return 0;
}
`,
          cpp: `#include <iostream>
int work(int n) {
    if (n == 1) {
        return 1;
    }
    int ____ = n;
    int steps = ____;
    return steps + work(n / 2) + work(n / 2);
}
int main() {
    std::cout << work(8) << "\\n";
}
`,
          java: `public class Main {
    static int work(int n) {
        if (n == 1) {
            return 1;
        }
        int ____ = n;
        int steps = ____;
        return steps + work(n / 2) + work(n / 2);
    }
    public static void main(String[] args) {
        System.out.println(work(8));
    }
}
`,
          python: `def work(n):
    if n == 1:
        return 1
    ____ = n
    steps = ____
    return steps + work(n // 2) + work(n // 2)
print(work(8))
`,
        },
        output: '32',
      },
      {
        kind: '程式效能分析',
        prompt: '下面的函式先用迴圈看過 n 個，再呼叫自己做其中一半。它的時間複雜度是哪一個？',
        code: {
          c: `int solve(int n) {
    if (n == 1) {
        return 1;
    }
    int steps = 0;
    for (int i = 0; i < n; i++) {
        steps += 1;
    }
    return steps + solve(n / 2);
}`,
          cpp: `int solve(int n) {
    if (n == 1) {
        return 1;
    }
    int steps = 0;
    for (int i = 0; i < n; i++) {
        steps += 1;
    }
    return steps + solve(n / 2);
}`,
          java: `static int solve(int n) {
    if (n == 1) {
        return 1;
    }
    int steps = 0;
    for (int i = 0; i < n; i++) {
        steps += 1;
    }
    return steps + solve(n / 2);
}`,
          python: `def solve(n):
    if n == 1:
        return 1
    steps = 0
    for i in range(n):
        steps += 1
    return steps + solve(n // 2)`,
        },
        options: ['Θ(log n)', 'Θ(n)', 'Θ(n log n)', 'Θ(n²)'],
        answer: 1,
        why: '只呼叫自己 1 次、大小剩一半、這一層看過 n 個：T(n) = T(n/2) + n。每往下一層工作量少一半，最上層最重，加起來是 n + n/2 + n/4 + …，不到 2n，所以是 Θ(n)；solve(16) 回傳 16 + 8 + 4 + 2 + 1 = 31。Θ(log n) 是只數了有幾層，忘了每層的迴圈；Θ(n log n) 是以為每一層都要看 n 個，那是兩半都做的時候；Θ(n²) 是把迴圈的 n 和呼叫的次數直接相乘。',
        program: {
          c: `#include <stdio.h>
int solve(int n) {
    if (n == 1) {
        return 1;
    }
    int steps = 0;
    for (int i = 0; i < n; i++) {
        steps += 1;
    }
    return steps + solve(n / 2);
}
int main(void) {
    printf("%d\\n", solve(16));
    return 0;
}
`,
          cpp: `#include <iostream>
int solve(int n) {
    if (n == 1) {
        return 1;
    }
    int steps = 0;
    for (int i = 0; i < n; i++) {
        steps += 1;
    }
    return steps + solve(n / 2);
}
int main() {
    std::cout << solve(16) << "\\n";
}
`,
          java: `public class Main {
    static int solve(int n) {
        if (n == 1) {
            return 1;
        }
        int steps = 0;
        for (int i = 0; i < n; i++) {
            steps += 1;
        }
        return steps + solve(n / 2);
    }
    public static void main(String[] args) {
        System.out.println(solve(16));
    }
}
`,
          python: `def solve(n):
    if n == 1:
        return 1
    steps = 0
    for i in range(n):
        steps += 1
    return steps + solve(n // 2)
print(solve(16))
`,
        },
        output: '31',
      },
    ],
    // 沙盒：n = 16、每次切一半；選要做幾個小問題（a）和這一層花的工（f），看每層的工作量和哪一層最重
    sandbox: {
      ops: [
        { op: 'a1', label: 'a = 1' }, { op: 'a2', label: 'a = 2' }, { op: 'a3', label: 'a = 3' }, { op: 'a4', label: 'a = 4' },
        { op: 'f1', label: 'f(n) = 1' }, { op: 'fn', label: 'f(n) = n' }, { op: 'fn2', label: 'f(n) = n²' },
      ],
      init() { return { a: 1, d: 0, error: null }; },
      apply(s, op) { return { ...s, ...OPS[op] }; },
      label(op, { a, d }) {
        const example = EXAMPLES[`${a},${d}`], { heavy, theta } = verdict(a, d);
        return `a = ${a}、f(n) = ${WORKS[d].text}${example ? `（${example}）` : ''}：${HEAVY[heavy]}，Θ(${theta.text})`;
      },
      levels, verdict,
    },
    // 上面一行遞迴式；中間五條橫的長條是五層的工作量（照這一組最重的那層等比例畫），最重的上黃色；下面一行總和與答案
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, { a, d }, { sandbox = false } = {}) {
      const w = sandbox ? 320 : 260, rowH = 26, top = 30, labelW = 74, numW = 40;
      const barW = w - labelW - numW - 8, hgt = top + (DEPTH + 1) * rowH + 30;
      const s = svgEl(w, hgt); const rc = rough.svg(s);
      // 從 x 往右寫一行；次方用小一號的數字往上抬（等寬字型的上標字元太小，看不清楚）
      const CHAR = 0.6, RAISE = 5;
      const write = (x, y, parts, size) => {
        const put = (text, at, fontSize) => { svgText(s, at, y, text, fontSize).setAttribute('text-anchor', 'start'); };
        const width = (text, fontSize) => [...text].reduce((sum, ch) => sum + (ch.charCodeAt(0) > 0x2e7f ? fontSize : fontSize * CHAR), 0);
        for (const part of parts) {
          if (Array.isArray(part)) {
            put(part[0], x, size); x += width(part[0], size);
            svgText(s, x, y - RAISE, part[1], size - 3).setAttribute('text-anchor', 'start'); x += width(part[1], size - 3) + 1;
          } else { put(part, x, size); x += width(part, size); }
        }
      };
      const rows = levels(a, d), { heavy, theta } = verdict(a, d);
      const max = Math.max(...rows.map(r => r.work)), sum = rows.reduce((t, r) => t + r.work, 0);
      write(4, 12, [`T(n) = ${a === 1 ? '' : a}T(n/2) + `, ...WORKS[d].parts, `，n = ${N}`], 13);
      rows.forEach(({ count, size, work }, i) => {
        const y = top + i * rowH;
        write(4, y + rowH / 2, [`${count} 個 ${size}`], 11);
        s.append(rc.rectangle(labelW, y + 5, Math.max(3, (barW * work) / max), rowH - 10,
          { stroke: INK, fill: work === max ? NEW : FILL, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', seed: 60 + i }));
        write(labelW + barW + 6, y + rowH / 2, [String(work)], 11);
      });
      write(4, hgt - 14, [`共 ${sum}　${HEAVY[heavy]}　Θ(`, ...theta.parts, ')'], 12);
      return s;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'master_theorem', page);
})(typeof window !== 'undefined' ? window : globalThis);
