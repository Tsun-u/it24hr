// classroom/algorithms/radix_sort.js — 演算法進階篇「基數排序」這一頁：講義內容、程式追蹤器的程式和步驟、試試看（寫法見 classroom-handout skill）
(function (root) {
  const page = {
    layout: 'program',
    analogy: '這次 2000 個包裹要照 8 位數的追蹤碼排，號碼有一億種，照上一頁的做法得畫一億個格子，倉庫根本放不下。老手還是只畫了 10 個格子，把全部的包裹分了 8 趟就排好了。更奇怪的是，他第一趟看的是最後一位數。從最不重要的那一位開始分，為什麼最後反而排得對？',
    // 複習：上一頁的計數排序要照號碼的範圍開格子，範圍一大就開不起；quote 是這頁的核心想法
    review: [
      { text: '上一頁的計數排序，是號碼有幾種就開幾個格子：1 到 100 號開 100 格，很划算。可是 8 位數的追蹤碼從 00000000 到 99999999，要開一億格，就為了放 2000 個包裹；光是把空格子走一遍，就比排序本身還久。', see: 'counting_sort' },
      { quote: '號碼太長，就不要一次看完：一次只看一位數，10 個格子就夠，多分幾趟。' },
    ],
    summary: '每一趟只看一位數，0 到 9 剛好 10 個格子，分完照格子的順序收回來。從最後一位開始，是因為越晚分的那一位說話越大聲，最重要的第一位要留到最後；而每一趟都照原本的先後放進格子，前面幾趟排好的順序就留在同一格裡，不會被打亂。下次碰到很長的號碼、或是要照好幾個欄位排的資料（先比年、再比月、再比日），就可以從最不重要的那一欄開始，一欄一欄穩穩地排。',
    uses: [
      '整理一副撲克牌：先照點數分成 13 疊、從 A 到 K 疊起來，再照花色分成 4 疊。第二次分的時候，每一疊裡面的點數還是照順序的，收起來就是照花色、點數排好的一副牌。',
      '試算表照日期排：先照「日」排一次、再照「月」排、最後照「年」排，結果就是年、月、日的順序。前提是排序功能會保留原本的先後，常見的試算表都會。',
      '打孔卡的年代，分類機一次只能照卡片上的一欄，把卡片分進不同的槽。操作員就是從最後一欄開始，一欄分完、收起來，再分前一欄。',
      '程式裡排大量的整數、學號、YYYYMMDD 的日期、固定長度的字串：位數固定、個數很多的時候，一位一位排比兩個兩個比還快。',
      '研究所考試：基數排序為什麼要從最低位開始、每一趟為什麼一定要用穩定的排序，是常見的問答題。',
    ],
    concept: [
      { text: '基數排序（radix sort）把號碼拆成一位一位，每一趟只照其中一位排，用的就是上一頁的計數排序：一位數只有 0 到 9，開 10 格就好。有幾位數就排幾趟。radix 是「基數」，也就是幾進位的那個數字，十進位的基數是 10。', see: 'counting_sort' },
      '從最後一位開始，叫 LSD（least significant digit，最低位優先）。圖解裡的 21、13、31、10：第一趟照個位分，收回來是 10、21、31、13；第二趟照十位分，收回來是 10、13、21、31，排好了。',
      '為什麼這樣會對？看最後一趟：它照最高位分，最高位不一樣的，誰前誰後這一趟就決定了。最高位一樣的會掉進同一格，例如 10 和 13；它們在格子裡的先後，是上一趟留下來的，而上一趟已經照個位把 10 排在 13 前面。位數更多也一樣：每一趟都只負責自己那一位，那一位相同的，就交給前面幾趟已經排好的順序。',
      { text: '所以每一趟都必須穩定（stable）：同一格裡的東西，要維持放進來之前的先後。上一頁實作裡「先累計、再從最後一個往前放」的寫法，就是為了這件事。', see: 'ds/sorting' },
      '取出某一位數的寫法：先除掉後面不要的位數，再取除以 10 的餘數。個位是 x % 10，十位是 x / 10 % 10，百位是 x / 100 % 10（Python 的整數除法寫 //）。程式裡用一個變數 place 記現在看哪一位，每一趟乘以 10。',
      'n 個號碼、每個 d 位數、每一位有 k 種（十進位是 10）：一趟是 n + k 步，d 趟就是 O(d × (n + k))。位數固定的時候，n 變成兩倍，時間也只變成兩倍。',
    ],
    traps: [
      { wrong: '從最高位開始、一位一位往後排，結果也一樣', right: '用同樣的做法會排錯。21 和 13 先照十位排是 13、21，再照個位排變成 21、13：後面那一趟說話比較大聲，把前面的結果蓋掉了。所以最重要的那一位要留到最後。' },
      { wrong: '每一趟隨便用哪一種排序都可以', right: '一定要用穩定的排序。照十位排的時候，10 和 13 在同一格；要是這一趟把它們前後對調，上一趟照個位排好的結果就白費了。' },
      { wrong: '基數排序是 O(n)，所以一定比合併排序快', right: '是 O(d × (n + k))，位數 d 也要乘進去。2000 個 8 位數要分 8 趟，大約 32000 步，合併排序大約只比 20000 次。包裹多到一百萬個的時候，基數排序還是 8 趟、大約 1600 萬步，合併排序要比將近 1900 萬次，之後才越拉越開。' },
      { wrong: '號碼的位數不一樣長，就不能用基數排序', right: '位數少的，前面當成有 0 就好：7 看成 007。取十位、百位的時候算出來自然是 0，會被分到第 0 格、排在前面。' },
      { wrong: '取十位數就是 x % 100', right: 'x % 100 是最後兩位。472 % 100 是 72；要的是 7，寫成 472 / 10 % 10：先除以 10 把個位丟掉，再取餘數。' },
      { wrong: '負數也可以直接丟進去排', right: '負數取餘數的結果，每種語言不一樣（C、C++、Java 的 −7 % 10 是 −7，Python 是 3），拿來當格子的編號會出錯。常見的做法是負數和正數分開排，或是全部先加上一個數，變成 0 以上再排。' },
    ],
    // 程式追蹤器：基數排序的其中一趟（照 place 那一位做穩定的計數排序）。兩組輸入剛好是同一批號碼的第一趟和第二趟：第二趟的輸入是第一趟的結果
    trace: {
      inputs: [
        { label: '第一趟：看個位', values: { data: '21, 13, 31, 10', place: 1 } },
        { label: '第二趟：看十位', values: { data: '10, 21, 31, 13', place: 10 } },
      ],
      code: {
        c: `#include <stdio.h>

int main(void) {
    int a[] = {{{data}}};
    int place = {{place}};
    int n = 4;
    int count[4] = {0};                  // 這幾個號碼只用到 0～3，開 4 格就夠
    for (int i = 0; i < n; i++) {
        count[a[i] / place % 10] += 1;
    }
    for (int d = 1; d < 4; d++) {
        count[d] += count[d - 1];
    }
    int out[4] = {0};
    for (int i = n - 1; i >= 0; i--) {
        int d = a[i] / place % 10;
        count[d] -= 1;
        out[count[d]] = a[i];
    }
    printf("%d %d %d %d\\n", out[0], out[1], out[2], out[3]);
    return 0;
}
`,
        cpp: `#include <iostream>
#include <vector>

int main() {
    std::vector<int> a = {{{data}}};
    int place = {{place}};
    int n = 4;
    std::vector<int> count(4, 0);        // 這幾個號碼只用到 0～3，開 4 格就夠
    for (int i = 0; i < n; i++) {
        count[a[i] / place % 10] += 1;
    }
    for (int d = 1; d < 4; d++) {
        count[d] += count[d - 1];
    }
    std::vector<int> out(n, 0);
    for (int i = n - 1; i >= 0; i--) {
        int d = a[i] / place % 10;
        count[d] -= 1;
        out[count[d]] = a[i];
    }
    std::cout << out[0] << " " << out[1] << " " << out[2] << " " << out[3] << "\\n";
    return 0;
}
`,
        java: `public class Main {
    public static void main(String[] args) {
        int[] a = {{{data}}};
        int place = {{place}};
        int n = 4;
        int[] count = new int[4];            // 這幾個號碼只用到 0～3，開 4 格就夠
        for (int i = 0; i < n; i++) {
            count[a[i] / place % 10] += 1;
        }
        for (int d = 1; d < 4; d++) {
            count[d] += count[d - 1];
        }
        int[] out = new int[n];
        for (int i = n - 1; i >= 0; i--) {
            int d = a[i] / place % 10;
            count[d] -= 1;
            out[count[d]] = a[i];
        }
        System.out.println(out[0] + " " + out[1] + " " + out[2] + " " + out[3]);
    }
}
`,
        python: `a = [{{data}}]
place = {{place}}
n = 4
count = [0] * 4                          # 這幾個號碼只用到 0～3，開 4 格就夠
for i in range(n):
    count[a[i] // place % 10] += 1
for d in range(1, 4):
    count[d] += count[d - 1]
out = [0] * n
for i in range(n - 1, -1, -1):
    d = a[i] // place % 10
    count[d] -= 1
    out[count[d]] = a[i]
print(out[0], out[1], out[2], out[3])
`,
      },
      lines: {
        c: { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9, 7: 11, 8: 12, 9: 14, 10: 15, 11: 16, 12: 17, 13: 18, 14: 20 },
        cpp: { 1: 5, 2: 6, 3: 7, 4: 8, 5: 9, 6: 10, 7: 12, 8: 13, 9: 15, 10: 16, 11: 17, 12: 18, 13: 19, 14: 21 },
        java: { 1: 3, 2: 4, 3: 5, 4: 6, 5: 7, 6: 8, 7: 10, 8: 11, 9: 13, 10: 14, 11: 15, 12: 16, 13: 17, 14: 19 },
      },
    // TRACE-RUNS-BEGIN（scripts/build-traces.js 產生，不要手改）
    runs: {
      "第一趟：看個位": [
        {"line":1,"vars":{"a":[21,13,31,10]},"out":""},
        {"line":2,"vars":{"a":[21,13,31,10],"place":1},"out":""},
        {"line":3,"vars":{"a":[21,13,31,10],"place":1,"n":4},"out":""},
        {"line":4,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,0,0,0]},"out":""},
        {"line":5,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,0,0,0],"i":0},"out":"","cond":true},
        {"line":6,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,1,0,0],"i":0},"out":""},
        {"line":5,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,1,0,0],"i":1},"out":"","cond":true},
        {"line":6,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,1,0,1],"i":1},"out":""},
        {"line":5,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,1,0,1],"i":2},"out":"","cond":true},
        {"line":6,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,0,1],"i":2},"out":""},
        {"line":5,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,0,1],"i":3},"out":"","cond":true},
        {"line":6,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,2,0,1],"i":3},"out":""},
        {"line":5,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,2,0,1],"i":3},"out":"","cond":false},
        {"line":7,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,2,0,1],"i":3,"d":1},"out":"","cond":true},
        {"line":8,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,0,1],"i":3,"d":1},"out":""},
        {"line":7,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,0,1],"i":3,"d":2},"out":"","cond":true},
        {"line":8,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,3,1],"i":3,"d":2},"out":""},
        {"line":7,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,3,1],"i":3,"d":3},"out":"","cond":true},
        {"line":8,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,3,4],"i":3,"d":3},"out":""},
        {"line":7,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,3,4],"i":3,"d":3},"out":"","cond":false},
        {"line":9,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,3,4],"i":3,"d":3,"out":[0,0,0,0]},"out":""},
        {"line":10,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,3,4],"i":3,"d":3,"out":[0,0,0,0]},"out":"","cond":true},
        {"line":11,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[1,3,3,4],"i":3,"d":0,"out":[0,0,0,0]},"out":""},
        {"line":12,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,3,3,4],"i":3,"d":0,"out":[0,0,0,0]},"out":""},
        {"line":13,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,3,3,4],"i":3,"d":0,"out":[10,0,0,0]},"out":""},
        {"line":10,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,3,3,4],"i":2,"d":0,"out":[10,0,0,0]},"out":"","cond":true},
        {"line":11,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,3,3,4],"i":2,"d":1,"out":[10,0,0,0]},"out":""},
        {"line":12,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,3,4],"i":2,"d":1,"out":[10,0,0,0]},"out":""},
        {"line":13,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,3,4],"i":2,"d":1,"out":[10,0,31,0]},"out":""},
        {"line":10,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,3,4],"i":1,"d":1,"out":[10,0,31,0]},"out":"","cond":true},
        {"line":11,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,3,4],"i":1,"d":3,"out":[10,0,31,0]},"out":""},
        {"line":12,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,3,3],"i":1,"d":3,"out":[10,0,31,0]},"out":""},
        {"line":13,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,3,3],"i":1,"d":3,"out":[10,0,31,13]},"out":""},
        {"line":10,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,3,3],"i":0,"d":3,"out":[10,0,31,13]},"out":"","cond":true},
        {"line":11,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,2,3,3],"i":0,"d":1,"out":[10,0,31,13]},"out":""},
        {"line":12,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,1,3,3],"i":0,"d":1,"out":[10,0,31,13]},"out":""},
        {"line":13,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,1,3,3],"i":0,"d":1,"out":[10,21,31,13]},"out":""},
        {"line":10,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,1,3,3],"i":0,"d":1,"out":[10,21,31,13]},"out":"","cond":false},
        {"line":14,"vars":{"a":[21,13,31,10],"place":1,"n":4,"count":[0,1,3,3],"i":0,"d":1,"out":[10,21,31,13]},"out":"10 21 31 13\n"},
      ],
      "第二趟：看十位": [
        {"line":1,"vars":{"a":[10,21,31,13]},"out":""},
        {"line":2,"vars":{"a":[10,21,31,13],"place":10},"out":""},
        {"line":3,"vars":{"a":[10,21,31,13],"place":10,"n":4},"out":""},
        {"line":4,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,0,0,0]},"out":""},
        {"line":5,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,0,0,0],"i":0},"out":"","cond":true},
        {"line":6,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,0,0],"i":0},"out":""},
        {"line":5,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,0,0],"i":1},"out":"","cond":true},
        {"line":6,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,1,0],"i":1},"out":""},
        {"line":5,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,1,0],"i":2},"out":"","cond":true},
        {"line":6,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,1,1],"i":2},"out":""},
        {"line":5,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,1,1],"i":3},"out":"","cond":true},
        {"line":6,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,1,1],"i":3},"out":""},
        {"line":5,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,1,1],"i":3},"out":"","cond":false},
        {"line":7,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,1,1],"i":3,"d":1},"out":"","cond":true},
        {"line":8,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,1,1],"i":3,"d":1},"out":""},
        {"line":7,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,1,1],"i":3,"d":2},"out":"","cond":true},
        {"line":8,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,3,1],"i":3,"d":2},"out":""},
        {"line":7,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,3,1],"i":3,"d":3},"out":"","cond":true},
        {"line":8,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,3,4],"i":3,"d":3},"out":""},
        {"line":7,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,3,4],"i":3,"d":3},"out":"","cond":false},
        {"line":9,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,3,4],"i":3,"d":3,"out":[0,0,0,0]},"out":""},
        {"line":10,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,3,4],"i":3,"d":3,"out":[0,0,0,0]},"out":"","cond":true},
        {"line":11,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,2,3,4],"i":3,"d":1,"out":[0,0,0,0]},"out":""},
        {"line":12,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,3,4],"i":3,"d":1,"out":[0,0,0,0]},"out":""},
        {"line":13,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,3,4],"i":3,"d":1,"out":[0,13,0,0]},"out":""},
        {"line":10,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,3,4],"i":2,"d":1,"out":[0,13,0,0]},"out":"","cond":true},
        {"line":11,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,3,4],"i":2,"d":3,"out":[0,13,0,0]},"out":""},
        {"line":12,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,3,3],"i":2,"d":3,"out":[0,13,0,0]},"out":""},
        {"line":13,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,3,3],"i":2,"d":3,"out":[0,13,0,31]},"out":""},
        {"line":10,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,3,3],"i":1,"d":3,"out":[0,13,0,31]},"out":"","cond":true},
        {"line":11,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,3,3],"i":1,"d":2,"out":[0,13,0,31]},"out":""},
        {"line":12,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,2,3],"i":1,"d":2,"out":[0,13,0,31]},"out":""},
        {"line":13,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,2,3],"i":1,"d":2,"out":[0,13,21,31]},"out":""},
        {"line":10,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,2,3],"i":0,"d":2,"out":[0,13,21,31]},"out":"","cond":true},
        {"line":11,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,1,2,3],"i":0,"d":1,"out":[0,13,21,31]},"out":""},
        {"line":12,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,0,2,3],"i":0,"d":1,"out":[0,13,21,31]},"out":""},
        {"line":13,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,0,2,3],"i":0,"d":1,"out":[10,13,21,31]},"out":""},
        {"line":10,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,0,2,3],"i":0,"d":1,"out":[10,13,21,31]},"out":"","cond":false},
        {"line":14,"vars":{"a":[10,21,31,13],"place":10,"n":4,"count":[0,0,2,3],"i":0,"d":1,"out":[10,13,21,31]},"out":"10 13 21 31\n"},
      ],
    },
    // TRACE-RUNS-END
    },
    // 圖解：四個兩位數的號碼排三列：進貨的順序、照個位分完、照十位分完；每一列這一趟看的那一位上黃色
    figure({ svgEl, svgText, rough, INK, FILL, NEW }) {
      const s = svgEl(320, 200), rc = rough.svg(s);
      const box = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const label = (x, y, text, size = 13, muted = false) => { const t = svgText(s, x, y, text, size); if (muted) t.setAttribute('fill', '#57606a'); };
      // 一列四個號碼；digit 是這一趟看的那一位（0 十位、1 個位），沒有就不標
      const row = (y, codes, digit, seed) => codes.forEach((code, i) => {
        const x = 54 + i * 56;
        s.append(rc.rectangle(x, y, 44, 30, { ...box, seed: seed + i, fill: FILL }));
        if (digit !== null) s.append(rc.rectangle(x + 4 + digit * 18, y + 4, 18, 22, { ...box, strokeWidth: 1, seed: seed + 10 + i, fill: NEW }));
        [...String(code)].forEach((ch, j) => label(x + 13 + j * 18, y + 15, ch, 15));
      });
      label(160, 12, '進貨的順序', 12, true);
      row(22, [21, 13, 31, 10], null, 20);
      label(160, 68, '第一趟：照個位分進格子，再收回來', 12, true);
      row(78, [10, 21, 31, 13], 1, 40);
      label(160, 124, '第二趟：照十位', 12, true);
      row(134, [10, 13, 21, 31], 0, 60);
      label(160, 184, '十位一樣的 10 和 13，還是上一趟排好的先後', 12);
      return s;
    },
    code: {
      c: `#include <stdio.h>

// 號碼都是 0 以上的整數，最多 100 個
void radix_sort(int codes[], int n) {
    int biggest = codes[0];
    for (int i = 1; i < n; i++) {
        if (codes[i] > biggest) {
            biggest = codes[i];
        }
    }
    int out[100];
    // 最大的號碼還有這一位，就再分一趟
    for (int place = 1; biggest / place > 0; place *= 10) {
        int count[10] = {0};
        for (int i = 0; i < n; i++) {
            count[codes[i] / place % 10] += 1;
        }
        for (int d = 1; d < 10; d++) {
            count[d] += count[d - 1];
        }
        // 從後面往前放，這一位相同的維持原本的先後
        for (int i = n - 1; i >= 0; i--) {
            int d = codes[i] / place % 10;
            count[d] -= 1;
            out[count[d]] = codes[i];
        }
        for (int i = 0; i < n; i++) {
            codes[i] = out[i];
        }
    }
}

int main(void) {
    int codes[] = {614, 38, 207, 951, 46, 380, 7, 529};
    radix_sort(codes, 8);
    for (int i = 0; i < 8; i++) {
        printf("%s%d", i ? " " : "", codes[i]);
    }
    printf("\\n");
    return 0;
}
`,
      cpp: `#include <algorithm>
#include <iostream>
#include <vector>

// 號碼都是 0 以上的整數
void radix_sort(std::vector<int>& codes) {
    int biggest = *std::max_element(codes.begin(), codes.end());
    std::vector<int> out(codes.size());
    // 最大的號碼還有這一位，就再分一趟
    for (int place = 1; biggest / place > 0; place *= 10) {
        std::vector<int> count(10, 0);
        for (int x : codes) {
            count[x / place % 10] += 1;
        }
        for (int d = 1; d < 10; d++) {
            count[d] += count[d - 1];
        }
        // 從後面往前放，這一位相同的維持原本的先後
        for (int i = (int)codes.size() - 1; i >= 0; i--) {
            int d = codes[i] / place % 10;
            count[d] -= 1;
            out[count[d]] = codes[i];
        }
        codes = out;
    }
}

int main() {
    std::vector<int> codes = {614, 38, 207, 951, 46, 380, 7, 529};
    radix_sort(codes);
    for (size_t i = 0; i < codes.size(); i++) {
        std::cout << (i ? " " : "") << codes[i];
    }
    std::cout << "\\n";
    return 0;
}
`,
      java: `public class Main {
    // 號碼都是 0 以上的整數
    static void radixSort(int[] codes) {
        int biggest = codes[0];
        for (int x : codes) {
            biggest = Math.max(biggest, x);
        }
        int[] out = new int[codes.length];
        // 最大的號碼還有這一位，就再分一趟
        for (int place = 1; biggest / place > 0; place *= 10) {
            int[] count = new int[10];
            for (int x : codes) {
                count[x / place % 10] += 1;
            }
            for (int d = 1; d < 10; d++) {
                count[d] += count[d - 1];
            }
            // 從後面往前放，這一位相同的維持原本的先後
            for (int i = codes.length - 1; i >= 0; i--) {
                int d = codes[i] / place % 10;
                count[d] -= 1;
                out[count[d]] = codes[i];
            }
            System.arraycopy(out, 0, codes, 0, codes.length);
        }
    }

    public static void main(String[] args) {
        int[] codes = {614, 38, 207, 951, 46, 380, 7, 529};
        radixSort(codes);
        StringBuilder line = new StringBuilder();
        for (int i = 0; i < codes.length; i++) {
            line.append(i > 0 ? " " : "").append(codes[i]);
        }
        System.out.println(line);
    }
}
`,
      python: `def radix_sort(codes):                   # 號碼都是 0 以上的整數
    biggest = max(codes)
    place = 1
    while biggest // place > 0:          # 最大的號碼還有這一位，就再分一趟
        count = [0] * 10
        for x in codes:
            count[x // place % 10] += 1
        for d in range(1, 10):
            count[d] += count[d - 1]
        out = [0] * len(codes)
        for x in reversed(codes):        # 從後面往前放，這一位相同的維持原本的先後
            d = x // place % 10
            count[d] -= 1
            out[count[d]] = x
        codes = out
        place *= 10
    return codes


codes = [614, 38, 207, 951, 46, 380, 7, 529]
print(*radix_sort(codes))
`,
      output: '7 38 46 207 380 529 614 951',
    },
    // 跑幾步：n 個號碼、每個 d 位數、每一位 k 種
    cost: {
      rows: [
        ['一趟：數一遍、把格子走一遍、放回去', '2n + k 步，O(n + k)'],
        ['一共分幾趟', 'd 趟，號碼有幾位就幾趟'],
        ['合起來', 'O(d × (n + k))'],
        ['多用的空間', '放結果的 n 格，加上 k 個格子'],
      ],
      note: { text: '2000 個 8 位數：一趟 2 × 2000 + 10 = 4010 步，8 趟是 32080 步。一次看兩位數、開 100 個格子的話，只要 4 趟，4 × (4000 + 100) = 16400 步。Big-O 的意思和怎麼算，在資料結構的附錄。', see: 'ds/complexity' },
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: '程式運行追蹤',
        prompt: '四個號碼是 52、17、41、32。下面這段程式照個位數排了一趟，印出什麼？',
        code: {
          c: `int a[] = {52, 17, 41, 32};
int count[10] = {0};
for (int i = 0; i < 4; i++) {
    count[a[i] % 10] += 1;
}
for (int d = 1; d < 10; d++) {
    count[d] += count[d - 1];
}
int out[4];
for (int i = 3; i >= 0; i--) {
    int d = a[i] % 10;
    count[d] -= 1;
    out[count[d]] = a[i];
}
printf("%d %d\\n", out[1], out[2]);`,
          cpp: `std::vector<int> a = {52, 17, 41, 32};
std::vector<int> count(10, 0);
for (int i = 0; i < 4; i++) {
    count[a[i] % 10] += 1;
}
for (int d = 1; d < 10; d++) {
    count[d] += count[d - 1];
}
std::vector<int> out(4);
for (int i = 3; i >= 0; i--) {
    int d = a[i] % 10;
    count[d] -= 1;
    out[count[d]] = a[i];
}
std::cout << out[1] << " " << out[2] << "\\n";`,
          java: `int[] a = {52, 17, 41, 32};
int[] count = new int[10];
for (int i = 0; i < 4; i++) {
    count[a[i] % 10] += 1;
}
for (int d = 1; d < 10; d++) {
    count[d] += count[d - 1];
}
int[] out = new int[4];
for (int i = 3; i >= 0; i--) {
    int d = a[i] % 10;
    count[d] -= 1;
    out[count[d]] = a[i];
}
System.out.println(out[1] + " " + out[2]);`,
          python: `a = [52, 17, 41, 32]
count = [0] * 10
for i in range(4):
    count[a[i] % 10] += 1
for d in range(1, 10):
    count[d] += count[d - 1]
out = [0] * 4
for i in range(3, -1, -1):
    d = a[i] % 10
    count[d] -= 1
    out[count[d]] = a[i]
print(out[1], out[2])`,
        },
        options: ['32 52', '52 32', '32 41', '17 41'],
        answer: 1,
        why: '個位數是 2、7、1、2，照個位排一趟是 41、52、32、17，第 1、2 格是 52 和 32：個位一樣是 2，原本 52 在前面，排完還是在前面。32 52 是把同一格的兩個前後對調了，從後面往前放就是為了不要這樣；32 41 是以為一趟就整個排好（17、32、41、52），這一趟只管個位，十位還沒看；17 41 是原本的 a，排好的結果放在 out。',
        program: {
          c: '#include <stdio.h>\nint main(void) {\n    int a[] = {52, 17, 41, 32};\n    int count[10] = {0};\n    for (int i = 0; i < 4; i++) {\n        count[a[i] % 10] += 1;\n    }\n    for (int d = 1; d < 10; d++) {\n        count[d] += count[d - 1];\n    }\n    int out[4];\n    for (int i = 3; i >= 0; i--) {\n        int d = a[i] % 10;\n        count[d] -= 1;\n        out[count[d]] = a[i];\n    }\n    printf("%d %d\\n", out[1], out[2]);\n    return 0;\n}\n',
          cpp: '#include <iostream>\n#include <vector>\nint main() {\n    std::vector<int> a = {52, 17, 41, 32};\n    std::vector<int> count(10, 0);\n    for (int i = 0; i < 4; i++) {\n        count[a[i] % 10] += 1;\n    }\n    for (int d = 1; d < 10; d++) {\n        count[d] += count[d - 1];\n    }\n    std::vector<int> out(4);\n    for (int i = 3; i >= 0; i--) {\n        int d = a[i] % 10;\n        count[d] -= 1;\n        out[count[d]] = a[i];\n    }\n    std::cout << out[1] << " " << out[2] << "\\n";\n}\n',
          java: 'public class Main {\n    public static void main(String[] args) {\n        int[] a = {52, 17, 41, 32};\n        int[] count = new int[10];\n        for (int i = 0; i < 4; i++) {\n            count[a[i] % 10] += 1;\n        }\n        for (int d = 1; d < 10; d++) {\n            count[d] += count[d - 1];\n        }\n        int[] out = new int[4];\n        for (int i = 3; i >= 0; i--) {\n            int d = a[i] % 10;\n            count[d] -= 1;\n            out[count[d]] = a[i];\n        }\n        System.out.println(out[1] + " " + out[2]);\n    }\n}\n',
          python: 'a = [52, 17, 41, 32]\ncount = [0] * 10\nfor i in range(4):\n    count[a[i] % 10] += 1\nfor d in range(1, 10):\n    count[d] += count[d - 1]\nout = [0] * 4\nfor i in range(3, -1, -1):\n    d = a[i] % 10\n    count[d] -= 1\n    out[count[d]] = a[i]\nprint(out[1], out[2])\n',
        },
        output: '52 32',
      },
      {
        kind: '程式填空',
        prompt: 'x 是 4725。要讓程式印出百位數的 7，____ 要填什麼？',
        code: {
          c: `int place = ____;
int digit = x / place % 10;
printf("%d\\n", digit);`,
          cpp: `int place = ____;
int digit = x / place % 10;
std::cout << digit << "\\n";`,
          java: `int place = ____;
int digit = x / place % 10;
System.out.println(digit);`,
          python: `place = ____
digit = x // place % 10
print(digit)`,
        },
        options: ['3', '10', '100', '1000'],
        answer: 2,
        why: '要先把百位後面的兩位數丟掉，所以除以 100：4725 除以 100 是 47，再取除以 10 的餘數就是 7。填 10 只丟掉個位，472 取餘數是 2，那是十位；填 1000 丟掉三位，剩下 4，是千位；3 是「第 3 位」的意思，可是 place 是拿來除的數，4725 除以 3 是 1575，取餘數得到 5，跟哪一位都沒有關係。',
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: '#include <stdio.h>\nint main(void) {\n    int x = 4725;\n    int ____ = 100;\n    int place = ____;\n    int digit = x / place % 10;\n    printf("%d\\n", digit);\n    return 0;\n}\n',
          cpp: '#include <iostream>\nint main() {\n    int x = 4725;\n    int ____ = 100;\n    int place = ____;\n    int digit = x / place % 10;\n    std::cout << digit << "\\n";\n}\n',
          java: 'public class Main {\n    public static void main(String[] args) {\n        int x = 4725;\n        int ____ = 100;\n        int place = ____;\n        int digit = x / place % 10;\n        System.out.println(digit);\n    }\n}\n',
          python: 'x = 4725\n____ = 100\nplace = ____\ndigit = x // place % 10\nprint(digit)\n',
        },
        output: '7',
      },
      {
        kind: '程式效能分析',
        prompt: '1000 個 6 位數的號碼（n = 1000、digits = 6）。下面這段程式只留下基數排序的迴圈，用 ops 數做了幾步，印出多少？',
        code: {
          c: `int ops = 0;
for (int p = 0; p < digits; p++) {
    for (int i = 0; i < n; i++) {
        ops += 1;
    }
    for (int d = 0; d < 10; d++) {
        ops += 1;
    }
    for (int i = n - 1; i >= 0; i--) {
        ops += 1;
    }
}
printf("%d\\n", ops);`,
          cpp: `int ops = 0;
for (int p = 0; p < digits; p++) {
    for (int i = 0; i < n; i++) {
        ops += 1;
    }
    for (int d = 0; d < 10; d++) {
        ops += 1;
    }
    for (int i = n - 1; i >= 0; i--) {
        ops += 1;
    }
}
std::cout << ops << "\\n";`,
          java: `int ops = 0;
for (int p = 0; p < digits; p++) {
    for (int i = 0; i < n; i++) {
        ops += 1;
    }
    for (int d = 0; d < 10; d++) {
        ops += 1;
    }
    for (int i = n - 1; i >= 0; i--) {
        ops += 1;
    }
}
System.out.println(ops);`,
          python: `ops = 0
for p in range(digits):
    for i in range(n):
        ops += 1
    for d in range(10):
        ops += 1
    for i in range(n - 1, -1, -1):
        ops += 1
print(ops)`,
        },
        options: ['2010', '12060', '60000', '6000'],
        answer: 1,
        why: '一趟是數一遍 1000 步、走過 10 個格子 10 步、放回去 1000 步，共 2010 步；6 位數要分 6 趟，6 × 2010 = 12060。2010 只算了一趟；60000 是 6 × 1000 × 10，以為每個號碼都要把 10 個格子看一遍，但數的時候是直接走到那一格；6000 只算了每一趟數的那一遍，漏了放回去和走格子。',
        program: {
          c: '#include <stdio.h>\nint main(void) {\n    int n = 1000, digits = 6;\n    int ops = 0;\n    for (int p = 0; p < digits; p++) {\n        for (int i = 0; i < n; i++) {\n            ops += 1;\n        }\n        for (int d = 0; d < 10; d++) {\n            ops += 1;\n        }\n        for (int i = n - 1; i >= 0; i--) {\n            ops += 1;\n        }\n    }\n    printf("%d\\n", ops);\n    return 0;\n}\n',
          cpp: '#include <iostream>\nint main() {\n    int n = 1000, digits = 6;\n    int ops = 0;\n    for (int p = 0; p < digits; p++) {\n        for (int i = 0; i < n; i++) {\n            ops += 1;\n        }\n        for (int d = 0; d < 10; d++) {\n            ops += 1;\n        }\n        for (int i = n - 1; i >= 0; i--) {\n            ops += 1;\n        }\n    }\n    std::cout << ops << "\\n";\n}\n',
          java: 'public class Main {\n    public static void main(String[] args) {\n        int n = 1000, digits = 6;\n        int ops = 0;\n        for (int p = 0; p < digits; p++) {\n            for (int i = 0; i < n; i++) {\n                ops += 1;\n            }\n            for (int d = 0; d < 10; d++) {\n                ops += 1;\n            }\n            for (int i = n - 1; i >= 0; i--) {\n                ops += 1;\n            }\n        }\n        System.out.println(ops);\n    }\n}\n',
          python: 'n, digits = 1000, 6\nops = 0\nfor p in range(digits):\n    for i in range(n):\n        ops += 1\n    for d in range(10):\n        ops += 1\n    for i in range(n - 1, -1, -1):\n        ops += 1\nprint(ops)\n',
        },
        output: '12060',
      },
    ],
    // 課外補充：考試範圍外、知道了更順手的兩種延伸
    extra: [
      '從最高位開始的版本叫 MSD（most significant digit，最高位優先）：先照第一位分成 10 格，每一格裡面再各自照下一位分，一層一層往下。它不用把整批資料合起來重排，排長短不一的字串時常用：照第一個字母分、再照第二個字母分，跟查字典的順序一樣。',
      '一次不一定只看一位十進位的數字。電腦裡的整數是二進位，實務上常常一次看 8 個位元，也就是 256 個格子；32 位元的整數只要分 4 趟。格子開多一點、趟數就少一點，兩邊怎麼取捨，看的就是 d × (n + k) 這條式子。',
    ],
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'radix_sort', page);
})(typeof window !== 'undefined' ? window : globalThis);
