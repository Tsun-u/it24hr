// classroom/network/error_detection.js — 計算機網路小教室「錯誤偵測」這一頁：講義內容、讀者當接收端用同位元決定收不收的沙盒、收到的位元和被改掉的位元的圖（寫法見 classroom-handout skill）
(function (root) {
  // 依序到達的五串：前七個位元是資料，最後一個是同位元（偶同位：整串 1 的個數是偶數）。sent 是送出來的樣子，got 是收到的樣子
  const ARRIVALS = [
    { sent: '10110010', got: '10110010' },
    { sent: '01101100', got: '01001100' },
    { sent: '11100001', got: '11100001' },
    { sent: '00101101', got: '01101001' },
    { sent: '11111111', got: '11111110' },
  ];
  const ones = (bits) => [...bits].filter(bit => bit === '1').length;
  // 同位元的判斷：1 的個數是偶數就收下，奇數就丟掉
  const verdict = (bits) => ones(bits) % 2 === 0 ? 'accept' : 'reject';
  // 在路上被改掉的是第幾個位元（從 0 數）
  const flipped = (arrival) => [...arrival.sent].map((bit, i) => bit === arrival.got[i] ? -1 : i).filter(i => i >= 0);
  const count = (seen, op) => ARRIVALS.slice(0, seen).filter(arrival => verdict(arrival.got) === op).length;
  // 同位元沒發現的：其實壞了，卻被收下
  const missed = (seen) => ARRIVALS.slice(0, seen).filter(arrival => verdict(arrival.got) === 'accept' && flipped(arrival).length).length;

  const page = {
    definition: '錯誤偵測（error detection）是讓收的人發現「資料在路上被改過」的方法：寄的人照資料算出一小段檢查用的數字一起送，收的人再算一次，對不上就知道壞了。常見的有同位元（parity bit）、檢驗和（checksum）和 CRC。',
    analogy: '網路報名要填身分證字號。你打錯一碼，還沒按送出，網頁就說「身分證字號格式錯誤」。它沒有連到戶政事務所去查，怎麼知道你打錯了？',
    review: [
      '上一頁說，交換器把訊框送到對的那一台。可是訊號在網路線裡會被干擾，Wi-Fi 還要穿牆、跟微波爐搶同一個頻段，送出去的 1 到了對面可能變成 0。收的人拿到一串 0 和 1，每一串看起來都很正常，怎麼知道它跟送出來的時候不一樣？',
      '你其實做過類似的事。在電話裡報一串號碼給對方，最後會補一句「一共十碼喔」，或請對方唸一遍。多講的那一句沒有新的內容，它是用來核對的。',
      { quote: '寄的人多附一小段算出來的數字，收的人照同樣的方法再算一次，對不上就是壞了。' },
    ],
    summary: '網頁不用去查戶政資料：身分證字號的最後一碼是用前面幾碼算出來的。你打錯一碼，它照同樣的方法算一次，對不上就知道了。網路上的每一個訊框也是這樣，寄的人多附一小段算出來的數字，收的人再算一次。方法越講究，漏掉的錯越少，但沒有一種保證抓得到全部。下次看到「檔案損毀，請重新下載」，你就知道是某一次重算沒有對上。',
    frames: ['accept', 'reject', 'accept', 'accept', 'reject'],
    uses: [
      '身分證字號、信用卡號、書背上 ISBN 的最後一碼都是檢查碼：用前面的號碼算出來的，打錯一碼多半當場就會被發現。',
      '下載大檔案的頁面常附一串 SHA-256 或 checksum。下載完自己算一次，跟網頁上的一樣，就知道檔案沒有在路上壞掉。',
      '乙太網路和 Wi-Fi 的每一個訊框，尾巴都帶著 32 個位元的 CRC。你現在看這一頁的每一個訊框都被這樣檢查過。',
      'QR code 髒了一角還是掃得出來，因為它用的方法更進一步：不只發現錯，還能把錯的地方算回來。',
    ],
    concept: [
      '最簡單的方法是同位元（parity bit）：在資料後面多加一個位元，讓整串 1 的個數變成偶數，這叫偶同位（even parity）。收的人數一數，是奇數就知道壞了。一個位元被改掉，它一定抓得到；兩個位元同時被改掉，1 的個數又變回偶數，它就看不出來。',
      '檢驗和（checksum）是把資料切成一段一段的數字加起來，把總和附在後面。IP 的表頭、TCP 和 UDP 都用這個方法，一段是 16 個位元。它比同位元可靠，但是加法不管順序：兩段對調，或是一段多 1、另一段少 1，總和一樣，就發現不了。',
      'CRC（cyclic redundancy check，循環冗餘檢查）把整串資料當成一個很大的數，用雙方約好的除數去除，把餘數附在後面。收的人照樣除一次，餘數不一樣就是壞了。它用的是不進位的二進位除法，硬體只要位移和 XOR 就做得出來，所以很快。位元換了位置，餘數就會變；32 位元的 CRC 對連續 32 個位元以內的錯一定抓得到。',
      '線路上的錯常常是一小段連在一起壞掉，而不是東一個西一個。這種錯正是同位元和加總最容易漏掉、CRC 最拿手的，所以鏈結層用 CRC。',
      { text: '發現壞了之後怎麼辦？丟掉。乙太網路丟了就不管，等上面的 TCP 發現沒收到確認，自己重送。Wi-Fi 因為出錯的機會多，鏈結層自己就會要求對方再送一次。', see: 'reliable' },
      '這三種方法都只能發現錯，不能把錯修好。要修好得多附更多位元，叫錯誤更正碼（error-correcting code）。線路品質好的時候，「發現了就重送」比較划算；沒辦法重送的地方，像太空探測器傳回來的照片、印在紙上的 QR code，才用錯誤更正碼。',
    ],
    traps: [
      { wrong: '檢查通過，就代表資料一定沒有壞', right: '只代表這種方法沒有發現。每一種方法都有漏掉的時候：同位元漏掉偶數個位元的錯；32 位元的 CRC 碰到亂掉一大片的資料，大約每四十億次漏掉一次。' },
      { wrong: '錯誤偵測會把錯的地方修好', right: '它只負責發現。發現之後是把整個訊框丟掉，靠重送拿到一份好的。能修好的是另一類方法，叫錯誤更正碼。' },
      { wrong: 'CRC 可以防止有人故意竄改資料', right: '它防的是雜訊。故意改資料的人可以把 CRC 也重算一次附上去，收的人完全看不出來。要防竄改，得用只有雙方知道的金鑰來算，那是資訊安全的事。' },
      { wrong: '乙太網路已經查過 CRC，TCP 就不用再查一次', right: 'CRC 只保護那一段線路。路由器把訊框拆開再包起來的過程中，記憶體或軟體出錯，鏈結層看不到。所以 IP 的表頭、TCP 和 UDP 各自還有檢驗和，從頭到尾再查一次。' },
      { wrong: '同位元連兩個位元的錯都抓不到，所以沒有用', right: '它只多一個位元，幾乎不花成本。錯誤很少、而且多半一次只錯一個位元的地方很合用，例如電腦裡某些記憶體和老式的序列埠。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

int main(void) {
    /* 收到的五串，各八個位元：10110010、01001100、11100001、01101001、11111110 */
    unsigned received[] = { 0xB2, 0x4C, 0xE1, 0x69, 0xFE };

    for (int i = 0; i < 5; i++) {
        unsigned x = received[i];
        /* 把八個位元用 XOR 折成一個：1 的個數是奇數，結果就是 1 */
        x ^= x >> 4;
        x ^= x >> 2;
        x ^= x >> 1;
        if (i > 0) printf(" ");
        printf((x & 1) == 0 ? "accept" : "reject");
    }
    printf("\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 數一數這八個位元裡有幾個 1 */
int count_ones(const char *bits) {
    int ones = 0;
    for (int i = 0; i < 8; i++) {
        if (bits[i] == '1') ones++;
    }
    return ones;
}

int main(void) {
    const char *received[] = { "10110010", "01001100", "11100001", "01101001", "11111110" };

    for (int i = 0; i < 5; i++) {
        if (i > 0) printf(" ");
        /* 偶同位：1 的個數是偶數才收下 */
        if (count_ones(received[i]) % 2 == 0) printf("accept");
        else printf("reject");
    }
    printf("\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <bitset>
#include <iostream>
#include <vector>

int main() {
    std::vector<std::bitset<8>> received = { 0b10110010, 0b01001100, 0b11100001, 0b01101001, 0b11111110 };

    for (std::size_t i = 0; i < received.size(); i++) {
        if (i > 0) std::cout << " ";
        // count() 回傳有幾個 1。偶同位：是偶數才收下
        std::cout << (received[i].count() % 2 == 0 ? "accept" : "reject");
    }
    std::cout << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>

// 數一數這八個位元裡有幾個 1
int count_ones(const std::string &bits) {
    int ones = 0;
    for (char bit : bits) {
        if (bit == '1') ones++;
    }
    return ones;
}

int main() {
    std::string received[] = { "10110010", "01001100", "11100001", "01101001", "11111110" };

    for (int i = 0; i < 5; i++) {
        if (i > 0) std::cout << " ";
        // 偶同位：1 的個數是偶數才收下
        std::cout << (count_ones(received[i]) % 2 == 0 ? "accept" : "reject");
    }
    std::cout << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    public static void main(String[] args) {
        int[] received = { 0b10110010, 0b01001100, 0b11100001, 0b01101001, 0b11111110 };

        StringBuilder line = new StringBuilder();
        for (int bits : received) {
            if (line.length() > 0) line.append(' ');
            // Integer.bitCount 回傳有幾個 1。偶同位：是偶數才收下
            line.append(Integer.bitCount(bits) % 2 == 0 ? "accept" : "reject");
        }
        System.out.println(line);
    }
}
`,
        handmade: `public class Main {
    // 數一數這八個位元裡有幾個 1
    static int countOnes(String bits) {
        int ones = 0;
        for (int i = 0; i < bits.length(); i++) {
            if (bits.charAt(i) == '1') ones++;
        }
        return ones;
    }

    public static void main(String[] args) {
        String[] received = { "10110010", "01001100", "11100001", "01101001", "11111110" };

        String line = "";
        for (int i = 0; i < received.length; i++) {
            if (i > 0) line = line + " ";
            // 偶同位：1 的個數是偶數才收下
            line = line + (countOnes(received[i]) % 2 == 0 ? "accept" : "reject");
        }
        System.out.println(line);
    }
}
`,
      },
      python: {
        builtin: `received = ["10110010", "01001100", "11100001", "01101001", "11111110"]

# count("1") 回傳有幾個 1。偶同位：是偶數才收下
answers = ["accept" if bits.count("1") % 2 == 0 else "reject" for bits in received]
print(*answers)
`,
        handmade: `# 數一數這八個位元裡有幾個 1
def count_ones(bits):
    ones = 0
    for bit in bits:
        if bit == "1":
            ones += 1
    return ones


received = ["10110010", "01001100", "11100001", "01101001", "11111110"]

line = ""
for i in range(len(received)):
    if i > 0:
        line += " "
    # 偶同位：1 的個數是偶數才收下
    if count_ones(received[i]) % 2 == 0:
        line += "accept"
    else:
        line += "reject"

print(line)
`,
      },
      output: 'accept reject accept accept reject',
    },
    tryit: [
      { extends: 'review',
        prompt: '照「收的人照同樣的方法再算一次」：雙方約好用偶同位，整串 1 的個數要是偶數。你收到 10110011，該怎麼辦？',
        options: ['收下，因為最後一個位元是 1', '丟掉，因為有 5 個 1，是奇數', '收下，因為 1 比 0 多', '把最後一個位元改成 0 再收下'],
        answer: 1,
        why: ['同位元看的是整串 1 的個數，不是最後一個位元是多少。', '1 的個數是奇數，跟約好的不一樣，表示至少有一個位元在路上被改過。', '誰多誰少沒有關係，只看 1 的個數是奇數還是偶數。', '你不知道壞的是哪一個位元，可能是前面的資料壞了。同位元只能發現，不能修。'] },
      { prompt: '同樣用偶同位。你收到的一串有 4 個 1，是偶數。這代表什麼？',
        options: ['資料一定沒有壞', '資料一定壞了', '同位元沒有發現錯；可能沒壞，也可能剛好壞了偶數個位元', '同位元那一個位元壞了'],
        answer: 2,
        why: ['兩個位元同時被改掉的話，1 的個數還是偶數，同位元看不出來。', '偶數是跟約定相符的情況。', '檢查通過只代表「這種方法沒有發現」。這正是真的網路改用 CRC 的原因。', '只看個數，沒有辦法知道是哪一個位元。'] },
      { prompt: '寄的人送出三個數字 12、7、5，加上它們的總和 24。路上出了錯，收的人拿到 12、5、7 和 24。用加總來檢查，會發現嗎？',
        options: ['會，因為順序不一樣', '不會，因為加起來還是 24', '會，因為 5 和 7 不是原本的數字', '不一定，要看用的是奇同位還是偶同位'],
        answer: 1,
        why: ['加法不管順序，12 + 5 + 7 和 12 + 7 + 5 一樣。', '總和沒變，檢驗和就發現不了。CRC 的餘數會跟著位置變，抓得到這種錯。', '收的人不知道原本是什麼，只能比總和。', '這一題用的是加總，跟同位元沒有關係。'] },
    ],
    // 沙盒：五串依序到達，讀者數 1 的個數，照偶同位決定收下或丟掉。照規則答對才前進；前進之後才說它在路上有沒有被改過
    sandbox: {
      hint: '你是收資料的那一台，跟對方約好用偶同位：整串 1 的個數要是偶數。一串一串進來，數一數有幾個 1，決定收下還是丟掉。',
      ops: [{ op: 'accept', label: '偶數個 1，收下' }, { op: 'reject', label: '奇數個 1，丟掉' }],
      errors: {
        odd: '再數一次這一串有幾個 1：是奇數。約好的是偶數，所以它在路上被改過，不能收。',
        even: '再數一次這一串有幾個 1：是偶數，跟約好的一樣。照同位元的規則，你找不到理由丟掉它。',
        end: '五串都看完了。按重來可以再看一次。',
      },
      init() { return { count: 0, last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        if (s.count === ARRIVALS.length) return fail('end');
        const right = verdict(ARRIVALS[s.count].got);
        if (op !== right) return fail(right === 'reject' ? 'odd' : 'even');
        return { count: s.count + 1, last: { op }, error: null };
      },
      label(op, s) {
        const arrival = ARRIVALS[s.count - 1], changed = flipped(arrival), next = ARRIVALS[s.count];
        const n = ones(arrival.got), kept = verdict(arrival.got) === 'accept';
        const place = (i) => `第 ${i + 1} 個位元${i === 7 ? '（同位元自己）' : ''}從 ${arrival.sent[i]} 變成 ${arrival.got[i]}`;
        const truth = changed.length === 0 ? '它送出來的時候就是這樣，沒有壞。'
          : !kept ? `送出來的是 ${arrival.sent}：${place(changed[0])}。`
            : `可是送出來的是 ${arrival.sent}：有 ${changed.length} 個位元同時壞了，1 的個數還是偶數，同位元看不出來。`;
        const then = next ? `下一串是 ${next.got}，收不收？`
          : `五串都看完了：同位元抓到 ${count(s.count, 'reject')} 串壞的，漏掉 ${missed(s.count)} 串。所以真的網路用的是 CRC。`;
        return `第 ${s.count} 串：${arrival.got} 有 ${n} 個 1，是${n % 2 === 0 ? '偶數，收下' : '奇數，丟掉'}\n${truth}\n${then}`;
      },
    },
    // 上面一排是等著判斷的那一串（八格，最後一格是同位元），下面一排是上一串收到的樣子，在路上被改掉的位元上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 176, BOX = 30, STEP = 34, LEFT = (W - (STEP * 8 - 4)) / 2;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const row = (bits, top, marked, seed) => [...bits].forEach((bit, i) => {
        svg.append(rc.rectangle(LEFT + i * STEP, top, BOX, BOX, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: marked.includes(i) ? NEW : i === 7 ? '#ffffff' : FILL, fillStyle: 'solid', seed: seed + i }));
        svgText(svg, LEFT + i * STEP + BOX / 2, top + BOX / 2 + 1, bit, 15);
      });
      const waiting = ARRIVALS[s.count] || null, done = s.count ? ARRIVALS[s.count - 1] : null;
      svgText(svg, W / 2, 14, waiting ? '收到的這一串（白色那一格是同位元）' : '五串都看完了', 11);
      if (waiting) row(waiting.got, 24, [], 920);
      if (done) {
        const changed = flipped(done);
        svgText(svg, W / 2, 78, `上一串：你${verdict(done.got) === 'accept' ? '收下' : '丟掉'}了，它${changed.length ? `其實壞了 ${changed.length} 個位元` : '沒有壞'}`, 11);
        row(done.got, 88, changed, 940);
        svgText(svg, W / 2, 134, '黃色：在路上被改掉的位元', 11);
      }
      svgText(svg, W / 2, H - 10, `收下 ${count(s.count, 'accept')} 串　丟掉 ${count(s.count, 'reject')} 串　同位元漏掉 ${missed(s.count)} 串`, 12);
      return svg;
    },
  };
  // 測試拿它對沙盒和範例程式
  page.model = { ARRIVALS, ones, verdict, flipped, missed };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'error_detection', page);
})(typeof window !== 'undefined' ? window : globalThis);
