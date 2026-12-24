// classroom/calculus/integral.js — 微積分小教室「定積分與黎曼和」這一頁：講義內容、把時間越切越細的沙盒、車速曲線和長條的函數圖（寫法見 classroom-handout skill）
(function (root) {
  // 兩個情境都是「車速對時間」：f 是第 t 秒的車速（公尺／秒），from～to 是時間的範圍，exact 是定積分（公尺）
  const SCENES = {
    drive: { name: '開頭的那一趟', f: t => 3 * t - 0.15 * t * t, from: 0, to: 20, exact: 200 },
    back: { name: '先前進再倒車', f: t => 10 - t, from: 0, to: 20, exact: 0 },
  };
  const COUNTS = [4, 8, 16, 64];   // 切成幾段，一步比一步細
  const round = (n) => Number(n.toFixed(4)) + 0;
  const num = (n) => String(round(n)).replace('-', '−');   // 負號用數學的減號
  // 黎曼和：切成 n 段，每一段用開頭那一刻的車速當成整段的車速
  const riemann = (kind, n) => {
    const { f, from, to } = SCENES[kind]; const width = (to - from) / n;
    let sum = 0;
    for (let i = 0; i < n; i += 1) sum += f(from + i * width) * width;
    return sum;
  };

  const sandbox = {
    hint: '按「切得更細」，看橘色長條的面積總和往哪個數字靠過去。',
    ops: [{ op: 'finer', label: '切得更細' }, ...Object.entries(SCENES).map(([op, { name }]) => ({ op, label: name }))],
    errors: { finest: '已經切得很細了。再細下去，長條的總和也只是更貼近同一個數字。' },
    init: () => ({ kind: 'drive', step: 0 }),
    apply(state, op) {
      const s = { kind: state.kind, step: state.step };
      if (op === 'start') return { kind: 'drive', step: 0 };
      if (SCENES[op]) return { kind: op, step: 0 };
      return s.step === COUNTS.length - 1 ? { ...s, error: 'finest' } : { ...s, step: s.step + 1 };
    },
    label(op, s) {
      const scene = SCENES[s.kind]; const n = COUNTS[s.step]; const sum = num(riemann(s.kind, n));
      const head = `切成 ${n} 段，每段 ${num((scene.to - scene.from) / n)} 秒，各用開頭的車速算`;
      if (s.kind === 'drive') return `${head}\n${n} 個長條的面積加起來：${sum} 公尺\n切得越細，越靠近 ${scene.exact} 公尺`;
      return `${head}\n橫軸下面的長條算負的，加起來：${sum} 公尺\n切得越細，越靠近 0：車子回到原地`;
    },
  };

  const page = {
    layout: 'math',
    analogy: '車子從紅燈起步，慢慢加速，再慢慢減速，20 秒後停在下一個紅燈前。儀表板上的車速一直在變。只靠車速的紀錄，算得出這 20 秒開了多遠嗎？',
    summary: '算得出來，是 200 公尺。把 20 秒切成很多小段，每一小段把車速當成不變，用「速度 × 時間」算出那一小段開了多遠，再全部加起來；切得越細，答案越靠近 200。在圖上，這就是車速曲線底下的面積。下次看到一個一直在變的量，車速、水流、用電的功率，想知道它一段時間累積了多少，就是在問曲線底下的面積。',
    review: [
      '車速固定的時候很好算。每秒 10 公尺開 20 秒，距離是 $10 \\times 20 = 200$ 公尺，一個乘法就好。把車速畫成圖，它是一條水平線，底下是一個高 10、寬 20 的長方形，距離就是這個長方形的面積。',
      '先想想看：開頭那輛車的車速一直在變，從 0 加到最快的每秒 15 公尺（大約時速 54 公里），再降回 0。這時候「速度 × 時間」該拿哪一個速度去乘？拿最快的 15 會算太多，拿起步的 0 又完全不對。',
      { quote: '這一頁要學會的事：把時間切成很多小段，每一小段當成速度不變來算、再加起來；切得越細越準，它的極限就是定積分，也就是曲線底下的面積。' },
    ],
    frames: ['start', 'finer', 'finer', 'finer', 'back', 'finer'],
    concept: [
      '車速在變的時候，把時間切成幾小段。每一小段很短，車速變不了多少，就當成整段都用同一個車速（例如那一段開頭的車速）。這樣每一小段又可以用「速度 × 時間」算，在圖上是一個細長條：高是車速，寬是那一小段的時間。',
      '把所有長條的面積加起來，叫黎曼和（Riemann sum）：$\\displaystyle\\sum_{k=1}^{n} f(x_k)\\,\\Delta x$。$\\Delta x$ 是每一段的寬，$f(x_k)$ 是第 $k$ 段的高，$\\sum$ 是「全部加起來」。它是一個近似：長條的頂是平的，曲線是彎的，中間會多算或少算一點。',
      { text: '切得越細，多算和少算的那些小角落越小，黎曼和會靠向一個固定的數。這個極限叫定積分（definite integral）：$\\displaystyle\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{k=1}^{n} f(x_k)\\,\\Delta x$。', see: 'limit' },
      '符號是照著黎曼和長出來的：$\\int$ 是拉長的 S，代表加總（sum）；$f(x)$ 是長條的高；$dx$ 是長條的寬，也告訴我們是沿著哪一個變數在切；$a$ 和 $b$ 是範圍的兩端，叫下限和上限。',
      '在圖上，定積分是曲線和橫軸之間的面積。但它有正負：曲線在橫軸上面的部分算正的，在橫軸下面的部分算負的。車速是負的代表在倒車，倒車走的那一段會把前進的抵消掉，所以車速的定積分是「離出發點多遠」。',
      { text: '定積分不只算距離。只要是「一個一直在變的量，乘上很短的一小段，全部加起來」，都是它：水流的速度累積成水量，用電的功率累積成度數。怎麼不用切就算出定積分，是下一頁的事。', see: 'fundamental_theorem' },
    ],
    traps: [
      { wrong: '車速一直在變，就算不出開了多遠', right: '切成很多小段，每一小段把車速當成不變，算完再加起來。切得夠細，要多準就有多準。' },
      { wrong: '拿某一個時刻的車速乘上全部的時間就好', right: '拿最快的每秒 15 公尺乘 20 秒是 300 公尺，算太多了；拿頭尾的 0 去算又變成 0。要每一小段各用自己的車速。' },
      { wrong: '切成 4 段算出來的 187.5，就是定積分', right: '那是黎曼和，是近似值。定積分是切得越來越細的時候，黎曼和靠向的那個數（這裡是 200）。' },
      { wrong: '定積分是面積，所以一定是正的', right: '橫軸下面的部分算負的。先前進 50 公尺再倒車 50 公尺，車速的定積分是 0。' },
      { wrong: '$dx$ 只是寫好看的，可以省略', right: '$dx$ 是長條的寬，沒有它就只剩高度、乘不出面積。它也說明了是對哪一個變數積分。' },
    ],
    examples: [
      { title: '例題 1：開頭的車。第 $t$ 秒的車速是 $v(t) = 3t - 0.15t^2$ 公尺／秒，從 0 秒開到 20 秒。把時間切成 4 段，每段用開頭的車速，估計開了多遠。',
        steps: [
          { line: '$\\Delta t = \\dfrac{20}{4} = 5$', why: '每一段 5 秒。四段的開頭是第 0、5、10、15 秒。' },
          { line: '$v(0) = 0,\\ v(5) = 11.25,\\ v(10) = 15,\\ v(15) = 11.25$', why: '算出每一段開頭的車速，當成那一段的車速。' },
          { line: '$(0 + 11.25 + 15 + 11.25) \\times 5 = 187.5$', why: '每個長條的面積是車速乘 5 秒，全部加起來。' },
          { line: '$n = 8:\\ 196.875 \\qquad n = 64:\\ 199.95\\ldots$', why: '切得更細再算，答案往 200 靠過去。' },
        ],
        answer: '切 4 段估出來是 187.5 公尺；越切越細，答案靠向 200 公尺，也就是 $\\displaystyle\\int_0^{20} v(t)\\,dt = 200$。' },
      { title: '例題 2：變化。圖形是直線的時候，可以直接用面積公式。求 $\\displaystyle\\int_0^4 \\left(\\dfrac{x}{2} + 1\\right)dx$。',
        steps: [
          { line: '$x = 0$ 的高是 1，$x = 4$ 的高是 3', why: '直線底下、從 0 到 4 的這一塊是一個梯形，兩個平行的邊就是頭尾的高。' },
          { line: '$\\dfrac{(1 + 3) \\times 4}{2} = 8$', why: '梯形面積：上底加下底，乘高，除以 2。這裡的「高」是橫向的寬 4。' },
        ],
        answer: '8。不用切：定積分就是這塊梯形的面積。' },
      { title: '例題 3：有正有負。一輛車第 $t$ 秒的車速是 $v(t) = 10 - t$ 公尺／秒，負的代表倒車。0 到 20 秒，它離出發點多遠？一共開了多少路？',
        steps: [
          { line: '前 10 秒：$\\dfrac{10 \\times 10}{2} = 50$', why: '車速從 10 降到 0，圖上是橫軸上面的三角形，前進 50 公尺。' },
          { line: '後 10 秒：$-\\dfrac{10 \\times 10}{2} = -50$', why: '車速從 0 降到 −10，是橫軸下面的三角形，算負的：倒車 50 公尺。' },
          { line: '$\\displaystyle\\int_0^{20} (10 - t)\\,dt = 50 - 50 = 0$', why: '定積分把正的和負的加在一起。' },
        ],
        answer: '離出發點 0 公尺，車子回到原地。一共開的路要把兩塊面積都當成正的加起來，是 100 公尺。' },
      { title: '例題 4：反過來問。另一輛車用固定的車速，20 秒也開了 200 公尺。它的車速是多少？',
        steps: [
          { line: '$v \\times 20 = 200$', why: '車速固定的時候，距離就是長方形的面積。' },
          { line: '$v = \\dfrac{200}{20} = 10$', why: '把定積分除以時間的長度。' },
        ],
        answer: '每秒 10 公尺。這是開頭那輛車的平均車速：定積分除以範圍的寬，就是函數在這個範圍的平均值。' },
    ],
    tryit: [
      { extends: 'review', prompt: '另一輛車從停著開始穩定加速，第 $t$ 秒的車速是 $v(t) = 2t$ 公尺／秒。0 到 10 秒，它開了多遠？',
        options: ['200 公尺', '100 公尺', '20 公尺', '50 公尺'], answer: 1,
        why: [
          '這是拿最後的車速 20 乘上 10 秒。前面比較慢的那些時間都被多算了。',
          '車速的圖是一條斜線，底下是底 10、高 20 的三角形，面積是 $\\dfrac{10 \\times 20}{2} = 100$。',
          '20 是第 10 秒的車速，不是距離。',
          '三角形的面積是底乘高除以 2：$10 \\times 20 \\div 2$。',
        ] },
      { prompt: '$f(x) = x^2$，把 0 到 2 切成 2 段，每一段用右端點的高度。黎曼和是多少？',
        options: ['$1$', '$\\dfrac{8}{3}$', '$4$', '$5$'], answer: 3,
        why: [
          '這是用左端點算的：$f(0) \\times 1 + f(1) \\times 1 = 1$。',
          '這是切到無限細的定積分。只切 2 段的黎曼和是近似值，不會剛好一樣。',
          '這只算了第二個長條 $f(2) \\times 1$，漏了第一個。',
          '每段寬 1，右端點是 1 和 2：$f(1) \\times 1 + f(2) \\times 1 = 1 + 4 = 5$。',
        ] },
      { prompt: '$\\displaystyle\\int_0^6 (x - 3)\\,dx$ 是多少？',
        options: ['$9$', '$4.5$', '$0$', '$-9$'], answer: 2,
        why: [
          '這是把兩塊三角形都當成正的加起來。橫軸下面的那一塊要算負的。',
          '這只算了橫軸上面（3 到 6）的那一塊。',
          '0 到 3 在橫軸下面，面積 4.5 算負的；3 到 6 在上面，面積 4.5 算正的。加起來是 0。',
          '兩塊三角形一正一負，不會兩塊都是負的。',
        ] },
    ],
    code: {
      c: `#include <stdio.h>

/* 第 t 秒的車速（公尺／秒） */
double speed(double t) {
    return 3 * t - 0.15 * t * t;
}

/* 把 0 到 20 秒切成 n 段，每一段用開頭的車速當成整段的車速，加起來 */
double riemann(int n) {
    double width = 20.0 / n;
    double sum = 0;
    for (int i = 0; i < n; i++) {
        sum += speed(i * width) * width;
    }
    return sum;
}

int main(void) {
    int counts[] = {4, 8, 16, 64, 1000};
    /* 切得越細，估出來的距離越靠近 200 公尺 */
    for (int i = 0; i < 5; i++) {
        printf("n = %d: %.3f\\n", counts[i], riemann(counts[i]));
    }
    return 0;
}
`,
      cpp: `#include <cstdio>
#include <initializer_list>

// 第 t 秒的車速（公尺／秒）
double speed(double t) {
    return 3 * t - 0.15 * t * t;
}

// 把 0 到 20 秒切成 n 段，每一段用開頭的車速當成整段的車速，加起來
double riemann(int n) {
    double width = 20.0 / n;
    double sum = 0;
    for (int i = 0; i < n; i++) {
        sum += speed(i * width) * width;
    }
    return sum;
}

int main() {
    // 切得越細，估出來的距離越靠近 200 公尺
    for (int n : {4, 8, 16, 64, 1000}) {
        std::printf("n = %d: %.3f\\n", n, riemann(n));
    }
}
`,
      java: `public class Main {
    // 第 t 秒的車速（公尺／秒）
    static double speed(double t) {
        return 3 * t - 0.15 * t * t;
    }

    // 把 0 到 20 秒切成 n 段，每一段用開頭的車速當成整段的車速，加起來
    static double riemann(int n) {
        double width = 20.0 / n;
        double sum = 0;
        for (int i = 0; i < n; i++) {
            sum += speed(i * width) * width;
        }
        return sum;
    }

    public static void main(String[] args) {
        int[] counts = {4, 8, 16, 64, 1000};
        // 切得越細，估出來的距離越靠近 200 公尺
        for (int n : counts) {
            System.out.printf("n = %d: %.3f%n", n, riemann(n));
        }
    }
}
`,
      python: `def speed(t):
    """第 t 秒的車速（公尺／秒）"""
    return 3 * t - 0.15 * t * t


def riemann(n):
    """把 0 到 20 秒切成 n 段，每一段用開頭的車速當成整段的車速，加起來"""
    width = 20 / n
    total = 0
    for i in range(n):
        total += speed(i * width) * width
    return total


# 切得越細，估出來的距離越靠近 200 公尺
for n in (4, 8, 16, 64, 1000):
    print(f"n = {n}: {riemann(n):.3f}")
`,
      output: 'n = 4: 187.500\nn = 8: 196.875\nn = 16: 199.219\nn = 64: 199.951\nn = 1000: 200.000',
    },
    uses: [
      '里程：車上的里程表、手機的跑步紀錄，做的都是把每一小段時間的「速度 × 時間」加起來。',
      '電費：家裡用電的功率隨時在變，電表累積的度數就是功率對時間的積分，一度電是 1000 瓦用一個小時。',
      '水庫：進水的流量每個小時都不一樣，把流量對時間積分，就是這段時間進了多少水。',
      '機率與機器學習：身高、考試成績這類連續的量，機率是用曲線來描述的，「落在某個範圍的機率」就是那一段曲線底下的面積。常態分布的鐘形曲線，整條底下的面積剛好是 1。',
    ],
    sandbox,
  };

  // 函數圖：藍色曲線是車速，橘色長條是每一小段「當成車速不變」算出來的距離（JSXGraph 的黎曼和，取每段的左端）
  const COLOR = { curve: '#2563eb', bar: '#f6b26b', edge: '#b45309' };
  const BOX = { drive: [-2.2, 18, 22, -3.2], back: [-2.2, 13, 22, -13] };
  page.draw = (kit, s) => kit.board({ box: BOX[s.kind] }, (board) => {
    const still = { fixed: true, highlight: false };
    const { f, from, to } = SCENES[s.kind];
    board.create('riemannsum', [f, COUNTS[s.step], 'left', from, to], { fillColor: COLOR.bar, fillOpacity: 0.75, strokeColor: COLOR.edge, strokeWidth: 1, ...still });
    board.create('functiongraph', [f, from, to], { strokeColor: COLOR.curve, strokeWidth: 3, ...still });
  });

  page.math = { SCENES, COUNTS, riemann };   // 畫圖和測試共用的計算
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('calculus', 'integral', page);
})(typeof window !== 'undefined' ? window : globalThis);
