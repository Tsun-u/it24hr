// classroom/ai_intro/uncertainty.js — 人工智慧概論小教室「不確定的推理」這一頁：講義內容、三項證據一項一項加進來的垃圾信沙盒（寫法見 classroom-handout skill）
(function (root) {
  // 100 封信裡 40 封垃圾、60 封正常；每項證據在兩邊各有幾成會出現
  const TOTAL = { junk: 40, normal: 60 };
  const CLUES = {
    free: { text: '有「免費」兩個字', junk: 0.5, normal: 0.05 },
    friend: { text: '寄件人是聯絡人', junk: 0.05, normal: 0.75 },
    link: { text: '有奇怪的連結', junk: 0.6, normal: 0.1 },
  };
  // 照目前看到的證據，兩邊各剩下幾封
  const left = (seen) => seen.reduce((sum, id) => ({ junk: sum.junk * CLUES[id].junk, normal: sum.normal * CLUES[id].normal }), TOTAL);
  const chance = (seen) => { const { junk, normal } = left(seen); return Math.round(junk / (junk + normal) * 100); };
  const inTenThousand = (n) => Math.round(n * 100).toLocaleString('en-US');   // 沙盒用一萬封來說，乘了好幾項也還是整數封

  const page = {
    definition: '不確定的推理，是把「相信到什麼程度」寫成機率，每多看到一項證據，就把這個機率往上或往下修。',
    analogy: '信箱收到一封信，標題寫著「免費」。是垃圾信嗎？很像。可是朋友也會寫「我多一張免費的票，要不要一起去」。信箱不能把有「免費」的都丟掉，也不能都留下來，它要怎麼決定？',
    review: [
      '假設你收過的 100 封信裡，40 封是垃圾信，60 封是正常信。40 封垃圾信裡有 20 封寫了「免費」，60 封正常信裡只有 3 封寫了。現在來了一封寫著「免費」的信，它是垃圾信的機會有多大？',
      '有人會說 40%，因為 100 封裡有 40 封是垃圾信。也有人會說 50%，因為垃圾信裡有一半寫了「免費」。試試看換一個方法：先只留下寫了「免費」的信，一共 20 加 3 是 23 封，裡面有 20 封是垃圾信，所以是 20 ÷ 23，大約 87%。',
      { quote: '每看到一項證據，就只留下符合它的那些，再看裡面各占多少。' },
    ],
    summary: '信箱不是看到「免費」就下結論，它把每一項證據都算進去：「免費」讓機率往上，寄件人是朋友讓機率往下，最後看停在哪裡。下次聽到一個消息半信半疑，也可以這樣想：這種事本來常不常見？如果是假的，我還會看到這項證據嗎？證據一多，相信的程度就會自己往一邊靠。',
    frames: ['free', 'friend', 'link', 'friend'],
    uses: [
      '擋垃圾信：每個字、寄件人、連結都是一項證據，合起來算出一個機率，超過一定的程度才丟進垃圾信匣。',
      '天氣預報：降雨機率 70% 不是在猜會不會下，是照目前看到的雲和氣壓，相信到七成。',
      '看檢查報告：檢查結果是陽性，有沒有真的生病，還要看這個病本來有多少人得，和檢查多常弄錯。',
      '自駕車判斷前面是什麼：鏡頭說七成像行人，雷達說那邊有東西在動，兩項合起來，就更確定要停。',
    ],
    concept: [
      '上一頁的規則不是成立就是不成立。可是「有免費就是垃圾信」有時候對、有時候錯，寫成規則只會一直加例外。換一種寫法：不說「是」或「不是」，只說「有幾成可能」。',
      '還沒看到證據之前相信的程度，叫先驗機率（prior）；看到證據之後修正過的，叫後驗機率（posterior）。這一次的後驗機率，就是下一項證據進來之前的先驗機率，所以可以一項接一項算下去。',
      '從「垃圾信裡有幾成寫了免費」，算出「寫了免費的信有幾成是垃圾信」，這個倒過來算的方法叫貝氏定理（Bayes’ theorem），名字來自十八世紀的英國牧師貝葉斯（Thomas Bayes）。這兩個比例常常差很多，不能互相代替。',
      '一次有好幾項證據的時候，最省事的假設是「它們互相不影響」，每一項直接乘上去就好，叫單純貝氏（naive Bayes）。現實裡它們當然會互相影響，但是這樣算很快，擋垃圾信也夠好用。要把誰影響誰畫清楚，就要用貝氏網路（Bayesian network）：每件事是一個點，箭頭代表影響。',
      '算出機率之後，還要決定超過多少才動手，這要看錯了會怎樣。把朋友的信丟掉，比放一封垃圾信進來更糟，所以信箱通常很確定才丟。換成火災警報就反過來，寧可多響幾次。',
    ],
    traps: [
      { wrong: '垃圾信有一半寫了「免費」，所以寫了「免費」的信有一半是垃圾信', right: '這是兩個不同的問題。開頭的例子裡，前面那個是 50%，後面那個是 87%。要倒過來算，還得知道正常信有多少也寫了。' },
      { wrong: '檢查的準確率有九成，結果是陽性就有九成的機會生病', right: '還要看這個病有多常見。得的人很少的時候，被弄錯的健康人加起來，可能比真的生病的還多。' },
      { wrong: '機率 87% 的信最後是正常信，代表算錯了', right: '87% 的意思是這樣的信 100 封裡大約有 13 封是正常的，這封剛好是其中一封。要看很多封合起來準不準。' },
      { wrong: '看到一項很強的證據，就可以不管其他的', right: '沙盒裡光看「免費」有 87%，再看到寄件人是朋友，就掉到 31%。每一項都要算進去。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

/* 每項證據在垃圾信、正常信裡各出現幾成 */
typedef struct { const char *name; double junk, normal; } Clue;

int main(void) {
    const Clue clues[] = {{"free", 0.5, 0.05}, {"friend", 0.05, 0.75}, {"link", 0.6, 0.1}};
    double belief = 0.4;                               /* 還沒看證據：100 封裡 40 封是垃圾信 */
    printf("start: %.0f%%\\n", belief * 100);
    for (int i = 0; i < 3; i++) {
        double if_junk = belief * clues[i].junk;       /* 是垃圾信，而且看得到這項證據 */
        double if_normal = (1 - belief) * clues[i].normal;
        belief = if_junk / (if_junk + if_normal);      /* 只看留下來的，垃圾信占多少 */
        printf("%s: %.0f%%\\n", clues[i].name, belief * 100);
    }
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 只用整數：不算機率，算兩邊各剩下幾封。成數寫成百分之幾，乘完不除，比例還是一樣 */
int main(void) {
    const char *names[] = {"free", "friend", "link"};
    const long long junk_rate[] = {50, 5, 60}, normal_rate[] = {5, 75, 10};
    long long junk = 40, normal = 60;
    printf("start: %lld%%\\n", junk * 100 / (junk + normal));
    for (int i = 0; i < 3; i++) {
        junk *= junk_rate[i];
        normal *= normal_rate[i];
        long long total = junk + normal;
        printf("%s: %lld%%\\n", names[i], (junk * 200 + total) / (total * 2));   /* 四捨五入 */
    }
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <cmath>
#include <iostream>
#include <string>
#include <vector>

// 每項證據在垃圾信、正常信裡各出現幾成
struct Clue { std::string name; double junk, normal; };

int main() {
    const std::vector<Clue> clues = {{"free", 0.5, 0.05}, {"friend", 0.05, 0.75}, {"link", 0.6, 0.1}};
    double belief = 0.4;  // 還沒看證據：100 封裡 40 封是垃圾信
    std::cout << "start: " << std::round(belief * 100) << "%\\n";
    for (const Clue &clue : clues) {
        double if_junk = belief * clue.junk;  // 是垃圾信，而且看得到這項證據
        double if_normal = (1 - belief) * clue.normal;
        belief = if_junk / (if_junk + if_normal);  // 只看留下來的，垃圾信占多少
        std::cout << clue.name << ": " << std::round(belief * 100) << "%\\n";
    }
}
`,
        handmade: `#include <iostream>

// 只用整數：不算機率，算兩邊各剩下幾封。成數寫成百分之幾，乘完不除，比例還是一樣
int main() {
    const char *names[] = {"free", "friend", "link"};
    const long long junk_rate[] = {50, 5, 60}, normal_rate[] = {5, 75, 10};
    long long junk = 40, normal = 60;
    std::cout << "start: " << junk * 100 / (junk + normal) << "%\\n";
    for (int i = 0; i < 3; i++) {
        junk *= junk_rate[i];
        normal *= normal_rate[i];
        long long total = junk + normal;
        std::cout << names[i] << ": " << (junk * 200 + total) / (total * 2) << "%\\n";  // 四捨五入
    }
}
`,
      },
      java: {
        builtin: `import java.util.List;

public class Main {
    // 每項證據在垃圾信、正常信裡各出現幾成
    record Clue(String name, double junk, double normal) {}

    public static void main(String[] args) {
        List<Clue> clues = List.of(new Clue("free", 0.5, 0.05), new Clue("friend", 0.05, 0.75), new Clue("link", 0.6, 0.1));
        double belief = 0.4;  // 還沒看證據：100 封裡 40 封是垃圾信
        System.out.println("start: " + Math.round(belief * 100) + "%");
        for (Clue clue : clues) {
            double ifJunk = belief * clue.junk();  // 是垃圾信，而且看得到這項證據
            double ifNormal = (1 - belief) * clue.normal();
            belief = ifJunk / (ifJunk + ifNormal);  // 只看留下來的，垃圾信占多少
            System.out.println(clue.name() + ": " + Math.round(belief * 100) + "%");
        }
    }
}
`,
        handmade: `public class Main {
    // 只用整數：不算機率，算兩邊各剩下幾封。成數寫成百分之幾，乘完不除，比例還是一樣
    public static void main(String[] args) {
        String[] names = {"free", "friend", "link"};
        long[] junkRate = {50, 5, 60}, normalRate = {5, 75, 10};
        long junk = 40, normal = 60;
        System.out.println("start: " + junk * 100 / (junk + normal) + "%");
        for (int i = 0; i < 3; i++) {
            junk *= junkRate[i];
            normal *= normalRate[i];
            long total = junk + normal;
            System.out.println(names[i] + ": " + (junk * 200 + total) / (total * 2) + "%");  // 四捨五入
        }
    }
}
`,
      },
      python: {
        builtin: `# 每項證據在垃圾信、正常信裡各出現幾成
CLUES = {"free": (0.5, 0.05), "friend": (0.05, 0.75), "link": (0.6, 0.1)}

belief = 0.4  # 還沒看證據：100 封裡 40 封是垃圾信
print(f"start: {belief:.0%}")
for name, (junk, normal) in CLUES.items():
    if_junk = belief * junk  # 是垃圾信，而且看得到這項證據
    if_normal = (1 - belief) * normal
    belief = if_junk / (if_junk + if_normal)  # 只看留下來的，垃圾信占多少
    print(f"{name}: {belief:.0%}")
`,
        handmade: `# 只用整數：不算機率，算兩邊各剩下幾封。成數寫成百分之幾，乘完不除，比例還是一樣
NAMES = ["free", "friend", "link"]
JUNK_RATE = [50, 5, 60]
NORMAL_RATE = [5, 75, 10]

junk, normal = 40, 60
print(f"start: {junk * 100 // (junk + normal)}%")
for i in range(3):
    junk *= JUNK_RATE[i]
    normal *= NORMAL_RATE[i]
    total = junk + normal
    print(f"{NAMES[i]}: {(junk * 200 + total) // (total * 2)}%")  # 四捨五入
`,
      },
      output: 'start: 40%\nfree: 87%\nfriend: 31%\nlink: 73%',
    },
    tryit: [
      { prompt: '換成另一個信箱：100 封信裡只有 10 封是垃圾信，90 封正常。10 封垃圾信裡有 5 封寫了「免費」，90 封正常信裡也有 5 封寫了。來了一封寫著「免費」的信，它是垃圾信的機會是？', extends: 'review',
        options: ['10%', '50%', '87%', '5%'],
        answer: 1,
        why: ['那是還沒看到證據之前的機率。', '只留下寫了「免費」的，5 加 5 是 10 封，裡面 5 封是垃圾信。同樣的字，在垃圾信比較少的信箱裡，證據力就弱了。', '那是前測那個信箱的答案，兩邊的比例不一樣，不能直接搬過來。', '5 是封數，不是機率。'] },
      { prompt: '工廠做了 1,000 個零件，10 個是壞的。檢查機碰到壞的，十個有九個會響；碰到好的，也有十分之一會誤響。機器響了，這個零件真的壞掉的機會大約是？',
        options: ['90%', '50%', '8%', '1%'],
        answer: 2,
        why: ['這是「壞的會響」的比例，跟「響了是壞的」不一樣。', '壞的只占百分之一，誤響的比真的壞的多很多。', '壞的有 9 個會響，好的 990 個裡有 99 個誤響。響的一共 108 個，真的壞的是 9 個，大約 8%。', '響了之後機會有變大，從 1% 變成 8%。'] },
      { prompt: '寄件人是聯絡人，為什麼會讓「是垃圾信」的機率往下掉？',
        options: ['因為聯絡人不會寄垃圾信', '因為正常信裡這種情況比垃圾信常見很多', '因為信箱規定聯絡人的信都要留', '因為證據越多，機率一定越低'],
        answer: 1,
        why: ['偶爾還是會，朋友的帳號可能被盜，所以沒有掉到 0。', '75% 對 5%，看到它的時候，留下來的大多是正常信。', '那是寫死的規則，這一頁的做法是算機率。', '要看是哪一種證據，「奇怪的連結」就會讓它往上。'] },
    ],
    // 沙盒：三顆鈕各是一項證據，按一次加進來、再按一次拿掉
    sandbox: {
      ops: Object.entries(CLUES).map(([op, { text }]) => ({ op, label: text })),
      hint: '這封信是不是垃圾信？一開始 100 封裡有 40 封是。按一項證據加進來，看機率怎麼變，再按一次拿掉。',
      errors: {},
      init() { return { seen: [], last: null, error: null }; },
      apply(s, op) { return { seen: s.seen.includes(op) ? s.seen.filter(id => id !== op) : [...s.seen, op], last: { op }, error: null }; },
      label(op, s) {
        const { junk, normal } = left(s.seen), added = s.seen.includes(op);
        return `${added ? '看到' : '拿掉'}：${CLUES[op].text}\n一萬封裡，符合的有垃圾信 ${inTenThousand(junk)} 封、正常信 ${inTenThousand(normal)} 封`;
      },
    },
    // 上面一條是相信的程度，下面三列是每項證據在兩邊各有幾成
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 226, BAR = 296, LEFT = 12;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.8, fillStyle: 'solid' };
      const p = chance(s.seen), cut = BAR * p / 100;
      svgText(svg, W / 2, 12, `是垃圾信的機率 ${p}%`, 15);
      if (cut > 1) svg.append(rc.rectangle(LEFT, 28, cut, 34, { ...line, fill: NEW, seed: 850 }));
      if (cut < BAR - 1) svg.append(rc.rectangle(LEFT + cut, 28, BAR - cut, 34, { ...line, fill: FILL, seed: 851 }));
      if (p >= 15) svgText(svg, LEFT + cut / 2, 46, '垃圾信', 13);
      if (p <= 85) svgText(svg, LEFT + cut + (BAR - cut) / 2, 46, '正常信', 13);
      svgText(svg, 206, 84, '垃圾信裡', 12); svgText(svg, 274, 84, '正常信裡', 12);
      Object.entries(CLUES).forEach(([id, clue], i) => {
        const y = 96 + i * 42, on = s.seen.includes(id);
        svg.append(rc.rectangle(LEFT, y, 156, 34, { ...line, fill: on ? NEW : '#ffffff', seed: 860 + i }));
        svgText(svg, LEFT + 78, y + 17, clue.text, 13);
        svgText(svg, 206, y + 17, `${Math.round(clue.junk * 100)}%`, 14); svgText(svg, 274, y + 17, `${Math.round(clue.normal * 100)}%`, 14);
      });
      return svg;
    },
  };
  page.mail = { TOTAL, CLUES, chance };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'uncertainty', page);
})(typeof window !== 'undefined' ? window : globalThis);
