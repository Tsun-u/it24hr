// classroom/network/layers.js — 計算機網路小教室「分層與封裝」這一頁：講義內容、一層一層加表頭再拆開的沙盒、表頭排成一列的圖（寫法見 classroom-handout skill）
(function (root) {
  // 送出端從應用層往下走，每一層在前面加一個表頭；接收端從鏈結層往上走，一層拆一個
  // LAYERS[0] 是最上面的應用層（沒有加表頭，資料本身），往後依序是往下的三層
  const LAYERS = [
    { name: '應用層', unit: '訊息', header: null, tag: 'HTTP 資料' },
    { name: '傳輸層', unit: '區段', header: 'TCP 表頭', tag: 'TCP', says: '通訊埠 50000 → 80：交給對方的哪一個程式' },
    { name: '網路層', unit: '封包', header: 'IP 表頭', tag: 'IP', says: 'IP 位址 192.0.2.10 → 203.0.113.5：送到哪一台機器' },
    { name: '鏈結層', unit: '訊框', header: '乙太網路表頭', tag: '乙太', says: 'MAC 位址：這一段線路的下一站是誰' },
  ];
  const BOTTOM = LAYERS.length - 1;
  const SIDE = { sender: '送出端', receiver: '接收端' };

  const page = {
    definition: '網路把「送資料」拆成幾層，每一層只管一件事，並在資料前面加上自己的表頭。這種做法叫分層（layering），加表頭的動作叫封裝（encapsulation）。',
    analogy: '網購的商品先裝進盒子，盒子裝進紙箱、貼上託運單，紙箱再推上貨車。到了之後一層一層拆開，每一站的人只看自己那一層的標籤。',
    review: [
      '你在手機上按下傳送，一張照片要到朋友的手機。先不管網路實際上怎麼做，你可以自己列列看：中間有哪些事要解決？',
      '隨手一列就不少。朋友的手機上開著好幾個 App，照片要交給哪一個？全世界那麼多台機器，哪一台才是他的？你這邊是 Wi-Fi，他那邊是行動網路，眼前這一段線路又要怎麼傳？如果這些事全寫在同一支程式裡，每多一種線路、每多一個 App，整支都要跟著改。',
      { quote: '把事情分給幾層，每一層只解決一件，做完就在資料前面貼上自己的標籤。' },
    ],
    summary: '盒子、紙箱、貨車各有各的標籤，每一站只看自己那一層；網路也一樣，資料出門前被包了三層表頭，到了再一層一層拆。下次網頁打不開，你可以照著層問：線有沒有接上、IP 位址通不通、連線建不建得起來、伺服器回了什麼。知道卡在哪一層，就知道該找誰。',
    frames: ['down', 'down', 'down', 'send', 'up', 'up', 'up'],
    uses: [
      '手機從 Wi-Fi 切到行動網路，正在用的 App 不用改任何東西。換掉的只有最下面那一層，上面幾層照舊。',
      '網頁打不開的時候，工程師會一層一層排除：網路線或 Wi-Fi 有沒有連上、ping 對方的 IP 位址通不通、連線建不建得起來、最後才看伺服器回了什麼狀態碼。',
      '用抓封包的工具（例如 Wireshark）打開一個封包，畫面上就是一層一層的表頭：乙太網路、IP、TCP，最裡面才是 HTTP 的內容。',
      { text: '同一台電腦上跑著很多程式，傳輸層靠通訊埠把資料交給對的那一個行程。', see: 'os/process' },
    ],
    concept: [
      '兩台機器要能溝通，得先講好資料長什麼樣子、誰先說、說錯了怎麼辦。這份講好的規則叫協定（protocol）。HTTP、TCP、IP 都是協定的名字，這門課後面每一頁講的都是其中一份。',
      '送一份資料要解決的事很多：交給對方的哪個程式、送到哪一台機器、這一段線路怎麼傳。網路把這些事分成幾層，每一層只解決一件，而且只跟自己上下兩層打交道。好處是每一層可以各自換掉：把網路線換成 Wi-Fi，只有最下面那層不同，瀏覽器完全不用知道。',
      '實際在用的是 TCP/IP 這一套，由上到下：應用層（application layer）是程式自己講的內容，例如 HTTP；傳輸層（transport layer）負責交給對的程式，用通訊埠（port）區分；網路層（network layer）負責送到對的機器，用 IP 位址；鏈結層（link layer）負責眼前這一段線路，用 MAC 位址；再往下是把 0 和 1 變成訊號的實體層（physical layer）。',
      '資料從應用層往下走，每經過一層，就在前面加上那一層的表頭（header），表頭裡寫著那一層需要的資訊。上一層交下來的整包東西，對這一層來說都是「資料」，不會打開來看。這就是封裝。接收的那一方反過來，從最下面一層開始，每一層讀自己的表頭、拆掉、把裡面的東西往上交，叫解封裝（decapsulation）。',
      '同一份資料在不同層有不同的名字：應用層叫訊息（message），加上 TCP 表頭叫區段（segment），加上 IP 表頭叫封包（packet），加上鏈結層的表頭叫訊框（frame）。日常說的「封包」常常泛指這幾種。',
      '課本和考試常出現的 OSI 模型分成七層：實體層、資料鏈結層、網路層、傳輸層、會議層（也叫交談層）、表達層（也叫展示層）、應用層。它是一份參考用的分法，上面三層在 TCP/IP 裡合成一個應用層。',
    ],
    traps: [
      { wrong: '網路實際上照 OSI 七層在運作', right: 'OSI 是用來對照和討論的參考模型。實際在跑的是 TCP/IP，會議層和表達層的工作由應用程式自己處理。' },
      { wrong: '封包、訊框、區段是同一個東西的不同翻譯', right: '它們是同一份資料在不同層的樣子：區段有 TCP 表頭，封包多了 IP 表頭，訊框再多了鏈結層的表頭。' },
      { wrong: '路上每一台路由器都會把封包拆到最裡面，看完內容再包回去', right: '路由器只拆到網路層：讀 IP 表頭決定下一站，換上新的鏈結層表頭就送出去。TCP 表頭和裡面的資料它不會動。' },
      { wrong: '下面的層會讀上面那層的內容，再決定怎麼送', right: '每一層只讀自己的表頭。上一層交下來的整包東西原封不動當成資料，這樣上面換了協定，下面完全不用改。' },
      { wrong: '一層只有一種協定', right: '同一層可以有好幾種協定讓人選。傳輸層有 TCP 和 UDP，鏈結層有乙太網路和 Wi-Fi，表頭裡會註明裡面裝的是哪一種。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

int main(void) {
    const char *headers[] = {"[TCP 50000>80]", "[IP 192.0.2.10>203.0.113.5]", "[ETH AA>BB]"};
    char data[128] = "GET /index.html";
    char wrapped[128];

    /* 封裝：從傳輸層往下，每一層把自己的表頭接在整包資料的前面 */
    for (int i = 0; i < 3; i++) {
        snprintf(wrapped, sizeof wrapped, "%s%s", headers[i], data);
        strcpy(data, wrapped);
    }
    printf("%s\\n", data);

    /* 解封裝：從最外面開始，每一層找到自己表頭的結尾 ]，把後面的往上交 */
    const char *rest = data;
    for (int i = 0; i < 3; i++) rest = strchr(rest, ']') + 1;
    printf("%s\\n", rest);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 把 header 和 data 一個字元一個字元抄進 out：表頭在前，資料在後 */
void wrap(const char *header, const char *data, char *out) {
    int n = 0;
    for (int i = 0; header[i] != '\\0'; i++) out[n++] = header[i];
    for (int i = 0; data[i] != '\\0'; i++) out[n++] = data[i];
    out[n] = '\\0';
}

/* 從頭往後找到第一個 ]，回傳它後面那一段的起點：拆掉最外面的一層 */
const char *unwrap(const char *frame) {
    int i = 0;
    while (frame[i] != ']') i++;
    return frame + i + 1;
}

int main(void) {
    char a[128], b[128], c[128];
    wrap("[TCP 50000>80]", "GET /index.html", a);  /* 傳輸層 */
    wrap("[IP 192.0.2.10>203.0.113.5]", a, b);      /* 網路層 */
    wrap("[ETH AA>BB]", b, c);                      /* 鏈結層 */
    printf("%s\\n", c);

    printf("%s\\n", unwrap(unwrap(unwrap(c))));
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> headers = {"[TCP 50000>80]", "[IP 192.0.2.10>203.0.113.5]", "[ETH AA>BB]"};
    std::string data = "GET /index.html";

    // 封裝：從傳輸層往下，每一層把自己的表頭接在整包資料的前面
    for (const std::string &header : headers) data = header + data;
    std::cout << data << "\\n";

    // 解封裝：從最外面開始，每一層找到自己表頭的結尾 ]，把後面的往上交
    for (std::size_t i = 0; i < headers.size(); i++) data = data.substr(data.find(']') + 1);
    std::cout << data << "\\n";
}
`,
        handmade: `#include <iostream>
#include <string>

// 表頭在前、資料在後，一個字元一個字元接起來
std::string wrap(const std::string &header, const std::string &data) {
    std::string out;
    for (char ch : header) out += ch;
    for (char ch : data) out += ch;
    return out;
}

// 從頭往後找到第一個 ]，只留它後面那一段：拆掉最外面的一層
std::string unwrap(const std::string &frame) {
    std::size_t i = 0;
    while (frame[i] != ']') i++;
    std::string out;
    for (std::size_t k = i + 1; k < frame.size(); k++) out += frame[k];
    return out;
}

int main() {
    std::string segment = wrap("[TCP 50000>80]", "GET /index.html");     // 傳輸層
    std::string packet = wrap("[IP 192.0.2.10>203.0.113.5]", segment);   // 網路層
    std::string frame = wrap("[ETH AA>BB]", packet);                     // 鏈結層
    std::cout << frame << "\\n";

    std::cout << unwrap(unwrap(unwrap(frame))) << "\\n";
}
`,
      },
      java: {
        builtin: `public class Main {
    public static void main(String[] args) {
        String[] headers = {"[TCP 50000>80]", "[IP 192.0.2.10>203.0.113.5]", "[ETH AA>BB]"};
        String data = "GET /index.html";

        // 封裝：從傳輸層往下，每一層把自己的表頭接在整包資料的前面
        for (String header : headers) data = header + data;
        System.out.println(data);

        // 解封裝：從最外面開始，每一層找到自己表頭的結尾 ]，把後面的往上交
        for (int i = 0; i < headers.length; i++) data = data.substring(data.indexOf(']') + 1);
        System.out.println(data);
    }
}
`,
        handmade: `public class Main {
    // 表頭在前、資料在後，一個字元一個字元接起來
    static String wrap(String header, String data) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < header.length(); i++) out.append(header.charAt(i));
        for (int i = 0; i < data.length(); i++) out.append(data.charAt(i));
        return out.toString();
    }

    // 從頭往後找到第一個 ]，只留它後面那一段：拆掉最外面的一層
    static String unwrap(String frame) {
        int i = 0;
        while (frame.charAt(i) != ']') i++;
        StringBuilder out = new StringBuilder();
        for (int k = i + 1; k < frame.length(); k++) out.append(frame.charAt(k));
        return out.toString();
    }

    public static void main(String[] args) {
        String segment = wrap("[TCP 50000>80]", "GET /index.html");     // 傳輸層
        String packet = wrap("[IP 192.0.2.10>203.0.113.5]", segment);   // 網路層
        String frame = wrap("[ETH AA>BB]", packet);                     // 鏈結層
        System.out.println(frame);

        System.out.println(unwrap(unwrap(unwrap(frame))));
    }
}
`,
      },
      python: {
        builtin: `headers = ["[TCP 50000>80]", "[IP 192.0.2.10>203.0.113.5]", "[ETH AA>BB]"]
data = "GET /index.html"

# 封裝：從傳輸層往下，每一層把自己的表頭接在整包資料的前面
for header in headers:
    data = header + data
print(data)

# 解封裝：從最外面開始，每一層在自己表頭的結尾 ] 切一刀，把後面的往上交
for _ in headers:
    data = data.split("]", 1)[1]
print(data)
`,
        handmade: `def wrap(header, data):
    """表頭在前、資料在後，一個字元一個字元接起來"""
    out = ""
    for ch in header:
        out += ch
    for ch in data:
        out += ch
    return out


def unwrap(frame):
    """從頭往後找到第一個 ]，只留它後面那一段：拆掉最外面的一層"""
    i = 0
    while frame[i] != "]":
        i += 1
    out = ""
    for k in range(i + 1, len(frame)):
        out += frame[k]
    return out


segment = wrap("[TCP 50000>80]", "GET /index.html")     # 傳輸層
packet = wrap("[IP 192.0.2.10>203.0.113.5]", segment)   # 網路層
frame = wrap("[ETH AA>BB]", packet)                     # 鏈結層
print(frame)

print(unwrap(unwrap(unwrap(frame))))
`,
      },
      output: '[ETH AA>BB][IP 192.0.2.10>203.0.113.5][TCP 50000>80]GET /index.html\nGET /index.html',
    },
    tryit: [
      { extends: 'review',
        prompt: '回到那張照片。「朋友的手機上開著好幾個 App，照片要交給哪一個」這件事，是哪一層在管、靠什麼分辨？',
        options: ['應用層，靠網址', '傳輸層，靠通訊埠', '網路層，靠 IP 位址', '鏈結層，靠 MAC 位址'],
        answer: 1,
        why: ['應用層是 App 自己講的內容。資料要先交到對的 App 手上，它才讀得到。', '傳輸層的表頭寫著通訊埠，同一台機器上的每個程式各用各的號碼，資料照號碼交過去。', 'IP 位址只能找到是哪一台機器，分不出機器裡的哪一個程式。', 'MAC 位址管的是眼前這一段線路的下一站是誰。'] },
      { prompt: '瀏覽器送出 GET /index.html，一路包到鏈結層才上線路。這時候排在最前面的是哪一個表頭？',
        options: ['HTTP 的內容', 'TCP 表頭', 'IP 表頭', '乙太網路表頭'],
        answer: 3,
        why: ['HTTP 的內容最早出現，所以被包在最裡面。', 'TCP 表頭是第一個加上去的，外面還有兩層。', 'IP 表頭在 TCP 表頭的外面，可是它外面還有鏈結層那一層。', '每往下一層，表頭都加在整包的最前面。鏈結層最後加，所以排第一個，接收端也是從它開始拆。'] },
      { prompt: '路上的一台路由器收到這個訊框，要決定往哪裡送。它會拆到哪一層？',
        options: ['不拆，原封不動轉出去', '拆到網路層，讀 IP 表頭', '拆到傳輸層，讀通訊埠', '拆到最裡面，讀 HTTP 的內容'],
        answer: 1,
        why: ['鏈結層的表頭只管眼前這一段線路，到了下一段要換一個新的，所以這一層一定會拆。', '路由器拆掉鏈結層的表頭，讀 IP 表頭裡的目的位址決定下一站，再換上新的鏈結層表頭送出去。', '通訊埠是到了目的地那台機器才用得上的資訊，路上用不到。', '每一層只讀自己的表頭。裡面的內容對路由器來說只是一包資料。'] },
    ],
    // 沙盒：送出端從應用層開始，「加上下一層的表頭」加一個表頭；包到鏈結層才能「送出去」；到了接收端「往上一層」拆一個表頭
    sandbox: {
      hint: '你要把一句話送到對面的電腦。先一層一層替它加上表頭，包好了送出去，到了對面再一層一層拆開。看每一層加了什麼。',
      ops: [{ op: 'down', label: '加上下一層的表頭' }, { op: 'send', label: '送出去' }, { op: 'up', label: '拆掉最外面的表頭' }],
      errors: {
        bottom: '已經在鏈結層，表頭都加完了。按「送出去」。',
        notReady: '還沒包到鏈結層，不能上線路。先按「加上下一層的表頭」。',
        sent: '已經送到接收端了。按「拆掉最外面的表頭」。',
        wrongSide: '送出端是往下包。往上拆是接收端的事。',
        receiving: '接收端是往上拆，不會再往下包。',
        top: '已經拆到應用層，資料交給程式了。按重來再試。',
      },
      init() { return { side: 'sender', depth: 0, last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        if (op === 'down') {
          if (s.side === 'receiver') return fail('receiving');
          if (s.depth === BOTTOM) return fail('bottom');
          return { side: 'sender', depth: s.depth + 1, last: { op }, error: null };
        }
        if (op === 'send') {
          if (s.side === 'receiver') return fail('sent');
          if (s.depth < BOTTOM) return fail('notReady');
          return { side: 'receiver', depth: BOTTOM, last: { op }, error: null };
        }
        if (s.side === 'sender') return fail('wrongSide');
        if (s.depth === 0) return fail('top');
        return { side: 'receiver', depth: s.depth - 1, last: { op }, error: null };
      },
      label(op, s) {
        const layer = LAYERS[s.depth];
        if (op === 'down') return `${layer.name}：加上${layer.header}，現在叫${layer.unit}\n${layer.says}`;
        if (op === 'send') return '訊框上線路，送到接收端的鏈結層\n接收端從最外面那一層開始拆';
        const removed = LAYERS[s.depth + 1];
        return `${removed.name}讀完自己的${removed.header}、拆掉，往上交給${layer.name}\n${s.depth === 0 ? '剩下的就是當初的 HTTP 資料' : `現在是${layer.unit}`}`;
      },
    },
    // 上面寫現在在哪一端的哪一層；中間一列是資料和已經加上的表頭（最外面的在最左邊），剛加上的上黃色；下面寫這一包現在叫什麼
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 150, CELL_W = 74, CELL_H = 40, TOP = 52;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const layer = LAYERS[s.depth];
      svgText(svg, W / 2, 14, `${SIDE[s.side]}・${layer.name}`, 14);
      // 由外到內：鏈結層表頭、IP 表頭、TCP 表頭、資料；只畫目前有的那幾格，整列置中
      const cells = LAYERS.slice(0, s.depth + 1).reverse();
      const left = (W - cells.length * CELL_W) / 2;
      const fresh = s.last && s.last.op === 'down' && !s.error;
      cells.forEach((cell, i) => {
        const x = left + i * CELL_W, isData = cell.header === null;
        const fill = isData ? '#ffffff' : i === 0 && fresh ? NEW : FILL;
        svg.append(rc.rectangle(x + 2, TOP, CELL_W - 4, CELL_H, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill, fillStyle: 'solid', seed: 400 + LAYERS.indexOf(cell) }));
        svgText(svg, x + CELL_W / 2, TOP + CELL_H / 2 + 1, isData ? 'HTTP 資料' : `${cell.tag}表頭`, 12);
      });
      svgText(svg, W / 2, TOP + CELL_H + 20, `這一包現在叫：${layer.unit}`, 13);
      svgText(svg, W / 2, H - 10, '最外面的表頭在最左邊　黃色：這一步加上的', 11);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'layers', page);
})(typeof window !== 'undefined' ? window : globalThis);
