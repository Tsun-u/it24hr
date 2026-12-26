// 由 node scripts/build-changelog.js 從 git log 產生，不要手改
(function (root) {
  const CHANGELOG = [
  {
    "hash": "d4493e1",
    "date": "2026-12-26",
    "subject": "計算機概論「按下網址之後」連到 DNS 和 HTTP（#23）"
  },
  {
    "hash": "b456cc8",
    "date": "2026-12-26",
    "subject": "計算機網路：分層與封裝、HTTP 兩頁補上複習段與試試看"
  },
  {
    "hash": "0fa5e72",
    "date": "2026-12-26",
    "subject": "CSIE 課程：計算機網路基礎篇補上 MAC 位址與區域網路、錯誤偵測、HTTPS 與 TLS"
  },
  {
    "hash": "f20274b",
    "date": "2026-12-25",
    "subject": "小教室：常見誤解的引用編號跟在正解的句子後面"
  },
  {
    "hash": "e0d36cf",
    "date": "2026-12-25",
    "subject": "小教室：內文在句尾換行；計算機網路新增「路由」"
  },
  {
    "hash": "1ff2b6c",
    "date": "2026-12-25",
    "subject": "CSIE 課程：數位素養十五頁上線"
  },
  {
    "hash": "0b7bb87",
    "date": "2026-12-25",
    "subject": "CSIE 課程：計算機網路開放前七頁"
  },
  {
    "hash": "d55a205",
    "date": "2026-12-25",
    "subject": "CSIE 課程：資料探勘十三頁上線；課程目錄頁可以放「想再深入」"
  },
  {
    "hash": "1222d07",
    "date": "2026-12-25",
    "subject": "小教室：三頁太長的算式拆成兩步，手機上不再橫向捲動"
  },
  {
    "hash": "e6e8b4c",
    "date": "2026-12-25",
    "subject": "CSIE 課程：機率統計十三頁上線；離散數學的按按看補上開場提示"
  },
  {
    "hash": "17cdba0",
    "date": "2026-12-25",
    "subject": "CSIE 課程：人工智慧概論新增「為什麼要發展AI？」；按按看改成讀者親手做那一頁教的事"
  },
  {
    "hash": "02b31d6",
    "date": "2026-12-25",
    "subject": "CSIE 課程：資訊安全二十二頁上線"
  },
  {
    "hash": "303ce3f",
    "date": "2026-12-25",
    "subject": "小教室：手機上的章節選單改成上一頁、目錄、下一頁"
  },
  {
    "hash": "20c3dc9",
    "date": "2026-12-25",
    "subject": "可以拖的圖下面固定留一行提示"
  },
  {
    "hash": "bec2f4a",
    "date": "2026-12-25",
    "subject": "CSIE 課程：微積分十頁、人工智慧概論十五頁上線"
  },
  {
    "hash": "315fa70",
    "date": "2026-12-25",
    "subject": "CSIE 課程開設計算機概論小教室（十五頁）"
  },
  {
    "hash": "7311670",
    "date": "2026-12-25",
    "subject": "CSIE 課程目錄多了「從這裡開始」，再列出四門籌備中的新課"
  },
  {
    "hash": "17c0123",
    "date": "2026-12-25",
    "subject": "CSIE 課程分成四區，八門新課先列為籌備中"
  },
  {
    "hash": "7ad20eb",
    "date": "2026-12-25",
    "subject": "CSIE 課程開設線性代數小教室（十一頁）"
  },
  {
    "hash": "c0f3495",
    "date": "2026-12-25",
    "subject": "CSIE 課程開設離散數學小教室（十二頁）"
  },
  {
    "hash": "e28945e",
    "date": "2026-12-24",
    "subject": "正式上班第四關「清官難斷家務事」上線：一家三廠的成衣公司，第二階段換你接手"
  },
  {
    "hash": "d72cbba",
    "date": "2026-12-22",
    "subject": "CSIE 課程開設計算機組織小教室（八頁）"
  },
  {
    "hash": "dc0d6bf",
    "date": "2026-12-08",
    "subject": "CSIE 課程開設作業系統小教室（八頁），演算法進階篇九頁上線"
  },
  {
    "hash": "3463b58",
    "date": "2026-11-10",
    "subject": "演算法基礎篇提到經典應用的地方連到那一頁"
  },
  {
    "hash": "466ce7c",
    "date": "2026-11-10",
    "subject": "演算法小教室的經典應用：背包問題"
  },
  {
    "hash": "d5a7abb",
    "date": "2026-11-10",
    "subject": "演算法小教室的經典應用：霍夫曼編碼"
  },
  {
    "hash": "5f0b4b1",
    "date": "2026-11-10",
    "subject": "演算法小教室的經典應用：逆序數對"
  },
  {
    "hash": "587f7c6",
    "date": "2026-11-10",
    "subject": "演算法小教室的經典應用：八皇后"
  },
  {
    "hash": "4f78fd7",
    "date": "2026-11-10",
    "subject": "演算法小教室的經典應用：滑動視窗"
  },
  {
    "hash": "0da5f7c",
    "date": "2026-11-10",
    "subject": "演算法小教室的經典應用：積分影像"
  },
  {
    "hash": "c5a49e6",
    "date": "2026-11-10",
    "subject": "演算法小教室的目錄多一組「經典應用」"
  },
  {
    "hash": "6d1fa1b",
    "date": "2026-11-10",
    "subject": "新增開發團隊頁，首頁與認識軟體工程各加一個入口"
  },
  {
    "hash": "42e72bd",
    "date": "2026-11-10",
    "subject": "分治法的課外補充加上遞迴版的合併排序"
  },
  {
    "hash": "686c91f",
    "date": "2026-11-10",
    "subject": "演算法小教室：二分搜尋答案"
  },
  {
    "hash": "f5ceaa9",
    "date": "2026-11-10",
    "subject": "演算法小教室：貪婪法"
  },
  {
    "hash": "323fd77",
    "date": "2026-11-10",
    "subject": "演算法小教室：分治法"
  },
  {
    "hash": "5ffddfd",
    "date": "2026-11-10",
    "subject": "演算法小教室：回溯"
  },
  {
    "hash": "72e022e",
    "date": "2026-11-10",
    "subject": "講義內文翻到別頁的連結開新分頁；常見誤解的正解可以接連結"
  },
  {
    "hash": "fbfc2b6",
    "date": "2026-11-09",
    "subject": "迴圈、輸入與輸出、運算式的課外補充加上範例程式"
  },
  {
    "hash": "ec04388",
    "date": "2026-11-09",
    "subject": "程式設計小教室附錄：傳值與傳參考"
  },
  {
    "hash": "0ded111",
    "date": "2026-11-09",
    "subject": "演算法小教室：雙指標"
  },
  {
    "hash": "a713b13",
    "date": "2026-11-09",
    "subject": "條件判斷的課外補充加上 switch／match 的範例程式"
  },
  {
    "hash": "45bc941",
    "date": "2026-11-09",
    "subject": "演算法小教室：前綴和"
  },
  {
    "hash": "dd040a2",
    "date": "2026-11-09",
    "subject": "演算法目錄：前綴和、雙指標拆成兩頁，回溯的標題拿掉暴力枚舉"
  },
  {
    "hash": "5bd0ac5",
    "date": "2026-11-09",
    "subject": "Add Search Console site verification tag"
  },
  {
    "hash": "96117c6",
    "date": "2026-11-09",
    "subject": "changelog: date entries by commit date"
  },
  {
    "hash": "055c017",
    "date": "2026-11-09",
    "subject": "重產 CSIE 課程頁：底部連結改連 csie/index.html"
  },
  {
    "hash": "4dc8ea9",
    "date": "2026-11-09",
    "subject": "SEO: point CSIE links, canonical and sitemap at the csie/ pages"
  },
  {
    "hash": "8198db5",
    "date": "2026-11-09",
    "subject": "CSIE 課程每一頁有自己的網址，內文預先寫進 HTML"
  },
  {
    "hash": "4224b58",
    "date": "2026-11-09",
    "subject": "演算法小教室開課：第一頁動態規劃"
  },
  {
    "hash": "ab8fe7d",
    "date": "2026-11-09",
    "subject": "函式頁的 Java 程式改用 camelCase：isPrime、addOne"
  },
  {
    "hash": "4fc40cf",
    "date": "2026-11-09",
    "subject": "SEO: generate static content pages and sitemap from existing data"
  },
  {
    "hash": "bf41ece",
    "date": "2026-11-09",
    "subject": "SEO basics: descriptions, Open Graph, canonical, JSON-LD; noindex the card review page"
  },
  {
    "hash": "5e35b83",
    "date": "2026-11-09",
    "subject": "day1: SA follows up on the QC evening line"
  },
  {
    "hash": "f84710d",
    "date": "2026-11-09",
    "subject": "day1: reword QC's evening schedule line"
  },
  {
    "hash": "b571375",
    "date": "2026-11-09",
    "subject": "SA leaves at 19:30 on her own clock and says so in the team group"
  },
  {
    "hash": "f95414d",
    "date": "2026-11-09",
    "subject": "QC works overtime on her own clock; settlement pre-judges pending QC"
  },
  {
    "hash": "a8f7c47",
    "date": "2026-11-09",
    "subject": "fate: spell out the paywall meaning of the reading-card secret item"
  },
  {
    "hash": "f85900a",
    "date": "2026-11-09",
    "subject": "第三關：合婚分享部署後，下班到家雅雯轉述、結算卡多「社群引流」"
  },
  {
    "hash": "f89d4ed",
    "date": "2026-11-09",
    "subject": "第三關：合婚結果分享到社群改成加分項"
  },
  {
    "hash": "93ea8df",
    "date": "2026-11-09",
    "subject": "第三關：會議開場說明事務所是瀞玄開的"
  },
  {
    "hash": "01effa7",
    "date": "2026-11-09",
    "subject": "預約會議「要不要做優惠價」改由瀞玄回答"
  },
  {
    "hash": "8482007",
    "date": "2026-11-09",
    "subject": "需求會議的回答標對說話人"
  },
  {
    "hash": "4e226bb",
    "date": "2026-11-08",
    "subject": "第三關結算卡的縮圖改畫網站首頁"
  },
  {
    "hash": "47b6a7d",
    "date": "2026-11-08",
    "subject": "正式上班第三關「心領神會」上線：三位命理老師合開一個網站"
  },
  {
    "hash": "990eec6",
    "date": "2026-11-08",
    "subject": "APCS 程式設計小教室上線：變數、運算式、輸入與輸出、條件判斷、迴圈、陣列、字串、函式、遞迴、自訂資料型態"
  },
  {
    "hash": "6a347cc",
    "date": "2026-11-08",
    "subject": "資料結構小教室進階篇上線：堆積、字典樹、AVL 樹、紅黑樹、B 樹、拓樸排序、最短路徑、最小生成樹，附錄多了互斥集合"
  },
  {
    "hash": "c3e16d5",
    "date": "2026-11-07",
    "subject": "前端設計改名「前端程式」、併進開發選單；文件寫到的會帶進前端程式；第二關 AI 會照時代出錯"
  },
  {
    "hash": "43991d7",
    "date": "2026-11-07",
    "subject": "第二關：整理需求、需求討論寫到的，開發計畫和規格照著帶進來"
  },
  {
    "hash": "2f989e1",
    "date": "2026-11-07",
    "subject": "加班請假：需求會議三句都能問，請假改成選日期、幾點到幾點；小事件池各關獨立"
  },
  {
    "hash": "0f35fde",
    "date": "2026-11-06",
    "subject": "正式上班第二關「最美的風景」上線：替源裕水產做一套自己的 ERP"
  },
  {
    "hash": "fabf009",
    "date": "2026-11-04",
    "subject": "結算分享圖：成就名稱太長不再壓到說明"
  },
  {
    "hash": "3f14da4",
    "date": "2026-11-04",
    "subject": "正式上班開放：新人訓練結業後就能玩第一關「IT 的模糊邊界」"
  },
  {
    "hash": "6e285ae",
    "date": "2026-11-03",
    "subject": "介面換上手繪外框、桌上的紙改成手寫字，新人手冊章節頁籤固定在上方；正式上班繼續施工（還沒開放）"
  },
  {
    "hash": "b1c9ac6",
    "date": "2026-11-03",
    "subject": "第三天群組訊息換了新的回覆選項；正式上班開始施工（還沒開放）"
  },
  {
    "hash": "9c77854",
    "date": "2026-11-02",
    "subject": "加上網站圖示"
  },
  {
    "hash": "2d12b8b",
    "date": "2026-11-02",
    "subject": "首頁加上版號和更新履歷"
  },
  {
    "hash": "fd24e62",
    "date": "2026-11-02",
    "subject": "第三天：平行宇宙結局"
  },
  {
    "hash": "9a8cc9b",
    "date": "2026-11-02",
    "subject": "IT 圖鑑：桌腳加長，落在人腳前方"
  },
  {
    "hash": "1c848a9",
    "date": "2026-11-02",
    "subject": "認識軟體工程：前兩章對調，先走一次再認識 SDLC"
  },
  {
    "hash": "1aa23e3",
    "date": "2026-11-02",
    "subject": "IT 圖鑑：四個大類各加一張插圖"
  },
  {
    "hash": "f417c7c",
    "date": "2026-11-02",
    "subject": "認識軟體工程：開場的問題改成點開看說明"
  },
  {
    "hash": "6ef5660",
    "date": "2026-11-01",
    "subject": "認識軟體工程：各站的標籤改得更清楚"
  },
  {
    "hash": "2cedae9",
    "date": "2026-11-01",
    "subject": "新增認識軟體工程頁"
  },
  {
    "hash": "b16312d",
    "date": "2026-11-01",
    "subject": "第三天：客戶回饋開成新卡，舊卡掛成參考文件"
  },
  {
    "hash": "debcc73",
    "date": "2026-11-01",
    "subject": "小教室：常見誤解改成誤解一行、正解一行"
  },
  {
    "hash": "2634dfd",
    "date": "2026-11-01",
    "subject": "新人手冊加入 RA 詞條"
  },
  {
    "hash": "7ed0bfd",
    "date": "2026-11-01",
    "subject": "結算卡的按鈕改成回選玩法"
  },
  {
    "hash": "0144be5",
    "date": "2026-11-01",
    "subject": "LIME 泡泡保留句號，只拿掉整句外面的引號"
  },
  {
    "hash": "3f9aca6",
    "date": "2026-11-01",
    "subject": "LIME 泡泡拿掉整句外面的引號"
  },
  {
    "hash": "85e679e",
    "date": "2026-11-01",
    "subject": "修正 POC 部署分數算出 NaN"
  },
  {
    "hash": "c5ca56c",
    "date": "2026-11-01",
    "subject": "自己開卡的需求單位是提需求的人，三機找碴的原因選單移到裝置外"
  },
  {
    "hash": "cc3f066",
    "date": "2026-11-01",
    "subject": "還原存檔時不清掉目前的進度，會蓋掉時先確認"
  },
  {
    "hash": "64d9402",
    "date": "2026-11-01",
    "subject": "暫停時開著的視窗可以捲動閱讀，操作照舊擋住"
  },
  {
    "hash": "15d0ea0",
    "date": "2026-11-01",
    "subject": "存檔備份面板的四個圖示加上文字說明"
  },
  {
    "hash": "626e453",
    "date": "2026-11-01",
    "subject": "存檔備份加圖示，手機上底部連結維持一行"
  },
  {
    "hash": "d0ad8c7",
    "date": "2026-11-01",
    "subject": "首頁底部加 GitHub 和 Donate 連結"
  },
  {
    "hash": "5bb76a4",
    "date": "2026-11-01",
    "subject": "識別證記住上一次填的姓名、性別、職稱和頭像"
  },
  {
    "hash": "d401460",
    "date": "2026-11-01",
    "subject": "桌上多一張 HTTP 對照表，手機版文件子選單用短名"
  },
  {
    "hash": "fbab0ef",
    "date": "2026-10-31",
    "subject": "暫停時不能操作，只能按暫停鈕回來"
  },
  {
    "hash": "4cf8835",
    "date": "2026-10-31",
    "subject": "三天的提示都停到做完，逃生鈕改叫「略過此提示」"
  },
  {
    "hash": "353b3e6",
    "date": "2026-10-31",
    "subject": "第一天照提示做時時鐘停到完成，提示多一顆「已完成」"
  },
  {
    "hash": "85d1375",
    "date": "2026-10-31",
    "subject": "卡片子選單展開時箭頭換方向"
  },
  {
    "hash": "7500d13",
    "date": "2026-10-31",
    "subject": "手機便條可以收成一行，未完成的卡從訊息打開時不捲到底"
  },
  {
    "hash": "185d532",
    "date": "2026-10-31",
    "subject": "LIME 訊息可以直接打開講到的卡片，手機工作列不再蓋住視窗"
  },
  {
    "hash": "1ab410b",
    "date": "2026-10-31",
    "subject": "手機：桌面捷徑放不下就換行，工作列可以左右滑"
  },
  {
    "hash": "70d0770",
    "date": "2026-10-31",
    "subject": "手機：按下視窗不重建工作列，回訊息要選了才送得出去"
  },
  {
    "hash": "066ce3a",
    "date": "2026-10-31",
    "subject": "雲端按鈕只在登記過的網域顯示"
  },
  {
    "hash": "222bcbc",
    "date": "2026-10-31",
    "subject": "三天總結算的分享圖加上同事評語"
  },
  {
    "hash": "66168da",
    "date": "2026-10-31",
    "subject": "存檔備份：匯出、匯入、Google 雲端"
  },
  {
    "hash": "14c4852",
    "date": "2026-10-31",
    "subject": "估時的實際：不交 QC 的卡算到結案"
  },
  {
    "hash": "4cfdf7a",
    "date": "2026-10-31",
    "subject": "IT24hr：軟體工程師的一天"
  }
];
  if (typeof module !== 'undefined') module.exports = CHANGELOG;
  else root.CHANGELOG = CHANGELOG;
})(typeof window !== 'undefined' ? window : globalThis);
