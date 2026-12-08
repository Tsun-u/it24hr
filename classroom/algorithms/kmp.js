// classroom/algorithms/kmp.js — 演算法進階篇「KMP 字串比對」這一頁：講義內容、程式追蹤器的程式和步驟、試試看（寫法見 classroom-handout skill）
(function (root) {
  const page = {
    layout: 'program',
    analogy: '家裡電子鎖的密碼是 1213。這種鎖有個防偷看的功能：前面可以先亂按幾個數字，只要最後連著按出 1213 就會開。有一天你手滑，按成了 1 2 1 2 1 3。最後四個數字明明就是 1213，門會開嗎？鎖每個按鍵只聽一次、不能倒回去重聽，它要怎麼知道？',
    // 複習：兩種直覺的做法，一種會漏、一種太慢；quote 是這頁的核心想法
    review: [
      { text: '字串那一頁說過，字串是一格一格排好的字，可以一個一個拿出來比。在一長串裡找一小段，靠的就是這樣比；鎖要做的也是這件事，只是一長串換成按下去的數字、要找的那一小段換成密碼。', see: 'programming/strings' },
      '最省事的寫法是記「目前連續按對幾個」，按錯就歸零。可是 1 2 1 2 1 3 按到第四個鍵歸零以後，後面只剩 1、3，接不成 1213，門不會開。這個寫法會漏。',
      '不會漏的寫法是每按一個鍵，就把最後按的四個鍵拿出來，跟密碼從頭對一次。密碼只有四位數還好；換成在一百萬字的文件裡找一段一千字的話，最差要對十億次。',
      { quote: '按錯的時候，前面按對的那幾個不用全部丟掉：留下還用得上的，接著往下對。' },
    ],
    summary: '按到第四個鍵的 2，跟密碼的 3 對不上。這時候如果整個歸零重來，後面的 1、3 就接不起來，門不會開。可是前面按對的 1 2 1 裡，最後那個 1 剛好也是密碼的開頭，可以留著；接上剛按的 2，等於已經按對了「1 2」，再按 1、3，門就開了。KMP 就是先研究密碼自己：在每個位置失敗的時候，已經按對的部分，尾巴最長有多少跟開頭一樣、可以留著用。這樣每個按鍵只要聽一次。在一篇文章裡 Ctrl+F 找字也是同一回事：文章的每個字只往前看、不回頭。下次事情做到一半失敗，先別整個重來，可以想想前面做對的有哪些還留得住。',
    uses: [
      '電子鎖的虛位密碼：前後可以多按幾個數字擋住旁人的視線，鎖要在一串按鍵裡認出密碼，而且每個鍵只聽得到一次。',
      'Ctrl+F：在一篇文章、一份合約、一整個資料夾的程式碼裡找一個詞。',
      '直播聊天室、留言板的關鍵字過濾：訊息一個字一個字進來，要馬上知道有沒有出現特定的詞，不能等全部收完再回頭找。',
      '比對基因序列：在幾十億個 A、T、C、G 裡找一小段特定的排列。只有四種字母，開頭跟尾巴一樣的情況特別多，逐格重對最吃虧。',
      'APCS、程式競賽的字串題：找一個字串在另一個裡面出現幾次、出現在哪裡，或是找出一個字串是由哪一小段重複組成的。',
    ],
    concept: [
      '字串比對（string matching）是在一長串「文章」裡找一小段「樣式」（pattern）。文章長 n、樣式長 m。在鎖的例子裡，文章是按下去的鍵，樣式是密碼。每個起點都從頭對一次的做法，最差要對 n × m 次。',
      'KMP 只記一個數字 matched：目前連續對上了樣式的前幾個。新來的字跟樣式的下一個字一樣，matched 就加 1；加到 m，就是找到了。',
      '對不上的時候不歸零，而是問：已經對上的那一段裡，最長有多長的「尾巴」剛好等於樣式的「開頭」？那一段尾巴可以直接當成新的開頭留著，matched 退到那個長度，再拿同一個字試一次。還是對不上就再退，退到 0 為止。圖解裡按對了 1 2 1 之後來了一個 2：1 2 1 的尾巴 1 等於密碼的開頭 1，留 1 個；密碼的第 2 個字正好是 2，對上了，matched 變成 2。',
      '每個長度該退到哪裡，只跟樣式自己有關，可以在開始比對之前先算好，存成一張表，叫失敗函數（failure function，也有人叫部分匹配表、next 陣列）。fail[i] 是樣式的前 i + 1 個字裡，最長的「開頭等於尾巴」有多長；整段自己不算，不然永遠退不下去。密碼 1213 的表是 0、0、1、0：只有 1 2 1 的頭尾都是 1，所以第三格是 1，其他都是 0。',
      '這張表的算法跟比對是同一套：拿樣式跟它自己對，對上幾個就記幾個，對不上就照已經算好的前幾格往回退。實作那一段的 build_fail 寫的就是這個。',
      { text: '為什麼快：matched 每讀一個字最多加 1，所以整趟最多加 n 次；它每退一次至少少 1，又不會小於 0，所以退的總次數不會超過加的總次數。加跟退合起來不超過 2n 次，建表同理不超過 2m 次，整個是 O(n + m)。這種「把整串操作的帳合起來算」的算法，就是攤銷分析。', see: 'amortized' },
      'KMP 這個名字是三位作者姓氏的第一個字母：Knuth、Morris、Pratt，1977 年一起發表。',
    ],
    traps: [
      { wrong: '對不上就把連續對上的數量歸零', right: '會漏掉答案。密碼 1213、按 1 2 1 2 1 3：第四個鍵歸零以後只剩 1、3，門不會開。要退到失敗函數說的長度，這裡是留 1 個。' },
      { wrong: '對不上的時候，文章要退回去重讀', right: 'KMP 的文章只往前走，退的是樣式這一邊（matched 變小）。所以它可以用在按鍵、直播留言這種讀過就沒了的資料上。' },
      { wrong: '對不上就少算一個（matched 減 1）再試', right: '減 1 等於硬說「前面對上的去掉第一個以後，剩下的還是樣式的開頭」，這通常不成立。密碼 1213、按 1 2 2 1 3：這串裡沒有 1213，減 1 的寫法卻會開門。' },
      { wrong: '退一次就夠了，用 if 就好', right: '可能要連退好幾次，所以是 while。密碼 1112、按了 1 1 1 之後按 3：留 2 個對不上，留 1 個還是對不上，要一路退到 0。' },
      { wrong: '整段自己也算「開頭等於尾巴」', right: '不算。算進去的話 fail 的每一格都等於自己的長度，對不上的時候 matched 退不下去，程式會卡在同一個字上。' },
      { wrong: 'fail[matched] 就是對上 matched 個的時候該退到的長度', right: '陣列從 0 開始數，對上 matched 個的答案放在 fail[matched - 1]。fail[matched] 多看了一個還沒對上的字。' },
      { wrong: '學了 KMP，以後找字串都要自己寫', right: '平常找字用語言內建的就好（C 的 strstr、C++ 和 Java 的 find／indexOf、Python 的 in 和 find）。KMP 值得學的是「失敗的時候留下還用得上的」這個想法，還有題目要你自己算失敗函數的時候。' },
    ],
    // 程式追蹤器：同一段程式的四種語言，{{keys}} 換成挑的那串按鍵；失敗函數直接寫好，追蹤的是比對那一段。lines 是 Python 的第幾行對到那種語言的第幾行
    trace: {
      inputs: [{ label: '1 2 1 2 1 3', values: { keys: '1, 2, 1, 2, 1, 3' } }, { label: '1 1 2 1 3 2', values: { keys: '1, 1, 2, 1, 3, 2' } }],
      code: {
        c: `#include <stdio.h>

int main(void) {
    int keys[] = {{{keys}}};
    int password[] = {1, 2, 1, 3};
    int fail[] = {0, 0, 1, 0};
    int matched = 0;
    for (int i = 0; i < 6; i++) {
        while (matched > 0 && keys[i] != password[matched]) {
            matched = fail[matched - 1];
        }
        if (keys[i] == password[matched]) {
            matched += 1;
        }
        if (matched == 4) {
            printf("%d\\n", i + 1);
            break;
        }
    }
    return 0;
}
`,
        cpp: `#include <iostream>

int main() {
    int keys[] = {{{keys}}};
    int password[] = {1, 2, 1, 3};
    int fail[] = {0, 0, 1, 0};
    int matched = 0;
    for (int i = 0; i < 6; i++) {
        while (matched > 0 && keys[i] != password[matched]) {
            matched = fail[matched - 1];
        }
        if (keys[i] == password[matched]) {
            matched += 1;
        }
        if (matched == 4) {
            std::cout << i + 1 << "\\n";
            break;
        }
    }
    return 0;
}
`,
        java: `public class Main {
    public static void main(String[] args) {
        int[] keys = {{{keys}}};
        int[] password = {1, 2, 1, 3};
        int[] fail = {0, 0, 1, 0};
        int matched = 0;
        for (int i = 0; i < 6; i++) {
            while (matched > 0 && keys[i] != password[matched]) {
                matched = fail[matched - 1];
            }
            if (keys[i] == password[matched]) {
                matched += 1;
            }
            if (matched == 4) {
                System.out.println(i + 1);
                break;
            }
        }
    }
}
`,
        python: `keys = [{{keys}}]
password = [1, 2, 1, 3]
fail = [0, 0, 1, 0]
matched = 0
for i in range(6):
    while matched > 0 and keys[i] != password[matched]:
        matched = fail[matched - 1]
    if keys[i] == password[matched]:
        matched += 1
    if matched == 4:
        print(i + 1)
        break
`,
      },
      lines: {
        c: { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9, 7: 10, 8: 12, 9: 13, 10: 15, 11: 16, 12: 17 },
        cpp: { 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9, 7: 10, 8: 12, 9: 13, 10: 15, 11: 16, 12: 17 },
        java: { 1: 3, 2: 4, 3: 5, 4: 6, 5: 7, 6: 8, 7: 9, 8: 11, 9: 12, 10: 14, 11: 15, 12: 16 },
      },
    // TRACE-RUNS-BEGIN（scripts/build-traces.js 產生，不要手改）
    runs: {
      "1 2 1 2 1 3": [
        {"line":1,"vars":{"keys":[1,2,1,2,1,3]},"out":""},
        {"line":2,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3]},"out":""},
        {"line":3,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0]},"out":""},
        {"line":4,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0},"out":""},
        {"line":5,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":0},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":0},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":0},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":0},"out":""},
        {"line":10,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":0},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":1},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":1},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":1},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":1},"out":""},
        {"line":10,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":1},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":2},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":2},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":2},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":2},"out":""},
        {"line":10,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":2},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":3},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":3},"out":"","cond":true},
        {"line":7,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":3},"out":""},
        {"line":6,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":3},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":3},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":3},"out":""},
        {"line":10,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":3},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":4},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":4},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":4},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":4},"out":""},
        {"line":10,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":4},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":5},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":5},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":5},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":4,"i":5},"out":""},
        {"line":10,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":4,"i":5},"out":"","cond":true},
        {"line":11,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":4,"i":5},"out":"6\n"},
        {"line":12,"vars":{"keys":[1,2,1,2,1,3],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":4,"i":5},"out":"6\n"},
      ],
      "1 1 2 1 3 2": [
        {"line":1,"vars":{"keys":[1,1,2,1,3,2]},"out":""},
        {"line":2,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3]},"out":""},
        {"line":3,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0]},"out":""},
        {"line":4,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0},"out":""},
        {"line":5,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":0},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":0},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":0},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":0},"out":""},
        {"line":10,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":0},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":1},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":1},"out":"","cond":true},
        {"line":7,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":1},"out":""},
        {"line":6,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":1},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":0,"i":1},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":1},"out":""},
        {"line":10,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":1},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":2},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":2},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":1,"i":2},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":2},"out":""},
        {"line":10,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":2},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":3},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":3},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":2,"i":3},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":3},"out":""},
        {"line":10,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":3},"out":"","cond":false},
        {"line":5,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":4},"out":"","cond":true},
        {"line":6,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":4},"out":"","cond":false},
        {"line":8,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":3,"i":4},"out":"","cond":true},
        {"line":9,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":4,"i":4},"out":""},
        {"line":10,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":4,"i":4},"out":"","cond":true},
        {"line":11,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":4,"i":4},"out":"5\n"},
        {"line":12,"vars":{"keys":[1,1,2,1,3,2],"password":[1,2,1,3],"fail":[0,0,1,0],"matched":4,"i":4},"out":"5\n"},
      ],
    },
    // TRACE-RUNS-END
    },
    // 圖解：上排是按下去的六個鍵；中排是密碼從第 1 個鍵開始對，第 4 個對不上；下排是留下最後一個 1（黃色）接著對，第 6 個鍵對上
    figure({ svgEl, svgText, rough, INK, FILL, NEW }) {
      const s = svgEl(320, 214), rc = rough.svg(s);
      const box = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const label = (x, y, text, size = 12, muted = true) => { const t = svgText(s, x, y, text, size); if (muted) t.setAttribute('fill', '#57606a'); };
      const cell = (col, y, v, fill, seed) => { s.append(rc.rectangle(44 + col * 40, y, 32, 28, { ...box, seed, fill })); label(60 + col * 40, y + 14, String(v), 15, false); };
      const password = [1, 2, 1, 3];
      label(160, 12, '按下去的鍵');
      [1, 2, 1, 2, 1, 3].forEach((v, i) => cell(i, 22, v, FILL, 10 + i));
      label(160, 68, '密碼從第 1 個鍵開始對：第 4 個鍵對不上');
      password.forEach((v, j) => cell(j, 78, v, j === 3 ? '#fff' : FILL, 20 + j));
      label(180, 118, '2 ≠ 3', 12, false);
      label(160, 140, '按對的 1 2 1，最後那個 1 留著當開頭');
      password.forEach((v, j) => cell(j + 2, 150, v, j === 0 ? NEW : FILL, 30 + j));
      label(160, 200, '接著對 2、1、3，第 6 個鍵對上，門開了', 13, false);
      return s;
    },
    // 實作：完整的 KMP：build_fail 先算失敗函數，再把文章走一遍，印出樣式每一次出現是從第幾格開始（從 0 數）。1212131213 裡的 1213 出現兩次
    code: {
      c: "#include <stdio.h>\n#include <string.h>\n\n// fail[i]：pattern 的前 i + 1 個字裡，最長的「開頭等於尾巴」有多長\nvoid build_fail(const char pattern[], int m, int fail[]) {\n    fail[0] = 0;\n    int matched = 0;\n    for (int i = 1; i < m; i++) {\n        while (matched > 0 && pattern[i] != pattern[matched]) {\n            matched = fail[matched - 1];\n        }\n        if (pattern[i] == pattern[matched]) {\n            matched += 1;\n        }\n        fail[i] = matched;\n    }\n}\n\nint main(void) {\n    const char text[] = \"1212131213\";\n    const char pattern[] = \"1213\";\n    int n = strlen(text), m = strlen(pattern);\n    int fail[16];                            // 樣式最長 16 個字\n    build_fail(pattern, m, fail);\n    int matched = 0, found = 0;\n    for (int i = 0; i < n; i++) {\n        while (matched > 0 && text[i] != pattern[matched]) {\n            matched = fail[matched - 1];\n        }\n        if (text[i] == pattern[matched]) {\n            matched += 1;\n        }\n        if (matched == m) {\n            // 找到一次：印出它從第幾格開始，留下還用得上的，繼續找下一次\n            printf(\"%s%d\", found ? \" \" : \"\", i - m + 1);\n            found += 1;\n            matched = fail[matched - 1];\n        }\n    }\n    printf(\"\\n\");\n    return 0;\n}\n",
      cpp: "#include <iostream>\n#include <string>\n#include <vector>\n\n// fail[i]：pattern 的前 i + 1 個字裡，最長的「開頭等於尾巴」有多長\nstd::vector<int> build_fail(const std::string& pattern) {\n    std::vector<int> fail(pattern.size(), 0);\n    int matched = 0;\n    for (int i = 1; i < (int)pattern.size(); i++) {\n        while (matched > 0 && pattern[i] != pattern[matched]) {\n            matched = fail[matched - 1];\n        }\n        if (pattern[i] == pattern[matched]) {\n            matched += 1;\n        }\n        fail[i] = matched;\n    }\n    return fail;\n}\n\nint main() {\n    std::string text = \"1212131213\";\n    std::string pattern = \"1213\";\n    int n = text.size(), m = pattern.size();\n    std::vector<int> fail = build_fail(pattern);\n    int matched = 0, found = 0;\n    for (int i = 0; i < n; i++) {\n        while (matched > 0 && text[i] != pattern[matched]) {\n            matched = fail[matched - 1];\n        }\n        if (text[i] == pattern[matched]) {\n            matched += 1;\n        }\n        if (matched == m) {\n            // 找到一次：印出它從第幾格開始，留下還用得上的，繼續找下一次\n            std::cout << (found ? \" \" : \"\") << i - m + 1;\n            found += 1;\n            matched = fail[matched - 1];\n        }\n    }\n    std::cout << \"\\n\";\n    return 0;\n}\n",
      java: "public class Main {\n    // fail[i]：pattern 的前 i + 1 個字裡，最長的「開頭等於尾巴」有多長\n    static int[] buildFail(String pattern) {\n        int[] fail = new int[pattern.length()];\n        int matched = 0;\n        for (int i = 1; i < pattern.length(); i++) {\n            while (matched > 0 && pattern.charAt(i) != pattern.charAt(matched)) {\n                matched = fail[matched - 1];\n            }\n            if (pattern.charAt(i) == pattern.charAt(matched)) {\n                matched += 1;\n            }\n            fail[i] = matched;\n        }\n        return fail;\n    }\n\n    public static void main(String[] args) {\n        String text = \"1212131213\";\n        String pattern = \"1213\";\n        int n = text.length(), m = pattern.length();\n        int[] fail = buildFail(pattern);\n        StringBuilder line = new StringBuilder();\n        int matched = 0;\n        for (int i = 0; i < n; i++) {\n            while (matched > 0 && text.charAt(i) != pattern.charAt(matched)) {\n                matched = fail[matched - 1];\n            }\n            if (text.charAt(i) == pattern.charAt(matched)) {\n                matched += 1;\n            }\n            if (matched == m) {\n                // 找到一次：記下它從第幾格開始，留下還用得上的，繼續找下一次\n                line.append(line.length() > 0 ? \" \" : \"\").append(i - m + 1);\n                matched = fail[matched - 1];\n            }\n        }\n        System.out.println(line);\n    }\n}\n",
      python: "def build_fail(pattern):\n    # fail[i]：pattern 的前 i + 1 個字裡，最長的「開頭等於尾巴」有多長\n    fail = [0] * len(pattern)\n    matched = 0\n    for i in range(1, len(pattern)):\n        while matched > 0 and pattern[i] != pattern[matched]:\n            matched = fail[matched - 1]\n        if pattern[i] == pattern[matched]:\n            matched += 1\n        fail[i] = matched\n    return fail\n\n\ntext = \"1212131213\"\npattern = \"1213\"\nfail = build_fail(pattern)\nfound = []\nmatched = 0\nfor i in range(len(text)):\n    while matched > 0 and text[i] != pattern[matched]:\n        matched = fail[matched - 1]\n    if text[i] == pattern[matched]:\n        matched += 1\n    if matched == len(pattern):\n        # 找到一次：記下它從第幾格開始，留下還用得上的，繼續找下一次\n        found.append(i - len(pattern) + 1)\n        matched = fail[matched - 1]\nprint(*found)\n",
      output: "2 6",
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: "程式運行追蹤",
        prompt: "下面這段程式替密碼 1 2 1 2 3 算失敗函數。它印出什麼？",
        code: {
          c: "int password[] = {1, 2, 1, 2, 3};\nint fail[5] = {0};\nint matched = 0;\nfor (int i = 1; i < 5; i++) {\n    while (matched > 0 && password[i] != password[matched]) {\n        matched = fail[matched - 1];\n    }\n    if (password[i] == password[matched]) {\n        matched += 1;\n    }\n    fail[i] = matched;\n}\nprintf(\"%d %d %d %d %d\\n\", fail[0], fail[1], fail[2], fail[3], fail[4]);",
          cpp: "int password[] = {1, 2, 1, 2, 3};\nint fail[5] = {0};\nint matched = 0;\nfor (int i = 1; i < 5; i++) {\n    while (matched > 0 && password[i] != password[matched]) {\n        matched = fail[matched - 1];\n    }\n    if (password[i] == password[matched]) {\n        matched += 1;\n    }\n    fail[i] = matched;\n}\nstd::cout << fail[0] << \" \" << fail[1] << \" \" << fail[2] << \" \" << fail[3] << \" \" << fail[4] << \"\\n\";",
          java: "int[] password = {1, 2, 1, 2, 3};\nint[] fail = new int[5];\nint matched = 0;\nfor (int i = 1; i < 5; i++) {\n    while (matched > 0 && password[i] != password[matched]) {\n        matched = fail[matched - 1];\n    }\n    if (password[i] == password[matched]) {\n        matched += 1;\n    }\n    fail[i] = matched;\n}\nSystem.out.println(fail[0] + \" \" + fail[1] + \" \" + fail[2] + \" \" + fail[3] + \" \" + fail[4]);",
          python: "password = [1, 2, 1, 2, 3]\nfail = [0] * 5\nmatched = 0\nfor i in range(1, 5):\n    while matched > 0 and password[i] != password[matched]:\n        matched = fail[matched - 1]\n    if password[i] == password[matched]:\n        matched += 1\n    fail[i] = matched\nprint(fail[0], fail[1], fail[2], fail[3], fail[4])",
        },
        options: ["0 0 0 0 0", "0 0 1 2 0", "0 0 1 2 3", "0 1 2 3 4"],
        answer: 1,
        why: "1 2 1 的頭尾都是 1，第三格是 1；1 2 1 2 的頭尾都是 1 2，第四格是 2；最後的 3 接在 1 2 後面對不上（密碼的第三個是 1），退到留 0 個還是對不上，第五格是 0。0 0 1 2 3 是以為數字只會一直往上加；0 1 2 3 4 是把格子的編號當成答案；0 0 0 0 0 是以為要整段一模一樣才算。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int password[] = {1, 2, 1, 2, 3};\n    int fail[5] = {0};\n    int matched = 0;\n    for (int i = 1; i < 5; i++) {\n        while (matched > 0 && password[i] != password[matched]) {\n            matched = fail[matched - 1];\n        }\n        if (password[i] == password[matched]) {\n            matched += 1;\n        }\n        fail[i] = matched;\n    }\n    printf(\"%d %d %d %d %d\\n\", fail[0], fail[1], fail[2], fail[3], fail[4]);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int password[] = {1, 2, 1, 2, 3};\n    int fail[5] = {0};\n    int matched = 0;\n    for (int i = 1; i < 5; i++) {\n        while (matched > 0 && password[i] != password[matched]) {\n            matched = fail[matched - 1];\n        }\n        if (password[i] == password[matched]) {\n            matched += 1;\n        }\n        fail[i] = matched;\n    }\n    std::cout << fail[0] << \" \" << fail[1] << \" \" << fail[2] << \" \" << fail[3] << \" \" << fail[4] << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int[] password = {1, 2, 1, 2, 3};\n        int[] fail = new int[5];\n        int matched = 0;\n        for (int i = 1; i < 5; i++) {\n            while (matched > 0 && password[i] != password[matched]) {\n                matched = fail[matched - 1];\n            }\n            if (password[i] == password[matched]) {\n                matched += 1;\n            }\n            fail[i] = matched;\n        }\n        System.out.println(fail[0] + \" \" + fail[1] + \" \" + fail[2] + \" \" + fail[3] + \" \" + fail[4]);\n    }\n}\n",
          python: "password = [1, 2, 1, 2, 3]\nfail = [0] * 5\nmatched = 0\nfor i in range(1, 5):\n    while matched > 0 and password[i] != password[matched]:\n        matched = fail[matched - 1]\n    if password[i] == password[matched]:\n        matched += 1\n    fail[i] = matched\nprint(fail[0], fail[1], fail[2], fail[3], fail[4])\n",
        },
        output: "0 0 1 2 0",
      },
      {
        kind: "程式填空",
        prompt: "密碼是 1 2 1 3，失敗函數 fail 是 0、0、1、0，按下去的鍵 keys 是 1 2 1 2 1 3。要讓門在第 6 個鍵打開，____ 要填什麼？",
        code: {
          c: "int matched = 0;\nfor (int i = 0; i < 6; i++) {\n    while (matched > 0 && keys[i] != password[matched]) {\n        matched = ____;\n    }\n    if (keys[i] == password[matched]) {\n        matched += 1;\n    }\n    if (matched == 4) {\n        printf(\"%d\\n\", i + 1);\n        break;\n    }\n}",
          cpp: "int matched = 0;\nfor (int i = 0; i < 6; i++) {\n    while (matched > 0 && keys[i] != password[matched]) {\n        matched = ____;\n    }\n    if (keys[i] == password[matched]) {\n        matched += 1;\n    }\n    if (matched == 4) {\n        std::cout << i + 1 << \"\\n\";\n        break;\n    }\n}",
          java: "int matched = 0;\nfor (int i = 0; i < 6; i++) {\n    while (matched > 0 && keys[i] != password[matched]) {\n        matched = ____;\n    }\n    if (keys[i] == password[matched]) {\n        matched += 1;\n    }\n    if (matched == 4) {\n        System.out.println(i + 1);\n        break;\n    }\n}",
          python: "matched = 0\nfor i in range(6):\n    while matched > 0 and keys[i] != password[matched]:\n        matched = ____\n    if keys[i] == password[matched]:\n        matched += 1\n    if matched == 4:\n        print(i + 1)\n        break",
        },
        options: ["0", "matched - 1", "fail[matched]", "fail[matched - 1]"],
        answer: 3,
        why: "已經對上 matched 個的時候，該留多少放在 fail[matched - 1]，因為陣列從 0 開始數。填 0 是按錯就歸零，第四個鍵之後接不起來，門不會開。填 fail[matched] 多看了一格：對上 3 個的時候讀到 fail[3] 是 0，一樣歸零，門不會開。填 matched - 1 在這一串剛好也會開，可是按 1 2 2 1 3 的時候它也會開，那一串裡根本沒有 1213。",
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int keys[] = {1, 2, 1, 2, 1, 3};\n    int password[] = {1, 2, 1, 3};\n    int fail[] = {0, 0, 1, 0};\n    int matched = 0;\n    for (int i = 0; i < 6; i++) {\n        while (matched > 0 && keys[i] != password[matched]) {\n            int ____ = fail[matched - 1];\n            matched = ____;\n        }\n        if (keys[i] == password[matched]) {\n            matched += 1;\n        }\n        if (matched == 4) {\n            printf(\"%d\\n\", i + 1);\n            break;\n        }\n    }\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int keys[] = {1, 2, 1, 2, 1, 3};\n    int password[] = {1, 2, 1, 3};\n    int fail[] = {0, 0, 1, 0};\n    int matched = 0;\n    for (int i = 0; i < 6; i++) {\n        while (matched > 0 && keys[i] != password[matched]) {\n            int ____ = fail[matched - 1];\n            matched = ____;\n        }\n        if (keys[i] == password[matched]) {\n            matched += 1;\n        }\n        if (matched == 4) {\n            std::cout << i + 1 << \"\\n\";\n            break;\n        }\n    }\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int[] keys = {1, 2, 1, 2, 1, 3};\n        int[] password = {1, 2, 1, 3};\n        int[] fail = {0, 0, 1, 0};\n        int matched = 0;\n        for (int i = 0; i < 6; i++) {\n            while (matched > 0 && keys[i] != password[matched]) {\n                int ____ = fail[matched - 1];\n                matched = ____;\n            }\n            if (keys[i] == password[matched]) {\n                matched += 1;\n            }\n            if (matched == 4) {\n                System.out.println(i + 1);\n                break;\n            }\n        }\n    }\n}\n",
          python: "keys = [1, 2, 1, 2, 1, 3]\npassword = [1, 2, 1, 3]\nfail = [0, 0, 1, 0]\nmatched = 0\nfor i in range(6):\n    while matched > 0 and keys[i] != password[matched]:\n        ____ = fail[matched - 1]\n        matched = ____\n    if keys[i] == password[matched]:\n        matched += 1\n    if matched == 4:\n        print(i + 1)\n        break\n",
        },
        output: "6",
      },
      {
        kind: "程式效能分析",
        prompt: "text 是 12 個 1，pattern 是 1 1 1 2。下面是每個起點都從頭對一次的寫法，compares 數它比了幾次。它印出什麼？",
        code: {
          c: "int compares = 0;\nfor (int start = 0; start + 4 <= 12; start++) {\n    for (int j = 0; j < 4; j++) {\n        compares += 1;\n        if (text[start + j] != pattern[j]) {\n            break;\n        }\n    }\n}\nprintf(\"%d\\n\", compares);",
          cpp: "int compares = 0;\nfor (int start = 0; start + 4 <= 12; start++) {\n    for (int j = 0; j < 4; j++) {\n        compares += 1;\n        if (text[start + j] != pattern[j]) {\n            break;\n        }\n    }\n}\nstd::cout << compares << \"\\n\";",
          java: "int compares = 0;\nfor (int start = 0; start + 4 <= 12; start++) {\n    for (int j = 0; j < 4; j++) {\n        compares += 1;\n        if (text[start + j] != pattern[j]) {\n            break;\n        }\n    }\n}\nSystem.out.println(compares);",
          python: "compares = 0\nfor start in range(12 - 4 + 1):\n    for j in range(4):\n        compares += 1\n        if text[start + j] != pattern[j]:\n            break\nprint(compares)",
        },
        options: ["12", "24", "36", "48"],
        answer: 2,
        why: "放得下整個樣式的起點有 12 − 4 + 1 = 9 個，每個起點都要對到第 4 個字才發現不是 2，9 × 4 = 36 次。開頭跟尾巴一樣的字越多，這種寫法越吃虧。12 是以為每個字只比一次；24 是 KMP 的上限 2 × 12，它對不上的時候留下 1 1、只補對一個字；48 是 12 × 4，多算了最後三個放不下樣式的起點。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int text[] = {1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1};\n    int pattern[] = {1, 1, 1, 2};\n    int compares = 0;\n    for (int start = 0; start + 4 <= 12; start++) {\n        for (int j = 0; j < 4; j++) {\n            compares += 1;\n            if (text[start + j] != pattern[j]) {\n                break;\n            }\n        }\n    }\n    printf(\"%d\\n\", compares);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int text[] = {1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1};\n    int pattern[] = {1, 1, 1, 2};\n    int compares = 0;\n    for (int start = 0; start + 4 <= 12; start++) {\n        for (int j = 0; j < 4; j++) {\n            compares += 1;\n            if (text[start + j] != pattern[j]) {\n                break;\n            }\n        }\n    }\n    std::cout << compares << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int[] text = {1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1};\n        int[] pattern = {1, 1, 1, 2};\n        int compares = 0;\n        for (int start = 0; start + 4 <= 12; start++) {\n            for (int j = 0; j < 4; j++) {\n                compares += 1;\n                if (text[start + j] != pattern[j]) {\n                    break;\n                }\n            }\n        }\n        System.out.println(compares);\n    }\n}\n",
          python: "text = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]\npattern = [1, 1, 1, 2]\ncompares = 0\nfor start in range(12 - 4 + 1):\n    for j in range(4):\n        compares += 1\n        if text[start + j] != pattern[j]:\n            break\nprint(compares)\n",
        },
        output: "36",
      },
    ],
    cost: {
      rows: [
        ['算失敗函數：樣式每個字看一次', '不超過 2m 次比較'],
        ['比對：文章每個字看一次', '不超過 2n 次比較'],
        ['合起來', 'O(n + m)，另外多用 m 格放失敗函數'],
        ['每個起點都從頭對', '最差 n × m 次'],
      ],
      note: { text: '一百萬字的文件裡找一段一千字的話：每個起點都從頭對，最差大約十億次；KMP 不超過 2 × 1000000 + 2 × 1000 = 2002000 次。Big-O 的意思和怎麼算，在資料結構的附錄。', see: 'ds/complexity' },
    },
    // 課外補充：考試範圍外、知道了更順手的兩件事
    extra: [
      '失敗函數還能看出一個字串是不是由一小段重複組成的。字串長 n，最後一格是 fail[n − 1]，如果 n 除得盡 n − fail[n − 1]，那一小段的長度就是 n − fail[n − 1]。1 2 1 2 1 2 的表是 0、0、1、2、3、4，6 − 4 = 2，它是「1 2」重複 3 次。',
      { text: '一次要找很多個詞（例如聊天室的一整份過濾清單）的時候，把這些詞建成一棵字典樹，再替樹上的每個節點算「失敗的時候該退到哪裡」，就能讓文章只走一遍、同時找所有的詞。這個做法叫 Aho–Corasick，是 KMP 的想法搬到樹上。', see: 'ds/trie' },
    ],
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'kmp', page);
})(typeof window !== 'undefined' ? window : globalThis);
