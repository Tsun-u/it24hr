// csie.js — CSIE 課程：四區（程式與演算法、電腦系統、數學、人工智慧）的課程清單，加上講義頁的開頭（把靜態的內文換成互動版）。
// 網址：csie/index.html 課程目錄、csie/<課>/index.html 一門課、csie/<課>/<頁>.html 一頁講義（classroom-static.js 產生）；
// 舊網址 csie.html#<課>/<頁>（結算卡的印章、分享出去的連結）轉到新網址
(function (root) {
  // 課程分成四區，目錄頁照這個順序排
  const GROUPS = [
    { id: 'coding', name: '程式與演算法' },
    { id: 'systems', name: '電腦系統' },
    { id: 'math', name: '數學' },
    { id: 'ai', name: '人工智慧' },
  ];
  // 每門課屬於哪一區（group）；ready 的課有小教室可以讀，其他的在目錄上標籌備中。同一區裡照這裡的順序排
  const COURSES = [
    { id: 'programming', group: 'coding', name: 'APCS 程式設計', note: '資料型態、條件與迴圈、函式、遞迴、陣列：考 APCS、讀資料結構之前的第一門課。每頁有一行一行跑的程式追蹤器、C／C++／Java／Python 四種語言的程式和試試看。', ready: true },
    { id: 'ds', group: 'coding', name: '資料結構', note: '陣列、鏈結串列、堆疊、佇列、樹、圖；附錄是雜湊、搜尋、排序、互斥集合和 Big-O；進階篇是堆積、字典樹、AVL 樹、紅黑樹、B 樹和圖的經典問題。每頁有圖解、可以按的沙盒和四種語言的程式。', ready: true },
    { id: 'algorithms', group: 'coding', name: '演算法', note: '前綴和、雙指標、二分搜尋答案、回溯、分治、貪婪、動態規劃：APCS 實作中高級的解題方法。跟 APCS 程式設計一樣，每頁有程式追蹤器、四種語言的程式和試試看。進階篇是研究所考試的範圍：主定理、排序的下界、攤銷分析、KMP、網路流、NP 完全。', ready: true },
    { id: 'co', group: 'systems', name: '計算機組織', note: '2 的補數、浮點數、指令、管線、快取：程式最後怎麼在硬體上跑。每頁有圖解、可以按的沙盒和 C／C++／Java／Python 四種語言的程式。', ready: true },
    { id: 'os', group: 'systems', name: '作業系統', note: '行程、執行緒、CPU 排程、競爭條件、死結、記憶體分頁：電腦怎麼同時做好多件事。每頁有圖解、可以按的沙盒和 C／C++／Java／Python 四種語言的程式。', ready: true },
    { id: 'network', group: 'systems', name: '計算機網路', note: '網址打下去到畫面出來，中間經過哪些站：封包、IP、TCP、DNS、HTTP。' },
    { id: 'database', group: 'systems', name: '資料庫', note: '資料怎麼存才查得快又不會亂：資料表、SQL、正規化、索引、交易。' },
    { id: 'discrete', group: 'math', name: '離散數學', note: '命題與證明、數學歸納法、集合與關係、排列組合、鴿籠原理、遞迴關係、一筆畫：寫程式的人為什麼要學這種不用算數字的數學。每頁有圖解、可以按的沙盒、例題和試試看。', ready: true },
    { id: 'linear', group: 'math', name: '線性代數', note: '向量、矩陣、線性變換、行列式、特徵值：一格一格的數字怎麼搬動整張平面。每頁有準確的座標圖、可以拖的箭頭、例題和試試看。', ready: true },
    { id: 'calculus', group: 'math', name: '微積分', note: '變化有多快、累積了多少：極限、微分、積分，還有機器學習用得到的梯度。' },
    { id: 'probability', group: 'math', name: '機率統計', note: '不確定的事怎麼算：機率、條件機率、期望值、常見的分布、估計與檢定。' },
    { id: 'ai_intro', group: 'ai', name: '人工智慧概論', note: '電腦怎麼「想辦法」：搜尋、推理、學習，人工智慧這個領域的全貌。' },
    { id: 'data_mining', group: 'ai', name: '資料探勘', note: '從一大堆資料裡找出規律：分群、關聯規則、分類、異常偵測。' },
    { id: 'machine_learning', group: 'ai', name: '機器學習', note: '讓電腦從例子裡自己學會：迴歸、分類、神經網路，怎麼訓練、怎麼知道學得好不好。' },
    { id: 'generative_ai', group: 'ai', name: '生成式人工智慧', note: '會寫字、會畫圖的模型怎麼運作：語言模型、Transformer、擴散模型。' },
  ];
  // 目錄頁用：每一區和它底下的課
  const grouped = () => GROUPS.map(g => ({ ...g, courses: COURSES.filter(c => c.group === g.id) }));
  const parseHash = (hash) => { const [course = '', page = ''] = hash.replace(/^#/, '').split('/'); return { course, page }; };
  const course = (id) => COURSES.find(c => c.id === id) || null;
  // 舊網址的 hash 要轉去哪（相對網站根目錄）：開了的課才有自己的頁，其他回課程目錄
  function legacyTarget(hash) {
    const { course: id, page } = parseHash(hash);
    if (!course(id)?.ready) return 'csie/index.html';
    return `csie/${id}/${page || 'index'}.html`;
  }
  // 講義頁的網址是哪門課哪一頁；不是講義頁回 null
  function parsePath(pathname) {
    const m = pathname.match(/\/csie\/([^/]+)\/([^/]+)\.html$/);
    return m && m[2] !== 'index' ? { course: m[1], page: m[2] } : null;
  }

  function boot() {
    const here = parsePath(location.pathname);
    if (here) root.ClassroomView.render(document.querySelector('.cr-body'), here);
    else location.replace(legacyTarget(location.hash));
  }

  const api = { COURSES, GROUPS, grouped, parseHash, course, legacyTarget, parsePath };
  if (typeof module !== 'undefined') module.exports = api;
  else { root.Csie = api; boot(); }
})(typeof window !== 'undefined' ? window : globalThis);
