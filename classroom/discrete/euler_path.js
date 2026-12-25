// classroom/discrete/euler_path.js — 離散數學小教室「一筆畫與尤拉路徑」這一頁：講義內容、在「口、日、田」三個字上一筆一筆走的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 三張圖：點的位置、邊（兩個點的名字接在一起）、沙盒照著走的路線（一串點）。田字走不完，路線是走得最遠的一種
  const GRAPHS = {
    kou: { name: '口', at: { A: [100, 50], B: [220, 50], C: [100, 150], D: [220, 150] }, edges: ['AB', 'BD', 'CD', 'AC'], route: 'ABDCA' },
    ri: { name: '日', at: { A: [100, 34], B: [220, 34], C: [100, 100], D: [220, 100], E: [100, 166], F: [220, 166] },
      edges: ['AB', 'AC', 'BD', 'CD', 'CE', 'DF', 'EF'], route: 'CABDCEFD' },
    tian: { name: '田', at: { A: [94, 34], B: [160, 34], C: [226, 34], D: [94, 100], E: [160, 100], F: [226, 100], G: [94, 166], H: [160, 166], I: [226, 166] },
      edges: ['AB', 'BC', 'DE', 'EF', 'GH', 'HI', 'AD', 'DG', 'BE', 'EH', 'CF', 'FI'], route: 'FCBEDGHEFIH' },
  };
  const same = (edge, a, b) => edge === a + b || edge === b + a;
  const degree = (g, v) => g.edges.filter(e => e.includes(v)).length;
  const oddVertices = (g) => Object.keys(g.at).filter(v => degree(g, v) % 2 === 1);
  // 判斷法則：接了奇數條邊的點有 0 個可以走回原點，2 個可以走完但回不來，其他走不完
  const verdict = (g) => ({ 0: 'circuit', 2: 'path' }[oddVertices(g).length] || 'none');
  const walked = (g, step) => Array.from({ length: step }, (_, i) => g.edges.find(e => same(e, g.route[i], g.route[i + 1])));
  const VERDICT_TEXT = {
    circuit: '每個點都接了偶數條邊：從哪一點出發都走得完，而且會回到出發的點',
    path: '走得完，但要從其中一個出發，在另一個結束',
    none: '怎麼走都會剩下邊',
  };

  const page = {
    layout: 'math',
    definition: '尤拉路徑（Euler path）是把一張圖的每一條邊都剛好走過一次的走法。走完剛好回到出發的點，叫尤拉迴路（Euler circuit）。',
    analogy: '拿一枝筆寫「日」這個字：筆尖不離開紙，每一段線只能畫一次，畫得出來嗎？換成「田」呢？',
    summary: '「日」畫得出來，「田」畫不出來。看每個交叉點接了幾段線：「日」只有中間那兩個點接了三段，從其中一個起筆、在另一個收筆就行；「田」有四個點接了三段，一筆畫不完。下次遇到一筆畫的遊戲，或是要排一條每條街剛好走一次的路線，你就知道不用一條一條試：數每個點接了幾條邊，奇數的點有幾個就知道答案。',
    frames: ['walk', 'walk', 'walk', 'walk', 'walk', 'walk', 'walk'],
    uses: [
      '一筆畫的益智遊戲：能不能畫完、該從哪裡下筆，數一下每個點接了幾條線就知道。',
      '郵差送信、垃圾車收垃圾、剷雪車清馬路，都希望每一條街剛好走一次。街道是邊，路口是點，問的就是有沒有尤拉迴路。',
      '繪圖機、雷射切割機要畫一個圖案，筆或雷射頭抬起來再放下去都要花時間。圖案能一筆畫完，就不用抬。',
      { text: '把路口和街道畫成點和邊之後怎麼存進電腦、怎麼一個一個走過去，是資料結構的圖那一頁在講的。', see: 'ds/graph' },
    ],
    concept: [
      '把問題畫成圖（graph）：交叉的地方是點（vertex），連接兩個點的線是邊（edge）。一個點接了幾條邊，叫它的度數（degree）。「日」字有 6 個點、7 條邊，四個角的度數是 2，中間橫線兩端的點度數是 3。這一頁的判斷方法出自十八世紀的瑞士數學家尤拉（Euler，也譯作歐拉），所以用他的名字命名。',
      '判斷的方法只看度數是奇數的點有幾個（圖要是連在一起的）。0 個：有尤拉迴路，從哪一點出發都可以，走完回到原點。剛好 2 個：有尤拉路徑，一定要從其中一個出發，在另一個結束。其他情況：一筆畫不完。',
      '為什麼看奇數？走的時候每經過一個點，都是「從一條邊進來、從另一條邊出去」，一次用掉那個點的兩條邊。所以中途經過的點，邊一定是成對用掉的，度數要是偶數。只有起點（第一步只出去）和終點（最後一步只進來）可以多出一條。',
      '每條邊有兩端，會讓兩個點的度數各加 1，所以整張圖的度數加起來一定是邊數的兩倍，是偶數。這表示度數是奇數的點一定有偶數個：可能是 0、2、4 個，不會是 1 個或 3 個。',
      { text: '要小心另一個長得很像的問題：每個「點」剛好經過一次，叫漢米爾頓路徑（Hamiltonian path，以十九世紀的愛爾蘭數學家漢米爾頓命名）。它沒有這種數一數就知道的判斷方法，是有名的難題。', see: 'algorithms/np_complete' },
    ],
    examples: [
      { title: '例題 1：「日」字可以一筆畫完嗎？要從哪裡下筆？',
        steps: [
          { line: '6 個點：四個角，加上中間橫線的左右兩端', why: '先找出所有交叉和轉彎的地方當作點。' },
          { line: '四個角：度數 2　　中間兩點：度數 3', why: '數每個點接了幾段線。角只接兩段，中間的點往上、往下、往旁邊各一段。' },
          { line: '度數是奇數的點：2 個', why: '剛好 2 個，有尤拉路徑。' },
        ],
        answer: '可以。要從中間橫線的一端下筆，最後會停在另一端。從角落下筆一定畫不完。' },
      { title: '例題 2：「田」字可以一筆畫完嗎？不行的話，最少要幾筆？',
        steps: [
          { line: '9 個點：四個角、四邊的中點、正中央', why: '一樣先找點。' },
          { line: '角：度數 2　　四邊的中點：度數 3　　正中央：度數 4', why: '邊上的中點往兩旁各一段、往中央一段，共三段。' },
          { line: '度數是奇數的點：4 個', why: '不是 0 個也不是 2 個，一筆畫不完。' },
          { line: '4 ÷ 2 = 2 筆', why: '每一筆有一個起點和一個終點，最多「消掉」兩個奇數的點。4 個奇數的點至少要 2 筆。' },
        ],
        answer: '不行，最少要 2 筆。' },
      { title: '例題 3（反過來問）：「田」字一筆畫不完。最少要再加幾條線，才能一筆畫完，而且回到起筆的地方？',
        steps: [
          { line: '目標：度數是奇數的點變成 0 個', why: '要畫完又回到起點，需要尤拉迴路，每個點的度數都得是偶數。' },
          { line: '加一條線，兩端的點度數各加 1', why: '所以一條線最多把兩個奇數的點變成偶數。' },
          { line: '4 個奇數的點 ÷ 2 = 2 條線', why: '四邊的中點兩個兩個連起來，例如上邊中點連左邊中點、右邊中點連下邊中點。' },
        ],
        answer: '最少 2 條。加完之後每個點的度數都是偶數，從哪裡起筆都能畫完並回到原點。' },
    ],
    traps: [
      { wrong: '尤拉路徑是每個點都剛好經過一次', right: '是每條「邊」剛好走一次，點可以重複經過。每個點剛好經過一次的是漢米爾頓路徑，是另一個問題。' },
      { wrong: '有兩個奇數的點的時候，從哪裡出發都可以', right: '一定要從其中一個奇數的點出發。從別的點出發，那個點的邊會成對用完，最後一定有邊走不到。' },
      { wrong: '邊數是偶數的圖就可以一筆畫', right: '看的是每個點的度數，不是邊的總數。「田」字有 12 條邊，是偶數，可是有 4 個點的度數是奇數，畫不完。' },
      { wrong: '可能剛好只有一個點的度數是奇數', right: '不可能。所有點的度數加起來是邊數的兩倍，一定是偶數，所以奇數的點一定成雙出現。' },
      { wrong: '每個點的度數都是偶數，就一定能一筆畫完', right: '還要整張圖是連在一起的。兩個分開的「口」每個點度數都是 2，可是筆不離開紙沒辦法從一個跳到另一個。' },
    ],
    code: {
      c: `#include <stdio.h>
#include <string.h>

/* 一張圖用邊的清單表示，每條邊是兩個字母（兩端的點）。數每個點接了幾條邊，再數其中幾個是奇數 */
void report(const char *name, const char *edges[], int edge_count) {
    int degree[26] = {0};
    for (int i = 0; i < edge_count; i++) {
        degree[edges[i][0] - 'A']++;
        degree[edges[i][1] - 'A']++;
    }
    int odd = 0;
    for (int v = 0; v < 26; v++) {
        if (degree[v] % 2 == 1) odd++;
    }
    const char *verdict = odd == 0 ? "circuit" : odd == 2 ? "path" : "none";
    printf("%s: odd vertices %d -> %s\\n", name, odd, verdict);
}

int main(void) {
    const char *kou[] = {"AB", "BD", "CD", "AC"};
    const char *ri[] = {"AB", "AC", "BD", "CD", "CE", "DF", "EF"};
    const char *tian[] = {"AB", "BC", "DE", "EF", "GH", "HI", "AD", "DG", "BE", "EH", "CF", "FI"};
    report("kou", kou, 4);
    report("ri", ri, 7);
    report("tian", tian, 12);
    return 0;
}
`,
      cpp: `#include <iostream>
#include <map>
#include <string>
#include <vector>

// 一張圖用邊的清單表示，每條邊是兩個字母（兩端的點）。數每個點接了幾條邊，再數其中幾個是奇數
void report(const std::string &name, const std::vector<std::string> &edges) {
    std::map<char, int> degree;
    for (const std::string &edge : edges) {
        degree[edge[0]]++;
        degree[edge[1]]++;
    }
    int odd = 0;
    for (const auto &entry : degree) {
        if (entry.second % 2 == 1) odd++;
    }
    std::string verdict = odd == 0 ? "circuit" : odd == 2 ? "path" : "none";
    std::cout << name << ": odd vertices " << odd << " -> " << verdict << "\\n";
}

int main() {
    report("kou", {"AB", "BD", "CD", "AC"});
    report("ri", {"AB", "AC", "BD", "CD", "CE", "DF", "EF"});
    report("tian", {"AB", "BC", "DE", "EF", "GH", "HI", "AD", "DG", "BE", "EH", "CF", "FI"});
}
`,
      java: `import java.util.HashMap;
import java.util.Map;

public class Main {
    // 一張圖用邊的清單表示，每條邊是兩個字母（兩端的點）。數每個點接了幾條邊，再數其中幾個是奇數
    static void report(String name, String[] edges) {
        Map<Character, Integer> degree = new HashMap<>();
        for (String edge : edges) {
            degree.merge(edge.charAt(0), 1, Integer::sum);
            degree.merge(edge.charAt(1), 1, Integer::sum);
        }
        int odd = 0;
        for (int count : degree.values()) {
            if (count % 2 == 1) odd++;
        }
        String verdict = odd == 0 ? "circuit" : odd == 2 ? "path" : "none";
        System.out.println(name + ": odd vertices " + odd + " -> " + verdict);
    }

    public static void main(String[] args) {
        report("kou", new String[] {"AB", "BD", "CD", "AC"});
        report("ri", new String[] {"AB", "AC", "BD", "CD", "CE", "DF", "EF"});
        report("tian", new String[] {"AB", "BC", "DE", "EF", "GH", "HI", "AD", "DG", "BE", "EH", "CF", "FI"});
    }
}
`,
      python: `from collections import Counter


def report(name, edges):
    """一張圖用邊的清單表示，每條邊是兩個字母（兩端的點）。數每個點接了幾條邊，再數其中幾個是奇數"""
    degree = Counter()
    for edge in edges:
        degree[edge[0]] += 1
        degree[edge[1]] += 1
    odd = sum(1 for count in degree.values() if count % 2 == 1)
    verdict = "circuit" if odd == 0 else "path" if odd == 2 else "none"
    print(f"{name}: odd vertices {odd} -> {verdict}")


report("kou", ["AB", "BD", "CD", "AC"])
report("ri", ["AB", "AC", "BD", "CD", "CE", "DF", "EF"])
report("tian", ["AB", "BC", "DE", "EF", "GH", "HI", "AD", "DG", "BE", "EH", "CF", "FI"])
`,
      output: 'kou: odd vertices 0 -> circuit\nri: odd vertices 2 -> path\ntian: odd vertices 4 -> none',
    },
    tryit: [
      { prompt: '一張連在一起的圖有 5 個點，度數分別是 2、2、3、3、4。下面哪一句對？',
        options: ['有尤拉迴路', '有尤拉路徑，但沒有尤拉迴路', '兩種都沒有', '這樣的圖不存在'],
        answer: 1,
        why: ['尤拉迴路要每個點的度數都是偶數，這裡有兩個 3。', '度數是奇數的點剛好 2 個（兩個 3），所以有尤拉路徑：從一個度數 3 的點出發，在另一個結束，回不到原點。', '奇數的點剛好 2 個，走得完。', '度數加起來是 14，是偶數，邊數是 7，沒有矛盾。'] },
      { prompt: '有人說他畫了一張圖，裡面剛好有 3 個點的度數是奇數。這句話？',
        options: ['可能是真的，只是沒有尤拉路徑', '可能是真的，而且有尤拉路徑', '一定是假的', '要看圖有幾條邊'],
        answer: 2,
        why: ['先別管尤拉路徑，這樣的圖根本畫不出來。', '同樣，這樣的圖不存在。', '所有點的度數加起來是邊數的兩倍，一定是偶數。3 個奇數加上其他偶數，總和是奇數，不可能。', '不管有幾條邊，度數的總和都是偶數，所以跟邊數無關。'] },
      { prompt: '一個社區的街道圖裡，有 6 個路口接了奇數條街。垃圾車想把每條街剛好走一次，最少要分成幾趟（每趟一條不重複的路線）？',
        options: ['1 趟', '2 趟', '3 趟', '6 趟'],
        answer: 2,
        why: ['奇數的點不是 0 個或 2 個，一趟走不完。', '兩趟最多消掉 4 個奇數的點，還剩 2 個。', '每一趟有一個起點和一個終點，最多消掉 2 個奇數的點：6 ÷ 2 = 3 趟。', '不用每個奇數的點各跑一趟，一趟可以同時處理兩個（一個當起點、一個當終點）。'] },
    ],
    // 沙盒：三顆鈕各換一張圖（回到還沒走），「走一步」照預先排好的路線走下一條邊
    sandbox: {
      hint: '目標：一筆把每一條邊都剛好走過一次。先挑一個字，數一數哪幾個點接了奇數條邊，再按「走一步」看走不走得完。',
      ops: [...Object.entries(GRAPHS).map(([op, g]) => ({ op, label: `「${g.name}」` })), { op: 'walk', label: '走一步' }],
      init() { return { graph: 'ri', step: 0, last: null, error: null }; },
      apply(s, op) {
        if (op !== 'walk') return { graph: op, step: 0, last: { op }, error: null };
        const end = GRAPHS[s.graph].route.length - 1;
        return { graph: s.graph, step: Math.min(s.step + 1, end), last: { op, stuck: s.step === end }, error: null };
      },
      label(op, s) {
        const g = GRAPHS[s.graph], odd = oddVertices(g), kind = verdict(g), total = g.edges.length;
        if (op !== 'walk') return `「${g.name}」：度數是奇數的點有 ${odd.length} 個${odd.length ? `（${odd.join('、')}）` : ''}\n${VERDICT_TEXT[kind]}`;
        const here = g.route[s.step], done = s.step === g.route.length - 1, left = total - s.step;
        if (s.last.stuck || done) {
          if (left === 0) return `${total} 條邊都走過一次，停在 ${here}${kind === 'circuit' ? '，回到出發的點' : ''}。`;
          return `停在 ${here}：它的邊都走過了，還剩 ${left} 條邊走不到。\n奇數的點有 ${odd.length} 個，${VERDICT_TEXT.none}`;
        }
        return `第 ${s.step} 步：${g.route[s.step - 1]} → ${here}，走了 ${s.step}／${total} 條邊`;
      },
    },
    // 圖：點上寫名字、旁邊寫度數；度數是奇數的點上黃色，走過的邊畫成橘色粗線，筆現在停的點多畫一圈
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const g = GRAPHS[s.graph], W = 320, H = 214, R = 13, WALKED = '#d97706';
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const done = walked(g, s.step);
      g.edges.forEach((edge, i) => {
        const [x1, y1] = g.at[edge[0]], [x2, y2] = g.at[edge[1]], on = done.includes(edge);
        svg.append(rc.line(x1, y1, x2, y2, { stroke: on ? WALKED : INK, strokeWidth: on ? 4 : 1.4, roughness: 0.8, seed: 300 + i }));
      });
      const here = g.route[s.step];
      Object.entries(g.at).forEach(([v, [x, y]], i) => {
        const d = degree(g, v);
        if (v === here) svg.append(rc.circle(x, y, R * 2 + 12, { stroke: WALKED, strokeWidth: 2.4, roughness: 0.7, fill: 'none', seed: 330 + i }));
        svg.append(rc.circle(x, y, R * 2, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: d % 2 === 1 ? NEW : FILL, fillStyle: 'solid', seed: 320 + i }));
        svgText(svg, x, y + 1, v, 13);
        // 度數寫在點的外側：左半邊的點寫在左邊，右半邊的寫在右邊，正中間那一欄的寫在右上
        const side = x < 150 ? -1 : 1, centre = x > 150 && x < 170;
        svgText(svg, centre ? x + 22 : x + side * 30, centre ? y - 16 : y, String(d), 12);
      });
      svgText(svg, W / 2, H - 10, '旁邊的數字：度數　黃色：奇數　橘色：走過的邊和筆的位置', 11);
      return svg;
    },
  };
  // 測試拿這幾個函式檢查路線和判斷
  page.graphs = { GRAPHS, degree, oddVertices, verdict, walked };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('discrete', 'euler_path', page);
})(typeof window !== 'undefined' ? window : globalThis);
