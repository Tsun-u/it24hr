// classroom/ai_intro/state_space.js — 人工智慧概論小教室「把問題變成狀態空間」這一頁：講義內容、2 × 2 推盤拼圖一個一個展開的沙盒、十二種盤面圍成一圈的圖（寫法見 classroom-handout skill）
(function (root) {
  // 盤面寫成四個字：左上、右上、左下、右下，_ 是空格
  const GOAL = '123_', SOLVABLE = '2_13', SWAPPED = '213_';
  // 空格在第幾格時，可以跟哪兩格交換（先左右、再上下）
  const NEXT = [[1, 2], [0, 3], [3, 0], [2, 1]];
  const push = (board, tile) => {
    const cells = [...board], blank = board.indexOf('_');
    [cells[blank], cells[tile]] = [cells[tile], cells[blank]];
    return cells.join('');
  };
  const neighbors = (board) => NEXT[board.indexOf('_')].map(tile => push(board, tile));
  // 每種盤面都剛好有兩種推法，所以走得到的盤面會圍成一圈；從 start 往其中一邊一直走，走回來就是整圈
  function ring(start) {
    const boards = [start];
    let next = neighbors(start)[0];
    while (next !== start) {
      const previous = boards.at(-1);
      boards.push(next);
      next = neighbors(next).find(board => board !== previous);
    }
    return boards;
  }
  const show = (board) => { const [a, b, c, d] = [...board].map(cell => (cell === '_' ? '□' : cell)); return `${a} ${b}／${c} ${d}`; };
  const from = (start, op) => ({ start, looked: [], waiting: [start], added: 0, found: false, last: { op }, error: null });

  // 圖上十二種盤面的位置：4 × 4 的格子只用外圍一圈，從左上角順時針排
  const SPOTS = [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [2, 3], [1, 3], [0, 3], [0, 2], [0, 1]];

  const page = {
    definition: '狀態空間（state space）是一個問題從現在的樣子出發，走得到的所有樣子，加上從一個樣子變到另一個樣子的每一步。',
    analogy: '推盤拼圖留著一個空格，讓你把數字方塊推來推去、推回順序。它摔到地上，方塊掉了出來，你把它們一塊一塊塞回去。推了半個小時，只剩最後兩塊顛倒，怎麼推都換不過來。是你還沒找到方法，還是真的沒救了？',
    review: [
      '我們先從最小的開始：兩格乘兩格，只有 1、2、3 三塊和一個空格，要排成上排 1 2、下排 3 和空格。如果現在上排是 2 和空格、下排是 1 3，你可以先在腦中推推看，最少要幾步？',
      '把 2 往右、1 往上、3 往左，三步就好了。那換成上排 2 1、下排 3 和空格呢？只有 1 和 2 顛倒，推了二十次還是沒好。你敢說它一定排不好嗎？推不出來，也可能只是還沒找到。',
      { quote: '把每一種盤面當成一個點，推一下當成一條線，問題就變成：從這個點，走不走得到那個點。' },
    ],
    summary: '真的沒救了，因為從那個盤面走得到的每一種樣子都看過，目標不在裡面。只能把方塊拆下來重裝。下次碰到一個難題，先問三件事：現在是什麼樣子、每一步可以做什麼、變成什麼樣子才算完成。講得清楚這三件事，它就是一張可以走的圖，電腦就能一個一個幫你看過去。',
    frames: ['expand', 'expand', 'expand', 'expand', 'expand', 'expand'],
    uses: [
      '地圖導航：你在哪個路口是狀態，往哪個方向開是動作，到家是目標。',
      '魔術方塊：一種花樣是一個狀態，轉一面是一個動作，六面都同色是目標。',
      '倉庫的搬貨機器人：每台機器人在哪一格、貨架在哪裡，合起來是一個狀態。同時搬的機器人越多，狀態就多得越快。',
      { text: '檢查程式會不會卡死：把程式可能走到的每一種狀態都看一遍，看會不會走到死結，也就是幾支程式互相等對方、誰也動不了。測試沒出事，跟全部看過確定不會出事，是兩回事。', see: 'os/deadlock' },
    ],
    concept: [
      '把問題交給電腦之前，先講清楚這幾件事：現在是什麼樣子，叫初始狀態（initial state）；每一步可以做什麼，叫動作（action）；做了之後會變成什麼樣子；以及變成什麼樣子才算完成，叫目標（goal）。推盤拼圖的狀態是整個盤面，動作是把空格旁邊的一塊推進空格。',
      { text: '這些狀態和動作合起來就是一張圖：狀態是點，動作是邊。找答案，就是在圖上找一條從初始狀態走到目標的路。', see: 'ds/graph' },
      '這張圖不用先畫好。電腦手上只有起點和規則，走到哪裡，圖才長到哪裡：從等著看的清單拿一個狀態出來，看它是不是目標；不是的話，把每一種動作都試一次，沒看過的新狀態就放進清單。這樣處理一個狀態叫展開（expand），等著看的那些狀態叫邊界（frontier）。',
      '先拿哪一個出來看，就是搜尋方法的差別。照排隊的順序拿，是廣度優先搜尋（breadth-first search）：一步走得到的先看完，再看兩步的，所以第一次碰到目標時，走的步數一定最少。先沿著一條路走到底、沒路了再退回來，是深度優先搜尋（depth-first search），走到目標時不一定是最少步。',
      '如果清單空了，目標還是沒出現，就代表走得到的狀態全部看過了，這個問題真的沒有解。兩格乘兩格還看得出原因：不管怎麼推，跳過空格、照順時針念一圈，1、2、3 的先後順序都不會變。目標念起來是 1、2、3，兩塊顛倒的那個念起來是 2、1、3，所以它們在兩個不相通的圈子裡。',
      '麻煩的是，狀態的數量長得很快。兩格乘兩格走得到 12 種盤面，三格乘三格是 181,440 種，四格乘四格超過十兆種，一個一個看會來不及。所以接下來要想的是：怎麼讓電腦先看比較有希望的那幾個。',
    ],
    traps: [
      { wrong: '試了很多次都做不到，就代表沒有解', right: '要把走得到的狀態全部看過，清單空了還沒碰到目標，才能說沒有解。試再多次，都可能剛好漏掉那一條路。' },
      { wrong: '要先把整張圖畫出來，才能開始找', right: '只要有起點和規則就能開始，狀態是邊走邊長出來的。四格乘四格的拼圖有超過十兆種盤面，沒有人會先畫好。' },
      { wrong: '兩條不同的路走到同一個盤面，要算成兩個狀態', right: '盤面一樣就是同一個狀態。要記住哪些看過了，不然把一塊推過去又推回來，會一直繞下去。' },
      { wrong: '狀態記得越詳細越好', right: '只記會影響後面怎麼走的東西。拼圖的顏色、你已經推了幾分鐘，都不會改變下一步能推哪一塊，記進去只會讓狀態變多。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

#define GOAL "123_"

/* 盤面是四個字：左上、右上、左下、右下，_ 是空格。
   空格在第幾格時，可以跟哪兩格交換 */
const int next_to[4][2] = {{1, 2}, {0, 3}, {3, 0}, {2, 1}};

/* 找得到就回傳最少步數，走得到的都看過還沒有就回傳 -1；checked 記下看了幾種盤面 */
int solve(const char *start, int *checked) {
    char boards[24][5];   /* 看過和等著看的盤面，照發現的順序排 */
    int steps[24];
    int count = 1;
    strcpy(boards[0], start);
    steps[0] = 0;

    for (int i = 0; i < count; i++) {   /* 第 i 個之後的，就是等著看的清單 */
        *checked = i + 1;
        if (strcmp(boards[i], GOAL) == 0) return steps[i];
        int blank = (int)(strchr(boards[i], '_') - boards[i]);
        for (int k = 0; k < 2; k++) {
            int tile = next_to[blank][k];
            char moved[5];
            strcpy(moved, boards[i]);
            moved[blank] = moved[tile];
            moved[tile] = '_';
            int seen = 0;
            for (int j = 0; j < count; j++) {
                if (strcmp(boards[j], moved) == 0) seen = 1;
            }
            if (!seen) {
                strcpy(boards[count], moved);
                steps[count++] = steps[i] + 1;
            }
        }
    }
    return -1;
}

void report(const char *start) {
    int checked = 0;
    int moves = solve(start, &checked);
    if (moves >= 0) printf("%s: solved in %d moves (%d boards checked)\\n", start, moves, checked);
    else printf("%s: no solution (%d boards checked)\\n", start, checked);
}

int main(void) {
    report("2_13");
    report("213_");
    return 0;
}
`,
        handmade: `#include <stdio.h>
#include <string.h>

/* 盤面編成一個四位數，空格寫 0：上排 2 和空格、下排 1 3 就是 2013。
   這樣「看過了沒」查陣列的一格就知道，不用一個一個比 */
#define GOAL 1230

const int place[4] = {1000, 100, 10, 1};   /* 左上、右上、左下、右下各是哪一位 */
const int next_to[4][2] = {{1, 2}, {0, 3}, {3, 0}, {2, 1}};

int digit(int board, int cell) { return board / place[cell] % 10; }

int solve(int start, int *checked) {
    int steps[3211];                       /* 走到每個盤面要幾步，-1 是還沒看過 */
    memset(steps, -1, sizeof steps);
    int queue[24], front = 0, rear = 0;
    queue[rear++] = start;
    steps[start] = 0;
    while (front < rear) {
        int board = queue[front++];
        *checked = front;
        if (board == GOAL) return steps[board];
        int blank = 0;
        while (digit(board, blank) != 0) blank++;
        for (int k = 0; k < 2; k++) {
            int tile = next_to[blank][k], number = digit(board, tile);
            int moved = board + number * place[blank] - number * place[tile];
            if (steps[moved] == -1) {
                steps[moved] = steps[board] + 1;
                queue[rear++] = moved;
            }
        }
    }
    return -1;
}

void report(const char *name, int start) {
    int checked = 0;
    int moves = solve(start, &checked);
    if (moves >= 0) printf("%s: solved in %d moves (%d boards checked)\\n", name, moves, checked);
    else printf("%s: no solution (%d boards checked)\\n", name, checked);
}

int main(void) {
    report("2_13", 2013);
    report("213_", 2130);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <queue>
#include <string>
#include <utility>

const std::string GOAL = "123_";

// 盤面是四個字：左上、右上、左下、右下，_ 是空格。空格在第幾格時，可以跟哪兩格交換
const int next_to[4][2] = {{1, 2}, {0, 3}, {3, 0}, {2, 1}};

// 回傳（最少步數，看了幾種盤面）；走得到的都看過還沒有，步數是 -1
std::pair<int, int> solve(const std::string &start) {
    std::map<std::string, int> steps = {{start, 0}};  // 看過的盤面，和走到它要幾步
    std::queue<std::string> waiting;                  // 等著看的清單
    waiting.push(start);
    int checked = 0;
    while (!waiting.empty()) {
        std::string board = waiting.front();
        waiting.pop();
        checked++;
        if (board == GOAL) return {steps[board], checked};
        int blank = static_cast<int>(board.find('_'));
        for (int tile : next_to[blank]) {
            std::string moved = board;
            std::swap(moved[blank], moved[tile]);
            if (!steps.count(moved)) {
                steps[moved] = steps[board] + 1;
                waiting.push(moved);
            }
        }
    }
    return {-1, checked};
}

void report(const std::string &start) {
    auto [moves, checked] = solve(start);
    if (moves >= 0) std::cout << start << ": solved in " << moves << " moves";
    else std::cout << start << ": no solution";
    std::cout << " (" << checked << " boards checked)\\n";
}

int main() {
    report("2_13");
    report("213_");
}
`,
        handmade: `#include <iostream>
#include <string>

// 盤面編成一個四位數，空格寫 0：上排 2 和空格、下排 1 3 就是 2013。
// 這樣「看過了沒」查陣列的一格就知道，不用 map
const int GOAL = 1230;
const int place[4] = {1000, 100, 10, 1};  // 左上、右上、左下、右下各是哪一位
const int next_to[4][2] = {{1, 2}, {0, 3}, {3, 0}, {2, 1}};

int digit(int board, int cell) { return board / place[cell] % 10; }

int solve(int start, int &checked) {
    int steps[3211];  // 走到每個盤面要幾步，-1 是還沒看過
    for (int &step : steps) step = -1;
    int queue[24], front = 0, rear = 0;
    queue[rear++] = start;
    steps[start] = 0;
    while (front < rear) {
        int board = queue[front++];
        checked = front;
        if (board == GOAL) return steps[board];
        int blank = 0;
        while (digit(board, blank) != 0) blank++;
        for (int tile : next_to[blank]) {
            int number = digit(board, tile);
            int moved = board + number * place[blank] - number * place[tile];
            if (steps[moved] == -1) {
                steps[moved] = steps[board] + 1;
                queue[rear++] = moved;
            }
        }
    }
    return -1;
}

void report(const std::string &name, int start) {
    int checked = 0;
    int moves = solve(start, checked);
    if (moves >= 0) std::cout << name << ": solved in " << moves << " moves";
    else std::cout << name << ": no solution";
    std::cout << " (" << checked << " boards checked)\\n";
}

int main() {
    report("2_13", 2013);
    report("213_", 2130);
}
`,
      },
      java: {
        builtin: `import java.util.ArrayDeque;
import java.util.HashMap;
import java.util.Map;
import java.util.Queue;

public class Main {
    static final String GOAL = "123_";

    // 盤面是四個字：左上、右上、左下、右下，_ 是空格。空格在第幾格時，可以跟哪兩格交換
    static final int[][] NEXT_TO = {{1, 2}, {0, 3}, {3, 0}, {2, 1}};
    static int checked;  // 最近一次搜尋看了幾種盤面

    // 回傳最少步數；走得到的都看過還沒有，回傳 -1
    static int solve(String start) {
        Map<String, Integer> steps = new HashMap<>();  // 看過的盤面，和走到它要幾步
        Queue<String> waiting = new ArrayDeque<>();    // 等著看的清單
        steps.put(start, 0);
        waiting.add(start);
        checked = 0;
        while (!waiting.isEmpty()) {
            String board = waiting.remove();
            checked++;
            if (board.equals(GOAL)) return steps.get(board);
            int blank = board.indexOf('_');
            for (int tile : NEXT_TO[blank]) {
                char[] cells = board.toCharArray();
                cells[blank] = cells[tile];
                cells[tile] = '_';
                String moved = new String(cells);
                if (!steps.containsKey(moved)) {
                    steps.put(moved, steps.get(board) + 1);
                    waiting.add(moved);
                }
            }
        }
        return -1;
    }

    static void report(String start) {
        int moves = solve(start);
        String result = moves >= 0 ? "solved in " + moves + " moves" : "no solution";
        System.out.println(start + ": " + result + " (" + checked + " boards checked)");
    }

    public static void main(String[] args) {
        report("2_13");
        report("213_");
    }
}
`,
        handmade: `import java.util.Arrays;

public class Main {
    // 盤面編成一個四位數，空格寫 0：上排 2 和空格、下排 1 3 就是 2013。
    // 這樣「看過了沒」查陣列的一格就知道，不用 Map
    static final int GOAL = 1230;
    static final int[] PLACE = {1000, 100, 10, 1};  // 左上、右上、左下、右下各是哪一位
    static final int[][] NEXT_TO = {{1, 2}, {0, 3}, {3, 0}, {2, 1}};
    static int checked;  // 最近一次搜尋看了幾種盤面

    static int digit(int board, int cell) {
        return board / PLACE[cell] % 10;
    }

    static int solve(int start) {
        int[] steps = new int[3211];  // 走到每個盤面要幾步，-1 是還沒看過
        Arrays.fill(steps, -1);
        int[] queue = new int[24];
        int front = 0, rear = 0;
        queue[rear++] = start;
        steps[start] = 0;
        while (front < rear) {
            int board = queue[front++];
            checked = front;
            if (board == GOAL) return steps[board];
            int blank = 0;
            while (digit(board, blank) != 0) blank++;
            for (int tile : NEXT_TO[blank]) {
                int number = digit(board, tile);
                int moved = board + number * PLACE[blank] - number * PLACE[tile];
                if (steps[moved] == -1) {
                    steps[moved] = steps[board] + 1;
                    queue[rear++] = moved;
                }
            }
        }
        return -1;
    }

    static void report(String name, int start) {
        int moves = solve(start);
        String result = moves >= 0 ? "solved in " + moves + " moves" : "no solution";
        System.out.println(name + ": " + result + " (" + checked + " boards checked)");
    }

    public static void main(String[] args) {
        report("2_13", 2013);
        report("213_", 2130);
    }
}
`,
      },
      python: {
        builtin: `from collections import deque

GOAL = "123_"

# 盤面是四個字：左上、右上、左下、右下，_ 是空格。空格在第幾格時，可以跟哪兩格交換
NEXT_TO = [(1, 2), (0, 3), (3, 0), (2, 1)]


def solve(start):
    """回傳 (最少步數, 看了幾種盤面)；走得到的都看過還沒有，步數是 None"""
    steps = {start: 0}        # 看過的盤面，和走到它要幾步
    waiting = deque([start])  # 等著看的清單
    checked = 0
    while waiting:
        board = waiting.popleft()
        checked += 1
        if board == GOAL:
            return steps[board], checked
        blank = board.index("_")
        for tile in NEXT_TO[blank]:
            cells = list(board)
            cells[blank], cells[tile] = cells[tile], cells[blank]
            moved = "".join(cells)
            if moved not in steps:
                steps[moved] = steps[board] + 1
                waiting.append(moved)
    return None, checked


def report(start):
    moves, checked = solve(start)
    result = "no solution" if moves is None else f"solved in {moves} moves"
    print(f"{start}: {result} ({checked} boards checked)")


report("2_13")
report("213_")
`,
        handmade: `# 盤面編成一個四位數，空格寫 0：上排 2 和空格、下排 1 3 就是 2013。
# 這樣「看過了沒」查串列的一格就知道，不用字典
GOAL = 1230
PLACE = [1000, 100, 10, 1]  # 左上、右上、左下、右下各是哪一位
NEXT_TO = [(1, 2), (0, 3), (3, 0), (2, 1)]


def digit(board, cell):
    return board // PLACE[cell] % 10


def solve(start):
    """回傳 (最少步數, 看了幾種盤面)；走得到的都看過還沒有，步數是 -1"""
    steps = [-1] * 3211  # 走到每個盤面要幾步，-1 是還沒看過
    queue = [start]
    front = 0            # 從這裡開始是等著看的
    steps[start] = 0
    while front < len(queue):
        board = queue[front]
        front += 1
        if board == GOAL:
            return steps[board], front
        blank = 0
        while digit(board, blank) != 0:
            blank += 1
        for tile in NEXT_TO[blank]:
            number = digit(board, tile)
            moved = board + number * PLACE[blank] - number * PLACE[tile]
            if steps[moved] == -1:
                steps[moved] = steps[board] + 1
                queue.append(moved)
    return -1, front


def report(name, start):
    moves, checked = solve(start)
    result = f"solved in {moves} moves" if moves >= 0 else "no solution"
    print(f"{name}: {result} ({checked} boards checked)")


report("2_13", 2013)
report("213_", 2130)
`,
      },
      output: '2_13: solved in 3 moves (6 boards checked)\n213_: no solution (12 boards checked)',
    },
    complexity: [
      ['每個狀態有 b 種動作、最近的目標在第 d 步，廣度優先搜尋要看的狀態數（b 的 d 次方）', 'O(b^d)'],
      ['同樣的情況，要記住的狀態數', 'O(b^d)'],
    ],
    tryit: [
      { prompt: '朋友把兩格乘兩格的拼圖拆開重裝，可能裝成下面四種樣子。哪一種推得回上排 1 2、下排 3 和空格？', extends: 'review',
        options: ['上排 1 3、下排 2 和空格', '上排 3 2、下排 1 和空格', '上排 3 1、下排空格和 2', '上排空格和 1、下排 2 3'],
        answer: 2,
        why: ['順時針念是 1、3、2，跟目標的 1、2、3 不一樣，它在另一圈。', '順時針念是 3、2、1，從 1 開始念就是 1、3、2，推不回去。', '順時針念是 3、1、2，從 1 開始念就是 1、2、3，跟目標在同一圈，三步推得回去。', '順時針念是 1、3、2。空格的位置不影響這個順序，一樣推不回去。'] },
      { prompt: '桌上有一個 5 公升和一個 3 公升的桶子，水可以裝滿、倒光、互相倒，想要量出剛好 4 公升。要讓電腦來找倒法，一個狀態該記什麼？',
        options: ['一共倒了幾次', '5 公升的桶子裡有多少水', '兩個桶子裡各有多少水', '桶子的顏色、材質和兩桶各有多少水'],
        answer: 2,
        why: ['只知道倒了幾次，看不出現在有多少水，也就不知道下一步能做什麼。', '少了一桶。兩桶互相倒會變成怎樣，要看另一桶還有多少空間。', '知道兩桶各有多少水，就知道每一種倒法會變成什麼樣子，也看得出有沒有 4 公升。', '顏色和材質不會改變下一步能做什麼，記進去只是多的。'] },
      { prompt: '用廣度優先搜尋，第一次碰到目標時走了 3 步。會不會其實有 2 步的走法，只是還沒看到？',
        options: ['不會，2 步走得到的狀態，在看 3 步的之前就全部看過了', '會，要等清單空了才能確定', '會，要看先試哪一種動作', '不一定，要再跑一次才知道'],
        answer: 0,
        why: ['照排隊的順序看，近的一定先出來。目標如果 2 步就到得了，早就碰到了。', '清單空了是用來確定「沒有解」。要最少步數，第一次碰到就夠了。', '先試哪一種動作會影響看的先後，但都還在同一步數裡，不會讓 3 步的排到 2 步的前面。', '同樣的起點和規則，再跑一次結果也一樣。'] },
    ],
    extra: [
      { text: '三格乘三格的拼圖有 181,440 種走得到的盤面，不過要判斷有沒有救，不用全部看過。先跳過空格，把八個數字從左到右、從上到下排成一排，數一數有幾對是大的排在小的前面，這叫逆序數對。', see: 'algorithms/inversions' },
      '往左右推，這一排的順序不變；往上下推，那一塊會跳過兩個數字，逆序數對不是多兩對、少兩對，就是剛好抵銷。所以不管怎麼推，奇數對永遠是奇數對，偶數對永遠是偶數對。排好的樣子是 0 對，兩塊顛倒是 1 對，永遠碰不到。這種怎麼走都不會變的東西，叫不變量（invariant），找得到它，就不用一個一個看。',
    ],
    // 沙盒：「展開下一個」照廣度優先搜尋處理一個盤面；另一顆鈕換成兩塊顛倒的起點；「重來」回到三步的盤面
    sandbox: {
      ops: [{ op: 'expand', label: '展開下一個' }, { op: 'swapped', label: '換成兩塊顛倒的盤面' }],
      hint: '目標是知道走不走得到中間那個盤面。按「展開下一個」，看電腦一種盤面一種盤面找過去，什麼時候找到。',
      errors: {
        found: '已經走到目標了。換成兩塊顛倒的盤面，看看會怎樣。',
        empty: '等著看的清單空了，沒有盤面可以展開。按「重來」回到排得好的那個起點。',
      },
      init() { return from(SOLVABLE, null); },
      apply(s, op) {
        if (op === 'swapped') return from(SWAPPED, op);
        if (s.found) return { ...s, last: { op }, error: 'found' };
        if (!s.waiting.length) return { ...s, last: { op }, error: 'empty' };
        const [board, ...rest] = s.waiting, looked = [...s.looked, board];
        const found = board === GOAL;
        const added = found ? [] : neighbors(board).filter(next => !looked.includes(next) && !rest.includes(next));
        return { ...s, looked, waiting: [...rest, ...added], added: added.length, found, last: { op }, error: null };
      },
      label(op, s) {
        if (op === 'swapped') return `起點換成 ${show(SWAPPED)}，只有 1 和 2 顛倒\n等著看的清單裡只有它`;
        const line = `第 ${s.looked.length} 種：${show(s.looked.at(-1))}`;
        if (s.found) return `${line}\n是目標，找到了`;
        if (!s.waiting.length) return `${line}\n清單空了。走得到的 ${s.looked.length} 種都看過，目標不在裡面`;
        return `${line}\n${s.added ? `不是目標，多了 ${s.added} 種沒看過的` : '不是目標，推出來的都看過了'}`;
      },
    },
    // 外圍一圈是走得到的十二種盤面（還沒發現的只畫淡淡的空框），中間是目標和目前看了幾種
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const SIZE = 320, TOP = 10, PITCH = 80, TILE = 24, FAINT = '#c9ced6', LOOK = { stroke: INK, strokeWidth: 1.4, roughness: 0.9 };
      const svg = svgEl(SIZE, SIZE + TOP); const rc = rough.svg(svg);
      const boards = ring(s.start), known = new Set([...s.looked, ...s.waiting]), current = s.looked.at(-1);
      const center = (i) => { const [col, row] = SPOTS[i % SPOTS.length]; return [col * PITCH + PITCH / 2, row * PITCH + PITCH / 2 + TOP]; };
      const drawBoard = (board, cx, cy, fill, seed) => [...board].forEach((cell, i) => {
        const x = cx + (i % 2 - 1) * TILE, y = cy + (Math.floor(i / 2) - 1) * TILE;
        svg.append(rc.rectangle(x, y, TILE, TILE, { ...LOOK, fill: cell === '_' ? '#ffffff' : fill, fillStyle: 'solid', seed: seed + i }));
        if (cell !== '_') svgText(svg, x + TILE / 2, y + TILE / 2 + 1, cell, 14);
      });
      // 線先畫：兩端都發現了，而且至少有一個展開過，才知道它們相通
      boards.forEach((board, i) => {
        const next = boards[(i + 1) % boards.length];
        if (!known.has(board) || !known.has(next) || (!s.looked.includes(board) && !s.looked.includes(next))) return;
        const [x1, y1] = center(i), [x2, y2] = center(i + 1), dx = Math.sign(x2 - x1) * (TILE + 3), dy = Math.sign(y2 - y1) * (TILE + 3);
        svg.append(rc.line(x1 + dx, y1 + dy, x2 - dx, y2 - dy, { ...LOOK, seed: 700 + i }));
      });
      boards.forEach((board, i) => {
        const [cx, cy] = center(i);
        if (!known.has(board)) svg.append(rc.rectangle(cx - TILE, cy - TILE, TILE * 2, TILE * 2, { ...LOOK, stroke: FAINT, seed: 720 + i }));
        else drawBoard(board, cx, cy, board === current ? NEW : s.looked.includes(board) ? FILL : '#ffffff', 740 + i * 4);
      });
      svgText(svg, PITCH / 2, 8, '起點', 12);
      svgText(svg, SIZE / 2, 98 + TOP, '目標', 13);
      drawBoard(GOAL, SIZE / 2, 134 + TOP, s.found ? NEW : '#ffffff', 800);
      svgText(svg, SIZE / 2, 180 + TOP, `看過 ${s.looked.length} 種`, 13);
      svgText(svg, SIZE / 2, 200 + TOP, `等著看 ${s.waiting.length} 種`, 13);
      svgText(svg, SIZE / 2, 224 + TOP, '黃色：正在看　藍色：看過了', 11);
      return svg;
    },
  };
  // 測試拿它核對走得到的盤面
  page.puzzle = { GOAL, SOLVABLE, SWAPPED, neighbors, ring };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'state_space', page);
})(typeof window !== 'undefined' ? window : globalThis);
