// classroom/data_mining/evaluation.js — 資料探勘小教室「找到的規律是真的嗎」這一頁：講義內容、四種過濾垃圾信的做法各拿練習過的信和沒看過的信考一次的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的二十封信（編出來的示意資料）：每封信裡「免費」「中獎」這類可疑的字出現幾次（words），和它是不是垃圾信（spam）。
  // 前十封拿來練習（訓練集），後十封是沒看過的（測試集）。練習的信裡有兩封例外：只有 2 個可疑字的垃圾信、有 5 個可疑字的正常信
  const TRAIN = [[0, false], [1, false], [2, true], [3, false], [4, true], [5, false], [6, true], [7, true], [8, true], [9, true]].map(([words, spam]) => ({ words, spam }));
  const TEST = [[1, false], [2, false], [2, false], [3, false], [4, true], [5, true], [6, true], [7, true], [8, false], [9, true]].map(([words, spam]) => ({ words, spam }));
  // 四種做法：給一封信的可疑字數，回答它是不是垃圾信
  const MODELS = {
    always: { label: '全部都擋', guess: () => true, says: '全部都擋，垃圾信一封不漏，正常信也全擋了' },
    four: { label: '4 個以上就擋', guess: (words) => words >= 4, says: '練習沒滿分，換一批信卻最準：學到的是規律' },
    seven: { label: '7 個以上才擋', guess: (words) => words >= 7, says: '擋得很少：不太誤擋，但漏掉一大半垃圾信' },
    memorize: { label: '把練習的信背起來', guess: (words) => TRAIN.find(mail => mail.words === words).spam, says: '練習滿分，換一批只剩六成：背的是答案' },
  };
  // 一種做法在一批信上的成績：答對幾封，和四種情形各幾封（擋對、誤擋、漏掉、放對）
  const grade = (model, mails) => {
    const guess = MODELS[model].guess; const count = (spam, flagged) => mails.filter(mail => mail.spam === spam && guess(mail.words) === flagged).length;
    const hit = count(true, true); const alarm = count(false, true); const miss = count(true, false); const pass = count(false, false);
    return { right: hit + pass, hit, alarm, miss, pass, precision: hit / (hit + alarm), recall: hit / (hit + miss) };
  };
  const num = (v) => String(Math.round(v * 100) / 100);

  const sandbox = {
    hint: '四種過濾垃圾信的做法，各考兩次：上面一排是它練習過的 10 封信，下面一排是它沒看過的 10 封。哪一種在練習時最準？哪一種換了一批信還是準？紅框是猜錯的。',
    ops: Object.entries(MODELS).map(([op, { label }]) => ({ op, label })),
    init: () => ({ model: 'memorize' }),
    apply(s, op) { return { model: op === 'start' ? 'memorize' : op }; },
    label(op, s) {
      const train = grade(s.model, TRAIN); const test = grade(s.model, TEST);
      return `練習過的答對 ${train.right}/${TRAIN.length}，沒看過的答對 ${test.right}/${TEST.length}\n沒看過的：精確率 ${test.hit}/${test.hit + test.alarm}，召回率 ${test.hit}/${test.hit + test.miss}\n${MODELS[s.model].says}`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '有一個過濾垃圾信的模型，拿一千封已經標好答案的信來練習，練到每一封都答對。上線之後，面對新來的信，卻只答對六成。它明明練到滿分了，問題出在哪裡？',
    summary: '它把那一千封信的答案背起來了。練習時滿分，是因為考的就是背過的那幾封；換一批沒看過的信，背下來的答案派不上用場。要知道模型是不是真的學到規律，一開始就要留一部分資料不給它看，最後拿這一部分來考。而且不能只看答對幾成：把每一封信都擋下來，垃圾信一封不漏，正常信卻也全部不見了。所以要分開看兩個數：它擋下來的有多少真的是垃圾信，真的垃圾信它抓到多少。下次聽到「準確率高達九成九」，可以先問兩件事：是拿它沒看過的資料考的嗎？它錯的時候，是錯在哪一邊？',
    review: [
      '前面幾頁學了分類的方法，也學了怎麼找規律。最後要問的是：找到的規律是真的，還是只是剛好對上手邊這一批資料？',
      '先想想看：準備考試的時候，有人把考古題的答案全部背起來，考古題拿滿分。這能代表他學會了嗎？你會怎麼測他是不是真的會？',
      { quote: '這一頁要學會的事：模型好不好，要拿它沒看過的資料來考。而且不能只看答對幾成，要分開看「它說是的，有多少真的是」（精確率）和「真的是的，它抓到多少」（召回率）。' },
    ],
    frames: ['always', 'seven', 'four', 'memorize'],
    concept: [
      '手上有答案的資料，一開始就分成兩份。一份給模型學，叫訓練集（training set）；另一份先收起來不給它看，叫測試集（test set），常見的比例是八比二或七比三。學完之後用測試集來考，這個成績才能代表它遇到新資料時的表現。',
      '訓練集上很準、測試集上差很多，叫過度配適（過度擬合，overfitting）：模型把訓練資料裡的巧合和例外也當成規律記下來了。決策樹長得太深、k 最近鄰的 k 取 1，都容易這樣。反過來，模型太簡單，連訓練集都學不好，叫配適不足（underfitting）。要找的是中間：夠複雜到學得會規律，又沒有複雜到去背例外。',
      { text: '只看「答對的比例」（準確率，accuracy）會被騙。垃圾信只佔百分之一的時候，一個什麼都不擋的模型也有 99% 的準確率。', see: 'anomaly' },
      '所以把結果分成四種來數，排成一張表，叫混淆矩陣（confusion matrix）。它說是垃圾信、真的是：真陽性（true positive）。它說是、其實不是：偽陽性（false positive），也就是誤擋。它說不是、其實是：偽陰性（false negative），也就是漏掉。它說不是、真的不是：真陰性（true negative）。',
      '從這四個數算出兩個比例。精確率（precision）：它擋下來的信裡，真的是垃圾信的比例，$\\dfrac{\\text{真陽性}}{\\text{真陽性} + \\text{偽陽性}}$。召回率（recall）：所有垃圾信裡，被它擋下來的比例，$\\dfrac{\\text{真陽性}}{\\text{真陽性} + \\text{偽陰性}}$。門檻放鬆，召回率變高、精確率變低；門檻收緊則相反。兩個數想合成一個來比的時候，常用它們的調和平均，叫 F1 分數。',
      '資料不多的時候，只留一份測試集，成績會很看運氣。常用的做法是交叉驗證（cross-validation）：把資料切成五份，輪流拿其中一份當測試、另外四份當訓練，做五次，把五次的成績平均。',
      { text: '測試集的成績只能在最後看。如果看著測試集的成績，一次一次回頭調整模型，等於偷看了考題，這個成績就不再可靠。所以實務上會再切出一份驗證集（validation set）專門拿來調整，測試集留到最後才用一次。', see: 'probability/hypothesis_test' },
    ],
    traps: [
      { wrong: '模型在訓練資料上越準，就越好', right: '訓練資料上的成績只能說明它記住了多少。把每一筆都背起來可以拿滿分，換一批資料就不行了。要看測試集。' },
      { wrong: '準確率 95%，就是一個好模型', right: '要先問兩類的比例。如果有 95% 的信本來就是正常信，全部放行也有 95%。還要看精確率和召回率。' },
      { wrong: '好的模型，精確率和召回率都應該接近 100%', right: '這兩個數通常互相拉扯：想少漏一點就會多誤擋一點。哪一個比較重要，要看錯一次的代價，誤擋一封重要的信和漏掉一封廣告，嚴重程度不一樣。' },
      { wrong: '測試集可以反覆拿來試，挑成績最好的那個設定', right: '試得越多，越可能挑到一個只是剛好對上這份測試集的設定。調整用驗證集，測試集只在最後用一次。' },
      { wrong: '測試成績好，上線之後就會一樣好', right: '測試集和訓練集來自同一個時期。垃圾信的寫法會變，使用者的習慣也會變，上線之後還是要持續檢查成績有沒有往下掉。' },
    ],
    examples: [
      { title: '例題 1：「4 個以上可疑字就擋」這個做法，在沒看過的 10 封信裡擋了 6 封，其中 5 封真的是垃圾信；10 封裡一共有 5 封垃圾信。準確率、精確率、召回率各是多少？',
        steps: [
          { line: '四種情形：擋對 5、誤擋 1、漏掉 0、放對 4', why: '擋了 6 封，5 封是垃圾信，1 封是正常信；垃圾信 5 封都擋到了；剩下 4 封正常信放行。' },
          { line: '準確率：$\\dfrac{5 + 4}{10} = 0.9$', why: '擋對的和放對的，除以全部。' },
          { line: '精確率：$\\dfrac{5}{5 + 1} \\approx 0.83$', why: '擋下來的 6 封裡，5 封真的是垃圾信。' },
          { line: '召回率：$\\dfrac{5}{5 + 0} = 1$', why: '5 封垃圾信全都擋到了。' },
        ],
        answer: '準確率 0.9、精確率 0.83、召回率 1。' },
      { title: '例題 2：「把練習的信背起來」這個做法，在沒看過的 10 封信裡：擋對 4、誤擋 3、漏掉 1、放對 2。三個數各是多少？',
        steps: [
          { line: '準確率：$\\dfrac{4 + 2}{10} = 0.6$', why: '練習的時候它是 10 封全對。' },
          { line: '精確率：$\\dfrac{4}{4 + 3} \\approx 0.57$', why: '擋下來的 7 封裡，只有 4 封是垃圾信。' },
          { line: '召回率：$\\dfrac{4}{4 + 1} = 0.8$', why: '5 封垃圾信擋到 4 封。' },
        ],
        answer: '準確率 0.6、精確率 0.57、召回率 0.8。練習滿分的做法，換一批信之後三個數都輸給例題 1。' },
      { title: '例題 3：「全部都擋」這個做法，在同樣 10 封信（5 封垃圾信、5 封正常信）上的三個數各是多少？',
        steps: [
          { line: '四種情形：擋對 5、誤擋 5、漏掉 0、放對 0', why: '每一封都擋，所以沒有漏掉的，也沒有放行的。' },
          { line: '召回率：$\\dfrac{5}{5 + 0} = 1$', why: '垃圾信一封都沒漏。' },
          { line: '精確率：$\\dfrac{5}{5 + 5} = 0.5$，準確率：$\\dfrac{5}{10} = 0.5$', why: '擋下來的有一半是正常信。' },
        ],
        answer: '召回率是滿分的 1，精確率和準確率都只有 0.5。只追求召回率很容易：全部都說「是」就好。所以兩個數要一起看。' },
    ],
    tryit: [
      { extends: 'review', prompt: '反過來，有一個做法是「全部都放行，一封都不擋」。在沒看過的 10 封信（5 封垃圾信、5 封正常信）上，它的召回率是多少？',
        options: ['0', '0.5', '1', '算不出來'], answer: 0,
        why: [
          '5 封垃圾信它一封都沒擋到，0 ÷ 5 = 0。',
          '0.5 是它的準確率：5 封正常信放對了。',
          '召回率 1 是「全部都擋」的那個做法。',
          '召回率算得出來，是 0。算不出來的是精確率：它一封都沒擋，分母是 0。',
        ] },
      { prompt: '100 封信裡有 30 封垃圾信。模型擋下 20 封，其中 15 封真的是垃圾信。召回率是多少？',
        options: ['0.15', '0.5', '0.75', '0.85'], answer: 1,
        why: [
          '0.15 是擋對的 15 封除以全部 100 封，不是召回率。',
          '30 封垃圾信裡擋到 15 封，15 ÷ 30 = 0.5。',
          '0.75 是精確率：擋下的 20 封裡 15 封是垃圾信。',
          '0.85 是準確率：擋對 15 封、放對 70 封，85 ÷ 100。',
        ] },
      { prompt: '下面哪一種情況，最應該優先顧好召回率（寧可多誤報，也不要漏掉）？',
        options: ['篩檢一種早期發現就能治療的重病', '過濾垃圾信', '推薦你可能喜歡的影片', '判斷一張照片裡有沒有貓'], answer: 0,
        why: [
          '漏掉一位病人的代價很大；誤報的人再做一次檢查就能排除。',
          '誤擋一封重要的信，比漏掉一封廣告嚴重，所以比較在意精確率。',
          '推薦的位置有限，推了不喜歡的就浪費了，比較在意精確率。',
          '兩邊錯了都沒有太大的代價。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 每封信：可疑的字出現幾次、是不是垃圾信（1 是、0 不是）。前十封拿來練習，後十封沒看過 */
int train[10][2] = {{0, 0}, {1, 0}, {2, 1}, {3, 0}, {4, 1}, {5, 0}, {6, 1}, {7, 1}, {8, 1}, {9, 1}};
int test[10][2] = {{1, 0}, {2, 0}, {2, 0}, {3, 0}, {4, 1}, {5, 1}, {6, 1}, {7, 1}, {8, 0}, {9, 1}};

/* 三種做法：全部都擋、4 個以上就擋、把練習的信背起來（查練習時同樣字數的那一封是什麼） */
int guess(int model, int words) {
    if (model == 0) return 1;
    if (model == 1) return words >= 4;
    for (int i = 0; i < 10; i++) {
        if (train[i][0] == words) return train[i][1];
    }
    return 0;
}

/* 在一批信上答對幾封 */
int right(int model, int mails[10][2]) {
    int count = 0;
    for (int i = 0; i < 10; i++) {
        if (guess(model, mails[i][0]) == mails[i][1]) count++;
    }
    return count;
}

int main(void) {
    const char *names[3] = {"always spam", "threshold", "memorize"};
    for (int model = 0; model < 3; model++) {
        int hit = 0, alarm = 0, miss = 0;   /* 擋對、誤擋、漏掉 */
        for (int i = 0; i < 10; i++) {
            int flagged = guess(model, test[i][0]);
            if (flagged && test[i][1]) hit++;
            if (flagged && !test[i][1]) alarm++;
            if (!flagged && test[i][1]) miss++;
        }
        printf("%s: train %d/10, test %d/10, precision %.2f, recall %.2f\\n", names[model], right(model, train), right(model, test),
               (double)hit / (hit + alarm), (double)hit / (hit + miss));
    }
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <string>
#include <vector>

// 每封信：可疑的字出現幾次、是不是垃圾信（1 是、0 不是）。前十封拿來練習，後十封沒看過
const std::vector<std::vector<int>> train = {{0, 0}, {1, 0}, {2, 1}, {3, 0}, {4, 1}, {5, 0}, {6, 1}, {7, 1}, {8, 1}, {9, 1}};
const std::vector<std::vector<int>> test = {{1, 0}, {2, 0}, {2, 0}, {3, 0}, {4, 1}, {5, 1}, {6, 1}, {7, 1}, {8, 0}, {9, 1}};

// 三種做法：全部都擋、4 個以上就擋、把練習的信背起來（查練習時同樣字數的那一封是什麼）
int guess(int model, int words) {
    if (model == 0) return 1;
    if (model == 1) return words >= 4;
    for (const auto& mail : train) {
        if (mail[0] == words) return mail[1];
    }
    return 0;
}

// 在一批信上答對幾封
int right(int model, const std::vector<std::vector<int>>& mails) {
    int count = 0;
    for (const auto& mail : mails) {
        if (guess(model, mail[0]) == mail[1]) count++;
    }
    return count;
}

int main() {
    std::vector<std::string> names = {"always spam", "threshold", "memorize"};
    for (int model = 0; model < 3; model++) {
        int hit = 0, alarm = 0, miss = 0;   // 擋對、誤擋、漏掉
        for (const auto& mail : test) {
            int flagged = guess(model, mail[0]);
            if (flagged && mail[1]) hit++;
            if (flagged && !mail[1]) alarm++;
            if (!flagged && mail[1]) miss++;
        }
        std::printf("%s: train %d/10, test %d/10, precision %.2f, recall %.2f\\n", names[model].c_str(), right(model, train), right(model, test),
                    static_cast<double>(hit) / (hit + alarm), static_cast<double>(hit) / (hit + miss));
    }
}
`,
      java: `public class Main {
    // 每封信：可疑的字出現幾次、是不是垃圾信（1 是、0 不是）。前十封拿來練習，後十封沒看過
    static int[][] train = {{0, 0}, {1, 0}, {2, 1}, {3, 0}, {4, 1}, {5, 0}, {6, 1}, {7, 1}, {8, 1}, {9, 1}};
    static int[][] test = {{1, 0}, {2, 0}, {2, 0}, {3, 0}, {4, 1}, {5, 1}, {6, 1}, {7, 1}, {8, 0}, {9, 1}};

    // 三種做法：全部都擋、4 個以上就擋、把練習的信背起來（查練習時同樣字數的那一封是什麼）
    static int guess(int model, int words) {
        if (model == 0) return 1;
        if (model == 1) return words >= 4 ? 1 : 0;
        for (int[] mail : train) {
            if (mail[0] == words) return mail[1];
        }
        return 0;
    }

    // 在一批信上答對幾封
    static int right(int model, int[][] mails) {
        int count = 0;
        for (int[] mail : mails) {
            if (guess(model, mail[0]) == mail[1]) count++;
        }
        return count;
    }

    public static void main(String[] args) {
        String[] names = {"always spam", "threshold", "memorize"};
        for (int model = 0; model < 3; model++) {
            int hit = 0, alarm = 0, miss = 0;   // 擋對、誤擋、漏掉
            for (int[] mail : test) {
                boolean flagged = guess(model, mail[0]) == 1;
                boolean spam = mail[1] == 1;
                if (flagged && spam) hit++;
                if (flagged && !spam) alarm++;
                if (!flagged && spam) miss++;
            }
            System.out.printf("%s: train %d/10, test %d/10, precision %.2f, recall %.2f%n", names[model], right(model, train), right(model, test),
                (double) hit / (hit + alarm), (double) hit / (hit + miss));
        }
    }
}
`,
      python: `# 每封信：可疑的字出現幾次、是不是垃圾信。前十封拿來練習，後十封沒看過
train = [(0, False), (1, False), (2, True), (3, False), (4, True), (5, False), (6, True), (7, True), (8, True), (9, True)]
test = [(1, False), (2, False), (2, False), (3, False), (4, True), (5, True), (6, True), (7, True), (8, False), (9, True)]

answers = dict(train)   # 背起來：練習時每一種字數對到的答案

# 三種做法：全部都擋、4 個以上就擋、把練習的信背起來
models = {
    "always spam": lambda words: True,
    "threshold": lambda words: words >= 4,
    "memorize": lambda words: answers[words],
}


def right(guess, mails):
    """在一批信上答對幾封"""
    return sum(1 for words, spam in mails if guess(words) == spam)


for name, guess in models.items():
    hit = sum(1 for words, spam in test if guess(words) and spam)          # 擋對
    alarm = sum(1 for words, spam in test if guess(words) and not spam)    # 誤擋
    miss = sum(1 for words, spam in test if not guess(words) and spam)     # 漏掉
    print(f"{name}: train {right(guess, train)}/10, test {right(guess, test)}/10, "
          f"precision {hit / (hit + alarm):.2f}, recall {hit / (hit + miss):.2f}")
`,
      output: 'always spam: train 6/10, test 5/10, precision 0.50, recall 1.00\nthreshold: train 8/10, test 9/10, precision 0.83, recall 1.00\nmemorize: train 10/10, test 6/10, precision 0.57, recall 0.80',
    },
    uses: [
      '考試：平常寫的練習題和正式的考題不是同一批，就是為了分出「背起來」和「學會了」。',
      '新藥和疫苗的試驗：先講好怎麼分組、看什麼結果，做完才看數字。看了結果再回頭改比法，就像拿測試集反覆調整。',
      '醫療篩檢：快篩、癌症篩檢的說明書上寫的「敏感度」就是召回率；陽性的人裡真的有病的比例，對應的是精確率。',
      '每一種機器學習的應用：人臉辨識、語音辨識、聊天機器人，公布的成績都要看是在哪一份測試資料上量的，那份資料跟實際使用的情況像不像。',
    ],
    sandbox,
  };

  const SPAM_INK = '#f3c9a0'; const SAFE_INK = '#cfe0fb'; const WRONG_INK = '#d1242f';   // 垃圾信是橘色底，正常信是藍色底，猜錯的加紅框
  // 圖：上面一排是練習過的十封信、下面一排是沒看過的十封。每一格是一封信，裡面的數字是可疑字的次數，底色是它真正的類別，紅框表示這個做法猜錯了
  page.draw = (kit, s) => {
    const W = 320; const CELL = 29; const H = 172; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    const write = (x, y, words, size, anchor, color) => { const t = kit.svgText(svg, x, y, words, size); if (anchor) t.setAttribute('text-anchor', anchor); if (color) t.style.fill = color; return t; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    const guess = MODELS[s.model].guess;
    [[TRAIN, '練習過的 10 封（訓練集）', 12], [TEST, '沒看過的 10 封（測試集）', 78]].forEach(([mails, title, top]) => {
      const right = mails.filter(mail => guess(mail.words) === mail.spam).length;
      write(14, top + 8, title, 11, 'start'); write(W - 14, top + 8, `答對 ${right} 封`, 11, 'end');
      mails.forEach((mail, k) => {
        const x = 15 + k * CELL; const wrong = guess(mail.words) !== mail.spam;
        add('rect', { x, y: top + 18, width: CELL - 5, height: 26, rx: 4, fill: mail.spam ? SPAM_INK : SAFE_INK, stroke: wrong ? WRONG_INK : '#8a8f98', 'stroke-width': wrong ? 2.6 : 1 });
        write(x + (CELL - 5) / 2, top + 31, String(mail.words), 12);
        if (wrong) write(x + (CELL - 5) / 2, top + 52, '✗', 11, null, WRONG_INK);
      });
    });
    add('rect', { x: 14, y: H - 20, width: 12, height: 12, rx: 2, fill: SPAM_INK, stroke: '#8a8f98' }); write(31, H - 14, '垃圾信', 10, 'start');
    add('rect', { x: 78, y: H - 20, width: 12, height: 12, rx: 2, fill: SAFE_INK, stroke: '#8a8f98' }); write(95, H - 14, '正常信', 10, 'start');
    add('rect', { x: 142, y: H - 20, width: 12, height: 12, rx: 2, fill: '#fff', stroke: WRONG_INK, 'stroke-width': 2.2 }); write(159, H - 14, '猜錯', 10, 'start');
    write(W - 14, H - 14, '數字：可疑的字幾次', 10, 'end');
    return svg;
  };

  page.math = { TRAIN, TEST, MODELS, grade };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'evaluation', page);
})(typeof window !== 'undefined' ? window : globalThis);
