// classroom/network/tls.js — 計算機網路小教室「HTTPS 與 TLS」這一頁：講義內容、讀者當瀏覽器走一次交握再送出卡號的沙盒、雙方的鑰匙和旁邊的人聽得到什麼的圖（寫法見 classroom-handout skill）
(function (root) {
  // 小數字的 Diffie–Hellman：P、G 是公開約好的，兩邊各有一個不傳出去的祕密數字
  const P = 23, G = 5, MY_SECRET = 6, SERVER_SECRET = 15, SITE = 'shop.example';
  const powerMod = (base, exponent, modulus) => {
    let result = 1;
    for (let i = 0; i < exponent; i++) result = result * base % modulus;
    return result;
  };
  const MY_PUBLIC = powerMod(G, MY_SECRET, P), SERVER_PUBLIC = powerMod(G, SERVER_SECRET, P);
  const MY_KEY = powerMod(SERVER_PUBLIC, MY_SECRET, P), SERVER_KEY = powerMod(MY_PUBLIC, SERVER_SECRET, P);
  const STEPS = [
    { op: 'hello', label: '向伺服器打招呼', short: '打招呼' },
    { op: 'key', label: '算出鑰匙', short: '算出鑰匙' },
    { op: 'verify', label: '檢查憑證', short: '檢查憑證' },
    { op: 'send', label: '送出卡號', short: '送出卡號' },
  ];
  const done = (s) => ({ hello: s.hello, key: s.key, verify: s.verified, send: s.sent });

  const page = {
    definition: 'TLS（Transport Layer Security，傳輸層安全性協定）在 TCP 上面加一層保護：把內容加密、確認對方是誰、確保內容沒有被改過。HTTPS 就是走在 TLS 裡面的 HTTP，網址列的鎖頭（有些瀏覽器改用別的圖示）代表這一層有開。',
    analogy: '你在咖啡店連上店裡的 Wi-Fi，網購結帳的時候輸入了信用卡號。坐在隔壁桌、連著同一個 Wi-Fi 的人，看得到你送出去的卡號嗎？',
    review: [
      '前面幾頁的資料都是光明正大在跑的。HTTP 的請求是一行一行的文字，經過的每一台交換器、路由器、無線基地台都讀得到。Wi-Fi 更是往四面八方發射，同一間店裡的人都收得到。',
      '不想被偷看，就得加密。可是加密需要一把雙方都有的鑰匙，而你和那家網路商店從來沒見過面，唯一的聯絡管道就是這條被人聽著的線。在大家都聽得到的地方，怎麼約好一把只有你們兩個知道的鑰匙？',
      { quote: '先各自算出同一把鑰匙，再確認對方是誰，然後才送祕密。' },
    ],
    summary: '只要網址是 https 開頭、有鎖頭，他就看不到。你和商店先在大家都聽得到的線上，各自算出同一把從來沒有傳出去的鑰匙；再用憑證確認對面真的是那家店；之後送的每一個字都是加密的。隔壁桌的人收得到訊號，讀到的只是一串亂碼。下次看到網址列的鎖頭，你就知道它說的是「這條線沒有人偷看得了，對面是這個網域」。至於這個網域值不值得信任，還是要你自己看網址。',
    frames: ['hello', 'key', 'verify', 'send'],
    uses: [
      '網址列的鎖頭、https 開頭的網址：這個分頁和網站之間走的是 TLS。',
      '瀏覽器跳出「你的連線不是私人連線」：憑證過期了、憑證上的網域跟網址不一樣，或者不是瀏覽器信任的機構簽的。',
      '不只瀏覽器。手機 App 連它的伺服器、收發電子郵件、通訊軟體連到伺服器，多半也都走 TLS。',
      'Let\'s Encrypt 這類機構免費發憑證，所以現在連個人的小網站也幾乎都是 HTTPS。',
    ],
    concept: [
      { text: 'TLS 做三件事。加密：線上的人看不懂內容。驗證身分：確認對面真的是你要連的那個網域。完整性：內容在路上被改過的話，收的人會發現。', see: ['security/encryption', 'security/cia'] },
      `第一件事要先有鑰匙，用的方法叫 Diffie–Hellman 金鑰交換。雙方公開約好兩個數，這一頁用 ${P} 和 ${G}。你想一個祕密數字 ${MY_SECRET}，算 ${G} 的 ${MY_SECRET} 次方除以 ${P} 的餘數，得到 ${MY_PUBLIC}，把 ${MY_PUBLIC} 送出去。伺服器想的是 ${SERVER_SECRET}，照樣算出 ${SERVER_PUBLIC} 送給你。接著你拿對方的 ${SERVER_PUBLIC} 做自己的 ${MY_SECRET} 次方，伺服器拿你的 ${MY_PUBLIC} 做它的 ${SERVER_SECRET} 次方，兩邊除以 ${P} 的餘數都是 ${MY_KEY}。這個 ${MY_KEY} 沒有在線上出現過。`,
      { text: `旁邊的人聽到了 ${P}、${G}、${MY_PUBLIC}、${SERVER_PUBLIC}，卻缺了 ${MY_SECRET} 或 ${SERVER_SECRET} 其中一個。這一頁的數字很小，一個一個試就試得出來；真正用的數字有幾百位數（或改用橢圓曲線上的點），目前公開的方法，用現在的電腦都來不及反推回去。`, see: 'security/quantum' },
      '光有鑰匙還不夠。萬一從頭到尾跟你交換數字的是隔壁桌那個人，你就是跟他算出了同一把鑰匙，這叫中間人攻擊（man-in-the-middle attack）。所以伺服器要出示憑證（certificate）：上面寫著網域名稱和它的公鑰，由憑證機構（CA，certificate authority）用數位簽章擔保。你的瀏覽器和作業系統內建一份信任的憑證機構名單。伺服器還要用憑證對應的私鑰，替這一次對話簽名，證明憑證是它的，不是從別處抄來的。',
      '鑰匙有了、身分確認了，之後的內容就用這把鑰匙做對稱式加密，常見的是 AES 或 ChaCha20。每一筆資料還附一段用鑰匙算出來的驗證碼，被改過就會對不上。上一頁的 CRC 防的是雜訊，這一段防的是人。',
      '這一整套開場叫交握（handshake）。現在通用的 TLS 1.3 只要一個來回就完成。實際的順序是先算出鑰匙，所以連憑證都是加密之後才送的。',
      { text: '鎖頭保證的是：中途沒有人看得到、改得了，而且對面是網址列上那個網域。它不保證那個網域是好人，詐騙網站一樣可以申請憑證。它也藏不住你連到哪裡：旁邊的人看不到內容，但看得到你連的是哪一台伺服器，通常也看得到網域名稱。', see: ['security/phishing', 'security/public_wifi'] },
    ],
    traps: [
      { wrong: '有鎖頭，就代表這個網站可以信任', right: '鎖頭只說明連線是加密的，而且對面確實是網址列上那個網域。那個網域是不是詐騙，鎖頭不管，要你自己看網址。', see: 'security/phishing' },
      { wrong: '加密用的鑰匙是瀏覽器想好之後，傳給伺服器的', right: '現在的 TLS 1.3 裡，鑰匙從頭到尾沒有在線上出現過。雙方交換的是公開的數字，再各自用自己的祕密數字算出同一把鑰匙。' },
      { wrong: '用了 HTTPS，別人就完全不知道我在做什麼', right: '看不到的是內容。你連到哪一台伺服器、什麼時候連、傳了多少，線上的人還是看得到，通常也看得到網域名稱。' },
      { wrong: 'HTTPS 會保護我存在網站裡的資料', right: '它只保護傳送途中的那一段。資料到了網站之後怎麼存、會不會外洩，是那個網站自己的事。' },
      { wrong: '憑證是網站自己說了算', right: '自己簽給自己的憑證，瀏覽器不認。憑證要由瀏覽器信任的機構簽發，機構會先確認申請的人真的管得到那個網域。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

/* C 沒有內建的「次方之後取餘數」，用迴圈一次乘一個；每乘一次就取餘數，數字才不會大到存不下 */
int power_mod(int base, int exponent, int modulus) {
    int result = 1;
    for (int i = 0; i < exponent; i++) result = result * base % modulus;
    return result;
}

int main(void) {
    int p = 23, g = 5;               /* 公開約好的兩個數 */
    int a = 6, b = 15;               /* 兩邊各自的祕密數字，不傳出去 */

    int public_a = power_mod(g, a, p);   /* 你送出去的 */
    int public_b = power_mod(g, b, p);   /* 伺服器送出去的 */
    printf("public %d %d\\n", public_a, public_b);

    /* 各自拿對方送來的數字，做自己的祕密次方 */
    printf("key %d %d\\n", power_mod(public_b, a, p), power_mod(public_a, b, p));
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 快速冪：指數每次砍一半，底數每次平方。指數有幾百位數的時候，一個一個乘是乘不完的 */
long long power_mod(long long base, long long exponent, long long modulus) {
    long long result = 1;
    base %= modulus;
    while (exponent > 0) {
        if (exponent % 2 == 1) result = result * base % modulus;
        base = base * base % modulus;
        exponent /= 2;
    }
    return result;
}

int main(void) {
    long long p = 23, g = 5;
    long long a = 6, b = 15;

    long long public_a = power_mod(g, a, p);
    long long public_b = power_mod(g, b, p);
    printf("public %lld %lld\\n", public_a, public_b);
    printf("key %lld %lld\\n", power_mod(public_b, a, p), power_mod(public_a, b, p));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>

// C++ 沒有內建的「次方之後取餘數」，用迴圈一次乘一個；每乘一次就取餘數，數字才不會大到存不下
int power_mod(int base, int exponent, int modulus) {
    int result = 1;
    for (int i = 0; i < exponent; i++) result = result * base % modulus;
    return result;
}

int main() {
    int p = 23, g = 5;               // 公開約好的兩個數
    int a = 6, b = 15;               // 兩邊各自的祕密數字，不傳出去

    int public_a = power_mod(g, a, p);   // 你送出去的
    int public_b = power_mod(g, b, p);   // 伺服器送出去的
    std::cout << "public " << public_a << " " << public_b << "\\n";

    // 各自拿對方送來的數字，做自己的祕密次方
    std::cout << "key " << power_mod(public_b, a, p) << " " << power_mod(public_a, b, p) << "\\n";
}
`,
        handmade: `#include <iostream>

// 快速冪：指數每次砍一半，底數每次平方。指數有幾百位數的時候，一個一個乘是乘不完的
long long power_mod(long long base, long long exponent, long long modulus) {
    long long result = 1;
    base %= modulus;
    while (exponent > 0) {
        if (exponent % 2 == 1) result = result * base % modulus;
        base = base * base % modulus;
        exponent /= 2;
    }
    return result;
}

int main() {
    long long p = 23, g = 5;
    long long a = 6, b = 15;

    long long public_a = power_mod(g, a, p);
    long long public_b = power_mod(g, b, p);
    std::cout << "public " << public_a << " " << public_b << "\\n";
    std::cout << "key " << power_mod(public_b, a, p) << " " << power_mod(public_a, b, p) << "\\n";
}
`,
      },
      java: {
        builtin: `import java.math.BigInteger;

public class Main {
    public static void main(String[] args) {
        BigInteger p = BigInteger.valueOf(23), g = BigInteger.valueOf(5);   // 公開約好的兩個數
        BigInteger a = BigInteger.valueOf(6), b = BigInteger.valueOf(15);   // 兩邊各自的祕密數字，不傳出去

        // modPow 就是「次方之後取餘數」
        BigInteger publicA = g.modPow(a, p);   // 你送出去的
        BigInteger publicB = g.modPow(b, p);   // 伺服器送出去的
        System.out.println("public " + publicA + " " + publicB);

        // 各自拿對方送來的數字，做自己的祕密次方
        System.out.println("key " + publicB.modPow(a, p) + " " + publicA.modPow(b, p));
    }
}
`,
        handmade: `public class Main {
    // 快速冪：指數每次砍一半，底數每次平方。指數有幾百位數的時候，一個一個乘是乘不完的
    static long powerMod(long base, long exponent, long modulus) {
        long result = 1;
        base %= modulus;
        while (exponent > 0) {
            if (exponent % 2 == 1) result = result * base % modulus;
            base = base * base % modulus;
            exponent /= 2;
        }
        return result;
    }

    public static void main(String[] args) {
        long p = 23, g = 5;
        long a = 6, b = 15;

        long publicA = powerMod(g, a, p);
        long publicB = powerMod(g, b, p);
        System.out.println("public " + publicA + " " + publicB);
        System.out.println("key " + powerMod(publicB, a, p) + " " + powerMod(publicA, b, p));
    }
}
`,
      },
      python: {
        builtin: `p, g = 23, 5      # 公開約好的兩個數
a, b = 6, 15      # 兩邊各自的祕密數字，不傳出去

# pow 給三個參數就是「次方之後取餘數」
public_a = pow(g, a, p)   # 你送出去的
public_b = pow(g, b, p)   # 伺服器送出去的
print("public", public_a, public_b)

# 各自拿對方送來的數字，做自己的祕密次方
print("key", pow(public_b, a, p), pow(public_a, b, p))
`,
        handmade: `# 快速冪：指數每次砍一半，底數每次平方。指數有幾百位數的時候，一個一個乘是乘不完的
def power_mod(base, exponent, modulus):
    result = 1
    base %= modulus
    while exponent > 0:
        if exponent % 2 == 1:
            result = result * base % modulus
        base = base * base % modulus
        exponent //= 2
    return result


p, g = 23, 5
a, b = 6, 15

public_a = power_mod(g, a, p)
public_b = power_mod(g, b, p)
print("public", public_a, public_b)
print("key", power_mod(public_b, a, p), power_mod(public_a, b, p))
`,
      },
      output: `public ${MY_PUBLIC} ${SERVER_PUBLIC}\nkey ${MY_KEY} ${SERVER_KEY}`,
    },
    tryit: [
      { extends: 'review',
        prompt: '照「先各自算出同一把鑰匙」：公開約好的數是 23 和 5。你的祕密數字是 3，送出了 5 的 3 次方除以 23 的餘數 10；對方送來 19。你的鑰匙怎麼算？',
        options: ['19 × 3 = 57', '19 的 3 次方除以 23 的餘數，是 5', '10 × 19 = 190', '就是 10，因為那是我送出去的數字'],
        answer: 1,
        why: ['用的是次方再取餘數，不是乘法。', '拿對方送來的數字，做自己的祕密次方，再除以 23 取餘數。對方拿你的 10 做它的祕密次方，也會得到 5。', '兩個公開的數字相乘，旁邊的人也算得出來，當不了鑰匙。', '10 是在線上公開傳過的，人人都聽得到。'] },
      { prompt: '旁邊的人把整段交握都聽到了：23、5，還有兩邊送出的 8 和 19。他為什麼算不出鑰匙？',
        options: ['因為這些數字是加密過的', '因為他缺了兩邊其中一個祕密數字；數字夠大的時候，目前公開的方法都來不及從公開的數字反推回去', '因為他不知道用的是哪一種演算法', '因為鑰匙每一秒都在換'],
        answer: 1,
        why: ['這四個數字都是明著傳的，沒有加密。', '算鑰匙要用到自己的祕密數字，而它從來沒有傳出去。這一頁的數字小到可以一個一個試，真正用的有幾百位數。', '演算法是公開的，誰都查得到。安全靠的是祕密數字，不是把方法藏起來。', '一次連線用的鑰匙是固定的，算不出來跟換不換沒有關係。'] },
      { prompt: '你收到一則簡訊，點進去的網址是 shop-example-pay.example，網址列有鎖頭。鎖頭告訴了你什麼？',
        options: ['這是那家商店的官方網站', '這個網站不會騙人', '你和 shop-example-pay.example 之間的連線是加密的，如此而已', '這個網站通過了政府的審核'],
        answer: 2,
        why: ['鎖頭只確認對面是「網址列上那個網域」。那個網域是不是你要找的商店，要你自己看。', '詐騙網站一樣可以申請憑證。', '加密、對面確實是這個網域，就這兩件事。這個網域跟你平常去的 shop.example 不一樣，該起疑的是網址。', '憑證機構只確認申請的人管得到那個網域，沒有審核網站在做什麼。'] },
    ],
    // 沙盒：讀者是瀏覽器，要把卡號送給商店。打招呼之後才能算鑰匙、檢查憑證（兩件誰先都可以），兩件都做了才能送出卡號
    sandbox: {
      hint: `你是瀏覽器，要在咖啡店的 Wi-Fi 上把卡號送給 ${SITE}。隔壁桌的人聽得到線上的每一個字。選對順序，讓卡號安全送到。`,
      ops: STEPS.map(({ op, label }) => ({ op, label })),
      errors: {
        noHello: '你還沒跟伺服器說過話，手上沒有它的公開數字，也沒有它的憑證。先打招呼。',
        noKey: '你還沒有鑰匙。現在送出去的卡號是明文，隔壁桌的人看得一清二楚。',
        noCheck: '鑰匙是有了，可是你還沒確認跟你算出同一把鑰匙的是誰。萬一對面是冒牌的，你就是把卡號加密之後親手交給他。',
        already: '這一步做過了。看看還缺哪一步。',
        end: '卡號已經安全送到了。按重來可以再走一次。',
      },
      init() { return { hello: false, key: false, verified: false, sent: false, last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        const ok = (change) => ({ ...s, ...change, last: { op }, error: null });
        if (s.sent) return fail('end');
        if (done(s)[op]) return fail('already');
        if (op === 'hello') return ok({ hello: true });
        if (!s.hello) return fail(op === 'send' ? 'noKey' : 'noHello');
        if (op === 'key') return ok({ key: true });
        if (op === 'verify') return ok({ verified: true });
        if (!s.key) return fail('noKey');
        if (!s.verified) return fail('noCheck');
        return ok({ sent: true });
      },
      label(op, s) {
        const said = {
          hello: `你送出：「你好，我要連 ${SITE}」，附上公開數字 ${MY_PUBLIC}\n伺服器回：它的公開數字 ${SERVER_PUBLIC}，還有它的憑證。隔壁桌的人全聽到了。`,
          key: `你算 ${SERVER_PUBLIC} 的 ${MY_SECRET} 次方除以 ${P} 的餘數，是 ${MY_KEY}；伺服器算 ${MY_PUBLIC} 的 ${SERVER_SECRET} 次方除以 ${P} 的餘數，也是 ${SERVER_KEY}\n${MY_KEY} 沒有傳出去，兩邊卻都有了。隔壁桌的人不知道 ${MY_SECRET}，也不知道 ${SERVER_SECRET}。`,
          verify: `憑證上寫：這是 ${SITE} 的，由你的瀏覽器信任的機構簽發，還沒過期\n伺服器也用憑證對應的私鑰替這次對話簽了名。對面真的是 ${SITE}，不是隔壁桌那個人。`,
          send: '卡號用鑰匙加密之後送出去了。隔壁桌的人收到的是一串亂碼。',
        }[op];
        const left = STEPS.filter(step => !done(s)[step.op]).map(step => step.short);
        const then = s.sent ? '四步都走完了：先各自算出同一把鑰匙，再確認對方是誰，然後才送祕密。' : `還沒做的：${left.join('、')}。接下來做哪一步？`;
        return `${said}\n${then}`;
      },
    },
    // 左右兩個框是你和伺服器（各自的祕密數字、有沒有鑰匙），中間是隔壁桌的人聽得到的東西，最下面是對方的身分確認了沒；剛做的那一步相關的框上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 208, SIDE_W = 144, SIDE_H = 62;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const op = s.last && !s.error ? s.last.op : null;
      const side = (x, title, secret, seed) => {
        svg.append(rc.rectangle(x, 8, SIDE_W, SIDE_H, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: op === 'key' ? NEW : FILL, fillStyle: 'solid', seed }));
        svgText(svg, x + SIDE_W / 2, 22, title, 12);
        svgText(svg, x + SIDE_W / 2, 40, `祕密數字 ${secret}（不傳出去）`, 11);
        svgText(svg, x + SIDE_W / 2, 58, s.key ? `鑰匙：${MY_KEY}` : '鑰匙：還沒有', 12);
      };
      side(8, '你（瀏覽器）', MY_SECRET, 960);
      side(W - 8 - SIDE_W, `伺服器 ${SITE}`, SERVER_SECRET, 961);
      svg.append(rc.rectangle(8, 84, W - 16, 78, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: op === 'hello' || op === 'send' ? NEW : '#ffffff', fillStyle: 'solid', seed: 962 }));
      svgText(svg, W / 2, 98, '隔壁桌的人聽得到的', 11);
      svgText(svg, W / 2, 118, s.hello ? `公開約好的 ${P}、${G}，你送的 ${MY_PUBLIC}，伺服器送的 ${SERVER_PUBLIC}` : '（線上還沒有東西）', 11);
      if (s.hello) svgText(svg, W / 2, 134, '伺服器的憑證', 11);
      if (s.sent) svgText(svg, W / 2, 150, '加密過的卡號：一串亂碼', 11);
      svg.append(rc.rectangle(8, 172, W - 16, 28, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: op === 'verify' ? NEW : FILL, fillStyle: 'solid', seed: 963 }));
      svgText(svg, W / 2, 187, s.verified ? `對方的身分：已經確認是 ${SITE}` : '對方的身分：還沒確認', 12);
      return svg;
    },
  };
  // 測試拿它對沙盒和範例程式
  page.model = { P, G, MY_SECRET, SERVER_SECRET, MY_PUBLIC, SERVER_PUBLIC, MY_KEY, SERVER_KEY, powerMod };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'tls', page);
})(typeof window !== 'undefined' ? window : globalThis);
