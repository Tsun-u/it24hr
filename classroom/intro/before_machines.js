// classroom/intro/before_machines.js — 計算機概論小教室「機器出現以前」這一頁：故事頁，每一句史實都在頁尾的資料來源裡（寫法見 classroom-handout skill）
(function (root) {
  const page = {
    layout: 'story',
    analogy: '1942 年，美國一位剛從數學系畢業的女生，照著報紙上的徵才廣告去應徵，被軍方錄取了。她的職稱是「computer」。可是那時候，照著指令工作的電子計算機還沒有做出來。這位 computer 每天上班，到底在做什麼？',
    guess: {
      prompt: '她的工作是用紙筆、計算尺（靠滑動刻度來算乘除的尺）和桌上型的計算機，算出一發砲彈會怎麼飛、落在哪裡。你猜，算完一條飛行路線要多久？',
      options: ['幾秒鐘', '五分鐘左右', '二十分鐘到好幾天', '至少一整年'],
      goal: '電腦做的事，原本是一群人在做的。看看他們一次又一次卡在哪裡，就會明白電腦為什麼長成現在這個樣子。',
      answer: 2,
      why: [
        '幾秒鐘是後來機器才做得到的速度。',
        '砲彈每飛十分之一秒，就要重新算一次它在哪裡，每次都有十幾個乘法，五分鐘不夠。',
        '看用哪一種方法，快的二十分鐘，慢的要好幾天。',
        '一條路線不用那麼久。難的是要算的路線非常多，一個人怎麼算都算不完。',
      ],
    },
    story: [
      {
        when: '1760 年代，英國', title: '在家上班的 computer',
        text: '船開到海中央，四周都是水，要怎麼知道自己在哪裡？有一種方法是看月亮的位置來推算，可是步驟很長。英國皇家天文學家馬斯基林想，如果先把月亮之後每一天的位置算好、印成一本書，船員就輕鬆多了。這本《航海曆》每年都要出，要算的數字多得嚇人，他就把工作分給住在各地的人，在自己家裡算，再寄回去核對。這些人就叫 computer：有鄉下的老師，也有當時很少見的女性，瑪麗・愛德華茲。這份工作單調，薪水也不高。而且算的是人，就會累、會算錯。', cite: ['rmg', 'cudl'],
      },
      {
        when: '1822 年，英國', title: '表裡有五百多個錯',
        text: '數學家巴貝奇的朋友拿了一本天文表給他看，上面已經改出五百多個錯，大多像是印刷時弄錯的。兩個人隨手一翻，又找到一個新的。巴貝奇在一封公開信裡說，同樣的計算一再重複，那種「難以忍受的勞累和單調」，讓他想做一台機器來代替人。他連印刷都想到了：機器算完，還要自己把印刷用的鉛字排好，因為抄寫和排版也會出錯。政府出了錢，工程在 1833 年卻停了下來，那台機器一直沒有做完。問題還留在那裡：就算做得出一台只會算同一種表的機器，下次想算別的，怎麼辦？', cite: ['babbage', 'chm_babbage'],
      },
      {
        when: '1804 到 1843 年，法國和英國', title: '織布機教會機器看指令',
        text: '答案藏在織布機上。以前要織出花紋，得有一個助手坐在織布機上面，一條一條把線拉起來。1804 年，法國人雅卡爾為他的新機器申請專利：把花紋打在一疊卡片上，有洞、沒洞，決定哪些線要拉起來。想換花紋，換一疊卡片就好。巴貝奇把這個點子借來，設計了一台可以換工作的機器，叫分析機。1843 年，十七歲就認識巴貝奇的愛達・勒芙蕾絲替它寫了很長的註解，她說：分析機編織代數的圖樣，就像織布機編織花朵和葉子。她還想到，它處理的不一定要是數字，也可能是音樂。這台機器在巴貝奇生前也沒有做出來，不過「用卡片告訴機器做什麼」這個想法留下來了。', cite: ['loom', 'ada', 'sketch'],
      },
      {
        when: '1888 年，美國', title: '人口多到數不完',
        text: '美國每十年要數一次全國有多少人。1880 年那一次，花了八年多才整理完，眼看下一次又要開始了。普查局乾脆辦一場比賽：拿同一批資料，看誰整理得最快。以前在普查局工作過的何樂禮帶來一台用電的機器，每個人的資料是一張打了洞的卡片，機器的針穿過洞、接通電路，就數一次。光是把資料分類這一關，另外兩位參賽者用了 44.5 小時和 55.5 小時，他只用了 5.5 小時。1890 年的普查就用了他的機器。不過它擅長的是數數和分類。真正複雜的計算，還是得靠人。', cite: ['ibm_punch', 'census'],
      },
      {
        when: '1942 年，美國', title: '兩百個人也不夠',
        text: '戰爭來了。每一種大砲都需要一本射表，告訴士兵角度調多少、砲彈會落在哪裡。開場那位剛畢業的女生叫凱薩琳・麥納提，她就是被找來算這個的。砲彈每飛十分之一秒，就要重新算一次位置，一次大約十五個乘法，還要開根號。軍方找了大約兩百位受過訓練的 computer，大多是女性，還是趕不上需要的速度。於是工程師開始打造一台全用電子零件的機器，要讓它接手這份工作。', cite: ['light', 'eniac_pr2'],
      },
      {
        when: '1945 到 1946 年，美國', title: '同一個字，換了主人',
        text: '機器叫 ENIAC，重三十噸，擺滿一個房間。可是它不會自己知道該算什麼，得有人告訴它每一步。軍方從那群 computer 裡挑了六個人：凱薩琳・麥納提、法蘭西絲・畢拉斯、貝蒂・珍・詹寧斯、露絲・利希特曼、伊莉莎白・史奈德、瑪琳・魏斯可夫。麥納提記得，有人給她們一大疊線路圖，說：「拿去，弄懂這台機器怎麼運作，再想辦法教它做事。」她們就這樣成了最早的一批程式設計師。1946 年機器公開亮相，軍方的新聞稿卻沒有提到她們。有意思的是，同一份新聞稿裡的「computer」，有時候指的是人，有時候指的是機器。從那之後，這個字慢慢就只剩下機器了。', cite: ['eniac_pr1', 'light', 'eniac_pr2'],
      },
    ],
    traps: [
      { wrong: '打洞的卡片是有了電腦之後才發明的', right: '1804 年的織布機就在用了。後來人口普查和早期的電腦，都把這個方法借過去。', cite: ['loom', 'census'], see: 'binary' },
      { wrong: '巴貝奇做出了世界上第一台電腦', right: '他設計了，但是生前沒有把任何一台完整做出來。倫敦的科學博物館照他的圖紙，在 2002 年才完成其中一台。', cite: ['chm_babbage'] },
      { wrong: '機器做出來之後，就會自己算', right: '它只會照人給的步驟做。愛達・勒芙蕾絲在 1843 年就寫過：只要我們知道怎麼命令它，它都能做；它不會自己想出新東西。', cite: ['sketch'], see: 'how_code_runs' },
      { wrong: '當年的 computer 只是照著按計算機，不需要懂數學', right: '軍方找的多半是大學畢業、念數學的人，進去之後還要再上課。她們要知道空氣、重量和角度怎麼影響砲彈，才算得下去。', cite: ['light'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: 'ENIAC 解的第一道題，軍方說如果交給受過訓練的人，要花 100 年份的人力。ENIAC 用兩個星期完成，其中真正在計算的時間只有兩小時。其他的時間最可能花在哪裡？',
        options: ['等機器慢慢加熱', '檢查結果、安排每一步怎麼做', '把答案用手再算一遍', '機器算得越久會越慢'],
        answer: 1,
        why: [
          '新聞稿沒有提到這件事。',
          '新聞稿說，剩下的時間都用來檢查結果和處理操作的細節。機器算得再快，要算什麼、算得對不對，還是人在想。',
          '用手再算一遍要 100 年份的人力，兩個星期不可能做完。',
          '它算了兩小時就算完了，沒有越來越慢。',
        ],
      },
      {
        prompt: '巴貝奇設計的機器，為什麼連排版印刷都要自己做？',
        options: ['算對了，抄寫和排版的時候還是會弄錯', '印刷廠收費太貴', '當時還沒有印刷術', '他想把機器賣給印刷廠'],
        answer: 0,
        why: [
          '他朋友那本表裡的五百多個錯，大多像是印刷時弄錯的。中間少一次人手，就少一次出錯的機會。',
          '他在信裡擔心的是錯誤，不是印刷的價錢。',
          '印刷術早就有了，他朋友那本錯很多的表就是印出來的。',
          '信裡沒有這樣說。',
        ],
      },
      {
        prompt: '織布機的卡片和人口普查的卡片，用途差很多。它們共同的地方是什麼？',
        options: ['都是用來計算乘法', '都只能用一次', '都要由同一家公司製造', '都用有洞、沒洞來記住一件事，讓機器讀'],
        answer: 3,
        why: [
          '織布機的卡片是決定哪些線要拉起來，沒有在做乘法。',
          '織布機的卡片可以一再使用，同樣的花紋想織幾次都行。',
          '一個在法國的織布機上，一個在美國的普查局，相差八十多年。',
          '一個位置只有兩種樣子：有洞或沒洞。把很多個位置排在一起，就能記住花紋，也能記住一個人的資料。',
        ],
      },
    ],
    summary: '她每天在算砲彈的路線，一條要花二十分鐘到好幾天，兩百個人一起算都來不及，所以才有人做出機器來接手，連名字也一起接了過去。下次聽到「computer」，你可以想起它原本是一份工作的名字。你手機裡的每一個 App，走的還是同一條路：有人受夠了一再重複、又容易出錯的事，把步驟想清楚，再交給機器做。',
    extra: [
      { text: '想多看一點這樣的故事，可以找電影《關鍵少數》（Hidden Figures）。它講的是另一群 computer：在美國太空總署工作的三位非裔女性，凱薩琳・強森、桃樂絲・范恩和瑪麗・傑克森。1962 年，太空人葛倫要繞地球飛行，軌道已經交給電腦公司 IBM 的機器算了，他還是請人去找凱薩琳・強森，把同樣的數字再用手算一遍。她記得葛倫說：如果她說沒問題，我就準備好出發了。電影有改編的地方，這一段在太空總署的傳記裡查得到。', cite: ['hidden', 'johnson'] },
      { text: '電腦搬進來之後，她們去了哪裡？桃樂絲・范恩原本帶著一整組 computer，後來成了高手，寫的是當時的程式語言 FORTRAN；瑪麗・傑克森下班後去上課，1958 年當上太空總署第一位非裔女性工程師。這條路不一定公平：范恩後來想再當主管，一直沒有等到。', cite: ['vaughan', 'jackson'] },
      '現在，很多人也在問差不多的問題：AI 來了，我的工作會變成什麼樣子？沒有人能先告訴你答案。不過六十幾年前，有一群人也站在這樣的路口。要是換成你，你會放心把哪一件事交給機器，又有哪一件事，你想親手再算一遍？',
    ],
    sources: [
      { id: 'rmg', title: '馬斯基林與《航海曆》、瑪麗・愛德華茲（英國皇家格林威治博物館，英文）', url: 'https://www.rmg.co.uk/stories/time/longitude-found-nevil-maskelyne-lunar-method' },
      { id: 'cudl', title: '在家上班的 computer：馬斯基林寫給亨利・安德魯斯的信（劍橋大學數位圖書館，網頁存檔，英文）', url: 'https://web.archive.org/web/2022/https://cudl.lib.cam.ac.uk/view/MS-RGO-00004-00149' },
      { id: 'babbage', title: '巴貝奇寫給戴維爵士的公開信，1822 年（全文，英文）', url: 'https://sites.google.com/site/babbagedifferenceengine/babbagelettertosirhumphrydavy' },
      { id: 'chm_babbage', title: '巴貝奇的機器為什麼沒有做完（美國電腦歷史博物館，英文）', url: 'https://www.computerhistory.org/babbage/history/' },
      { id: 'loom', title: '雅卡爾織布機與打洞的卡片（英國科學與工業博物館，英文）', url: 'https://www.scienceandindustrymuseum.org.uk/objects-and-stories/jacquard-loom' },
      { id: 'ada', title: '愛達・勒芙蕾絲（美國電腦歷史博物館，英文）', url: 'https://www.computerhistory.org/babbage/adalovelace/' },
      { id: 'sketch', title: '分析機概論與愛達・勒芙蕾絲的註解（全文，英文）', url: 'https://www.fourmilab.ch/babbage/sketch.html' },
      { id: 'census', title: '1888 年的普查比賽（美國普查局，網頁存檔，英文）', url: 'https://web.archive.org/web/2020/https://www.census.gov/history/www/innovations/technology/the_hollerith_tabulator.html' },
      { id: 'ibm_punch', title: '打洞卡片製表機（IBM，英文）', url: 'https://www.ibm.com/history/punched-card-tabulator' },
      { id: 'eniac_pr1', title: 'ENIAC 的新聞稿，1946 年 2 月 16 日（美國戰爭部，史密森尼學會收藏，英文）', url: 'https://americanhistory.si.edu/comphist/pr1.pdf' },
      { id: 'eniac_pr2', title: 'ENIAC 的另一份新聞稿，提到兩百位受過訓練的 computer（同上，英文）', url: 'https://americanhistory.si.edu/comphist/pr2.pdf' },
      { id: 'light', title: '〈當 computer 是女性〉，珍妮佛・萊特，1999 年（論文，英文）', url: 'https://cs.brown.edu/courses/cs1951i/lightWhenComputersWereWomen.pdf' },
      { id: 'johnson', title: '凱薩琳・強森傳記（美國太空總署，英文）', url: 'https://www.nasa.gov/centers-and-facilities/langley/katherine-johnson-biography/' },
      { id: 'vaughan', title: '桃樂絲・范恩傳記（美國太空總署，英文）', url: 'https://www.nasa.gov/people/dorothy-vaughan/' },
      { id: 'jackson', title: '瑪麗・傑克森傳記（美國太空總署，英文）', url: 'https://www.nasa.gov/people/mary-w-jackson-biography/' },
      { id: 'hidden', title: '電影《關鍵少數》與三位主角（美國太空總署，英文）', url: 'https://www.nasa.gov/from-hidden-to-modern-figures/' },
    ],
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'before_machines', page);
})(typeof window !== 'undefined' ? window : globalThis);
