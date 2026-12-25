// classroom/network/link.js — 計算機網路小教室「MAC 位址與區域網路」這一頁：講義內容、讀者當交換器決定訊框往哪個連接埠送的沙盒、交換器學到的 MAC 位址表的圖（寫法見 classroom-handout skill）
(function (root) {
  // 交換器的三個連接埠各接一台機器；MAC 位址只寫最後兩個字。FF 代表廣播位址 FF:FF:FF:FF:FF:FF
  const HOSTS = [{ mac: 'AA', name: '筆電', port: 1 }, { mac: 'BB', name: '印表機', port: 2 }, { mac: 'CC', name: '桌機', port: 3 }];
  const BROADCAST = 'FF';
  // 依序進到交換器的五個訊框：誰寄的、要給誰
  const FRAMES = [
    { from: 'AA', to: 'BB' },
    { from: 'BB', to: 'AA' },
    { from: 'AA', to: 'BB' },
    { from: 'CC', to: BROADCAST },
    { from: 'AA', to: 'CC' },
  ];
  const portOf = (mac) => HOSTS.find(host => host.mac === mac).port;
  // 處理完前 count 個訊框之後，交換器學到的表：照學到的順序，一個位址一筆
  const learned = (count) => {
    const table = [];
    for (const frame of FRAMES.slice(0, count)) {
      if (!table.some(entry => entry.mac === frame.from)) table.push({ mac: frame.from, port: portOf(frame.from) });
    }
    return table;
  };
  const lookup = (table, mac) => table.find(entry => entry.mac === mac) || null;
  // 這個訊框該怎麼送：廣播、或表裡還沒有目的位址，就除了進來的埠全部都送（flood）；表裡有就只送那個埠
  const decide = (table, frame) => {
    const entry = frame.to === BROADCAST ? null : lookup(table, frame.to);
    return entry ? `p${entry.port}` : 'flood';
  };
  const others = (port) => HOSTS.map(host => host.port).filter(p => p !== port).join('、');

  const page = {
    definition: 'MAC 位址（MAC address）是每一張網路卡帶著的一組號碼，在同一個區域網路（LAN，local area network）裡用來指出「這一步要交給哪一台」。交換器（switch）靠它把資料只送給該收的那一台。',
    analogy: '宅配單上寫的是地址，搬家就換一個；包裹送到大樓之後，管理員在大廳喊的是你的名字，名字跟著你走。地址都寫了，為什麼還需要名字？',
    review: [
      '前兩頁說，電腦拿對方的 IP 位址跟自己的比：是鄰居就直接送，不是鄰居就交給路由器。可是不管哪一種，「送」這個動作都還沒真的發生。網路線或 Wi-Fi 的另一頭接著好幾台機器，資料要交給其中哪一台？',
      '回到那張宅配單。包裹從高雄到台北，中間換了好幾輛車、經過好幾個轉運站。單子上的收件地址從頭到尾沒變，可是每一段「這一車交給誰」都不一樣：先交給高雄的集貨站，再交給轉運中心，最後交給你家大樓的管理員。',
      { quote: 'IP 位址說的是最後要到哪裡，MAC 位址說的是這一步交給誰。' },
    ],
    summary: '地址（IP 位址）讓資料知道最後要去哪裡。可是每一步真的要交出去的時候，線的另一頭有好幾台機器，要靠名字（MAC 位址）指出是哪一台。所以兩種都要：IP 位址一路不變，MAC 位址每過一站換一次。下次在分享器的管理頁面看到一排像 3C:22:FB:9A:10:AA 的號碼，你就知道那是每一台裝置在這個網路裡被喊的名字。',
    frames: ['flood', 'p1', 'p2', 'flood', 'p3'],
    uses: [
      '家裡分享器的管理頁面有一張「已連線的裝置」，每一列是一台裝置的 MAC 位址和它分到的 IP 位址。',
      '手機的 Wi-Fi 設定裡有「私人 Wi-Fi 位址」或「隨機 MAC」的開關：每連一個不同的 Wi-Fi 就換一個 MAC 位址，店家比較難認出是同一支手機。',
      '兩台電腦明明在同一個網路卻連不到，工程師會打 arp -a，看自己的電腦有沒有問到對方的 MAC 位址。',
      '公司的交換器動輒幾十個連接埠，每個埠接哪一台都不用人設定，插上去就能用，靠的是它自己學來的 MAC 位址表。',
    ],
    concept: [
      'MAC 位址有 48 個位元，習慣寫成六組十六進位數字，例如 3C:22:FB:9A:10:AA。前三組是製造商的代號，後三組是製造商自己編的。有線網路卡、Wi-Fi、藍牙各有各的 MAC 位址。這一頁為了好讀，只寫最後一組：AA、BB、CC。',
      { text: '鏈結層（data link layer）把上面交下來的 IP 封包再包一層，叫訊框（frame）。訊框的表頭寫著目的 MAC 位址和來源 MAC 位址。這就是分層那一頁最外面的那一層表頭。', see: 'layers' },
      '電腦只知道對方的 IP 位址，不知道 MAC 位址，怎麼辦？它用 ARP（Address Resolution Protocol，位址解析協定）問：送出一個目的位址是 FF:FF:FF:FF:FF:FF 的訊框，內容是「192.168.1.20 是誰？請告訴 AA」。FF:FF:FF:FF:FF:FF 是廣播位址，同一個區域網路的每一台都會收到。用那個 IP 位址的機器回答「是我，我的 MAC 位址是 BB」。問到的答案會記在電腦的 ARP 表裡一陣子，不用每次都問。',
      '交換器的每個連接埠接一台機器，它對每一個進來的訊框做兩件事。第一件是學：看來源位址，記下「這個位址在這個埠」，記成一張 MAC 位址表。第二件是送：查目的位址，表裡有就只送那一個埠；表裡沒有，或目的是廣播位址，就除了進來的那個埠之外全部都送，這個動作叫洪泛（flooding）。等對方回話，交換器就從回話的來源位址學到它在哪裡。',
      '要送給別的網路的機器時，訊框的目的 MAC 位址寫的是路由器的，裡面 IP 封包的目的位址才是真正要去的地方。路由器收到之後拆掉訊框、查路由表，再包一個新的訊框：來源是路由器自己，目的是下一站。所以一路上 IP 位址不變，MAC 位址每過一台路由器就換一次。',
      '區域網路指的就是「不用經過路由器，靠 MAC 位址就能直接送到」的那一群機器：家裡接在同一台分享器上的裝置、辦公室同一層樓的電腦。Wi-Fi 也是用 MAC 位址，無線基地台做的事跟交換器很像。',
    ],
    traps: [
      { wrong: '有了 IP 位址，MAC 位址就是多餘的', right: '兩個管的事不一樣。IP 位址管全程要去哪裡，換一個網路就會換；MAC 位址管眼前這一步交給線上的哪一台。少了它，電腦知道對方是鄰居，卻不知道要交給誰。' },
      { wrong: '連國外的網站時，訊框上的目的 MAC 位址是那台伺服器的', right: '是你家路由器的。MAC 位址只在同一個區域網路裡有意義，你的電腦不會知道、也不需要知道國外那台伺服器的 MAC 位址。' },
      { wrong: 'MAC 位址燒在網路卡上，永遠不會變', right: '出廠時有一個，但作業系統可以改用別的。現在的手機預設每連一個 Wi-Fi 就用一個隨機的位址。所以拿 MAC 位址當成「確認你是誰」的依據並不可靠。' },
      { wrong: '交換器不知道對方在哪個埠，就把訊框丟掉', right: '剛好相反：它除了進來的那個埠之外全部都送，等對方回話再學起來。丟掉的話，兩台機器永遠沒有機會第一次說上話。' },
      { wrong: '交換器的連接埠和 TCP 的通訊埠是同一個東西', right: '英文都叫 port，意思不一樣。連接埠是機器上插網路線的孔；通訊埠是一台電腦裡分辨程式用的號碼。', see: 'tcp_udp' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

#define BROADCAST 0xFF

int main(void) {
    /* 每個訊框：來源位址、從哪個埠進來、目的位址（位址只寫最後一個位元組） */
    int frames[5][3] = { {0xAA, 1, 0xBB}, {0xBB, 2, 0xAA}, {0xAA, 1, 0xBB}, {0xCC, 3, 0xFF}, {0xAA, 1, 0xCC} };
    int port_of[256] = {0};   /* MAC 位址表：位址直接當索引，0 代表還不知道 */

    for (int i = 0; i < 5; i++) {
        int source = frames[i][0], port = frames[i][1], target = frames[i][2];
        port_of[source] = port;   /* 學：來源位址在這個埠 */
        if (i > 0) printf(" ");
        /* 送：廣播、或表裡沒有，就除了進來的埠全部都送 */
        if (target == BROADCAST || port_of[target] == 0) printf("flood");
        else printf("%d", port_of[target]);
    }
    printf("\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>
#include <string.h>

#define SIZE 8

/* MAC 位址表：兩個陣列同一個位置是同一筆。找的時候從頭比到尾 */
const char *known_mac[SIZE];
int known_port[SIZE];
int known = 0;

/* 回傳這個位址是表上第幾筆；沒有就回傳 -1 */
int find(const char *mac) {
    for (int i = 0; i < known; i++) {
        if (strcmp(known_mac[i], mac) == 0) return i;
    }
    return -1;
}

void learn(const char *mac, int port) {
    int at = find(mac);
    if (at < 0) {
        at = known;
        known++;
        known_mac[at] = mac;
    }
    known_port[at] = port;
}

int main(void) {
    const char *sources[] = {"AA", "BB", "AA", "CC", "AA"};
    int ports[] = {1, 2, 1, 3, 1};
    const char *targets[] = {"BB", "AA", "BB", "FF", "CC"};

    for (int i = 0; i < 5; i++) {
        learn(sources[i], ports[i]);
        /* FF 是廣播位址，不用查表 */
        int at = strcmp(targets[i], "FF") == 0 ? -1 : find(targets[i]);
        if (i > 0) printf(" ");
        if (at < 0) printf("flood");
        else printf("%d", known_port[at]);
    }
    printf("\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <string>
#include <vector>

struct Frame { std::string source; int port; std::string target; };

int main() {
    std::vector<Frame> frames = { {"AA", 1, "BB"}, {"BB", 2, "AA"}, {"AA", 1, "BB"}, {"CC", 3, "FF"}, {"AA", 1, "CC"} };
    std::map<std::string, int> table;   // MAC 位址表：位址 → 連接埠

    for (std::size_t i = 0; i < frames.size(); i++) {
        const Frame &frame = frames[i];
        table[frame.source] = frame.port;   // 學：來源位址在這個埠
        if (i > 0) std::cout << " ";
        // 送：廣播、或表裡沒有，就除了進來的埠全部都送
        if (frame.target == "FF" || table.count(frame.target) == 0) std::cout << "flood";
        else std::cout << table[frame.target];
    }
    std::cout << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>

const int SIZE = 8;

// MAC 位址表：兩個陣列同一個位置是同一筆。找的時候從頭比到尾
std::string known_mac[SIZE];
int known_port[SIZE];
int known = 0;

// 回傳這個位址是表上第幾筆；沒有就回傳 -1
int find(const std::string &mac) {
    for (int i = 0; i < known; i++) {
        if (known_mac[i] == mac) return i;
    }
    return -1;
}

void learn(const std::string &mac, int port) {
    int at = find(mac);
    if (at < 0) {
        at = known;
        known++;
        known_mac[at] = mac;
    }
    known_port[at] = port;
}

int main() {
    std::string sources[] = {"AA", "BB", "AA", "CC", "AA"};
    int ports[] = {1, 2, 1, 3, 1};
    std::string targets[] = {"BB", "AA", "BB", "FF", "CC"};

    for (int i = 0; i < 5; i++) {
        learn(sources[i], ports[i]);
        // FF 是廣播位址，不用查表
        int at = targets[i] == "FF" ? -1 : find(targets[i]);
        if (i > 0) std::cout << " ";
        if (at < 0) std::cout << "flood";
        else std::cout << known_port[at];
    }
    std::cout << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.HashMap;
import java.util.Map;

public class Main {
    record Frame(String source, int port, String target) {}

    public static void main(String[] args) {
        Frame[] frames = { new Frame("AA", 1, "BB"), new Frame("BB", 2, "AA"), new Frame("AA", 1, "BB"),
                           new Frame("CC", 3, "FF"), new Frame("AA", 1, "CC") };
        Map<String, Integer> table = new HashMap<>();   // MAC 位址表：位址 → 連接埠

        StringBuilder line = new StringBuilder();
        for (Frame frame : frames) {
            table.put(frame.source(), frame.port());   // 學：來源位址在這個埠
            if (line.length() > 0) line.append(' ');
            // 送：廣播、或表裡沒有，就除了進來的埠全部都送
            if (frame.target().equals("FF") || !table.containsKey(frame.target())) line.append("flood");
            else line.append(table.get(frame.target()));
        }
        System.out.println(line);
    }
}
`,
        handmade: `public class Main {
    static final int SIZE = 8;

    // MAC 位址表：兩個陣列同一個位置是同一筆。找的時候從頭比到尾
    static String[] knownMac = new String[SIZE];
    static int[] knownPort = new int[SIZE];
    static int known = 0;

    // 回傳這個位址是表上第幾筆；沒有就回傳 -1
    static int find(String mac) {
        for (int i = 0; i < known; i++) {
            if (knownMac[i].equals(mac)) return i;
        }
        return -1;
    }

    static void learn(String mac, int port) {
        int at = find(mac);
        if (at < 0) {
            at = known;
            known++;
            knownMac[at] = mac;
        }
        knownPort[at] = port;
    }

    public static void main(String[] args) {
        String[] sources = {"AA", "BB", "AA", "CC", "AA"};
        int[] ports = {1, 2, 1, 3, 1};
        String[] targets = {"BB", "AA", "BB", "FF", "CC"};

        String line = "";
        for (int i = 0; i < 5; i++) {
            learn(sources[i], ports[i]);
            // FF 是廣播位址，不用查表
            int at = targets[i].equals("FF") ? -1 : find(targets[i]);
            if (i > 0) line = line + " ";
            line = line + (at < 0 ? "flood" : String.valueOf(knownPort[at]));
        }
        System.out.println(line);
    }
}
`,
      },
      python: {
        builtin: `# 每個訊框：來源位址、從哪個埠進來、目的位址
frames = [("AA", 1, "BB"), ("BB", 2, "AA"), ("AA", 1, "BB"), ("CC", 3, "FF"), ("AA", 1, "CC")]
table = {}   # MAC 位址表：位址 → 連接埠

answers = []
for source, port, target in frames:
    table[source] = port   # 學：來源位址在這個埠
    # 送：廣播、或表裡沒有，就除了進來的埠全部都送
    if target == "FF" or target not in table:
        answers.append("flood")
    else:
        answers.append(table[target])

print(*answers)
`,
        handmade: `# MAC 位址表：兩個串列同一個位置是同一筆。找的時候從頭比到尾
known_mac = []
known_port = []


# 回傳這個位址是表上第幾筆；沒有就回傳 -1
def find(mac):
    for i in range(len(known_mac)):
        if known_mac[i] == mac:
            return i
    return -1


def learn(mac, port):
    at = find(mac)
    if at < 0:
        known_mac.append(mac)
        known_port.append(port)
    else:
        known_port[at] = port


sources = ["AA", "BB", "AA", "CC", "AA"]
ports = [1, 2, 1, 3, 1]
targets = ["BB", "AA", "BB", "FF", "CC"]

line = ""
for i in range(5):
    learn(sources[i], ports[i])
    # FF 是廣播位址，不用查表
    at = -1 if targets[i] == "FF" else find(targets[i])
    if i > 0:
        line += " "
    line += "flood" if at < 0 else str(known_port[at])

print(line)
`,
      },
      output: 'flood 1 2 flood 3',
    },
    tryit: [
      { extends: 'review',
        prompt: '照「IP 位址管最後到哪裡，MAC 位址管這一步交給誰」：你的筆電要連一個國外的網站。筆電送出去的訊框，目的 MAC 位址和裡面的目的 IP 位址各是誰的？',
        options: ['MAC 位址是網站的，IP 位址也是網站的', 'MAC 位址是家裡路由器的，IP 位址是網站的', 'MAC 位址是家裡路由器的，IP 位址也是路由器的', 'MAC 位址是廣播位址，IP 位址是網站的'],
        answer: 1,
        why: ['網站不在你的區域網路裡，筆電不會知道它的 MAC 位址，也送不到。', '這一步是交給路由器，所以 MAC 位址寫路由器的；最後要到的是網站，所以 IP 位址寫網站的。', 'IP 位址要是寫路由器的，路由器會以為這個封包就是給它的，不會再往外送。', '廣播是「不知道對方的 MAC 位址」時用來問的。筆電早就知道路由器的 MAC 位址了。'] },
      { prompt: '交換器剛開機，表是空的。接在 1 號埠的 AA 寄一個訊框給 BB。交換器會怎麼做？',
        options: ['丟掉，因為表裡沒有 BB', '只送回 1 號埠', '除了 1 號埠之外全部都送，並記下 AA 在 1 號埠', '先停下來，廣播問大家誰是 BB'],
        answer: 2,
        why: ['丟掉的話，AA 和 BB 永遠沒有機會第一次說上話。', '訊框就是從 1 號埠進來的，再送回去沒有意義。', '不知道 BB 在哪裡，就每個埠都送；同時從來源位址學到 AA 在 1 號埠。', '交換器不會自己發問。它直接把訊框送到其他每一個埠，等 BB 回話時再學。'] },
      { prompt: '筆電要列印，只知道印表機的 IP 位址是 192.168.1.20，兩台在同一個區域網路。筆電怎麼知道訊框上的目的 MAC 位址要寫什麼？',
        options: ['問 DNS 伺服器', '用 ARP 廣播問「192.168.1.20 是誰」，印表機會回答自己的 MAC 位址', '交給路由器，路由器會幫忙填', '把 IP 位址的最後一段 20 直接當成 MAC 位址'],
        answer: 1,
        why: ['DNS 是把網域名稱換成 IP 位址，不管 MAC 位址。', '這就是 ARP 做的事：廣播問一次，把答案記在 ARP 表裡，之後一陣子不用再問。', '印表機是鄰居，不用經過路由器。', 'IP 位址和 MAC 位址是各自分配的，算不出來，只能問。'] },
    ],
    // 沙盒：五個訊框依序進來，讀者看目的位址和目前學到的表，選只送某一個埠、或其他埠都送。選錯不前進
    sandbox: {
      hint: '你是這台交換器，三個連接埠各接著一台機器。訊框一個一個進來，看它要寄給誰，對照你目前學到的表，決定往哪裡送。',
      ops: [...HOSTS.map(host => ({ op: `p${host.port}`, label: `只送 ${host.port} 號埠` })), { op: 'flood', label: '其他埠都送' }],
      errors: {
        unknown: '表裡還沒有這個目的位址，你不知道它接在哪個埠。不能用猜的：不知道，就除了進來的那個埠之外全部都送。',
        known: '表裡已經有這個目的位址了。知道它在哪個埠，就只送那一個埠，別的機器不用收到。',
        wrongPort: '表裡寫的不是這個埠。在表裡找到目的位址的那一列，看它在幾號埠。',
        broadcast: 'FF 是廣播位址，意思是同一個網路的每一台都要收到，不能只送一個埠。',
        end: '五個訊框都送完了。按重來可以再送一次。',
      },
      init() { return { count: 0, last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        if (s.count === FRAMES.length) return fail('end');
        const frame = FRAMES[s.count], table = learned(s.count);
        if (op !== decide(table, frame)) {
          if (op === 'flood') return fail('known');
          if (frame.to === BROADCAST) return fail('broadcast');
          return fail(lookup(table, frame.to) ? 'wrongPort' : 'unknown');
        }
        return { count: s.count + 1, last: { op }, error: null };
      },
      label(op, s) {
        const frame = FRAMES[s.count - 1], before = learned(s.count - 1), port = portOf(frame.from), next = FRAMES[s.count];
        const target = lookup(before, frame.to);
        const why = frame.to === BROADCAST ? `FF 是廣播位址，每一台都要收到，所以 ${others(port)} 號埠都送`
          : target ? `表裡寫著 ${frame.to} 在 ${target.port} 號埠，只送 ${target.port} 號埠`
            : `表裡還沒有 ${frame.to}，所以 ${others(port)} 號埠都送`;
        const note = lookup(before, frame.from) ? `來源 ${frame.from} 表裡已經有了。` : `記下來源：${frame.from} 在 ${port} 號埠。`;
        const then = next ? `下一個是 ${next.from} 寄給 ${next.to}，往哪裡送？` : '五個都送完了：沒有人設定過這張表，是你看每個訊框的來源位址，一筆一筆學會的。';
        return `第 ${s.count} 個：${frame.from} 從 ${port} 號埠進來，要給 ${frame.to}\n${why}\n${note}${then}`;
      },
    },
    // 上面是等著送的訊框，中間是交換器目前學到的 MAC 位址表（三列，沒學到的空著），上一個訊框的來源那一列上黃色；下面寫上一個訊框怎麼送的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 204, ROW_H = 30, LEFT = 44, TABLE_W = W - LEFT * 2, TOP = 78;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const waiting = FRAMES[s.count] || null, table = learned(s.count), done = s.count ? FRAMES[s.count - 1] : null;
      if (waiting) {
        svg.append(rc.rectangle(W / 2 - 118, 10, 236, 32, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: '#ffffff', fillStyle: 'solid', seed: 900 }));
        svgText(svg, W / 2, 27, `從 ${portOf(waiting.from)} 號埠進來：${waiting.from} 寄給 ${waiting.to}${waiting.to === BROADCAST ? '（廣播）' : ''}`, 13);
      } else svgText(svg, W / 2, 27, '五個訊框都送完了', 13);
      svgText(svg, W / 2, 62, '你學到的 MAC 位址表', 11);
      HOSTS.forEach((host, i) => {
        const y = TOP + i * ROW_H, entry = table[i] || null;
        svg.append(rc.rectangle(LEFT, y, TABLE_W, ROW_H - 4, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: entry && done && entry.mac === done.from ? NEW : FILL, fillStyle: 'solid', seed: 910 + i }));
        if (entry) {
          svgText(svg, LEFT + 58, y + (ROW_H - 4) / 2 + 1, entry.mac, 13);
          svgText(svg, LEFT + TABLE_W - 68, y + (ROW_H - 4) / 2 + 1, `在 ${entry.port} 號埠`, 12);
        } else svgText(svg, W / 2, y + (ROW_H - 4) / 2 + 1, '（還空著）', 12);
      });
      if (done) {
        const sent = decide(learned(s.count - 1), done);
        svgText(svg, W / 2, TOP + HOSTS.length * ROW_H + 14, `上一個：${sent === 'flood' ? `${others(portOf(done.from))} 號埠都送` : `只送 ${sent.slice(1)} 號埠`}`, 12);
      }
      svgText(svg, W / 2, H - 8, '黃色：上一個訊框的來源記在這一列', 11);
      return svg;
    },
  };
  // 測試拿它對沙盒和範例程式
  page.model = { HOSTS, FRAMES, BROADCAST, learned, decide };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'link', page);
})(typeof window !== 'undefined' ? window : globalThis);
