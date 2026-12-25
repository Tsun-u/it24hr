// classroom/data_mining/recommender.js — 資料探勘小教室「推薦系統」這一頁：講義內容、決定要聽誰的意見來猜你會給一部沒看過的片幾分的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的評分表（編出來的示意資料）：五個人給四部看過的片的分數（1 到 5 分），和新片的分數。「你」還沒看新片，TRUTH 是後來真的給的分數
  const FILMS = ['動作甲', '動作乙', '愛情甲', '愛情乙'];
  const YOU = [5, 4, 1, 2];
  const OTHERS = [
    { name: '小華', seen: [5, 5, 1, 1], fresh: 5 }, { name: '小美', seen: [1, 2, 5, 4], fresh: 1 },
    { name: '阿傑', seen: [4, 4, 2, 2], fresh: 4 }, { name: '小玲', seen: [3, 1, 4, 5], fresh: 2 },
  ];
  const TRUTH = 4;
  const length = (v) => Math.sqrt(v.reduce((sum, x) => sum + x * x, 0));
  const cosine = (a, b) => a.reduce((sum, x, k) => sum + x * b[k], 0) / (length(a) * length(b));   // 餘弦相似度：口味的方向有多接近
  // 其他人照跟你的相似度由高到低排
  const RANKED = OTHERS.map(o => ({ ...o, alike: cosine(YOU, o.seen) })).sort((a, b) => b.alike - a.alike);
  // 三種問法：問所有人、問最像的 1 位、問最像的 2 位。預測就是被問到的人給新片的平均分數
  const ASKS = { all: { label: '問所有人', count: OTHERS.length }, one: { label: '問最像的 1 位', count: 1 }, two: { label: '問最像的 2 位', count: 2 } };
  const asked = (ask) => RANKED.slice(0, ASKS[ask].count);
  const predict = (ask) => { const people = asked(ask); return people.reduce((sum, p) => sum + p.fresh, 0) / people.length; };
  const num = (v) => String(Math.round(v * 100) / 100);
  const BEST = Object.keys(ASKS).reduce((best, ask) => (Math.abs(predict(ask) - TRUTH) < Math.abs(predict(best) - TRUTH) ? ask : best));

  const sandbox = {
    hint: '有一部新片你還沒看。平台想猜你會給幾分，只能參考別人的分數。你來決定要聽誰的：所有人、口味最像你的 1 位，還是最像的 2 位？名字旁邊是跟你的相似度；你那一列最後的虛線格是這一次的預測。',
    ops: Object.entries(ASKS).map(([op, { label }]) => ({ op, label })),
    init: () => ({ ask: 'all' }),
    apply(s, op) { return { ask: op === 'start' ? 'all' : op }; },
    label(op, s) {
      const people = asked(s.ask); const guess = predict(s.ask); const off = Math.abs(guess - TRUTH);
      const who = s.ask === 'all' ? '四個人' : people.map(p => p.name).join('、');
      const tail = s.ask === BEST ? '三種問法裡最準' : s.ask === 'all' ? '口味相反的人把分數拉低了' : '只聽一個人，他特別愛這部';
      return `${who}給新片 ${people.map(p => p.fresh).join('、')} 分，平均 ${num(guess)}\n你後來看了，給 ${TRUTH} 分：差 ${num(off)} 分\n${tail}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '2006 年，Netflix 公開懸賞一百萬美元：誰能讓「猜你會給這部片幾顆星」比他們自己的系統準 10%，獎金就是誰的。全世界的研究者花了將近三年，才有隊伍做到。猜一個人喜不喜歡一部片，為什麼這麼難？',
    summary: '因為手上的線索少得可憐。每個人看過的片，只是所有影片裡的一點點；新上架的片沒有人評過分；同一個人的口味還會變。能做的是找出口味跟你相近的人，看他們給這部片幾分。聽太多人，口味不同的會把答案拉偏；只聽一個人，又太看他個人的偏好。那場比賽最後的冠軍把上百種方法疊在一起才擠出 10%，而 Netflix 並沒有把整套搬上線：為了那一點點準確度，要付的工程代價太大，而且「猜星星猜得準」跟「讓人找到想看的片」不是同一件事。推薦是猜，不是知道。下次看到「為你推薦」，可以想一想：它是拿誰來猜我的？它想讓我看到適合的，還是只想讓我多看一點？',
    review: [
      '這門課學過的東西，這一頁幾乎都用得上：把人變成一串數字、量誰跟誰像、找最近的鄰居、最後檢查猜得準不準。',
      '先想想看：你給兩部動作片 5 分和 4 分，給兩部愛情片 1 分和 2 分。小華給這四部片 5、5、1、1 分，小美給 1、2、5、4 分。現在有一部新片，小華給 5 分，小美給 1 分。你覺得自己會給幾分？你比較相信誰的分數？為什麼？',
      { quote: '這一頁要學會的事：推薦系統最基本的做法叫協同過濾。先找出過去評分跟你相近的人，再用他們對一樣東西的評分，猜你會不會喜歡。要聽幾個人的、聽誰的，會決定猜得準不準。' },
    ],
    frames: ['all', 'one', 'two'],
    concept: [
      '推薦系統（recommender system）要回答的問題是：這個人還沒看過（買過、聽過）的東西裡，哪些他最可能喜歡？手上的資料是一張很大的表：一列是一個人，一欄是一樣東西，格子裡是評分或有沒有看過。這張表絕大部分是空的，推薦就是在猜空格。',
      { text: '協同過濾（collaborative filtering）：不去分析影片的內容，只看大家的評分。以使用者為主的做法分兩步。第一步，把每個人的評分當成一個向量，算出誰跟你最像。第二步，拿這些人對某部片的評分取平均（通常愈像的人份量愈重），當成你的預測分數。這就是 k 最近鄰用在評分表上。', see: ['similarity', 'knn_bayes'] },
      '也可以反過來，以物品為主：找出「喜歡這部片的人，通常也喜歡哪些片」，你看了其中一部，就推薦其他幾部。購物網站的「買了這個的人也買了」多半是這一種，因為商品之間的關係比人的口味穩定。',
      '另一條路叫以內容為主的推薦（content-based）：看東西本身的特徵（類型、導演、演員、關鍵字），推薦跟你喜歡過的東西相似的。它不需要別人的評分，新上架的東西也能推薦，但只會推薦跟你看過的很像的東西。',
      '協同過濾有幾個天生的難處。新使用者、新影片沒有任何評分，無從比較，這叫冷啟動（cold start）。表太空，兩個人共同看過的片常常只有一兩部，算出來的相似度不可靠。熱門的東西評分多、容易被推薦，愈推薦愈熱門，冷門的好東西出不了頭。',
      { text: '預測準不準，常用均方根誤差（RMSE）來量：每一個預測跟真正的分數相減、平方、取平均，再開根號。Netflix 那場比賽比的就是它：公開了大約一億筆評分（大約 48 萬位使用者、一萬七千多部影片）；Netflix 自己的系統在這份資料上的 RMSE 是 0.9514，目標是再降低 10%。', cite: ['spectrum', 'bennett', 'narayanan'], see: 'evaluation' },
      { text: '評分資料即使拿掉姓名，也不一定匿名。兩位研究者示範過：只要知道一個人少數幾部片的評分和大概的日期，就可能從那份公開的資料裡認出他。Netflix 原本要辦第二屆比賽，2010 年在美國聯邦貿易委員會關切和一件訴訟之後取消了。', cite: ['narayanan', 'ap2010'], see: 'security/personal_data' },
    ],
    traps: [
      { wrong: '推薦系統知道你喜歡什麼', right: '它只知道你做過什麼：看了、按了讚、看到一半關掉。從這些紀錄去猜，猜的是「跟你有類似紀錄的人」通常喜歡什麼。' },
      { wrong: '參考的人越多，猜得越準', right: '把口味跟你相反的人也算進來，平均會被拉往中間。要挑跟你像的人，而且不能只挑一個。' },
      { wrong: '預測分數最準的方法，就是最好的推薦系統', right: 'Netflix 那場比賽的冠軍做法沒有整套上線：多出來的準確度，不值得把它搬進正式系統的工程代價。Netflix 用的是比賽早期就出現的兩種方法，後來的重心也不再是猜星星。', cite: ['amatriain'] },
      { wrong: '比賽的冠軍遙遙領先', right: '2009 年有兩隊的成績一樣，都超過了 10% 的門檻。冠軍隊只是早交了不到半小時。將近三年的比賽，最後由繳交的時間決定。', cite: ['ap2009'] },
      { wrong: '推薦給我的，就是對我最好的', right: '系統被設定成要讓某個數字變大：可能是點擊，可能是觀看時間，可能是營收。這個數字跟「對你好」不一定是同一件事。' },
    ],
    examples: [
      { title: '例題 1：你的評分是 (5, 4, 1, 2)，小華是 (5, 5, 1, 1)，小美是 (1, 2, 5, 4)。用餘弦相似度，誰跟你比較像？',
        steps: [
          { line: '你的長度：$\\sqrt{25 + 16 + 1 + 4} = \\sqrt{46}$', why: '四個分數各自平方、加起來、開根號。' },
          { line: '小華：$\\dfrac{25 + 20 + 1 + 2}{\\sqrt{46} \\times \\sqrt{52}} = \\dfrac{48}{\\sqrt{2392}} \\approx 0.98$', why: '分子是對應的分數相乘再相加；小華的長度是 $\\sqrt{25 + 25 + 1 + 1}$。' },
          { line: '小美：$\\dfrac{5 + 8 + 5 + 8}{\\sqrt{46} \\times \\sqrt{46}} = \\dfrac{26}{46} \\approx 0.57$', why: '小美的長度剛好也是 $\\sqrt{46}$。' },
        ],
        answer: '小華 0.98，小美 0.57，小華跟你像得多。另外兩位，阿傑是 0.98、小玲是 0.68。' },
      { title: '例題 2：新片的分數是小華 5、小美 1、阿傑 4、小玲 2。分別用「所有人的平均」和「最像的 2 位的平均」猜你的分數。',
        steps: [
          { line: '所有人：$\\dfrac{5 + 1 + 4 + 2}{4} = 3$', why: '四個人不分親疏，直接平均。' },
          { line: '最像的 2 位（小華、阿傑）：$\\dfrac{5 + 4}{2} = 4.5$', why: '只聽相似度最高的兩位。' },
        ],
        answer: '所有人的平均是 3 分，最像的 2 位是 4.5 分。你後來給了 4 分，後者差 0.5 分，前者差 1 分。' },
      { title: '例題 3：一個系統對三部片的預測是 4.5、3、2 分，實際的評分是 4、5、2 分。均方根誤差是多少？',
        steps: [
          { line: '每一個的誤差：$0.5$、$-2$、$0$', why: '預測減掉實際。' },
          { line: '平方後取平均：$\\dfrac{0.25 + 4 + 0}{3} \\approx 1.42$', why: '平方之後，差得多的那一個影響特別大。' },
          { line: '開根號：$\\sqrt{1.42} \\approx 1.19$', why: '單位回到「分」。' },
        ],
        answer: '大約 1.19 分。三個預測裡有兩個很準，但差了 2 分的那一個把整體拉高了。因為先平方再平均，錯得離譜的預測會被特別放大。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣的評分表，改成問最像的 3 位（小華、阿傑、小玲，新片的分數是 5、4、2）。預測是幾分？比問最像的 2 位準嗎？（你後來給 4 分）',
        options: ['約 3.67 分，這一次比問 2 位準一點', '4.5 分，一樣準', '4 分，剛好全對', '3 分，比較不準'], answer: 0,
        why: [
          '(5 + 4 + 2) ÷ 3 ≈ 3.67，跟 4 分差 0.33；問 2 位是 4.5 分，差 0.5。這一次多問一位比較準。不過小玲跟你的相似度只有 0.68，換一部片，她也可能把答案拉偏，所以要拿很多部片一起算誤差才知道問幾位最好。',
          '4.5 分是只問小華和阿傑的結果。',
          '三個分數的平均是 3.67，不是 4。',
          '3 分是問所有人的結果。',
        ] },
      { prompt: '一位今天才註冊、還沒給過任何評分的新使用者，協同過濾為什麼很難替他推薦？',
        options: ['沒有他的評分，算不出他跟誰像', '他的電腦太舊', '影片的資料不夠多', '其他使用者太少'], answer: 0,
        why: [
          '協同過濾靠的是「你過去的評分跟誰相近」。完全沒有紀錄的人，跟每個人的相似度都算不出來，這就是冷啟動。',
          '推薦是在平台那一邊算的，跟使用者的裝置沒有關係。',
          '影片再多，沒有他的紀錄一樣無從比較。',
          '其他人的資料再多，也需要他自己的紀錄才能比對。',
        ] },
      { prompt: '「買了這本書的人，也買了那本書」這種推薦，是哪一種做法？',
        options: ['以物品為主的協同過濾', '以內容為主的推薦', '決策樹', '異常偵測'], answer: 0,
        why: [
          '它看的是「同一批人一起買了哪些東西」，沒有去分析書的內容。',
          '以內容為主會去比兩本書的類別、作者、關鍵字像不像。',
          '決策樹是用一連串的問題做分類。',
          '異常偵測找的是跟大家都不一樣的那一個。',
        ] },
    ],
    code: {
      c: `#include <math.h>
#include <stdio.h>

/* 餘弦相似度：兩個人對四部片的評分，方向有多接近 */
double cosine(double a[], double b[]) {
    double dot = 0, length_a = 0, length_b = 0;
    for (int i = 0; i < 4; i++) {
        dot += a[i] * b[i];
        length_a += a[i] * a[i];
        length_b += b[i] * b[i];
    }
    return dot / (sqrt(length_a) * sqrt(length_b));
}

int main(void) {
    double you[4] = {5, 4, 1, 2};
    const char *names[4] = {"hua", "mei", "jie", "ling"};
    double seen[4][4] = {{5, 5, 1, 1}, {1, 2, 5, 4}, {4, 4, 2, 2}, {3, 1, 4, 5}};
    double fresh[4] = {5, 1, 4, 2};   /* 每個人給新片的分數 */
    double alike[4];

    for (int i = 0; i < 4; i++) {
        alike[i] = cosine(you, seen[i]);
        printf("%s: similarity %.2f\\n", names[i], alike[i]);
    }

    /* 問所有人：直接平均 */
    double everyone = 0;
    for (int i = 0; i < 4; i++) everyone += fresh[i] / 4;

    /* 問最像的 2 位：找出相似度最高的兩個人，取他們的平均 */
    int first = 0, second = -1;
    for (int i = 1; i < 4; i++) {
        if (alike[i] > alike[first]) first = i;
    }
    for (int i = 0; i < 4; i++) {
        if (i != first && (second < 0 || alike[i] > alike[second])) second = i;
    }
    printf("ask everyone: %.2f\\n", everyone);
    printf("ask top 2: %.2f\\n", (fresh[first] + fresh[second]) / 2);
    return 0;
}
`,
      cpp: `#include <cmath>
#include <cstdio>
#include <string>
#include <vector>

// 餘弦相似度：兩個人對四部片的評分，方向有多接近
double cosine(const std::vector<double>& a, const std::vector<double>& b) {
    double dot = 0, lengthA = 0, lengthB = 0;
    for (size_t i = 0; i < a.size(); i++) {
        dot += a[i] * b[i];
        lengthA += a[i] * a[i];
        lengthB += b[i] * b[i];
    }
    return dot / (std::sqrt(lengthA) * std::sqrt(lengthB));
}

int main() {
    std::vector<double> you = {5, 4, 1, 2};
    std::vector<std::string> names = {"hua", "mei", "jie", "ling"};
    std::vector<std::vector<double>> seen = {{5, 5, 1, 1}, {1, 2, 5, 4}, {4, 4, 2, 2}, {3, 1, 4, 5}};
    std::vector<double> fresh = {5, 1, 4, 2};   // 每個人給新片的分數
    std::vector<double> alike(4);

    for (int i = 0; i < 4; i++) {
        alike[i] = cosine(you, seen[i]);
        std::printf("%s: similarity %.2f\\n", names[i].c_str(), alike[i]);
    }

    // 問所有人：直接平均
    double everyone = 0;
    for (double score : fresh) everyone += score / 4;

    // 問最像的 2 位：找出相似度最高的兩個人，取他們的平均
    int first = 0, second = -1;
    for (int i = 1; i < 4; i++) {
        if (alike[i] > alike[first]) first = i;
    }
    for (int i = 0; i < 4; i++) {
        if (i != first && (second < 0 || alike[i] > alike[second])) second = i;
    }
    std::printf("ask everyone: %.2f\\n", everyone);
    std::printf("ask top 2: %.2f\\n", (fresh[first] + fresh[second]) / 2);
}
`,
      java: `public class Main {
    // 餘弦相似度：兩個人對四部片的評分，方向有多接近
    static double cosine(double[] a, double[] b) {
        double dot = 0, lengthA = 0, lengthB = 0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            lengthA += a[i] * a[i];
            lengthB += b[i] * b[i];
        }
        return dot / (Math.sqrt(lengthA) * Math.sqrt(lengthB));
    }

    public static void main(String[] args) {
        double[] you = {5, 4, 1, 2};
        String[] names = {"hua", "mei", "jie", "ling"};
        double[][] seen = {{5, 5, 1, 1}, {1, 2, 5, 4}, {4, 4, 2, 2}, {3, 1, 4, 5}};
        double[] fresh = {5, 1, 4, 2};   // 每個人給新片的分數
        double[] alike = new double[4];

        for (int i = 0; i < 4; i++) {
            alike[i] = cosine(you, seen[i]);
            System.out.printf("%s: similarity %.2f%n", names[i], alike[i]);
        }

        // 問所有人：直接平均
        double everyone = 0;
        for (double score : fresh) everyone += score / 4;

        // 問最像的 2 位：找出相似度最高的兩個人，取他們的平均
        int first = 0, second = -1;
        for (int i = 1; i < 4; i++) {
            if (alike[i] > alike[first]) first = i;
        }
        for (int i = 0; i < 4; i++) {
            if (i != first && (second < 0 || alike[i] > alike[second])) second = i;
        }
        System.out.printf("ask everyone: %.2f%n", everyone);
        System.out.printf("ask top 2: %.2f%n", (fresh[first] + fresh[second]) / 2);
    }
}
`,
      python: `import math


def cosine(a, b):
    """餘弦相似度：兩個人對四部片的評分，方向有多接近"""
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.sqrt(sum(x * x for x in a)) * math.sqrt(sum(y * y for y in b)))


you = [5, 4, 1, 2]
# 每個人：名字、對四部片的評分、給新片的分數
others = [("hua", [5, 5, 1, 1], 5), ("mei", [1, 2, 5, 4], 1), ("jie", [4, 4, 2, 2], 4), ("ling", [3, 1, 4, 5], 2)]

alike = {name: cosine(you, seen) for name, seen, _ in others}
for name, score in alike.items():
    print(f"{name}: similarity {score:.2f}")

# 問所有人：直接平均
everyone = sum(fresh for _, _, fresh in others) / len(others)

# 問最像的 2 位：照相似度由高到低排，取前兩位的平均
ranked = sorted(others, key=lambda person: alike[person[0]], reverse=True)
top_two = sum(fresh for _, _, fresh in ranked[:2]) / 2

print(f"ask everyone: {everyone:.2f}")
print(f"ask top 2: {top_two:.2f}")
`,
      output: 'hua: similarity 0.98\nmei: similarity 0.57\njie: similarity 0.98\nling: similarity 0.68\nask everyone: 3.00\nask top 2: 4.50',
    },
    uses: [
      '影音和音樂平台：首頁的每一排、下一首自動播什麼，都是推薦系統排出來的。',
      '購物網站：「買了這個的人也買了」「你可能也喜歡」，用的是物品之間一起被買的紀錄。',
      '社群平台和新聞：你看到哪些貼文、哪些新聞排在前面，是照「你可能會停下來看」的預測排的。',
      '徵才、交友、找房子：把人跟工作、人跟人、人跟房子配在一起，也是同一類問題；配得好不好，影響比選一部電影大得多。',
    ],
    extra: [
      '想再深入：這門課只帶到每一種方法的想法和最小的例子。想把公式、演算法和實作補齊，下面是幾本大學資料探勘課常用的書，和一門公開的線上課程。',
      { text: '想邊學邊動手、先不寫程式：Witten、Frank、Hall、Pal、Foulds 合著的《Data Mining: Practical Machine Learning Tools and Techniques》（第 5 版，2025 年，英文）。它搭配的軟體 Weka 是開放原始碼的，用滑鼠點選就能跑這門課講到的大部分方法。紐西蘭懷卡托大學也把配套課程「Data Mining with Weka」的投影片和影片公開在網路上（英文）。', cite: ['witten', 'weka', 'wekamooc'] },
      { text: '想把概念和演算法完整學一遍：Han、Pei、Tong 合著的《Data Mining: Concepts and Techniques》（第 4 版，英文），很多大學拿它當課本。這本有正體中文版《資料探勘》（郝沛毅編譯，高立圖書，2025 年）。', cite: ['han', 'hanzh'] },
      { text: '另一本常見的入門教科書是 Tan、Steinbach、Karpatne、Kumar 合著的《Introduction to Data Mining》（第 2 版，英文）。', cite: ['tan'] },
      { text: '想看中文的上課影片：臺灣大學林軒田老師的「機器學習基石」和「機器學習技法」，兩門課的錄影都公開在 YouTube，投影片在老師的網頁上。基石從「機器能不能學」講到分類、過度配適和驗證，技法接著講決策樹、隨機森林這些方法，正好接在這門課的第三組後面。', cite: ['htlin', 'foundations', 'techniques'] },
    ],
    sources: [
      { id: 'spectrum', title: 'Bell、Bennett、Koren、Volinsky〈The Million Dollar Programming Prize〉，IEEE Spectrum，2009 年 5 月（英文）', url: 'https://spectrum.ieee.org/the-million-dollar-programming-prize' },
      { id: 'bennett', title: 'Bennett、Lanning〈The Netflix Prize〉，KDD Cup and Workshop 2007（英文）', url: 'https://www.cs.uic.edu/~liub/KDD-cup-2007/NetflixPrize-description.pdf' },
      { id: 'narayanan', title: 'Narayanan、Shmatikov〈How To Break Anonymity of the Netflix Prize Dataset〉，arXiv cs/0610105，2006 年（英文）', url: 'https://arxiv.org/abs/cs/0610105' },
      { id: 'amatriain', title: 'Amatriain〈Mining Large Streams of User Data for Personalized Recommendations〉，SIGKDD Explorations 14(2)，2012 年（英文）', url: 'https://www.kdd.org/exploration_files/V14-02-05-Amatriain.pdf' },
      { id: 'ap2009', title: '美聯社 2009 年 9 月 21 日關於 Netflix Prize 頒獎的報導，NBC News 刊登（英文）', url: 'https://www.nbcnews.com/id/wbna32956119' },
      { id: 'ap2010', title: '美聯社〈Privacy issues nix Netflix movie-picking contest〉，NBC News 刊登，2010 年 3 月 12 日（英文）', url: 'https://www.nbcnews.com/news/amp/wbna35841301' },
      { id: 'witten', title: 'Witten 等，《Data Mining: Practical Machine Learning Tools and Techniques》第 5 版，Elsevier 的書籍頁（英文）', url: 'https://shop.elsevier.com/books/data-mining/witten/978-0-443-15888-9' },
      { id: 'weka', title: 'Weka 官方網站，紐西蘭懷卡托大學（英文）', url: 'https://ml.cms.waikato.ac.nz/weka/' },
      { id: 'wekamooc', title: '「Data Mining with Weka」課程教材，紐西蘭懷卡托大學（英文）', url: 'https://ml.cms.waikato.ac.nz/weka/mooc/dataminingwithweka/' },
      { id: 'han', title: 'Han、Pei、Tong，《Data Mining: Concepts and Techniques》第 4 版，Elsevier 的書籍頁（英文）', url: 'https://shop.elsevier.com/books/data-mining/han/978-0-12-811760-6' },
      { id: 'hanzh', title: '《資料探勘》第 4 版（郝沛毅編譯，高立圖書），天瓏網路書店的書籍頁', url: 'https://www.tenlong.com.tw/products/9789863784470' },
      { id: 'tan', title: 'Tan、Steinbach、Karpatne、Kumar，《Introduction to Data Mining》第 2 版，作者的書籍網站（英文）', url: 'https://www-users.cse.umn.edu/~kumar001/dmbook/index.php' },
      { id: 'htlin', title: '林軒田老師的線上課程頁（兩門課的投影片與影片連結），臺灣大學資訊工程學系（英文頁面，中文授課）', url: 'https://www.csie.ntu.edu.tw/~htlin/mooc/' },
      { id: 'foundations', title: '林軒田「機器學習基石」播放清單，YouTube', url: 'https://www.youtube.com/playlist?list=PLXVfgk9fNX2I7tB6oIINGBmW50rrmFTqf' },
      { id: 'techniques', title: '林軒田「機器學習技法」播放清單，YouTube', url: 'https://www.youtube.com/playlist?list=PLXVfgk9fNX2IQOYPmqjqWsNUFl2kpk1U2' },
    ],
    sandbox,
  };

  // 圖：一張評分表。每一列是一個人（你在最上面，其他人照跟你的相似度排），前四欄是看過的片，最後一欄是新片。
  // 這一種問法會參考的人整列塗黃；你的新片那一格寫這次的預測
  page.draw = (kit, s) => {
    const W = 320; const ROW = 26; const TOP = 30; const NAME_W = 92; const CELL = 42; const H = TOP + (RANKED.length + 1) * ROW + 10;
    const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    const write = (x, y, words, size, anchor) => { const t = kit.svgText(svg, x, y, words, size); if (anchor) t.setAttribute('text-anchor', anchor); return t; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    [...FILMS, '新片'].forEach((film, k) => write(8 + NAME_W + k * CELL + CELL / 2, 17, film, 10));
    const picked = asked(s.ask).map(p => p.name);
    const row = (name, note, scores, last, k, fill, guess) => {
      const y = TOP + k * ROW;
      if (fill) add('rect', { x: 6, y: y + 1, width: W - 12, height: ROW - 3, rx: 4, fill });
      write(12, y + ROW / 2, name, 12, 'start'); if (note) write(8 + NAME_W - 6, y + ROW / 2, note, 10, 'end');
      [...scores, last].forEach((score, c) => {
        const x = 8 + NAME_W + c * CELL; const guessed = guess && c === scores.length;   // 你的新片那一格是預測，畫虛線
        add('rect', { x: x + 3, y: y + 3, width: CELL - 6, height: ROW - 7, rx: 3, fill: c === scores.length ? '#fff' : '#eef2f7', stroke: guessed ? '#b45309' : '#c9ccd2', 'stroke-width': guessed ? 1.8 : 1, 'stroke-dasharray': guessed ? '4 3' : '' });
        write(x + CELL / 2, y + ROW / 2, String(score), 12);
      });
    };
    row('你', '', YOU, num(predict(s.ask)), 0, '#eef6ee', true);
    RANKED.forEach((p, k) => row(p.name, `像 ${num(p.alike)}`, p.seen, p.fresh, k + 1, picked.includes(p.name) ? '#fff3c4' : null));
    return svg;
  };

  page.math = { FILMS, YOU, OTHERS, TRUTH, RANKED, ASKS, BEST, cosine, asked, predict };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'recommender', page);
})(typeof window !== 'undefined' ? window : globalThis);
