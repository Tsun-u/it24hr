// classroom/ai_intro/minimax.js — 人工智慧概論小教室「對弈：極小極大」這一頁：講義內容、三種走法各有三種回應的小棋局沙盒（寫法見 classroom-handout skill）
// 棋局樹的畫法（page.tree.draw）和 α-β 剪枝那一頁共用
(function (root) {
  const MOVES = ['甲', '乙', '丙'];
  const LEAVES = [[5, 8, 6], [2, 9, 7], [6, 4, 3]];   // 我選一種走法、對手選一種回應之後，我的得分
  const REPLIES = LEAVES.map(scores => Math.min(...scores)), BEST = Math.max(...REPLIES);

  // 畫三層的樹：最上面是我、中間是對手、最下面是得分。看法由呼叫的那一頁決定：
  // mine／theirs[i] 是算出來的數字（沒有就空著），leaf(i, j) 回傳那一格的顏色或 'cut'（剪掉），lit 是正在看的節點
  function drawTree({ rough, svgEl, svgText, INK, FILL, NEW }, { leaves, mine, theirs, leaf, lit, pick, names = MOVES }) {
    const W = 320, H = 226, LEAF = 30, STEP = 34;
    const svg = svgEl(W, H); const rc = rough.svg(svg);
    const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.8, fillStyle: 'solid' };
    const midX = (i) => 54 + i * 106, leafX = (i, j) => midX(i) + (j - 1) * STEP, TOP = 38, MID = 112, LOW = 186;
    leaves.forEach((scores, i) => {
      svg.append(rc.line(W / 2, TOP + 18, midX(i), MID - 18, { ...line, strokeWidth: pick === i ? 3.4 : 1.4, seed: 710 + i }));
      svgText(svg, [92, 174, 228][i], [62, 76, 62][i], names[i], 13);
      scores.forEach((score, j) => {
        const color = leaf(i, j), cut = color === 'cut', x = leafX(i, j);
        svg.append(rc.line(midX(i), MID + 18, x, LOW - LEAF / 2, { ...line, stroke: cut ? '#c9ced6' : INK, seed: 720 + i * 3 + j }));
        svg.append(rc.rectangle(x - LEAF / 2, LOW - LEAF / 2, LEAF, LEAF, { ...line, stroke: cut ? '#c9ced6' : INK, fill: cut ? '#ffffff' : color, seed: 730 + i * 3 + j }));
        svgText(svg, x, LOW, cut ? '✕' : `${score}`, 14);
      });
      svg.append(rc.circle(midX(i), MID, 36, { ...line, fill: lit === i ? NEW : theirs[i] === null ? '#ffffff' : FILL, seed: 750 + i }));
      svgText(svg, midX(i), MID, theirs[i] === null ? '？' : theirs[i], 13);
    });
    svg.append(rc.circle(W / 2, TOP, 38, { ...line, fill: lit === 'me' ? NEW : mine === null ? '#ffffff' : FILL, seed: 760 }));
    svgText(svg, W / 2, TOP, mine === null ? '？' : mine, 13);
    svgText(svg, W / 2 + 74, TOP - 8, '我：挑最大的', 13);
    svgText(svg, W / 2, 216, '對手在圓圈裡挑最小的', 12);
    return svg;
  }

  const page = {
    definition: '極小極大（minimax）是兩個人輪流走的遊戲的選法：假設對手每次都挑對我最不利的，我再從剩下的結果裡挑最好的。',
    analogy: '跟朋友玩井字遊戲，你看到一格可以把兩個連在一起，開心地放下去。下一秒，對方就連成三個了。跟電腦玩卻從來贏不了它，它到底多看了什麼？',
    review: [
      '現在輪到你走，有兩種選擇。走左邊，對手接下來可以讓你拿 9 分，也可以讓你只拿 1 分。走右邊，對手可以讓你拿 6 分，也可以讓你拿 5 分。對手想讓你的分數越低越好，你走哪一邊？',
      '看到 9 分很容易就走左邊。可是下一步輪到對手，他不會讓你拿到 9 分，你真正會拿到的是 1 分。右邊最差也有 5 分。前面幾頁的搜尋每一步都由自己決定，這裡有一半的步是別人走的。',
      { quote: '先替對手想他會怎麼走，再決定自己這一步。' },
    ],
    summary: '電腦從來不輸，因為它不只看「我放這裡會連成兩個」，它還替你想了你會怎麼回，再想它自己怎麼回，一直想到棋局結束。下次要跟人談條件、比賽、下棋，也可以先問一句：如果對方選對我最不利的那一種，我手上還剩多少？',
    frames: ['greedy', 'back', 'back', 'back', 'back'],
    uses: [
      '井字遊戲：從空的棋盤想到底，一共要看 549,946 個局面，電腦一下子就看完了。兩邊都不犯錯，結果一定是平手。',
      '西洋棋、象棋、五子棋的程式：想不到底，就往後想固定的幾步，再替那時候的局面打分數。',
      '遊戲裡的電腦對手：把往後想的步數調少，就變成比較好對付的難度。',
      '兩邊利益相反的安排：安全檢查要排在哪裡，想躲的人一定會挑最弱的那一個，所以要比的是每一種排法最弱的地方。',
    ],
    concept: [
      '兩個人輪流走、一個人的好處就是另一個人的壞處，在這種遊戲裡找走法，叫對抗搜尋（adversarial search）。把每一種走法畫成一條線，就會長出一棵棋局樹：一層是我選，下一層是對手選，一直到棋局結束，每一個結局有一個分數。',
      '分數從最底下往上算。輪到對手的那一層，他會挑分數最小的，所以把底下最小的數字寫上去；輪到我的那一層，挑最大的寫上去。一層取最小、一層取最大，名字就是這樣來的。算到最上面，就知道現在該走哪一步，最差會拿到多少。',
      '它假設對手每一步都走得最好。對手其實會犯錯的話，你只會拿到更多，不會更少。所以極小極大給的是保底：不管對手多厲害，至少有這麼多。',
      '麻煩的是樹長得太快。井字遊戲還能一路看到底，西洋棋每一步平均有三十幾種走法，兩邊各走幾步就看不完了。所以真正的下棋程式只往後想固定的步數，再用一個評估函數（evaluation function）替局面估分數，例如棋子還剩幾個、王安不安全。這個評估函數，現在常常是用學的。',
      { text: '它把每一條路都走到底再回頭，走法跟深度優先搜尋和回溯一樣，寫成遞迴最自然。', see: ['ds/graph', 'algorithms/backtracking'] },
    ],
    traps: [
      { wrong: '挑底下分數最大的那條路走', right: '那個分數要對手配合才拿得到。輪到他的時候，他會挑對你最小的那一個，所以要先替他算完再挑。' },
      { wrong: '對手比較弱，這個方法就不能用', right: '還是能用，保底的分數不會變差。只是對手常犯錯的時候，它不會特地去設陷阱贏更多。' },
      { wrong: '想得越多步，就一定下得越好', right: '通常會比較好，但是分數打得不準，想再多步也會選錯。步數和打分數的方法要一起看。' },
      { wrong: '有骰子或看不到對方手牌的遊戲也可以直接用', right: '擲骰子不是誰選的，看不到的牌也沒辦法一一替對手決定。這些要把「有幾成機會」算進去，要用別的方法。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

const int lines[8][3] = {{0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}};
int positions;   /* 一共看了幾個局面 */

/* X 連成線是 1、O 連成線是 -1、都沒有是 0 */
int winner(const char *board) {
    for (int i = 0; i < 8; i++) {
        char a = board[lines[i][0]];
        if (a != '.' && a == board[lines[i][1]] && a == board[lines[i][2]]) return a == 'X' ? 1 : -1;
    }
    return 0;
}

int minimax(char *board, char turn) {
    positions++;
    int result = winner(board);
    if (result != 0 || strchr(board, '.') == NULL) return result;
    int best = turn == 'X' ? -2 : 2;                /* X 要最大、O 要最小 */
    for (int i = 0; i < 9; i++) {
        if (board[i] != '.') continue;
        board[i] = turn;
        int value = minimax(board, turn == 'X' ? 'O' : 'X');
        board[i] = '.';                             /* 試完要還原 */
        if (turn == 'X' ? value > best : value < best) best = value;
    }
    return best;
}

int main(void) {
    char empty[] = ".........", corner[] = "X.O.O...X", edge[] = "XO..O...X";
    int value = minimax(empty, 'X');
    printf("empty board: %d (%d positions)\\n", value, positions);
    printf("O replies at a corner: %d\\n", minimax(corner, 'X'));
    printf("O replies at an edge: %d\\n", minimax(edge, 'X'));
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 九格用一個整數的九個位元記：第 i 位是 1，代表那一格有放。X、O 各一個整數 */
const int lines[8] = {0007, 0070, 0700, 0111, 0222, 0444, 0421, 0124};
int positions;

int has_line(int pieces) {
    for (int i = 0; i < 8; i++) if ((pieces & lines[i]) == lines[i]) return 1;
    return 0;
}

/* 分數站在「現在輪到的人」這邊看：贏是 1、輸是 -1，所以換人的時候加一個負號就好 */
int negamax(int me, int other) {
    positions++;
    if (has_line(other)) return -1;                 /* 對方上一步剛連成線 */
    if ((me | other) == 0777) return 0;             /* 九格都滿了 */
    int best = -2;
    for (int i = 0; i < 9; i++) {
        int cell = 1 << i;
        if ((me | other) & cell) continue;
        int value = -negamax(other, me | cell);
        if (value > best) best = value;
    }
    return best;
}

int main(void) {
    int value = negamax(0, 0);
    printf("empty board: %d (%d positions)\\n", value, positions);
    int x = 1 << 0 | 1 << 8, o = 1 << 4;            /* X 在兩個對角、O 在中間 */
    printf("O replies at a corner: %d\\n", negamax(x, o | 1 << 2));
    printf("O replies at an edge: %d\\n", negamax(x, o | 1 << 1));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <iostream>
#include <string>

const int lines[8][3] = {{0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}};
int positions = 0;  // 一共看了幾個局面

// X 連成線是 1、O 連成線是 -1、都沒有是 0
int winner(const std::string &board) {
    for (const auto &line : lines) {
        char a = board[line[0]];
        if (a != '.' && a == board[line[1]] && a == board[line[2]]) return a == 'X' ? 1 : -1;
    }
    return 0;
}

int minimax(std::string board, char turn) {
    positions++;
    int result = winner(board);
    if (result != 0 || board.find('.') == std::string::npos) return result;
    int best = turn == 'X' ? -2 : 2;  // X 要最大、O 要最小
    for (int i = 0; i < 9; i++) {
        if (board[i] != '.') continue;
        board[i] = turn;
        int value = minimax(board, turn == 'X' ? 'O' : 'X');
        board[i] = '.';               // 試完要還原
        best = turn == 'X' ? std::max(best, value) : std::min(best, value);
    }
    return best;
}

int main() {
    int value = minimax(".........", 'X');
    std::cout << "empty board: " << value << " (" << positions << " positions)\\n";
    std::cout << "O replies at a corner: " << minimax("X.O.O...X", 'X') << "\\n";
    std::cout << "O replies at an edge: " << minimax("XO..O...X", 'X') << "\\n";
}
`,
        handmade: `#include <iostream>

// 九格用一個整數的九個位元記：第 i 位是 1，代表那一格有放。X、O 各一個整數
const int lines[8] = {0007, 0070, 0700, 0111, 0222, 0444, 0421, 0124};
int positions = 0;

bool has_line(int pieces) {
    for (int line : lines) if ((pieces & line) == line) return true;
    return false;
}

// 分數站在「現在輪到的人」這邊看：贏是 1、輸是 -1，所以換人的時候加一個負號就好
int negamax(int me, int other) {
    positions++;
    if (has_line(other)) return -1;      // 對方上一步剛連成線
    if ((me | other) == 0777) return 0;  // 九格都滿了
    int best = -2;
    for (int i = 0; i < 9; i++) {
        int cell = 1 << i;
        if ((me | other) & cell) continue;
        int value = -negamax(other, me | cell);
        if (value > best) best = value;
    }
    return best;
}

int main() {
    int value = negamax(0, 0);
    std::cout << "empty board: " << value << " (" << positions << " positions)\\n";
    int x = 1 << 0 | 1 << 8, o = 1 << 4;  // X 在兩個對角、O 在中間
    std::cout << "O replies at a corner: " << negamax(x, o | 1 << 2) << "\\n";
    std::cout << "O replies at an edge: " << negamax(x, o | 1 << 1) << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    static final int[][] LINES = {{0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}};
    static int positions = 0;  // 一共看了幾個局面

    // X 連成線是 1、O 連成線是 -1、都沒有是 0
    static int winner(char[] board) {
        for (int[] line : LINES) {
            char a = board[line[0]];
            if (a != '.' && a == board[line[1]] && a == board[line[2]]) return a == 'X' ? 1 : -1;
        }
        return 0;
    }

    static int minimax(char[] board, char turn) {
        positions++;
        int result = winner(board);
        if (result != 0 || new String(board).indexOf('.') < 0) return result;
        int best = turn == 'X' ? -2 : 2;  // X 要最大、O 要最小
        for (int i = 0; i < 9; i++) {
            if (board[i] != '.') continue;
            board[i] = turn;
            int value = minimax(board, turn == 'X' ? 'O' : 'X');
            board[i] = '.';               // 試完要還原
            best = turn == 'X' ? Math.max(best, value) : Math.min(best, value);
        }
        return best;
    }

    public static void main(String[] args) {
        int value = minimax(".........".toCharArray(), 'X');
        System.out.println("empty board: " + value + " (" + positions + " positions)");
        System.out.println("O replies at a corner: " + minimax("X.O.O...X".toCharArray(), 'X'));
        System.out.println("O replies at an edge: " + minimax("XO..O...X".toCharArray(), 'X'));
    }
}
`,
        handmade: `public class Main {
    // 九格用一個整數的九個位元記：第 i 位是 1，代表那一格有放。X、O 各一個整數
    static final int[] LINES = {0007, 0070, 0700, 0111, 0222, 0444, 0421, 0124};
    static int positions = 0;

    static boolean hasLine(int pieces) {
        for (int line : LINES) if ((pieces & line) == line) return true;
        return false;
    }

    // 分數站在「現在輪到的人」這邊看：贏是 1、輸是 -1，所以換人的時候加一個負號就好
    static int negamax(int me, int other) {
        positions++;
        if (hasLine(other)) return -1;       // 對方上一步剛連成線
        if ((me | other) == 0777) return 0;  // 九格都滿了
        int best = -2;
        for (int i = 0; i < 9; i++) {
            int cell = 1 << i;
            if (((me | other) & cell) != 0) continue;
            int value = -negamax(other, me | cell);
            if (value > best) best = value;
        }
        return best;
    }

    public static void main(String[] args) {
        int value = negamax(0, 0);
        System.out.println("empty board: " + value + " (" + positions + " positions)");
        int x = 1 << 0 | 1 << 8, o = 1 << 4;  // X 在兩個對角、O 在中間
        System.out.println("O replies at a corner: " + negamax(x, o | 1 << 2));
        System.out.println("O replies at an edge: " + negamax(x, o | 1 << 1));
    }
}
`,
      },
      python: {
        builtin: `LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]
positions = 0  # 一共看了幾個局面


def winner(board):
    """X 連成線是 1、O 連成線是 -1、都沒有是 0"""
    for a, b, c in LINES:
        if board[a] != "." and board[a] == board[b] == board[c]:
            return 1 if board[a] == "X" else -1
    return 0


def minimax(board, turn):
    global positions
    positions += 1
    result = winner(board)
    if result or "." not in board:
        return result
    other = "O" if turn == "X" else "X"
    values = [minimax(board[:i] + turn + board[i + 1:], other) for i in range(9) if board[i] == "."]
    return max(values) if turn == "X" else min(values)  # X 要最大、O 要最小


value = minimax(".........", "X")
print(f"empty board: {value} ({positions} positions)")
print("O replies at a corner:", minimax("X.O.O...X", "X"))
print("O replies at an edge:", minimax("XO..O...X", "X"))
`,
        handmade: `# 九格用一個整數的九個位元記：第 i 位是 1，代表那一格有放。X、O 各一個整數
LINES = [0o007, 0o070, 0o700, 0o111, 0o222, 0o444, 0o421, 0o124]
positions = 0


def has_line(pieces):
    for line in LINES:
        if pieces & line == line:
            return True
    return False


def negamax(me, other):
    """分數站在「現在輪到的人」這邊看：贏是 1、輸是 -1，所以換人的時候加一個負號就好"""
    global positions
    positions += 1
    if has_line(other):
        return -1               # 對方上一步剛連成線
    if me | other == 0o777:
        return 0                # 九格都滿了
    best = -2
    for i in range(9):
        cell = 1 << i
        if (me | other) & cell:
            continue
        value = -negamax(other, me | cell)
        if value > best:
            best = value
    return best


value = negamax(0, 0)
print(f"empty board: {value} ({positions} positions)")
x, o = 1 << 0 | 1 << 8, 1 << 4  # X 在兩個對角、O 在中間
print("O replies at a corner:", negamax(x, o | 1 << 2))
print("O replies at an edge:", negamax(x, o | 1 << 1))
`,
      },
      output: 'empty board: 0 (549946 positions)\nO replies at a corner: 1\nO replies at an edge: 0',
    },
    complexity: [
      ['每一步有 b 種走法、往後想 m 步，要看的局面數', 'O(b^m)'],
      ['同樣的情況，要記住的東西（只記目前這條路）', 'O(b × m)'],
    ],
    tryit: [
      { prompt: '輪到你走，有三種選擇，括號裡是對手接下來能讓你拿到的分數。對手會挑對你最不利的，你該走哪一個？', extends: 'review',
        options: ['左邊（10、2）', '中間（5、4）', '右邊（8、3）', '三個都一樣'],
        answer: 1,
        why: ['看起來有 10，但是對手會讓你拿 2。', '對手挑最小的，你還有 4，比另外兩邊的 2 和 3 都多。', '對手會讓你拿 3，比中間少。', '最差的結果分別是 2、4、3，差很多。'] },
      { prompt: '井字遊戲裡，X 先佔了左上角和右下角，O 在中間，現在輪到 O。範例程式算出 O 走角落是 1、走邊邊是 0（1 是 X 贏、0 是平手）。O 應該走哪裡？',
        options: ['角落，因為 1 比較大', '邊邊，因為 0 對 O 比較好', '都可以', '應該投降'],
        answer: 1,
        why: ['分數大是對 X 好。O 要挑小的。', '走邊邊會逼 X 去擋，最後平手；走角落的話，X 會同時做出兩條快連成的線，O 擋不完。', '一個會輸、一個會平手，差很多。', '走對了還可以平手。'] },
      { prompt: '下棋程式往後想五步就停下來，這時候棋局還沒結束。它要怎麼替這個局面打分數？',
        options: ['一律當成平手', '用評估函數估一個分數，例如看剩下的棋子和位置', '隨便給一個數字', '不能停，一定要想到結束'],
        answer: 1,
        why: ['全部當平手，就看不出哪個局面比較好了。', '估得越準，選出來的走法就越好。這個估分數的方法可以由人來寫，也可以從大量棋局裡學。', '分數亂給，往上算的結果也沒有意義。', '西洋棋這種遊戲想不到底，一定要在中間停下來。'] },
    ],
    // 沙盒：「只看最大的」是沒有替對手想的選法；「往回算一格」從對手那一層開始，一格一格往上算
    sandbox: {
      ops: [{ op: 'greedy', label: '直接挑最大的' }, { op: 'back', label: '往回算一格' }],
      hint: '目標是就算對手很厲害，也能拿到最多分。最下面是我會拿到的分數，先按「直接挑最大的」，看對手會怎麼回。',
      errors: { done: '算完了：走甲，最差也有 5 分。按「重來」再看一次。' },
      init() { return { solved: 0, greedy: false, last: null, error: null }; },
      apply(s, op) {
        if (op === 'greedy') return { solved: 0, greedy: true, last: { op }, error: null };
        if (s.solved === 4) return { ...s, last: { op }, error: 'done' };
        return { solved: s.greedy ? 1 : s.solved + 1, greedy: false, last: { op }, error: null };
      },
      label(op, s) {
        if (op === 'greedy') return '想拿 9 分，走乙\n輪到對手，他挑 2，你只拿到 2 分';
        if (s.solved === 4) return `輪到我，從 ${REPLIES.join('、')} 裡挑最大的\n走${MOVES[REPLIES.indexOf(BEST)]}，最差也有 ${BEST} 分`;
        const i = s.solved - 1;
        return `走${MOVES[i]}的話，對手從 ${LEAVES[i].join('、')} 裡挑\n他會挑最小的 ${REPLIES[i]}`;
      },
    },
    draw(kit, s) {
      const { FILL, NEW } = kit, i = s.solved - 1;
      if (s.greedy) return drawTree(kit, { leaves: LEAVES, mine: '2', theirs: [null, '2', null], lit: 1, pick: 1, leaf: (a, b) => (a === 1 && b === 1 ? NEW : a === 1 && b === 0 ? FILL : '#ffffff') });
      return drawTree(kit, {
        leaves: LEAVES, mine: s.solved === 4 ? `${BEST}` : null, lit: s.solved === 4 ? 'me' : i, pick: s.solved === 4 ? REPLIES.indexOf(BEST) : null,
        theirs: REPLIES.map((v, k) => (k < s.solved ? `${v}` : null)),
        leaf: (a, b) => (a < s.solved && LEAVES[a][b] === REPLIES[a] ? (a === i ? NEW : FILL) : '#ffffff'),
      });
    },
  };
  page.tree = { MOVES, LEAVES, REPLIES, BEST, draw: drawTree };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'minimax', page);
})(typeof window !== 'undefined' ? window : globalThis);
