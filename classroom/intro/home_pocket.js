// classroom/intro/home_pocket.js — 計算機概論小教室「走進家裡和口袋」這一頁：故事頁，每一句史實都在頁尾的資料來源裡（寫法見 classroom-handout skill）
(function (root) {
  const page = {
    layout: 'story',
    analogy: '1953 年，IBM 的一種電腦，一個月的租金要一萬兩千到一萬八千美元。他們帶著計畫書，跑了大約二十家「可能用得到」的公司去問。現在，你口袋裡就有一台。到底是誰先想到，普通人也會想要一台電腦？',
    guess: {
      prompt: '1975 年 1 月，一本美國的電子雜誌寫：「家家戶戶都有電腦的時代來了！」不到 400 美元就買得到。你猜，寄到家裡的會是什麼？',
      options: ['一台接上電就能玩遊戲的主機', '一箱零件，要自己焊起來', '一張會員卡，可以去電腦中心使用', '一台有螢幕、有鍵盤的桌上型電腦'],
      goal: '東西做得出來，跟大家想要它，是兩回事。這個故事的每一段，都有人替電腦找到一個新的理由。',
      answer: 1,
      why: [
        '它沒有附螢幕，只有正面的一排小燈會亮，離接上電就能玩還很遠。',
        '它是套件，箱子裡是電路板和零件，要自己動手組裝和焊接。',
        '雜誌賣的是可以放在自己家裡的電腦，不是去別人那裡用。',
        '組好之後，正面是一排開關和小燈。螢幕和鍵盤要另外想辦法。',
      ],
    },
    story: [
      {
        when: '1972 年', title: '草地上的兩個小孩',
        text: '做影印機出名的全錄公司，有一位研究員叫艾倫・凱伊。他寫了一篇論文，開頭像一篇小說：兩個九歲的小孩趴在公園的草地上，用兩台連在一起的電腦打太空戰。他把這種電腦叫 DynaBook，要像筆記本一樣帶著走，價錢不能比電視機貴，目標是 500 美元。他還想到，螢幕可以占滿整個表面，鍵盤直接畫在螢幕上。他自己也說，這篇應該當科幻小說來讀，因為有幾樣關鍵的零件，當時還沒有。想像有了，東西呢？', cite: ['kay', 'xerox'],
      },
      {
        when: '1975 年 1 月', title: '雜誌封面上的一箱零件',
        text: '《大眾電子》雜誌的封面故事，介紹一台叫 Altair 8800 的電腦：「家家戶戶都有電腦的時代，這個科幻作家最愛的題材，終於來了！」整套不到 400 美元，跟一台彩色電視差不多。它的記憶體只有 256 個位元組，連這一段話都裝不下，買回去還得自己焊。可是幾個星期之內，訂單就把那家小公司淹沒了。搶著買的，是一群本來就愛自己動手做的玩家。只是組好之後，它能拿來做什麼？', cite: ['altair', 'chm1975'],
      },
      {
        when: '1975 到 1976 年', title: '一群人聚在一起，猜它能做什麼',
        text: '加州的玩家組了一個社團，叫自製電腦俱樂部。創辦人之一的佛瑞德・摩爾，在第一期只有一頁的社刊上寫：「我預期家用電腦會有各種意想不到的用法，大部分現在都還沒有人想到。」會員史蒂夫・沃茲尼克帶來自己做的電腦給大家看，那就是第一代的蘋果電腦，後來由他的朋友賈伯斯負責賣。不過它一樣只是一塊電路板，電源、鍵盤和螢幕都要自己接。對不會焊接的人來說，門還是關著的。', cite: ['homebrew', 'chm1976'],
      },
      {
        when: '1977 年', title: '打開箱子就能用',
        text: '這一年，門打開了。Apple II 把電路、鍵盤和電源都裝進同一個外殼，接上電視就能用。電子材料連鎖店賣的 TRS-80 連螢幕都附好，說明書寫給完全不懂的人看。店家原本估計第一年賣三千台，結果第一個月就賣了一萬台。電腦總算進了家門。可是對大多數人來說，那個問題還在：買回家之後，到底要拿它做什麼？', cite: ['chm1977'],
      },
      {
        when: '1978 到 1979 年', title: '一個學生在教室裡發呆',
        text: '丹・布里克林在哈佛念商學院，坐在教室裡做白日夢：要是我的計算機能像滑鼠一樣推來推去，把幾個數字圈起來就自動加總，該有多好。那年夏天，他在騎腳踏車的時候決定把它做出來。1979 年，他和朋友推出 VisiCalc：一張畫在螢幕上的表格，改掉一個數字，其他相關的數字就跟著重算。用紙筆做的話，得擦掉從頭再算。後來有人頒獎給它，理由是：它是一個值得讓人為它買一台個人電腦的程式。', cite: ['bricklin', 'visicalc'],
      },
      {
        when: '1981 到 1984 年', title: '不愛電腦的人，也開始想要',
        text: '一向只做公司生意的 IBM，也在 1981 年推出個人電腦，起價 1,565 美元，一開始就附上 VisiCalc。它想讓一般人也覺得電腦跟自己有關，廣告就找來一個大家都認得的角色：默片時代的喜劇大師卓別林演過的小人物，戴圓頂帽、穿一雙過大的鞋。在 1936 年的老電影《摩登時代》裡，他是工廠的工人，被輸送帶追著跑；到了廣告裡，他當上小老闆，工作一樣從輸送帶上湧過來。這次電腦搬了進來，慌張的配樂換成華爾滋，一切又有了秩序。《時代》雜誌每年會選一位「年度風雲人物」，有一年選的不是人，是電腦。但那時候用電腦，大多還是得打字下指令。1984 年，蘋果的麥金塔電腦把看得到的圖形放上螢幕，用滑鼠指一指、點一點就好。要會用電腦，不必再先學會它的語言。', cite: ['ibm_pc', 'modern_times', 'chaplin', 'text_ui', 'chm1984'],
      },
      {
        when: '2007 年 1 月', title: '草地上的那台電腦',
        text: '蘋果發表 iPhone，新聞稿說它把三樣東西合成一樣：手機、有觸控螢幕的 iPod（蘋果的隨身音樂播放器），和一台上網的機器。它靠一大片觸控螢幕操作，鍵盤要用的時候才出現，畫在螢幕上。最便宜的一款，在美國賣 499 美元。還記得 1972 年那篇「科幻小說」嗎？整面的螢幕、畫出來的鍵盤、500 美元。三十五年的物價差很多，兩個數字不能直接比，但是艾倫・凱伊想像的那台電腦，真的可以帶到草地上了。', cite: ['iphone', 'ipod', 'kay'],
      },
    ],
    traps: [
      { wrong: 'IBM 的老闆說過，全世界只需要五台電腦', right: 'IBM 自己查過，認為這是誤傳。比較接近的是 1953 年的股東會：他們原本預期某一款電腦會接到五張訂單，結果帶回來十八張。', cite: ['ibm_faq'] },
      { wrong: '有一位電腦公司的老闆說：「沒有理由讓任何人在家裡放一台電腦」', right: '這句話常被掛在迪吉多創辦人歐森的名下。目前找得到的根據，是一位離職員工幾年後的回憶，查不到當時的紀錄，原話是不是這樣沒有人能確定。', cite: ['olsen'] },
      { wrong: '只要電腦夠便宜，大家自然就會買', right: '便宜讓人買得起，還要有想用的理由。1979 年的 VisiCalc 就是一個理由：當時有人稱讚它，值得讓人為它買一台電腦。', cite: ['visicalc'] },
      { wrong: '智慧型手機是突然發明出來的', right: '整面螢幕、畫在螢幕上的鍵盤，1972 年就有人寫在論文裡。等到零件跟得上，已經過了三十多年。', cite: ['kay'], see: 'room_to_chip' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '換你來賣電腦。1979 年，一位開店的老闆不會焊接，也不玩電動，每個月都要用紙筆重算帳目。你帶一台 Apple II 去，示範什麼最可能讓他想買？',
        options: ['它可以自己拆開來改裝', '雜誌說每個家庭都會有一台', '它的記憶體有多大', '改掉表格裡的一個數字，總額馬上跟著變'],
        answer: 3,
        why: [
          '這是玩家在意的事。這位老闆連焊接都不會。',
          '別人有，不等於他需要。',
          '數字再大，他也不知道跟自己的帳目有什麼關係。',
          '他每個月都在擦掉重算，這一幕正好解決他的麻煩。找到這個人在煩什麼，東西才有理由走進他的生活。',
        ],
      },
      {
        prompt: '下面哪一個改變，讓「不會自己組裝的人」也能買電腦？',
        options: ['1975 年，Altair 8800 登上雜誌封面', '1976 年，第一代蘋果電腦在俱樂部亮相', '1977 年，Apple II 和 TRS-80 組好才賣', '1953 年，IBM 出租電腦給公司'],
        answer: 2,
        why: [
          'Altair 是套件，買回去要自己焊。',
          '第一代蘋果電腦是一塊電路板，電源、鍵盤和螢幕都要自己接。',
          '電路、鍵盤和電源都裝好了，打開箱子就能用。',
          '那是租給公司用的，一個月要上萬美元。',
        ],
      },
      {
        prompt: '艾倫・凱伊在 1972 年就想到可以帶著走的電腦，為什麼當時沒有做出來？',
        options: ['輕薄省電的螢幕還沒有，記憶體也還太貴', '沒有人看過他的論文', '政府禁止小孩使用電腦', '他覺得這個點子沒有用'],
        answer: 0,
        why: [
          '他在論文裡一樣一樣估零件：輕薄又省電的平面螢幕是最大的假設，記憶體的價錢也還太高。',
          '論文公開發表了。問題不在有沒有人看到。',
          '沒有這回事。',
          '他花了整篇論文說明，為什麼值得把它做出來。',
        ],
      },
    ],
    summary: '不是哪一個人獨自想到的。有人在紙上畫出草地上的電腦，有人把零件裝進箱子，有人把箱子組好，有人寫出讓你想買的軟體，有人讓你用手指就會用。每一次，都是替更多人找到一個想要它的理由。下次看到一樣新東西，大家都說「這誰會用？」，你可以多問一句：它還少了哪一個理由？',
    sources: [
      { id: 'ibm_faq', title: 'IBM 歷史常見問答：1953 年股東會與「五台電腦」（網頁存檔，英文 PDF）', url: 'https://web.archive.org/web/2016/https://www.ibm.com/ibm/history/documents/pdf/faq.pdf' },
      { id: 'kay', title: '〈給所有年齡孩子的個人電腦〉，艾倫・凱伊，1972 年（論文，英文 PDF）', url: 'https://worrydream.com/refs/Kay_1972_-_A_Personal_Computer_for_Children_of_All_Ages.pdf' },
      { id: 'xerox', title: '做影印機的全錄（美國電腦歷史博物館，英文）', url: 'https://www.computerhistory.org/revolution/input-output/14/348' },
      { id: 'altair', title: '《大眾電子》1975 年 1 月號的 Altair 8800 文章（RF Cafe 轉錄，英文）', url: 'https://rfcafe.com/references/popular-electronics/altair-8800-minicomputer-popular-electronics-january-1975.htm' },
      { id: 'chm1975', title: '1975 年的 Altair 8800（美國電腦歷史博物館年表，英文）', url: 'https://www.computerhistory.org/timeline/1975/' },
      { id: 'homebrew', title: '自製電腦俱樂部與第一代蘋果電腦（美國電腦歷史博物館，英文）', url: 'https://www.computerhistory.org/revolution/personal-computers/17/312' },
      { id: 'chm1976', title: '第一代蘋果電腦與賈伯斯（美國電腦歷史博物館年表，英文）', url: 'https://www.computerhistory.org/timeline/1976/' },
      { id: 'chm1977', title: '1977 年的 Apple II 和 TRS-80（美國電腦歷史博物館年表，英文）', url: 'https://www.computerhistory.org/timeline/1977/' },
      { id: 'bricklin', title: 'VisiCalc 的點子怎麼來的，丹・布里克林自己寫的（網頁存檔，英文）', url: 'https://web.archive.org/web/20210102231744/http://www.bricklin.com/history/saiidea.htm' },
      { id: 'visicalc', title: 'VisiCalc 與「值得為它買一台電腦」的獎（丹・布里克林，網頁存檔，英文）', url: 'https://web.archive.org/web/2020/http://www.bricklin.com/visicalc.htm' },
      { id: 'ibm_pc', title: 'IBM 個人電腦（IBM，英文）', url: 'https://www.ibm.com/history/personal-computer' },
      { id: 'modern_times', title: '卓別林的《摩登時代》（美國國會圖書館，英文 PDF）', url: 'https://www.loc.gov/static/programs/national-film-preservation-board/documents/modern_times.pdf' },
      { id: 'chaplin', title: '《摩登時代》，1936 年（卓別林官方網站，網頁存檔，英文）', url: 'https://web.archive.org/web/2023/https://www.charliechaplin.com/en/films/6-Modern-Times' },
      { id: 'text_ui', title: '用滑鼠點選之前，大家怎麼用電腦（美國電腦歷史博物館，英文）', url: 'https://www.computerhistory.org/revolution/input-output/14/347' },
      { id: 'chm1984', title: '1984 年的麥金塔（美國電腦歷史博物館年表，英文）', url: 'https://www.computerhistory.org/timeline/1984/' },
      { id: 'iphone', title: 'iPhone 發表的新聞稿，2007 年 1 月 9 日（Apple，英文）', url: 'https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/' },
      { id: 'ipod', title: 'iPod 音樂播放器的新聞稿，2001 年（Apple，英文）', url: 'https://www.apple.com/newsroom/2001/10/23Apple-Presents-iPod/' },
      { id: 'olsen', title: '「沒有理由在家裡放一台電腦」這句話的查證（Quote Investigator，英文）', url: 'https://quoteinvestigator.com/2017/09/14/home-computer/' },
    ],
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'home_pocket', page);
})(typeof window !== 'undefined' ? window : globalThis);
