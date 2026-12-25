// classroom/network/routing.js — 計算機網路小教室「路由：封包怎麼一站一站走」這一頁：講義內容、讀者當路由器查表轉送的沙盒、路由表和等著轉送的封包的圖（寫法見 classroom-handout skill）
(function (root) {
  // 這台路由器的路由表：目的位址的前幾段符合 prefix 就算符合，bits 是前綴長度；越長越精確。最後一條是預設路由，什麼都符合
  const ROUTES = [
    { id: 'a', prefix: [10, 1], bits: 16, text: '10.1.0.0/16', to: 'A', name: '往 A（總公司）' },
    { id: 'b', prefix: [10, 1, 2], bits: 24, text: '10.1.2.0/24', to: 'B', name: '往 B（機房）' },
    { id: 'isp', prefix: [], bits: 0, text: '0.0.0.0/0', to: 'ISP', name: '往 ISP（預設）' },
  ];
  // 依序到達的五個封包的目的位址
  const PACKETS = ['10.1.2.7', '10.1.9.4', '8.8.8.8', '10.1.2.200', '10.2.0.1'];
  const octets = (address) => address.split('.').map(Number);
  const matches = (route, address) => route.prefix.every((part, i) => octets(address)[i] === part);
  // 最長前綴比對：符合的路由裡，挑前綴最長的那一條
  const best = (address) => ROUTES.filter(route => matches(route, address)).sort((x, y) => y.bits - x.bits)[0];

  const page = {
    definition: '路由（routing）是路由器決定「這個封包下一步交給誰」的過程。每一台路由器有一張路由表（routing table），記著哪一段位址該往哪個方向送；封包就這樣一站一站被轉送（forwarding）到目的地。',
    analogy: '你寄一封信到國外。巷口的郵差不知道它最後會走哪一條街，機場的人也不知道，沒有任何一個人看過完整的路線，信還是到了。網路上的封包要經過十幾台路由器，沒有一台知道全程，它怎麼不會迷路？',
    review: [
      '上一頁說，電腦拿對方的位址跟自己的比：不是鄰居，就交給路由器。可是路由器收到之後呢？它旁邊接著好幾條線，每一條通往不同的地方。',
      '想想高速公路的路牌。牌子上不會畫出你家到目的地的整條路線，它只寫「往高雄走這邊」「往台中 2 號出口」。每一個交流道只回答一個問題，你照著一塊一塊牌子走，最後就到了。越靠近目的地，牌子寫得越細：先是縣市，再是鄉鎮，最後才是路名。',
      { quote: '每一站只管一件事：這個封包，下一步該交給誰。' },
    ],
    summary: '沒有人知道全程，因為不需要：每一台路由器只查自己的路由表，回答「下一步交給誰」，封包就一站一站接力到了。同時符合好幾條的時候，聽最精確的那一條；都不符合，就往預設的方向送。下次網頁打不開、別的網站卻正常，你就知道問題可能出在半路的某一站，而不是你家的網路。',
    frames: ['b', 'a', 'isp', 'b', 'isp'],
    uses: [
      '家裡的路由器只有一條規則最重要：不是家裡的位址，全部往電信業者那邊送。這一條就是預設路由。',
      '工程師查「連不上」的時候會用 traceroute（Windows 叫 tracert），它把封包經過的每一站列出來，看是卡在第幾站。',
      '公司有好幾個辦公室時，路由表會寫「這一段位址走專線到分公司，其他的走一般網路」。',
      '海底電纜斷了，資料還是到得了，只是變慢：路由器之間會互相通報，改走還通的那幾條路。',
    ],
    concept: [
      '路由器（router）接著好幾個網路。封包進來，它只看表頭裡的目的 IP 位址，然後查路由表。表的每一列寫著：一段位址（用前綴表示，例如 10.1.0.0/16），以及符合的話要往哪裡送，叫下一站（next hop）。',
      '一個位址可能同時符合好幾列。10.1.2.7 符合 10.1.0.0/16，也符合 10.1.2.0/24。這時挑前綴最長的那一列，因為它描述得最精確，這個規則叫最長前綴比對（longest prefix match）。就像路牌同時寫著「往南部」和「往高雄」，你要去高雄，就照寫高雄的那一塊走。',
      '表的最後通常有一條 0.0.0.0/0，前綴長度是 0，任何位址都符合。它是預設路由（default route）：前面都不符合的，全部往這裡送。因為它的前綴最短，只要有別的列符合，就輪不到它。',
      '路由器只決定下一站，不管之後怎麼走。下一台路由器再查它自己的表，決定再下一站。這種做法叫逐站轉送（hop-by-hop）。整個網際網路沒有一張完整的地圖，只有幾十萬張各管一小段的表。',
      '那表是誰填的？小的網路可以由人手動設定。大的網路靠路由協定（routing protocol）：路由器之間互相告訴對方「我這邊到得了哪些位址」，各自算出自己的表。一家公司或一家電信業者內部常用 OSPF，不同業者之間用 BGP。線路斷了，它們會重新通報，表就跟著改。',
      '萬一表填錯了，兩台路由器互相把封包丟給對方，封包會不會永遠繞下去？不會。IP 表頭裡有一個數字叫存活時間（TTL，time to live），每經過一台路由器就減 1，減到 0 就被丟掉，並回報給寄件人。traceroute 就是故意送出 TTL 是 1、2、3…的封包，看每一次是誰回報的，把沿路的每一站問出來。',
    ],
    traps: [
      { wrong: '路由器知道封包要走的完整路線', right: '它只知道下一站。完整的路線是每一站各自決定下一步，接起來的結果。' },
      { wrong: '路由表裡排在前面的那一列優先', right: '跟排在第幾列沒有關係，看的是前綴的長度。同時符合的時候，前綴最長、最精確的那一列贏。' },
      { wrong: '預設路由是「找不到路」的錯誤處理', right: '它是正常的一列，而且是家用路由器上最常用到的一列：不是自己人，就往外送。' },
      { wrong: '同一個連線的封包一定走同一條路', right: '每個封包都是各自查表轉送的。路上的表中途改了，後面的封包就可能走不一樣的路，甚至比前面的先到。順序由接收端的 TCP 排回來。' },
      { wrong: '路由器和家裡那台「Wi-Fi 分享器」是兩種東西', right: '家裡那一台通常同時是路由器、交換器、無線基地台和防火牆，包在一個盒子裡。它做路由的那一部分，就是這一頁講的事。' },
    ],
    code: {
      c: {
        builtin: `#include <stdint.h>
#include <stdio.h>

typedef struct { uint32_t network; int bits; const char *to; } Route;

static uint32_t address(int a, int b, int c, int d) {
    return ((uint32_t)a << 24) | ((uint32_t)b << 16) | ((uint32_t)c << 8) | (uint32_t)d;
}

int main(void) {
    Route routes[] = {
        { address(10, 1, 0, 0), 16, "A" },
        { address(10, 1, 2, 0), 24, "B" },
        { address(0, 0, 0, 0), 0, "ISP" },
    };
    uint32_t packets[] = { address(10, 1, 2, 7), address(10, 1, 9, 4), address(8, 8, 8, 8),
                           address(10, 1, 2, 200), address(10, 2, 0, 1) };

    for (int p = 0; p < 5; p++) {
        const Route *best = NULL;
        for (int r = 0; r < 3; r++) {
            /* 前綴長度是 0 的時候遮罩是 0，什麼都符合 */
            uint32_t mask = routes[r].bits == 0 ? 0 : 0xFFFFFFFFu << (32 - routes[r].bits);
            if ((packets[p] & mask) == routes[r].network && (best == NULL || routes[r].bits > best->bits)) best = &routes[r];
        }
        printf(p == 0 ? "%s" : " %s", best->to);
    }
    printf("\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 這三條路由的前綴剛好切在整段數字上：/16 比前兩段，/24 比前三段，/0 一段都不用比 */
int route_parts[3][3] = { {10, 1, 0}, {10, 1, 2}, {0, 0, 0} };
int route_count[3] = { 2, 3, 0 };      /* 要比前面幾段 */
const char *route_to[3] = { "A", "B", "ISP" };

int main(void) {
    int packets[5][4] = { {10, 1, 2, 7}, {10, 1, 9, 4}, {8, 8, 8, 8}, {10, 1, 2, 200}, {10, 2, 0, 1} };

    for (int p = 0; p < 5; p++) {
        int best = -1;
        for (int r = 0; r < 3; r++) {
            int same = 1;
            for (int i = 0; i < route_count[r]; i++) {
                if (packets[p][i] != route_parts[r][i]) same = 0;
            }
            /* 符合，而且比目前挑到的那一條比了更多段，就換成它 */
            if (same == 1 && (best == -1 || route_count[r] > route_count[best])) best = r;
        }
        if (p > 0) printf(" ");
        printf("%s", route_to[best]);
    }
    printf("\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <cstdint>
#include <iostream>
#include <string>
#include <vector>

struct Route { std::uint32_t network; int bits; std::string to; };

std::uint32_t address(int a, int b, int c, int d) {
    return (std::uint32_t(a) << 24) | (std::uint32_t(b) << 16) | (std::uint32_t(c) << 8) | std::uint32_t(d);
}

int main() {
    std::vector<Route> routes = {
        { address(10, 1, 0, 0), 16, "A" },
        { address(10, 1, 2, 0), 24, "B" },
        { address(0, 0, 0, 0), 0, "ISP" },
    };
    std::vector<std::uint32_t> packets = { address(10, 1, 2, 7), address(10, 1, 9, 4), address(8, 8, 8, 8),
                                           address(10, 1, 2, 200), address(10, 2, 0, 1) };

    for (std::size_t p = 0; p < packets.size(); p++) {
        const Route *best = nullptr;
        for (const Route &route : routes) {
            // 前綴長度是 0 的時候遮罩是 0，什麼都符合
            std::uint32_t mask = route.bits == 0 ? 0 : 0xFFFFFFFFu << (32 - route.bits);
            if ((packets[p] & mask) == route.network && (best == nullptr || route.bits > best->bits)) best = &route;
        }
        std::cout << (p == 0 ? "" : " ") << best->to;
    }
    std::cout << "\\n";
}
`,
        handmade: `#include <iostream>

// 這三條路由的前綴剛好切在整段數字上：/16 比前兩段，/24 比前三段，/0 一段都不用比
int route_parts[3][3] = { {10, 1, 0}, {10, 1, 2}, {0, 0, 0} };
int route_count[3] = { 2, 3, 0 };      // 要比前面幾段
const char *route_to[3] = { "A", "B", "ISP" };

int main() {
    int packets[5][4] = { {10, 1, 2, 7}, {10, 1, 9, 4}, {8, 8, 8, 8}, {10, 1, 2, 200}, {10, 2, 0, 1} };

    for (int p = 0; p < 5; p++) {
        int best = -1;
        for (int r = 0; r < 3; r++) {
            bool same = true;
            for (int i = 0; i < route_count[r]; i++) {
                if (packets[p][i] != route_parts[r][i]) same = false;
            }
            // 符合，而且比目前挑到的那一條比了更多段，就換成它
            if (same && (best == -1 || route_count[r] > route_count[best])) best = r;
        }
        if (p > 0) std::cout << " ";
        std::cout << route_to[best];
    }
    std::cout << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.List;

public class Main {
    record Route(int network, int bits, String to) {}

    static int address(int a, int b, int c, int d) {
        return (a << 24) | (b << 16) | (c << 8) | d;
    }

    public static void main(String[] args) {
        List<Route> routes = List.of(
            new Route(address(10, 1, 0, 0), 16, "A"),
            new Route(address(10, 1, 2, 0), 24, "B"),
            new Route(address(0, 0, 0, 0), 0, "ISP"));
        int[] packets = { address(10, 1, 2, 7), address(10, 1, 9, 4), address(8, 8, 8, 8),
                          address(10, 1, 2, 200), address(10, 2, 0, 1) };

        StringBuilder line = new StringBuilder();
        for (int packet : packets) {
            Route best = null;
            for (Route route : routes) {
                // 前綴長度是 0 的時候遮罩是 0，什麼都符合
                int mask = route.bits() == 0 ? 0 : -1 << (32 - route.bits());
                if ((packet & mask) == route.network() && (best == null || route.bits() > best.bits())) best = route;
            }
            if (line.length() > 0) line.append(' ');
            line.append(best.to());
        }
        System.out.println(line);
    }
}
`,
        handmade: `public class Main {
    public static void main(String[] args) {
        // 這三條路由的前綴剛好切在整段數字上：/16 比前兩段，/24 比前三段，/0 一段都不用比
        int[][] routeParts = { {10, 1, 0}, {10, 1, 2}, {0, 0, 0} };
        int[] routeCount = { 2, 3, 0 };      // 要比前面幾段
        String[] routeTo = { "A", "B", "ISP" };
        int[][] packets = { {10, 1, 2, 7}, {10, 1, 9, 4}, {8, 8, 8, 8}, {10, 1, 2, 200}, {10, 2, 0, 1} };

        String line = "";
        for (int p = 0; p < packets.length; p++) {
            int best = -1;
            for (int r = 0; r < 3; r++) {
                boolean same = true;
                for (int i = 0; i < routeCount[r]; i++) {
                    if (packets[p][i] != routeParts[r][i]) same = false;
                }
                // 符合，而且比目前挑到的那一條比了更多段，就換成它
                if (same && (best == -1 || routeCount[r] > routeCount[best])) best = r;
            }
            if (p > 0) line = line + " ";
            line = line + routeTo[best];
        }
        System.out.println(line);
    }
}
`,
      },
      python: {
        builtin: `import ipaddress

routes = [
    (ipaddress.ip_network("10.1.0.0/16"), "A"),
    (ipaddress.ip_network("10.1.2.0/24"), "B"),
    (ipaddress.ip_network("0.0.0.0/0"), "ISP"),
]
packets = ["10.1.2.7", "10.1.9.4", "8.8.8.8", "10.1.2.200", "10.2.0.1"]

answers = []
for packet in packets:
    address = ipaddress.ip_address(packet)
    matching = [(network, to) for network, to in routes if address in network]
    # 符合的裡面，挑前綴最長的那一條
    network, to = max(matching, key=lambda item: item[0].prefixlen)
    answers.append(to)

print(*answers)
`,
        handmade: `# 這三條路由的前綴剛好切在整段數字上：/16 比前兩段，/24 比前三段，/0 一段都不用比
route_parts = [[10, 1], [10, 1, 2], []]
route_to = ["A", "B", "ISP"]
packets = [[10, 1, 2, 7], [10, 1, 9, 4], [8, 8, 8, 8], [10, 1, 2, 200], [10, 2, 0, 1]]

line = ""
for p in range(len(packets)):
    best = -1
    for r in range(len(route_parts)):
        same = True
        for i in range(len(route_parts[r])):
            if packets[p][i] != route_parts[r][i]:
                same = False
        # 符合，而且比目前挑到的那一條比了更多段，就換成它
        if same and (best == -1 or len(route_parts[r]) > len(route_parts[best])):
            best = r
    if p > 0:
        line += " "
    line += route_to[best]

print(line)
`,
      },
      output: 'B A ISP B ISP',
    },
    tryit: [
      { extends: 'review',
        prompt: '照「每一站只管下一步」的做法：路由器的表有三列，10.1.0.0/16 往 A、10.1.2.0/24 往 B、0.0.0.0/0 往 ISP。目的位址是 10.1.2.99 的封包，會往哪裡送？',
        options: ['往 A，因為它排在第一列', '往 B，因為它的前綴最長', '往 ISP，因為預設路由什麼都符合', '三邊各送一份'],
        answer: 1,
        why: ['跟排第幾列沒有關係，看的是哪一列描述得最精確。', '三列都符合，/24 比 /16 和 /0 都長，最精確，所以聽它的。', '預設路由的前綴長度是 0，只要有別的列符合，就輪不到它。', '路由器只挑一個下一站，不會複製封包。'] },
      { prompt: '同一張表，目的位址是 172.16.5.5 的封包呢？',
        options: ['丟掉，因為表裡沒有 172.16', '往 A', '往 ISP', '退回給寄件人'],
        answer: 2,
        why: ['表裡有一條什麼都符合的預設路由，所以不會丟掉。', '10.1.0.0/16 要前兩段是 10.1 才符合。', '前兩列都不符合，只剩預設路由 0.0.0.0/0 符合，就往 ISP 送。', '沒有預設路由的時候才會回報「到不了」；這張表有。'] },
      { prompt: '兩台路由器的表互相寫錯，把同一個封包丟來丟去。這個封包最後會怎樣？',
        options: ['永遠繞下去，直到其中一台關機', '每經過一站 TTL 減 1，減到 0 就被丟掉，並回報給寄件人', '繞滿十圈之後自動找到正確的路', '被兩台路由器各複製一份，越來越多'],
        answer: 1,
        why: ['IP 表頭裡的存活時間就是為了避免這件事。', 'TTL 每經過一台路由器減 1。繞圈的封包很快就減到 0，被丟掉，寄件人會收到「超過時間」的回報。', '路由器不會因為繞圈就學到正確的路，表要靠人或路由協定修正。', '轉送不會複製封包。'] },
    ],
    // 沙盒：五個封包依序到達，讀者看目的位址查路由表，選要往哪一邊送。選到不符合的、或有更精確的還選比較粗的，都不前進
    sandbox: {
      hint: '你是這台路由器。封包一個一個進來，看最上面的目的位址，對照路由表，選它該往哪一邊送。',
      ops: ROUTES.map(route => ({ op: route.id, label: route.name })),
      errors: {
        noMatch: '這一列的範圍不包含這個位址：前面那幾段數字要一樣才算符合。再對一次。',
        longer: '這一列是符合，可是表裡還有一列也符合、而且前綴更長。同時符合的時候，聽最精確的那一列。',
        end: '五個封包都送完了。按重來可以再送一次。',
      },
      init() { return { count: 0, last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        if (s.count === PACKETS.length) return fail('end');
        const packet = PACKETS[s.count], picked = ROUTES.find(route => route.id === op);
        if (!matches(picked, packet)) return fail('noMatch');
        if (best(packet).id !== op) return fail('longer');
        return { count: s.count + 1, last: { op }, error: null };
      },
      label(op, s) {
        const packet = PACKETS[s.count - 1], route = best(packet), next = PACKETS[s.count];
        const others = ROUTES.filter(r => r.id !== route.id && matches(r, packet)).map(r => r.text);
        const why = route.bits === 0 ? '前兩列都不符合，只剩預設路由' : others.length > 1 ? `${others.join('、')} 也符合，但 /${route.bits} 最長` : `符合 ${route.text}`;
        const then = next ? `下一個的目的位址是 ${next}，往哪裡送？` : '五個都送完了：你每一次只決定了下一站，沒有看過完整的路線。';
        return `第 ${s.count} 個：目的位址 ${packet}\n${why}，${route.name}\n${then}`;
      },
    },
    // 上面是等著轉送的封包（目的位址），中間是路由表的三列，剛用過的那一列上黃色；下面寫已經往三邊各送了幾個
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 204, ROW_H = 30, LEFT = 28, TABLE_W = W - LEFT * 2, TOP = 78;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const waiting = PACKETS[s.count] || null, used = s.count ? best(PACKETS[s.count - 1]) : null;
      const sent = { A: 0, B: 0, ISP: 0 };
      for (const packet of PACKETS.slice(0, s.count)) sent[best(packet).to] += 1;
      if (waiting) {
        svg.append(rc.rectangle(W / 2 - 84, 10, 168, 32, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: '#ffffff', fillStyle: 'solid', seed: 800 }));
        svgText(svg, W / 2, 27, `目的位址 ${waiting}`, 13);
      } else svgText(svg, W / 2, 27, '五個封包都送完了', 13);
      svgText(svg, W / 2, 62, '路由表（符合的裡面，挑前綴最長的）', 11);
      ROUTES.forEach((route, i) => {
        const y = TOP + i * ROW_H;
        svg.append(rc.rectangle(LEFT, y, TABLE_W, ROW_H - 4, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: used && route.id === used.id ? NEW : FILL, fillStyle: 'solid', seed: 810 + i }));
        svgText(svg, LEFT + 70, y + (ROW_H - 4) / 2 + 1, route.text, 13);
        svgText(svg, LEFT + TABLE_W - 84, y + (ROW_H - 4) / 2 + 1, route.name, 12);
      });
      svgText(svg, W / 2, TOP + ROUTES.length * ROW_H + 14, `已經送出：A ${sent.A} 個　B ${sent.B} 個　ISP ${sent.ISP} 個`, 12);
      svgText(svg, W / 2, H - 8, '黃色：上一個封包用的那一列', 11);
      return svg;
    },
  };
  // 測試拿它對沙盒和範例程式
  page.table = { ROUTES, PACKETS, best, matches };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'routing', page);
})(typeof window !== 'undefined' ? window : globalThis);
