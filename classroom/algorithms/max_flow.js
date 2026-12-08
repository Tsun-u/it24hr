// classroom/algorithms/max_flow.js — 演算法進階篇「網路流」這一頁：講義內容、沙盒（一條一條找路線、拓寬一條路）、畫圖（寫法見 classroom-handout skill）
(function (root) {
  // 散場的路：場館 S、路口甲 A、路口乙 B、車站 T；寬度的單位是每分鐘一百人
  const NAMES = { S: '場館', A: '甲', B: '乙', T: '車站' };
  const EDGES = [
    { from: 'S', to: 'A', cap: 3 },
    { from: 'S', to: 'B', cap: 2 },
    { from: 'A', to: 'B', cap: 2 },
    { from: 'A', to: 'T', cap: 2 },
    { from: 'B', to: 'T', cap: 2 },
  ];
  const WIDEN = { widenSA: 0, widenBT: 4 };   // 拓寬鈕各自拓寬哪一條路
  const roadName = (k) => `${NAMES[EDGES[k].from]}→${NAMES[EDGES[k].to]}`;

  // 從某個點出發能走的每一步：先看往前還有空位的路，再看可以退回的路（反著走一條已經有人的路）
  const movesFrom = (node, caps, flow) => [
    ...EDGES.map((e, k) => ({ edge: k, back: false, to: e.to, room: caps[k] - flow[k], ok: e.from === node })),
    ...EDGES.map((e, k) => ({ edge: k, back: true, to: e.from, room: flow[k], ok: e.to === node })),
  ].filter(m => m.ok && m.room > 0);
  // 深度優先找一條從場館到車站、每一步都還有量的路線；找不到回 null
  function findPath(caps, flow) {
    const seen = new Set(['S']);
    const walk = (node) => {
      if (node === 'T') return [];
      for (const move of movesFrom(node, caps, flow)) {
        if (seen.has(move.to)) continue;
        seen.add(move.to);
        const rest = walk(move.to);
        if (rest) return [move, ...rest];
      }
      return null;
    };
    return walk('S');
  }
  // 找不到路線的時候：從場館還走得到的點，以及把這些點和其他點隔開的路（從裡面通到外面的）
  function cutOf(caps, flow) {
    const reach = ['S'];
    for (let i = 0; i < reach.length; i++) for (const move of movesFrom(reach[i], caps, flow)) if (!reach.includes(move.to)) reach.push(move.to);
    return { reach, cut: EDGES.map((e, k) => k).filter(k => reach.includes(EDGES[k].from) && !reach.includes(EDGES[k].to)) };
  }
  const sent = (flow) => EDGES.reduce((sum, e, k) => sum + (e.from === 'S' ? flow[k] : 0), 0);
  // 一路找到找不到為止，回傳每分鐘最多送走多少
  function maxFlow(caps) {
    let flow = caps.map(() => 0);
    for (let path = findPath(caps, flow); path; path = findPath(caps, flow)) flow = push(flow, path).flow;
    return sent(flow);
  }
  function push(flow, path) {
    const amount = Math.min(...path.map(m => m.room));
    const next = [...flow];
    for (const m of path) next[m.edge] += m.back ? -amount : amount;
    return { flow: next, amount };
  }
  // 圍起來的那些點通到外面的路，寬度加起來
  const cutWidth = (caps, inside) => EDGES.reduce((sum, e, k) => sum + (inside.includes(e.from) && !inside.includes(e.to) ? caps[k] : 0), 0);

  const page = {
    layout: 'concept',
    analogy: '演唱會散場，一萬人要從場館走到捷運站。中間有好幾條路，有寬有窄，每條路每分鐘能通過的人數都不一樣。主辦單位想知道兩件事：每分鐘最多能送走多少人？如果預算只夠拓寬一條路，該拓寬哪一條？直覺會選人最多、最擠的那條，可是拓寬完，常常一個人都沒有多送走。',
    // 複習：圖和最短路徑問的是一條路，這頁問的是所有路合起來；貪心排下去會卡住。quote 是這頁的核心想法
    review: [
      { text: '圖那一頁用點和線畫出「哪裡通到哪裡」，最短路徑那一頁在圖上找一條最好走的路。這一頁問的不是哪一條路最好，而是所有的路一起用，一次能送多少。', see: ['ds/graph', 'ds/shortest_path'] },
      { text: '照貪心法那一頁的直覺：找一條還擠得進人的路線就塞滿，再找下一條，找不到就收工。圖解裡這樣做，每分鐘只能送走 300 人；可是換一種排法明明可以送 400 人。先排上去的人佔了位置，把後面的人擋住了。', see: 'greedy' },
      '要一開始就排對，得先知道答案。我們需要的是排錯了還能改的方法。',
      { quote: '每排一批人上路，就記下「這一批可以退回來」。之後有人需要那個位置，就把他們改派到別條路。' },
    ],
    // 分格圖：找三次路線，第三次用到退回；第四次找不到，看出是哪一組路把場館和車站隔開
    frames: ['path', 'path', 'path', 'path'],
    summary: '先隨便找一條還擠得進人的路線，把人排上去；再找下一條，一直找到再也找不到為止，這時候送走的人數就是最多的。中途發現前面排得不好，可以把已經排上去的人退回來、改走別條，所以不用一開始就排對。找不到路線的那一刻，會有一組路剛好把場館和車站整個隔開，而且每一條都滿了：它們的寬度加起來，就是每分鐘送走的上限。要拓寬就拓寬這一組裡的路，別的路再寬也沒有用。下次遇到塞車、排隊、網路變慢，可以先找找看：把起點和終點隔開的那一關，最窄的是哪裡。',
    concept: [
      '把路畫成一張圖：路口是點，路是有方向的線，線上的數字是容量（capacity），也就是這條路每分鐘最多能過多少人。出發的地方叫源點（source），目的地叫匯點（sink），這樣的圖叫流量網路（flow network）。圖解裡的數字，單位是每分鐘一百人。',
      '一個排法叫做一個流（flow），要守兩條規則。第一，每條路上的人不能超過容量。第二，中間的路口不能堆人：每分鐘走進來多少，就要走出去多少。從場館送出去的總量，就是這個流的大小；最大流（maximum flow）問的是它最大能到多少。',
      '找一條從場館到車站、每一段都還有空位的路線，叫增廣路徑（augmenting path）。這條路線上空位最少的那一段有多少空位，就能多送多少。',
      '關鍵是「退回」。在一條路上排了 2，就同時記下：反方向可以退 2。之後找路線的時候，退回也算一種走法。圖解的第三格：場館→乙還有空位，可是乙→車站滿了；這時候把甲→乙上的人退回 1，讓他們改從甲直接去車站，空出來的乙→車站就給新來的人走。沒有人真的走回頭路，只是計畫改了。',
      '一直找增廣路徑、找到沒有為止，這個做法叫 Ford–Fulkerson 方法（1956 年）。它不規定怎麼找路線；每次都用廣度優先搜尋找「經過最少條路」的那一條，叫 Edmonds–Karp 演算法（1972 年），實作那一段寫的是這個。',
      '把點分成兩邊，場館在一邊、車站在另一邊，從場館那邊通到車站那邊的路合起來叫一個割（cut）。所有人都得穿過這些路，所以任何一個割的寬度都是上限。最大流最小割定理（max-flow min-cut theorem）說：最大流剛好等於寬度最小的那個割。找不到增廣路徑的時候，從場館還走得到的點是一邊，其他是另一邊，隔開它們的路就是一個最小割。',
    ],
    uses: [
      '散場和疏散：演唱會、球賽、跨年結束後，場館到車站每分鐘能送走多少人，哪一段要先派人疏導或加開通道。',
      '水管、電網、網路頻寬：水廠到社區、電廠到城市、機房到使用者，中間每一段都有上限，整體能送多少是同一個問題。',
      '物流：工廠經過幾個倉庫送到門市，每條路線每天能跑的車次有限，算一天最多能送幾箱。',
      '配對：志工排班、學生選社團、病人排診。把「誰可以配誰」畫成路，每條路的容量是 1，最多能配成幾對，就是從左邊流到右邊的最大流。',
      '照片去背：把每個像素當成點，相鄰而且顏色差很多的像素之間用很窄的路連起來，最小割切開的地方就是前景和背景的邊界。',
    ],
    // 怎麼算：圖解那張圖的四種圍法、退回的記法、拓寬兩條路各自的結果
    howto: [
      {
        title: '任何一種圍法都是上限',
        code: `只圍場館：場館→甲 3 + 場館→乙 2 = ${cutWidth([3, 2, 2, 2, 2], ['S'])}
圍場館、甲：場館→乙 2 + 甲→乙 2
            + 甲→車站 2 = ${cutWidth([3, 2, 2, 2, 2], ['S', 'A'])}
圍場館、乙：場館→甲 3 + 乙→車站 2 = ${cutWidth([3, 2, 2, 2, 2], ['S', 'B'])}
圍場館、甲、乙：甲→車站 2
            + 乙→車站 2 = ${cutWidth([3, 2, 2, 2, 2], ['S', 'A', 'B'])}`,
        note: '把場館和一些路口圍起來，只算從圈裡通到圈外的路。圍場館、乙的時候，甲→乙是從圈外走進圈裡，不算。四種圍法最小的是 4，所以每分鐘最多送走 400 人。',
      },
      {
        title: '排了人，就記下可以退回多少',
        code: `場館→甲→乙→車站 排了 2
  場館→甲：剩 1 個空位，可以退 2
  甲→乙：  剩 0 個空位，可以退 2
  乙→車站：剩 0 個空位，可以退 2`,
        note: '每一段的空位少 2，反方向多 2 個可以退回的量。這兩個數字合起來，就是下一次找路線時能走的每一步。',
      },
      {
        title: '用到退回的那一條路線',
        code: `場館→乙：有空位 2
乙→甲：  退回甲→乙的人，可以退 2
甲→車站：有空位 1
三段最少的是 1，多送 1`,
        note: '做完以後甲→乙從 2 變成 1：原本從甲走到乙的那 1，改成從甲直接去車站；乙→車站空出來的 1，給從場館走到乙的人。總共從 3 變成 4。',
      },
      {
        title: '拓寬最寬的場館→甲',
        code: `場館→甲 3 → 4
圍場館、甲、乙：2 + 2 = ${cutWidth([4, 2, 2, 2, 2], ['S', 'A', 'B'])}`,
        note: `最窄的那一圈是進車站的兩條路，場館→甲不在裡面，拓寬以後上限還是 ${maxFlow([4, 2, 2, 2, 2])}，一個人都沒有多送走。`,
      },
      {
        title: '拓寬乙→車站',
        code: `乙→車站 2 → 3
只圍場館：3 + 2 = ${cutWidth([3, 2, 2, 2, 3], ['S'])}
圍場館、甲、乙：2 + 3 = ${cutWidth([3, 2, 2, 2, 3], ['S', 'A', 'B'])}`,
        note: `乙→車站在最窄的那一圈裡，拓寬以後上限變成 ${maxFlow([3, 2, 2, 2, 3])}。這時候「只圍場館」也是 5，再拓寬乙→車站就沒有用了：最窄的那一關會換地方。`,
      },
    ],
    traps: [
      { wrong: '把每條路的寬度加起來，就是最多能送的量', right: '人要一段一段接著走，接起來的路只能照最窄的那一段算。圖解裡五條路加起來是 11，每分鐘最多只能送走 4。' },
      { wrong: '找到路線就塞滿，找不到路線的時候就是答案', right: '少了退回就可能卡在比較差的排法。圖解的前兩條路線排完是 3，只看往前的空位已經找不到路線了；加上退回才找得到第三條，送到 4。' },
      { wrong: '退回是叫已經上路的人掉頭走回去', right: '退回改的是計畫：原本排去走那條路的人，改派去走別條。算完以後，每條路上的人都是照原本的方向往前走。' },
      { wrong: '最窄的那一條路就是瓶頸', right: '瓶頸是一組路，要合起來剛好把起點和終點隔開。圖解裡的瓶頸是甲→車站和乙→車站兩條一起，只看其中一條看不出上限是 4。' },
      { wrong: '拓寬最寬、或最擠的那一條最有用', right: '只有最小割上的路，拓寬了才可能多送。場館→甲最寬、而且是滿的，拓寬它卻沒有用，因為人到了甲以後還是出不去。' },
      { wrong: '瓶頸找到了，一直拓寬它就會一直變好', right: '拓寬以後最小割可能換到別的地方。乙→車站從 2 拓寬到 3，上限從 4 變 5；再拓寬到 4，上限還是 5，因為這時候最窄的變成場館出來的兩條路。' },
      { wrong: '路口可以先讓人等一下，進來的比出去的多沒關係', right: '這裡算的是可以一直維持下去的量。進來的比出去的多，路口的人會越堆越多，所以每個中間的點都要進出相等。' },
    ],
    // 實作：Edmonds–Karp：每次用廣度優先找一條路線，送到找不到為止。算三種情況：原本的路、拓寬場館→甲、拓寬乙→車站
    code: {
      c: "#include <stdio.h>\n#include <string.h>\n\n#define N 4                                  // 0 場館、1 甲、2 乙、3 車站\n\n// 從 0 到 N - 1 每分鐘最多送走多少；room[u][v] 是 u 到 v 還能過的量，會邊算邊改\nint max_flow(int room[N][N]) {\n    int total = 0;\n    while (1) {\n        // 廣度優先找一條每一段都還有量的路線；prev[v] 記 v 是從哪個點走過來的\n        int prev[N], queue[N], head = 0, tail = 0;\n        memset(prev, -1, sizeof(prev));\n        prev[0] = 0;\n        queue[tail++] = 0;\n        while (head < tail) {\n            int u = queue[head++];\n            for (int v = 0; v < N; v++) {\n                if (prev[v] == -1 && room[u][v] > 0) {\n                    prev[v] = u;\n                    queue[tail++] = v;\n                }\n            }\n        }\n        if (prev[N - 1] == -1) {\n            return total;                    // 找不到路線，現在的量就是最多的\n        }\n        int push = room[prev[N - 1]][N - 1]; // 這條路線上最少的量\n        for (int v = N - 1; v != 0; v = prev[v]) {\n            if (room[prev[v]][v] < push) {\n                push = room[prev[v]][v];\n            }\n        }\n        for (int v = N - 1; v != 0; v = prev[v]) {\n            room[prev[v]][v] -= push;        // 往前的量少了\n            room[v][prev[v]] += push;        // 反方向多了可以退回的量\n        }\n        total += push;\n    }\n}\n\n// 場館→甲、乙→車站的寬度可以換，其他三條固定\nint plan(int venue_to_a, int b_to_station) {\n    int room[N][N] = {0};\n    room[0][1] = venue_to_a;\n    room[0][2] = 2;\n    room[1][2] = 2;\n    room[1][3] = 2;\n    room[2][3] = b_to_station;\n    return max_flow(room);\n}\n\nint main(void) {\n    // 原本的路、拓寬場館→甲、拓寬乙→車站\n    printf(\"%d %d %d\\n\", plan(3, 2), plan(4, 2), plan(3, 3));\n    return 0;\n}\n",
      cpp: "#include <algorithm>\n#include <iostream>\n#include <queue>\n#include <vector>\n\nconst int N = 4;                             // 0 場館、1 甲、2 乙、3 車站\n\n// 從 0 到 N - 1 每分鐘最多送走多少；room[u][v] 是 u 到 v 還能過的量，會邊算邊改\nint max_flow(std::vector<std::vector<int>>& room) {\n    int total = 0;\n    while (true) {\n        // 廣度優先找一條每一段都還有量的路線；prev[v] 記 v 是從哪個點走過來的\n        std::vector<int> prev(N, -1);\n        std::queue<int> queue;\n        prev[0] = 0;\n        queue.push(0);\n        while (!queue.empty()) {\n            int u = queue.front();\n            queue.pop();\n            for (int v = 0; v < N; v++) {\n                if (prev[v] == -1 && room[u][v] > 0) {\n                    prev[v] = u;\n                    queue.push(v);\n                }\n            }\n        }\n        if (prev[N - 1] == -1) {\n            return total;                    // 找不到路線，現在的量就是最多的\n        }\n        int push = room[prev[N - 1]][N - 1]; // 這條路線上最少的量\n        for (int v = N - 1; v != 0; v = prev[v]) {\n            push = std::min(push, room[prev[v]][v]);\n        }\n        for (int v = N - 1; v != 0; v = prev[v]) {\n            room[prev[v]][v] -= push;        // 往前的量少了\n            room[v][prev[v]] += push;        // 反方向多了可以退回的量\n        }\n        total += push;\n    }\n}\n\n// 場館→甲、乙→車站的寬度可以換，其他三條固定\nint plan(int venue_to_a, int b_to_station) {\n    std::vector<std::vector<int>> room(N, std::vector<int>(N, 0));\n    room[0][1] = venue_to_a;\n    room[0][2] = 2;\n    room[1][2] = 2;\n    room[1][3] = 2;\n    room[2][3] = b_to_station;\n    return max_flow(room);\n}\n\nint main() {\n    // 原本的路、拓寬場館→甲、拓寬乙→車站\n    std::cout << plan(3, 2) << \" \" << plan(4, 2) << \" \" << plan(3, 3) << \"\\n\";\n    return 0;\n}\n",
      java: "import java.util.ArrayDeque;\nimport java.util.Arrays;\n\npublic class Main {\n    static final int N = 4;                  // 0 場館、1 甲、2 乙、3 車站\n\n    // 從 0 到 N - 1 每分鐘最多送走多少；room[u][v] 是 u 到 v 還能過的量，會邊算邊改\n    static int maxFlow(int[][] room) {\n        int total = 0;\n        while (true) {\n            // 廣度優先找一條每一段都還有量的路線；prev[v] 記 v 是從哪個點走過來的\n            int[] prev = new int[N];\n            Arrays.fill(prev, -1);\n            ArrayDeque<Integer> queue = new ArrayDeque<>();\n            prev[0] = 0;\n            queue.add(0);\n            while (!queue.isEmpty()) {\n                int u = queue.poll();\n                for (int v = 0; v < N; v++) {\n                    if (prev[v] == -1 && room[u][v] > 0) {\n                        prev[v] = u;\n                        queue.add(v);\n                    }\n                }\n            }\n            if (prev[N - 1] == -1) {\n                return total;                // 找不到路線，現在的量就是最多的\n            }\n            int push = room[prev[N - 1]][N - 1];   // 這條路線上最少的量\n            for (int v = N - 1; v != 0; v = prev[v]) {\n                push = Math.min(push, room[prev[v]][v]);\n            }\n            for (int v = N - 1; v != 0; v = prev[v]) {\n                room[prev[v]][v] -= push;    // 往前的量少了\n                room[v][prev[v]] += push;    // 反方向多了可以退回的量\n            }\n            total += push;\n        }\n    }\n\n    // 場館→甲、乙→車站的寬度可以換，其他三條固定\n    static int plan(int venueToA, int bToStation) {\n        int[][] room = new int[N][N];\n        room[0][1] = venueToA;\n        room[0][2] = 2;\n        room[1][2] = 2;\n        room[1][3] = 2;\n        room[2][3] = bToStation;\n        return maxFlow(room);\n    }\n\n    public static void main(String[] args) {\n        // 原本的路、拓寬場館→甲、拓寬乙→車站\n        System.out.println(plan(3, 2) + \" \" + plan(4, 2) + \" \" + plan(3, 3));\n    }\n}\n",
      python: "from collections import deque\n\nN = 4                                        # 0 場館、1 甲、2 乙、3 車站\n\n\ndef max_flow(room):\n    # 從 0 到 N - 1 每分鐘最多送走多少；room[u][v] 是 u 到 v 還能過的量，會邊算邊改\n    total = 0\n    while True:\n        # 廣度優先找一條每一段都還有量的路線；prev[v] 記 v 是從哪個點走過來的\n        prev = [-1] * N\n        prev[0] = 0\n        queue = deque([0])\n        while queue:\n            u = queue.popleft()\n            for v in range(N):\n                if prev[v] == -1 and room[u][v] > 0:\n                    prev[v] = u\n                    queue.append(v)\n        if prev[N - 1] == -1:\n            return total                     # 找不到路線，現在的量就是最多的\n        push = room[prev[N - 1]][N - 1]      # 這條路線上最少的量\n        v = N - 1\n        while v != 0:\n            push = min(push, room[prev[v]][v])\n            v = prev[v]\n        v = N - 1\n        while v != 0:\n            room[prev[v]][v] -= push         # 往前的量少了\n            room[v][prev[v]] += push         # 反方向多了可以退回的量\n            v = prev[v]\n        total += push\n\n\ndef plan(venue_to_a, b_to_station):\n    # 場館→甲、乙→車站的寬度可以換，其他三條固定\n    room = [[0] * N for _ in range(N)]\n    room[0][1] = venue_to_a\n    room[0][2] = 2\n    room[1][2] = 2\n    room[1][3] = 2\n    room[2][3] = b_to_station\n    return max_flow(room)\n\n\n# 原本的路、拓寬場館→甲、拓寬乙→車站\nprint(plan(3, 2), plan(4, 2), plan(3, 3))\n",
      output: "4 4 5",
    },
    // 試試看：題型照 APCS 程式識讀的官方分類；code 是題目上的程式片段，program 是驗算用的完整程式（四種語言都實跑，印出 output）
    tryit: [
      {
        kind: "程式運行追蹤",
        prompt: "現在每分鐘送走 3。新找到的路線有三段，還能過的量放在 left 裡：2、2、1。下面這段程式印出什麼？",
        code: {
          c: "int left[] = {2, 2, 1};\nint push = left[0];\nfor (int k = 1; k < 3; k++) {\n    if (left[k] < push) {\n        push = left[k];\n    }\n}\nint total = 3 + push;\nprintf(\"%d\\n\", total);",
          cpp: "int left[] = {2, 2, 1};\nint push = left[0];\nfor (int k = 1; k < 3; k++) {\n    if (left[k] < push) {\n        push = left[k];\n    }\n}\nint total = 3 + push;\nstd::cout << total << \"\\n\";",
          java: "int[] left = {2, 2, 1};\nint push = left[0];\nfor (int k = 1; k < 3; k++) {\n    if (left[k] < push) {\n        push = left[k];\n    }\n}\nint total = 3 + push;\nSystem.out.println(total);",
          python: "left = [2, 2, 1]\npush = left[0]\nfor k in range(1, 3):\n    if left[k] < push:\n        push = left[k]\ntotal = 3 + push\nprint(total)",
        },
        options: ["3", "4", "5", "8"],
        answer: 1,
        why: "一條路線能多送多少，看的是最少的那一段：2、2、1 裡最少的是 1，所以 push 是 1，一共 3 + 1 = 4。5 是加了最多的那一段，可是只有 1 個空位的那一段過不去；8 是把三段全部加起來；3 是以為有一段只剩 1 就不能再送。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int left[] = {2, 2, 1};\n    int push = left[0];\n    for (int k = 1; k < 3; k++) {\n        if (left[k] < push) {\n            push = left[k];\n        }\n    }\n    int total = 3 + push;\n    printf(\"%d\\n\", total);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int left[] = {2, 2, 1};\n    int push = left[0];\n    for (int k = 1; k < 3; k++) {\n        if (left[k] < push) {\n            push = left[k];\n        }\n    }\n    int total = 3 + push;\n    std::cout << total << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int[] left = {2, 2, 1};\n        int push = left[0];\n        for (int k = 1; k < 3; k++) {\n            if (left[k] < push) {\n                push = left[k];\n            }\n        }\n        int total = 3 + push;\n        System.out.println(total);\n    }\n}\n",
          python: "left = [2, 2, 1]\npush = left[0]\nfor k in range(1, 3):\n    if left[k] < push:\n        push = left[k]\ntotal = 3 + push\nprint(total)\n",
        },
        output: "4",
      },
      {
        kind: "程式填空",
        prompt: "room[u][v] 是 u 到 v 還能過的量。沿著 0→1→2→3 這條路線（path）送兩次，每次送 1。要記下反方向可以退回的量，____ 要填什麼？",
        code: {
          c: "for (int round = 0; round < 2; round++) {\n    for (int k = 0; k < 3; k++) {\n        int u = path[k];\n        int v = path[k + 1];\n        room[u][v] = room[u][v] - 1;\n        room[v][u] = ____;\n    }\n}\nprintf(\"%d %d\\n\", room[1][2], room[2][1]);",
          cpp: "for (int round = 0; round < 2; round++) {\n    for (int k = 0; k < 3; k++) {\n        int u = path[k];\n        int v = path[k + 1];\n        room[u][v] = room[u][v] - 1;\n        room[v][u] = ____;\n    }\n}\nstd::cout << room[1][2] << \" \" << room[2][1] << \"\\n\";",
          java: "for (int round = 0; round < 2; round++) {\n    for (int k = 0; k < 3; k++) {\n        int u = path[k];\n        int v = path[k + 1];\n        room[u][v] = room[u][v] - 1;\n        room[v][u] = ____;\n    }\n}\nSystem.out.println(room[1][2] + \" \" + room[2][1]);",
          python: "for round in range(2):\n    for k in range(3):\n        u = path[k]\n        v = path[k + 1]\n        room[u][v] = room[u][v] - 1\n        room[v][u] = ____\nprint(room[1][2], room[2][1])",
        },
        options: ["0", "1", "room[v][u] - 1", "room[v][u] + 1"],
        answer: 3,
        why: "每送 1，往前的空位少 1，反方向可以退回的量多 1，所以是 room[v][u] + 1。送兩次以後 1→2 剩 0、2→1 可以退 2，印出 0 2。填 1 只記得最後一次，印 0 1，少算了一次；填 0 等於沒有記，之後排錯了也沒辦法改；填 room[v][u] - 1 方向反了，會變成 −2。",
        // 驗算用的程式把空格 ____ 當成一個變數，前一行填進正解
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int room[4][4] = {{0, 3, 2, 0}, {0, 0, 2, 2}, {0, 0, 0, 2}, {0, 0, 0, 0}};\n    int path[] = {0, 1, 2, 3};\n    for (int round = 0; round < 2; round++) {\n        for (int k = 0; k < 3; k++) {\n            int u = path[k];\n            int v = path[k + 1];\n            room[u][v] = room[u][v] - 1;\n            int ____ = room[v][u] + 1;\n            room[v][u] = ____;\n        }\n    }\n    printf(\"%d %d\\n\", room[1][2], room[2][1]);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int room[4][4] = {{0, 3, 2, 0}, {0, 0, 2, 2}, {0, 0, 0, 2}, {0, 0, 0, 0}};\n    int path[] = {0, 1, 2, 3};\n    for (int round = 0; round < 2; round++) {\n        for (int k = 0; k < 3; k++) {\n            int u = path[k];\n            int v = path[k + 1];\n            room[u][v] = room[u][v] - 1;\n            int ____ = room[v][u] + 1;\n            room[v][u] = ____;\n        }\n    }\n    std::cout << room[1][2] << \" \" << room[2][1] << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int[][] room = {{0, 3, 2, 0}, {0, 0, 2, 2}, {0, 0, 0, 2}, {0, 0, 0, 0}};\n        int[] path = {0, 1, 2, 3};\n        for (int round = 0; round < 2; round++) {\n            for (int k = 0; k < 3; k++) {\n                int u = path[k];\n                int v = path[k + 1];\n                room[u][v] = room[u][v] - 1;\n                int ____ = room[v][u] + 1;\n                room[v][u] = ____;\n            }\n        }\n        System.out.println(room[1][2] + \" \" + room[2][1]);\n    }\n}\n",
          python: "room = [[0, 3, 2, 0], [0, 0, 2, 2], [0, 0, 0, 2], [0, 0, 0, 0]]\npath = [0, 1, 2, 3]\nfor round in range(2):\n    for k in range(3):\n        u = path[k]\n        v = path[k + 1]\n        room[u][v] = room[u][v] - 1\n        ____ = room[v][u] + 1\n        room[v][u] = ____\nprint(room[1][2], room[2][1])\n",
        },
        output: "0 2",
      },
      {
        kind: "解析計算邏輯",
        prompt: "五條路的起點、終點、寬度放在 src、dst、width；點的編號是 0 場館、1 甲、2 乙、3 車站。inside 標出被圍起來的點。下面這段程式印出什麼？",
        code: {
          c: "int src[] = {0, 0, 1, 1, 2};\nint dst[] = {1, 2, 2, 3, 3};\nint width[] = {3, 2, 2, 2, 2};\nint inside[] = {1, 1, 0, 0};\nint total = 0;\nfor (int k = 0; k < 5; k++) {\n    if (inside[src[k]] == 1 && inside[dst[k]] == 0) {\n        total += width[k];\n    }\n}\nprintf(\"%d\\n\", total);",
          cpp: "int src[] = {0, 0, 1, 1, 2};\nint dst[] = {1, 2, 2, 3, 3};\nint width[] = {3, 2, 2, 2, 2};\nint inside[] = {1, 1, 0, 0};\nint total = 0;\nfor (int k = 0; k < 5; k++) {\n    if (inside[src[k]] == 1 && inside[dst[k]] == 0) {\n        total += width[k];\n    }\n}\nstd::cout << total << \"\\n\";",
          java: "int[] src = {0, 0, 1, 1, 2};\nint[] dst = {1, 2, 2, 3, 3};\nint[] width = {3, 2, 2, 2, 2};\nint[] inside = {1, 1, 0, 0};\nint total = 0;\nfor (int k = 0; k < 5; k++) {\n    if (inside[src[k]] == 1 && inside[dst[k]] == 0) {\n        total += width[k];\n    }\n}\nSystem.out.println(total);",
          python: "src = [0, 0, 1, 1, 2]\ndst = [1, 2, 2, 3, 3]\nwidth = [3, 2, 2, 2, 2]\ninside = [1, 1, 0, 0]\ntotal = 0\nfor k in range(5):\n    if inside[src[k]] == 1 and inside[dst[k]] == 0:\n        total += width[k]\nprint(total)",
        },
        options: ["4", "5", "6", "11"],
        answer: 2,
        why: "它算的是一種圍法的寬度：圍住場館和甲，只加從圈裡通到圈外的路，場館→乙 2、甲→乙 2、甲→車站 2，一共 6。場館→甲兩頭都在圈裡，不算。11 是五條路全部加起來；5 是只圍場館的寬度；4 是所有圍法裡最小的，也就是最大流，可是這段程式只算了其中一種圍法。",
        program: {
          c: "#include <stdio.h>\nint main(void) {\n    int src[] = {0, 0, 1, 1, 2};\n    int dst[] = {1, 2, 2, 3, 3};\n    int width[] = {3, 2, 2, 2, 2};\n    int inside[] = {1, 1, 0, 0};\n    int total = 0;\n    for (int k = 0; k < 5; k++) {\n        if (inside[src[k]] == 1 && inside[dst[k]] == 0) {\n            total += width[k];\n        }\n    }\n    printf(\"%d\\n\", total);\n    return 0;\n}\n",
          cpp: "#include <iostream>\nint main() {\n    int src[] = {0, 0, 1, 1, 2};\n    int dst[] = {1, 2, 2, 3, 3};\n    int width[] = {3, 2, 2, 2, 2};\n    int inside[] = {1, 1, 0, 0};\n    int total = 0;\n    for (int k = 0; k < 5; k++) {\n        if (inside[src[k]] == 1 && inside[dst[k]] == 0) {\n            total += width[k];\n        }\n    }\n    std::cout << total << \"\\n\";\n}\n",
          java: "public class Main {\n    public static void main(String[] args) {\n        int[] src = {0, 0, 1, 1, 2};\n        int[] dst = {1, 2, 2, 3, 3};\n        int[] width = {3, 2, 2, 2, 2};\n        int[] inside = {1, 1, 0, 0};\n        int total = 0;\n        for (int k = 0; k < 5; k++) {\n            if (inside[src[k]] == 1 && inside[dst[k]] == 0) {\n                total += width[k];\n            }\n        }\n        System.out.println(total);\n    }\n}\n",
          python: "src = [0, 0, 1, 1, 2]\ndst = [1, 2, 2, 3, 3]\nwidth = [3, 2, 2, 2, 2]\ninside = [1, 1, 0, 0]\ntotal = 0\nfor k in range(5):\n    if inside[src[k]] == 1 and inside[dst[k]] == 0:\n        total += width[k]\nprint(total)\n",
        },
        output: "6",
      },
    ],
    // 沙盒：一條一條找路線，或是拓寬一條路（只能選一條）再找找看
    sandbox: {
      ops: [{ op: 'path', label: '找一條路線' }, { op: 'widenSA', label: '拓寬 場館→甲' }, { op: 'widenBT', label: '拓寬 乙→車站' }],
      errors: { budget: '預算只夠拓寬一條路。按「重來」可以換一條試試看' },
      init() { return { caps: EDGES.map(e => e.cap), flow: EDGES.map(() => 0), last: null, stuck: null, widened: null, error: null }; },
      apply(s, op) {
        if (op !== 'path') {
          if (s.widened !== null) return { ...s, error: 'budget' };
          const caps = s.caps.map((cap, k) => (k === WIDEN[op] ? cap + 1 : cap));
          return { ...s, caps, last: null, stuck: null, widened: WIDEN[op], error: null };
        }
        const path = findPath(s.caps, s.flow);
        if (!path) return { ...s, last: null, stuck: cutOf(s.caps, s.flow), error: null };
        const { flow, amount } = push(s.flow, path);
        return { ...s, flow, last: { path, amount }, stuck: null, error: null };
      },
      label(op, s) {
        const total = sent(s.flow);
        if (op !== 'path') return `${roadName(s.widened)}從 ${s.caps[s.widened] - 1} 拓寬成 ${s.caps[s.widened]}。再按「找一條路線」看看有沒有多送`;
        if (s.stuck) return `找不到路線了。${s.stuck.cut.map(roadName).join('、')}都滿了，寬度 ${s.stuck.cut.map(k => s.caps[k]).join(' + ')} = ${total}，就是上限`;
        const steps = s.last.path.map(m => (m.back ? `退回${roadName(m.edge)}的 ${s.last.amount}` : roadName(m.edge)));
        return `${steps.join('、')}：多送 ${s.last.amount}，一共 ${total}`;
      },
      maxFlow, cutWidth, findPath, edges: EDGES,
    },
    // 四個點、五條路：每條路旁邊寫「現在走的量／寬度」，這一步動到的上黃色、線加粗；找不到路線的時候，從場館走不到的點留白，隔開兩邊的路上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const svg = svgEl(320, 214), rc = rough.svg(svg);
      const at = { S: [42, 104], A: [160, 40], B: [160, 168], T: [278, 104] };
      const tagAt = [[84, 60], [84, 148], [186, 104], [236, 60], [236, 148]];
      const base = { stroke: INK, roughness: 0.9, fillStyle: 'solid' };
      const text = (x, y, t, size = 12, muted = false) => { const node = svgText(svg, x, y, t, size); if (muted) node.setAttribute('fill', '#57606a'); };
      const touched = new Set(s.last ? s.last.path.map(m => m.edge) : []);
      const cut = new Set(s.stuck ? s.stuck.cut : []);
      EDGES.forEach((e, k) => {
        const [x1, y1] = at[e.from], [x2, y2] = at[e.to];
        const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len;
        const gap = Math.min(26 / Math.abs(ux || 1e-9), 15 / Math.abs(uy || 1e-9)) + 2;   // 線從點的框外面開始畫
        const ax = x1 + ux * gap, ay = y1 + uy * gap, bx = x2 - ux * gap, by = y2 - uy * gap;
        svg.append(rc.line(ax, ay, bx, by, { ...base, strokeWidth: touched.has(k) ? 2.8 : 1.3, seed: 10 + k }));
        svg.append(rc.polygon([[bx, by], [bx - ux * 9 - uy * 4.5, by - uy * 9 + ux * 4.5], [bx - ux * 9 + uy * 4.5, by - uy * 9 - ux * 4.5]], { ...base, strokeWidth: 1, fill: INK, seed: 20 + k }));
      });
      EDGES.forEach((e, k) => {
        const [x, y] = tagAt[k];
        const fill = touched.has(k) || cut.has(k) || s.widened === k && !s.last && !s.stuck ? NEW : s.flow[k] ? FILL : '#fff';
        svg.append(rc.rectangle(x - 19, y - 11, 38, 22, { ...base, strokeWidth: 1.2, fill, seed: 30 + k }));
        text(x, y, `${s.flow[k]}/${s.caps[k]}`, 13);
      });
      for (const id of Object.keys(at)) {
        const [x, y] = at[id];
        const fill = s.stuck && !s.stuck.reach.includes(id) ? '#fff' : FILL;
        svg.append(rc.rectangle(x - 26, y - 15, 52, 30, { ...base, strokeWidth: 1.4, fill, seed: 40 + id.charCodeAt(0) }));
        text(x, y, NAMES[id], 14);
      }
      text(160, 204, s.stuck ? `每分鐘最多送走 ${sent(s.flow)}（單位：百人）` : `現在每分鐘送走 ${sent(s.flow)}（單位：百人）`, 12, true);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('algorithms', 'max_flow', page);
})(typeof window !== 'undefined' ? window : globalThis);
