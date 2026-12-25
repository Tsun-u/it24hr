// classroom/ai_intro/reinforcement.js — 人工智慧概論小教室「強化學習」這一頁：講義內容、三家便當店要吃哪一家的沙盒（寫法見 classroom-handout skill）
// 童童定的深度：講到觀念為止，演算法的細節留給機器學習那門課
(function (root) {
  const SHOPS = ['甲店', '乙店', '丙店'];
  const TASTE = [[6, 5, 6, 7, 6], [3, 9, 8, 9, 8], [4, 3, 5, 4, 4]];   // 每次去吃到的滿意度，吃完一輪再從頭來
  const average = (s, i) => (s.visits[i] ? s.sum[i] / s.visits[i] : 0);
  const favorite = (s) => SHOPS.map((_, i) => i).reduce((a, b) => (average(s, b) > average(s, a) ? b : a));
  const leastTried = (s) => { const best = favorite(s); return SHOPS.map((_, i) => i).filter(i => i !== best).reduce((a, b) => (s.visits[b] < s.visits[a] ? b : a)); };
  const begin = () => ({ sum: [0, 0, 0], visits: [0, 0, 0], shop: null, reward: null, last: null, error: null });
  function eat(s, shop) {
    const reward = TASTE[shop][s.visits[shop] % 5], add = (list, n) => list.map((v, i) => (i === shop ? v + n : v));
    return { ...s, sum: add(s.sum, reward), visits: add(s.visits, 1), shop, reward };
  }
  // 吃 days 天，每 explore 天試一次別家，回傳總分（跟範例程式同一套規則）
  function total(days, explore) {
    let s = begin();
    for (let day = 1; day <= days; day++) s = eat(s, explore && day % explore === 0 ? leastTried(s) : favorite(s));
    return s.sum.reduce((a, b) => a + b);
  }

  const page = {
    definition: '強化學習（reinforcement learning）是沒有人告訴你怎麼做才對，只能自己試，從得到的獎勵或懲罰，慢慢學會該怎麼選。',
    analogy: '換了新的上班地點，附近有三家便當店。第一天隨便選一家，還不錯，之後就每天都吃這家。三個月過去，你怎麼知道另外兩家沒有更好吃？',
    review: [
      { text: '上一頁的例子都附了答案，有人告訴你那是貓還是狗。便當沒有答案，只有吃完才知道滿不滿意。第一天吃甲店，給 6 分；第二天吃乙店，運氣不好，只有 3 分。第三天你會吃哪一家？', see: 'learning' },
      '照分數選，當然是甲店，之後每天都是甲店。可是乙店只吃過一次，那 3 分也許剛好是廚師請假。一直只選目前最好的，你永遠不會知道；每天都換，又常常吃到不喜歡的。',
      { quote: '大部分時候選目前最好的，但是要留一點機會去試別的。' },
    ],
    summary: '你不會知道，除非偶爾願意試試別家。一直吃同一家很安全，卻把更好的關在外面。強化學習就是在「用已經知道的」和「去試不知道的」之間找平衡，靠每一次的結果修正自己。下次你發現自己每次都做同樣的選擇，可以想想看：上一次試別的，是什麼時候？',
    frames: ['best', 'best', 'other', 'other', 'other', 'best'],
    uses: [
      '遊戲和下棋：程式自己跟自己玩很多很多盤，贏了加分、輸了扣分，慢慢學會哪一步比較好。',
      '網站決定要先放哪一則推薦：大部分時候放大家最常點的，偶爾放一則新的，看看反應。',
      '機器人學走路：跌倒扣分，往前走加分。先在電腦的模擬裡跌很多次，再換真的機器人。',
      '機房的冷氣：調高一點、調低一點，看用電和溫度的變化，學會怎麼調最省電。',
    ],
    concept: [
      { text: '強化學習的主角是代理人：它看到現在的狀況，選一個動作，環境回給它一個獎勵（reward），可能是正的，也可能是負的。它要學的是一套選法，叫策略（policy）：在什麼狀況下該做什麼，長期加起來的獎勵才會最多。', see: 'agent' },
      '第一個難題是要不要冒險。選目前最好的叫利用（exploitation），去試不確定的叫探索（exploration）。這一頁的程式吃了 60 天：從來不試別家是 360 分，每 5 天試一次是 390 分，每 2 天就試一次又掉回 370 分。試太少會錯過好的，試太多會一直吃到不好的。',
      '第二個難題是獎勵常常來得很晚。下棋下了四十步才知道輸贏，真正走錯的可能是第十二步。所以不能只看這一步拿到幾分，要把最後的結果一點一點分給前面的每一步。這需要玩很多盤，才看得出哪一步常常帶來好結果。',
      '第三件要小心的是獎勵怎麼訂。它只會想辦法讓分數變高，不會去猜你真正想要的是什麼。獎勵如果是「每吸到一次灰塵加一分」，它可能學會把灰塵倒出來再吸一次。',
      '把狀況、動作、獎勵寫成數學的樣子，叫馬可夫決策過程（Markov decision process）。怎麼從很多次的經驗算出策略，留給機器學習那門課。',
    ],
    traps: [
      { wrong: '強化學習就是監督式學習，只是把答案換成分數', right: '監督式學習會告訴你正確答案是哪一個。獎勵只說這樣做有多好，不會說還有沒有更好的做法，要自己去試。' },
      { wrong: '已經找到不錯的做法，就不用再試別的了', right: '「不錯」是跟試過的比。環境也會變，換了廚師、出了新菜單，不再試就不會知道。' },
      { wrong: '試得越多，學得越好', right: '每試一次不好的都有代價。沙盒背後的程式每 2 天就試一次，總分反而比每 5 天試一次低。' },
      { wrong: '可以直接讓機器人在真的馬路上慢慢試', right: '試錯的代價太高的時候，要先在模擬裡學。模擬跟真的不一樣的地方，再另外處理。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

/* 三家店每次去吃到的滿意度，吃完一輪再從頭來 */
const int taste[3][5] = {{6, 5, 6, 7, 6}, {3, 9, 8, 9, 8}, {4, 3, 5, 4, 4}};

double average(int sum, int visits) { return visits == 0 ? 0 : (double)sum / visits; }

/* 每 explore 天試一次別家（0 是從來不試），回傳全部的滿意度加起來 */
int eat(int days, int explore) {
    int sum[3] = {0}, visits[3] = {0}, total = 0;
    for (int day = 1; day <= days; day++) {
        int best = 0;
        for (int i = 1; i < 3; i++) if (average(sum[i], visits[i]) > average(sum[best], visits[best])) best = i;
        int shop = best;
        if (explore != 0 && day % explore == 0) {       /* 今天試試看：去得最少的另外一家 */
            shop = -1;
            for (int i = 0; i < 3; i++) if (i != best && (shop == -1 || visits[i] < visits[shop])) shop = i;
        }
        int reward = taste[shop][visits[shop] % 5];
        sum[shop] += reward;
        visits[shop]++;
        total += reward;
    }
    return total;
}

int main(void) {
    printf("never explore: %d\\n", eat(60, 0));
    printf("explore every 5 days: %d\\n", eat(60, 5));
    printf("explore every 2 days: %d\\n", eat(60, 2));
    return 0;
}
`,
        handmade: `#include <stdio.h>

const int taste[3][5] = {{6, 5, 6, 7, 6}, {3, 9, 8, 9, 8}, {4, 3, 5, 4, 4}};

/* 不用除法比平均：a/b > c/d 就是 a*d > c*b；沒去過的店當成去過一次、得 0 分來比 */
int better(int sum_a, int visits_a, int sum_b, int visits_b) {
    if (visits_a == 0) visits_a = 1;
    if (visits_b == 0) visits_b = 1;
    return sum_a * visits_b > sum_b * visits_a;
}

int eat(int days, int explore) {
    int sum[3] = {0}, visits[3] = {0}, total = 0, until_explore = explore;
    for (int day = 0; day < days; day++) {
        int best = 0;
        for (int i = 1; i < 3; i++) if (better(sum[i], visits[i], sum[best], visits[best])) best = i;
        int shop = best;
        if (explore != 0 && --until_explore == 0) {     /* 倒數到 0 就試一次別家 */
            until_explore = explore;
            int a = best == 0 ? 1 : 0, b = best == 2 ? 1 : 2;
            shop = visits[b] < visits[a] ? b : a;
        }
        int reward = taste[shop][visits[shop] % 5];
        sum[shop] += reward;
        visits[shop]++;
        total += reward;
    }
    return total;
}

int main(void) {
    printf("never explore: %d\\n", eat(60, 0));
    printf("explore every 5 days: %d\\n", eat(60, 5));
    printf("explore every 2 days: %d\\n", eat(60, 2));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>

// 三家店每次去吃到的滿意度，吃完一輪再從頭來
const int taste[3][5] = {{6, 5, 6, 7, 6}, {3, 9, 8, 9, 8}, {4, 3, 5, 4, 4}};

double average(int sum, int visits) { return visits == 0 ? 0 : static_cast<double>(sum) / visits; }

// 每 explore 天試一次別家（0 是從來不試），回傳全部的滿意度加起來
int eat(int days, int explore) {
    int sum[3] = {0}, visits[3] = {0}, total = 0;
    for (int day = 1; day <= days; day++) {
        int best = 0;
        for (int i = 1; i < 3; i++) if (average(sum[i], visits[i]) > average(sum[best], visits[best])) best = i;
        int shop = best;
        if (explore != 0 && day % explore == 0) {       // 今天試試看：去得最少的另外一家
            shop = -1;
            for (int i = 0; i < 3; i++) if (i != best && (shop == -1 || visits[i] < visits[shop])) shop = i;
        }
        int reward = taste[shop][visits[shop] % 5];
        sum[shop] += reward;
        visits[shop]++;
        total += reward;
    }
    return total;
}

int main() {
    std::cout << "never explore: " << eat(60, 0) << "\\n";
    std::cout << "explore every 5 days: " << eat(60, 5) << "\\n";
    std::cout << "explore every 2 days: " << eat(60, 2) << "\\n";
}
`,
        handmade: `#include <iostream>

const int taste[3][5] = {{6, 5, 6, 7, 6}, {3, 9, 8, 9, 8}, {4, 3, 5, 4, 4}};

// 不用除法比平均：a/b > c/d 就是 a*d > c*b；沒去過的店當成去過一次、得 0 分來比
bool better(int sum_a, int visits_a, int sum_b, int visits_b) {
    if (visits_a == 0) visits_a = 1;
    if (visits_b == 0) visits_b = 1;
    return sum_a * visits_b > sum_b * visits_a;
}

int eat(int days, int explore) {
    int sum[3] = {0}, visits[3] = {0}, total = 0, until_explore = explore;
    for (int day = 0; day < days; day++) {
        int best = 0;
        for (int i = 1; i < 3; i++) if (better(sum[i], visits[i], sum[best], visits[best])) best = i;
        int shop = best;
        if (explore != 0 && --until_explore == 0) {     // 倒數到 0 就試一次別家
            until_explore = explore;
            int a = best == 0 ? 1 : 0, b = best == 2 ? 1 : 2;
            shop = visits[b] < visits[a] ? b : a;
        }
        int reward = taste[shop][visits[shop] % 5];
        sum[shop] += reward;
        visits[shop]++;
        total += reward;
    }
    return total;
}

int main() {
    std::cout << "never explore: " << eat(60, 0) << "\\n";
    std::cout << "explore every 5 days: " << eat(60, 5) << "\\n";
    std::cout << "explore every 2 days: " << eat(60, 2) << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    // 三家店每次去吃到的滿意度，吃完一輪再從頭來
    static final int[][] TASTE = {{6, 5, 6, 7, 6}, {3, 9, 8, 9, 8}, {4, 3, 5, 4, 4}};

    static double average(int sum, int visits) {
        return visits == 0 ? 0 : (double) sum / visits;
    }

    // 每 explore 天試一次別家（0 是從來不試），回傳全部的滿意度加起來
    static int eat(int days, int explore) {
        int[] sum = new int[3], visits = new int[3];
        int total = 0;
        for (int day = 1; day <= days; day++) {
            int best = 0;
            for (int i = 1; i < 3; i++) if (average(sum[i], visits[i]) > average(sum[best], visits[best])) best = i;
            int shop = best;
            if (explore != 0 && day % explore == 0) {  // 今天試試看：去得最少的另外一家
                shop = -1;
                for (int i = 0; i < 3; i++) if (i != best && (shop == -1 || visits[i] < visits[shop])) shop = i;
            }
            int reward = TASTE[shop][visits[shop] % 5];
            sum[shop] += reward;
            visits[shop]++;
            total += reward;
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println("never explore: " + eat(60, 0));
        System.out.println("explore every 5 days: " + eat(60, 5));
        System.out.println("explore every 2 days: " + eat(60, 2));
    }
}
`,
        handmade: `public class Main {
    static final int[][] TASTE = {{6, 5, 6, 7, 6}, {3, 9, 8, 9, 8}, {4, 3, 5, 4, 4}};

    // 不用除法比平均：a/b > c/d 就是 a*d > c*b；沒去過的店當成去過一次、得 0 分來比
    static boolean better(int sumA, int visitsA, int sumB, int visitsB) {
        if (visitsA == 0) visitsA = 1;
        if (visitsB == 0) visitsB = 1;
        return sumA * visitsB > sumB * visitsA;
    }

    static int eat(int days, int explore) {
        int[] sum = new int[3], visits = new int[3];
        int total = 0, untilExplore = explore;
        for (int day = 0; day < days; day++) {
            int best = 0;
            for (int i = 1; i < 3; i++) if (better(sum[i], visits[i], sum[best], visits[best])) best = i;
            int shop = best;
            if (explore != 0 && --untilExplore == 0) {  // 倒數到 0 就試一次別家
                untilExplore = explore;
                int a = best == 0 ? 1 : 0, b = best == 2 ? 1 : 2;
                shop = visits[b] < visits[a] ? b : a;
            }
            int reward = TASTE[shop][visits[shop] % 5];
            sum[shop] += reward;
            visits[shop]++;
            total += reward;
        }
        return total;
    }

    public static void main(String[] args) {
        System.out.println("never explore: " + eat(60, 0));
        System.out.println("explore every 5 days: " + eat(60, 5));
        System.out.println("explore every 2 days: " + eat(60, 2));
    }
}
`,
      },
      python: {
        builtin: `# 三家店每次去吃到的滿意度，吃完一輪再從頭來
TASTE = [[6, 5, 6, 7, 6], [3, 9, 8, 9, 8], [4, 3, 5, 4, 4]]


def eat(days, explore):
    """每 explore 天試一次別家（0 是從來不試），回傳全部的滿意度加起來"""
    history = [[], [], []]  # 每家店吃到過的滿意度
    for day in range(1, days + 1):
        averages = [sum(h) / len(h) if h else 0 for h in history]
        best = averages.index(max(averages))
        shop = best
        if explore and day % explore == 0:  # 今天試試看：去得最少的另外一家
            shop = min((i for i in range(3) if i != best), key=lambda i: len(history[i]))
        history[shop].append(TASTE[shop][len(history[shop]) % 5])
    return sum(map(sum, history))


print("never explore:", eat(60, 0))
print("explore every 5 days:", eat(60, 5))
print("explore every 2 days:", eat(60, 2))
`,
        handmade: `TASTE = [[6, 5, 6, 7, 6], [3, 9, 8, 9, 8], [4, 3, 5, 4, 4]]


def better(sum_a, visits_a, sum_b, visits_b):
    """不用除法比平均：a/b > c/d 就是 a*d > c*b；沒去過的店當成去過一次、得 0 分來比"""
    visits_a = visits_a or 1
    visits_b = visits_b or 1
    return sum_a * visits_b > sum_b * visits_a


def eat(days, explore):
    totals, visits = [0, 0, 0], [0, 0, 0]
    until_explore = explore
    for _ in range(days):
        best = 0
        for i in (1, 2):
            if better(totals[i], visits[i], totals[best], visits[best]):
                best = i
        shop = best
        if explore:
            until_explore -= 1
            if until_explore == 0:  # 倒數到 0 就試一次別家
                until_explore = explore
                a = 1 if best == 0 else 0
                b = 1 if best == 2 else 2
                shop = b if visits[b] < visits[a] else a
        totals[shop] += TASTE[shop][visits[shop] % 5]
        visits[shop] += 1
    return totals[0] + totals[1] + totals[2]


print("never explore:", eat(60, 0))
print("explore every 5 days:", eat(60, 5))
print("explore every 2 days:", eat(60, 2))
`,
      },
      output: 'never explore: 360\nexplore every 5 days: 390\nexplore every 2 days: 370',
    },
    tryit: [
      { prompt: '第三天你吃了乙店，這次拿到 9 分。現在甲店吃過 1 次，6 分；乙店吃過 2 次，3 分和 9 分；丙店還沒吃過。只看平均，現在兩家一樣好。照「留一點機會去試別的」，明天去哪一家，最能多知道一點？', extends: 'review',
        options: ['甲店，因為從來沒有失敗過', '乙店，因為最近一次最好', '丙店，因為完全不知道它好不好', '不吃'],
        answer: 2,
        why: ['甲店已經知道大概是 6 分，再吃一次學到的不多。', '乙店吃過兩次，差很多，再試一次也有用，但不如完全沒去過的。', '一次都沒試過的，試一次就能從「不知道」變成「大概知道」。', '不試就沒有任何新的資訊。'] },
      { prompt: '程式學玩賽車遊戲，獎勵訂成「每經過一個加油站加一分」。它最後可能學會什麼？',
        options: ['用最快的速度衝到終點', '在同一個加油站旁邊一直繞圈子', '禮讓其他車子', '自己修改遊戲規則'],
        answer: 1,
        why: ['獎勵裡沒有提到終點，它不知道你想要它跑完。', '一直繞可以一直加分，對它來說這就是最好的策略。問題出在獎勵沒有訂清楚。', '獎勵沒有說這件事。', '它只能做遊戲裡有的動作。'] },
      { prompt: '哪一件事最像強化學習？',
        options: ['照著食譜一步一步做菜', '看一千張附了名字的照片學認人', '學騎腳踏車，跌倒幾次之後慢慢抓到平衡', '把一堆照片分成幾群'],
        answer: 2,
        why: ['每一步都有人告訴你了。', '照片附了答案，這是監督式學習。', '沒有人說得出每一秒該怎麼動，是跌倒和沒跌倒教會你的。', '沒有答案、也沒有獎勵，這是非監督式學習。'] },
    ],
    // 沙盒：每按一次吃一天，「去目前最好的」是利用、「試試別家」是探索（去得最少的另一家）
    sandbox: {
      ops: [{ op: 'best', label: '去目前最好的' }, { op: 'other', label: '試試別家' }],
      hint: '目標是吃到的總分愈高愈好。第一天三家都沒吃過，先按幾次「去目前最好的」，再試試別家。',
      errors: {},
      init: begin,
      apply(s, op) { return { ...eat(s, op === 'best' ? favorite(s) : leastTried(s)), last: { op }, error: null }; },
      label(op, s) {
        const day = s.visits.reduce((a, b) => a + b), best = favorite(s);
        return `第 ${day} 天去${SHOPS[s.shop]}，${s.reward} 分\n目前平均最高的是${SHOPS[best]}，${average(s, best).toFixed(1)} 分`;
      },
    },
    // 三家店各一條平均分數的長條，這一次去的上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 210, UNIT = 13, BASE = 162, COL = 96;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.8, fillStyle: 'solid' };
      const day = s.visits.reduce((a, b) => a + b), sum = s.sum.reduce((a, b) => a + b);
      svgText(svg, W / 2, 12, `吃了 ${day} 天，一共 ${sum} 分`, 14);
      svg.append(rc.line(12, BASE, W - 12, BASE, { ...line, seed: 900 }));
      SHOPS.forEach((name, i) => {
        const x = 24 + i * COL, avg = average(s, i), h = avg * UNIT;
        if (h) svg.append(rc.rectangle(x, BASE - h, 78, h, { ...line, fill: s.shop === i ? NEW : FILL, seed: 910 + i }));
        svgText(svg, x + 39, BASE - h - 10, s.visits[i] ? avg.toFixed(1) : '？', 14);
        svgText(svg, x + 39, BASE + 16, name, 14); svgText(svg, x + 39, BASE + 36, `去過 ${s.visits[i]} 次`, 12);
      });
      return svg;
    },
  };
  page.lunch = { TASTE, average, favorite, total };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'reinforcement', page);
})(typeof window !== 'undefined' ? window : globalThis);
