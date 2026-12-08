// classroom/algorithms/counting_sort.js — 演算法進階篇「計數排序」這一頁：講義內容、程式追蹤器的程式和步驟、試試看（寫法見 classroom-handout skill）
(function (root) {
  const page = {
    layout: 'program',
    analogy: '倉庫今天進了 2000 個包裹，每個都貼著 1 到 100 號的貨架編號，要照編號從小排到大。上一頁算過，只靠兩個兩個比，運氣最差時至少要比一萬九千多次。可是老手一次都沒有拿兩個包裹來比，每個只看一眼編號，就全部排好了。他是怎麼做到的？',
    // 複習：學過的排序都靠比較，上一頁算過它的底；quote 是這頁的核心想法
    review: [
      { text: '我們學過的排序，不管是選擇排序還是合併排序，都是拿兩個出來比，再決定誰排前面。上一頁算過這條路的底：n 個東西至少要比 log₂(n!) 次，2000 個就是 19053 次，再聰明的比法也省不掉。', see: ['ds/sorting', 'sorting_lower_bound'] },
      { text: '可是包裹上的編號不只能拿來比大小。它是 1 到 100 的整數，剛好可以當陣列的位置。', see: 'programming/arrays' },
      { quote: '編號自己就說了它該去哪一格，不用問別的包裹。' },
    ],
    summary: '老手先在地上畫 100 個格子，看一眼編號就把包裹放進那一格，最後從 1 號格收到 100 號格，2000 個包裹只看了 2000 眼。他沒有打破上一頁的下界，只是沒有走「比大小」那條路：編號的範圍事先知道、而且不大，就可以拿編號直接當位置。下次要排的東西是分數、年齡、月份這種範圍固定的數字，就可以想想能不能用數的。',
    uses: [
      '選舉開票：唱一張票，就在那位候選人的名字下面畫一筆「正」字。沒有人拿兩張票來比，全部唱完，每個人幾票就出來了。',
      '郵局分信、整理撲克牌：照郵遞區號丟進對應的格子，照花色分成四疊。看一眼就知道該去哪裡，分完再一格一格收起來。',
      '成績分布：全年級的分數是 0 到 100，開 101 個格子數每個分數有幾個人，要排名、畫長條圖、找最多人考的分數，都從這張表來。',
      '照片的亮度直方圖：每個像素的亮度是 0 到 255，數一遍就知道暗的多還是亮的多。修圖軟體的自動對比就是先數這張表。',
      'APCS 實作題：數字的範圍不大（例如 1 到 1000）、個數卻很多的時候，用計數的方法排序、找出現最多次的數，比呼叫內建的排序還快。',
    ],
    concept: [
      '計數排序（counting sort）分兩趟。第一趟數：開一個陣列 count，count[v] 記編號 v 的包裹有幾個；從頭看過每個包裹，看到編號 x 就把 count[x] 加 1。第二趟放回去：從最小的編號走到最大的，編號 v 有幾個，就依序寫幾個 v。圖解裡的 3、1、3、2：數完是 1 號 1 個、2 號 1 個、3 號 2 個，照格子收回來就是 1、2、3、3。',
      '整個過程沒有任何一次「這個比那個小嗎」。排在哪裡是編號自己決定的：它直接拿來當 count 的位置。所以上一頁那個「只靠比較」的下界管不到它。',
      '代價是那一排格子。包裹有 n 個、編號有 k 種：數一趟 n 步、把格子走一遍 k 步、放回去 n 步，時間是 O(n + k)，另外要多開 k 格的空間。k 跟 n 差不多大、或比 n 小的時候很划算；k 遠遠比 n 大就不划算了。',
      '包裹不會只有一個編號，裡面還有東西。這時候不能只「寫幾個 v」，要把原本的包裹搬過去。做法是把 count 累計起來：count[v] 變成「編號不超過 v 的有幾個」，它剛好就是編號 v 的最後一個包裹該放的位置的下一格。接著從最後一個包裹往前，一個一個搬到它的位置。實作那一段寫的就是這個版本。',
      { text: '從後面往前搬，同一個編號的包裹會維持原本的先後順序，這叫穩定（stable）。之後要拿計數排序當零件、一位數一位數排的時候，少了穩定就會排錯。', see: ['ds/sorting', 'radix_sort'] },
    ],
    traps: [
      { wrong: '計數排序打破了 n log n 的下界', right: '下界只管只靠比較的排序。計數排序一次都沒有比，它用的是「編號是範圍不大的整數」這個多出來的條件，走的是另一條路。', see: 'sorting_lower_bound' },
      { wrong: '什麼資料都可以用計數排序', right: '要能直接當陣列的位置才行：範圍不大的整數，或是能換成這種整數的東西（月份、英文字母）。小數、姓名、範圍到十億的數字都不適合。' },
      { wrong: '編號是 0 到 k，count 開 k 格就夠了', right: '0 到 k 一共 k + 1 種，要開 k + 1 格。少一格，count[k] 就在陣列外面：C、C++ 會改到別的記憶體而且不報錯，Java 和 Python 會直接報錯。編號從 1 開始的時候也開 k + 1 格、第 0 格不用，程式最好寫。' },
      { wrong: '計數排序是 O(n)，所以一定比合併排序快', right: '是 O(n + k)。排 10 個數字、範圍卻是 0 到十億的話，光是開格子、把格子走一遍就要十億步，還要十億格的記憶體；合併排序只要比二十幾次。' },
      { wrong: '有負數就不能用', right: '先找出最小值，每個數都減掉它，範圍就變成從 0 開始；排完再加回來。−5 到 5 的溫度，減掉 −5 以後是 0 到 10，開 11 格。' },
      { wrong: '數完以後，照 count 一格一格寫出數字就一定夠用', right: '只排單純的數字才夠。包裹還帶著收件人、成績還帶著姓名的時候，寫出來的只是編號，原本的資料沒有跟過來；要用累計位置、把原本的東西搬過去的版本。' },
    ],
    // 程式追蹤器：同一段程式的四種語言，{{data}} 換成挑的那組包裹；lines 是 Python 的第幾行對到那種語言的第幾行
    trace: {
      inputs: [{ label: '3、1、3、2', values: { data: '3, 1, 3, 2' } }, { label: '2、2、1、2', values: { data: '2, 2, 1, 2' } }],
      code: {
        c: `#include <stdio.h>

int main(void) {
    int shelf[] = {{{data}}};
    int n = 4;
    int k = 3;
    int count[4] = {0};
    for (int i = 0; i < n; i++) {
        count[shelf[i]] += 1;
    }
    int out[4] = {0};
    int pos = 0;
    for (int v = 1; v <= k; v++) {
        for (int j = 0; j < count[v]; j++) {
            out[pos] = v;
            pos += 1;
        }
    }
    printf("%d %d %d %d\\n", out[0], out[1], out[2], out[3]);
    return 0;
}
`,
        cpp: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> shelf = {{{data}}};
    int n = 4;
    int k = 3;
    std::vector<int> count(k + 1, 0);
    for (int i = 0; i < n; i++) {
        count[shelf[i]] += 1;
    }
    std::vector<int> out(n, 0);
    int pos = 0;
    for (int v = 1; v <= k; v++) {
        for (int j = 0; j < count[v]; j++) {
            out[pos] = v;
            pos += 1;
        }
    }
    std::cout << out[0] << " " << out[1] << " " << out[2] << " " << out[3] << "\\n";
    return 0;
}
`,
        java: `public class Main {
    public static void main(String[] args) {
        int[] shelf = {{{data}}};
        int n = 4;
        int k = 3;
        int[] count = new int[k + 1];
        for (int i = 0; i < n; i++) {
            count[shelf[i]] += 1;
        }
        int[] out = new int[n];
        int pos = 0;
        for (int v = 1; v <= k; v++) {
            for (int j = 0; j < count[v]; j++) {
                out[pos] = v;
                pos += 1;
            }
        }
        System.out.println(out[0] + " " + out[1] + " " + out[2] + " " + out[3]);
    }
}
`,
        python: `shelf = [{{data}}]
n = 4
k = 3
count = [0] * (k + 1)
for i in range(n):
    count[shelf[i]] += 1
out = [0] * n
pos = 0
for v in range(1, k + 1):
    for j in range(count[v]):
        out[pos] = v
        pos += 1
print(out[0], out[1], out[2], out[3])
`,
      },
      lines: {
        c: { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9, 7: 11, 8: 12, 9: 13, 10: 14, 11: 15, 12: 16, 13: 19 },
        cpp: { 1: 5, 2: 6, 3: 7, 4: 8, 5: 9, 6: 10, 7: 12, 8: 13, 9: 14, 10: 15, 11: 16, 12: 17, 13: 20 },
        java: { 1: 3, 2: 4, 3: 5, 4: 6, 5: 7, 6: 8, 7: 10, 8: 11, 9: 12, 10: 13, 11: 14, 12: 15, 13: 18 },
      },
    // TRACE-RUNS-BEGIN（scripts/build-traces.js 產生，不要手改）
    runs: {
      "3、1、3、2": [
        {"line":1,"vars":{"shelf":[3,1,3,2]},"out":""},
        {"line":2,"vars":{"shelf":[3,1,3,2],"n":4},"out":""},
        {"line":3,"vars":{"shelf":[3,1,3,2],"n":4,"k":3},"out":""},
        {"line":4,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,0,0,0]},"out":""},
        {"line":5,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,0,0,0],"i":0},"out":"","cond":true},
        {"line":6,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,0,0,1],"i":0},"out":""},
        {"line":5,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,0,0,1],"i":1},"out":"","cond":true},
        {"line":6,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,0,1],"i":1},"out":""},
        {"line":5,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,0,1],"i":2},"out":"","cond":true},
        {"line":6,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,0,2],"i":2},"out":""},
        {"line":5,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,0,2],"i":3},"out":"","cond":true},
        {"line":6,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3},"out":""},
        {"line":5,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3},"out":"","cond":false},
        {"line":7,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[0,0,0,0]},"out":""},
        {"line":8,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[0,0,0,0],"pos":0},"out":""},
        {"line":9,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[0,0,0,0],"pos":0,"v":1},"out":"","cond":true},
        {"line":10,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[0,0,0,0],"pos":0,"v":1,"j":0},"out":"","cond":true},
        {"line":11,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,0,0,0],"pos":0,"v":1,"j":0},"out":""},
        {"line":12,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,0,0,0],"pos":1,"v":1,"j":0},"out":""},
        {"line":10,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,0,0,0],"pos":1,"v":1,"j":0},"out":"","cond":false},
        {"line":9,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,0,0,0],"pos":1,"v":2,"j":0},"out":"","cond":true},
        {"line":10,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,0,0,0],"pos":1,"v":2,"j":0},"out":"","cond":true},
        {"line":11,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,0,0],"pos":1,"v":2,"j":0},"out":""},
        {"line":12,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,0,0],"pos":2,"v":2,"j":0},"out":""},
        {"line":10,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,0,0],"pos":2,"v":2,"j":0},"out":"","cond":false},
        {"line":9,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,0,0],"pos":2,"v":3,"j":0},"out":"","cond":true},
        {"line":10,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,0,0],"pos":2,"v":3,"j":0},"out":"","cond":true},
        {"line":11,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,3,0],"pos":2,"v":3,"j":0},"out":""},
        {"line":12,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,3,0],"pos":3,"v":3,"j":0},"out":""},
        {"line":10,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,3,0],"pos":3,"v":3,"j":1},"out":"","cond":true},
        {"line":11,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,3,3],"pos":3,"v":3,"j":1},"out":""},
        {"line":12,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,3,3],"pos":4,"v":3,"j":1},"out":""},
        {"line":10,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,3,3],"pos":4,"v":3,"j":1},"out":"","cond":false},
        {"line":9,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,3,3],"pos":4,"v":3,"j":1},"out":"","cond":false},
        {"line":13,"vars":{"shelf":[3,1,3,2],"n":4,"k":3,"count":[0,1,1,2],"i":3,"out":[1,2,3,3],"pos":4,"v":3,"j":1},"out":"1 2 3 3\n"},
      ],
      "2、2、1、2": [
        {"line":1,"vars":{"shelf":[2,2,1,2]},"out":""},
        {"line":2,"vars":{"shelf":[2,2,1,2],"n":4},"out":""},
        {"line":3,"vars":{"shelf":[2,2,1,2],"n":4,"k":3},"out":""},
        {"line":4,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,0,0,0]},"out":""},
        {"line":5,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,0,0,0],"i":0},"out":"","cond":true},
        {"line":6,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,0,1,0],"i":0},"out":""},
        {"line":5,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,0,1,0],"i":1},"out":"","cond":true},
        {"line":6,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,0,2,0],"i":1},"out":""},
        {"line":5,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,0,2,0],"i":2},"out":"","cond":true},
        {"line":6,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,2,0],"i":2},"out":""},
        {"line":5,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,2,0],"i":3},"out":"","cond":true},
        {"line":6,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3},"out":""},
        {"line":5,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3},"out":"","cond":false},
        {"line":7,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[0,0,0,0]},"out":""},
        {"line":8,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[0,0,0,0],"pos":0},"out":""},
        {"line":9,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[0,0,0,0],"pos":0,"v":1},"out":"","cond":true},
        {"line":10,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[0,0,0,0],"pos":0,"v":1,"j":0},"out":"","cond":true},
        {"line":11,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,0,0,0],"pos":0,"v":1,"j":0},"out":""},
        {"line":12,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,0,0,0],"pos":1,"v":1,"j":0},"out":""},
        {"line":10,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,0,0,0],"pos":1,"v":1,"j":0},"out":"","cond":false},
        {"line":9,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,0,0,0],"pos":1,"v":2,"j":0},"out":"","cond":true},
        {"line":10,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,0,0,0],"pos":1,"v":2,"j":0},"out":"","cond":true},
        {"line":11,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,0,0],"pos":1,"v":2,"j":0},"out":""},
        {"line":12,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,0,0],"pos":2,"v":2,"j":0},"out":""},
        {"line":10,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,0,0],"pos":2,"v":2,"j":1},"out":"","cond":true},
        {"line":11,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,0],"pos":2,"v":2,"j":1},"out":""},
        {"line":12,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,0],"pos":3,"v":2,"j":1},"out":""},
        {"line":10,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,0],"pos":3,"v":2,"j":2},"out":"","cond":true},
        {"line":11,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,2],"pos":3,"v":2,"j":2},"out":""},
        {"line":12,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,2],"pos":4,"v":2,"j":2},"out":""},
        {"line":10,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,2],"pos":4,"v":2,"j":2},"out":"","cond":false},
        {"line":9,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,2],"pos":4,"v":3,"j":2},"out":"","cond":true},
        {"line":10,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,2],"pos":4,"v":3,"j":2},"out":"","cond":false},
        {"line":9,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,2],"pos":4,"v":3,"j":2},"out":"","cond":false},
        {"line":13,"vars":{"shelf":[2,2,1,2],"n":4,"k":3,"count":[0,1,3,0],"i":3,"out":[1,2,2,2],"pos":4,"v":3,"j":2},"out":"1 2 2 2\n"},
      ],
    },
    // TRACE-RUNS-END
    },
    // 圖解：上排是進貨順序的四個包裹，中間三個格子照編號收包裹，下排是從 1 號格收到 3 號格的結果
    figure({ svgEl, svgText, rough, INK, FILL, NEW }) {
      const s = svgEl(320, 236), rc = rough.svg(s);
      const box = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const label = (x, y, text, size = 13, muted = false) => { const t = svgText(s, x, y, text, size); if (muted) t.setAttribute('fill', '#57606a'); };
      const parcel = (x, y, v, seed) => { s.append(rc.rectangle(x, y, 32, 28, { ...box, seed, fill: NEW })); label(x + 16, y + 14, String(v), 15); };
      const shelf = [3, 1, 3, 2], sorted = [1, 2, 3, 3], count = { 1: 1, 2: 1, 3: 2 };
      label(160, 12, '進貨的順序：每個包裹貼著貨架編號', 12, true);
      shelf.forEach((v, i) => parcel(82 + i * 40, 24, v, 20 + i));
      label(160, 70, '看一眼編號，放進那一格', 12, true);
      [1, 2, 3].forEach((v, i) => {
        const x = 34 + i * 88;
        s.append(rc.rectangle(x, 82, 76, 40, { ...box, seed: 40 + i, fill: FILL }));
        for (let j = 0; j < count[v]; j++) parcel(x + 4 + j * 36, 88, v, 50 + i * 3 + j);
        label(x + 38, 134, `${v} 號格：${count[v]} 個`, 11, true);
      });
      label(160, 162, '從 1 號格收到 3 號格', 12, true);
      sorted.forEach((v, i) => parcel(82 + i * 40, 174, v, 70 + i));
      label(160, 222, '一次都沒有拿兩個包裹來比', 13);
      return s;
    },
    code: {
      c: `#include <stdio.h>

// 編號是 1 到 k；同一個編號的包裹維持原本的先後
void counting_sort(const int labels[], const char names[], int n, int k, int out_labels[], char out_names[]) {
    int count[101] = {0};                    // k 最大到 100
    for (int i = 0; i < n; i++) {
        count[labels[i]] += 1;
    }
    // 累計：count[v] 變成「編號不超過 v 的有幾個」
    for (int v = 1; v <= k; v++) {
        count[v] += count[v - 1];
    }
    // 從最後一個往前放，同編號的才不會前後顛倒
    for (int i = n - 1; i >= 0; i--) {
        count[labels[i]] -= 1;
        int pos = count[labels[i]];
        out_labels[pos] = labels[i];
        out_names[pos] = names[i];
    }
}

int main(void) {
    int labels[] = {3, 1, 2, 3, 1};
    char names[] = {'a', 'b', 'c', 'd', 'e'};
    int out_labels[5];
    char out_names[5];
    counting_sort(labels, names, 5, 3, out_labels, out_names);
    for (int i = 0; i < 5; i++) {
        printf("%s%d%c", i ? " " : "", out_labels[i], out_names[i]);
    }
    printf("\\n");
    return 0;
}
`,
      cpp: `#include <iostream>
#include <string>
#include <utility>
#include <vector>

// 編號是 1 到 k；同一個編號的包裹維持原本的先後
std::vector<std::pair<int, std::string>> counting_sort(const std::vector<std::pair<int, std::string>>& parcels, int k) {
    std::vector<int> count(k + 1, 0);
    for (const auto& parcel : parcels) {
        count[parcel.first] += 1;
    }
    // 累計：count[v] 變成「編號不超過 v 的有幾個」
    for (int v = 1; v <= k; v++) {
        count[v] += count[v - 1];
    }
    // 從最後一個往前放，同編號的才不會前後顛倒
    std::vector<std::pair<int, std::string>> out(parcels.size());
    for (int i = (int)parcels.size() - 1; i >= 0; i--) {
        count[parcels[i].first] -= 1;
        out[count[parcels[i].first]] = parcels[i];
    }
    return out;
}

int main() {
    std::vector<std::pair<int, std::string>> parcels = {{3, "a"}, {1, "b"}, {2, "c"}, {3, "d"}, {1, "e"}};
    std::vector<std::pair<int, std::string>> out = counting_sort(parcels, 3);
    for (size_t i = 0; i < out.size(); i++) {
        std::cout << (i ? " " : "") << out[i].first << out[i].second;
    }
    std::cout << "\\n";
    return 0;
}
`,
      java: `public class Main {
    // 編號是 1 到 k；同一個編號的包裹維持原本的先後。回傳排好以後，每個位置放的是原本的第幾個
    static int[] countingSort(int[] labels, int k) {
        int[] count = new int[k + 1];
        for (int label : labels) {
            count[label] += 1;
        }
        // 累計：count[v] 變成「編號不超過 v 的有幾個」
        for (int v = 1; v <= k; v++) {
            count[v] += count[v - 1];
        }
        // 從最後一個往前放，同編號的才不會前後顛倒
        int[] order = new int[labels.length];
        for (int i = labels.length - 1; i >= 0; i--) {
            count[labels[i]] -= 1;
            order[count[labels[i]]] = i;
        }
        return order;
    }

    public static void main(String[] args) {
        int[] labels = {3, 1, 2, 3, 1};
        String[] names = {"a", "b", "c", "d", "e"};
        int[] order = countingSort(labels, 3);
        StringBuilder line = new StringBuilder();
        for (int i = 0; i < order.length; i++) {
            line.append(i > 0 ? " " : "").append(labels[order[i]]).append(names[order[i]]);
        }
        System.out.println(line);
    }
}
`,
      python: `def counting_sort(parcels, k):           # 編號是 1 到 k；同一個編號的包裹維持原本的先後
    count = [0] * (k + 1)
    for label, name in parcels:
        count[label] += 1
    for v in range(1, k + 1):            # 累計：count[v] 變成「編號不超過 v 的有幾個」
        count[v] += count[v - 1]
    out = [None] * len(parcels)
    for parcel in reversed(parcels):     # 從最後一個往前放，同編號的才不會前後顛倒
        count[parcel[0]] -= 1
        out[count[parcel[0]]] = parcel
    return out


parcels = [(3, "a"), (1, "b"), (2, "c"), (3, "d"), (1, "e")]
out = counting_sort(parcels, 3)
print(" ".join(str(label) + name for label, name in out))
`,
      output: '1b 1e 2c 3a 3d',
    },
    // 跑幾步：n 個包裹、編號 1 到 k
    cost: {
      rows: [
        ['數：每個包裹看一眼', 'n 次'],
        ['走過每一格', 'k 次'],
        ['放回去：每個包裹寫一次', 'n 次'],
        ['合起來', 'O(n + k)，另外多用 k 格空間'],
      ],
      note: { text: '2000 個包裹、100 個格子：2000 + 100 + 2000 = 4100 步，比較排序的底是 19053 次比較。格子變成十億個的話，光走一遍就是十億步，這時候換回比較排序才划算。Big-O 的意思和怎麼算，在資料結構的附錄。', see: 'ds/complexity' },
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: '程式運行追蹤',
        prompt: '六個包裹的編號是 2、0、2、1、2、0。下面這段程式印出什麼？',
        code: {
          c: `int shelf[] = {2, 0, 2, 1, 2, 0};
int count[3] = {0};
for (int i = 0; i < 6; i++) {
    count[shelf[i]] += 1;
}
printf("%d\\n", count[2]);`,
          cpp: `std::vector<int> shelf = {2, 0, 2, 1, 2, 0};
std::vector<int> count(3, 0);
for (int i = 0; i < 6; i++) {
    count[shelf[i]] += 1;
}
std::cout << count[2] << "\\n";`,
          java: `int[] shelf = {2, 0, 2, 1, 2, 0};
int[] count = new int[3];
for (int i = 0; i < 6; i++) {
    count[shelf[i]] += 1;
}
System.out.println(count[2]);`,
          python: `shelf = [2, 0, 2, 1, 2, 0]
count = [0] * 3
for i in range(6):
    count[shelf[i]] += 1
print(count[2])`,
        },
        options: ['2', '3', '6', '4'],
        answer: 1,
        why: 'count[2] 是編號 2 的包裹有幾個：第 1、3、5 個都是 2，所以是 3。數完整個 count 是 2、1、3。答 2 是把 count[2] 看成 shelf[2]，讀到的是第三個包裹的編號；6 是全部的包裹數，那是三格加起來；4 是最後一個 2 在 shelf 裡的位置，count 記的是個數，不是位置。',
        program: {
          c: '#include <stdio.h>\nint main(void) {\n    int shelf[] = {2, 0, 2, 1, 2, 0};\n    int count[3] = {0};\n    for (int i = 0; i < 6; i++) {\n        count[shelf[i]] += 1;\n    }\n    printf("%d\\n", count[2]);\n    return 0;\n}\n',
          cpp: '#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> shelf = {2, 0, 2, 1, 2, 0};\n    std::vector<int> count(3, 0);\n    for (int i = 0; i < 6; i++) {\n        count[shelf[i]] += 1;\n    }\n    std::cout << count[2] << "\\n";\n}\n',
          java: 'public class Main {\n    public static void main(String[] args) {\n        int[] shelf = {2, 0, 2, 1, 2, 0};\n        int[] count = new int[3];\n        for (int i = 0; i < 6; i++) {\n            count[shelf[i]] += 1;\n        }\n        System.out.println(count[2]);\n    }\n}\n',
          python: 'shelf = [2, 0, 2, 1, 2, 0]\ncount = [0] * 3\nfor i in range(6):\n    count[shelf[i]] += 1\nprint(count[2])\n',
        },
        output: '3',
      },
      {
        kind: '程式填空',
        prompt: 'n 個包裹的編號是 0 到 k 的整數。____ 要填什麼，count 的格子才剛好夠用？',
        code: {
          c: `int *count = calloc(____, sizeof(int));
for (int i = 0; i < n; i++) {
    count[shelf[i]] += 1;
}`,
          cpp: `std::vector<int> count(____, 0);
for (int i = 0; i < n; i++) {
    count[shelf[i]] += 1;
}`,
          java: `int[] count = new int[____];
for (int i = 0; i < n; i++) {
    count[shelf[i]] += 1;
}`,
          python: `count = [0] * ____
for i in range(n):
    count[shelf[i]] += 1`,
        },
        options: ['n', 'k', 'k + 1', 'n + 1'],
        answer: 2,
        why: '格子是照編號開的，0 到 k 一共 k + 1 種，所以填 k + 1。填 k 的話，最後一格是 count[k − 1]，碰到編號 k 的包裹就寫到陣列外面。n 和 n + 1 是包裹的個數，跟編號的範圍沒有關係：4 個包裹、編號到 9 的時候格子不夠；2000 個包裹、編號只到 3 的時候又白開了一千多格。',
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: '#include <stdio.h>\n#include <stdlib.h>\nint main(void) {\n    int shelf[] = {3, 0, 2, 3};\n    int n = 4, k = 3;\n    int ____ = k + 1;\n    int *count = calloc(____, sizeof(int));\n    for (int i = 0; i < n; i++) {\n        count[shelf[i]] += 1;\n    }\n    printf("%d\\n", count[k]);\n    free(count);\n    return 0;\n}\n',
          cpp: '#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> shelf = {3, 0, 2, 3};\n    int n = 4, k = 3;\n    int ____ = k + 1;\n    std::vector<int> count(____, 0);\n    for (int i = 0; i < n; i++) {\n        count[shelf[i]] += 1;\n    }\n    std::cout << count[k] << "\\n";\n}\n',
          java: 'public class Main {\n    public static void main(String[] args) {\n        int[] shelf = {3, 0, 2, 3};\n        int n = 4, k = 3;\n        int ____ = k + 1;\n        int[] count = new int[____];\n        for (int i = 0; i < n; i++) {\n            count[shelf[i]] += 1;\n        }\n        System.out.println(count[k]);\n    }\n}\n',
          python: 'shelf = [3, 0, 2, 3]\nn, k = 4, 3\n____ = k + 1\ncount = [0] * ____\nfor i in range(n):\n    count[shelf[i]] += 1\nprint(count[k])\n',
        },
        output: '2',
      },
      {
        kind: '程式效能分析',
        prompt: '2000 個包裹（n = 2000）、編號 1 到 100（k = 100）。下面這段程式用 ops 數做了幾步，印出多少？',
        code: {
          c: `int ops = 0;
for (int i = 0; i < n; i++) {
    count[shelf[i]] += 1;
    ops += 1;
}
for (int v = 1; v <= k; v++) {
    ops += 1;
    for (int j = 0; j < count[v]; j++) {
        out[pos] = v;
        pos += 1;
        ops += 1;
    }
}
printf("%d\\n", ops);`,
          cpp: `int ops = 0;
for (int i = 0; i < n; i++) {
    count[shelf[i]] += 1;
    ops += 1;
}
for (int v = 1; v <= k; v++) {
    ops += 1;
    for (int j = 0; j < count[v]; j++) {
        out[pos] = v;
        pos += 1;
        ops += 1;
    }
}
std::cout << ops << "\\n";`,
          java: `int ops = 0;
for (int i = 0; i < n; i++) {
    count[shelf[i]] += 1;
    ops += 1;
}
for (int v = 1; v <= k; v++) {
    ops += 1;
    for (int j = 0; j < count[v]; j++) {
        out[pos] = v;
        pos += 1;
        ops += 1;
    }
}
System.out.println(ops);`,
          python: `ops = 0
for i in range(n):
    count[shelf[i]] += 1
    ops += 1
for v in range(1, k + 1):
    ops += 1
    for j in range(count[v]):
        out[pos] = v
        pos += 1
        ops += 1
print(ops)`,
        },
        options: ['200000', '4000', '4100', '2100'],
        answer: 2,
        why: '數的那一趟每個包裹 1 步，共 2000；放回去的時候每一格走到算 1 步，共 100；每寫一個包裹 1 步，所有格子加起來剛好是 2000 個。2000 + 100 + 2000 = 4100，也就是 2n + k。200000 是 n × k，以為每一格都要把 2000 個包裹看一遍，但裡面那圈只跑那一格的個數；4000 忘了空的格子也要走到；2100 忘了放回去的那 2000 步。',
        program: {
          c: '#include <stdio.h>\nint main(void) {\n    int n = 2000, k = 100, pos = 0;\n    int shelf[2000], out[2000], count[101] = {0};\n    for (int i = 0; i < n; i++) {\n        shelf[i] = i % k + 1;\n    }\n    int ops = 0;\n    for (int i = 0; i < n; i++) {\n        count[shelf[i]] += 1;\n        ops += 1;\n    }\n    for (int v = 1; v <= k; v++) {\n        ops += 1;\n        for (int j = 0; j < count[v]; j++) {\n            out[pos] = v;\n            pos += 1;\n            ops += 1;\n        }\n    }\n    printf("%d\\n", ops);\n    return 0;\n}\n',
          cpp: '#include <iostream>\n#include <vector>\nint main() {\n    int n = 2000, k = 100, pos = 0;\n    std::vector<int> shelf(n), out(n), count(k + 1, 0);\n    for (int i = 0; i < n; i++) {\n        shelf[i] = i % k + 1;\n    }\n    int ops = 0;\n    for (int i = 0; i < n; i++) {\n        count[shelf[i]] += 1;\n        ops += 1;\n    }\n    for (int v = 1; v <= k; v++) {\n        ops += 1;\n        for (int j = 0; j < count[v]; j++) {\n            out[pos] = v;\n            pos += 1;\n            ops += 1;\n        }\n    }\n    std::cout << ops << "\\n";\n}\n',
          java: 'public class Main {\n    public static void main(String[] args) {\n        int n = 2000, k = 100, pos = 0;\n        int[] shelf = new int[n], out = new int[n], count = new int[k + 1];\n        for (int i = 0; i < n; i++) {\n            shelf[i] = i % k + 1;\n        }\n        int ops = 0;\n        for (int i = 0; i < n; i++) {\n            count[shelf[i]] += 1;\n            ops += 1;\n        }\n        for (int v = 1; v <= k; v++) {\n            ops += 1;\n            for (int j = 0; j < count[v]; j++) {\n                out[pos] = v;\n                pos += 1;\n                ops += 1;\n            }\n        }\n        System.out.println(ops);\n    }\n}\n',
          python: 'n, k, pos = 2000, 100, 0\nshelf = [i % k + 1 for i in range(n)]\nout = [0] * n\ncount = [0] * (k + 1)\nops = 0\nfor i in range(n):\n    count[shelf[i]] += 1\n    ops += 1\nfor v in range(1, k + 1):\n    ops += 1\n    for j in range(count[v]):\n        out[pos] = v\n        pos += 1\n        ops += 1\nprint(ops)\n',
        },
        output: '4100',
      },
    ],
    // 課外補充：考試範圍外、知道了更順手的兩種延伸
    extra: [
      '桶排序（bucket sort）：範圍太大、或資料是小數的時候，改成一格收一段範圍，例如 0 到 9 分一格、10 到 19 分一格。每一格裡面再用別的方法排好，最後照格子接起來。資料分得越平均，每一格越小，就越快。',
      '語言內建的排序都是比較排序（C 的 qsort、C++ 的 std::sort、Java 的 Arrays.sort、Python 的 sorted），因為它們不知道你的資料範圍。知道範圍不大的人是你，所以這一招要自己寫。',
    ],
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'counting_sort', page);
})(typeof window !== 'undefined' ? window : globalThis);
