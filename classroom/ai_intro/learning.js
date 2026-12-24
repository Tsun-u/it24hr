// classroom/ai_intro/learning.js — 人工智慧概論小教室「從例子學：機器學習在哪裡」這一頁：講義內容、看最像的例子來分貓狗的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 每個例子：體重（公斤）、口鼻長度（公分）、是什麼；照這個順序一個一個給
  const EXAMPLES = [[4, 2, '貓'], [9, 8, '狗'], [5, 3, '貓'], [7, 7, '狗'], [3, 2, '貓'], [3, 5, '狗'], [6, 2, '貓'], [8, 5, '狗']];
  const NEWCOMERS = [[4, 5, '狗'], [8, 6, '狗'], [6, 3, '貓']];   // 要猜的三隻，最後一個是真正的答案
  const distance = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
  const nearest = (animal, count) => EXAMPLES.slice(0, count).reduce((a, b) => (distance(b, animal) < distance(a, animal) ? b : a));
  const correct = (count) => NEWCOMERS.filter(n => nearest(n, count)[2] === n[2]).length;

  const page = {
    definition: '機器學習（machine learning）是不寫規則，改給電腦很多例子，讓它自己從裡面找出怎麼判斷。',
    analogy: '請你寫下「這是一隻貓」的規則。尖耳朵？摺耳貓的耳朵是摺下來的。有毛？無毛貓沒有毛。有尾巴？有的貓天生沒有。你一眼就認得出來，為什麼規則卻寫不出來？',
    review: [
      { text: '上一組的專家系統，要專家先把規則講出來。現在換你當專家：桌上有八隻動物，每隻都量了體重和口鼻的長度，也寫了是貓還是狗。來了一隻新的，體重 4 公斤、口鼻長 5 公分，你會猜貓還是狗？', see: 'expert_system' },
      '不用規則，你可能會找桌上哪一隻跟它最像，再照那一隻的答案猜。如果桌上只有一隻 4 公斤的貓和一隻 9 公斤的狗，你會猜貓；如果桌上還有一隻 3 公斤、口鼻 5 公分的小型狗，你的答案就變了。',
      { quote: '規則說不出來沒關係，給夠多的例子，新的就跟最像的那個比。' },
    ],
    summary: '規則寫不出來，是因為你本來就不是靠規則認得貓的，你是看過很多貓才會的。機器學習走的是同一條路：例子越多、越齊，判斷就越準；例子缺了哪一種，它就看不懂哪一種。下次看到「AI 準確率 95%」，先問兩件事：它看過什麼樣的例子？考它的題目，是它沒看過的嗎？',
    frames: ['add', 'add', 'add', 'add', 'swap', 'swap'],
    uses: [
      '相簿自動把同一個人的照片放在一起，沒有人寫過「這個人長怎樣」的規則。',
      '購物網站推薦的東西：看過跟你買過類似東西的人，後來又買了什麼。',
      '銀行抓盜刷：從過去正常和盜刷的紀錄，學會哪一筆看起來不對勁。',
      '工廠用相機挑出有刮痕的零件：給它看很多好的和壞的照片，比寫出「什麼樣算刮痕」容易。',
    ],
    concept: [
      '要讓電腦學，先決定看哪些數字，例如體重和口鼻長度，這叫特徵（feature）。每個例子就變成圖上的一個點。學出來、拿去判斷新東西的那個方法，叫模型（model）。',
      '這一頁用的是最簡單的一種：新的來了，找圖上離它最近的那個例子，照它的答案猜，叫最近鄰（nearest neighbor）。它沒有真的「整理」出什麼，只是全部記住。其他方法會從例子調整出一條分界線，或是一大堆數字，類神經網路（neural network，也叫神經網路）就是其中一種。',
      '照例子有沒有附答案，學習分成三種。監督式學習（supervised learning）：每個例子都附了答案，像這一頁的貓和狗。非監督式學習（unsupervised learning）：沒有答案，讓它自己看哪些比較像，分成幾群。強化學習（reinforcement learning）：沒有現成的例子，做了才知道好不好，下一頁就是它。',
      '學得好不好，要拿它沒看過的例子來考，叫測試資料。只考看過的，全部背起來就能滿分，卻不代表碰到新的也會。看過的都對、新的卻常錯，叫過度擬合（overfitting）。',
      '這一頁只指出它在地圖上的位置。怎麼從一大堆資料裡找出規律，是資料探勘那門課；怎麼訓練、怎麼選方法、怎麼知道學得好不好，是機器學習那門課。',
    ],
    traps: [
      { wrong: '例子越多就一定越準', right: '還要看缺了哪一種。給再多大型狗的例子，碰到小型狗還是會猜成貓。補上缺的那一種，比多給一百個一樣的有用。' },
      { wrong: '準確率 95% 就是很厲害', right: '先看題目。100 筆刷卡紀錄裡 95 筆是正常的，全部都猜「正常」也有 95%，卻一筆盜刷都沒抓到。' },
      { wrong: '它學會之後，就懂貓是什麼了', right: '它只知道這些數字比較靠近哪些例子。給它一張椅子的體重和長度，它照樣會說是貓或狗。' },
      { wrong: '模型學錯了，再多訓練幾次就好', right: '例子本身有偏差或標錯，練再多次也是把同樣的錯學得更牢。要先回去看例子。', see: 'ai_ethics' },
    ],
    code: {
      c: {
        builtin: `#include <math.h>
#include <stdio.h>
#include <string.h>

typedef struct { double weight, muzzle; const char *kind; } Animal;   /* 體重、口鼻長度、是什麼 */
const Animal examples[] = {{4, 2, "cat"}, {9, 8, "dog"}, {5, 3, "cat"}, {7, 7, "dog"},
                           {3, 2, "cat"}, {3, 5, "dog"}, {6, 2, "cat"}, {8, 5, "dog"}};
const Animal tests[] = {{4, 5, "dog"}, {8, 6, "dog"}, {6, 3, "cat"}};

/* 前 count 個例子裡，離它最近的那一個是什麼 */
const char *guess(Animal animal, int count) {
    int best = 0;
    double shortest = INFINITY;
    for (int i = 0; i < count; i++) {
        double d = hypot(examples[i].weight - animal.weight, examples[i].muzzle - animal.muzzle);
        if (d < shortest) {
            shortest = d;
            best = i;
        }
    }
    return examples[best].kind;
}

int main(void) {
    for (int count = 2; count <= 8; count += 3) {
        int correct = 0;
        for (int i = 0; i < 3; i++) if (strcmp(guess(tests[i], count), tests[i].kind) == 0) correct++;
        printf("%d examples: %d of 3 correct\\n", count, correct);
    }
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 只比遠近，不用開根號：距離的平方誰小，距離就誰小，整數就算得完 */
const int weight[] = {4, 9, 5, 7, 3, 3, 6, 8}, muzzle[] = {2, 8, 3, 7, 2, 5, 2, 5};
const int is_dog[] = {0, 1, 0, 1, 0, 1, 0, 1};
const int tests[3][3] = {{4, 5, 1}, {8, 6, 1}, {6, 3, 0}};   /* 體重、口鼻長度、是不是狗 */

int guess(int w, int m, int count) {
    int best = 0, shortest = 1000000;
    for (int i = 0; i < count; i++) {
        int dw = weight[i] - w, dm = muzzle[i] - m, d = dw * dw + dm * dm;
        if (d < shortest) {
            shortest = d;
            best = i;
        }
    }
    return is_dog[best];
}

int main(void) {
    for (int count = 2; count <= 8; count += 3) {
        int correct = 0;
        for (int i = 0; i < 3; i++) if (guess(tests[i][0], tests[i][1], count) == tests[i][2]) correct++;
        printf("%d examples: %d of 3 correct\\n", count, correct);
    }
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <cmath>
#include <iostream>
#include <string>
#include <vector>

struct Animal { double weight, muzzle; std::string kind; };  // 體重、口鼻長度、是什麼
const std::vector<Animal> examples = {{4, 2, "cat"}, {9, 8, "dog"}, {5, 3, "cat"}, {7, 7, "dog"},
                                      {3, 2, "cat"}, {3, 5, "dog"}, {6, 2, "cat"}, {8, 5, "dog"}};
const std::vector<Animal> tests = {{4, 5, "dog"}, {8, 6, "dog"}, {6, 3, "cat"}};

// 前 count 個例子裡，離它最近的那一個是什麼
std::string guess(const Animal &animal, int count) {
    auto distance = [&](const Animal &e) { return std::hypot(e.weight - animal.weight, e.muzzle - animal.muzzle); };
    auto best = std::min_element(examples.begin(), examples.begin() + count,
                                 [&](const Animal &a, const Animal &b) { return distance(a) < distance(b); });
    return best->kind;
}

int main() {
    for (int count : {2, 5, 8}) {
        auto correct = std::count_if(tests.begin(), tests.end(), [&](const Animal &t) { return guess(t, count) == t.kind; });
        std::cout << count << " examples: " << correct << " of 3 correct\\n";
    }
}
`,
        handmade: `#include <iostream>

// 只比遠近，不用開根號：距離的平方誰小，距離就誰小，整數就算得完
const int weight[] = {4, 9, 5, 7, 3, 3, 6, 8}, muzzle[] = {2, 8, 3, 7, 2, 5, 2, 5};
const bool is_dog[] = {false, true, false, true, false, true, false, true};
const int tests[3][3] = {{4, 5, 1}, {8, 6, 1}, {6, 3, 0}};  // 體重、口鼻長度、是不是狗

bool guess(int w, int m, int count) {
    int best = 0, shortest = 1000000;
    for (int i = 0; i < count; i++) {
        int dw = weight[i] - w, dm = muzzle[i] - m, d = dw * dw + dm * dm;
        if (d < shortest) {
            shortest = d;
            best = i;
        }
    }
    return is_dog[best];
}

int main() {
    for (int count = 2; count <= 8; count += 3) {
        int correct = 0;
        for (const auto &test : tests) if (guess(test[0], test[1], count) == (test[2] == 1)) correct++;
        std::cout << count << " examples: " << correct << " of 3 correct\\n";
    }
}
`,
      },
      java: {
        builtin: `import java.util.Comparator;
import java.util.List;

public class Main {
    record Animal(double weight, double muzzle, String kind) {}  // 體重、口鼻長度、是什麼

    static final List<Animal> EXAMPLES = List.of(
        new Animal(4, 2, "cat"), new Animal(9, 8, "dog"), new Animal(5, 3, "cat"), new Animal(7, 7, "dog"),
        new Animal(3, 2, "cat"), new Animal(3, 5, "dog"), new Animal(6, 2, "cat"), new Animal(8, 5, "dog"));
    static final List<Animal> TESTS = List.of(new Animal(4, 5, "dog"), new Animal(8, 6, "dog"), new Animal(6, 3, "cat"));

    // 前 count 個例子裡，離它最近的那一個是什麼
    static String guess(Animal animal, int count) {
        return EXAMPLES.stream().limit(count)
            .min(Comparator.comparingDouble(e -> Math.hypot(e.weight() - animal.weight(), e.muzzle() - animal.muzzle())))
            .get().kind();
    }

    public static void main(String[] args) {
        for (int count = 2; count <= 8; count += 3) {
            int n = count;
            long correct = TESTS.stream().filter(t -> guess(t, n).equals(t.kind())).count();
            System.out.println(count + " examples: " + correct + " of 3 correct");
        }
    }
}
`,
        handmade: `public class Main {
    // 只比遠近，不用開根號：距離的平方誰小，距離就誰小，整數就算得完
    static final int[] WEIGHT = {4, 9, 5, 7, 3, 3, 6, 8}, MUZZLE = {2, 8, 3, 7, 2, 5, 2, 5};
    static final boolean[] IS_DOG = {false, true, false, true, false, true, false, true};
    static final int[][] TESTS = {{4, 5, 1}, {8, 6, 1}, {6, 3, 0}};  // 體重、口鼻長度、是不是狗

    static boolean guess(int w, int m, int count) {
        int best = 0, shortest = 1000000;
        for (int i = 0; i < count; i++) {
            int dw = WEIGHT[i] - w, dm = MUZZLE[i] - m, d = dw * dw + dm * dm;
            if (d < shortest) {
                shortest = d;
                best = i;
            }
        }
        return IS_DOG[best];
    }

    public static void main(String[] args) {
        for (int count = 2; count <= 8; count += 3) {
            int correct = 0;
            for (int[] test : TESTS) if (guess(test[0], test[1], count) == (test[2] == 1)) correct++;
            System.out.println(count + " examples: " + correct + " of 3 correct");
        }
    }
}
`,
      },
      python: {
        builtin: `import math

# 體重、口鼻長度、是什麼
EXAMPLES = [(4, 2, "cat"), (9, 8, "dog"), (5, 3, "cat"), (7, 7, "dog"),
            (3, 2, "cat"), (3, 5, "dog"), (6, 2, "cat"), (8, 5, "dog")]
TESTS = [(4, 5, "dog"), (8, 6, "dog"), (6, 3, "cat")]


def guess(animal, count):
    """前 count 個例子裡，離它最近的那一個是什麼"""
    best = min(EXAMPLES[:count], key=lambda e: math.dist(e[:2], animal[:2]))
    return best[2]


for count in (2, 5, 8):
    correct = sum(guess(test, count) == test[2] for test in TESTS)
    print(f"{count} examples: {correct} of 3 correct")
`,
        handmade: `# 只比遠近，不用開根號：距離的平方誰小，距離就誰小，整數就算得完
EXAMPLES = [(4, 2, "cat"), (9, 8, "dog"), (5, 3, "cat"), (7, 7, "dog"),
            (3, 2, "cat"), (3, 5, "dog"), (6, 2, "cat"), (8, 5, "dog")]
TESTS = [(4, 5, "dog"), (8, 6, "dog"), (6, 3, "cat")]


def guess(weight, muzzle, count):
    best, shortest = None, None
    for i in range(count):
        w, m, kind = EXAMPLES[i]
        d = (w - weight) * (w - weight) + (m - muzzle) * (m - muzzle)
        if shortest is None or d < shortest:
            best, shortest = kind, d
    return best


for count in (2, 5, 8):
    correct = 0
    for weight, muzzle, kind in TESTS:
        if guess(weight, muzzle, count) == kind:
            correct += 1
    print(f"{count} examples: {correct} of 3 correct")
`,
      },
      output: '2 examples: 2 of 3 correct\n5 examples: 2 of 3 correct\n8 examples: 3 of 3 correct',
    },
    complexity: [
      ['最近鄰：訓練（只是記住 n 個例子）', 'O(n)'],
      ['最近鄰：判斷一個新的（跟每個例子比一次）', 'O(n)'],
    ],
    tryit: [
      { prompt: '桌上只有三個例子：4 公斤、口鼻 2 公分的貓；9 公斤、口鼻 8 公分的狗；7 公斤、口鼻 7 公分的狗。來了一隻 7 公斤、口鼻 3 公分的大貓，用最近鄰會猜什麼？（距離的平方＝體重差的平方＋長度差的平方）', extends: 'review',
        options: ['貓，因為離那隻貓最近', '狗，因為離 7 公斤的狗最近', '兩邊一樣近', '算不出來'],
        answer: 0,
        why: ['跟貓差 3 和 1，平方加起來是 10；跟 7 公斤的狗差 0 和 4，是 16。貓比較近。', '體重一樣，但是口鼻差了 4 公分，平方是 16，比 10 遠。', '10 和 16 不一樣。', '兩個數字都有，算得出來。'] },
      { prompt: '有五千張沒有標記的照片，想先看看大概可以分成哪幾類。這比較像哪一種學習？',
        options: ['監督式學習', '非監督式學習', '強化學習', '專家系統'],
        answer: 1,
        why: ['監督式學習的例子要附答案，這些照片都沒有標記。', '沒有答案，讓電腦照像不像自己分群，就是非監督式學習。', '沒有做了動作再得到好或不好這件事。', '沒有人先寫下分類的規則。'] },
      { prompt: '同學拿 100 張照片教模型認貓狗，再用同樣這 100 張去考，全部答對。這代表什麼？',
        options: ['它認得所有的貓和狗', '它至少記住了這 100 張，碰到新的會不會還不知道', '模型壞掉了', '照片太少，所以一定會錯'],
        answer: 1,
        why: ['沒考過新的，不能這樣說。', '最近鄰只要把例子全部記住，考看過的就一定滿分。要用沒看過的照片才考得出來。', '答對看過的題目很正常。', '太少可能不準，但是不一定全錯，要考了才知道。'] },
    ],
    // 沙盒：「多給一個例子」照順序加點；「換一隻新的」輪流猜三隻
    sandbox: {
      ops: [{ op: 'add', label: '多給一個例子' }, { op: 'swap', label: '換一隻新的' }],
      hint: '問號是一隻新來的動物，現在只有兩個例子。一直按「多給一個例子」，看它什麼時候改變主意。',
      errors: { full: '八個例子都給了。按「換一隻新的」，看另外兩隻猜得對不對。' },
      init() { return { count: 2, who: 0, last: null, error: null }; },
      apply(s, op) {
        if (op === 'swap') return { ...s, who: (s.who + 1) % NEWCOMERS.length, last: { op }, error: null };
        return s.count === EXAMPLES.length ? { ...s, last: { op }, error: 'full' } : { ...s, count: s.count + 1, last: { op }, error: null };
      },
      label(op, s) {
        const animal = NEWCOMERS[s.who], best = nearest(animal, s.count), added = EXAMPLES[s.count - 1];
        const first = op === 'add' ? `多一隻${added[2]}：${added[0]} 公斤、口鼻 ${added[1]} 公分` : `新的這隻：${animal[0]} 公斤、口鼻 ${animal[1]} 公分`;
        return `${first}\n最像的是${best[2]}，猜${best[2]}，${best[2] === animal[2] ? '猜對了' : `可是它其實是${animal[2]}`}`;
      },
    },
    // 橫軸體重、直軸口鼻長度；貓圓圈、狗方塊，新來的寫問號，連一條線到最近的例子
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 268, UNIT = 27, X0 = 34, Y0 = 232;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.7, fillStyle: 'solid' };
      const at = ([w, m]) => [X0 + w * UNIT, Y0 - m * (UNIT - 3)];
      svg.append(rc.line(X0, Y0, X0 + 10 * UNIT, Y0, { ...line, seed: 870 }), rc.line(X0, Y0, X0, 20, { ...line, seed: 871 }));
      for (const w of [2, 4, 6, 8]) svgText(svg, X0 + w * UNIT, Y0 + 12, `${w}`, 12);
      for (const m of [2, 4, 6, 8]) svgText(svg, X0 - 12, Y0 - m * (UNIT - 3), `${m}`, 12);
      svgText(svg, X0 + 5 * UNIT, H - 8, '體重（公斤）', 12); svgText(svg, X0 + 40, 10, '口鼻長度（公分）', 12);
      const animal = NEWCOMERS[s.who], best = nearest(animal, s.count), [nx, ny] = at(animal), [bx, by] = at(best);
      svg.append(rc.line(nx, ny, bx, by, { ...line, strokeWidth: 2.4, seed: 872 }));
      EXAMPLES.slice(0, s.count).forEach((e, i) => {
        const [x, y] = at(e), fill = e === best ? NEW : FILL;
        svg.append(e[2] === '貓' ? rc.circle(x, y, 26, { ...line, fill, seed: 880 + i }) : rc.rectangle(x - 12, y - 12, 24, 24, { ...line, fill, seed: 880 + i }));
        svgText(svg, x, y, e[2], 13);
      });
      svg.append(rc.circle(nx, ny, 24, { ...line, fill: '#ffffff', seed: 890 })); svgText(svg, nx, ny, '？', 13);
      return svg;
    },
  };
  page.animals = { EXAMPLES, NEWCOMERS, nearest, correct };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'learning', page);
})(typeof window !== 'undefined' ? window : globalThis);
