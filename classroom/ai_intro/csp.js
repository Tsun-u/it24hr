// classroom/ai_intro/csp.js — 人工智慧概論小教室「限制滿足問題」這一頁：講義內容、五個人排五天班的沙盒（寫法見 classroom-handout skill）
(function (root) {
  const DAYS = ['週二', '週三', '週四', '週五', '週六'], PEOPLE = ['小安', '小柏', '小晴', '小杰', '小雯'];
  // 每一天誰可以上班（人的編號）；每個人剛好上一天
  const CAN = [[2, 3, 4], [0, 3, 4], [2, 3, 4], [0, 1, 3], [0, 2]];

  // 照日期一天一天填：填進去才發現那個人已經排過，或後面排不下去，就退回來換人
  function inOrder() {
    const steps = [], shift = Array(DAYS.length).fill(null);
    let tries = 0;
    const go = (d) => {
      if (d === DAYS.length) return true;
      for (const p of CAN[d]) {
        tries++;
        const taken = shift.indexOf(p);
        if (taken >= 0) { steps.push({ shift: [...shift], options: CAN, day: d, person: p, ok: false, tries, why: `${PEOPLE[p]}已經排在${DAYS[taken]}` }); continue; }
        shift[d] = p;
        steps.push({ shift: [...shift], options: CAN, day: d, person: p, ok: true, tries, why: d === DAYS.length - 1 ? '五天都排好了' : `先排下去，再看${DAYS[d + 1]}` });
        if (go(d + 1)) return true;
        shift[d] = null;
      }
      return false;
    };
    go(0);
    return steps;
  }
  // 先填選項最少的那一天，填完馬上把這個人從其他天刪掉
  function fewestFirst() {
    const steps = [], shift = Array(DAYS.length).fill(null);
    let options = CAN.map(list => [...list]), tries = 0;
    while (shift.includes(null)) {
      const left = DAYS.map((_, d) => d).filter(d => shift[d] === null);
      const d = left.reduce((a, b) => (options[b].length < options[a].length ? b : a)), p = options[d][0], count = options[d].length;
      shift[d] = p; tries++;
      options = options.map((list, k) => (k === d ? [p] : list.filter(x => x !== p)));
      steps.push({ shift: [...shift], options, day: d, person: p, ok: true, tries, why: shift.includes(null) ? `${DAYS[d]}只剩 ${count} 個人可以選，最先處理；${PEOPLE[p]}從其他天刪掉` : '五天都排好了' });
    }
    return steps;
  }
  const WAYS = [{ name: '照日期順序', steps: inOrder() }, { name: '先填選項最少的', steps: fewestFirst() }];

  const page = {
    definition: '限制滿足問題（constraint satisfaction problem，CSP）是有一堆空格要填，每一格有幾個選項，填完之後所有的規定都要符合。',
    analogy: '一家店有五個人，每個人一週要上一天班，各自都有不能來的日子。你從週二開始一天一天排，排到週六才發現剩下的那個人週六不能來。要從哪一天開始改？',
    review: [
      '先看小一點的：三天、三個人，每個人上一天。週二小安、小柏都可以，週三小柏、小晴都可以，週四只有小安可以。你會從哪一天開始排？',
      { text: '照日期排的話，週二先排小安，週三排小柏，到了週四就沒有人了，只好退回去改。這種「試到不行就退回來換一個」的做法叫回溯。可是仔細看，週四從一開始就只有小安可以選。', see: 'algorithms/backtracking' },
      { quote: '先處理選項最少的那一格，填完馬上把別格不能再選的刪掉。' },
    ],
    summary: '不用從週二開始改，要從一開始就換順序：先排最難找人的那一天，每排好一個人，就從其他天把他刪掉，這樣很早就看得出會不會卡住。下次要同時顧很多條件，不管是排班、排行程還是分組，先找出「最沒有選擇」的那一格，從它開始。',
    frames: ['swap', 'fill', 'fill', 'fill', 'fill', 'fill'],
    uses: [
      '排班、排課、排考試：同一個人不能同時在兩個地方，同一間教室不能同時有兩堂課。',
      { text: '數獨：每一格可以填 1 到 9，同一行、同一列、同一個九宮格不能重複。玩的時候先找「只能填一個數字」的格子，用的就是這一頁的方法。', see: 'algorithms/np_complete' },
      '地圖上色：只有四種顏色，相鄰的區域不能同色，每一區要塗哪一種。',
      '選電腦零件：主機板、處理器、記憶體的規格要互相配得起來，選了一個，其他零件能選的就變少。',
    ],
    concept: [
      '一個限制滿足問題要講清楚三件事：有哪些空格，叫變數（variable）；每一格可以填什麼，叫值域（domain）；有哪些規定，叫限制（constraint）。排班表的變數是五天，值域是那天可以來的人，限制是每個人只能上一天。',
      '最基本的解法是回溯：一格一格填，違反規定就換一個，都不行就退回上一格。它一定找得到答案，或確定沒有答案，但是常常要到很後面才發現前面錯了。',
      '第一個改進是早一點發現。每填一格，就把其他格不能再選的值刪掉，叫前向檢查（forward checking）。如果有一格被刪到一個選項都不剩，就知道這條路走不通，馬上退回來，不用等真的填到那一格。',
      '第二個改進是先挑難的。每次都先填選項最少的那一格，英文叫 minimum remaining values，意思是「剩下的選項最少」。反正它最容易卡住，早一點碰到，退回來的時候丟掉的工夫就比較少。',
      '這一頁的班表，照日期順序要試 26 次才排得好，用上面兩個改進只要 5 次。空格越多，差距會越大。不過它沒有改變問題本身的難度，碰到特別難的排法，還是可能要試很久。',
    ],
    traps: [
      { wrong: '先把好排的排完，難的最後再處理', right: '難的留到最後，常常就排不進去了，前面做好的還要拆掉。先排選擇最少的，好排的本來就容易調整。' },
      { wrong: '刪掉選項之後，剩下的隨便選都會成功', right: '刪掉的是「現在就知道不行」的。剩下的選項之間還可能互相衝突，所以有時候還是要退回來。' },
      { wrong: '找不到答案，是程式寫錯了', right: '規定太多的時候可能真的沒有答案。全部的可能都退回來試過，還是填不滿，就代表要放寬某一條規定。' },
      { wrong: '限制滿足問題會找出最好的安排', right: '它找的是「全部規定都符合」的安排，找到一個就停。想要大家最滿意的那一種，要另外算分數再比較。' },
    ],
    code: {
      c: {
        builtin: `#include <stdbool.h>
#include <stdio.h>
#include <string.h>

/* 五天各有誰可以來，A 到 E 是五個人，每個人只上一天 */
const char *can[5] = {"CDE", "ADE", "CDE", "ABD", "AC"};
char shift[6];
int tries;

/* 照日期順序，試到不行就退回來 */
bool in_order(int day) {
    if (day == 5) return true;
    for (const char *p = can[day]; *p != '\\0'; p++) {
        tries++;
        if (strchr(shift, *p) != NULL) continue;    /* 這個人排過了 */
        shift[day] = *p;
        if (in_order(day + 1)) return true;
        shift[day] = '.';
    }
    return false;
}

/* 還沒排的日子裡，挑可以來的人最少的那一天；options 是每一天剩下的人 */
bool fewest_first(char options[5][6]) {
    int day = -1;
    for (int d = 0; d < 5; d++) {
        if (shift[d] == '.' && (day == -1 || strlen(options[d]) < strlen(options[day]))) day = d;
    }
    if (day == -1) return true;
    for (const char *p = options[day]; *p != '\\0'; p++) {
        tries++;
        char next[5][6];
        bool stuck = false;
        for (int d = 0; d < 5; d++) {               /* 把這個人從其他天刪掉 */
            int n = 0;
            for (const char *q = options[d]; *q != '\\0'; q++) if (*q != *p) next[d][n++] = *q;
            next[d][n] = '\\0';
            if (n == 0 && d != day && shift[d] == '.') stuck = true;
        }
        if (stuck) continue;                        /* 有一天沒有人了，這條路走不通 */
        shift[day] = *p;
        if (fewest_first(next)) return true;
        shift[day] = '.';
    }
    return false;
}

int main(void) {
    strcpy(shift, ".....");
    in_order(0);
    printf("in order: %s, %d tries\\n", shift, tries);
    strcpy(shift, ".....");
    tries = 0;
    char options[5][6];
    for (int d = 0; d < 5; d++) strcpy(options[d], can[d]);
    fewest_first(options);
    printf("fewest options first: %s, %d tries\\n", shift, tries);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 每一天可以來的人用五個位元記：第 0 位是 A、第 4 位是 E。刪掉一個人就是把那一位清成 0 */
enum { A = 1, B = 2, C = 4, D = 8, E = 16 };
const int can[5] = {C | D | E, A | D | E, C | D | E, A | B | D, A | C};
int shift[5], tries;   /* shift[d] 是那天排的人（一個位元），0 是還沒排 */

int count_bits(int x) {
    int n = 0;
    for (; x != 0; x &= x - 1) n++;     /* 每次清掉最右邊的 1 */
    return n;
}

int in_order(int day, int used) {
    if (day == 5) return 1;
    for (int p = 1; p <= E; p <<= 1) {
        if (!(can[day] & p)) continue;
        tries++;
        if (used & p) continue;
        shift[day] = p;
        if (in_order(day + 1, used | p)) return 1;
        shift[day] = 0;
    }
    return 0;
}

int fewest_first(int used) {
    int day = -1;
    for (int d = 0; d < 5; d++) {
        if (shift[d] == 0 && (day == -1 || count_bits(can[d] & ~used) < count_bits(can[day] & ~used))) day = d;
    }
    if (day == -1) return 1;
    for (int p = 1; p <= E; p <<= 1) {
        if (!(can[day] & ~used & p)) continue;
        tries++;
        int stuck = 0;
        for (int d = 0; d < 5; d++) if (d != day && shift[d] == 0 && (can[d] & ~(used | p)) == 0) stuck = 1;
        if (stuck) continue;
        shift[day] = p;
        if (fewest_first(used | p)) return 1;
        shift[day] = 0;
    }
    return 0;
}

void report(const char *name) {
    printf("%s: ", name);
    for (int d = 0; d < 5; d++) {
        int letter = 0;
        while (shift[d] >> letter != 1) letter++;
        putchar('A' + letter);
        shift[d] = 0;
    }
    printf(", %d tries\\n", tries);
    tries = 0;
}

int main(void) {
    in_order(0, 0);
    report("in order");
    fewest_first(0);
    report("fewest options first");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <algorithm>
#include <iostream>
#include <string>
#include <vector>

// 五天各有誰可以來，A 到 E 是五個人，每個人只上一天
const std::vector<std::string> can = {"CDE", "ADE", "CDE", "ABD", "AC"};
std::string shift = ".....";
int tries = 0;

// 照日期順序，試到不行就退回來
bool in_order(int day) {
    if (day == 5) return true;
    for (char p : can[day]) {
        tries++;
        if (shift.find(p) != std::string::npos) continue;  // 這個人排過了
        shift[day] = p;
        if (in_order(day + 1)) return true;
        shift[day] = '.';
    }
    return false;
}

// 還沒排的日子裡，挑可以來的人最少的那一天；options 是每一天剩下的人
bool fewest_first(const std::vector<std::string> &options) {
    int day = -1;
    for (int d = 0; d < 5; d++) {
        if (shift[d] == '.' && (day == -1 || options[d].size() < options[day].size())) day = d;
    }
    if (day == -1) return true;
    for (char p : options[day]) {
        tries++;
        std::vector<std::string> next = options;
        bool stuck = false;
        for (int d = 0; d < 5; d++) {  // 把這個人從其他天刪掉
            next[d].erase(std::remove(next[d].begin(), next[d].end(), p), next[d].end());
            if (next[d].empty() && d != day && shift[d] == '.') stuck = true;
        }
        if (stuck) continue;           // 有一天沒有人了，這條路走不通
        shift[day] = p;
        if (fewest_first(next)) return true;
        shift[day] = '.';
    }
    return false;
}

int main() {
    in_order(0);
    std::cout << "in order: " << shift << ", " << tries << " tries\\n";
    shift = ".....";
    tries = 0;
    fewest_first(can);
    std::cout << "fewest options first: " << shift << ", " << tries << " tries\\n";
}
`,
        handmade: `#include <iostream>

// 每一天可以來的人用五個位元記：第 0 位是 A、第 4 位是 E。刪掉一個人就是把那一位清成 0
enum { A = 1, B = 2, C = 4, D = 8, E = 16 };
const int can[5] = {C | D | E, A | D | E, C | D | E, A | B | D, A | C};
int shift[5], tries = 0;  // shift[d] 是那天排的人（一個位元），0 是還沒排

int count_bits(int x) {
    int n = 0;
    for (; x != 0; x &= x - 1) n++;  // 每次清掉最右邊的 1
    return n;
}

bool in_order(int day, int used) {
    if (day == 5) return true;
    for (int p = 1; p <= E; p <<= 1) {
        if (!(can[day] & p)) continue;
        tries++;
        if (used & p) continue;
        shift[day] = p;
        if (in_order(day + 1, used | p)) return true;
        shift[day] = 0;
    }
    return false;
}

bool fewest_first(int used) {
    int day = -1;
    for (int d = 0; d < 5; d++) {
        if (shift[d] == 0 && (day == -1 || count_bits(can[d] & ~used) < count_bits(can[day] & ~used))) day = d;
    }
    if (day == -1) return true;
    for (int p = 1; p <= E; p <<= 1) {
        if (!(can[day] & ~used & p)) continue;
        tries++;
        bool stuck = false;
        for (int d = 0; d < 5; d++) if (d != day && shift[d] == 0 && (can[d] & ~(used | p)) == 0) stuck = true;
        if (stuck) continue;
        shift[day] = p;
        if (fewest_first(used | p)) return true;
        shift[day] = 0;
    }
    return false;
}

void report(const char *name) {
    std::cout << name << ": ";
    for (int &person : shift) {
        int letter = 0;
        while (person >> letter != 1) letter++;
        std::cout << static_cast<char>('A' + letter);
        person = 0;
    }
    std::cout << ", " << tries << " tries\\n";
    tries = 0;
}

int main() {
    in_order(0, 0);
    report("in order");
    fewest_first(0);
    report("fewest options first");
}
`,
      },
      java: {
        builtin: `import java.util.Arrays;

public class Main {
    // 五天各有誰可以來，A 到 E 是五個人，每個人只上一天
    static final String[] CAN = {"CDE", "ADE", "CDE", "ABD", "AC"};
    static char[] shift = ".....".toCharArray();
    static int tries = 0;

    // 照日期順序，試到不行就退回來
    static boolean inOrder(int day) {
        if (day == 5) return true;
        for (char p : CAN[day].toCharArray()) {
            tries++;
            if (new String(shift).indexOf(p) >= 0) continue;  // 這個人排過了
            shift[day] = p;
            if (inOrder(day + 1)) return true;
            shift[day] = '.';
        }
        return false;
    }

    // 還沒排的日子裡，挑可以來的人最少的那一天；options 是每一天剩下的人
    static boolean fewestFirst(String[] options) {
        int day = -1;
        for (int d = 0; d < 5; d++) {
            if (shift[d] == '.' && (day == -1 || options[d].length() < options[day].length())) day = d;
        }
        if (day == -1) return true;
        for (char p : options[day].toCharArray()) {
            tries++;
            String[] next = Arrays.stream(options).map(list -> list.replace("" + p, "")).toArray(String[]::new);  // 把這個人從每一天刪掉
            boolean stuck = false;
            for (int d = 0; d < 5; d++) if (next[d].isEmpty() && d != day && shift[d] == '.') stuck = true;
            if (stuck) continue;  // 有一天沒有人了，這條路走不通
            shift[day] = p;
            if (fewestFirst(next)) return true;
            shift[day] = '.';
        }
        return false;
    }

    public static void main(String[] args) {
        inOrder(0);
        System.out.println("in order: " + new String(shift) + ", " + tries + " tries");
        Arrays.fill(shift, '.');
        tries = 0;
        fewestFirst(CAN);
        System.out.println("fewest options first: " + new String(shift) + ", " + tries + " tries");
    }
}
`,
        handmade: `public class Main {
    // 每一天可以來的人用五個位元記：第 0 位是 A、第 4 位是 E。刪掉一個人就是把那一位清成 0
    static final int A = 1, B = 2, C = 4, D = 8, E = 16;
    static final int[] CAN = {C | D | E, A | D | E, C | D | E, A | B | D, A | C};
    static int[] shift = new int[5];  // shift[d] 是那天排的人（一個位元），0 是還沒排
    static int tries = 0;

    static int countBits(int x) {
        int n = 0;
        for (; x != 0; x &= x - 1) n++;  // 每次清掉最右邊的 1
        return n;
    }

    static boolean inOrder(int day, int used) {
        if (day == 5) return true;
        for (int p = 1; p <= E; p <<= 1) {
            if ((CAN[day] & p) == 0) continue;
            tries++;
            if ((used & p) != 0) continue;
            shift[day] = p;
            if (inOrder(day + 1, used | p)) return true;
            shift[day] = 0;
        }
        return false;
    }

    static boolean fewestFirst(int used) {
        int day = -1;
        for (int d = 0; d < 5; d++) {
            if (shift[d] == 0 && (day == -1 || countBits(CAN[d] & ~used) < countBits(CAN[day] & ~used))) day = d;
        }
        if (day == -1) return true;
        for (int p = 1; p <= E; p <<= 1) {
            if ((CAN[day] & ~used & p) == 0) continue;
            tries++;
            boolean stuck = false;
            for (int d = 0; d < 5; d++) if (d != day && shift[d] == 0 && (CAN[d] & ~(used | p)) == 0) stuck = true;
            if (stuck) continue;
            shift[day] = p;
            if (fewestFirst(used | p)) return true;
            shift[day] = 0;
        }
        return false;
    }

    static void report(String name) {
        StringBuilder names = new StringBuilder();
        for (int d = 0; d < 5; d++) {
            int letter = 0;
            while (shift[d] >> letter != 1) letter++;
            names.append((char) ('A' + letter));
            shift[d] = 0;
        }
        System.out.println(name + ": " + names + ", " + tries + " tries");
        tries = 0;
    }

    public static void main(String[] args) {
        inOrder(0, 0);
        report("in order");
        fewestFirst(0);
        report("fewest options first");
    }
}
`,
      },
      python: {
        builtin: `# 五天各有誰可以來，A 到 E 是五個人，每個人只上一天
CAN = ["CDE", "ADE", "CDE", "ABD", "AC"]
shift = {}  # 哪一天排誰
tries = 0


def in_order(day=0):
    """照日期順序，試到不行就退回來"""
    global tries
    if day == 5:
        return True
    for person in CAN[day]:
        tries += 1
        if person in shift.values():
            continue  # 這個人排過了
        shift[day] = person
        if in_order(day + 1):
            return True
        del shift[day]
    return False


def fewest_first(options):
    """先排可以來的人最少的那一天；options 是還沒排的日子各剩下誰"""
    global tries
    if not options:
        return True
    day = min(options, key=lambda d: len(options[d]))
    for person in options[day]:
        tries += 1
        rest = {d: people.replace(person, "") for d, people in options.items() if d != day}
        if "" in rest.values():
            continue  # 有一天沒有人了，這條路走不通
        shift[day] = person
        if fewest_first(rest):
            return True
        del shift[day]
    return False


def report(name):
    print(f"{name}: {''.join(shift[d] for d in range(5))}, {tries} tries")


in_order()
report("in order")
shift.clear()
tries = 0
fewest_first(dict(enumerate(CAN)))
report("fewest options first")
`,
        handmade: `# 每一天可以來的人用五個位元記：第 0 位是 A、第 4 位是 E。刪掉一個人就是把那一位清成 0
A, B, C, D, E = 1, 2, 4, 8, 16
CAN = [C | D | E, A | D | E, C | D | E, A | B | D, A | C]
shift = [0] * 5  # shift[d] 是那天排的人（一個位元），0 是還沒排
tries = 0


def count_bits(x):
    n = 0
    while x:
        x &= x - 1  # 每次清掉最右邊的 1
        n += 1
    return n


def in_order(day, used):
    global tries
    if day == 5:
        return True
    for person in (A, B, C, D, E):
        if not CAN[day] & person:
            continue
        tries += 1
        if used & person:
            continue
        shift[day] = person
        if in_order(day + 1, used | person):
            return True
        shift[day] = 0
    return False


def fewest_first(used):
    global tries
    day = -1
    for d in range(5):
        if shift[d] == 0 and (day == -1 or count_bits(CAN[d] & ~used) < count_bits(CAN[day] & ~used)):
            day = d
    if day == -1:
        return True
    for person in (A, B, C, D, E):
        if not CAN[day] & ~used & person:
            continue
        tries += 1
        stuck = False
        for d in range(5):
            if d != day and shift[d] == 0 and CAN[d] & ~(used | person) == 0:
                stuck = True
        if stuck:
            continue
        shift[day] = person
        if fewest_first(used | person):
            return True
        shift[day] = 0
    return False


def report(name):
    global tries, shift
    letters = ""
    for person in shift:
        letters += "ABCDE"[count_bits(person - 1)]
    print(f"{name}: {letters}, {tries} tries")
    shift, tries = [0] * 5, 0


in_order(0, 0)
report("in order")
fewest_first(0)
report("fewest options first")
`,
      },
      output: 'in order: CDEBA, 26 tries\nfewest options first: CDEBA, 5 tries',
    },
    complexity: [
      ['n 個空格、每格 d 個選項，最壞的情況（兩種做法都一樣）', 'O(d^n)'],
    ],
    tryit: [
      { prompt: '四天、四個人，每個人上一天。週二：小安、小柏、小晴。週三：小安、小柏。週四：小柏。週五：四個人都可以。先排選項最少的，並且把排過的人從其他天刪掉，週二會是誰？', extends: 'review',
        options: ['小安', '小柏', '小晴', '小杰'],
        answer: 2,
        why: ['週四只能是小柏，週三就只剩小安，所以小安不會在週二。', '小柏要去週四，那天只有他可以。', '週四小柏、週三小安之後，週二只剩小晴，週五就是小杰。', '小杰週二不能來，他只出現在週五的名單。'] },
      { prompt: '填了一格之後，發現另外一格的選項全部被刪光了。接下來該怎麼做？',
        options: ['先填別的格子，也許後面會好', '退回來，把剛剛填的那個換掉', '違反一條規定，把它填滿', '宣布沒有答案'],
        answer: 1,
        why: ['那一格已經沒有東西可以填，再往下填也不會變出選項。', '有一格沒有選項，就代表這條路走不通，越早退回來越省事。', '規定要全部符合，違反一條就不是答案了。', '只是剛剛那個選擇不行，換一個可能就行。要全部試過才能說沒有答案。'] },
      { prompt: '把「排課表」寫成限制滿足問題，每一堂課是一個變數。哪一個是它的值域？',
        options: ['老師不能同時教兩班', '這堂課可以排的時段和教室', '全校有幾堂課', '排得最漂亮的課表'],
        answer: 1,
        why: ['這是規定，屬於限制。', '值域是這一格能填的東西，課表的一格要填的就是時段和教室。', '那是變數有幾個。', '限制滿足只要求符合規定，漂不漂亮要另外比。'] },
    ],
    // 沙盒：「填下一次」走一步、「一路填完」走到底；「換一種填法」在照日期和先填選項最少的之間切換
    sandbox: {
      ops: [{ op: 'fill', label: '填下一次' }, { op: 'run', label: '一路填完' }, { op: 'swap', label: '換一種填法' }],
      hint: '目標是把五天排滿，試的次數愈少愈好。「可」是那天可以來的人，每個人只能上一天。先照日期順序填，再換一種填法比比看。',
      errors: { done: '五天都排好了。按「換一種填法」，比比看要試幾次。' },
      init() { return { way: 0, step: 0, last: null, error: null }; },
      apply(s, op) {
        const { length } = WAYS[s.way].steps;
        if (op === 'swap') return { way: 1 - s.way, step: 0, last: { op }, error: null };
        if (s.step === length) return { ...s, last: { op }, error: 'done' };
        return { ...s, step: op === 'run' ? length : s.step + 1, last: { op }, error: null };
      },
      label(op, s) {
        const { name, steps } = WAYS[s.way];
        if (op === 'swap') return `換成${name}\n從空的班表重新開始`;
        const { day, person, ok, why, tries } = steps[s.step - 1];
        return `第 ${tries} 次：${DAYS[day]}填${PEOPLE[person]}${ok ? '' : '，不行'}\n${why}`;
      },
    },
    // 班表：每列一天、每欄一個人；排好的藍色、這一次填的黃色、被刪掉的打叉、本來就不能來的留白
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const HEAD = 48, COL = 53, ROW = 32, W = HEAD + COL * 5 + 6, H = ROW * 6 + 30;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.3, roughness: 0.8, fillStyle: 'solid' };
      const { name, steps } = WAYS[s.way], now = steps[s.step - 1], shift = now ? now.shift : [], options = now ? now.options : CAN;
      PEOPLE.forEach((p, c) => svgText(svg, 3 + HEAD + (c + 0.5) * COL, ROW / 2 + 2, p, 13));
      DAYS.forEach((d, r) => {
        const y = 2 + (r + 1) * ROW;
        svgText(svg, 3 + HEAD / 2, y + ROW / 2, d, 13);
        PEOPLE.forEach((_, c) => {
          const here = now && now.day === r && now.person === c, set = shift[r] === c, can = CAN[r].includes(c);
          svg.append(rc.rectangle(3 + HEAD + c * COL, y, COL, ROW, { ...line, fill: here ? NEW : set ? FILL : '#ffffff', seed: 780 + r * 5 + c }));
          const text = set ? '上班' : here ? '不行' : !can ? '' : options[r].includes(c) ? '可' : '✕';
          if (text) svgText(svg, 3 + HEAD + (c + 0.5) * COL, y + ROW / 2, text, 13);
        });
      });
      svgText(svg, W / 2, ROW * 6 + 16, `${name}：試了 ${now ? now.tries : 0} 次`, 13);
      return svg;
    },
  };
  page.shifts = { DAYS, PEOPLE, CAN, WAYS };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'csp', page);
})(typeof window !== 'undefined' ? window : globalThis);
