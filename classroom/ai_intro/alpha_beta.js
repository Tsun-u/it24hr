// classroom/ai_intro/alpha_beta.js — 人工智慧概論小教室「α-β 剪枝」這一頁：講義內容、跟極小極大同一棵樹、看哪幾格不用看的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 樹的畫法和預設的分數在極小極大那一頁；瀏覽器裡同一門課的頁都載好了才會畫
  const tree = () => (typeof module !== 'undefined' ? require('./minimax.js') : root.Classroom.PAGES.ai_intro.minimax).tree;
  // 同樣九個分數，三種看的順序：names 是走法原本的名字
  const ORDERS = [
    { title: '照原本的順序', names: ['甲', '乙', '丙'], leaves: [[5, 8, 6], [2, 9, 7], [6, 4, 3]] },
    { title: '好的先看', names: ['甲', '乙', '丙'], leaves: [[5, 8, 6], [2, 9, 7], [3, 4, 6]] },
    { title: '差的先看', names: ['乙', '丙', '甲'], leaves: [[9, 7, 2], [6, 4, 3], [8, 6, 5]] },
  ];
  // 整趟的每一步：看一個分數（look），或這一枝剩下的都不用看了（cut）；alpha 是目前保底、low 是對手目前能壓到多低
  function trace({ leaves }) {
    const steps = []; let alpha = null;
    leaves.forEach((scores, i) => {
      let low = Infinity;
      for (let j = 0; j < scores.length; j++) {
        low = Math.min(low, scores[j]);
        const cut = alpha !== null && low <= alpha && j < scores.length - 1, last = cut || j === scores.length - 1;
        steps.push({ i, j, low, cut, before: alpha, alpha: last ? Math.max(alpha ?? -Infinity, low) : alpha, closed: last });
        if (last) { alpha = Math.max(alpha ?? -Infinity, low); break; }
      }
    });
    return steps;
  }
  const TRACES = ORDERS.map(trace);

  const page = {
    definition: 'α-β 剪枝（alpha–beta pruning）是極小極大的省力版：已經確定不會選的走法，剩下的部分就不看了，算出來的答案完全一樣。',
    analogy: '你要挑一間餐廳帶爸媽去，最怕踩雷，所以只比每一間「最差的評價」。第一間最差的是三顆星。打開第二間，第一則評價就是一顆星。它後面還有兩百則，你還會看完嗎？',
    review: [
      { text: '用上一頁的樹來想。走甲，算完之後最差有 5 分。接著看乙，對手的第一種回應就讓你只剩 2 分。乙還有兩種回應沒看，你覺得要不要看？', see: 'minimax' },
      '不管另外兩種是 9 分還是 100 分，對手都可以挑 2 分那一種，所以乙最多就值 2 分，比不過手上的 5 分。已經不會選乙了，它到底多差，知道了也沒有用。',
      { quote: '一旦確定比手上的差，就不用知道它到底有多差。' },
    ],
    summary: '第二間餐廳的兩百則評價不用看，因為第一則就確定它比第一間差了。α-β 剪枝做的是同一件事，省下來的時間可以拿去往後多想好幾步。下次在好幾個選擇裡挑，先把看起來最好的那個算清楚，其他的只要一露出「比它差」的證據，就可以放心跳過。',
    frames: ['next', 'next', 'next', 'next', 'next', 'next'],
    uses: [
      '下棋的程式：同樣的時間，不看沒有用的走法，就能往後多想幾步。',
      '井字遊戲：從空的棋盤想到底，極小極大要看 549,946 個局面，剪枝之後只要看 18,297 個，答案一樣是平手。',
      '挑東西的時候：先看清楚一個不錯的，後面的一碰到不能接受的缺點就跳過，不用每一個都研究到底。',
    ],
    concept: [
      '一邊看一邊記兩個數字。α（alpha）是我目前的保底，也就是已經算清楚的走法裡最好的那個；β（beta）是對手目前的保底，也就是他能把我的分數壓到多低。',
      '輪到對手挑的時候，他手上的最小值只會越來越小。只要小到不比 α 大，我就不會走到這裡來，這一枝剩下的都可以剪掉。反過來，輪到我挑的時候，手上的最大值不比 β 小，對手也不會讓局面走到這裡，一樣可以剪。',
      '剪掉的都是不會影響結果的部分，所以答案跟沒剪完全一樣，這跟「看起來不好就跳過」的猜測不同。',
      '能剪多少，要看先看誰。先看到好的走法，α 一開始就很高，後面的很快就被比下去；先看到差的，就幾乎剪不掉。最好的情況下，同樣的時間大約可以想到兩倍的步數。所以下棋程式會先花一點工夫，把看起來比較好的走法排到前面。',
    ],
    traps: [
      { wrong: '剪枝之後答案會比較不準', right: '答案一模一樣。剪掉的那些不管是多少，都改變不了最後的選擇。' },
      { wrong: '剪掉的走法一定是很爛的走法', right: '只是比手上的差，或不會比手上的好。被剪掉的那一枝裡，可能藏著很高的分數，只是對手不會讓你拿到。' },
      { wrong: '不管照什麼順序看，剪掉的都一樣多', right: '順序影響很大。沙盒裡同樣九個分數，好的先看只要看 5 個，差的先看 9 個全部都要看。' },
      { wrong: '有了剪枝，西洋棋就能一路想到結束', right: '最好的情況也只是把能想的步數加倍，離想到結束還差很遠，一樣要在中間停下來打分數。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

const int lines[8][3] = {{0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}};
int positions;

int winner(const char *board) {
    for (int i = 0; i < 8; i++) {
        char a = board[lines[i][0]];
        if (a != '.' && a == board[lines[i][1]] && a == board[lines[i][2]]) return a == 'X' ? 1 : -1;
    }
    return 0;
}

/* prune 是 0 就跟極小極大一樣，每個局面都看 */
int search(char *board, char turn, int alpha, int beta, int prune) {
    positions++;
    int result = winner(board);
    if (result != 0 || strchr(board, '.') == NULL) return result;
    int best = turn == 'X' ? -2 : 2;
    for (int i = 0; i < 9; i++) {
        if (board[i] != '.') continue;
        board[i] = turn;
        int value = search(board, turn == 'X' ? 'O' : 'X', alpha, beta, prune);
        board[i] = '.';
        if (turn == 'X') {
            if (value > best) best = value;
            if (best > alpha) alpha = best;     /* X 的保底變高 */
        } else {
            if (value < best) best = value;
            if (best < beta) beta = best;       /* O 能壓得更低 */
        }
        if (prune && alpha >= beta) break;      /* 剩下的不會影響結果 */
    }
    return best;
}

int main(void) {
    char board[] = ".........";
    positions = 0;
    int value = search(board, 'X', -2, 2, 0);
    printf("minimax: %d (%d positions)\\n", value, positions);
    positions = 0;
    value = search(board, 'X', -2, 2, 1);
    printf("alpha-beta: %d (%d positions)\\n", value, positions);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 九格用位元記；分數站在「現在輪到的人」這邊看，換人就把 α、β 對調再加負號 */
const int lines[8] = {0007, 0070, 0700, 0111, 0222, 0444, 0421, 0124};
int positions;

int has_line(int pieces) {
    for (int i = 0; i < 8; i++) if ((pieces & lines[i]) == lines[i]) return 1;
    return 0;
}

int search(int me, int other, int alpha, int beta, int prune) {
    positions++;
    if (has_line(other)) return -1;
    if ((me | other) == 0777) return 0;
    int best = -2;
    for (int i = 0; i < 9; i++) {
        int cell = 1 << i;
        if ((me | other) & cell) continue;
        int value = -search(other, me | cell, -beta, -alpha, prune);
        if (value > best) best = value;
        if (best > alpha) alpha = best;
        if (prune && alpha >= beta) break;
    }
    return best;
}

int main(void) {
    positions = 0;
    int value = search(0, 0, -2, 2, 0);
    printf("minimax: %d (%d positions)\\n", value, positions);
    positions = 0;
    value = search(0, 0, -2, 2, 1);
    printf("alpha-beta: %d (%d positions)\\n", value, positions);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <iostream>
#include <string>

const int lines[8][3] = {{0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}};
int positions = 0;

int winner(const std::string &board) {
    for (const auto &line : lines) {
        char a = board[line[0]];
        if (a != '.' && a == board[line[1]] && a == board[line[2]]) return a == 'X' ? 1 : -1;
    }
    return 0;
}

// prune 是 false 就跟極小極大一樣，每個局面都看
int search(std::string &board, char turn, int alpha, int beta, bool prune) {
    positions++;
    int result = winner(board);
    if (result != 0 || board.find('.') == std::string::npos) return result;
    int best = turn == 'X' ? -2 : 2;
    for (int i = 0; i < 9; i++) {
        if (board[i] != '.') continue;
        board[i] = turn;
        int value = search(board, turn == 'X' ? 'O' : 'X', alpha, beta, prune);
        board[i] = '.';
        if (turn == 'X') {
            best = std::max(best, value);
            alpha = std::max(alpha, best);   // X 的保底變高
        } else {
            best = std::min(best, value);
            beta = std::min(beta, best);     // O 能壓得更低
        }
        if (prune && alpha >= beta) break;   // 剩下的不會影響結果
    }
    return best;
}

int main() {
    std::string board = ".........";
    int value = search(board, 'X', -2, 2, false);
    std::cout << "minimax: " << value << " (" << positions << " positions)\\n";
    positions = 0;
    value = search(board, 'X', -2, 2, true);
    std::cout << "alpha-beta: " << value << " (" << positions << " positions)\\n";
}
`,
        handmade: `#include <iostream>

// 九格用位元記；分數站在「現在輪到的人」這邊看，換人就把 α、β 對調再加負號
const int lines[8] = {0007, 0070, 0700, 0111, 0222, 0444, 0421, 0124};
int positions = 0;

bool has_line(int pieces) {
    for (int line : lines) if ((pieces & line) == line) return true;
    return false;
}

int search(int me, int other, int alpha, int beta, bool prune) {
    positions++;
    if (has_line(other)) return -1;
    if ((me | other) == 0777) return 0;
    int best = -2;
    for (int i = 0; i < 9; i++) {
        int cell = 1 << i;
        if ((me | other) & cell) continue;
        int value = -search(other, me | cell, -beta, -alpha, prune);
        if (value > best) best = value;
        if (best > alpha) alpha = best;
        if (prune && alpha >= beta) break;
    }
    return best;
}

int main() {
    int value = search(0, 0, -2, 2, false);
    std::cout << "minimax: " << value << " (" << positions << " positions)\\n";
    positions = 0;
    value = search(0, 0, -2, 2, true);
    std::cout << "alpha-beta: " << value << " (" << positions << " positions)\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    static final int[][] LINES = {{0,1,2},{3,4,5},{6,7,8},{0,3,6},{1,4,7},{2,5,8},{0,4,8},{2,4,6}};
    static int positions = 0;

    static int winner(char[] board) {
        for (int[] line : LINES) {
            char a = board[line[0]];
            if (a != '.' && a == board[line[1]] && a == board[line[2]]) return a == 'X' ? 1 : -1;
        }
        return 0;
    }

    // prune 是 false 就跟極小極大一樣，每個局面都看
    static int search(char[] board, char turn, int alpha, int beta, boolean prune) {
        positions++;
        int result = winner(board);
        if (result != 0 || new String(board).indexOf('.') < 0) return result;
        int best = turn == 'X' ? -2 : 2;
        for (int i = 0; i < 9; i++) {
            if (board[i] != '.') continue;
            board[i] = turn;
            int value = search(board, turn == 'X' ? 'O' : 'X', alpha, beta, prune);
            board[i] = '.';
            if (turn == 'X') {
                best = Math.max(best, value);
                alpha = Math.max(alpha, best);   // X 的保底變高
            } else {
                best = Math.min(best, value);
                beta = Math.min(beta, best);     // O 能壓得更低
            }
            if (prune && alpha >= beta) break;   // 剩下的不會影響結果
        }
        return best;
    }

    public static void main(String[] args) {
        int value = search(".........".toCharArray(), 'X', -2, 2, false);
        System.out.println("minimax: " + value + " (" + positions + " positions)");
        positions = 0;
        value = search(".........".toCharArray(), 'X', -2, 2, true);
        System.out.println("alpha-beta: " + value + " (" + positions + " positions)");
    }
}
`,
        handmade: `public class Main {
    // 九格用位元記；分數站在「現在輪到的人」這邊看，換人就把 α、β 對調再加負號
    static final int[] LINES = {0007, 0070, 0700, 0111, 0222, 0444, 0421, 0124};
    static int positions = 0;

    static boolean hasLine(int pieces) {
        for (int line : LINES) if ((pieces & line) == line) return true;
        return false;
    }

    static int search(int me, int other, int alpha, int beta, boolean prune) {
        positions++;
        if (hasLine(other)) return -1;
        if ((me | other) == 0777) return 0;
        int best = -2;
        for (int i = 0; i < 9; i++) {
            int cell = 1 << i;
            if (((me | other) & cell) != 0) continue;
            int value = -search(other, me | cell, -beta, -alpha, prune);
            if (value > best) best = value;
            if (best > alpha) alpha = best;
            if (prune && alpha >= beta) break;
        }
        return best;
    }

    public static void main(String[] args) {
        int value = search(0, 0, -2, 2, false);
        System.out.println("minimax: " + value + " (" + positions + " positions)");
        positions = 0;
        value = search(0, 0, -2, 2, true);
        System.out.println("alpha-beta: " + value + " (" + positions + " positions)");
    }
}
`,
      },
      python: {
        builtin: `LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]
positions = 0


def winner(board):
    for a, b, c in LINES:
        if board[a] != "." and board[a] == board[b] == board[c]:
            return 1 if board[a] == "X" else -1
    return 0


def search(board, turn, alpha, beta, prune):
    """prune 是 False 就跟極小極大一樣，每個局面都看"""
    global positions
    positions += 1
    result = winner(board)
    if result or "." not in board:
        return result
    best = -2 if turn == "X" else 2
    for i in range(9):
        if board[i] != ".":
            continue
        value = search(board[:i] + turn + board[i + 1:], "O" if turn == "X" else "X", alpha, beta, prune)
        if turn == "X":
            best = max(best, value)
            alpha = max(alpha, best)  # X 的保底變高
        else:
            best = min(best, value)
            beta = min(beta, best)    # O 能壓得更低
        if prune and alpha >= beta:
            break                     # 剩下的不會影響結果
    return best


value = search(".........", "X", -2, 2, False)
print(f"minimax: {value} ({positions} positions)")
positions = 0
value = search(".........", "X", -2, 2, True)
print(f"alpha-beta: {value} ({positions} positions)")
`,
        handmade: `# 九格用位元記；分數站在「現在輪到的人」這邊看，換人就把 α、β 對調再加負號
LINES = [0o007, 0o070, 0o700, 0o111, 0o222, 0o444, 0o421, 0o124]
positions = 0


def has_line(pieces):
    for line in LINES:
        if pieces & line == line:
            return True
    return False


def search(me, other, alpha, beta, prune):
    global positions
    positions += 1
    if has_line(other):
        return -1
    if me | other == 0o777:
        return 0
    best = -2
    for i in range(9):
        cell = 1 << i
        if (me | other) & cell:
            continue
        value = -search(other, me | cell, -beta, -alpha, prune)
        if value > best:
            best = value
        if best > alpha:
            alpha = best
        if prune and alpha >= beta:
            break
    return best


value = search(0, 0, -2, 2, False)
print(f"minimax: {value} ({positions} positions)")
positions = 0
value = search(0, 0, -2, 2, True)
print(f"alpha-beta: {value} ({positions} positions)")
`,
      },
      output: 'minimax: 0 (549946 positions)\nalpha-beta: 0 (18297 positions)',
    },
    complexity: [
      ['每一步有 b 種走法、往後想 m 步，最壞（順序最差，完全剪不掉）', 'O(b^m)'],
      ['每次都先看到最好的走法', 'O(b^(m/2))'],
    ],
    tryit: [
      { prompt: '你已經算完第一種走法，最差有 4 分。現在看第二種走法，對手的回應一個一個打開，依序是 7、6、4、1。看到第幾個的時候可以停？', extends: 'review',
        options: ['第 1 個', '第 2 個', '第 3 個', '要全部看完'],
        answer: 2,
        why: ['7 比 4 大，這種走法還可能比較好，要繼續看。', '6 還是比 4 大，還不能確定。', '看到 4，表示這種走法最多只有 4 分，不會比手上的好，就可以停了，後面的 1 不用看。', '看到 4 就已經確定不會更好，1 看不看都一樣。'] },
      { prompt: '同一棵樹，用極小極大算出來是 3 分。改用 α-β 剪枝，會得到幾分？',
        options: ['一定是 3 分', '可能比 3 分高', '可能比 3 分低', '看剪掉多少而定'],
        answer: 0,
        why: ['剪掉的都是不會影響結果的部分，答案一定一樣，只是比較快。', '沒有多出新的走法，不會變高。', '被剪掉的走法本來就不會選，不會變低。', '剪多剪少只影響花的時間。'] },
      { prompt: '想讓剪枝剪掉更多，寫下棋程式的時候可以怎麼做？',
        options: ['先看比較可能是好棋的走法，例如吃掉對方的棋', '把走法的順序打亂', '先看最差的走法', '多想幾步'],
        answer: 0,
        why: ['先看到好的，保底一開始就很高，後面的走法很快就被比下去。', '亂排偶爾會比較好，但沒有特別挑，平均起來剪得比較少。', '先看差的，保底一直很低，後面幾乎剪不掉。', '多想幾步要看的局面更多，跟剪掉的比例沒有直接關係。'] },
    ],
    // 沙盒：「看下一個分數」照順序打開，剪掉的那幾格打叉；「換看的順序」換成好的先看、差的先看
    sandbox: {
      ops: [{ op: 'next', label: '看下一個分數' }, { op: 'order', label: '換看的順序' }],
      hint: '目標是少看幾個分數，選出來的還是一樣好。九個分數都蓋著，每次按「看下一個分數」之前，先猜還要不要看。',
      errors: { done: '看完了。按「換看的順序」，看同樣九個分數會差多少。' },
      init() { return { order: 0, step: 0, last: null, error: null }; },
      apply(s, op) {
        if (op === 'order') return { order: (s.order + 1) % ORDERS.length, step: 0, last: { op }, error: null };
        return s.step === TRACES[s.order].length ? { ...s, last: { op }, error: 'done' } : { ...s, step: s.step + 1, last: { op }, error: null };
      },
      label(op, s) {
        const { title, names, leaves } = ORDERS[s.order], steps = TRACES[s.order];
        if (op === 'order') return `${title}\n一樣是這九個分數，看看這次要打開幾個`;
        const { i, j, low, cut, before, alpha, closed } = steps[s.step - 1];
        const seen = `看走${names[i]}的 ${leaves[i][j]}`, done = s.step === steps.length ? `，一共看了 ${steps.length} 個` : '';
        if (cut) return `${seen}：不比保底的 ${before} 好\n後面 ${leaves[i].length - 1 - j} 個不用看${done}`;
        if (closed) return `${seen}：走${names[i]}最差有 ${low} 分\n目前的保底是 ${alpha}${done}`;
        return `${seen}\n對手目前能壓到 ${low}，${before === null ? '還沒有保底可以比' : `比保底的 ${before} 好，繼續看`}`;
      },
    },
    draw(kit, s) {
      const { FILL, NEW } = kit, { leaves, names } = ORDERS[s.order], steps = TRACES[s.order].slice(0, s.step), now = steps.at(-1);
      const seen = new Map(steps.map(st => [`${st.i}${st.j}`, st]));
      const cutAt = new Map(steps.filter(st => st.cut).map(st => [st.i, st.j]));
      return tree().draw(kit, {
        leaves: leaves.map((scores, i) => scores.map((score, j) => (seen.has(`${i}${j}`) ? score : '？'))), names,
        mine: now && now.alpha !== null ? `${now.alpha}` : null, lit: now ? now.i : null, pick: null,
        theirs: leaves.map((_, i) => { const own = steps.filter(st => st.i === i).at(-1); return own ? `${own.low}` : null; }),
        leaf: (i, j) => (cutAt.has(i) && j > cutAt.get(i) ? 'cut' : now && now.i === i && now.j === j ? NEW : seen.has(`${i}${j}`) ? FILL : '#ffffff'),
      });
    },
  };
  page.orders = { ORDERS, TRACES };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'alpha_beta', page);
})(typeof window !== 'undefined' ? window : globalThis);
