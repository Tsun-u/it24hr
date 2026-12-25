// classroom/data_mining/data_quality.js — 資料探勘小教室「資料長什麼樣子」這一頁：講義內容、決定 12 筆年齡裡哪幾筆不該算進平均的沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 全頁共用的 12 筆會員年齡（編出來的示意資料）：兩筆沒填被記成 0、一筆打錯成 200、一筆 85 歲是真的
  const AGES = [22, 24, 26, 28, 30, 32, 33, 35, 85, 200, 0, 0];
  // 沙盒的三個決定各管哪幾筆
  const GROUPS = { zero: (age) => age === 0, typo: (age) => age === 200, old: (age) => age === 85 };
  const mean = (list) => list.reduce((sum, v) => sum + v, 0) / list.length;
  const median = (list) => { const sorted = [...list].sort((a, b) => a - b); const mid = sorted.length / 2; return sorted.length % 2 ? sorted[Math.floor(mid)] : (sorted[mid - 1] + sorted[mid]) / 2; };
  // 這一筆現在有沒有算進去
  const kept = (s, age) => !Object.keys(GROUPS).some(key => s[key] && GROUPS[key](age));
  const summary = (s) => { const used = AGES.filter(age => kept(s, age)); return { count: used.length, mean: mean(used), median: median(used) }; };
  const num = (v) => String(Math.round(v * 10) / 10);

  const sandbox = {
    hint: '運動中心想知道會員平均幾歲。下面 12 筆裡，哪幾筆不該算進去？一筆一筆決定，看平均和中位數怎麼動；同一顆再按一次，就把它放回來。',
    ops: [{ op: 'zero', label: '沒填的不算' }, { op: 'typo', label: '拿掉 200 歲' }, { op: 'old', label: '拿掉 85 歲' }],
    init: () => ({ zero: false, typo: false, old: false }),
    apply(s, op) { return op === 'start' ? sandbox.init() : { ...s, [op]: !s[op] }; },
    label(op, s) {
      const { count, mean: average, median: middle } = summary(s);
      const head = `用 ${count} 筆算：平均 ${num(average)} 歲，中位數 ${num(middle)} 歲`;
      if (s.old) return `${head}\n85 歲的會員是真的，不該拿掉\n少見的值先問怎麼來的，再決定`;
      if (s.zero && s.typo) return `${head}\n剩下 ${count} 筆都是真的會員\n85 歲少見但是真的，所以留著`;
      if (s.typo) return `${head}\n200 歲拿掉了，沒填的 0 歲還在\n看起來合理，其實是被 0 拉低的`;
      if (s.zero) return `${head}\n沒填的不算了，200 歲還在\n一筆打錯的，就把平均拉到 ${num(average)} 歲`;
      return `${head}\n兩個 0 歲是沒填，200 歲是打錯\n全算進去，跟櫃檯看到的對不上`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '社區運動中心想知道會員平均幾歲，好決定要開什麼課。把 12 位會員的年齡加起來除以 12，得到 42.9 歲。可是櫃檯每天看到的，大多是二三十歲的人。是櫃檯看錯了，還是算錯了？',
    summary: '都沒有錯，是資料裡混了不該算的東西：兩位沒填年齡的被記成 0 歲，一位打錯成 200 歲。把這三筆拿掉，平均是 35 歲。那位 85 歲的會員很少見，但他是真的，所以留著。方法再厲害，吃進去的是什麼，算出來的就是什麼。下次拿到一份資料，先別急著算，花一分鐘看每一欄的最小值、最大值、沒填的有幾筆，很多怪事在這一步就會自己現形。',
    review: [
      '上一頁說，資料探勘大部分的時間花在收集和清理。清理之前，要先知道手上的資料長什麼樣子。',
      '先想想看：開場那 12 筆年齡是 22、24、26、28、30、32、33、35、85、200、0、0。你覺得哪幾筆有問題？它們是同一種問題嗎？有沒有哪一筆看起來怪，其實不該動？',
      { quote: '這一頁要學會的事：動手算之前，先一欄一欄看：這一欄是哪一種資料、沒填的被記成什麼、有沒有不可能的值。少見的值，先問它是怎麼來的。' },
    ],
    frames: ['start', 'typo', 'zero', 'old'],
    concept: [
      '一份資料通常是一張表：一列是一筆紀錄（一位會員、一張發票），一欄是一個屬性（attribute），也叫特徵（feature），例如年齡、方案、滿意度。',
      '屬性分成幾種，能做的事不一樣。數值（numeric）：年齡、身高、消費金額，可以加減、算平均。類別（nominal）：血型、方案、縣市，只有「一樣」和「不一樣」，能做的是數每一種有幾筆、看哪一種最多。順序（ordinal）：滿意度「不滿意、普通、滿意」、衣服尺寸 S、M、L，排得出先後，但相鄰兩級差多少並不固定。只有兩種值的（有沒有續約）叫二元（binary），是類別的特例。',
      '用數字記下來的，不一定是數值。郵遞區號、座號、會員編號都寫成數字，但它們只是名字：兩個郵遞區號相加沒有意義，算出「平均郵遞區號」也不代表任何地方。判斷的方法是問：這兩個值相減，得到的東西有意義嗎？',
      '遺漏值（missing value）：這一格沒有資料。可能是沒填、不適用（沒有車的人不會有車牌），或是量不到。麻煩在於它常常被記成一個看起來正常的值：0、−1、999、空白、「無」。拿到資料要先問清楚，這份資料用什麼代表「沒有」。',
      '離群值（outlier）：跟其他大多數的值差很多。它可能是錯的（200 歲、把公克填成公斤），也可能是真的（85 歲的會員）。有時候它正是要找的東西：信用卡的盜刷、機器快壞掉之前的讀數，都是離群值。所以看到離群值，第一件事是查它怎麼來的，不是刪掉。',
      { text: '遺漏值和離群值對不同的算法影響不一樣。平均數會被一筆極端的值拉著跑；中位數只看排在中間的那一筆，穩得多。開場那 12 筆的平均是 42.9，中位數是 29。', see: 'probability/data_summary' },
      '實際動手時，每一欄先看幾個數字：有幾筆、沒填的有幾筆、最小值、最大值、有幾種不同的值。年齡的最小值是 0、最大值是 200，一眼就知道要查。這個動作叫做資料剖析（data profiling），是清理之前的第一步。',
    ],
    traps: [
      { wrong: '用數字記錄的欄位，就可以拿來算平均', right: '郵遞區號、座號、會員編號是用數字寫的名字，屬於類別。先問「兩個值相減有沒有意義」，有才是數值。' },
      { wrong: '沒填的欄位當成 0 就好', right: '0 本身是一個值：氣溫 0 度、存款 0 元都是真的。把沒填的記成 0，之後就分不出哪些是真的 0。沒填要用另外的方式標記，計算時跳過。' },
      { wrong: '離群值就是錯的資料，刪掉就乾淨了', right: '離群值可能是真的，而且可能最重要。刪之前先查它怎麼來的：打錯的修正或拿掉，真的就留著，並且記下來處理過什麼。' },
      { wrong: '滿意度填 1 到 5 分，算出平均 3.2 分，就知道大家的感受', right: '這是順序資料，1 到 2 分和 4 到 5 分的差距不見得一樣大。平均可以當粗略的參考，直接看每一種分數各有幾個人，會準得多：一半 1 分、一半 5 分，和全部都 3 分，平均一樣是 3。' },
      { wrong: '資料量夠大，少數幾筆髒資料的影響會被稀釋掉', right: '隨機的小誤差會互相抵消，照同一個規則出錯的不會。所有沒填的年齡都被記成 0，資料越多，被記成 0 的也越多，平均一樣被拉低。' },
    ],
    examples: [
      { title: '例題 1：開場的 12 筆年齡。全部算進去的平均是多少？把兩個 0 和 200 拿掉之後呢？',
        steps: [
          { line: '$22 + 24 + 26 + 28 + 30 + 32 + 33 + 35 + 85 + 200 + 0 + 0 = 515$', why: '先把 12 筆全部加起來。' },
          { line: '$515 \\div 12 \\approx 42.9$', why: '除以 12 筆，這就是開場算出來的數字。' },
          { line: '$515 - 200 - 0 - 0 = 315$', why: '拿掉打錯的 200 和兩個其實是沒填的 0。' },
          { line: '$315 \\div 9 = 35$', why: '剩下 9 筆，要除以 9，不是 12。' },
        ],
        answer: '全部算進去是 42.9 歲，拿掉三筆之後是 35 歲。分母要跟著改：沒填的人不能算進人數裡。' },
      { title: '例題 2：會員表有五欄：年齡、方案（月繳、年繳、單次）、滿意度（不滿意、普通、滿意）、郵遞區號、有沒有續約。各是哪一種資料？',
        steps: [
          { line: '年齡：數值', why: '30 歲減 22 歲是 8 歲，相減有意義，可以算平均。' },
          { line: '方案：類別', why: '月繳、年繳、單次沒有誰大誰小，只能數各有幾個人。' },
          { line: '滿意度：順序', why: '排得出先後，但「不滿意到普通」和「普通到滿意」差多少並不固定。' },
          { line: '郵遞區號：類別', why: '雖然是數字，兩個郵遞區號相減沒有意義，它只是地區的名字。' },
          { line: '有沒有續約：二元', why: '只有兩種值，是類別的特例。' },
        ],
        answer: '一欄數值、一欄順序、三欄類別（其中一欄是二元）。能算平均的只有年齡。' },
      { title: '例題 3：一份 200 筆的問卷，「年齡」有 30 筆沒填，「年收入」有 150 筆沒填。各缺了多少比例？',
        steps: [
          { line: '$30 \\div 200 = 15\\%$', why: '年齡缺了一成半，剩下的 170 筆還夠看出大致的樣子。' },
          { line: '$150 \\div 200 = 75\\%$', why: '年收入只剩 50 筆有填。' },
        ],
        answer: '年齡缺 15%，年收入缺 75%。缺得多的那一欄還要多想一步：願意填年收入的 50 個人，很可能跟不願意填的 150 個人不一樣，拿這 50 筆來代表全部並不可靠。' },
    ],
    tryit: [
      { extends: 'review', prompt: '同樣那 12 筆年齡，把兩個 0 和 200 拿掉之後，中位數是多少？',
        options: ['28', '29', '30', '35'], answer: 2,
        why: [
          '28 是只拿掉 200、兩個 0 還留著時（11 筆）的中位數。',
          '29 是 12 筆全部算進去時的中位數。',
          '剩下 9 筆由小到大是 22、24、26、28、30、32、33、35、85，正中間的第 5 筆是 30。',
          '35 是這 9 筆的平均數，被 85 歲那一筆往上拉了一些。',
        ] },
      { prompt: '下面哪一欄適合拿來算平均？',
        options: ['郵遞區號', '血型', '每個月來運動的次數', '會員編號'], answer: 2,
        why: [
          '郵遞區號是地區的名字，相加相減沒有意義。',
          '血型是類別，只能數每一種有幾個人。',
          '次數是數值：來 8 次比來 3 次多 5 次，相減有意義，平均也有意義。',
          '會員編號只是用來認人的名字。',
        ] },
      { prompt: '問卷的「每月收入」那一欄，大家都填 3 到 8 萬，只有一筆是 500 萬。第一步該做什麼？',
        options: ['直接把這一筆刪掉', '照樣算平均，一筆影響不大', '先查這一筆是怎麼來的', '把它改成 8 萬'], answer: 2,
        why: [
          '它可能是真的。先查再決定，刪了就回不來。',
          '一筆 500 萬會把平均拉高很多：19 個人平均 5 萬，加上它變成大約 30 萬。',
          '可能是把年收入填進去了、多打一個 0，也可能真的有這位會員。知道原因，才知道該修正、拿掉還是留著。',
          '自己編一個數字填進去，等於在資料裡造假。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 把 n 筆由小到大排好（插入排序） */
void sort(double list[], int n) {
    for (int i = 1; i < n; i++) {
        double value = list[i];
        int j = i - 1;
        while (j >= 0 && list[j] > value) {
            list[j + 1] = list[j];
            j--;
        }
        list[j + 1] = value;
    }
}

double mean(double list[], int n) {
    double sum = 0;
    for (int i = 0; i < n; i++) {
        sum += list[i];
    }
    return sum / n;
}

/* 中位數：排好之後正中間的那一筆；筆數是偶數就取中間兩筆的平均 */
double median(double list[], int n) {
    sort(list, n);
    return n % 2 == 1 ? list[n / 2] : (list[n / 2 - 1] + list[n / 2]) / 2;
}

int main(void) {
    double ages[12] = {22, 24, 26, 28, 30, 32, 33, 35, 85, 200, 0, 0};
    double clean[12];
    int kept = 0, missing = 0;
    printf("all: mean %.1f, median %.1f\\n", mean(ages, 12), median(ages, 12));
    /* 0 是沒填，超過 120 歲是不可能的值；其他的留下來 */
    for (int i = 0; i < 12; i++) {
        if (ages[i] == 0) {
            missing++;
        } else if (ages[i] <= 120) {
            clean[kept++] = ages[i];
        }
    }
    printf("clean: mean %.1f, median %.1f\\n", mean(clean, kept), median(clean, kept));
    printf("missing: %d\\n", missing);
    return 0;
}
`,
      cpp: `#include <algorithm>
#include <cstdio>
#include <vector>

double mean(const std::vector<double>& list) {
    double sum = 0;
    for (double value : list) {
        sum += value;
    }
    return sum / list.size();
}

// 中位數：排好之後正中間的那一筆；筆數是偶數就取中間兩筆的平均
double median(std::vector<double> list) {
    std::sort(list.begin(), list.end());
    int n = list.size();
    return n % 2 == 1 ? list[n / 2] : (list[n / 2 - 1] + list[n / 2]) / 2;
}

int main() {
    std::vector<double> ages = {22, 24, 26, 28, 30, 32, 33, 35, 85, 200, 0, 0};
    std::vector<double> clean;
    int missing = 0;
    std::printf("all: mean %.1f, median %.1f\\n", mean(ages), median(ages));
    // 0 是沒填，超過 120 歲是不可能的值；其他的留下來
    for (double age : ages) {
        if (age == 0) {
            missing++;
        } else if (age <= 120) {
            clean.push_back(age);
        }
    }
    std::printf("clean: mean %.1f, median %.1f\\n", mean(clean), median(clean));
    std::printf("missing: %d\\n", missing);
}
`,
      java: `import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class Main {
    static double mean(List<Double> list) {
        double sum = 0;
        for (double value : list) {
            sum += value;
        }
        return sum / list.size();
    }

    // 中位數：排好之後正中間的那一筆；筆數是偶數就取中間兩筆的平均
    static double median(List<Double> list) {
        List<Double> sorted = new ArrayList<>(list);
        Collections.sort(sorted);
        int n = sorted.size();
        return n % 2 == 1 ? sorted.get(n / 2) : (sorted.get(n / 2 - 1) + sorted.get(n / 2)) / 2;
    }

    public static void main(String[] args) {
        List<Double> ages = List.of(22.0, 24.0, 26.0, 28.0, 30.0, 32.0, 33.0, 35.0, 85.0, 200.0, 0.0, 0.0);
        List<Double> clean = new ArrayList<>();
        int missing = 0;
        System.out.printf("all: mean %.1f, median %.1f%n", mean(ages), median(ages));
        // 0 是沒填，超過 120 歲是不可能的值；其他的留下來
        for (double age : ages) {
            if (age == 0) {
                missing++;
            } else if (age <= 120) {
                clean.add(age);
            }
        }
        System.out.printf("clean: mean %.1f, median %.1f%n", mean(clean), median(clean));
        System.out.println("missing: " + missing);
    }
}
`,
      python: `def mean(values):
    return sum(values) / len(values)


def median(values):
    """排好之後正中間的那一筆；筆數是偶數就取中間兩筆的平均"""
    ordered = sorted(values)
    n = len(ordered)
    if n % 2 == 1:
        return ordered[n // 2]
    return (ordered[n // 2 - 1] + ordered[n // 2]) / 2


ages = [22, 24, 26, 28, 30, 32, 33, 35, 85, 200, 0, 0]
print(f"all: mean {mean(ages):.1f}, median {median(ages):.1f}")

# 0 是沒填，超過 120 歲是不可能的值；其他的留下來
missing = 0
clean = []
for age in ages:
    if age == 0:
        missing += 1
    elif age <= 120:
        clean.append(age)

print(f"clean: mean {mean(clean):.1f}, median {median(clean):.1f}")
print(f"missing: {missing}")
`,
      output: 'all: mean 42.9, median 29.0\nclean: mean 35.0, median 30.0\nmissing: 2',
    },
    uses: [
      '問卷和報名表：年齡、電話、地址常常有人不填或亂填。統計之前先數沒填的有幾筆、有沒有不可能的值。',
      '醫院的檢驗數值：體重的單位填錯（公克當成公斤）會差一千倍。系統會先檢查數值在不在合理的範圍裡，再讓醫師看。',
      '工廠和氣象站的感測器：壞掉或斷線的時候，常常回報一個固定的值（例如 −999）。把它當成真的讀數去算，平均溫度會低得離譜。',
      '機器學習的訓練資料：模型會把資料裡的每一筆都當成事實來學。髒資料沒有先處理，學出來的規律也是歪的，這件事常被叫做「垃圾進，垃圾出」（garbage in, garbage out）。',
    ],
    sandbox,
  };

  const MEAN_INK = '#15803d'; const MEDIAN_INK = '#b45309';   // 平均數綠色、中位數橘色（跟機率統計「一組資料怎麼描述」那頁一樣）
  // 圖：上面是 12 筆年齡（算進去的實心，不算的畫掉；三顆按鈕管的那幾筆是黃色）；下面是 0 到 60 歲的數線，標出平均數和中位數
  page.draw = (kit, s) => {
    const W = 320; const H = 196; const svg = kit.svgEl(W, H); svg.style.maxWidth = '100%'; svg.style.height = 'auto';
    const add = (tag, attrs) => { const node = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); svg.append(node); return node; };
    const write = (x, y, words, size, color) => { const t = kit.svgText(svg, x, y, words, size); if (color) t.style.fill = color; return t; };
    add('rect', { x: 0.5, y: 0.5, width: W - 1, height: H - 1, rx: 8, fill: '#fff', stroke: '#d9d2c4' });
    AGES.forEach((age, k) => {
      const x = 10 + (k % 6) * 50; const y = 12 + Math.floor(k / 6) * 38; const used = kept(s, age); const asked = Object.values(GROUPS).some(match => match(age));
      add('rect', { x, y, width: 46, height: 30, rx: 5, fill: !used ? '#fff' : asked ? kit.NEW : '#eef2f7', stroke: used ? '#8a8f98' : '#c9ccd2', 'stroke-dasharray': used ? '' : '4 3' });
      write(x + 23, y + 15, String(age), 14, used ? null : '#9aa0aa');
      if (!used) add('line', { x1: x + 8, y1: y + 23, x2: x + 38, y2: y + 7, stroke: '#9aa0aa', 'stroke-width': 1.5 });
    });
    // 數線：0 到 60 歲
    const left = 22; const right = W - 22; const base = 140; const at = (age) => left + (right - left) * age / 60;
    add('line', { x1: left, y1: base, x2: right, y2: base, stroke: kit.INK, 'stroke-width': 1.4 });
    for (let age = 0; age <= 60; age += 10) { add('line', { x1: at(age), y1: base - 4, x2: at(age), y2: base + 4, stroke: kit.INK, 'stroke-width': 1.2 }); write(at(age), base + 15, String(age), 11); }
    const { mean: average, median: middle } = summary(s);
    const mark = (age, color, up) => add('path', { d: up ? `M${at(age)} ${base - 5} l-6 -10 h12 z` : `M${at(age)} ${base + 23} l-6 10 h12 z`, fill: color });
    mark(average, MEAN_INK, true); write(Math.min(Math.max(at(average), 52), W - 52), base - 24, `平均 ${num(average)} 歲`, 12, MEAN_INK);
    mark(middle, MEDIAN_INK, false); write(Math.min(Math.max(at(middle), 56), W - 56), base + 44, `中位數 ${num(middle)} 歲`, 12, MEDIAN_INK);
    return svg;
  };

  page.math = { AGES, mean, median, summary, kept };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('data_mining', 'data_quality', page);
})(typeof window !== 'undefined' ? window : globalThis);
