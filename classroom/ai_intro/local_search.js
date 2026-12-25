// classroom/ai_intro/local_search.js — 人工智慧概論小教室「局部搜尋：爬山法與模擬退火」這一頁：講義內容、一排高低起伏的山的沙盒（寫法見 classroom-handout skill）
(function (root) {
  const HEIGHTS = [2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4];
  const TOP = Math.max(...HEIGHTS), STARTS = [4, 7, 14];
  const HOT = 5, COOLING = 0.85, FROZEN = 0.4, SEED = 191;   // 沙盒的退火降得很快，十六步就停；這一趟的亂數是固定的，剛好走得到最高點
  const higher = (at) => [at - 1, at + 1].filter(i => i in HEIGHTS).reduce((a, b) => (HEIGHTS[b] > HEIGHTS[a] ? b : a));
  const isPeak = (at) => HEIGHTS[higher(at)] <= HEIGHTS[at];
  const begin = (start, op) => ({ start, at: STARTS[start], visited: [STARTS[start]], heat: null, random: SEED, move: null, last: { op }, error: null });
  // 退火一步：隨便挑一邊；比較高就走，比較低要看溫度和運氣
  function anneal(s) {
    let random = s.random;
    const roll = () => { random = (random * 75 + 74) % 65537; return random / 65537; };
    let next = roll() < 0.5 ? s.at - 1 : s.at + 1;
    if (!(next in HEIGHTS)) next = 2 * s.at - next;
    const change = HEIGHTS[next] - HEIGHTS[s.at], accept = change >= 0 || roll() < Math.exp(change / s.heat);
    return { ...s, random, at: accept ? next : s.at, visited: accept ? [...s.visited, next] : s.visited, heat: s.heat * COOLING, move: { heat: s.heat, change, accept }, error: null };
  }

  const page = {
    definition: '局部搜尋（local search）手上只留一個答案，每次改一點點，改得比較好就換過去，不去記走過的路。',
    analogy: '你幫忙排婚宴的座位，200 個人、20 桌。換兩個人的位子，好一點；再換兩個，又好一點。後來不管換哪兩個都只會變差，可是你看得出來這張表還是很糟。接下來怎麼辦？',
    review: [
      '想像你蒙著眼睛站在山裡，想走到最高的地方，只能用腳試試看左邊高還是右邊高。你會怎麼走？走到什麼時候停？',
      '大部分的人會一直往高的那邊走，走到兩邊都比較低就停下來。可是你停的地方，一定是整座山最高的地方嗎？如果只是一座小山的山頂，真正的高山在對面，中間還隔著一個山谷呢？',
      { quote: '有時候要先願意往下走一點，才到得了更高的山。' },
    ],
    summary: '座位表卡住的時候，你已經站在一座小山的山頂，旁邊每一步都是下坡。可以換一張完全不同的表重新開始，也可以先忍耐一下，接受幾次變差的交換，再慢慢變挑剔。下次你覺得「怎麼改都沒有更好」，想一想：是真的到頂了，還是只是這座小山的頂？',
    frames: ['climb', 'climb', 'next', 'climb', 'climb', 'climb'],
    uses: [
      '排座位、排課、排考場：從一張隨便排的表開始，一次交換兩個，直到大家抱怨最少。',
      '搬家裝箱：東西先全部放進去，再一件一件試著換位子，看能不能少用一個箱子。',
      '送貨路線：先有一條走得完的路線，再試著把其中兩段對調，看總路程有沒有變短。',
      '晶片和電路板的設計：上面的零件非常多，不可能每一種擺法都試，工程師用的就是這一類方法，找一個夠好的擺法。',
    ],
    concept: [
      { text: '前兩頁要的是「怎麼走過去」，整條路都很重要。這一頁的問題只在乎最後的結果：座位表排得好就好，沒有人管你中間換了幾次。所以不用記路，也不用留一份等著看的清單，手上只要有現在這一個答案。', see: 'state_space' },
      '爬山法（hill climbing，也譯作登山法）最直接：看看旁邊改一點點的答案，挑最好的那個換過去，沒有更好的就停。它很快，也幾乎不用記東西。',
      '停下來的地方，比旁邊都好，叫局部最佳解（local optimum）；所有答案裡最好的那一個，叫全域最佳解（global optimum）。爬山法只看得到旁邊，所以分不出自己站的是哪一種。最簡單的補救是多試幾個不同的起點，再挑最好的結果，叫隨機重新開始（random restart）。',
      '模擬退火（simulated annealing）換一種做法：允許變差。名字來自金屬加工，把金屬加熱再慢慢放涼，會變得比較不容易裂。程式也有一個溫度：溫度高的時候，變差很多也常常接受，到處亂走；溫度慢慢降下來，就越來越挑，最後跟爬山法一樣只往上走。',
      '降溫要慢。這一頁的程式拿同一排山各走一百趟，降得快只有 8 趟走到最高點，降得慢有 67 趟。花比較多時間，換到比較好的機會，但還是沒有百分之百的保證。',
    ],
    traps: [
      { wrong: '怎麼改都沒有更好，就代表找到最好的答案了', right: '只代表旁邊沒有更好的。換一個起點，或是一次改大一點，可能就看到更好的。' },
      { wrong: '模擬退火一定找得到最好的答案', right: '它只是讓機會變大。降溫越慢，機會越大，要花的時間也越多，實際上會在「夠好了」的地方停下來。' },
      { wrong: '接受變差的改變是在浪費時間', right: '不接受變差，就永遠走不出現在這座小山。退火是一開始大方、後來才挑剔，不是一直亂走。' },
      { wrong: '局部搜尋可以拿來找路', right: '它不記得走過哪裡，走到終點也說不出是怎麼來的。要的是路，就用前兩頁的方法。' },
    ],
    code: {
      c: {
        builtin: `#include <math.h>
#include <stdio.h>

const int heights[] = {2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4};
const int size = 18, top = 10;
int seed;

/* 每次都一樣的亂數：0 到 1 之間，這樣四種語言跑出來的結果才會相同 */
double roll(void) {
    seed = (seed * 75 + 74) % 65537;
    return seed / 65537.0;
}

int climb(int at) {
    while (1) {
        int best = at;
        if (at > 0 && heights[at - 1] > heights[best]) best = at - 1;
        if (at < size - 1 && heights[at + 1] > heights[best]) best = at + 1;
        if (best == at) return heights[at];     /* 兩邊都沒有比較高 */
        at = best;
    }
}

int anneal(int at, double cooling) {
    for (double heat = 5; heat >= 0.4; heat *= cooling) {
        int next = roll() < 0.5 ? at - 1 : at + 1;
        if (next < 0 || next >= size) next = 2 * at - next;
        int change = heights[next] - heights[at];
        if (change >= 0 || roll() < exp(change / heat)) at = next;   /* 變差也可能接受 */
    }
    return heights[at];
}

int trips(double cooling) {
    int reached = 0;
    for (int i = 1; i <= 100; i++) {
        seed = i;
        if (anneal(4, cooling) == top) reached++;
    }
    return reached;
}

int main(void) {
    int reached = 0;
    for (int start = 0; start < size; start++) if (climb(start) == top) reached++;
    printf("hill climbing: %d of %d starts reach the top\\n", reached, size);
    printf("fast cooling: %d of 100 trips\\n", trips(0.85));
    printf("slow cooling: %d of 100 trips\\n", trips(0.995));
    return 0;
}
`,
        handmade: `#include <stdio.h>

const int heights[] = {2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4};
const int size = 18, top = 10;
int seed;

double roll(void) {
    seed = (seed * 75 + 74) % 65537;
    return seed / 65537.0;
}

/* 不用 math.h：e 的 x 次方 = 1 + x + x*x/2! + x*x*x/3! + …，加到夠小為止；負的先算正的再倒數 */
double my_exp(double x) {
    double y = x < 0 ? -x : x, term = 1, sum = 1;
    for (int n = 1; n <= 60; n++) {
        term *= y / n;
        sum += term;
    }
    return x < 0 ? 1 / sum : sum;
}

/* 用遞迴寫爬山：旁邊有比較高的就從那裡繼續爬 */
int climb(int at) {
    int best = at;
    if (at > 0 && heights[at - 1] > heights[best]) best = at - 1;
    if (at < size - 1 && heights[at + 1] > heights[best]) best = at + 1;
    return best == at ? heights[at] : climb(best);
}

int anneal(int at, double cooling) {
    for (double heat = 5; heat >= 0.4; heat *= cooling) {
        int next = roll() < 0.5 ? at - 1 : at + 1;
        if (next < 0 || next >= size) next = 2 * at - next;
        int change = heights[next] - heights[at];
        if (change >= 0 || roll() < my_exp(change / heat)) at = next;
    }
    return heights[at];
}

int trips(double cooling) {
    int reached = 0;
    for (int i = 1; i <= 100; i++) {
        seed = i;
        if (anneal(4, cooling) == top) reached++;
    }
    return reached;
}

int main(void) {
    int reached = 0;
    for (int start = 0; start < size; start++) if (climb(start) == top) reached++;
    printf("hill climbing: %d of %d starts reach the top\\n", reached, size);
    printf("fast cooling: %d of 100 trips\\n", trips(0.85));
    printf("slow cooling: %d of 100 trips\\n", trips(0.995));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <cmath>
#include <iostream>
#include <vector>

const std::vector<int> heights = {2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4};
const int size = static_cast<int>(heights.size());
const int top = *std::max_element(heights.begin(), heights.end());
int seed;

// 每次都一樣的亂數：0 到 1 之間，這樣四種語言跑出來的結果才會相同
double roll() {
    seed = (seed * 75 + 74) % 65537;
    return seed / 65537.0;
}

int climb(int at) {
    while (true) {
        int best = at;
        if (at > 0 && heights[at - 1] > heights[best]) best = at - 1;
        if (at < size - 1 && heights[at + 1] > heights[best]) best = at + 1;
        if (best == at) return heights[at];  // 兩邊都沒有比較高
        at = best;
    }
}

int anneal(int at, double cooling) {
    for (double heat = 5; heat >= 0.4; heat *= cooling) {
        int next = roll() < 0.5 ? at - 1 : at + 1;
        if (next < 0 || next >= size) next = 2 * at - next;
        int change = heights[next] - heights[at];
        if (change >= 0 || roll() < std::exp(change / heat)) at = next;  // 變差也可能接受
    }
    return heights[at];
}

int trips(double cooling) {
    int reached = 0;
    for (int i = 1; i <= 100; i++) {
        seed = i;
        if (anneal(4, cooling) == top) reached++;
    }
    return reached;
}

int main() {
    int reached = 0;
    for (int start = 0; start < size; start++) if (climb(start) == top) reached++;
    std::cout << "hill climbing: " << reached << " of " << size << " starts reach the top\\n";
    std::cout << "fast cooling: " << trips(0.85) << " of 100 trips\\n";
    std::cout << "slow cooling: " << trips(0.995) << " of 100 trips\\n";
}
`,
        handmade: `#include <iostream>

const int heights[] = {2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4};
const int size = 18, top = 10;
int seed;

double roll() {
    seed = (seed * 75 + 74) % 65537;
    return seed / 65537.0;
}

// 不用 cmath：e 的 x 次方 = 1 + x + x*x/2! + x*x*x/3! + …，加到夠小為止；負的先算正的再倒數
double my_exp(double x) {
    double y = x < 0 ? -x : x, term = 1, sum = 1;
    for (int n = 1; n <= 60; n++) {
        term *= y / n;
        sum += term;
    }
    return x < 0 ? 1 / sum : sum;
}

// 用遞迴寫爬山：旁邊有比較高的就從那裡繼續爬
int climb(int at) {
    int best = at;
    if (at > 0 && heights[at - 1] > heights[best]) best = at - 1;
    if (at < size - 1 && heights[at + 1] > heights[best]) best = at + 1;
    return best == at ? heights[at] : climb(best);
}

int anneal(int at, double cooling) {
    for (double heat = 5; heat >= 0.4; heat *= cooling) {
        int next = roll() < 0.5 ? at - 1 : at + 1;
        if (next < 0 || next >= size) next = 2 * at - next;
        int change = heights[next] - heights[at];
        if (change >= 0 || roll() < my_exp(change / heat)) at = next;
    }
    return heights[at];
}

int trips(double cooling) {
    int reached = 0;
    for (int i = 1; i <= 100; i++) {
        seed = i;
        if (anneal(4, cooling) == top) reached++;
    }
    return reached;
}

int main() {
    int reached = 0;
    for (int start = 0; start < size; start++) if (climb(start) == top) reached++;
    std::cout << "hill climbing: " << reached << " of " << size << " starts reach the top\\n";
    std::cout << "fast cooling: " << trips(0.85) << " of 100 trips\\n";
    std::cout << "slow cooling: " << trips(0.995) << " of 100 trips\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    static final int[] HEIGHTS = {2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4};
    static final int SIZE = HEIGHTS.length, TOP = 10;
    static int seed;

    // 每次都一樣的亂數：0 到 1 之間，這樣四種語言跑出來的結果才會相同
    static double roll() {
        seed = (seed * 75 + 74) % 65537;
        return seed / 65537.0;
    }

    static int climb(int at) {
        while (true) {
            int best = at;
            if (at > 0 && HEIGHTS[at - 1] > HEIGHTS[best]) best = at - 1;
            if (at < SIZE - 1 && HEIGHTS[at + 1] > HEIGHTS[best]) best = at + 1;
            if (best == at) return HEIGHTS[at];  // 兩邊都沒有比較高
            at = best;
        }
    }

    static int anneal(int at, double cooling) {
        for (double heat = 5; heat >= 0.4; heat *= cooling) {
            int next = roll() < 0.5 ? at - 1 : at + 1;
            if (next < 0 || next >= SIZE) next = 2 * at - next;
            int change = HEIGHTS[next] - HEIGHTS[at];
            if (change >= 0 || roll() < Math.exp(change / heat)) at = next;  // 變差也可能接受
        }
        return HEIGHTS[at];
    }

    static int trips(double cooling) {
        int reached = 0;
        for (int i = 1; i <= 100; i++) {
            seed = i;
            if (anneal(4, cooling) == TOP) reached++;
        }
        return reached;
    }

    public static void main(String[] args) {
        int reached = 0;
        for (int start = 0; start < SIZE; start++) if (climb(start) == TOP) reached++;
        System.out.println("hill climbing: " + reached + " of " + SIZE + " starts reach the top");
        System.out.println("fast cooling: " + trips(0.85) + " of 100 trips");
        System.out.println("slow cooling: " + trips(0.995) + " of 100 trips");
    }
}
`,
        handmade: `public class Main {
    static final int[] HEIGHTS = {2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4};
    static final int SIZE = HEIGHTS.length, TOP = 10;
    static int seed;

    static double roll() {
        seed = (seed * 75 + 74) % 65537;
        return seed / 65537.0;
    }

    // 不用 Math：e 的 x 次方 = 1 + x + x*x/2! + x*x*x/3! + …，加到夠小為止；負的先算正的再倒數
    static double myExp(double x) {
        double y = x < 0 ? -x : x, term = 1, sum = 1;
        for (int n = 1; n <= 60; n++) {
            term *= y / n;
            sum += term;
        }
        return x < 0 ? 1 / sum : sum;
    }

    // 用遞迴寫爬山：旁邊有比較高的就從那裡繼續爬
    static int climb(int at) {
        int best = at;
        if (at > 0 && HEIGHTS[at - 1] > HEIGHTS[best]) best = at - 1;
        if (at < SIZE - 1 && HEIGHTS[at + 1] > HEIGHTS[best]) best = at + 1;
        return best == at ? HEIGHTS[at] : climb(best);
    }

    static int anneal(int at, double cooling) {
        for (double heat = 5; heat >= 0.4; heat *= cooling) {
            int next = roll() < 0.5 ? at - 1 : at + 1;
            if (next < 0 || next >= SIZE) next = 2 * at - next;
            int change = HEIGHTS[next] - HEIGHTS[at];
            if (change >= 0 || roll() < myExp(change / heat)) at = next;
        }
        return HEIGHTS[at];
    }

    static int trips(double cooling) {
        int reached = 0;
        for (int i = 1; i <= 100; i++) {
            seed = i;
            if (anneal(4, cooling) == TOP) reached++;
        }
        return reached;
    }

    public static void main(String[] args) {
        int reached = 0;
        for (int start = 0; start < SIZE; start++) if (climb(start) == TOP) reached++;
        System.out.println("hill climbing: " + reached + " of " + SIZE + " starts reach the top");
        System.out.println("fast cooling: " + trips(0.85) + " of 100 trips");
        System.out.println("slow cooling: " + trips(0.995) + " of 100 trips");
    }
}
`,
      },
      python: {
        builtin: `import math

HEIGHTS = [2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4]
TOP = max(HEIGHTS)
seed = 1


def roll():
    """每次都一樣的亂數：0 到 1 之間，這樣四種語言跑出來的結果才會相同"""
    global seed
    seed = (seed * 75 + 74) % 65537
    return seed / 65537


def climb(at):
    while True:
        beside = [i for i in (at - 1, at + 1) if 0 <= i < len(HEIGHTS)]
        best = max(beside, key=lambda i: HEIGHTS[i])
        if HEIGHTS[best] <= HEIGHTS[at]:
            return HEIGHTS[at]  # 兩邊都沒有比較高
        at = best


def anneal(at, cooling):
    heat = 5
    while heat >= 0.4:
        beside = at - 1 if roll() < 0.5 else at + 1
        if not 0 <= beside < len(HEIGHTS):
            beside = 2 * at - beside
        change = HEIGHTS[beside] - HEIGHTS[at]
        if change >= 0 or roll() < math.exp(change / heat):
            at = beside         # 變差也可能接受
        heat *= cooling
    return HEIGHTS[at]


def trips(cooling):
    global seed
    reached = 0
    for i in range(1, 101):
        seed = i
        reached += anneal(4, cooling) == TOP
    return reached


reached = sum(climb(start) == TOP for start in range(len(HEIGHTS)))
print(f"hill climbing: {reached} of {len(HEIGHTS)} starts reach the top")
print(f"fast cooling: {trips(0.85)} of 100 trips")
print(f"slow cooling: {trips(0.995)} of 100 trips")
`,
        handmade: `HEIGHTS = [2, 4, 6, 5, 3, 2, 1, 3, 5, 8, 10, 9, 7, 4, 3, 5, 6, 4]
TOP = 10
seed = 1


def roll():
    global seed
    seed = (seed * 75 + 74) % 65537
    return seed / 65537


def my_exp(x):
    """不用 math：e 的 x 次方 = 1 + x + x*x/2! + x*x*x/3! + …，加到夠小為止；負的先算正的再倒數"""
    y = -x if x < 0 else x
    term = total = 1
    for n in range(1, 61):
        term *= y / n
        total += term
    return 1 / total if x < 0 else total


def climb(at):
    """用遞迴寫爬山：旁邊有比較高的就從那裡繼續爬"""
    best = at
    if at > 0 and HEIGHTS[at - 1] > HEIGHTS[best]:
        best = at - 1
    if at < len(HEIGHTS) - 1 and HEIGHTS[at + 1] > HEIGHTS[best]:
        best = at + 1
    return HEIGHTS[at] if best == at else climb(best)


def anneal(at, cooling):
    heat = 5
    while heat >= 0.4:
        beside = at - 1 if roll() < 0.5 else at + 1
        if not 0 <= beside < len(HEIGHTS):
            beside = 2 * at - beside
        change = HEIGHTS[beside] - HEIGHTS[at]
        if change >= 0 or roll() < my_exp(change / heat):
            at = beside
        heat *= cooling
    return HEIGHTS[at]


def trips(cooling):
    global seed
    reached = 0
    for i in range(1, 101):
        seed = i
        if anneal(4, cooling) == TOP:
            reached += 1
    return reached


reached = 0
for start in range(len(HEIGHTS)):
    if climb(start) == TOP:
        reached += 1
print(f"hill climbing: {reached} of {len(HEIGHTS)} starts reach the top")
print(f"fast cooling: {trips(0.85)} of 100 trips")
print(f"slow cooling: {trips(0.995)} of 100 trips")
`,
      },
      output: 'hill climbing: 8 of 18 starts reach the top\nfast cooling: 8 of 100 trips\nslow cooling: 67 of 100 trips',
    },
    tryit: [
      { prompt: '六個位置排成一排，高度依序是 3、5、4、2、6、9。你從高度 4 那裡開始，用爬山法只往高處走，會停在哪裡？', extends: 'review',
        options: ['高度 5', '高度 6', '高度 9', '高度 4，走不動'],
        answer: 0,
        why: ['左邊的 5 比較高，走過去之後兩邊是 3 和 4，都比較低，就停了。9 在山谷對面，看不到。', '要先走到 2 才到得了 6，爬山法不會往下走。', '9 是最高的，但是中間隔著高度 2 的山谷。', '左邊的 5 比 4 高，還可以走一步。'] },
      { prompt: '從高度 4 出發的爬山法卡在小山頂。下面哪一種做法最可能幫它找到 9？',
        options: ['在原地多試幾次', '從另外幾個位置各爬一次，挑最高的', '把每一步看得更仔細', '規定它只能往左走'],
        answer: 1,
        why: ['從同一個地方用同一種方法，每次都停在同一個山頂。', '從 2 或 6 那邊出發就會爬到 9，多試幾個起點，機會就變大。', '兩邊都已經看清楚了，問題是它不肯往下走。', '9 在右邊，往左只會更遠。'] },
      { prompt: '模擬退火快結束、溫度很低的時候，碰到一個比現在差很多的答案，它通常會怎樣？',
        options: ['一定接受', '幾乎不接受', '回到起點重來', '把溫度調高'],
        answer: 1,
        why: ['一開始溫度高的時候才會這麼大方。', '溫度越低，變差越多，接受的機會就越小，這時候它跟爬山法差不多。', '它不記得起點，也不會自己重來。', '一般的退火只會一直降溫。'] },
    ],
    // 沙盒：「往高處走一步」是爬山法；「換一個起點」輪流用三個起點；「退火走一步」從第一個起點開始、溫度慢慢降
    sandbox: {
      ops: [{ op: 'climb', label: '往高處走一步' }, { op: 'next', label: '換一個起點' }, { op: 'anneal', label: '退火走一步' }],
      hint: '目標是走到最高的 10。先一直按「往高處走一步」，看它停在哪裡，再試試另外兩種辦法。',
      errors: {
        peak: '兩邊都比較低，爬山法走不動了。換一個起點，或試試退火。',
        cold: '溫度降到底，這一趟退火結束了。按「換一個起點」或「重來」再試。',
      },
      init() { return begin(0, null); },
      apply(s, op) {
        if (op === 'next') return begin((s.start + 1) % STARTS.length, op);
        if (op === 'anneal') {
          if (s.heat !== null && s.heat < FROZEN) return { ...s, last: { op }, error: 'cold' };
          return { ...anneal(s.heat === null ? { ...begin(0, op), heat: HOT } : s), last: { op } };
        }
        if (isPeak(s.at)) return { ...s, last: { op }, error: 'peak' };
        const at = higher(s.at);
        return { ...s, at, visited: [...s.visited, at], move: null, last: { op }, error: null };
      },
      label(op, s) {
        const h = HEIGHTS[s.at];
        if (op === 'next') return `從高度 ${h} 的地方重新開始\n只看得到左右兩邊`;
        if (op === 'climb') return `走到高度 ${h}\n${!isPeak(s.at) ? '旁邊還有比較高的' : h === TOP ? '兩邊都比較低，這裡就是最高點' : `兩邊都比較低，可是最高的地方是 ${TOP}`}`;
        const { heat, change, accept } = s.move;
        const what = change >= 0 ? '往上，直接走過去' : accept ? `往下 ${-change}，這次接受了` : `往下 ${-change}，這次不接受`;
        return `溫度 ${heat.toFixed(1)}：${what}\n${s.heat < FROZEN ? `溫度降到底，停在高度 ${h}` : `現在的高度 ${h}`}`;
      },
    },
    // 一排長條是每個位置的高度：走過的藍色、現在的位置黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const BAR = 17, UNIT = 14, W = HEIGHTS.length * BAR + 8, BASE = TOP * UNIT + 34, H = BASE + 26;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const visited = new Set(s.visited);
      HEIGHTS.forEach((h, i) => {
        const x = 4 + i * BAR, y = BASE - h * UNIT, now = i === s.at;
        svg.append(rc.rectangle(x, y, BAR, h * UNIT, { stroke: INK, strokeWidth: 1.2, roughness: 0.6, fill: now ? NEW : visited.has(i) ? FILL : '#ffffff', fillStyle: 'solid', seed: 680 + i }));
        if (now) svg.append(rc.circle(x + BAR / 2, y - 9, 13, { stroke: INK, strokeWidth: 1.2, roughness: 0.6, fill: NEW, fillStyle: 'solid', seed: 700 }));
        if (now || h === TOP) svgText(svg, x + BAR / 2, y - (now ? 24 : 10), `${h}`, 13);
      });
      svgText(svg, W / 2, BASE + 14, s.heat === null ? '爬山法：只往高處走' : `模擬退火：溫度 ${s.heat < FROZEN ? '降到底了' : s.heat.toFixed(1)}`, 13);
      return svg;
    },
  };
  page.land = { HEIGHTS, TOP };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'local_search', page);
})(typeof window !== 'undefined' ? window : globalThis);
