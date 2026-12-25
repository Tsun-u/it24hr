// classroom/ai_intro/a_star.js — 人工智慧概論小教室「啟發式與 A* 搜尋」這一頁：講義內容、同一張格子地圖有沒有估計各看幾格的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 地圖：S 起點、G 目標、# 牆；路長是走幾格
  const MAP = ['.......', '...#...', '..S#..G', '...#...', '.......'];
  const ROWS = MAP.length, COLS = MAP[0].length;
  const find = (mark) => { const r = MAP.findIndex(line => line.includes(mark)); return [r, MAP[r].indexOf(mark)]; };
  const START = find('S'), GOAL = find('G');
  const key = ([r, c]) => r * COLS + c;
  // 估計：假裝沒有牆，直的橫的一共還要走幾格
  const estimate = ([r, c]) => Math.abs(r - GOAL[0]) + Math.abs(c - GOAL[1]);
  const STEPS = [[-1, 0], [0, 1], [1, 0], [0, -1]];   // 上、右、下、左

  const begin = (guided, op) => ({ guided, cost: { [key(START)]: 0 }, from: {}, waiting: [START], looked: [], path: [], last: { op }, error: null });
  const score = (s, cell) => s.cost[key(cell)] + (s.guided ? estimate(cell) : 0);
  // 展開一格：從等著看的裡面挑分數最小的（一樣小就挑估計比較近的，再一樣就挑先放進來的）
  function expand(s) {
    const rank = (cell) => [score(s, cell), s.guided ? estimate(cell) : 0];
    const best = s.waiting.reduce((a, b) => { const x = rank(a), y = rank(b); return y[0] < x[0] || (y[0] === x[0] && y[1] < x[1]) ? b : a; });
    const looked = [...s.looked, best], waiting = s.waiting.filter(cell => cell !== best);
    if (key(best) === key(GOAL)) {
      const path = [best];
      while (key(path[0]) !== key(START)) path.unshift(s.from[key(path[0])]);
      return { ...s, looked, waiting, path };
    }
    const cost = { ...s.cost }, from = { ...s.from };
    for (const [dr, dc] of STEPS) {
      const next = [best[0] + dr, best[1] + dc];
      if (!MAP[next[0]] || !MAP[next[0]][next[1]] || MAP[next[0]][next[1]] === '#' || key(next) in cost) continue;
      cost[key(next)] = cost[key(best)] + 1; from[key(next)] = best; waiting.push(next);
    }
    return { ...s, looked, waiting, cost, from };
  }

  const page = {
    definition: 'A* 搜尋（A* search）是一種找最短路徑的方法：每一步都先看「已經走的距離，加上大概還剩多少」最小的那個地方。',
    analogy: '從台北開車去高雄。有一種找路的方法，是從台北往四面八方一圈一圈找出去，連基隆和宜蘭的路都先算過一遍，最後一定找得到最近的路。換成你看著地圖，你會這樣找嗎？',
    review: [
      '你走到一半，手上有兩個路口可以繼續看。甲已經走了 2 公里，看地圖離目標大概還有 3 公里；乙只走了 1 公里，離目標大概還有 6 公里。你會先看哪一個？',
      { text: '只看已經走多遠的話，要先看乙，因為 1 比 2 小。最短路徑那一頁的方法就是這樣排的。可是你看了地圖，知道乙是往反方向走，心裡早就選了甲。電腦手上的數字沒有把「你看地圖的那一眼」放進去。', see: 'ds/shortest_path' },
      { quote: '把已經走的距離，加上「大概還有多遠」的估計，先看加起來最小的。' },
    ],
    summary: '你不會先去算基隆的路，因為你看得出高雄在南邊。A* 做的就是把這一眼變成數字，加進去一起比。只要這個估計從來不會說得比真的還遠，找到的就保證是最短的路。下次碰到可能多到看不完的問題，先問自己：有沒有一個隨手就能算、又不會高估的「大概還差多少」？',
    frames: ['run', 'swap', 'expand', 'expand', 'expand', 'run'],
    uses: [
      '地圖找路：直線距離一定不會比開車的路長，正好拿來當「大概還有多遠」。',
      '遊戲裡的角色：你點一下地圖，它要馬上繞過牆壁走過去，慢一點你就感覺得到。',
      { text: '推盤拼圖：數一數有幾塊不在該在的位置，每一塊至少還要推一次，所以這個數字不會高估。', see: 'state_space' },
      '工廠的機械手臂：規劃每個關節要怎麼轉才不會撞到東西，角度的組合非常多，沒有方向地找會來不及。',
    ],
    concept: [
      '搜尋的時候，手上會有一份「等著看」的清單。先看哪一個，要給每個地方一個分數。A* 的分數是 f = g + h：g 是從起點走到這裡已經花了多少，h 是從這裡到目標大概還要多少，每次都拿 f 最小的出來看。',
      'h 這種不保證準、但是很好算的估計，叫啟發式（heuristic）。在只能走直的和橫的格子地圖上，可以假裝沒有牆，數還差幾列、幾行。有用到這種額外資訊的搜尋叫有資訊的搜尋（informed search，也叫啟發式搜尋），沒有的叫無資訊的搜尋（uninformed search）。',
      { text: '把 h 全部當成 0，A* 就變回只看已經走多遠的方法，叫 uniform-cost search，意思是先看目前花費最少的，想法跟 Dijkstra 演算法一樣。它也找得到最短的路，只是看的地方多很多。', see: 'ds/shortest_path' },
      '估計要守一條規矩：不可以高估，也就是 h 不能比真正剩下的距離還大。守住這一條的估計叫 admissible heuristic。它的好處是，還沒看的地方分數只會被低估，所以當目標被拿出來看的時候，別的地方就算照最好的情況算，也不會更短了。',
      '在不高估的範圍裡，估計越接近真的，要看的地方就越少。估計剛好等於真正的距離，就會直直走到目標；估計全部是 0，就跟沒有估計一樣。寫 A* 最花腦筋的，就是想出一個又準又好算的 h。',
    ],
    traps: [
      { wrong: '估計越大，找得越快，所以把 h 放大比較好', right: '高估會讓電腦提早放棄其實比較短的路。有些遊戲會故意放大一點換速度，但那樣就不保證是最短的了。' },
      { wrong: '用了 A*，就不會走冤枉路', right: '牆壁會騙過估計。沙盒裡它也會先往牆那邊看，發現過不去才繞開，只是看的格子比較少。' },
      { wrong: '每次都看離目標最近的那一格就好，不用管已經走了多遠', right: '那是另一種方法，叫貪婪最佳優先搜尋（greedy best-first search），跑得快，但是可能繞遠路。少了 g，就忘了自己已經走了多少。' },
      { wrong: 'A* 跟廣度優先搜尋是完全不同的東西', right: '做的事一樣，都是從清單拿一個出來展開，差在拿的順序。每一步的花費都是 1，h 又都是 0 的時候，兩個看起來一模一樣。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define ROWS 5
#define COLS 7
const char *grid[ROWS] = {".......", "...#...", "..S#..G", "...#...", "......."};
const int goal_row = 2, goal_col = 6;

typedef struct { int f, h, order, row, col; } Item;

/* 分數小的先；一樣小就看估計近的，再一樣就看先放進來的 */
int compare(const void *x, const void *y) {
    const Item *a = x, *b = y;
    if (a->f != b->f) return a->f - b->f;
    if (a->h != b->h) return a->h - b->h;
    return a->order - b->order;
}

void search(const char *name, int use_estimate) {
    int cost[ROWS][COLS];
    memset(cost, -1, sizeof cost);          /* -1 是還沒發現的格子 */
    Item waiting[ROWS * COLS];
    int count = 0, order = 0, looked = 0;
    cost[2][2] = 0;
    waiting[count++] = (Item){0, 0, order++, 2, 2};
    while (count > 0) {
        qsort(waiting, count, sizeof(Item), compare);   /* C 沒有內建的優先佇列，每次排序再拿第一個 */
        Item now = waiting[0];
        waiting[0] = waiting[--count];
        looked++;
        if (now.row == goal_row && now.col == goal_col) break;
        const int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
        for (int k = 0; k < 4; k++) {
            int r = now.row + dr[k], c = now.col + dc[k];
            if (r < 0 || r >= ROWS || c < 0 || c >= COLS || grid[r][c] == '#' || cost[r][c] != -1) continue;
            cost[r][c] = cost[now.row][now.col] + 1;
            int h = use_estimate ? abs(r - goal_row) + abs(c - goal_col) : 0;
            waiting[count++] = (Item){cost[r][c] + h, h, order++, r, c};
        }
    }
    printf("%s: %d steps, %d cells looked at\\n", name, cost[goal_row][goal_col], looked);
}

int main(void) {
    search("no estimate", 0);
    search("A*", 1);
    return 0;
}
`,
        handmade: `#include <stdio.h>
#include <stdlib.h>

#define ROWS 5
#define COLS 7
const char *grid[ROWS] = {".......", "...#...", "..S#..G", "...#...", "......."};
const int goal_row = 2, goal_col = 6;

/* 不用優先佇列：每次把整張地圖掃一遍，挑等著看的格子裡分數最小的 */
void search(const char *name, int use_estimate) {
    int cost[ROWS][COLS], order[ROWS][COLS], done[ROWS][COLS] = {0};
    for (int r = 0; r < ROWS; r++) for (int c = 0; c < COLS; c++) cost[r][c] = -1;
    int next_order = 0, looked = 0;
    cost[2][2] = 0;
    order[2][2] = next_order++;
    while (1) {
        int row = -1, col = -1, best_f = 0, best_h = 0;
        for (int r = 0; r < ROWS; r++) {
            for (int c = 0; c < COLS; c++) {
                if (cost[r][c] == -1 || done[r][c]) continue;
                int h = use_estimate ? abs(r - goal_row) + abs(c - goal_col) : 0, f = cost[r][c] + h;
                if (row == -1 || f < best_f || (f == best_f && (h < best_h || (h == best_h && order[r][c] < order[row][col])))) {
                    row = r; col = c; best_f = f; best_h = h;
                }
            }
        }
        done[row][col] = 1;
        looked++;
        if (row == goal_row && col == goal_col) break;
        const int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
        for (int k = 0; k < 4; k++) {
            int r = row + dr[k], c = col + dc[k];
            if (r < 0 || r >= ROWS || c < 0 || c >= COLS || grid[r][c] == '#' || cost[r][c] != -1) continue;
            cost[r][c] = cost[row][col] + 1;
            order[r][c] = next_order++;
        }
    }
    printf("%s: %d steps, %d cells looked at\\n", name, cost[goal_row][goal_col], looked);
}

int main(void) {
    search("no estimate", 0);
    search("A*", 1);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <cstdlib>
#include <functional>
#include <iostream>
#include <queue>
#include <string>
#include <tuple>
#include <vector>

const std::vector<std::string> grid = {".......", "...#...", "..S#..G", "...#...", "......."};
const int rows = 5, cols = 7, goal_row = 2, goal_col = 6;

void search(const std::string &name, bool use_estimate) {
    std::vector<std::vector<int>> cost(rows, std::vector<int>(cols, -1));  // -1 是還沒發現的格子
    using Item = std::tuple<int, int, int, int, int>;  // 分數、估計、放進來的順序、列、行
    std::priority_queue<Item, std::vector<Item>, std::greater<Item>> waiting;
    int order = 0, looked = 0;
    cost[2][2] = 0;
    waiting.push({0, 0, order++, 2, 2});
    while (!waiting.empty()) {
        auto [f, h, id, row, col] = waiting.top();
        waiting.pop();
        looked++;
        if (row == goal_row && col == goal_col) break;
        const int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
        for (int k = 0; k < 4; k++) {
            int r = row + dr[k], c = col + dc[k];
            if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] == '#' || cost[r][c] != -1) continue;
            cost[r][c] = cost[row][col] + 1;
            int guess = use_estimate ? std::abs(r - goal_row) + std::abs(c - goal_col) : 0;
            waiting.push({cost[r][c] + guess, guess, order++, r, c});
        }
    }
    std::cout << name << ": " << cost[goal_row][goal_col] << " steps, " << looked << " cells looked at\\n";
}

int main() {
    search("no estimate", false);
    search("A*", true);
}
`,
        handmade: `#include <cstdlib>
#include <iostream>
#include <string>

const std::string grid[] = {".......", "...#...", "..S#..G", "...#...", "......."};
const int rows = 5, cols = 7, goal_row = 2, goal_col = 6;

// 不用優先佇列：每次把整張地圖掃一遍，挑等著看的格子裡分數最小的
void search(const std::string &name, bool use_estimate) {
    int cost[rows][cols], order[rows][cols] = {}, next_order = 0, looked = 0;
    bool done[rows][cols] = {};
    for (auto &line : cost) for (int &cell : line) cell = -1;
    cost[2][2] = 0;
    order[2][2] = next_order++;
    while (true) {
        int row = -1, col = -1, best_f = 0, best_h = 0;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                if (cost[r][c] == -1 || done[r][c]) continue;
                int h = use_estimate ? std::abs(r - goal_row) + std::abs(c - goal_col) : 0, f = cost[r][c] + h;
                bool better = row == -1 || f < best_f || (f == best_f && (h < best_h || (h == best_h && order[r][c] < order[row][col])));
                if (better) { row = r; col = c; best_f = f; best_h = h; }
            }
        }
        done[row][col] = true;
        looked++;
        if (row == goal_row && col == goal_col) break;
        const int dr[] = {-1, 0, 1, 0}, dc[] = {0, 1, 0, -1};
        for (int k = 0; k < 4; k++) {
            int r = row + dr[k], c = col + dc[k];
            if (r < 0 || r >= rows || c < 0 || c >= cols || grid[r][c] == '#' || cost[r][c] != -1) continue;
            cost[r][c] = cost[row][col] + 1;
            order[r][c] = next_order++;
        }
    }
    std::cout << name << ": " << cost[goal_row][goal_col] << " steps, " << looked << " cells looked at\\n";
}

int main() {
    search("no estimate", false);
    search("A*", true);
}
`,
      },
      java: {
        builtin: `import java.util.Arrays;
import java.util.Comparator;
import java.util.PriorityQueue;

public class Main {
    static final String[] GRID = {".......", "...#...", "..S#..G", "...#...", "......."};
    static final int ROWS = 5, COLS = 7, GOAL_ROW = 2, GOAL_COL = 6;

    static void search(String name, boolean useEstimate) {
        int[][] cost = new int[ROWS][COLS];
        for (int[] line : cost) Arrays.fill(line, -1);  // -1 是還沒發現的格子
        // 每一項是：分數、估計、放進來的順序、列、行
        PriorityQueue<int[]> waiting = new PriorityQueue<>(
            Comparator.<int[]>comparingInt(a -> a[0]).thenComparingInt(a -> a[1]).thenComparingInt(a -> a[2]));
        int order = 0, looked = 0;
        cost[2][2] = 0;
        waiting.add(new int[] {0, 0, order++, 2, 2});
        while (!waiting.isEmpty()) {
            int[] now = waiting.remove();
            int row = now[3], col = now[4];
            looked++;
            if (row == GOAL_ROW && col == GOAL_COL) break;
            int[] dr = {-1, 0, 1, 0}, dc = {0, 1, 0, -1};
            for (int k = 0; k < 4; k++) {
                int r = row + dr[k], c = col + dc[k];
                if (r < 0 || r >= ROWS || c < 0 || c >= COLS || GRID[r].charAt(c) == '#' || cost[r][c] != -1) continue;
                cost[r][c] = cost[row][col] + 1;
                int h = useEstimate ? Math.abs(r - GOAL_ROW) + Math.abs(c - GOAL_COL) : 0;
                waiting.add(new int[] {cost[r][c] + h, h, order++, r, c});
            }
        }
        System.out.println(name + ": " + cost[GOAL_ROW][GOAL_COL] + " steps, " + looked + " cells looked at");
    }

    public static void main(String[] args) {
        search("no estimate", false);
        search("A*", true);
    }
}
`,
        handmade: `import java.util.Arrays;

public class Main {
    static final String[] GRID = {".......", "...#...", "..S#..G", "...#...", "......."};
    static final int ROWS = 5, COLS = 7, GOAL_ROW = 2, GOAL_COL = 6;

    // 不用優先佇列：每次把整張地圖掃一遍，挑等著看的格子裡分數最小的
    static void search(String name, boolean useEstimate) {
        int[][] cost = new int[ROWS][COLS], order = new int[ROWS][COLS];
        boolean[][] done = new boolean[ROWS][COLS];
        for (int[] line : cost) Arrays.fill(line, -1);
        int nextOrder = 0, looked = 0;
        cost[2][2] = 0;
        order[2][2] = nextOrder++;
        while (true) {
            int row = -1, col = -1, bestF = 0, bestH = 0;
            for (int r = 0; r < ROWS; r++) {
                for (int c = 0; c < COLS; c++) {
                    if (cost[r][c] == -1 || done[r][c]) continue;
                    int h = useEstimate ? Math.abs(r - GOAL_ROW) + Math.abs(c - GOAL_COL) : 0, f = cost[r][c] + h;
                    boolean better = row == -1 || f < bestF || (f == bestF && (h < bestH || (h == bestH && order[r][c] < order[row][col])));
                    if (better) { row = r; col = c; bestF = f; bestH = h; }
                }
            }
            done[row][col] = true;
            looked++;
            if (row == GOAL_ROW && col == GOAL_COL) break;
            int[] dr = {-1, 0, 1, 0}, dc = {0, 1, 0, -1};
            for (int k = 0; k < 4; k++) {
                int r = row + dr[k], c = col + dc[k];
                if (r < 0 || r >= ROWS || c < 0 || c >= COLS || GRID[r].charAt(c) == '#' || cost[r][c] != -1) continue;
                cost[r][c] = cost[row][col] + 1;
                order[r][c] = nextOrder++;
            }
        }
        System.out.println(name + ": " + cost[GOAL_ROW][GOAL_COL] + " steps, " + looked + " cells looked at");
    }

    public static void main(String[] args) {
        search("no estimate", false);
        search("A*", true);
    }
}
`,
      },
      python: {
        builtin: `import heapq

GRID = [".......", "...#...", "..S#..G", "...#...", "......."]
START, GOAL = (2, 2), (2, 6)


def search(name, use_estimate):
    cost = {START: 0}                 # 發現過的格子，和走到那裡幾步
    waiting = [(0, 0, 0, START)]      # 分數、估計、放進來的順序、格子
    order, looked = 1, 0
    while waiting:
        _, _, _, (row, col) = heapq.heappop(waiting)
        looked += 1
        if (row, col) == GOAL:
            break
        for r, c in ((row - 1, col), (row, col + 1), (row + 1, col), (row, col - 1)):
            if not (0 <= r < len(GRID) and 0 <= c < len(GRID[0])):
                continue
            if GRID[r][c] == "#" or (r, c) in cost:
                continue
            cost[(r, c)] = cost[(row, col)] + 1
            h = abs(r - GOAL[0]) + abs(c - GOAL[1]) if use_estimate else 0
            heapq.heappush(waiting, (cost[(r, c)] + h, h, order, (r, c)))
            order += 1
    print(f"{name}: {cost[GOAL]} steps, {looked} cells looked at")


search("no estimate", False)
search("A*", True)
`,
        handmade: `GRID = [".......", "...#...", "..S#..G", "...#...", "......."]
START, GOAL = (2, 2), (2, 6)


def search(name, use_estimate):
    """不用 heapq：每次把等著看的格子從頭看一遍，挑分數最小的"""
    cost = {START: 0}
    waiting = [START]
    looked = 0
    while waiting:
        best, best_rank = None, None
        for cell in waiting:
            h = abs(cell[0] - GOAL[0]) + abs(cell[1] - GOAL[1]) if use_estimate else 0
            rank = (cost[cell] + h, h)
            if best is None or rank < best_rank:  # 一樣小的時候，留著先放進來的
                best, best_rank = cell, rank
        waiting.remove(best)
        looked += 1
        if best == GOAL:
            break
        row, col = best
        for r, c in ((row - 1, col), (row, col + 1), (row + 1, col), (row, col - 1)):
            if not (0 <= r < len(GRID) and 0 <= c < len(GRID[0])):
                continue
            if GRID[r][c] == "#" or (r, c) in cost:
                continue
            cost[(r, c)] = cost[best] + 1
            waiting.append((r, c))
    print(f"{name}: {cost[GOAL]} steps, {looked} cells looked at")


search("no estimate", False)
search("A*", True)
`,
      },
      output: 'no estimate: 8 steps, 32 cells looked at\nA*: 8 steps, 11 cells looked at',
    },
    complexity: [
      ['每個狀態有 b 種動作、答案在第 d 步，最壞的情況', 'O(b^d)'],
      ['估計剛好等於真正剩下的距離', 'O(d)'],
    ],
    tryit: [
      { prompt: '四個路口等著看。照 A* 的算法，先看哪一個？', extends: 'review',
        options: ['甲：已經走 4，估計還有 5', '乙：已經走 3，估計還有 7', '丙：已經走 6，估計還有 2', '丁：已經走 1，估計還有 9'],
        answer: 2,
        why: ['4 + 5 = 9，比丙多 1。', '3 + 7 = 10。已經走得少，但是離目標還遠。', '6 + 2 = 8，四個裡最小。雖然走最多，卻最有希望。', '1 + 9 = 10。只看已經走多遠會選它，那就是沒有估計的做法。'] },
      { prompt: '要替台灣的公路找最短路徑，哪一個拿來當「大概還有多遠」不會高估？',
        options: ['兩地之間的直線距離', '直線距離乘以 2', '上次開車的里程', '隨便填 500 公里'],
        answer: 0,
        why: ['任何一條路都不會比直線短，所以它不會高估。', '有些路很直，乘以 2 就可能比真正的路還長。', '上次可能繞了路，里程就會比最短的長。', '離目標只剩 10 公里的時候，500 就高估太多了。'] },
      { prompt: '把估計全部改成 0，A* 會怎樣？',
        options: ['找不到路', '還是找得到最短的路，只是看的地方變多', '找到的路會變長', '跑得更快'],
        answer: 1,
        why: ['路還是在那裡，只是少了方向感。', '0 不會高估，所以仍然保證最短；沒有估計幫忙挑，就變回一圈一圈往外找。', '會變長的是高估的時候，0 是低估。', '少算一個數字省不了多少，多看的那些格子花的時間更多。'] },
    ],
    extra: [
      '估計還有一個比較嚴的條件叫 consistent：走一步，估計最多只會減少那一步的距離。格子地圖數列數和行數的估計符合這個條件，所以每一格第一次被拿出來看的時候，走法就已經是最短的，不用再回頭改。只符合「不高估」、不符合這個條件的估計，程式就要允許把看過的格子重新打開。',
    ],
    // 沙盒：同一張地圖，「展開下一格」一次看一格、「走到找到為止」一口氣看完；「有／沒有估計」切換後從頭開始
    sandbox: {
      ops: [{ op: 'expand', label: '展開下一格' }, { op: 'run', label: '走到找到為止' }, { op: 'swap', label: '切換有沒有估計' }],
      hint: '同一張地圖找兩次，看哪一次看的格子比較少。現在沒有估計，先按「走到找到為止」，記住看了幾格，再按「切換有沒有估計」。',
      errors: { found: '已經找到了。按「切換有沒有估計」，同一張地圖再找一次。' },
      init() { return begin(false, null); },
      apply(s, op) {
        if (op === 'swap') return begin(!s.guided, op);
        if (s.path.length) return { ...s, last: { op }, error: 'found' };
        let next = expand(s);
        while (op === 'run' && !next.path.length) next = expand(next);
        return { ...next, last: { op }, error: null };
      },
      label(op, s) {
        if (op === 'swap') return s.guided ? '有估計：格子裡寫的是「已經走的＋大概還有的」\n先看最小的' : '沒有估計：格子裡寫的是已經走幾格\n先看最小的';
        const way = s.guided ? '有估計' : '沒有估計';
        if (s.path.length) return `${way}：找到了，走 ${s.path.length - 1} 格\n一共看了 ${s.looked.length} 格`;
        const now = s.looked.at(-1), g = s.cost[key(now)];
        return `看第 ${s.looked.length} 格，分數 ${s.guided ? `${g} + ${estimate(now)} = ${g + estimate(now)}` : g}\n等著看的有 ${s.waiting.length} 格`;
      },
    },
    // 格子地圖：看過的藍色、正在看的和最後那條路黃色、發現了還沒看的白色寫分數、牆塗黑
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const CELL = 44, W = COLS * CELL + 8, H = ROWS * CELL + 8;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const looked = new Set(s.looked.map(key)), path = new Set(s.path.map(key)), now = s.looked.length ? key(s.looked.at(-1)) : null;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const k = key([r, c]), x = 4 + c * CELL, y = 4 + r * CELL, wall = MAP[r][c] === '#';
        const lit = s.path.length ? path.has(k) : k === now;
        svg.append(rc.rectangle(x, y, CELL, CELL, { stroke: INK, strokeWidth: 1.4, roughness: 0.8, fill: wall ? '#4b5563' : lit ? NEW : looked.has(k) ? FILL : '#ffffff', fillStyle: 'solid', seed: 640 + k }));
        if (wall) continue;
        const mark = MAP[r][c] === 'S' ? '起點' : MAP[r][c] === 'G' ? '目標' : '';
        if (mark) svgText(svg, x + CELL / 2, y + (k in s.cost ? 12 : CELL / 2), mark, 12);
        if (k in s.cost) svgText(svg, x + CELL / 2, y + CELL / 2 + (mark ? 8 : 0), s.guided ? `${s.cost[k]}+${estimate([r, c])}` : `${s.cost[k]}`, 14);
      }
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'a_star', page);
})(typeof window !== 'undefined' ? window : globalThis);
