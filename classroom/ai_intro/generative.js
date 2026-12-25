// classroom/ai_intro/generative.js — 人工智慧概論小教室「生成式人工智慧在哪裡」這一頁：講義內容、一次接一個詞寫句子的沙盒（寫法見 classroom-handout skill）
// 只講「猜下一個」這個不太會變的核心，不寫模型的名稱和版本；細節留給生成式人工智慧那門課
(function (root) {
  const SENTENCES = ['我 今天 很 累', '今天 天氣 很 好', '今天 天氣 很 熱', '我 晚上 吃 麵', '今天 晚上 吃 飯', '明天 天氣 很 好'];
  const END = '。', START = '我';
  // 每個詞後面接過哪些詞、各幾次：次數多的在前，一樣多就照先看到的
  const FOLLOWS = {};
  for (const sentence of SENTENCES) {
    const words = [...sentence.split(' '), END];
    words.slice(0, -1).forEach((word, i) => {
      const options = FOLLOWS[word] ||= [], found = options.find(o => o.word === words[i + 1]);
      if (found) found.count++; else options.push({ word: words[i + 1], count: 1 });
    });
  }
  for (const options of Object.values(FOLLOWS)) options.sort((a, b) => b.count - a.count);

  const page = {
    notice: { text: '生成式人工智慧變得很快。這一頁只講比較不會變的原理，內容僅供參考；它現在做得到什麼、哪裡還會出錯，請自己找最新的資料。', updated: '2026-12-25' },
    definition: '生成式人工智慧（generative AI）是從大量的例子學會「接下來常常是什麼」，再一點一點接下去，做出新的文字、圖片或聲音。',
    analogy: '打開手機鍵盤，不要自己打字，一直按中間那個建議的詞。它會自己寫出一句話，有時候還滿通順的。它知道自己在說什麼嗎？',
    review: [
      { text: '用前面的方法想想看：要電腦寫出通順的句子，可以把文法寫成一條一條的規則嗎？你平常說話有照著規則在說嗎？', see: 'learning' },
      '文法規則寫不完，例外也太多，跟「什麼是貓」一樣，說得出來的只有一小部分。那就給它看很多句子。假設它看過「今天天氣很好」「今天天氣很熱」「明天天氣很好」，現在句子寫到「天氣很」，你猜它會接什麼？',
      { quote: '看過很多句子，就知道一個詞後面常常接什麼，一次接一個，就能寫出一句話。' },
    ],
    summary: '手機鍵盤不知道自己在說什麼，它只是每次都挑一個常見的接法。大型的模型看得更多、記得更長，接得也好很多，做的仍然是「接下來最像樣的是什麼」。所以下次它說得頭頭是道，先記得一件事：通順是它的專長，正不正確要你自己查。',
    frames: ['top', 'top', 'top', 'top', 'top'],
    uses: [
      '手機鍵盤的建議詞、寫信時跳出來的下半句。',
      '聊天機器人：把你的問題當成開頭，接著寫出最像回答的那一段。',
      '幫忙寫程式：程式也是文字，看過很多，就知道這一行後面常常是什麼。',
      '畫圖：做法不太一樣，常見的一種是從一團雜訊開始，一次修掉一點，慢慢修成一張像樣的圖。同樣是從很多例子學會「怎樣才像」。',
    ],
    concept: [
      '分貓和狗的那一頁，是看了東西、說出它是哪一類，叫鑑別式（discriminative）。生成式反過來，是做出一個新的、看起來像那一類的東西。兩種都是從例子學來的，在地圖上都屬於「學習」那一圈。',
      '會寫文章的模型叫語言模型（language model）。最簡單的做法就是這一頁的沙盒：數一數每個詞後面接過什麼、各幾次，再挑一個接下去。它只看前一個詞，所以每次都接最常見的，會寫出「我今天天氣很好」：每兩個詞接起來都通順，整句卻怪怪的。',
      '現在的大型語言模型做的事一樣，差在規模和看得多遠。它會看前面一大段文字，不只一個詞；也不是真的查次數表，是用很大的類神經網路算出「下一個是什麼」的機率。它一次處理的單位叫 token，可能是一個詞，也可能只是半個詞。',
      '每次都挑機率最高的，寫出來會很呆板，所以通常會讓它偶爾挑第二、第三名。這也是為什麼同樣的問題問兩次，答案會不太一樣。',
      { text: '它挑的是「像樣的接法」，不是「查證過的事實」。問它一本不存在的書，它照樣接得出作者和出版社，這叫幻覺（hallucination）。交出去之前要自己查，責任在用的人身上。', see: 'ai_ethics' },
      '這一頁只指出它在地圖上的位置。它怎麼一次看那麼長的文字、圖片又是怎麼修出來的，是生成式人工智慧那門課。',
    ],
    traps: [
      { wrong: '它是從網路上找到答案，再貼給我', right: '它是一個詞一個詞接出來的。有些產品會另外加上搜尋，才有查得到的出處；沒有附出處的，要自己確認。' },
      { wrong: '寫得這麼通順，內容一定是對的', right: '通順和正確是兩件事。它學的是怎麼接得像樣，編出來的內容也一樣通順。' },
      { wrong: '同一個問題每次的答案都不一樣，代表它壞了', right: '它故意不每次都挑第一名，寫出來才不會呆板。要一模一樣的結果，得把這個設定關掉。' },
      { wrong: '生成式人工智慧就是全部的人工智慧', right: '它是「學習」那一圈裡最近很熱鬧的一塊。找路、排班、下棋、照規則推，走的是地圖上別的路。', see: 'ai_map' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

const char *sentences[] = {"i like tea", "i like green tea", "i drink green tea", "you like green apples", "you drink tea"};

typedef struct { char word[16], next[16]; int count; } Pair;   /* word 後面接過 next 幾次 */
Pair pairs[64];
int pair_count = 0;

void learn(const char *word, const char *next) {
    for (int i = 0; i < pair_count; i++) {
        if (strcmp(pairs[i].word, word) == 0 && strcmp(pairs[i].next, next) == 0) { pairs[i].count++; return; }
    }
    strcpy(pairs[pair_count].word, word);
    strcpy(pairs[pair_count].next, next);
    pairs[pair_count++].count = 1;
}

/* word 後面第 rank 常見的字（0 是最常見）；沒有那麼多種就用最常見的，一種都沒有就回傳 NULL */
const char *follow(const char *word, int rank) {
    const char *found[2] = {NULL, NULL};
    int used = -1;
    for (int r = 0; r < 2; r++) {
        int best = -1;
        for (int i = 0; i < pair_count; i++) {
            if (strcmp(pairs[i].word, word) == 0 && i != used && (best == -1 || pairs[i].count > pairs[best].count)) best = i;
        }
        if (best != -1) found[r] = pairs[best].next;
        used = best;
        if (best == -1) break;
    }
    return found[rank] != NULL ? found[rank] : found[0];
}

void write_sentence(const char *name, int rank) {
    printf("%s:", name);
    for (const char *word = "i"; word != NULL; word = follow(word, rank)) printf(" %s", word);
    printf("\\n");
}

int main(void) {
    for (int i = 0; i < 5; i++) {
        char copy[64];
        strcpy(copy, sentences[i]);
        char *word = strtok(copy, " "), *next;
        while ((next = strtok(NULL, " ")) != NULL) {
            learn(word, next);
            word = next;
        }
    }
    write_sentence("most common", 0);
    write_sentence("second choice", 1);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 每個字給一個編號，count[a][b] 是 a 後面接過 b 幾次；first[a][b] 記第幾次看到，一樣多的時候先看到的優先 */
enum { I, YOU, LIKE, DRINK, GREEN, TEA, APPLES, WORDS };
const char *names[] = {"i", "you", "like", "drink", "green", "tea", "apples"};
const int sentences[5][5] = {{I, LIKE, TEA, -1}, {I, LIKE, GREEN, TEA, -1}, {I, DRINK, GREEN, TEA, -1},
                             {YOU, LIKE, GREEN, APPLES, -1}, {YOU, DRINK, TEA, -1}};
int count[WORDS][WORDS], first[WORDS][WORDS];

/* a 後面最常接的字；skip 是不要考慮的那一個（-1 是都考慮） */
int most_common(int a, int skip) {
    int best = -1;
    for (int b = 0; b < WORDS; b++) {
        if (b == skip || count[a][b] == 0) continue;
        if (best == -1 || count[a][b] > count[a][best] || (count[a][b] == count[a][best] && first[a][b] < first[a][best])) best = b;
    }
    return best;
}

void write_sentence(const char *name, int second) {
    printf("%s:", name);
    int word = I;
    while (word != -1) {
        printf(" %s", names[word]);
        int next = most_common(word, -1);
        if (second && next != -1 && most_common(word, next) != -1) next = most_common(word, next);
        word = next;
    }
    printf("\\n");
}

int main(void) {
    int seen = 0;
    for (int s = 0; s < 5; s++) {
        for (int k = 0; sentences[s][k + 1] != -1; k++) {
            int a = sentences[s][k], b = sentences[s][k + 1];
            if (count[a][b]++ == 0) first[a][b] = seen++;
        }
    }
    write_sentence("most common", 0);
    write_sentence("second choice", 1);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <iostream>
#include <map>
#include <sstream>
#include <string>
#include <vector>

const std::vector<std::string> sentences = {"i like tea", "i like green tea", "i drink green tea", "you like green apples", "you drink tea"};
std::map<std::string, std::vector<std::pair<std::string, int>>> follows;  // 每個字後面接過哪些字、各幾次

void learn(const std::string &word, const std::string &next) {
    for (auto &[seen, count] : follows[word]) {
        if (seen == next) { count++; return; }
    }
    follows[word].push_back({next, 1});
}

// rank 是 0 就每次接最常見的，是 1 就接第二常見的（沒有第二種就接最常見的）
void write_sentence(const std::string &name, std::size_t rank) {
    std::cout << name << ": i";
    std::string word = "i";
    while (follows.count(word)) {
        auto options = follows[word];
        std::stable_sort(options.begin(), options.end(), [](const auto &a, const auto &b) { return a.second > b.second; });
        word = options[std::min(rank, options.size() - 1)].first;
        std::cout << " " << word;
    }
    std::cout << "\\n";
}

int main() {
    for (const std::string &sentence : sentences) {
        std::istringstream in(sentence);
        std::string word, next;
        in >> word;
        while (in >> next) {
            learn(word, next);
            word = next;
        }
    }
    write_sentence("most common", 0);
    write_sentence("second choice", 1);
}
`,
        handmade: `#include <iostream>
#include <string>

// 每個字給一個編號，count[a][b] 是 a 後面接過 b 幾次；first[a][b] 記第幾次看到，一樣多的時候先看到的優先
enum { I, YOU, LIKE, DRINK, GREEN, TEA, APPLES, WORDS };
const std::string names[] = {"i", "you", "like", "drink", "green", "tea", "apples"};
const int sentences[5][5] = {{I, LIKE, TEA, -1}, {I, LIKE, GREEN, TEA, -1}, {I, DRINK, GREEN, TEA, -1},
                             {YOU, LIKE, GREEN, APPLES, -1}, {YOU, DRINK, TEA, -1}};
int count[WORDS][WORDS], first[WORDS][WORDS];

// a 後面最常接的字；skip 是不要考慮的那一個（-1 是都考慮）
int most_common(int a, int skip) {
    int best = -1;
    for (int b = 0; b < WORDS; b++) {
        if (b == skip || count[a][b] == 0) continue;
        if (best == -1 || count[a][b] > count[a][best] || (count[a][b] == count[a][best] && first[a][b] < first[a][best])) best = b;
    }
    return best;
}

void write_sentence(const std::string &name, bool second) {
    std::cout << name << ":";
    int word = I;
    while (word != -1) {
        std::cout << " " << names[word];
        int next = most_common(word, -1);
        if (second && next != -1 && most_common(word, next) != -1) next = most_common(word, next);
        word = next;
    }
    std::cout << "\\n";
}

int main() {
    int seen = 0;
    for (int s = 0; s < 5; s++) {
        for (int k = 0; sentences[s][k + 1] != -1; k++) {
            int a = sentences[s][k], b = sentences[s][k + 1];
            if (count[a][b]++ == 0) first[a][b] = seen++;
        }
    }
    write_sentence("most common", false);
    write_sentence("second choice", true);
}
`,
      },
      java: {
        builtin: `import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class Main {
    static final String[] SENTENCES = {"i like tea", "i like green tea", "i drink green tea", "you like green apples", "you drink tea"};
    static final Map<String, Map<String, Integer>> FOLLOWS = new LinkedHashMap<>();  // 每個字後面接過哪些字、各幾次

    // rank 是 0 就每次接最常見的，是 1 就接第二常見的（沒有第二種就接最常見的）
    static void writeSentence(String name, int rank) {
        StringBuilder line = new StringBuilder(name + ": i");
        String word = "i";
        while (FOLLOWS.containsKey(word)) {
            List<Map.Entry<String, Integer>> options = new ArrayList<>(FOLLOWS.get(word).entrySet());
            options.sort((a, b) -> b.getValue() - a.getValue());
            word = options.get(Math.min(rank, options.size() - 1)).getKey();
            line.append(" ").append(word);
        }
        System.out.println(line);
    }

    public static void main(String[] args) {
        for (String sentence : SENTENCES) {
            String[] words = sentence.split(" ");
            for (int i = 0; i + 1 < words.length; i++) {
                FOLLOWS.computeIfAbsent(words[i], w -> new LinkedHashMap<>()).merge(words[i + 1], 1, Integer::sum);
            }
        }
        writeSentence("most common", 0);
        writeSentence("second choice", 1);
    }
}
`,
        handmade: `public class Main {
    // 每個字給一個編號，count[a][b] 是 a 後面接過 b 幾次；first[a][b] 記第幾次看到，一樣多的時候先看到的優先
    static final int I = 0, YOU = 1, LIKE = 2, DRINK = 3, GREEN = 4, TEA = 5, APPLES = 6, WORDS = 7;
    static final String[] NAMES = {"i", "you", "like", "drink", "green", "tea", "apples"};
    static final int[][] SENTENCES = {{I, LIKE, TEA}, {I, LIKE, GREEN, TEA}, {I, DRINK, GREEN, TEA}, {YOU, LIKE, GREEN, APPLES}, {YOU, DRINK, TEA}};
    static int[][] count = new int[WORDS][WORDS], first = new int[WORDS][WORDS];

    // a 後面最常接的字；skip 是不要考慮的那一個（-1 是都考慮）
    static int mostCommon(int a, int skip) {
        int best = -1;
        for (int b = 0; b < WORDS; b++) {
            if (b == skip || count[a][b] == 0) continue;
            if (best == -1 || count[a][b] > count[a][best] || (count[a][b] == count[a][best] && first[a][b] < first[a][best])) best = b;
        }
        return best;
    }

    static void writeSentence(String name, boolean second) {
        System.out.print(name + ":");
        int word = I;
        while (word != -1) {
            System.out.print(" " + NAMES[word]);
            int next = mostCommon(word, -1);
            if (second && next != -1 && mostCommon(word, next) != -1) next = mostCommon(word, next);
            word = next;
        }
        System.out.println();
    }

    public static void main(String[] args) {
        int seen = 0;
        for (int[] sentence : SENTENCES) {
            for (int k = 0; k + 1 < sentence.length; k++) {
                int a = sentence[k], b = sentence[k + 1];
                if (count[a][b]++ == 0) first[a][b] = seen++;
            }
        }
        writeSentence("most common", false);
        writeSentence("second choice", true);
    }
}
`,
      },
      python: {
        builtin: `from collections import Counter, defaultdict

SENTENCES = ["i like tea", "i like green tea", "i drink green tea",
             "you like green apples", "you drink tea"]

follows = defaultdict(Counter)  # 每個字後面接過哪些字、各幾次
for sentence in SENTENCES:
    words = sentence.split()
    for word, following in zip(words, words[1:]):
        follows[word][following] += 1


def write_sentence(name, rank):
    """rank 是 0 就每次接最常見的，是 1 就接第二常見的（沒有第二種就接最常見的）"""
    words = ["i"]
    while words[-1] in follows:
        options = follows[words[-1]].most_common()
        words.append(options[min(rank, len(options) - 1)][0])
    print(f"{name}: {' '.join(words)}")


write_sentence("most common", 0)
write_sentence("second choice", 1)
`,
        handmade: `SENTENCES = ["i like tea", "i like green tea", "i drink green tea",
             "you like green apples", "you drink tea"]

# follows[字] 是一排 [後面的字, 次數]，照第一次看到的順序放
follows = {}
for sentence in SENTENCES:
    words = sentence.split()
    for i in range(len(words) - 1):
        options = follows.setdefault(words[i], [])
        for option in options:
            if option[0] == words[i + 1]:
                option[1] += 1
                break
        else:
            options.append([words[i + 1], 1])


def most_common(options, skip=None):
    """次數最多的那一個；一樣多就選先看到的；skip 是不要考慮的"""
    best = None
    for option in options:
        if option is not skip and (best is None or option[1] > best[1]):
            best = option
    return best


def write_sentence(name, second):
    line, word = "i", "i"
    while word in follows:
        choice = most_common(follows[word])
        if second:
            choice = most_common(follows[word], choice) or choice
        word = choice[0]
        line += " " + word
    print(f"{name}: {line}")


write_sentence("most common", False)
write_sentence("second choice", True)
`,
      },
      output: 'most common: i like green tea\nsecond choice: i drink tea',
    },
    tryit: [
      { prompt: '電腦看過五個句子：「我想喝茶」「我想喝茶」「我想喝咖啡」「我想睡覺」「你想喝水」。現在寫到「我想喝」，只看前一個詞「喝」，每次都接最常見的，會接什麼？', extends: 'review',
        options: ['茶', '咖啡', '水', '睡覺'],
        answer: 0,
        why: ['「喝」後面接過茶 2 次、咖啡 1 次、水 1 次，最常見的是茶。', '接過，但是只有 1 次。', '接過 1 次。它只看前一個詞，所以「你想喝水」也算進去了。', '它接在「想」後面，沒有接在「喝」後面過。'] },
      { prompt: '請它推薦三篇論文，它給了很像真的標題、作者和年份。為什麼有可能全部都是假的？',
        options: ['它故意騙人', '它接的是「論文通常長什麼樣子」，沒有去查有沒有這一篇', '論文都要付錢才能看', '你的問題打錯字了'],
        answer: 1,
        why: ['它沒有想騙人，它分不出自己寫的是真是假。', '看過很多論文的寫法，就接得出很像的，但是像不等於存在。每一篇都要自己去找找看。', '跟要不要付錢沒有關係。', '就算問題寫得很清楚，也會發生。'] },
      { prompt: '哪一個用的是生成式人工智慧？',
        options: ['從照片判斷是不是貓', '照五條規則找出網路哪裡壞了', '把一段會議紀錄改寫成三行重點', '替五個人排出下週的班表'],
        answer: 2,
        why: ['看東西、說出是哪一類，是鑑別式。', '照規則推，是專家系統的做法。', '做出一段原本沒有的新文字，就是生成。改寫完還是要對一次有沒有寫錯。', '在很多排法裡找一個符合規定的，是限制滿足問題。'] },
    ],
    // 沙盒：「接最常見的」「接第二常見的」一次接一個詞，接到句號就寫完了
    sandbox: {
      ops: [{ op: 'top', label: '接最常見的' }, { op: 'second', label: '接第二常見的' }],
      hint: '目標是接出一句話。它只看過六個句子，下面是最後一個詞後面接過什麼、接過幾次，挑一個接下去。',
      errors: { done: '接到句號，這一句寫完了。按「重來」，換幾個第二常見的看看。' },
      init() { return { words: [START], last: null, error: null }; },
      apply(s, op) {
        const options = FOLLOWS[s.words.at(-1)];
        if (!options) return { ...s, last: { op }, error: 'done' };
        const pick = options[op === 'second' ? Math.min(1, options.length - 1) : 0];
        return { words: [...s.words, pick.word], last: { op }, error: null };
      },
      label(op, s) {
        const before = s.words.at(-2), word = s.words.at(-1), options = FOLLOWS[before], count = options.find(o => o.word === word).count;
        const only = op === 'second' && options.length === 1 ? '（只有這一種）' : '';
        return `「${before}」後面接「${word}」，看過 ${count} 次${only}\n${word === END ? `寫完了：${s.words.join('')}` : s.words.join('')}`;
      },
    },
    // 上面是寫到目前的句子，下面是最後一個詞後面接過的詞和次數
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, ROW = 34, H = 226;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.8, fillStyle: 'solid' };
      const widths = s.words.map(w => (w === END ? 24 : w.length * 18 + 12)), total = widths.reduce((a, b) => a + b);
      let x = (W - total) / 2;
      s.words.forEach((word, i) => {
        svg.append(rc.rectangle(x, 6, widths[i], 36, { ...line, fill: i === s.words.length - 1 ? NEW : FILL, seed: 930 + i }));
        svgText(svg, x + widths[i] / 2, 24, word, 16);
        x += widths[i];
      });
      const last = s.words.at(-1), options = FOLLOWS[last];
      svgText(svg, W / 2, 64, options ? `「${last}」後面接過：` : '寫完了', 14);
      (options || []).forEach((o, i) => {
        const y = 80 + i * (ROW + 6);
        svgText(svg, 60, y + ROW / 2, o.word === END ? '句號' : o.word, 15);
        svg.append(rc.rectangle(104, y, o.count * 56, ROW, { ...line, fill: '#ffffff', seed: 950 + i }));
        svgText(svg, 104 + o.count * 28, y + ROW / 2, `${o.count} 次`, 13);
      });
      return svg;
    },
  };
  page.model = { SENTENCES, FOLLOWS };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'generative', page);
})(typeof window !== 'undefined' ? window : globalThis);
