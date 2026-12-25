// classroom/network/tcp_udp.js — 計算機網路小教室「TCP、UDP 與通訊埠」這一頁：講義內容、照通訊埠把資料分給程式的沙盒、三個程式各收到幾筆的圖（寫法見 classroom-handout skill）
(function (root) {
  // 一台伺服器上有三個程式各守著一個通訊埠；依序到達的五筆資料各寫著目的埠
  const APPS = [{ id: 'web', name: '網站', port: 443 }, { id: 'dns', name: 'DNS', port: 53 }, { id: 'ssh', name: '遠端登入', port: 22 }];
  const ARRIVALS = [
    { port: 443, proto: 'TCP', from: '198.51.100.7:50000' },
    { port: 53, proto: 'UDP', from: '198.51.100.7:50001' },
    { port: 443, proto: 'TCP', from: '198.51.100.7:50002' },
    { port: 8080, proto: 'TCP', from: '198.51.100.9:40000' },
    { port: 22, proto: 'TCP', from: '198.51.100.9:40001' },
  ];
  const appAt = (port) => APPS.find(app => app.port === port) || null;
  // 前 n 筆處理完之後，每個程式各收到幾筆、有幾筆沒人收
  const tally = (n) => {
    const got = { web: 0, dns: 0, ssh: 0, dropped: 0 };
    for (const item of ARRIVALS.slice(0, n)) { const app = appAt(item.port); got[app ? app.id : 'dropped'] += 1; }
    return got;
  };

  const page = {
    definition: '傳輸層負責把資料交給機器上對的那一個程式，靠的是通訊埠（port）。它有兩種協定：TCP 會先建立連線，保證資料送到、順序正確；UDP 不建立連線，送出去就不再管。',
    analogy: '一棟大樓只有一個地址，信要寫到幾樓幾號，才交得到那一戶手上。寄掛號要對方簽收，寄平信丟進信箱就算送達。',
    review: [
      '上一頁查到 shop.example.tw 的 IP 位址，封包到得了那一台機器。可是那台機器上同時跑著網站、DNS、遠端登入好幾個程式；你自己的電腦也同時開著瀏覽器、通訊軟體和遊戲。',
      '如果位址只寫到機器，資料送到之後，作業系統只能把它丟給每一個程式，讓它們自己看是不是給自己的。程式一多，每個都在翻別人的信。',
      { quote: 'IP 位址找到機器，通訊埠找到機器上的那一個程式。' },
    ],
    summary: '地址把信送到大樓，幾樓幾號把信交到那一戶；IP 位址把資料送到機器，通訊埠把它交給那一個程式。掛號和平信各有用處，TCP 和 UDP 也是：不能掉的用 TCP，慢了就沒用的用 UDP。下次看到網址後面多了「:8080」，或是防火牆的設定寫著「開放 443」，你就知道那個數字是在說：這台機器上的哪一個程式。',
    frames: ['web', 'dns', 'web', 'drop', 'ssh'],
    uses: [
      '網址後面的冒號和數字就是通訊埠。https://shop.example.tw 沒寫，瀏覽器會自動用 443；開發中的網站常寫成 localhost:3000 或 :8080。',
      '看影片、打視訊電話用 UDP 的多：掉了一小段畫面，補回來的時候已經過了，不如直接播下一段。下載檔案、傳訊息用 TCP：少一個位元組都不行。',
      '防火牆的規則多半是一條一條的「哪個通訊埠可以進來」。一台對外的網站主機通常只開 80 和 443。',
      { text: '在作業系統看來，一個通訊埠是由某一個行程去「佔住」的。兩個程式搶同一個埠，後開的那個會啟動失敗，錯誤訊息常是「位址已經被使用」。', see: 'os/process' },
    ],
    concept: [
      '通訊埠是一個 0 到 65535 的數字，寫在傳輸層的表頭裡。伺服器的程式會事先守著某一個埠等資料進來，這叫監聽（listen）。常見的服務有約定好的埠：HTTP 是 80，HTTPS 是 443，DNS 是 53，遠端登入用的 SSH 是 22。0 到 1023 這一段保留給這類大家都知道的服務。',
      '發起連線的那一方（用戶端）不用固定的埠，作業系統會臨時挑一個沒在用的大號碼給它，叫臨時埠（ephemeral port）。所以表頭裡有兩個埠：來源埠和目的埠。回覆的時候把兩個對調，資料就回得到發問的那個程式。',
      '一條連線是由四個數字一起決定的：來源 IP 位址、來源埠、目的 IP 位址、目的埠。你開兩個分頁連同一個網站，目的位址和目的埠都一樣，但兩個分頁的來源埠不同，所以伺服器分得出是兩條連線。IP 位址加上通訊埠，合起來叫一個 socket。',
      'TCP（Transmission Control Protocol，傳輸控制協定）在送資料之前，雙方先來回講好要開始，叫建立連線。之後每一筆資料都有編號，對方收到要回報；沒收到回報就重送，順序亂了會排回來。代價是表頭比較大（至少 20 個位元組），也多了等待和重送的時間。下一頁會細看它怎麼做到。',
      'UDP（User Datagram Protocol，使用者資料包協定）什麼都不先講，直接把資料送出去：不保證送到、不保證順序、掉了也不會重送。表頭只有 8 個位元組，幾乎就是來源埠、目的埠、長度和檢驗和。要不要補救，交給上面的應用程式自己決定。',
      '兩種沒有誰比較好，是用在不同的地方。網頁、電子郵件、檔案傳輸用 TCP。DNS 查詢一問一答很短，掉了再問一次就好，多半用 UDP；視訊通話和即時對戰的遊戲寧可掉一點、也不要等，所以也常用 UDP。',
    ],
    traps: [
      { wrong: '通訊埠是機器背後一個一個的插孔', right: '那些實體的插孔中文也叫連接埠，但這裡說的是傳輸層表頭裡的一個數字，用來區分程式，跟線插在哪裡無關。' },
      { wrong: '一個通訊埠同時只能有一條連線', right: '網站的 443 埠同時接著成千上萬條連線。每條連線的來源 IP 位址或來源埠不同，四個數字合起來就分得開。' },
      { wrong: 'UDP 不可靠，所以沒有人用', right: '「不可靠」只是說它自己不保證送到。視訊、語音、遊戲、DNS 都大量在用，因為它不用等、表頭小；需要補救的程式會自己在上面加。' },
      { wrong: 'TCP 會把資料加密', right: 'TCP 只保證送到和順序，內容照樣是看得到的。加密是 TLS 的工作，它疊在 TCP 上面。' },
      { wrong: '瀏覽器連網站，自己這邊用的也是 443 埠', right: '443 是網站那一邊的埠。瀏覽器這一邊用的是作業系統臨時給的埠，每條連線都不一樣。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>

int main(void) {
    int arrivals[] = {443, 53, 443, 8080, 22};  /* 依序到達的五筆資料，各自的目的埠 */
    int web = 0, dns = 0, ssh = 0, dropped = 0;

    /* 照目的埠交給守在那個埠的程式；沒有程式守著的就丟掉 */
    for (int i = 0; i < 5; i++) {
        switch (arrivals[i]) {
            case 443: web++; break;
            case 53: dns++; break;
            case 22: ssh++; break;
            default: dropped++;
        }
    }
    printf("web %d, dns %d, ssh %d, dropped %d\\n", web, dns, ssh, dropped);
    return 0;
}
`,
        handmade: `#include <stdio.h>

#define APPS 3

/* 一張對照表：哪個埠是哪個程式在守，收到幾筆。找的時候從頭比到尾 */
int ports[APPS] = {443, 53, 22};
const char *names[APPS] = {"web", "dns", "ssh"};
int received[APPS] = {0, 0, 0};

/* 回傳守著這個埠的程式是表上第幾個；沒有就回傳 -1 */
int find_app(int port) {
    for (int i = 0; i < APPS; i++) {
        if (ports[i] == port) return i;
    }
    return -1;
}

int main(void) {
    int arrivals[] = {443, 53, 443, 8080, 22};
    int dropped = 0;

    for (int i = 0; i < 5; i++) {
        int app = find_app(arrivals[i]);
        if (app >= 0) received[app]++;
        else dropped++;
    }
    for (int i = 0; i < APPS; i++) printf("%s %d, ", names[i], received[i]);
    printf("dropped %d\\n", dropped);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    // 哪個埠是哪個程式在守
    std::map<int, std::string> listening = {{443, "web"}, {53, "dns"}, {22, "ssh"}};
    std::map<std::string, int> received = {{"web", 0}, {"dns", 0}, {"ssh", 0}};
    std::vector<int> arrivals = {443, 53, 443, 8080, 22};
    int dropped = 0;

    // 照目的埠交給守在那個埠的程式；沒有程式守著的就丟掉
    for (int port : arrivals) {
        auto found = listening.find(port);
        if (found != listening.end()) received[found->second]++;
        else dropped++;
    }
    std::cout << "web " << received["web"] << ", dns " << received["dns"] << ", ssh " << received["ssh"]
              << ", dropped " << dropped << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>
#include <vector>

// 一張對照表：哪個埠是哪個程式在守，收到幾筆。找的時候從頭比到尾
struct App { int port; std::string name; int received; };

int main() {
    std::vector<App> apps = {{443, "web", 0}, {53, "dns", 0}, {22, "ssh", 0}};
    std::vector<int> arrivals = {443, 53, 443, 8080, 22};
    int dropped = 0;

    for (int port : arrivals) {
        bool delivered = false;
        for (App &app : apps) {
            if (app.port == port) { app.received++; delivered = true; break; }
        }
        if (!delivered) dropped++;
    }
    for (const App &app : apps) std::cout << app.name << ' ' << app.received << ", ";
    std::cout << "dropped " << dropped << "\\n";
}
`,
      },
      java: {
        builtin: `import java.util.LinkedHashMap;
import java.util.Map;

public class Main {
    public static void main(String[] args) {
        // 哪個埠是哪個程式在守
        Map<Integer, String> listening = Map.of(443, "web", 53, "dns", 22, "ssh");
        Map<String, Integer> received = new LinkedHashMap<>();
        received.put("web", 0);
        received.put("dns", 0);
        received.put("ssh", 0);
        int[] arrivals = {443, 53, 443, 8080, 22};
        int dropped = 0;

        // 照目的埠交給守在那個埠的程式；沒有程式守著的就丟掉
        for (int port : arrivals) {
            String app = listening.get(port);
            if (app != null) received.merge(app, 1, Integer::sum);
            else dropped++;
        }
        System.out.println("web " + received.get("web") + ", dns " + received.get("dns") + ", ssh " + received.get("ssh")
                + ", dropped " + dropped);
    }
}
`,
        handmade: `public class Main {
    // 一張對照表：三個陣列同一個位置是同一個程式。找的時候從頭比到尾
    static int[] ports = {443, 53, 22};
    static String[] names = {"web", "dns", "ssh"};
    static int[] received = {0, 0, 0};

    // 回傳守著這個埠的程式是表上第幾個；沒有就回傳 -1
    static int findApp(int port) {
        for (int i = 0; i < ports.length; i++) {
            if (ports[i] == port) return i;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] arrivals = {443, 53, 443, 8080, 22};
        int dropped = 0;

        for (int port : arrivals) {
            int app = findApp(port);
            if (app >= 0) received[app]++;
            else dropped++;
        }
        StringBuilder line = new StringBuilder();
        for (int i = 0; i < names.length; i++) line.append(names[i]).append(' ').append(received[i]).append(", ");
        System.out.println(line + "dropped " + dropped);
    }
}
`,
      },
      python: {
        builtin: `from collections import Counter

# 哪個埠是哪個程式在守
listening = {443: "web", 53: "dns", 22: "ssh"}
arrivals = [443, 53, 443, 8080, 22]

# 照目的埠交給守在那個埠的程式；沒有程式守著的算 dropped
received = Counter(listening.get(port, "dropped") for port in arrivals)
print(f"web {received['web']}, dns {received['dns']}, ssh {received['ssh']}, dropped {received['dropped']}")
`,
        handmade: `# 一張對照表：三個串列同一個位置是同一個程式。找的時候從頭比到尾
ports = [443, 53, 22]
names = ["web", "dns", "ssh"]
received = [0, 0, 0]


def find_app(port):
    """回傳守著這個埠的程式是表上第幾個；沒有就回傳 -1"""
    for i in range(len(ports)):
        if ports[i] == port:
            return i
    return -1


arrivals = [443, 53, 443, 8080, 22]
dropped = 0
for port in arrivals:
    app = find_app(port)
    if app >= 0:
        received[app] += 1
    else:
        dropped += 1

line = ""
for i in range(len(names)):
    line += f"{names[i]} {received[i]}, "
print(line + f"dropped {dropped}")
`,
      },
      output: 'web 2, dns 1, ssh 1, dropped 1',
    },
    tryit: [
      { extends: 'review',
        prompt: '你在同一台電腦開了兩個分頁，都連到 shop.example.tw 的網站（443 埠）。網站回來的兩份資料，你的作業系統怎麼知道哪一份要交給哪一個分頁？',
        options: ['看內容像哪一個分頁要的', '兩個分頁各用一個不同的臨時埠，回來的資料目的埠不一樣', '先到的給第一個分頁，後到的給第二個', '兩個分頁共用同一條連線，由瀏覽器自己猜'],
        answer: 1,
        why: ['作業系統不會打開內容來判斷，它只看表頭裡的位址和通訊埠。', '兩條連線的來源埠不同。網站回覆時把來源和目的對調，所以回來的資料各自寫著那個分頁的臨時埠。', '網路上的資料不保證先送的先到，照先後順序分會分錯。', '兩個分頁是兩條連線，各有自己的臨時埠，不用猜。'] },
      { prompt: '做視訊通話的 App，畫面和聲音多半走 UDP。主要的原因是？',
        options: ['UDP 會自動加密', 'UDP 保證資料一定送到', '掉了的那一小段重送回來時已經過時，不如不等', 'UDP 可以用的通訊埠比較多'],
        answer: 2,
        why: ['UDP 和 TCP 本身都不加密。', '剛好相反，UDP 不保證送到。', '即時的畫面和聲音，晚到的那一段已經沒有用了。TCP 會為了等重送把後面的都卡住，畫面反而停更久。', '兩種協定的通訊埠都是 0 到 65535。'] },
      { prompt: '一筆資料送到伺服器，目的埠是 8080，可是那台機器上沒有任何程式守著 8080。會發生什麼事？',
        options: ['作業系統交給埠號最接近的程式', '資料留在機器裡，等有程式來守 8080', '沒有人收，這筆資料被丟掉（TCP 的話對方會收到「連線被拒絕」）', '自動改送到 80 埠'],
        answer: 2,
        why: ['埠號不會「就近」比對，差一號就是不同的程式。', '作業系統不會替還不存在的程式保管資料。', '沒有程式在監聽的埠收不了資料。這也是「連不上」最常見的原因之一：程式沒開，或開在別的埠。', '80 和 8080 是兩個不同的埠，不會互相轉。'] },
    ],
    // 沙盒：資料一筆一筆到達，讀者看目的埠，自己選要交給哪一個程式；沒有程式守著的埠只能丟掉。選錯不前進
    sandbox: {
      hint: '資料一筆一筆到達這台伺服器。看最上面那一筆的目的埠，選它該交給哪一個程式。',
      ops: [...APPS.map(app => ({ op: app.id, label: `交給${app.name}` })), { op: 'drop', label: '沒人守，丟掉' }],
      errors: {
        wrong: '守著這個埠的不是它。看最上面那一筆的目的埠，再對下面三個程式各自守的號碼。',
        noOne: '沒有程式守著這個埠，不能塞給別的程式，只能丟掉。',
        hasOne: '有程式守著這個埠，不該丟掉。對一下下面三格守的號碼。',
        end: '五筆都分完了。按重來可以再分一次。',
      },
      init() { return { count: 0, last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        if (s.count === ARRIVALS.length) return fail('end');
        const app = appAt(ARRIVALS[s.count].port);
        if (op === 'drop') return app ? fail('hasOne') : { count: s.count + 1, last: { op }, error: null };
        if (!app) return fail('noOne');
        if (app.id !== op) return fail('wrong');
        return { count: s.count + 1, last: { op }, error: null };
      },
      label(op, s) {
        const item = ARRIVALS[s.count - 1], app = appAt(item.port), next = ARRIVALS[s.count];
        const head = `第 ${s.count} 筆：${item.proto}，來自 ${item.from}，目的埠 ${item.port}`;
        const again = app && tally(s.count)[app.id] > 1 ? `（同一個埠的第 ${tally(s.count)[app.id]} 條連線，來源埠不同）` : '';
        const result = app ? `交給守著 ${item.port} 的「${app.name}」${again}` : `沒有程式守著 ${item.port}，這筆被丟掉`;
        const then = next ? `下一筆的目的埠是 ${next.port}，要交給誰？` : '五筆都分完了：決定交給誰的只有目的埠，來源是誰都一樣。';
        return `${head}\n${result}\n${then}`;
      },
    },
    // 最上面是等著分派的那一筆（協定和目的埠），下面三格是守著各自通訊埠的程式和收到的筆數；剛收下上一筆的程式上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 190, BOX_W = 92, BOX_H = 58, GAP = 12, LEFT = (W - APPS.length * BOX_W - (APPS.length - 1) * GAP) / 2, TOP = 96;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const waiting = ARRIVALS[s.count] || null, last = s.count ? ARRIVALS[s.count - 1] : null, target = last ? appAt(last.port) : null, got = tally(s.count);
      svgText(svg, W / 2, 12, '伺服器 203.0.113.5', 12);
      if (waiting) {
        svg.append(rc.rectangle(W / 2 - 86, 26, 172, 34, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: '#ffffff', fillStyle: 'solid', seed: 500 }));
        svgText(svg, W / 2, 44, `${waiting.proto}　目的埠 ${waiting.port}`, 13);
        svgText(svg, W / 2, 76, `第 ${s.count + 1} 筆到了，要交給誰？`, 12);
      } else {
        svgText(svg, W / 2, 44, '五筆都分完了', 13);
        svgText(svg, W / 2, 76, '決定交給誰的，只有目的埠', 12);
      }
      APPS.forEach((app, i) => {
        const x = LEFT + i * (BOX_W + GAP);
        svg.append(rc.rectangle(x, TOP, BOX_W, BOX_H, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill: app === target ? NEW : FILL, fillStyle: 'solid', seed: 510 + i }));
        svgText(svg, x + BOX_W / 2, TOP + 16, app.name, 13);
        svgText(svg, x + BOX_W / 2, TOP + 34, `守著 ${app.port}`, 12);
        svgText(svg, x + BOX_W / 2, TOP + 49, `收到 ${got[app.id]} 筆`, 11);
      });
      svgText(svg, W / 2, H - 10, `被丟掉的：${got.dropped} 筆　黃色：上一筆交給誰`, 11);
      return svg;
    },
  };
  // 測試拿它對沙盒和範例程式
  page.demux = { ARRIVALS, tally };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'tcp_udp', page);
})(typeof window !== 'undefined' ? window : globalThis);
