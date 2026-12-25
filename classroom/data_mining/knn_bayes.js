// classroom/data_mining/knn_bayes.js — 資料探勘小教室「k 最近鄰與單純貝氏」這一頁：講義內容、用兩種方法各猜一次「新會員會不會續約」的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的十二位老會員（編出來的示意資料）：每個月來幾次、每次待幾十分鐘，和後來有沒有續約（renew）
  const MEMBERS = [
    { at: [7, 6], renew: true }, { at: [8, 5], renew: true }, { at: [5, 7], renew: true }, { at: [7, 7], renew: true }, { at: [6, 8], renew: true }, { at: [9, 7], renew: true },
    { at: [6, 4], renew: false }, { at: [4, 3], renew: false }, { at: [3, 4], renew: false }, { at: [2, 2], renew: false }, { at: [3, 2], renew: false }, { at: [5, 2], renew: false },
  ];
  const NEWCOMER = [6, 5];   // 新會員小安：每月來 6 次、每次待 50 分鐘
  const far2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  // 離新會員最近的 k 位老會員（照距離排，一樣近的照原本的順序）
  const neighbors = (k) => MEMBERS.map((m, i) => ({ ...m, i, far: far2(m.at, NEWCOMER) })).sort((a, b) => a.far - b.far || a.i - b.i).slice(0, k);
  const votes = (k) => { const near = neighbors(k); const renew = near.filter(m => m.renew).length; return { renew, quit: k - renew }; };

  // 單純貝氏用的另外兩條線索：十二位老會員裡，續約的 6 位和沒續約的 6 位，各有幾位請了教練、幾位跟朋友一起來
  const CLUES = { renew: { size: 6, coach: 4, friend: 5 }, quit: { size: 6, coach: 2, friend: 1 } };
  const CASES = { both: { coach: true, friend: true, label: '有教練、有朋友', button: '教練＋朋友' }, coach: { coach: true, friend: false, label: '有教練、自己來', button: '只有教練' } };
  // 某一類的分數：這一類佔全部的比例，乘上每一條線索在這一類裡的比例
  const scoreOf = (side, who) => {
    const c = CLUES[side]; const share = (count, has) => (has ? count : c.size - count) / c.size;
    return c.size / (CLUES.renew.size + CLUES.quit.size) * share(c.coach, who.coach) * share(c.friend, who.friend);
  };
  const parts = (side, who) => { const c = CLUES[side]; const top = (count, has) => (has ? count : c.size - count); return `0.5 × ${top(c.coach, who.coach)}/${c.size} × ${top(c.friend, who.friend)}/${c.size}`; };
  const num = (v) => String(Math.round(v * 1000) / 1000);

  const KS = [1, 3, 5];
  const KNN_SAYS = { 1: '只聽最近的一位，他剛好是例外', 3: '多數決，例外的那一票被蓋過去', 5: '問的人更多，結果一樣，更有把握' };
  const sandbox = {
    hint: '新會員小安會不會續約？先用 k 最近鄰：看離他最近的幾位老會員後來怎麼了，k 換一換，看答案會不會變。再用單純貝氏：把每一條線索在「續約」和「沒續約」的人裡各有多常見，乘起來比大小。',
    ops: [...KS.map(k => ({ op: ['k', k], label: `看最近 ${k} 位` })), ...Object.entries(CASES).map(([op, { button }]) => ({ op: ['bayes', op], label: `貝氏：${button}` }))],
    init: () => ({ mode: 'k', k: 1 }),
    apply(s, op) { return op === 'start' ? sandbox.init() : op[0] === 'k' ? { mode: 'k', k: op[1] } : { mode: 'bayes', who: op[1] }; },
    label(op, s) {
      if (s.mode === 'k') { const v = votes(s.k); return `k 最近鄰：看離小安最近的 ${s.k} 位\n續約 ${v.renew} 票，沒續約 ${v.quit} 票：猜他${v.renew > v.quit ? '會續約' : '不續約'}\n${KNN_SAYS[s.k]}`; }
      const who = CASES[s.who]; const renew = scoreOf('renew', who); const quit = scoreOf('quit', who);
      return `續約：${parts('renew', who)} = ${num(renew)}\n沒續約：${parts('quit', who)} = ${num(quit)}\n${renew > quit ? '續約' : '沒續約'}的分數比較高：猜他${renew > quit ? '會續約' : '不續約'}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '健身房想知道，這個月剛加入的小安，三個月後會不會續約。小安才來沒幾次，他自己還沒有「以前」可以參考。換作是你，會怎麼猜？',
    summary: '拿以前的人來猜。一種做法是找出跟小安最像的幾位老會員（來的次數、待的時間都差不多），看他們後來多數是續約還是離開，這是 k 最近鄰。另一種是看線索：小安請了教練、跟朋友一起來，這兩件事在續約的人裡有多常見、在離開的人裡又有多常見，把比例乘起來比大小，這是單純貝氏。兩種方法都沒有去「理解」小安，只是認定「像的人，結果也會像」。我們平常猜一個不認識的人，其實也是這樣。所以也要記得它的限制：猜的是「像他的這群人」通常會怎樣，不是小安本人一定會怎樣。',
    review: [
      '上一頁的決策樹先從資料裡整理出一套問題，再拿去判斷新的人。這一頁的兩種方法更直接，幾乎不用事先整理。',
      '先想想看：十二位老會員裡，有幾位每個月來的次數、每次待的時間都跟小安差不多。如果離他最近的那一位後來沒有續約，你會直接猜小安也不續約嗎？還是想多看幾位？要看幾位才夠？',
      { quote: '這一頁要學會的事：猜一個新例子屬於哪一類，有兩種直接的想法。k 最近鄰：找出最像它的 k 個例子，看多數是哪一類。單純貝氏：每一條線索在各個類別裡有多常見，把這些比例乘起來，看哪一類的分數高。' },
    ],
    frames: [['k', 1], ['k', 3], ['k', 5], ['bayes', 'both'], ['bayes', 'coach']],
    concept: [
      { text: 'k 最近鄰（k-nearest neighbors，k-NN）：來了一個新例子，算它跟每一個舊例子的距離，挑出最近的 k 個，看它們多數屬於哪一類，就猜那一類。量遠近用相似度那一頁的距離，所以每一欄一樣要先調尺度。', see: ['similarity', 'preprocessing'] },
      'k 要自己選。k 太小，容易被一兩個例外帶著走：最近的那一位剛好是例外，就猜錯了。k 太大，連離得很遠、不太像的人也來投票，細節被抹平；k 大到等於全部的人，就變成永遠猜人數多的那一類。通常挑奇數，兩類才不會平手。',
      'k 最近鄰沒有「學習」的步驟，只是把舊例子全部留著，要猜的時候才拿出來比。代價是每猜一次，都要跟所有的舊例子算一次距離；舊例子有幾百萬個的時候會很慢。',
      { text: '單純貝氏（naive Bayes）用的是貝氏定理。想知道「有這些線索的人，屬於某一類的機率」，可以倒過來算：這一類本來佔多少，乘上「這一類的人裡，有每一條線索的比例」。每一類各算出一個分數，分數最高的就是答案。', see: 'probability/bayes' },
      { text: '「單純」指的是一個簡化的假設：在同一類的人裡，各條線索彼此獨立，所以比例可以直接相乘。實際上線索常常有關聯（請教練的人也比較常揪朋友），這個假設多半不成立；但只是要比哪一類分數高的時候，它的表現常常出乎意料地好。', see: 'probability/conditional' },
      '有一個要小心的地方：某一類的人裡，剛好沒有任何人有某一條線索，比例是 0，一乘下去整個分數就變成 0，其他線索再有力也救不回來。常用的做法是每一個計數都先加 1 再算比例（拉普拉斯平滑，Laplace smoothing），讓比例不會剛好是 0。',
      '兩種方法各有擅長的地方。k 最近鄰適合欄位不多、可以算距離的資料。單純貝氏算得很快，線索有幾千條也沒問題，最有名的用途是過濾垃圾信：每一個詞在垃圾信和正常信裡各有多常出現，乘起來比。',
    ],
    traps: [
      { wrong: 'k 越大，問的人越多，猜得越準', right: 'k 太大，會把不像的人也算進來。k 等於全部人數的時候，不管新來的是誰，答案都是人數最多的那一類。' },
      { wrong: 'k 最近鄰只是比誰近，不用調尺度', right: '距離會被數字大的那一欄決定。一欄是「每月幾次」、一欄是「每次幾分鐘」，不調的話幾乎只有分鐘在作用。' },
      { wrong: '現實中的線索彼此有關聯，所以單純貝氏不能用', right: '假設不成立，算出來的數字會失準，但「哪一類分數比較高」常常還是對的。它在文字分類上用了幾十年。' },
      { wrong: '單純貝氏算出 0.91，就是有 91% 的機率會續約', right: '因為把有關聯的線索當成獨立，同一件事被重複算了好幾次，算出來的數字常常過度有把握。可以相信它排出來的高低，不要把數字當成精確的機率。' },
      { wrong: '最像小安的人都續約了，所以小安一定會續約', right: '這是在猜一群像他的人通常會怎樣。小安有他自己的情況，是資料裡沒有的。猜錯的時候，不是他不正常，是我們知道得不夠多。' },
    ],
    examples: [
      { title: '例題 1：小安在 (6, 5)（每月 6 次、每次 50 分鐘）。離他最近的三位老會員是誰？k = 3 的時候猜什麼？',
        steps: [
          { line: '到 (6, 4)：$0^2 + 1^2 = 1$', why: '這一位沒有續約。比遠近只要比距離的平方。' },
          { line: '到 (7, 6)：$1^2 + 1^2 = 2$', why: '這一位續約了。' },
          { line: '到 (8, 5)：$2^2 + 0^2 = 4$', why: '這一位也續約了。其他人都比 4 遠。' },
          { line: '續約 2 票，沒續約 1 票', why: '三位裡多數續約。' },
        ],
        answer: '猜小安會續約。如果只看最近的一位（k = 1），會猜不續約，因為 (6, 4) 那一位剛好是來得勤卻沒續約的例外。' },
      { title: '例題 2：續約的 6 位裡，4 位請了教練、5 位跟朋友一起來；沒續約的 6 位裡，2 位請了教練、1 位跟朋友一起來。小安請了教練，也跟朋友一起來。用單純貝氏猜他會不會續約。',
        steps: [
          { line: '續約的分數：$\\dfrac{6}{12} \\times \\dfrac{4}{6} \\times \\dfrac{5}{6} = \\dfrac{20}{72} \\approx 0.278$', why: '續約的人佔一半；其中請教練的比例是 4/6，跟朋友來的比例是 5/6。' },
          { line: '沒續約的分數：$\\dfrac{6}{12} \\times \\dfrac{2}{6} \\times \\dfrac{1}{6} = \\dfrac{2}{72} \\approx 0.028$', why: '沒續約的人也佔一半；其中請教練的是 2/6，跟朋友來的是 1/6。' },
          { line: '$0.278 > 0.028$', why: '續約的分數高了十倍。' },
        ],
        answer: '猜他會續約。兩個分數加起來不是 1，因為還沒有除以「有這兩條線索的人佔多少」；要比高低的話不用除。真的要換成比例，是 0.278 ÷ (0.278 + 0.028) ≈ 0.91。' },
      { title: '例題 3：另一位新會員請了教練，但都是自己一個人來。單純貝氏怎麼猜？',
        steps: [
          { line: '續約的分數：$\\dfrac{6}{12} \\times \\dfrac{4}{6} \\times \\dfrac{1}{6} = \\dfrac{4}{72} \\approx 0.056$', why: '續約的 6 位裡，自己來的只有 1 位。' },
          { line: '沒續約的分數：$\\dfrac{6}{12} \\times \\dfrac{2}{6} \\times \\dfrac{5}{6} = \\dfrac{10}{72} \\approx 0.139$', why: '沒續約的 6 位裡，自己來的有 5 位。' },
          { line: '$0.139 > 0.056$', why: '這一次是沒續約的分數高。' },
        ],
        answer: '猜他不續約。請教練這條線索偏向續約，但「自己一個人來」在沒續約的人裡太常見了，把結果拉了過去。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣十二位老會員，改成看離小安最近的 7 位（距離的平方依序是 1、2、4、5、5、8、9，其中第 1 位和第 6 位沒有續約）。猜什麼？',
        options: ['續約，5 票比 2 票', '不續約，因為最近的那一位沒續約', '續約，7 票比 0 票', '平手，猜不出來'], answer: 0,
        why: [
          '7 位裡有 2 位沒續約（第 1 位和第 6 位），其他 5 位續約，多數是續約。',
          '只看最近的一位是 k = 1 的做法。k = 7 的時候他只有一票。',
          '第 1 位和第 6 位沒有續約，所以不是 7 比 0。',
          'k 是奇數，兩類不會平手。',
        ] },
      { prompt: '用單純貝氏的時候，某一類的人裡沒有任何人有某一條線索（比例是 0）。會發生什麼事？',
        options: ['那一類的分數直接變成 0，其他線索再強也沒用', '那一條線索會被自動忽略', '那一類的分數會變得特別高', '程式會出錯停下來'], answer: 0,
        why: [
          '分數是一連串比例相乘，其中一個是 0，結果就是 0。所以會先把每個計數加 1 再算。',
          '不會自動忽略，它照樣乘進去。',
          '乘上 0 只會變成 0。',
          '乘以 0 是合法的計算，不會出錯，只是結果沒有道理。',
        ] },
      { prompt: '下面哪一種情況，用 k 最近鄰會很吃力？',
        options: ['有一千萬筆舊例子，每秒要判斷一萬個新例子', '只有兩個欄位、一百筆舊例子', '想知道新例子跟哪幾筆舊例子最像', '資料已經調好尺度'], answer: 0,
        why: [
          '每判斷一個新例子，都要跟全部的舊例子算距離。這個量每秒要算一千億次。',
          '資料少、欄位少，正是它最好用的時候。',
          '這本來就是它在做的事，而且可以把那幾筆例子拿出來當作理由。',
          '調好尺度是用它之前該做的準備，不是困難。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

#define N 12

/* 十二位老會員：每月來幾次、每次待幾十分鐘、後來有沒有續約（1 續約、0 沒有） */
int members[N][3] = {
    {7, 6, 1}, {8, 5, 1}, {5, 7, 1}, {7, 7, 1}, {6, 8, 1}, {9, 7, 1},
    {6, 4, 0}, {4, 3, 0}, {3, 4, 0}, {2, 2, 0}, {3, 2, 0}, {5, 2, 0},
};

/* k 最近鄰：離 (x, y) 最近的 k 位裡，有幾位續約 */
int renew_votes(int x, int y, int k) {
    int used[N] = {0}, renew = 0;
    for (int pick = 0; pick < k; pick++) {
        int best = -1, best_far = 1000000;
        for (int i = 0; i < N; i++) {
            int far = (members[i][0] - x) * (members[i][0] - x) + (members[i][1] - y) * (members[i][1] - y);
            if (!used[i] && far < best_far) {
                best_far = far;
                best = i;
            }
        }
        used[best] = 1;
        renew += members[best][2];
    }
    return renew;
}

/* 單純貝氏的分數：這一類佔的比例，乘上每一條線索在這一類裡的比例 */
double score(int size, int with_coach, int with_friend, int coach, int friend_too) {
    double coach_share = (coach ? with_coach : size - with_coach) / (double)size;
    double friend_share = (friend_too ? with_friend : size - with_friend) / (double)size;
    return size / 12.0 * coach_share * friend_share;
}

int main(void) {
    for (int k = 1; k <= 5; k += 2) {
        int renew = renew_votes(6, 5, k);
        printf("k=%d: renew %d, quit %d\\n", k, renew, k - renew);
    }
    printf("coach+friend: renew %.3f, quit %.3f\\n", score(6, 4, 5, 1, 1), score(6, 2, 1, 1, 1));
    printf("coach only: renew %.3f, quit %.3f\\n", score(6, 4, 5, 1, 0), score(6, 2, 1, 1, 0));
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <vector>

// 十二位老會員：每月來幾次、每次待幾十分鐘、後來有沒有續約（1 續約、0 沒有）
const std::vector<std::vector<int>> members = {
    {7, 6, 1}, {8, 5, 1}, {5, 7, 1}, {7, 7, 1}, {6, 8, 1}, {9, 7, 1},
    {6, 4, 0}, {4, 3, 0}, {3, 4, 0}, {2, 2, 0}, {3, 2, 0}, {5, 2, 0},
};

// k 最近鄰：離 (x, y) 最近的 k 位裡，有幾位續約
int renewVotes(int x, int y, int k) {
    std::vector<bool> used(members.size(), false);
    int renew = 0;
    for (int pick = 0; pick < k; pick++) {
        int best = -1, bestFar = 1000000;
        for (size_t i = 0; i < members.size(); i++) {
            int far = (members[i][0] - x) * (members[i][0] - x) + (members[i][1] - y) * (members[i][1] - y);
            if (!used[i] && far < bestFar) {
                bestFar = far;
                best = i;
            }
        }
        used[best] = true;
        renew += members[best][2];
    }
    return renew;
}

// 單純貝氏的分數：這一類佔的比例，乘上每一條線索在這一類裡的比例
double score(int size, int withCoach, int withFriend, bool coach, bool friendToo) {
    double coachShare = (coach ? withCoach : size - withCoach) / static_cast<double>(size);
    double friendShare = (friendToo ? withFriend : size - withFriend) / static_cast<double>(size);
    return size / 12.0 * coachShare * friendShare;
}

int main() {
    for (int k = 1; k <= 5; k += 2) {
        int renew = renewVotes(6, 5, k);
        std::printf("k=%d: renew %d, quit %d\\n", k, renew, k - renew);
    }
    std::printf("coach+friend: renew %.3f, quit %.3f\\n", score(6, 4, 5, true, true), score(6, 2, 1, true, true));
    std::printf("coach only: renew %.3f, quit %.3f\\n", score(6, 4, 5, true, false), score(6, 2, 1, true, false));
}
`,
      java: `public class Main {
    // 十二位老會員：每月來幾次、每次待幾十分鐘、後來有沒有續約（1 續約、0 沒有）
    static int[][] members = {
        {7, 6, 1}, {8, 5, 1}, {5, 7, 1}, {7, 7, 1}, {6, 8, 1}, {9, 7, 1},
        {6, 4, 0}, {4, 3, 0}, {3, 4, 0}, {2, 2, 0}, {3, 2, 0}, {5, 2, 0},
    };

    // k 最近鄰：離 (x, y) 最近的 k 位裡，有幾位續約
    static int renewVotes(int x, int y, int k) {
        boolean[] used = new boolean[members.length];
        int renew = 0;
        for (int pick = 0; pick < k; pick++) {
            int best = -1, bestFar = 1000000;
            for (int i = 0; i < members.length; i++) {
                int far = (members[i][0] - x) * (members[i][0] - x) + (members[i][1] - y) * (members[i][1] - y);
                if (!used[i] && far < bestFar) {
                    bestFar = far;
                    best = i;
                }
            }
            used[best] = true;
            renew += members[best][2];
        }
        return renew;
    }

    // 單純貝氏的分數：這一類佔的比例，乘上每一條線索在這一類裡的比例
    static double score(int size, int withCoach, int withFriend, boolean coach, boolean friendToo) {
        double coachShare = (coach ? withCoach : size - withCoach) / (double) size;
        double friendShare = (friendToo ? withFriend : size - withFriend) / (double) size;
        return size / 12.0 * coachShare * friendShare;
    }

    public static void main(String[] args) {
        for (int k = 1; k <= 5; k += 2) {
            int renew = renewVotes(6, 5, k);
            System.out.println("k=" + k + ": renew " + renew + ", quit " + (k - renew));
        }
        System.out.printf("coach+friend: renew %.3f, quit %.3f%n", score(6, 4, 5, true, true), score(6, 2, 1, true, true));
        System.out.printf("coach only: renew %.3f, quit %.3f%n", score(6, 4, 5, true, false), score(6, 2, 1, true, false));
    }
}
`,
      python: `# 十二位老會員：每月來幾次、每次待幾十分鐘、後來有沒有續約
members = [
    (7, 6, True), (8, 5, True), (5, 7, True), (7, 7, True), (6, 8, True), (9, 7, True),
    (6, 4, False), (4, 3, False), (3, 4, False), (2, 2, False), (3, 2, False), (5, 2, False),
]


def renew_votes(x, y, k):
    """k 最近鄰：離 (x, y) 最近的 k 位裡，有幾位續約"""
    by_far = sorted(members, key=lambda m: (m[0] - x) ** 2 + (m[1] - y) ** 2)
    return sum(1 for m in by_far[:k] if m[2])


def score(size, with_coach, with_friend, coach, friend_too):
    """單純貝氏的分數：這一類佔的比例，乘上每一條線索在這一類裡的比例"""
    coach_share = (with_coach if coach else size - with_coach) / size
    friend_share = (with_friend if friend_too else size - with_friend) / size
    return size / 12 * coach_share * friend_share


for k in (1, 3, 5):
    renew = renew_votes(6, 5, k)
    print(f"k={k}: renew {renew}, quit {k - renew}")
print(f"coach+friend: renew {score(6, 4, 5, True, True):.3f}, quit {score(6, 2, 1, True, True):.3f}")
print(f"coach only: renew {score(6, 4, 5, True, False):.3f}, quit {score(6, 2, 1, True, False):.3f}")
`,
      output: 'k=1: renew 0, quit 1\nk=3: renew 2, quit 1\nk=5: renew 4, quit 1\ncoach+friend: renew 0.278, quit 0.028\ncoach only: renew 0.056, quit 0.139',
    },
    uses: [
      '垃圾信過濾：每一個詞在垃圾信和正常信裡各有多常出現，用單純貝氏把整封信的分數乘出來。這是它最經典的用途。',
      '手寫數字和簡單的圖片辨識：新的一張圖，跟哪幾張已經標好答案的圖最像，就猜是那個答案。',
      '醫療的初步判斷：症狀、年齡、檢驗值跟這位病人最接近的過去病例，後來診斷出什麼。',
      '推薦系統：找出跟你最像的幾位使用者，看他們喜歡什麼。這是最後一頁的主題，用的就是最近鄰的想法。',
    ],
    sandbox,
  };

  const RENEW_INK = '#2563eb'; const QUIT_INK = '#b45309';   // 續約是藍色，沒續約是橘色
  // 圖有兩種。k 最近鄰：散布圖（兩軸一格一樣長），黑色菱形是新會員，圈起來的是最近的 k 位；單純貝氏：兩條橫條比兩類的分數
  page.draw = (kit, s) => {
    const W = 320; const add0 = (svg) => (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    if (s.mode === 'bayes') {
      const H = 126; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto'; const add = add0(svg);
      const write = (x, y, words, size, anchor) => { const t = kit.svgText(svg, x, y, words, size); if (anchor) t.setAttribute('text-anchor', anchor); return t; };
      add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
      const who = CASES[s.who]; write(10, 17, `單純貝氏：新會員${who.label}`, 12, 'start');
      const scores = { renew: scoreOf('renew', who), quit: scoreOf('quit', who) }; const longest = Math.max(scores.renew, scores.quit);
      [['renew', '續約', RENEW_INK], ['quit', '沒續約', QUIT_INK]].forEach(([side, name, color], k) => {
        const y = 34 + k * 44; write(10, y + 9, `${name}的分數`, 11, 'start');
        add('rect', { x: 10, y: y + 18, width: Math.max(220 * scores[side] / longest, 2), height: 16, rx: 3, fill: color });
        write(10 + 220 * scores[side] / longest + 8, y + 27, num(scores[side]), 12, 'start');
      });
      return svg;
    }
    const UNIT = 24; const OX = 34; const TOPS = 9; const H = TOPS * UNIT + 50; const OY = H - 30; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto'; const add = add0(svg);
    const write = (x, y, words, size, anchor) => { const t = kit.svgText(svg, x, y, words, size); if (anchor) t.setAttribute('text-anchor', anchor); return t; };
    const at = ([x, y]) => [OX + x * UNIT, OY - y * UNIT];
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    for (let x = 0; x <= 11; x += 1) add('line', { x1: OX + x * UNIT, y1: OY, x2: OX + x * UNIT, y2: OY - TOPS * UNIT, stroke: '#e6e1d6', 'stroke-width': 1 });
    for (let y = 0; y <= TOPS; y += 1) add('line', { x1: OX, y1: OY - y * UNIT, x2: OX + 11 * UNIT, y2: OY - y * UNIT, stroke: '#e6e1d6', 'stroke-width': 1 });
    add('line', { x1: OX, y1: OY, x2: OX + 11 * UNIT, y2: OY, stroke: kit.INK, 'stroke-width': 1.4 }); add('line', { x1: OX, y1: OY, x2: OX, y2: OY - TOPS * UNIT, stroke: kit.INK, 'stroke-width': 1.4 });
    for (const x of [2, 4, 6, 8, 10]) write(OX + x * UNIT, OY + 12, String(x), 11);
    for (const y of [2, 4, 6, 8]) write(OX - 10, OY - y * UNIT, String(y), 11);
    write(OX + 11 * UNIT, OY + 24, '每月來幾次', 11, 'end'); write(8, 12, '每次待幾十分鐘', 11, 'start');
    const near = neighbors(s.k); const [nx, ny] = at(NEWCOMER);
    // 最近的 k 位：畫一個圓把他們包進去（半徑取在第 k 位和下一位的正中間），再各拉一條線
    const outside = neighbors(s.k + 1)[s.k];
    add('circle', { cx: nx, cy: ny, r: (Math.sqrt(near[near.length - 1].far) + Math.sqrt(outside.far)) / 2 * UNIT, fill: '#f3f6fb', stroke: '#8a8f98', 'stroke-dasharray': '4 3' });
    for (const m of near) { const [x, y] = at(m.at); add('line', { x1: nx, y1: ny, x2: x, y2: y, stroke: m.renew ? RENEW_INK : QUIT_INK, 'stroke-width': 1.6 }); }
    for (const m of MEMBERS) { const [x, y] = at(m.at); add('circle', { cx: x, cy: y, r: 6, fill: m.renew ? RENEW_INK : QUIT_INK, stroke: '#fff', 'stroke-width': 1.5 }); }
    add('path', { d: `M${nx} ${ny - 8} L${nx + 8} ${ny} L${nx} ${ny + 8} L${nx - 8} ${ny} Z`, fill: kit.INK, stroke: '#fff', 'stroke-width': 1.5 });
    add('circle', { cx: 150, cy: 12, r: 5, fill: RENEW_INK }); write(159, 12, '續約', 10, 'start'); add('circle', { cx: 196, cy: 12, r: 5, fill: QUIT_INK }); write(205, 12, '沒續約', 10, 'start');
    add('path', { d: 'M258 6 L264 12 L258 18 L252 12 Z', fill: kit.INK }); write(268, 12, '小安', 10, 'start');
    return svg;
  };

  page.math = { MEMBERS, NEWCOMER, CLUES, CASES, far2, neighbors, votes, scoreOf };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'knn_bayes', page);
})(typeof window !== 'undefined' ? window : globalThis);
