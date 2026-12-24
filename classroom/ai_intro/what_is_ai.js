// classroom/ai_intro/what_is_ai.js — 人工智慧概論小教室「什麼算是人工智慧」這一頁：講義內容、拿三把尺量六樣東西的沙盒（寫法見 classroom-handout skill）
// 查證日期就是 notice.updated，來源列在 sources
(function (root) {
  // 三把尺和六樣東西；yes 是照每一把尺量出來的結果，why 是沙盒量完那句說明
  const RULERS = ['要動腦', '像人', '會學'];
  const THINGS = [
    { name: '定時開關', yes: [false, false, false], why: '時間到就通電，三把尺都量不到。' },
    { name: '計算機', yes: [true, false, false], why: '人來算 37 × 48 要動腦，可是很少有人說計算機有智慧。' },
    { name: '導航找路', yes: [true, false, false], why: '跟計算機量出來一樣，它卻是從人工智慧研究裡長出來的。' },
    { name: '擋垃圾信', yes: [true, false, true], why: '沒有人會把它當成人，但它會從你標過的信裡學。' },
    { name: 'ELIZA', yes: [true, true, false], why: '聊起來像人，規則卻是一條一條寫好的，不會學。' },
    { name: '寫文章的模型', yes: [true, true, true], why: '三把尺都量得到。但它像人，不代表它跟人一樣懂。' },
  ];

  const page = {
    notice: { text: '什麼算是人工智慧，大家的看法和法律的寫法都還在變。這一頁的內容僅供參考，要引用的時候，請自己再找一次最新的資料。', updated: '2026-12-25' },
    definition: '人工智慧（artificial intelligence，AI）是讓機器做出一些事，這些事如果是人做的，我們會說他有在動腦。',
    analogy: '你打字跟一支程式聊天。你說「你好像討厭我」，它回「你為什麼覺得我討厭你？」。你覺得它好像懂你。後來看到它的做法：把你那句話裡的「你」和「我」對調，前面加上「為什麼覺得」。現在呢？它還算是人工智慧嗎？',
    review: [
      '先不要查定義，憑感覺回答：會算 37 × 48 的計算機、幫你找路的導航、替你擋垃圾信的信箱、會跟你聊天的程式，哪幾個算是人工智慧？把答案記在心裡。',
      '再問自己一句：剛才你是怎麼決定的？是看這件事難不難、看它像不像人，還是看你知不知道它怎麼做到的？換一個理由，答案可能就不一樣了。',
      { quote: '同一樣東西算不算人工智慧，要看你拿哪一把尺去量。' },
    ],
    summary: '知道它只是把「你」和「我」對調之後，它做的事一點都沒變，變的是你手上的尺。人工智慧從一開始就沒有一條大家都同意的界線，所以下次聽到「這也叫 AI？」或「這個有 AI」，先問一句：你說的是哪一種算？問清楚了，才知道兩個人是不是在講同一件事。',
    frames: ['next', 'next', 'next', 'next', 'next', 'next'],
    uses: [
      { text: '地圖找路：有一種找路的方法叫 A* 搜尋，1968 年由美國史丹佛研究所的「人工智慧小組」發表，現在規劃行車路線和電玩裡的角色走路都用得到。', cite: ['astar', 'chm_shakey'] },
      { text: '擋垃圾信：1998 年有一篇教電腦從例子學會認垃圾信的論文，發表在人工智慧學會辦的研討會上。', cite: ['spam'] },
      { text: '認手寫的郵遞區號：1987 年的國際人工智慧會議上，有論文專門研究怎麼讓電腦看懂信封上的手寫數字。', cite: ['zip'] },
      { text: '對著手機說話打字：1970 年代，美國國防部出錢做了五年的「聽懂人說話」研究，論文的第一個關鍵字就是人工智慧。', cite: ['hearsay'] },
    ],
    concept: [
      { text: '第一把尺：像不像人。1950 年，英國數學家圖靈（Alan Turing）想回答「機器會思考嗎」，卻覺得「思考」這個詞太模糊，怎麼吵都不會有結果。他換了一個問法：隔著打字對話，你猜得出另一頭是人還是機器嗎？這個遊戲後來叫圖靈測試（Turing test，也譯作杜林測試）。', cite: ['turing'] },
      { text: '第二把尺：人來做要不要動腦。1955 年，美國達特茅斯學院的麥卡錫（John McCarthy）和三位研究者寫了一份計畫書，想找十個人用一個暑假研究這件事，標題就用了「人工智慧」，這是目前所知最早的正式使用。他們的說法是：讓機器做出一些行為，換成人來做，會被說是有智慧的。', cite: ['dartmouth'] },
      { text: '用第二把尺，計算機也算。可是沒有人這樣叫它，因為我們太習慣了。開頭那支聊天程式叫 ELIZA，1966 年由麻省理工學院的維森鮑姆（Joseph Weizenbaum）發表。他在論文開頭就寫到這種現象：程式的做法一被講清楚，看的人就會想「這我也寫得出來」，把它從「有智慧」的架子，搬到放小玩意的架子上。後來的人把這個現象叫做 AI 效應（AI effect）。', cite: ['eliza', 'tesler'] },
      '第三把尺：會不會從資料裡學。今天很多人說的 AI 是這一種：沒有人把規則寫進去，是程式看了很多例子，自己調整出來的。照這把尺，導航和 ELIZA 都不算，雖然它們都出自人工智慧的研究。',
      { text: '課本也沒有只選一把尺。很多大學用的教科書《人工智慧：現代方法》，把歷來的定義排成四格：像人一樣思考、像人一樣行動、合理地思考、合理地行動。這門課跟著它走最後一格：看清楚現在的情況，選一個最能達成目標的做法。', cite: ['aima'] },
      { text: '法律沒辦法說「看情況」，一定要寫下一種。台灣 2026 年 1 月公布的《人工智慧基本法》，把它寫成能自己運行的系統：接收輸入，經過機器學習和演算法，產生預測、內容、建議或決策，影響真實或虛擬的環境。連這種定義也會改：由多個國家組成的經濟合作暨發展組織（OECD），2023 年把「內容」加進定義，因為會寫文章、畫圖的模型出現了。', cite: ['law_tw', 'oecd'] },
    ],
    traps: [
      { wrong: '會自己動的機器就是人工智慧', right: '定時開關也會自己動，但它只看時間，不用判斷。通常要像是做了判斷或選擇，我們才會考慮叫它人工智慧。' },
      { wrong: '人工智慧是這幾年才有的東西', right: '這個名字 1955 年就寫在計畫書上了。這幾年變的是它做得到的事，和我們會拿來叫它的那把尺。', cite: ['dartmouth'] },
      { wrong: '人工智慧一定要會學習', right: '會學習只是其中一種做法。找路、下棋、照規則推理，都是這個領域的一部分，後面幾頁會一個一個看到。' },
      { wrong: '騙過三成的人，就通過圖靈測試', right: '圖靈寫的是預測：他猜五十年後，一般人聊五分鐘，猜對的機會不會超過七成。他沒有把這個數字訂成及格線。', cite: ['turing'] },
      { wrong: '強人工智慧就是什麼都會，弱人工智慧只會做一件事', right: '這兩個詞來自美國哲學家瑟爾（John Searle）1980 年的論文，分的不是能力大小：強人工智慧主張寫對程式的電腦真的有心智，弱人工智慧只把電腦當成研究心智的好工具。', cite: ['searle'] },
    ],
    tryit: [
      { prompt: '開頭你替幾樣東西憑感覺打過分數。現在換一台販賣機：它不會說話，但會記住每個時段賣掉什麼，自己調整下次補貨的數量。拿三把尺（人來做要動腦、像人、會從資料學）量，結果是？', extends: 'review',
        options: ['三把都不算', '只有「要動腦」算', '「要動腦」和「會學」算，「像人」不算', '三把都算'],
        answer: 2,
        why: ['補多少貨，換成人來做要看紀錄、要判斷，至少有一把量得到。', '少看了一件事：它會照賣掉的紀錄改自己的做法，那就是從資料裡學。', '決定補貨量要動腦，做法又會跟著紀錄改；它不會說話，也沒有人會把它當成人。', '它沒有跟人互動，拿「像人」這把尺量不到。'] },
      { prompt: '哪一種做法最接近圖靈想出來的那個遊戲？',
        options: ['比誰的數學題算得快', '隔著打字聊天，猜對方是人還是機器', '檢查程式碼裡有沒有會學習的部分', '請專家替機器的智商打分數'],
        answer: 1,
        why: ['算得快是計算機的長處，圖靈想避開的就是「什麼叫思考」這種吵不完的標準。', '看不到對方、只看對話，靠互動來判斷，就是這個遊戲的重點。', '圖靈只看表現，不看裡面怎麼做。', '這又回到要先說清楚什麼是智慧，正是他想繞過去的問題。'] },
      { prompt: '小時候覺得相機會自己找到人臉很神奇，現在只覺得「這不就是手機的功能嗎」。這最像這一頁講的哪一件事？',
        options: ['圖靈測試', 'AI 效應', '弱人工智慧', '從資料裡學'],
        answer: 1,
        why: ['沒有人在猜它是人還是機器。', '它做的事沒變，習慣了、知道怎麼做到了，就不再把它放在「有智慧」的架子上。', '弱人工智慧是把電腦當成研究心智的工具，跟習不習慣沒有關係。', '找人臉的確常用從資料學的方法，但這題問的是你的感覺為什麼變了。'] },
    ],
    extra: [
      { text: '期待太高的時候，也會跌得很重。1973 年，英國的科學研究委員會公開了一份委託調查的報告，說這個領域沒有一處做出當初答應的那種重大影響。之後將近十年，英國的學界和出錢的單位都對它失去信心。1980 年代後期，許多做人工智慧的公司也因為兌現不了承諾而倒下。這種沒有人願意出錢的時期，叫做人工智慧寒冬（AI winter）。', cite: ['lighthill', 'aima'] },
      { text: '下棋一直是大家最愛拿來試的題目。1997 年 5 月，IBM 的電腦深藍（Deep Blue）用 3.5 比 2.5，贏了當時的西洋棋世界冠軍卡斯帕洛夫（Garry Kasparov）。它前一年也贏過其中一局，但那次整場比賽輸了。', cite: ['ibm'] },
      '準備考試的人可以這樣對：高中資訊科技課綱的「資料探勘與機器學習的基本概念」，在「從例子學」那一頁；經濟部 iPAS「AI 應用規劃師」初級的人工智慧概念、機器學習、生成式 AI，分別在這一頁、「從例子學」和「生成式人工智慧在哪裡」。大學課程會教的搜尋、對弈、限制滿足和推理，是中間那八頁。',
    ],
    sources: [
      { id: 'astar', title: '哈特、尼爾森、拉斐爾：A* 搜尋的論文，1968 年（史丹佛大學，英文）', url: 'https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/PublishedPapers/astar.pdf' },
      { id: 'chm_shakey', title: '機器人 Shakey 與 A* 後來的用途（美國電腦歷史博物館，英文）', url: 'https://www.computerhistory.org/revolution/artificial-intelligence-robotics/13/289' },
      { id: 'spam', title: '用貝氏方法過濾垃圾信的論文，1998 年（人工智慧學會，英文）', url: 'https://aaai.org/papers/055-ws98-05-009/' },
      { id: 'zip', title: '辨識手寫郵遞區號的論文，1987 年（國際人工智慧聯合會議，英文）', url: 'https://www.ijcai.org/Proceedings/87-2/Papers/060.pdf' },
      { id: 'hearsay', title: 'Hearsay-II 語音理解系統的論文，1980 年（英文）', url: 'https://mas.cs.umass.edu/Documents/Erman_Hearsay80.pdf' },
      { id: 'turing', title: '圖靈：〈計算機器與智慧〉，1950 年（全文轉錄，英文）', url: 'https://courses.cs.umbc.edu/471/papers/turing.pdf' },
      { id: 'dartmouth', title: '達特茅斯暑期人工智慧研究計畫書，1955 年（麥卡錫的史丹佛大學網頁，英文）', url: 'https://www-formal.stanford.edu/jmc/history/dartmouth/dartmouth.html' },
      { id: 'eliza', title: '維森鮑姆：ELIZA 的論文，1966 年（史丹佛大學課程網頁，英文）', url: 'https://web.stanford.edu/class/cs124/p36-weizenabaum.pdf' },
      { id: 'tesler', title: 'AI 效應的說法從哪裡來（電腦科學家特斯勒的個人網站，英文）', url: 'https://www.nomodes.com/larry-tesler-consulting/adages-and-coinages' },
      { id: 'aima', title: '羅素與諾維格：《人工智慧：現代方法》第三版試閱（英文）', url: 'https://api.pageplace.de/preview/DT0400.9781292153971_A27091185/preview-9781292153971_A27091185.pdf' },
      { id: 'law_tw', title: '人工智慧基本法第 3 條（全國法規資料庫，2026 年 12 月查）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=H0160093' },
      { id: 'oecd', title: '人工智慧系統定義的更新說明（經濟合作暨發展組織，英文）', url: 'https://www.oecd.org/content/dam/oecd/en/publications/reports/2024/03/explanatory-memorandum-on-the-updated-oecd-definition-of-an-ai-system_3c815e51/623da898-en.pdf' },
      { id: 'searle', title: '瑟爾：〈心智、大腦與程式〉，1980 年（英文）', url: 'https://home.csulb.edu/~cwallis/382/readings/482/searle.minds.brains.programs.bbs.1980.pdf' },
      { id: 'lighthill', title: '萊特希爾報告與它的影響（奇爾頓電腦歷史網站，英文）', url: 'https://www.chilton-computing.org.uk/inf/literature/reports/lighthill_report/overview.htm' },
      { id: 'ibm', title: '深藍（IBM 官方歷史，英文）', url: 'https://www.ibm.com/history/deep-blue' },
    ],
    // 沙盒：「量下一樣」把三把尺一次量在下一樣東西上；「換一把尺」只看一欄，數有幾樣算
    sandbox: {
      ops: [{ op: 'next', label: '量下一樣' }, { op: 'ruler', label: '換一把尺' }],
      hint: '按「量下一樣」之前，先猜猜看三把尺會怎麼說。',
      errors: {
        done: '六樣都量完了。按「換一把尺」，看同一排東西換一把尺會剩下幾樣。',
        early: '先把六樣東西都量完，再來換尺。',
      },
      init() { return { step: 0, ruler: null, last: null, error: null }; },
      apply(s, op) {
        const all = s.step === THINGS.length;
        if (op === 'next') return all ? { ...s, last: { op }, error: 'done' } : { step: s.step + 1, ruler: null, last: { op }, error: null };
        if (!all) return { ...s, last: { op }, error: 'early' };
        return { ...s, ruler: s.ruler === null ? 0 : (s.ruler + 1) % RULERS.length, last: { op }, error: null };
      },
      label(op, s) {
        if (op === 'next') { const t = THINGS[s.step - 1]; return `${t.name}：量到 ${t.yes.filter(Boolean).length} 把\n${t.why}`; }
        const names = THINGS.filter(t => t.yes[s.ruler]).map(t => t.name);
        return `只看「${RULERS[s.ruler]}」：六樣裡有 ${names.length} 樣算\n${names.join('、')}`;
      },
    },
    // 一張表：每列一樣東西、每欄一把尺；量過的才填，這一步量的那一列（或正在看的那一欄）上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const NAME = 116, COL = 64, ROW = 34, W = NAME + COL * 3 + 8, H = ROW * 7 + 8;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      RULERS.forEach((name, c) => {
        svg.append(rc.rectangle(4 + NAME + c * COL, 4, COL, ROW, { ...line, fill: s.ruler === c ? NEW : '#ffffff', seed: 500 + c }));
        svgText(svg, 4 + NAME + (c + 0.5) * COL, 4 + ROW / 2, name, 13);
      });
      THINGS.forEach((t, r) => {
        const y = 4 + (r + 1) * ROW, measured = r < s.step, now = s.ruler === null && r === s.step - 1;
        svg.append(rc.rectangle(4, y, NAME, ROW, { ...line, fill: now ? NEW : '#ffffff', seed: 510 + r }));
        svgText(svg, 4 + NAME / 2, y + ROW / 2, t.name, 13);
        t.yes.forEach((yes, c) => {
          const lit = s.ruler === null ? now : s.ruler === c;
          svg.append(rc.rectangle(4 + NAME + c * COL, y, COL, ROW, { ...line, fill: measured && yes ? (lit ? NEW : FILL) : '#ffffff', seed: 520 + r * 3 + c }));
          svgText(svg, 4 + NAME + (c + 0.5) * COL, y + ROW / 2, !measured ? '？' : yes ? '算' : '不算', 13);
        });
      });
      return svg;
    },
  };
  page.table = { RULERS, THINGS };   // 測試拿它對表格
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'what_is_ai', page);
})(typeof window !== 'undefined' ? window : globalThis);
