// classroom/network/ip_address.js — 計算機網路小教室「IP 位址與子網路」這一頁：講義內容、調整前綴長度的沙盒、最後一段八個位元哪幾個是網路哪幾個是主機的圖（寫法見 classroom-handout skill）
(function (root) {
  // 這一頁固定看 192.168.1.130 這一台，另一台 192.168.1.20 拿來問「是不是同一個網路」。前綴長度在 24 到 30 之間調
  const BASE = '192.168.1.', SELF = 130, OTHER = 20, SHORTEST = 24, LONGEST = 30, START = 24;
  // 前綴長度 prefix 的子網路：一共幾個位址、這一台所在的那一段從哪裡到哪裡、能放幾台、另一台在不在裡面
  function subnet(prefix, last = SELF) {
    const size = 2 ** (32 - prefix);
    const network = Math.floor(last / size) * size;
    return { prefix, size, network, broadcast: network + size - 1, hosts: size - 2, sameAsOther: Math.floor(OTHER / size) * size === network };
  }
  const bits = (n) => n.toString(2).padStart(8, '0');

  const page = {
    definition: 'IP 位址（IP address）是網路層用來找到一台機器的編號。它分成兩段：前面是網路部分，說這台機器在哪一個網路；後面是主機部分，說它是那個網路裡的哪一台。切在哪裡，由前綴長度（prefix length）決定，同一段網路部分的位址合起來叫一個子網路（subnet）。',
    analogy: '你按下列印，檔案送到三步之外的印表機；你打開影片，資料來自地球另一邊的伺服器。兩個都只是一個 IP 位址，你的電腦怎麼知道哪一個就在隔壁、哪一個要交給路由器轉送？',
    review: [
      '前面幾頁說，DNS 把網域名稱換成 IP 位址，IP 位址找到機器。可是全世界有幾十億台機器，光有一串數字，要從哪裡找起？',
      '想想郵差怎麼看「新竹市東區光復路二段 101 號」。他不用認識每一戶：先看「新竹市東區」，知道信要送到哪一個郵局；到了那一區，才看「光復路二段 101 號」是哪一戶。如果收件地址跟寄件人在同一條街，連郵局都不用經過，走過去就到了。',
      { quote: '位址的前半段說它在哪一個網路，後半段說它是那個網路裡的哪一台。' },
    ],
    summary: '你的電腦拿對方的位址跟自己的比：網路部分一樣，就是隔壁，直接送；不一樣，就交給路由器。印表機和你在同一個子網路，影片的伺服器不在，差別只在位址的前半段。下次在 Wi-Fi 的設定畫面看到「子網路遮罩 255.255.255.0」，你就知道它在說：前三段數字一樣的，都是我的鄰居。',
    frames: ['longer', 'longer', 'longer', 'shorter'],
    uses: [
      '手機的 Wi-Fi 詳細資料裡有三行：IP 位址、子網路遮罩、路由器（也叫預設閘道）。第二行就是這一頁的前綴長度，第三行是「不是鄰居的都交給它」。',
      '家裡的裝置幾乎都是 192.168 開頭。這一段是保留給內部網路用的私有位址，每個家裡都可以重複用，出門時再由路由器換成對外的位址。',
      '公司把財務、研發、訪客切成不同的子網路，部門之間的資料要經過路由器，就可以在那裡設規則擋住不該通的。',
      '在雲端開機器時要先填一個網段，例如 10.0.0.0/16，再從裡面切出幾個 /24 給不同用途。斜線後面的數字就是前綴長度。',
    ],
    concept: [
      'IPv4 的位址是 32 個位元。為了好讀，每 8 個位元寫成一個十進位數字，中間用點隔開，所以每一段是 0 到 255，例如 192.168.1.130。',
      '這 32 個位元從左邊切成兩段。左邊是網路部分，右邊是主機部分。切在第幾個位元，寫在位址後面的斜線：192.168.1.130/24 的意思是前 24 個位元（也就是 192.168.1）是網路，最後 8 個位元（130）是主機。這種寫法叫 CIDR（無類別網域間路由）。',
      '子網路遮罩（subnet mask）說的是同一件事，只是換一種寫法：網路部分的位元全部寫 1，主機部分全部寫 0。前 24 個位元是 1，就是 255.255.255.0，跟 /24 完全相同。',
      '一個子網路裡，主機部分全部是 0 的那個位址代表這個網路本身，全部是 1 的那個是廣播位址（送給這個網路裡的每一台），這兩個不能分給機器。所以主機部分有 8 個位元時，可以放的是 2 的 8 次方減 2，也就是 254 台。',
      '前綴可以不切在 8 的倍數。/26 是把最後一段的前 2 個位元也算進網路，一個 /24 就被切成四個小網路，每個 64 個位址、可以放 62 台。前綴每多 1，網路就小一半。',
      '電腦要送資料時，拿自己的前綴去比：對方位址的網路部分跟我一樣，就在同一個區域網路裡直接送；不一樣，就交給預設閘道，也就是路由器，由它想辦法。路由器怎麼想辦法，是下一頁的事。',
      'IPv4 一共只有大約 43 億個位址，早就不夠分了。現在的做法一邊是讓很多內部裝置共用一個對外位址，一邊是換成 128 個位元的 IPv6。IPv6 的位址一樣分成網路和主機兩段，一樣用斜線寫前綴。',
    ],
    traps: [
      { wrong: '子網路遮罩 255.255.255.0 和 /24 是兩個要分別設定的東西', right: '它們是同一件事的兩種寫法：前 24 個位元是網路部分。' },
      { wrong: '/24 的網路可以放 256 台機器', right: '256 個位址裡，第一個代表網路本身，最後一個是廣播位址，能分給機器的是 254 個。' },
      { wrong: '兩個位址的數字很接近，就在同一個網路', right: '要看前綴切在哪裡。192.168.1.120 和 192.168.1.130 只差 10，前綴是 /25 的時候卻分在兩個網路，中間要經過路由器。' },
      { wrong: '192.168 開頭的位址全世界只有一台', right: '這一段是私有位址，每個家裡、每間公司都可以重複用，它們不會直接出現在網際網路上。' },
      { wrong: 'IP 位址是跟著機器走的，換到哪裡都一樣', right: '位址的網路部分跟著所在的網路走。筆電從家裡帶到咖啡店，連上不同的網路，拿到的就是那個網路裡的位址。' },
    ],
    code: {
      c: {
        builtin: `#include <stdint.h>
#include <stdio.h>

/* 把 32 個位元的位址印成四段 */
static void show(uint32_t address) {
    printf("%u.%u.%u.%u", address >> 24, (address >> 16) & 255, (address >> 8) & 255, address & 255);
}

int main(void) {
    uint32_t self  = (192u << 24) | (168u << 16) | (1u << 8) | 130u;
    uint32_t other = (192u << 24) | (168u << 16) | (1u << 8) | 20u;
    int prefix = 26;

    uint32_t mask = 0xFFFFFFFFu << (32 - prefix);   /* 前 prefix 個位元是 1 */
    uint32_t network = self & mask;                 /* 主機部分全部變成 0 */
    uint32_t broadcast = network | ~mask;           /* 主機部分全部變成 1 */

    printf("network "); show(network); printf("/%d\\n", prefix);
    printf("hosts "); show(network + 1); printf(" - "); show(broadcast - 1);
    printf(" (%u)\\n", broadcast - network - 1);
    printf("192.168.1.20 same subnet: %s\\n", (other & mask) == network ? "yes" : "no");
    return 0;
}
`,
        handmade: `#include <stdio.h>

int main(void) {
    /* 前三段一樣，只看最後一段：自己是 130，另一台是 20 */
    int self = 130, other = 20, prefix = 26;

    /* 主機部分有 32 - prefix 個位元，所以這個網路有 2 的那麼多次方個位址 */
    int size = 1;
    for (int i = 0; i < 32 - prefix; i++) size = size * 2;

    int network = (self / size) * size;      /* 無條件捨去到 size 的倍數 */
    int broadcast = network + size - 1;
    int other_network = (other / size) * size;

    printf("network 192.168.1.%d/%d\\n", network, prefix);
    printf("hosts 192.168.1.%d - 192.168.1.%d (%d)\\n", network + 1, broadcast - 1, size - 2);
    if (other_network == network) printf("192.168.1.20 same subnet: yes\\n");
    else printf("192.168.1.20 same subnet: no\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <cstdint>
#include <iostream>
#include <string>

// 把 32 個位元的位址寫成四段
std::string dotted(std::uint32_t address) {
    return std::to_string(address >> 24) + "." + std::to_string((address >> 16) & 255) + "."
         + std::to_string((address >> 8) & 255) + "." + std::to_string(address & 255);
}

int main() {
    std::uint32_t self  = (192u << 24) | (168u << 16) | (1u << 8) | 130u;
    std::uint32_t other = (192u << 24) | (168u << 16) | (1u << 8) | 20u;
    int prefix = 26;

    std::uint32_t mask = 0xFFFFFFFFu << (32 - prefix);  // 前 prefix 個位元是 1
    std::uint32_t network = self & mask;                // 主機部分全部變成 0
    std::uint32_t broadcast = network | ~mask;          // 主機部分全部變成 1

    std::cout << "network " << dotted(network) << "/" << prefix << "\\n";
    std::cout << "hosts " << dotted(network + 1) << " - " << dotted(broadcast - 1)
              << " (" << broadcast - network - 1 << ")\\n";
    std::cout << "192.168.1.20 same subnet: " << ((other & mask) == network ? "yes" : "no") << "\\n";
}
`,
        handmade: `#include <iostream>

int main() {
    // 前三段一樣，只看最後一段：自己是 130，另一台是 20
    int self = 130, other = 20, prefix = 26;

    // 主機部分有 32 - prefix 個位元，所以這個網路有 2 的那麼多次方個位址
    int size = 1;
    for (int i = 0; i < 32 - prefix; i++) size = size * 2;

    int network = (self / size) * size;      // 無條件捨去到 size 的倍數
    int broadcast = network + size - 1;
    int other_network = (other / size) * size;

    std::cout << "network 192.168.1." << network << "/" << prefix << "\\n";
    std::cout << "hosts 192.168.1." << network + 1 << " - 192.168.1." << broadcast - 1
              << " (" << size - 2 << ")\\n";
    if (other_network == network) std::cout << "192.168.1.20 same subnet: yes\\n";
    else std::cout << "192.168.1.20 same subnet: no\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    // 把 32 個位元的位址寫成四段。>>> 是不帶正負號的右移
    static String dotted(int address) {
        return (address >>> 24) + "." + ((address >>> 16) & 255) + "." + ((address >>> 8) & 255) + "." + (address & 255);
    }

    public static void main(String[] args) {
        int self  = (192 << 24) | (168 << 16) | (1 << 8) | 130;
        int other = (192 << 24) | (168 << 16) | (1 << 8) | 20;
        int prefix = 26;

        int mask = -1 << (32 - prefix);     // -1 的 32 個位元全部是 1，左移之後前 prefix 個位元是 1
        int network = self & mask;          // 主機部分全部變成 0
        int broadcast = network | ~mask;    // 主機部分全部變成 1

        System.out.println("network " + dotted(network) + "/" + prefix);
        System.out.println("hosts " + dotted(network + 1) + " - " + dotted(broadcast - 1)
                + " (" + (broadcast - network - 1) + ")");
        System.out.println("192.168.1.20 same subnet: " + ((other & mask) == network ? "yes" : "no"));
    }
}
`,
        handmade: `public class Main {
    public static void main(String[] args) {
        // 前三段一樣，只看最後一段：自己是 130，另一台是 20
        int self = 130, other = 20, prefix = 26;

        // 主機部分有 32 - prefix 個位元，所以這個網路有 2 的那麼多次方個位址
        int size = 1;
        for (int i = 0; i < 32 - prefix; i++) size = size * 2;

        int network = (self / size) * size;      // 無條件捨去到 size 的倍數
        int broadcast = network + size - 1;
        int otherNetwork = (other / size) * size;

        System.out.println("network 192.168.1." + network + "/" + prefix);
        System.out.println("hosts 192.168.1." + (network + 1) + " - 192.168.1." + (broadcast - 1)
                + " (" + (size - 2) + ")");
        if (otherNetwork == network) System.out.println("192.168.1.20 same subnet: yes");
        else System.out.println("192.168.1.20 same subnet: no");
    }
}
`,
      },
      python: {
        builtin: `import ipaddress

# ip_interface 讀得懂「位址/前綴」，.network 就是它所在的子網路
network = ipaddress.ip_interface("192.168.1.130/26").network
other = ipaddress.ip_address("192.168.1.20")

first = network.network_address + 1      # 第一個位址代表網路本身，不能分給機器
last = network.broadcast_address - 1     # 最後一個是廣播位址，也不能

print("network", network)
print(f"hosts {first} - {last} ({network.num_addresses - 2})")
print("192.168.1.20 same subnet:", "yes" if other in network else "no")
`,
        handmade: `# 前三段一樣，只看最後一段：自己是 130，另一台是 20
self_last, other_last, prefix = 130, 20, 26

# 主機部分有 32 - prefix 個位元，所以這個網路有 2 的那麼多次方個位址
size = 1
for _ in range(32 - prefix):
    size = size * 2

network = (self_last // size) * size       # 無條件捨去到 size 的倍數
broadcast = network + size - 1
other_network = (other_last // size) * size

print(f"network 192.168.1.{network}/{prefix}")
print(f"hosts 192.168.1.{network + 1} - 192.168.1.{broadcast - 1} ({size - 2})")
if other_network == network:
    print("192.168.1.20 same subnet: yes")
else:
    print("192.168.1.20 same subnet: no")
`,
      },
      output: 'network 192.168.1.128/26\nhosts 192.168.1.129 - 192.168.1.190 (62)\n192.168.1.20 same subnet: no',
    },
    tryit: [
      { extends: 'review',
        prompt: '郵差的做法搬到網路上：你的電腦是 192.168.1.130/26，要送資料給 192.168.1.200。它會怎麼送？',
        options: ['直接送，因為前三段數字都一樣', '交給路由器，因為 200 不在 128 到 191 這一段', '直接送，因為 200 比 130 大', '送不到，因為 200 超過這個網路的範圍'],
        answer: 1,
        why: ['前三段一樣只代表前 24 個位元一樣。前綴是 26，還要再比兩個位元。', '/26 把最後一段切成 0–63、64–127、128–191、192–255 四個網路。130 在第三個，200 在第四個，不是鄰居，就交給路由器。', '是不是同一個網路跟誰大誰小沒有關係，要看落在哪一段。', '不在同一個網路不代表送不到，交給路由器就可以。'] },
      { prompt: '一個 /28 的子網路，最多可以分給幾台機器？',
        options: ['16', '14', '28', '4'],
        answer: 1,
        why: ['16 是位址的總數，還要扣掉代表網路本身和廣播的兩個。', '主機部分有 32 − 28 = 4 個位元，一共 16 個位址，扣掉頭尾兩個，剩 14。', '28 是前綴長度，不是能放的台數。', '4 是主機部分的位元數。'] },
      { prompt: '設定畫面上的子網路遮罩是 255.255.255.192。它等於哪一個前綴長度？',
        options: ['/24', '/25', '/26', '/27'],
        answer: 2,
        why: ['/24 是 255.255.255.0。', '/25 的最後一段是 128，也就是二進位的 10000000。', '192 的二進位是 11000000，有兩個 1。前三段各 8 個 1，加起來是 26。', '/27 的最後一段是 224，也就是 11100000。'] },
    ],
    // 沙盒：前綴變長一位或變短一位，看這一台所在的網路怎麼變、另一台還是不是鄰居
    sandbox: {
      hint: '這一台是 192.168.1.130。調整前綴的長度，看它所在的網路變大還是變小，還有 192.168.1.20 還算不算它的鄰居。',
      ops: [{ op: 'longer', label: '前綴多一位' }, { op: 'shorter', label: '前綴少一位' }],
      errors: {
        tooLong: `這一頁只切到 /${LONGEST}：再切下去，一個網路放不了兩台機器。`,
        tooShort: `這一頁從 /${SHORTEST} 開始看，只動最後一段數字。`,
      },
      init() { return { prefix: START, last: null, error: null }; },
      apply(s, op) {
        const prefix = s.prefix + (op === 'longer' ? 1 : -1);
        if (prefix > LONGEST) return { ...s, last: { op }, error: 'tooLong' };
        if (prefix < SHORTEST) return { ...s, last: { op }, error: 'tooShort' };
        return { prefix, last: { op }, error: null };
      },
      label(op, s) {
        const net = subnet(s.prefix);
        const neighbor = net.sameAsOther ? `${BASE}${OTHER} 在同一個網路，直接送` : `${BASE}${OTHER} 不在這個網路，要交給路由器`;
        return `前綴是 /${s.prefix}：前 ${s.prefix} 個位元是網路，後 ${32 - s.prefix} 個位元是主機\n這個網路是 ${BASE}${net.network} 到 ${BASE}${net.broadcast}，可以放 ${net.hosts} 台；${neighbor}`;
      },
    },
    // 最後一段 130 寫成八個位元：算進網路部分的上藍色，主機部分上黃色；上面寫整個位址，下面寫這個網路的範圍和另一台在不在裡面
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 178, CELL = 30, LEFT = (W - CELL * 8) / 2, TOP = 58, BOX = 30;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const net = subnet(s.prefix), networkBits = s.prefix - 24;
      svgText(svg, W / 2, 16, `${BASE}${SELF}/${s.prefix}`, 15);
      svgText(svg, W / 2, 40, `前三段 ${BASE.slice(0, -1)} 都是網路；最後一段 ${SELF} 寫成位元：`, 11);
      bits(SELF).split('').forEach((bit, i) => {
        const x = LEFT + i * CELL;
        svg.append(rc.rectangle(x + 2, TOP, CELL - 4, BOX, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', fill: i < networkBits ? FILL : NEW, seed: 700 + i }));
        svgText(svg, x + CELL / 2, TOP + BOX / 2 + 1, bit, 14);
      });
      svgText(svg, W / 2, TOP + BOX + 16, '藍色：算進網路　黃色：主機', 11);
      svgText(svg, W / 2, 132, `這個網路：${BASE}${net.network} 到 ${BASE}${net.broadcast}（可以放 ${net.hosts} 台）`, 12);
      svgText(svg, W / 2, 156, `${BASE}${OTHER}：${net.sameAsOther ? '同一個網路，直接送' : '別的網路，交給路由器'}`, 12);
      return svg;
    },
  };
  // 測試拿它對沙盒和範例程式
  page.model = { subnet };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'ip_address', page);
})(typeof window !== 'undefined' ? window : globalThis);
