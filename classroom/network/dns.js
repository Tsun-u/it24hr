// classroom/network/dns.js — 計算機網路小教室「DNS：網域名稱怎麼變成 IP 位址」這一頁：講義內容、一層一層問下去的沙盒、解析器問三台伺服器的圖（寫法見 classroom-handout skill）
(function (root) {
  const NAME = 'shop.example.tw', ADDRESS = '203.0.113.5';
  // 第一次查的五步：誰問誰、對方回什麼
  const STEPS = [
    { from: 'browser', to: 'resolver', says: `瀏覽器問解析器：${NAME} 的 IP 位址是多少？`, reply: '解析器的快取裡沒有，替你出去問' },
    { from: 'resolver', to: 'root', says: '解析器問根伺服器', reply: '根伺服器：我不知道，但 .tw 歸那一台管，去問它' },
    { from: 'resolver', to: 'tld', says: '解析器問 .tw 的伺服器', reply: '.tw：我不知道，但 example.tw 歸那一台管，去問它' },
    { from: 'resolver', to: 'auth', says: '解析器問 example.tw 的權威伺服器', reply: `權威伺服器：${NAME} 是 ${ADDRESS}` },
    { from: 'resolver', to: 'browser', says: `解析器把 ${ADDRESS} 回給瀏覽器`, reply: '順手記進快取，下次有人問就不用再跑一趟' },
  ];
  const DONE = STEPS.length;
  // 對外問了幾次：解析器問根、.tw、權威，一共三次
  const outsideQueries = (step) => STEPS.slice(0, step).filter(s => s.from === 'resolver' && s.to !== 'browser').length;

  const page = {
    definition: 'DNS（Domain Name System，網域名稱系統）負責把網域名稱查成 IP 位址，像是網路的電話簿。',
    analogy: '換了新手機，通訊錄還沒搬過來。你背得出幾個人的電話號碼？網站也有自己的號碼，叫 IP 位址，長得像 203.0.113.5。瀏覽器要連上任何一個網站，都得先知道這串號碼，可是你打的永遠是名字。它每次是去哪裡查的？',
    review: [
      '前兩頁看到，瀏覽器要送一個請求給 shop.example.tw，而網路層認的是 IP 位址。只有名字，封包不知道要往哪裡送。',
      '最直覺的做法是每台電腦都存一張「名字對位址」的表。你的電腦裡到現在還留著這樣一個檔案，叫 hosts。可是網站有好幾億個，每天有人新開、有人搬家，這張表要誰來改、改完怎麼送到全世界每一台電腦？',
      { quote: '把這張表拆開，每一段交給負責的人管；要查的時候，從最上面一層一層問下去。' },
    ],
    summary: '瀏覽器自己不背 IP 位址，它問解析器；解析器也不背，它從根開始一層一層問到負責那個網域的伺服器，問到之後記一陣子。下次遇到「打網址連不上、直接打 IP 卻可以」，或是聽到「DNS 還沒生效」，你就知道卡在哪裡：名字查成號碼的那一步，或是某個地方還記著舊的答案。',
    frames: ['root', 'tld', 'auth', 'again'],
    uses: [
      '網站搬到新的主機，網址不用變，訪客也不用知道：管理的人把那一筆紀錄改成新的 IP 位址就好。',
      '「DNS 還沒生效」：紀錄改了，可是各地的解析器還記著舊的答案，要等它們的快取過期。',
      '把電腦或路由器的 DNS 改成 8.8.8.8（Google 提供的公用解析器）或 1.1.1.1（網路服務公司 Cloudflare 提供的），是換一台解析器幫你問。查的方法一樣，答案的來源也一樣，差在那一台回得快不快、會不會擋某些網域。',
      '網頁打不開的時候，如果直接連 IP 位址可以、打網址卻不行，問題就在 DNS，不在網站本身。',
    ],
    concept: [
      '網域名稱是一段一段用點隔開的，從右邊讀起：shop.example.tw 的最右邊是 tw，往左是 example，再往左是 shop。越右邊管的範圍越大。',
      '名字的資料照這個結構分給不同的伺服器管。最上面是根伺服器（root server），它只知道每一個頂級網域（top-level domain，例如 .tw、.com）歸誰管。.tw 的伺服器知道每一個 .tw 底下的網域歸誰管。最後是那個網域自己的權威伺服器（authoritative server），它才有 shop.example.tw 對到哪個 IP 位址的紀錄。',
      '你的電腦不會自己跑這一趟。它把問題交給一台解析器（resolver），通常是網路業者提供的，也可以自己指定。解析器從根開始問，每一層都回答「我不知道，但你該去問誰」，一直問到權威伺服器拿到答案，再回給你。',
      '每一筆答案都帶著一個有效時間，叫 TTL（time to live）。解析器在這段時間內會把答案留在快取（cache）裡，再有人問同一個名字就直接回答，不用重問。所以實際上大部分的查詢都不會一路問到根。瀏覽器和作業系統自己也各有一層快取。',
      '紀錄有好幾種。A 紀錄是名字對 IPv4 位址，AAAA 紀錄對 IPv6 位址，CNAME 是「這個名字其實是另一個名字的別名」，MX 是這個網域的信要送到哪一台。',
    ],
    traps: [
      { wrong: 'DNS 會把網頁傳回來', right: 'DNS 只回答「這個名字的 IP 位址是多少」。拿到位址之後，瀏覽器才另外用 HTTP 去跟那台伺服器要網頁。' },
      { wrong: '根伺服器記得全世界每一個網站的位址', right: '根伺服器只知道每個頂級網域歸誰管。它的回答是「去問 .tw 的伺服器」，不是最後的位址。' },
      { wrong: '每查一個網址，都要從根伺服器問起', right: '答案會在快取裡留到 TTL 過期。常去的網站多半是解析器直接從快取回答，一台外面的伺服器都不用問。' },
      { wrong: 'DNS 紀錄改了，全世界馬上看到新的位址', right: '各地的解析器要等手上那份舊答案過期才會重問。TTL 設一小時，就可能有人在一小時內還連到舊的位址。' },
      { wrong: '一個網域名稱只能對到一個 IP 位址', right: '一個名字可以有好幾筆 A 紀錄，大型網站用這個方法把訪客分散到很多台機器。' },
    ],
    code: {
      c: {
        builtin: `#include <stdio.h>
#include <string.h>

/* 三台伺服器各有一張表：負責的名字、交出去的答案（下一台是誰，或最後的 IP 位址） */
struct record { const char *name; const char *answer; };
struct record root_zone[] = {{"tw", "tw-server"}};
struct record tw_zone[] = {{"example.tw", "example-server"}};
struct record example_zone[] = {{"shop.example.tw", "203.0.113.5"}};

const char *ask(struct record *zone, int size, const char *name) {
    for (int i = 0; i < size; i++) {
        if (strcmp(zone[i].name, name) == 0) return zone[i].answer;
    }
    return NULL;
}

char cached_name[64] = "", cached_address[32] = "";

/* 查一個名字，queries 記下對外問了幾次 */
const char *resolve(const char *name, int *queries) {
    *queries = 0;
    if (strcmp(cached_name, name) == 0) return cached_address;  /* 快取裡有，直接回答 */

    /* 用 strrchr 從右邊找點：先拿到 tw，再拿到 example.tw */
    const char *top = strrchr(name, '.') + 1;
    const char *domain = strchr(name, '.') + 1;
    ask(root_zone, 1, top);
    ask(tw_zone, 1, domain);
    const char *address = ask(example_zone, 1, name);
    *queries = 3;

    strcpy(cached_name, name);
    strcpy(cached_address, address);
    return cached_address;
}

int main(void) {
    int queries;
    const char *address = resolve("shop.example.tw", &queries);
    printf("shop.example.tw -> %s (%d queries)\\n", address, queries);
    address = resolve("shop.example.tw", &queries);
    printf("shop.example.tw -> %s (%d queries, from cache)\\n", address, queries);
    return 0;
}
`,
        handmade: `#include <stdio.h>

/* 兩個字串是不是一樣：一個字元一個字元比 */
int same(const char *a, const char *b) {
    int i = 0;
    while (a[i] != '\\0' && a[i] == b[i]) i++;
    return a[i] == b[i];
}

/* 從右邊數過來第 count 個點的後面那一段：count = 1 拿到 tw，count = 2 拿到 example.tw */
const char *suffix(const char *name, int count) {
    int end = 0;
    while (name[end] != '\\0') end++;
    for (int i = end - 1; i >= 0; i--) {
        if (name[i] == '.' && --count == 0) return name + i + 1;
    }
    return name;
}

/* 三台伺服器各管一個名字，各有一個答案 */
const char *ask_root(const char *top) { return same(top, "tw") ? "tw-server" : NULL; }
const char *ask_tw(const char *domain) { return same(domain, "example.tw") ? "example-server" : NULL; }
const char *ask_example(const char *name) { return same(name, "shop.example.tw") ? "203.0.113.5" : NULL; }

const char *cached_name = NULL, *cached_address = NULL;

/* 查一個名字，queries 記下對外問了幾次 */
const char *resolve(const char *name, int *queries) {
    *queries = 0;
    if (cached_name != NULL && same(cached_name, name)) return cached_address;  /* 快取裡有 */

    ask_root(suffix(name, 1));    (*queries)++;
    ask_tw(suffix(name, 2));      (*queries)++;
    const char *address = ask_example(name);  (*queries)++;

    cached_name = name;
    cached_address = address;
    return address;
}

int main(void) {
    int queries;
    const char *address = resolve("shop.example.tw", &queries);
    printf("shop.example.tw -> %s (%d queries)\\n", address, queries);
    address = resolve("shop.example.tw", &queries);
    printf("shop.example.tw -> %s (%d queries, from cache)\\n", address, queries);
    return 0;
}
`,
      },
      cpp: {
        builtin: `#include <iostream>
#include <map>
#include <string>

// 三台伺服器各有一張表：負責的名字、交出去的答案（下一台是誰，或最後的 IP 位址）
std::map<std::string, std::string> root_zone = {{"tw", "tw-server"}};
std::map<std::string, std::string> tw_zone = {{"example.tw", "example-server"}};
std::map<std::string, std::string> example_zone = {{"shop.example.tw", "203.0.113.5"}};
std::map<std::string, std::string> cache;

// 查一個名字，queries 記下對外問了幾次
std::string resolve(const std::string &name, int &queries) {
    queries = 0;
    if (cache.count(name)) return cache[name];  // 快取裡有，直接回答

    // 用 rfind 從右邊找點：先拿到 tw，再拿到 example.tw
    std::string top = name.substr(name.rfind('.') + 1);
    std::string domain = name.substr(name.find('.') + 1);
    root_zone.at(top);
    tw_zone.at(domain);
    std::string address = example_zone.at(name);
    queries = 3;

    cache[name] = address;
    return address;
}

int main() {
    int queries;
    std::string address = resolve("shop.example.tw", queries);
    std::cout << "shop.example.tw -> " << address << " (" << queries << " queries)\\n";
    address = resolve("shop.example.tw", queries);
    std::cout << "shop.example.tw -> " << address << " (" << queries << " queries, from cache)\\n";
}
`,
        handmade: `#include <iostream>
#include <string>
#include <vector>

// 一筆紀錄：名字、答案。不用 map，一張表就是一排紀錄，從頭找到尾
struct Record { std::string name, answer; };

std::string ask(const std::vector<Record> &zone, const std::string &name) {
    for (const Record &record : zone) {
        if (record.name == name) return record.answer;
    }
    return "";
}

// 從右邊數過來第 count 個點的後面那一段：count = 1 拿到 tw，count = 2 拿到 example.tw
std::string suffix(const std::string &name, int count) {
    for (int i = static_cast<int>(name.size()) - 1; i >= 0; i--) {
        if (name[i] == '.' && --count == 0) return name.substr(i + 1);
    }
    return name;
}

std::vector<Record> root_zone = {{"tw", "tw-server"}};
std::vector<Record> tw_zone = {{"example.tw", "example-server"}};
std::vector<Record> example_zone = {{"shop.example.tw", "203.0.113.5"}};
std::vector<Record> cache;

// 查一個名字，queries 記下對外問了幾次
std::string resolve(const std::string &name, int &queries) {
    queries = 0;
    std::string cached = ask(cache, name);
    if (!cached.empty()) return cached;  // 快取裡有，直接回答

    ask(root_zone, suffix(name, 1));  queries++;
    ask(tw_zone, suffix(name, 2));    queries++;
    std::string address = ask(example_zone, name);  queries++;

    cache.push_back({name, address});
    return address;
}

int main() {
    int queries;
    std::string address = resolve("shop.example.tw", queries);
    std::cout << "shop.example.tw -> " << address << " (" << queries << " queries)\\n";
    address = resolve("shop.example.tw", queries);
    std::cout << "shop.example.tw -> " << address << " (" << queries << " queries, from cache)\\n";
}
`,
      },
      java: {
        builtin: `import java.util.HashMap;
import java.util.Map;

public class Main {
    // 三台伺服器各有一張表：負責的名字、交出去的答案（下一台是誰，或最後的 IP 位址）
    static Map<String, String> rootZone = Map.of("tw", "tw-server");
    static Map<String, String> twZone = Map.of("example.tw", "example-server");
    static Map<String, String> exampleZone = Map.of("shop.example.tw", "203.0.113.5");
    static Map<String, String> cache = new HashMap<>();
    static int queries;  // 最近一次查詢對外問了幾次

    static String resolve(String name) {
        queries = 0;
        if (cache.containsKey(name)) return cache.get(name);  // 快取裡有，直接回答

        // 用 lastIndexOf 從右邊找點：先拿到 tw，再拿到 example.tw
        String top = name.substring(name.lastIndexOf('.') + 1);
        String domain = name.substring(name.indexOf('.') + 1);
        rootZone.get(top);
        twZone.get(domain);
        String address = exampleZone.get(name);
        queries = 3;

        cache.put(name, address);
        return address;
    }

    public static void main(String[] args) {
        String address = resolve("shop.example.tw");
        System.out.println("shop.example.tw -> " + address + " (" + queries + " queries)");
        address = resolve("shop.example.tw");
        System.out.println("shop.example.tw -> " + address + " (" + queries + " queries, from cache)");
    }
}
`,
        handmade: `public class Main {
    // 不用 Map：一張表是兩個一樣長的陣列，名字和答案放在同一個位置，從頭找到尾
    static String ask(String[] names, String[] answers, String name) {
        for (int i = 0; i < names.length; i++) {
            if (names[i].equals(name)) return answers[i];
        }
        return null;
    }

    // 從右邊數過來第 count 個點的後面那一段：count = 1 拿到 tw，count = 2 拿到 example.tw
    static String suffix(String name, int count) {
        for (int i = name.length() - 1; i >= 0; i--) {
            if (name.charAt(i) == '.' && --count == 0) return name.substring(i + 1);
        }
        return name;
    }

    static String cachedName = null, cachedAddress = null;
    static int queries;  // 最近一次查詢對外問了幾次

    static String resolve(String name) {
        queries = 0;
        if (name.equals(cachedName)) return cachedAddress;  // 快取裡有，直接回答

        ask(new String[] {"tw"}, new String[] {"tw-server"}, suffix(name, 1));
        queries++;
        ask(new String[] {"example.tw"}, new String[] {"example-server"}, suffix(name, 2));
        queries++;
        String address = ask(new String[] {"shop.example.tw"}, new String[] {"203.0.113.5"}, name);
        queries++;

        cachedName = name;
        cachedAddress = address;
        return address;
    }

    public static void main(String[] args) {
        String address = resolve("shop.example.tw");
        System.out.println("shop.example.tw -> " + address + " (" + queries + " queries)");
        address = resolve("shop.example.tw");
        System.out.println("shop.example.tw -> " + address + " (" + queries + " queries, from cache)");
    }
}
`,
      },
      python: {
        builtin: `# 三台伺服器各有一張表：負責的名字、交出去的答案（下一台是誰，或最後的 IP 位址）
root_zone = {"tw": "tw-server"}
tw_zone = {"example.tw": "example-server"}
example_zone = {"shop.example.tw": "203.0.113.5"}
cache = {}


def resolve(name):
    """查一個名字，回傳 (位址, 對外問了幾次)"""
    if name in cache:
        return cache[name], 0  # 快取裡有，直接回答

    # 用 split 照點切開，從右邊拼回 tw 和 example.tw
    labels = name.split(".")
    top = labels[-1]
    domain = ".".join(labels[-2:])
    root_zone[top]
    tw_zone[domain]
    address = example_zone[name]

    cache[name] = address
    return address, 3


address, queries = resolve("shop.example.tw")
print(f"shop.example.tw -> {address} ({queries} queries)")
address, queries = resolve("shop.example.tw")
print(f"shop.example.tw -> {address} ({queries} queries, from cache)")
`,
        handmade: `def ask(zone, name):
    """不用字典：一張表是一排 (名字, 答案)，從頭找到尾"""
    for record_name, answer in zone:
        if record_name == name:
            return answer
    return None


def suffix(name, count):
    """從右邊數過來第 count 個點的後面那一段：count = 1 拿到 tw，count = 2 拿到 example.tw"""
    for i in range(len(name) - 1, -1, -1):
        if name[i] == ".":
            count -= 1
            if count == 0:
                return name[i + 1:]
    return name


root_zone = [("tw", "tw-server")]
tw_zone = [("example.tw", "example-server")]
example_zone = [("shop.example.tw", "203.0.113.5")]
cache = []


def resolve(name):
    """查一個名字，回傳 (位址, 對外問了幾次)"""
    cached = ask(cache, name)
    if cached is not None:
        return cached, 0  # 快取裡有，直接回答

    queries = 0
    ask(root_zone, suffix(name, 1))
    queries += 1
    ask(tw_zone, suffix(name, 2))
    queries += 1
    address = ask(example_zone, name)
    queries += 1

    cache.append((name, address))
    return address, queries


address, queries = resolve("shop.example.tw")
print(f"shop.example.tw -> {address} ({queries} queries)")
address, queries = resolve("shop.example.tw")
print(f"shop.example.tw -> {address} ({queries} queries, from cache)")
`,
      },
      output: 'shop.example.tw -> 203.0.113.5 (3 queries)\nshop.example.tw -> 203.0.113.5 (0 queries, from cache)',
    },
    tryit: [
      { prompt: '你的網站搬到新的主機，IP 位址換了。要讓訪客照樣用原本的網址連到新主機，該改哪裡？',
        options: ['請每位訪客改自己電腦裡的 hosts 檔', '改你的網域的權威伺服器上那一筆紀錄', '請根伺服器把你的網站更新成新位址', '換一個新的網域名稱'],
        answer: 1,
        why: ['這就是「每台電腦各存一張表」的做法，訪客有幾個就要改幾台，DNS 就是為了不用這樣做才出現的。', '名字對位址的紀錄放在負責這個網域的權威伺服器上。改這一筆，之後解析器重問就會拿到新的位址。', '根伺服器只記每個頂級網域歸誰管，沒有你的網站的位址。', '名字沒有問題，問題是它對到的位址舊了。換名字反而讓訪客找不到你。'] },
      { prompt: '第一次查 shop.example.tw（解析器的快取是空的），解析器要對外問幾台伺服器？',
        options: ['1 台', '2 台', '3 台', '4 台'],
        answer: 2,
        why: ['只問一台的話，那一台得知道全世界所有的名字。', '少算了一層。', '根伺服器、.tw 的伺服器、example.tw 的權威伺服器，一共三台。', '瀏覽器問解析器那一次不算對外問；解析器自己問的是三台。'] },
      { prompt: '你把紀錄改成新的 IP 位址，TTL 是一小時。改完十分鐘，朋友說他還是連到舊的主機。最可能的原因是？',
        options: ['你改錯了', '他用的解析器還留著舊的答案，還沒過期', '根伺服器還沒更新', 'DNS 一天只更新一次'],
        answer: 1,
        why: ['有可能，但先看時間：才過十分鐘，TTL 是一小時，舊答案還在有效期內是正常的。', '解析器拿到答案後會留到 TTL 過期，這段時間內有人問都是回舊的。最多等一小時它就會重問。', '根伺服器不記個別網站的位址，這筆紀錄跟它無關。', '沒有這種規定。多久會看到新的答案，看的是那筆紀錄的 TTL。'] },
    ],
    // 沙盒：瀏覽器已經問了解析器，快取是空的。讀者替解析器決定接下來問誰：要照根、.tw、example.tw 的順序，因為下一台在哪裡是上一台告訴它的。問完之後「再查一次」直接從快取回答；「快取過期」清掉快取、從頭來
    sandbox: {
      hint: `瀏覽器問了解析器 ${NAME} 的位址，解析器的快取是空的。你來替它決定：接下來該先問哪一台？`,
      ops: [{ op: 'root', label: '問根伺服器' }, { op: 'tld', label: '問 .tw' }, { op: 'auth', label: '問 example.tw' }, { op: 'again', label: '再查一次' }, { op: 'expire', label: '快取過期' }],
      errors: {
        tooEarly: '解析器還不知道這一台在哪裡。下一台的位址，是上一層的伺服器告訴它的，所以要從上面一層一層問下來。',
        already: '這一台問過了，它已經說了下一步該去問誰。',
        finished: '這一趟問完了。按「再查一次」看快取，或按「快取過期」從頭來。',
        notYet: '還沒問到答案，快取裡是空的。先替解析器把三台問完。',
        empty: '快取本來就是空的。',
      },
      init() { return { step: 1, cached: false, hit: false, last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        if (op === 'again') return s.cached ? { ...s, hit: true, last: { op }, error: null } : fail('notYet');
        if (op === 'expire') return s.cached ? { step: 1, cached: false, hit: false, last: { op }, error: null } : fail('empty');
        if (s.step === DONE) return fail('finished');
        const at = STEPS.findIndex(step => step.to === op);   // 這一台是第幾步問的（從 0 數）
        if (at > s.step) return fail('tooEarly');
        if (at < s.step) return fail('already');
        const step = op === 'auth' ? DONE : s.step + 1;        // 問到權威伺服器就有答案，解析器接著回給瀏覽器
        return { step, cached: step === DONE, hit: false, last: { op }, error: null };
      },
      label(op, s) {
        if (op === 'again') return `再查一次：解析器的快取裡有 ${NAME}，直接回 ${ADDRESS}\n這一次對外問了 0 台伺服器`;
        if (op === 'expire') return 'TTL 到了，解析器把這筆答案丟掉\n下次有人問，要重新一層一層問';
        const asked = STEPS.find(step => step.to === op);
        if (op !== 'auth') return `${asked.says}\n${asked.reply}`;
        const back = STEPS[DONE - 1];
        return `${asked.says}\n${asked.reply}\n${back.says}，${back.reply}（對外一共問了 ${outsideQueries(DONE)} 台）`;
      },
    },
    // 左邊是瀏覽器和解析器，右邊由上到下是根、.tw、權威三台伺服器；這一步的箭頭畫粗，問過的伺服器上淡色、正在問的上黃色；下面是解析器的快取
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 222, BOX_W = 84, BOX_H = 32;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const AT = { browser: [14, 130], resolver: [118, 80], root: [222, 20], tld: [222, 80], auth: [222, 140] };
      const NAMES = { browser: '瀏覽器', resolver: '解析器', root: '根伺服器', tld: '.tw', auth: 'example.tw' };
      const current = s.hit ? { from: 'resolver', to: 'browser' } : s.step > 0 ? STEPS[s.step - 1] : null;
      const asked = new Set(STEPS.slice(0, s.step).map(step => step.to));
      for (const [who, [x, y]] of Object.entries(AT)) {
        const active = current && (current.to === who || (current.from === who && who !== 'resolver'));
        const fill = active ? NEW : who === 'resolver' || who === 'browser' || asked.has(who) ? FILL : '#ffffff';
        svg.append(rc.rectangle(x, y, BOX_W, BOX_H, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fill, fillStyle: 'solid', seed: 440 + x + y }));
        svgText(svg, x + BOX_W / 2, y + BOX_H / 2 + 1, NAMES[who], 12);
      }
      if (current) {
        const centre = (who) => [AT[who][0] + BOX_W / 2, AT[who][1] + BOX_H / 2];
        const [x1, y1] = centre(current.from), [x2, y2] = centre(current.to);
        // 箭頭從方框的邊出發、停在方框的邊：水平距離扣掉半個方框
        const len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, pad = BOX_W / 2 / Math.max(Math.abs(ux), 0.01);
        const cut = Math.min(pad, len / 2 - 6), from = [x1 + ux * cut, y1 + uy * cut], to = [x2 - ux * cut, y2 - uy * cut];
        svg.append(rc.line(from[0], from[1], to[0], to[1], { stroke: INK, strokeWidth: 2.2, roughness: 0.7, seed: 460 }));
        const wing = (side) => [to[0] - ux * 9 + side * -uy * 4.5, to[1] - uy * 9 + side * ux * 4.5];
        svg.append(rc.polygon([to, wing(1), wing(-1)], { stroke: INK, fill: INK, fillStyle: 'solid', roughness: 0.4, seed: 461 }));
      }
      svgText(svg, W / 2, 190, s.cached ? `解析器的快取：${NAME} → ${ADDRESS}` : '解析器的快取：空的', 12);
      svgText(svg, W / 2, H - 10, '黃色：這一步在跟誰說話', 11);
      return svg;
    },
  };
  // 測試拿它對步驟和次數
  page.steps = { STEPS, outsideQueries };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('network', 'dns', page);
})(typeof window !== 'undefined' ? window : globalThis);
