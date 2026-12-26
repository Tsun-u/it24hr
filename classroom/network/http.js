// classroom/network/http.js — 計算機網路小教室「HTTP：請求與回應」這一頁：講義內容、五種情況的沙盒、瀏覽器／閘道／應用程式三個角色的圖（寫法見 classroom-handout skill）
(function (root) {
  // 狀態碼的第一個數字決定是哪一類
  const CLASSES = { 1: '資訊', 2: '成功', 3: '轉址', 4: '請求這一邊的問題', 5: '伺服器那一邊的問題' };
  const classOf = (status) => CLASSES[Math.floor(status / 100)];
  // 五種情況：送出的請求、回來的狀態碼、是誰回的（gateway 閘道或 app 應用程式）、應用程式有沒有活著
  const SCENES = {
    ok: { name: '正常', request: 'GET /menu', status: 200, phrase: 'OK', from: 'app', alive: true, says: '應用程式找到菜單，連同內容一起回來' },
    typo: { name: '網址打錯', request: 'GET /manu', status: 404, phrase: 'Not Found', from: 'app', alive: true, says: '應用程式活得好好的，它說：這個路徑我這裡沒有' },
    down: { name: '後面的程式掛了', request: 'GET /menu', status: 502, phrase: 'Bad Gateway', from: 'gateway', alive: false, says: '請求有送到閘道，可是閘道問不到後面的應用程式，只好自己回報' },
    login: { name: '還沒登入', request: 'GET /orders', status: 401, phrase: 'Unauthorized', from: 'app', alive: true, says: '應用程式說：先讓我知道你是誰' },
    moved: { name: '搬家了', request: 'GET /old-menu', status: 301, phrase: 'Moved Permanently', from: 'app', alive: true, says: '應用程式說：這一頁搬到 /menu 了，瀏覽器會自己再問一次新的位置' },
  };

  const page = {
    definition: 'HTTP（HyperText Transfer Protocol，超文本傳輸協定）是瀏覽器和網站伺服器之間講話的協定：瀏覽器送出一個請求（request），伺服器回一個回應（response）。',
    analogy: '同一個網址，昨天打開是 404，今天變成 502。兩個都是「打不開」，差在哪裡？該去找誰？',
    review: [
      { text: '上一頁說，瀏覽器要的東西放在最裡面的應用層，下面幾層只負責把它送到，不會打開來看。那最裡面這一包，瀏覽器和伺服器是怎麼寫的？', see: 'layers' },
      '想像你走進一間沒去過的店，隔著櫃檯點餐。你得講清楚要哪一道；店員也得回你一句，讓你知道是做好了、菜單上沒有這道，還是廚房出了狀況。如果他不管什麼情況都只回「沒辦法」，你不會知道該換一道、晚點再來，還是先找找會員卡。',
      { quote: '問的人講清楚要什麼，答的人先用一個數字說結果是哪一種。' },
    ],
    summary: '404 是伺服器好好的，它告訴你「你要的東西這裡沒有」，先檢查網址；502 是門口那台聯絡不上後面真正做事的程式，問題在網站那一邊，要找維運的人。下次看到三位數的狀態碼，先看第一個數字：4 開頭是請求這邊要改，5 開頭是伺服器那邊出事。',
    frames: ['ok', 'typo', 'down', 'moved'],
    uses: [
      '瀏覽器打開一個網頁，背後是好幾十個請求：一份 HTML、幾個樣式檔、幾支程式、一堆圖片，每一個都是一問一答。',
      '按 F12 打開開發者工具的「網路」分頁，可以看到每個請求的方法、狀態碼和花了多久。前端工程師查問題第一個看這裡。',
      '手機 App 跟後端要資料，多半也是用 HTTP。回來的不是網頁，而是一段 JSON 文字，這種用法叫 API。',
      '剛上線的服務最常看到的錯誤就是 502 和 503：新版程式還沒起來，或是起來之後馬上掛掉，前面的閘道問不到人。',
    ],
    concept: [
      '主動發問的一方叫用戶端（client），通常是瀏覽器或 App；回答的一方叫伺服器（server）。HTTP 的規則是用戶端先問，伺服器才答，伺服器不會自己開口。',
      '一個請求有四個部分。方法（method）說要做什麼：GET 是「給我這份資料」，POST 是「我要送一份資料給你處理」，另外還有 PUT（整份換掉）、DELETE（刪除）。路徑說要的是哪一個東西，例如 /menu。表頭（header）是一行一行的附加資訊，例如 Host 寫的是哪個網站、Cookie 帶著登入的憑據。最後是主體（body），送表單或上傳檔案時資料放在這裡，GET 通常沒有主體。',
      '回應的第一行是狀態碼（status code），三位數字，第一個數字是類別：2 開頭是成功，3 開頭是「要去別的地方拿」，4 開頭是請求這一邊有問題，5 開頭是伺服器那一邊有問題。後面一樣接表頭和主體，主體就是網頁的內容或資料。',
      '常見的幾個：200 成功。301、302 轉址，瀏覽器會自動改去新的位置。304 是「你手上那份還能用」，瀏覽器直接用快取。400 請求的格式不對。401 還沒登入。403 登入了，但沒有權限。404 沒有這個路徑。500 伺服器的程式出錯。502 閘道從後面的伺服器拿不到正常的回應。503 伺服器暫時沒辦法服務（太忙或在維護）。',
      '網站通常不是一台機器。最前面有一台負責接所有請求的閘道（gateway，也常叫反向代理），它再把請求轉給後面真正算東西的應用程式。所以 502 和 503 多半是閘道回的：它自己沒事，是後面出狀況。',
      'HTTP 本身不記得上一個請求是誰送的，每個請求都是獨立的，這叫無狀態（stateless）。網站能知道你登入了，是因為登入時伺服器給瀏覽器一小段資料，叫 cookie，之後每個請求瀏覽器都會把它放在表頭帶回去。',
    ],
    traps: [
      { wrong: '看到 404 表示伺服器壞了', right: '4 開頭是請求這一邊的問題。伺服器正常運作、也收到請求了，它是在回答「這個路徑不存在」。伺服器出事是 5 開頭。' },
      { wrong: '看到 502 是自己的網路有問題', right: '能看到 502，表示請求已經送到對方的閘道，而且閘道還回了話。出問題的是閘道後面的那一段。' },
      { wrong: '401 和 403 是同一回事', right: '401 是伺服器還不知道你是誰，登入就有機會解決。403 是伺服器知道你是誰，而你沒有權限，重新登入也沒用。' },
      { wrong: 'POST 的資料不在網址上，所以比 GET 安全', right: 'POST 的主體只是沒顯示在網址列，在線路上一樣是看得到的文字。要不被偷看得用 HTTPS 加密，跟用哪個方法無關。' },
      { wrong: '用 GET 也可以順便修改資料', right: 'GET 的約定是只拿資料、不改東西，所以瀏覽器、快取和搜尋引擎都會放心地重複送。把刪除做成 GET，被預先載入一次資料就不見了。' },
      { wrong: 'HTTP 連著線，所以伺服器記得我', right: 'HTTP 是無狀態的，每個請求各自獨立。伺服器認得你，是因為每個請求都帶著 cookie。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

/* 狀態碼的第一個數字決定類別 */
const char *classify(int status) {
    switch (status / 100) {
        case 2: return "success";
        case 3: return "redirect";
        case 4: return "client error";
        case 5: return "server error";
        default: return "informational";
    }
}

int main(void) {
    const char *request = "GET /menu HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n";

    /* 第一行用空白隔開：方法、路徑、版本；Host 表頭用 strstr 找 */
    char method[16], path[64], host[64];
    sscanf(request, "%15s %63s", method, path);
    sscanf(strstr(request, "Host: ") + 6, "%63[^\\r]", host);
    printf("method=%s path=%s host=%s\\n", method, path, host);

    int codes[] = {200, 301, 404, 502};
    for (int i = 0; i < 4; i++) printf("%d %s%s", codes[i], classify(codes[i]), i < 3 ? ", " : "\\n");
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 從 text[*pos] 開始抄到 stop 這個字元為止，*pos 停在 stop 的下一格 */
void take_until(const char *text, int *pos, char stop, char *out) {
    int n = 0;
    while (text[*pos] != stop) out[n++] = text[(*pos)++];
    out[n] = '\\0';
    (*pos)++;
}

/* 狀態碼的第一個數字決定類別 */
const char *classify(int status) {
    int first = status / 100;
    if (first == 2) return "success";
    if (first == 3) return "redirect";
    if (first == 4) return "client error";
    if (first == 5) return "server error";
    return "informational";
}

int main(void) {
    const char *request = "GET /menu HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n";
    char method[16], path[64], version[16], name[32], host[64];
    int pos = 0;

    /* 第一行：方法、空白、路徑、空白、版本、換行 */
    take_until(request, &pos, ' ', method);
    take_until(request, &pos, ' ', path);
    take_until(request, &pos, '\\r', version);
    pos++;  /* 跳過 \\n */

    /* 第二行：表頭的名字、冒號、空白、值 */
    take_until(request, &pos, ':', name);
    pos++;  /* 跳過冒號後面的空白 */
    take_until(request, &pos, '\\r', host);
    printf("method=%s path=%s host=%s\\n", method, path, host);

    int codes[] = {200, 301, 404, 502};
    for (int i = 0; i < 4; i++) printf("%d %s%s", codes[i], classify(codes[i]), i < 3 ? ", " : "\\n");
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <sstream>
#include <string>
#include <vector>

// 狀態碼的第一個數字決定類別
std::string classify(int status) {
    switch (status / 100) {
        case 2: return "success";
        case 3: return "redirect";
        case 4: return "client error";
        case 5: return "server error";
        default: return "informational";
    }
}

int main() {
    std::string request = "GET /menu HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n";

    // 第一行用空白隔開：方法、路徑、版本；Host 表頭用 find 找
    std::istringstream first_line(request);
    std::string method, path;
    first_line >> method >> path;
    std::size_t start = request.find("Host: ") + 6;
    std::string host = request.substr(start, request.find("\\r\\n", start) - start);
    std::cout << "method=" << method << " path=" << path << " host=" << host << "\\n";

    std::vector<int> codes = {200, 301, 404, 502};
    for (std::size_t i = 0; i < codes.size(); i++) {
        std::cout << codes[i] << ' ' << classify(codes[i]) << (i + 1 < codes.size() ? ", " : "\\n");
    }
}
`,
        handmade: `#include <iostream>
#include <string>
#include <vector>

// 從 text[pos] 開始抄到 stop 這個字元為止，pos 停在 stop 的下一格
std::string take_until(const std::string &text, std::size_t &pos, char stop) {
    std::string out;
    while (text[pos] != stop) out += text[pos++];
    pos++;
    return out;
}

// 狀態碼的第一個數字決定類別
std::string classify(int status) {
    int first = status / 100;
    if (first == 2) return "success";
    if (first == 3) return "redirect";
    if (first == 4) return "client error";
    if (first == 5) return "server error";
    return "informational";
}

int main() {
    std::string request = "GET /menu HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n";
    std::size_t pos = 0;

    // 第一行：方法、空白、路徑、空白、版本、換行
    std::string method = take_until(request, pos, ' ');
    std::string path = take_until(request, pos, ' ');
    take_until(request, pos, '\\r');
    pos++;  // 跳過 \\n

    // 第二行：表頭的名字、冒號、空白、值
    take_until(request, pos, ':');
    pos++;  // 跳過冒號後面的空白
    std::string host = take_until(request, pos, '\\r');
    std::cout << "method=" << method << " path=" << path << " host=" << host << "\\n";

    std::vector<int> codes = {200, 301, 404, 502};
    for (std::size_t i = 0; i < codes.size(); i++) {
        std::cout << codes[i] << ' ' << classify(codes[i]) << (i + 1 < codes.size() ? ", " : "\\n");
    }
}
`,
      },
      java: {
        builtin: `import java.util.StringJoiner;

public class Main {
    // 狀態碼的第一個數字決定類別
    static String classify(int status) {
        switch (status / 100) {
            case 2: return "success";
            case 3: return "redirect";
            case 4: return "client error";
            case 5: return "server error";
            default: return "informational";
        }
    }

    public static void main(String[] args) {
        String request = "GET /menu HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n";

        // 用 split 切成一行一行；第一行再用空白切成方法、路徑、版本
        String[] lines = request.split("\\r\\n");
        String[] first = lines[0].split(" ");
        String host = "";
        for (String line : lines) {
            if (line.startsWith("Host: ")) host = line.substring(6);
        }
        System.out.println("method=" + first[0] + " path=" + first[1] + " host=" + host);

        StringJoiner summary = new StringJoiner(", ");
        for (int code : new int[] {200, 301, 404, 502}) summary.add(code + " " + classify(code));
        System.out.println(summary);
    }
}
`,
        handmade: `public class Main {
    static int pos = 0;

    // 從 text 的第 pos 格開始抄到 stop 這個字元為止，pos 停在 stop 的下一格
    static String takeUntil(String text, char stop) {
        StringBuilder out = new StringBuilder();
        while (text.charAt(pos) != stop) out.append(text.charAt(pos++));
        pos++;
        return out.toString();
    }

    // 狀態碼的第一個數字決定類別
    static String classify(int status) {
        int first = status / 100;
        if (first == 2) return "success";
        if (first == 3) return "redirect";
        if (first == 4) return "client error";
        if (first == 5) return "server error";
        return "informational";
    }

    public static void main(String[] args) {
        String request = "GET /menu HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n";

        // 第一行：方法、空白、路徑、空白、版本、換行
        String method = takeUntil(request, ' ');
        String path = takeUntil(request, ' ');
        takeUntil(request, '\\r');
        pos++;  // 跳過 \\n

        // 第二行：表頭的名字、冒號、空白、值
        takeUntil(request, ':');
        pos++;  // 跳過冒號後面的空白
        String host = takeUntil(request, '\\r');
        System.out.println("method=" + method + " path=" + path + " host=" + host);

        int[] codes = {200, 301, 404, 502};
        StringBuilder summary = new StringBuilder();
        for (int i = 0; i < codes.length; i++) {
            summary.append(codes[i]).append(' ').append(classify(codes[i]));
            if (i + 1 < codes.length) summary.append(", ");
        }
        System.out.println(summary);
    }
}
`,
      },
      python: {
        builtin: `CLASSES = {2: "success", 3: "redirect", 4: "client error", 5: "server error"}


def classify(status):
    """狀態碼的第一個數字決定類別"""
    return CLASSES.get(status // 100, "informational")


request = "GET /menu HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n"

# 用 split 切成一行一行；第一行再用空白切成方法、路徑、版本
lines = request.split("\\r\\n")
method, path, version = lines[0].split(" ")
# 其他行是「名字: 值」，整理成字典
headers = dict(line.split(": ", 1) for line in lines[1:] if line)
print(f"method={method} path={path} host={headers['Host']}")

print(", ".join(f"{code} {classify(code)}" for code in [200, 301, 404, 502]))
`,
        handmade: `def take_until(text, pos, stop):
    """從 text[pos] 開始抄到 stop 這個字元為止，回傳抄到的字和 stop 的下一格"""
    out = ""
    while text[pos] != stop:
        out += text[pos]
        pos += 1
    return out, pos + 1


def classify(status):
    """狀態碼的第一個數字決定類別"""
    first = status // 100
    if first == 2:
        return "success"
    if first == 3:
        return "redirect"
    if first == 4:
        return "client error"
    if first == 5:
        return "server error"
    return "informational"


request = "GET /menu HTTP/1.1\\r\\nHost: shop.example\\r\\nAccept: text/html\\r\\n\\r\\n"

# 第一行：方法、空白、路徑、空白、版本、換行
method, pos = take_until(request, 0, " ")
path, pos = take_until(request, pos, " ")
version, pos = take_until(request, pos, "\\r")
pos += 1  # 跳過 \\n

# 第二行：表頭的名字、冒號、空白、值
name, pos = take_until(request, pos, ":")
pos += 1  # 跳過冒號後面的空白
host, pos = take_until(request, pos, "\\r")
print(f"method={method} path={path} host={host}")

codes = [200, 301, 404, 502]
summary = ""
for i in range(len(codes)):
    summary += f"{codes[i]} {classify(codes[i])}"
    if i + 1 < len(codes):
        summary += ", "
print(summary)
`,
      },
      output: 'method=GET path=/menu host=shop.example\n200 success, 301 redirect, 404 client error, 502 server error',
    },
    tryit: [
      { extends: 'review',
        prompt: '回到那間店。你點的是菜單上有的餐，櫃檯的店員卻說：「我問了廚房，沒有人回我。」換成狀態碼，最接近哪一個？',
        options: ['404', '401', '502', '301'],
        answer: 2,
        why: ['404 是「菜單上沒有這道」。這裡點的餐是有的。', '401 是「先讓我知道你是誰」，例如要先出示會員卡。', '櫃檯就是閘道：它收到你的請求、自己也沒事，是後面的廚房沒有回應，所以由它回 502。', '301 是「這道餐改到另一個櫃檯點」，你換個地方問就拿得到。'] },
      { prompt: '你登入了公司的系統，點「薪資管理」卻看到錯誤頁，登出再登入一次還是一樣。最可能是哪一個狀態碼？',
        options: ['401', '403', '404', '500'],
        answer: 1,
        why: ['401 是伺服器還不知道你是誰，登入之後通常就過了。', '403 是伺服器知道你是誰，而這個帳號沒有權限，所以重新登入也沒用，要請管理的人開權限。', '404 是沒有這個路徑。選單上點得到的功能，路徑多半是存在的。', '500 是伺服器的程式出錯，跟你是誰沒有關係，換一個帳號也會遇到。'] },
      { prompt: 'HTTP 的每個請求各自獨立。你登入之後再點下一頁，網站怎麼知道這個請求還是你送的？',
        options: ['伺服器會記住這條連線上一次是誰', '伺服器看請求是從哪個 IP 位址來的', '瀏覽器每次都把 cookie 放在表頭帶回去', '瀏覽器每次都把帳號密碼放在主體送出去'],
        answer: 2,
        why: ['HTTP 是無狀態的，它的規則裡沒有「記得上一個請求」這件事。', '同一個 Wi-Fi 底下的人，在網站看來常常是同一個 IP 位址，沒辦法靠它認人。', '登入時伺服器給瀏覽器一小段資料，之後每個請求都放在表頭帶回去，伺服器靠它認出你。', '帳號密碼只在登入那一次送出，之後帶的是 cookie。'] },
    ],
    // 沙盒：五顆鈕各是一種情況，畫出請求走到哪裡、是誰回了什麼狀態碼
    sandbox: {
      hint: '同一個請求，五種情況。先猜一下會回哪一個狀態碼、是誰回的，再按那一種情況看答案。',
      ops: Object.entries(SCENES).map(([op, scene]) => ({ op, label: scene.name })),
      init() { return { scene: 'ok', last: null, error: null }; },
      apply(s, op) { return { scene: op, last: { op }, error: null }; },
      label(op) {
        const scene = SCENES[op];
        return `${scene.request} → ${scene.status} ${scene.phrase}（${classOf(scene.status)}）\n${scene.says}`;
      },
    },
    // 三個角色排一列：瀏覽器、閘道、應用程式。上面的箭頭是請求走到哪裡，下面的箭頭是回應從誰那裡回來；回話的那一個上黃色，掛掉的應用程式畫虛線
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const scene = SCENES[s.scene], W = 320, H = 168, BOX_W = 78, BOX_H = 44, TOP = 54;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const X = { browser: 10, gateway: 121, app: 232 }, NAMES = { browser: '瀏覽器', gateway: '閘道', app: '應用程式' };
      const arrow = (x1, x2, y, seed) => {
        const dir = x2 > x1 ? 1 : -1;
        svg.append(rc.line(x1, y, x2, y, { stroke: INK, strokeWidth: 1.4, roughness: 0.7, seed }));
        svg.append(rc.polygon([[x2, y], [x2 - dir * 8, y - 4], [x2 - dir * 8, y + 4]], { stroke: INK, fill: INK, fillStyle: 'solid', roughness: 0.4, seed: seed + 1 }));
      };
      svgText(svg, W / 2, 14, `${scene.request}　→　${scene.status} ${scene.phrase}`, 13);
      for (const who of ['browser', 'gateway', 'app']) {
        const dead = who === 'app' && !scene.alive;
        const style = { stroke: INK, strokeWidth: dead ? 1 : 1.4, roughness: 0.9, fill: dead ? '#ffffff' : who === scene.from ? NEW : FILL, fillStyle: 'solid', seed: 420 + X[who] };
        svg.append(rc.rectangle(X[who], TOP, BOX_W, BOX_H, dead ? { ...style, strokeLineDash: [5, 4] } : style));
        svgText(svg, X[who] + BOX_W / 2, TOP + BOX_H / 2 + 1, dead ? '沒有回應' : NAMES[who], 13);
      }
      // 請求：瀏覽器到閘道一定有；閘道到應用程式（掛掉的時候箭頭照畫，只是沒有人接）
      const up = TOP + 12, down = TOP + BOX_H - 12;
      arrow(X.browser + BOX_W + 2, X.gateway - 2, up, 430);
      arrow(X.gateway + BOX_W + 2, X.app - 2, up, 432);
      // 回應：應用程式回的要經過閘道回去；閘道自己回的只有後半段
      if (scene.from === 'app') arrow(X.app - 2, X.gateway + BOX_W + 2, down, 434);
      arrow(X.gateway - 2, X.browser + BOX_W + 2, down, 436);
      svgText(svg, X.browser + BOX_W + 17, TOP - 10, '請求', 11);
      svgText(svg, X.browser + BOX_W + 17, TOP + BOX_H + 12, String(scene.status), 12);
      svgText(svg, W / 2, H - 28, `${scene.status}：${classOf(scene.status)}`, 13);
      svgText(svg, W / 2, H - 8, '黃色：回這個狀態碼的是誰', 11);
      return svg;
    },
  };
  // 測試拿它對沙盒和內文的狀態碼
  page.scenes = SCENES;
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'http', page);
})(typeof window !== 'undefined' ? window : globalThis);
