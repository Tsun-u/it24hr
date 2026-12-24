// classroom/intro/room_to_chip.js — 計算機概論小教室的故事頁「從一整間到一片晶片」：真空管、電晶體、積體電路，每一步換掉的是什麼麻煩（寫法見 classroom-handout skill）
(function (root) {
  const page = {
    layout: 'story',
    analogy: '1946 年，美國公布了一台電腦：三十噸重，佔滿一個大房間。今天的電腦可以放進口袋，還能連續陪你一整天。它是怎麼變小的？當年的人第一個想換掉的，又是裡面的什麼東西？',
    guess: {
      prompt: '那台三十噸的電腦叫 ENIAC，裡面有將近 18,000 支真空管。照顧它的人，最常要處理哪一種麻煩？',
      options: ['有一支真空管壞了，要把它找出來換掉', '螢幕太小，字看不清楚', '硬碟滿了，要刪掉一些檔案', '網路斷了，資料傳不出去'],
      goal: '電腦每變小一次，都是有人受不了某個麻煩，動手把它換掉。這一頁跟著三個麻煩走：會壞的零件、接不完的線、分散在好幾片上的處理器。',
      answer: 0,
      why: [
        '平均一兩天就會壞一支，得從將近 18,000 支裡面找出來。後來維修的人練到 15 分鐘就能修好。',
        '它沒有螢幕。算出來的數字，是靠一排一排的小燈泡亮起來給人看的。',
        '它沒有硬碟。換一個題目，要重新接線、重新設定開關，常常要花好幾天。',
        '那時候還沒有網路。這台機器就自己一台，待在大學的房間裡算。',
      ],
    },
    story: [
      {
        when: '1946 年', title: '一個房間那麼大的計算機',
        text: '第二次世界大戰時，美國陸軍要替大砲算射表，也就是告訴士兵角度怎麼調的表，人手怎麼算都來不及。賓州大學的莫奇利（John Mauchly）和艾克特（J. Presper Eckert）決定不靠齒輪，全部用電來算，做出了 ENIAC。1946 年 2 月對外公布時，新聞稿說它佔了 30 乘 50 英尺的房間，重 30 噸，以前要算好幾年的題目，它幾個小時就能算完。它靠的是真空管：一種玻璃管子，可以當作開關，讓電通過或擋下來。', cite: ['eniac_pr', 'almanac'],
      },
      {
        when: '1946 到 1955 年', title: '一兩天就壞一支',
        text: '麻煩也出在真空管。它會發熱、會燒壞，平均一兩天就壞一支。ENIAC 裡有將近 18,000 支長得差不多的管子，壞的是哪一支？維修的人越練越熟，最後 15 分鐘就能修好一次。可是你想想看，要做一台更厲害的電腦，管子得更多，壞得也就更勤。', cite: ['eniac_chm'],
      },
      {
        when: '1947 年 12 月', title: '一份聖誕禮物',
        text: '同一個時候，替美國的電話公司做研究的貝爾實驗室，也在煩惱真空管：電話系統要靠它，它卻不太可靠。巴丁（John Bardeen）和布拉頓（Walter Brattain）把兩個靠得很近的金接點壓在一小塊叫做鍺的材料上面，發現它一樣能控制電流，還能把訊號放大，而且不需要那根玻璃管。12 月 23 日他們展示給主管看，同組的夏克利（William Shockley）說這是「一份很棒的聖誕禮物」。它後來取名叫電晶體。三個人在 1956 年一起拿到諾貝爾物理學獎。', cite: ['transistor', 'nobel56'],
      },
      {
        when: '1958 年 9 月', title: '零件變小了，換成線接不完',
        text: '電晶體小，也比真空管可靠，電腦就越做越複雜，一台要用上好幾千顆。新的麻煩來了：這幾千顆要怎麼用線接在一起？基爾比（Jack Kilby）那一年剛換工作到美國的電子公司德州儀器，因為只有這家公司答應讓他幾乎整天研究怎麼把零件縮小。9 月 12 日，他做出一個電路，電晶體、電容、電阻全部用同一種半導體材料做成，不再是各自買來的零件。這就是積體電路的開始。', cite: ['tinn', 'kilby_chm', 'kilby'],
      },
      {
        when: '1959 到 1960 年', title: '把線印上去',
        text: '不過基爾比的那一塊，零件之間還是用細細的金線一條一條接的，沒辦法大量生產。隔年，諾伊斯（Robert Noyce）想到另一個做法。他在一家才成立兩年、叫快捷半導體的公司工作，用的材料是矽。他的點子是：在矽的表面留一層絕緣的膜，再把鋁做成的線路直接鋪在上面，零件和線一次做好。1960 年 5 月，他的同事做出了第一批可以用的成品。兩家公司為專利打了好多年官司，今天兩個人都被當成積體電路的發明人。', cite: ['noyce_chm', 'fairchild', 'noyce_patent'],
      },
      {
        when: '1965 到 1971 年', title: '越塞越多，塞進一整個處理器',
        text: '線不用一條一條接，就可以一直往上加。1965 年，諾伊斯的同事摩爾（Gordon Moore）把前幾年的數字畫成一條線，大膽猜十年後一片晶片放得下 65,000 個零件。十年後回頭看，還真的做到了。1968 年，摩爾和諾伊斯一起創辦了英特爾。三年後，這家公司幫一家日本的計算機公司做晶片，把處理器整個放進一片，叫 4004，裡面有 2,300 顆電晶體。在那之前，設計的人還在想辦法把處理器塞進少少的幾片裡。', cite: ['moore', 'intel', 'busicom', 'cpu'],
      },
      {
        when: '今天', title: '你手上的那一片',
        text: '2024 年 Apple 公布了一款用在平板電腦上的晶片 M4，裡面有 280 億顆電晶體。如果還是用真空管，照 ENIAC 一個大房間放 18,000 支來算，要一百五十多萬個房間才放得下。它現在就在一塊你一隻手拿得起來的平板裡。', cite: ['m4', 'eniac_pr'],
      },
    ],
    traps: [
      { wrong: '電腦變小，是因為工程師一直把同一種零件做得更小', right: '中間換過好幾次做法。真空管換成電晶體，是換一種零件；電晶體變成積體電路，是連零件帶線一起做在同一塊材料上。' },
      { wrong: '積體電路是一個人發明的', right: '基爾比先把整個電路做在同一塊材料上，諾伊斯解決了怎麼把線一起做上去、可以大量生產。兩個人各自做的，現在都被稱為發明人。', cite: ['noyce_chm'] },
      { wrong: '摩爾定律是一條物理定律', right: '它是摩爾看著前幾年的數字畫出來的預測。1975 年他自己也修正過，把每年加倍改成每兩年加倍。', cite: ['moore'] },
      { wrong: 'CPU 和晶片是同一件事', right: '晶片是做東西的方法，把電路做在一小片矽上。處理器可以做成晶片，記憶體、控制充電的電路也可以。', see: 'build_pc' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '真空管換成電晶體之後，零件耐用多了。可是到了 1950 年代後期，工程師又被另一件事卡住，電腦很難再做得更複雜。是哪一件事？',
        options: ['電晶體比真空管更容易燒壞', '幾千顆電晶體之間的線，要一條一條接', '房間不夠大，放不下電晶體', '沒有人會寫程式'],
        answer: 1,
        why: [
          '剛好相反，電晶體比真空管可靠，所以才用得上好幾千顆。',
          '零件變小、變耐用，數量就跟著變多，零件之間的線也跟著暴增。解決了一個麻煩，下一個麻煩才會冒出來，積體電路就是為了它出現的。',
          '電晶體比真空管小很多，地方反而空出來了。',
          '那時候已經有人專門在寫程式。卡住的是硬體怎麼接起來。',
        ],
      },
      {
        prompt: '基爾比 1958 年的電路，和諾伊斯 1959 年的做法，差別在哪裡？',
        options: ['一個用真空管，一個用電晶體', '一個還要用細金線接零件，一個把線直接做在表面上', '一個可以上網，一個不行', '一個是美國做的，一個是日本做的'],
        answer: 1,
        why: [
          '兩個都沒有用真空管。',
          '零件都在同一塊材料上，但基爾比的線還要另外接。諾伊斯把鋁線路鋪在絕緣膜上，零件和線一起完成，才有辦法大量生產。',
          '那時候還沒有網路。',
          '兩個人都在美國工作，分別在德州儀器和快捷半導體。',
        ],
      },
      {
        prompt: '下面哪一個，最像「積體電路」解決麻煩的方式？',
        options: ['把每一塊積木做得更硬，不容易摔壞', '把房子的水管和電線在蓋牆的時候一起做進去，不用蓋好再一條一條拉', '多請幾個人一起接線', '把線換成不同顏色，比較好認'],
        answer: 1,
        why: [
          '這比較像用電晶體換掉真空管：零件更耐用，但還是一個一個分開的。',
          '重點是零件和線一次做好，省掉事後一條一條接的功夫，也少了很多接錯的機會。',
          '人多接得快一點，可是線還是那麼多，電腦越複雜就越接不完。',
          '比較不會接錯，但一條都沒有少。',
        ],
      },
    ],
    summary: '電腦變小，靠的是一次又一次換掉當時最麻煩的東西：會燒壞的真空管換成電晶體，接不完的線跟著零件一起做進晶片，分散在好幾片上的處理器收成一片。下次看到新產品說它「更小、更省電」，你可以多問一句：它這次換掉的是什麼麻煩？',
    sources: [
      { id: 'eniac_pr', title: '美國陸軍部 1946 年公布 ENIAC 的新聞稿（史密森尼學會收藏）', url: 'https://americanhistory.si.edu/comphist/pr1.pdf' },
      { id: 'eniac_chm', title: '電腦歷史博物館：ENIAC', url: 'https://www.computerhistory.org/revolution/birth-of-the-computer/4/78' },
      { id: 'almanac', title: '賓州大學 Almanac：ENIAC 的故事（小燈泡的由來）', url: 'https://almanac.upenn.edu/archive/v42/n18/eniac.html' },
      { id: 'transistor', title: '電腦歷史博物館 The Silicon Engine：1947 年，電晶體', url: 'https://www.computerhistory.org/siliconengine/invention-of-the-point-contact-transistor/' },
      { id: 'tinn', title: 'Hong-Hong Tinn 的博士論文，康乃爾大學，2012 年：真空管和電晶體電腦的可靠度', url: 'https://ecommons.cornell.edu/server/api/core/bitstreams/21e2a256-6baf-40e1-9df9-e52982740880/content' },
      { id: 'nobel56', title: '諾貝爾獎官網：1956 年物理學獎', url: 'https://www.nobelprize.org/prizes/physics/1956/summary/' },
      { id: 'kilby', title: '諾貝爾獎官網：基爾比自傳', url: 'https://www.nobelprize.org/prizes/physics/2000/kilby/biographical/' },
      { id: 'kilby_chm', title: '電腦歷史博物館 The Silicon Engine：1958 年，基爾比的電路', url: 'https://www.computerhistory.org/siliconengine/all-semiconductor-solid-circuit-is-demonstrated/' },
      { id: 'noyce_chm', title: '電腦歷史博物館 The Silicon Engine：1959 年，諾伊斯的專利', url: 'https://www.computerhistory.org/siliconengine/practical-monolithic-integrated-circuit-concept-patented/' },
      { id: 'fairchild', title: '電腦歷史博物館：快捷半導體六十週年', url: 'https://www.computerhistory.org/atchm/fairchild-semiconductor-the-60th-anniversary-of-a-silicon-valley-legend/' },
      { id: 'noyce_patent', title: '諾伊斯的專利原文（US 2,981,877）', url: 'https://patents.google.com/patent/US2981877A/en' },
      { id: 'moore', title: '電腦歷史博物館 The Silicon Engine：1965 年，摩爾的預測', url: 'https://www.computerhistory.org/siliconengine/moores-law-predicts-the-future-of-integrated-circuits/' },
      { id: 'cpu', title: '電腦歷史博物館 The Silicon Engine：1971 年，微處理器', url: 'https://www.computerhistory.org/siliconengine/microprocessor-integrates-cpu-function-onto-a-single-chip/' },
      { id: 'intel', title: '電腦歷史博物館：摩爾和諾伊斯創辦英特爾', url: 'https://www.computerhistory.org/profile/gordon-moore/' },
      { id: 'busicom', title: '電腦歷史博物館：英特爾 4004 和 Busicom 計算機', url: 'https://www.computerhistory.org/revolution/digital-logic/12/285' },
      { id: 'm4', title: 'Apple 新聞稿：M4 晶片（2024 年）', url: 'https://www.apple.com/newsroom/2024/05/apple-introduces-m4-chip/' },
    ],
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'room_to_chip', page);
})(typeof window !== 'undefined' ? window : globalThis);
