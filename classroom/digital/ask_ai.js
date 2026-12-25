// classroom/digital/ask_ai.js — 數位素養小教室「問 AI，它說的就一定對嗎？」這一頁：內容和一張四格的示意圖
(function (root) {
  const SCENES = {
    // 四格圖，可以一格一格看
    panels(k) {
      k.cells([
        ['讀過很多', '書和網路文章', '#f6cdc4'],
        ['接著寫', '挑最像的下一句', '#ffe3a3'],
        ['寫得很順', '不一定是真的', '#cfe0fb'],
        ['換你查', '真的有這裡嗎？', '#cdebc9'],
      ]);
    },
  };

  const page = {
    layout: 'short',
    scenes: SCENES,
    story: ['你想帶家人去玩，問了手機裡的 AI，它馬上回答：', '寫得很清楚，連走路幾分鐘都有。'],
    post: { who: '手機裡的 AI', text: '第一天去海邊的彩虹燈塔，走路五分鐘就到老街，那裡的花生冰最有名！' },
    ask: { prompt: '你會先做什麼？', options: [
      { text: '照著它排行程', reply: '有人幫忙排好，真的很省事。出發之前，我們先查一下，這些地方是不是都在。' },
      { text: '先查有沒有這個地方', reply: '這一步最重要。它寫得很順，不代表真的有這個地方。' },
      { text: '再問它：「你確定嗎？」', reply: '會追問很好。不過它再說一次「確定」，也還是它自己說的。想確定，要問別的地方。' },
    ] },
    zoom: { scene: 'panels', title: 'AI 是怎麼回答的', buttons: ['看下一格', '看下一格', '再看一次'], views: [
      { box: '0 0 320 180', say: '它讀過很多很多文章，所以什麼都能聊。' },
      { box: '320 0 320 180', say: '你問它，它就一個詞一個詞接下去，寫出最像答案的話。' },
      { box: '0 180 320 180', say: '最像答案的話，不一定是真的。不知道的事，它也可能寫得很肯定。' },
      { box: '0 0 640 360', say: '所以重要的事，拿它的答案再去查一次。' },
    ] },
    explain: [
      'AI 可以幫忙想點子、改文章，把難的話講得簡單一點。可是它**說得很肯定，不代表它說對了**。',
      '身體、錢、法律的事，可以請它幫你想要問什麼。答案還是問真的人：醫生、藥師、銀行、律師。',
      '這一頁也是 AI 幫忙寫的，人類有乖乖審稿。可是**審稿的人也可能漏看**，所以還是鼓勵你自己查一查。發現哪裡寫錯了，歡迎跟我們說。',
    ],
    looks: { title: '用 AI 的三個小動作', items: [['打開來源', '它說的書或網頁，也可能是編的。自己打開，看看是不是真的有、是不是真的這樣寫。'], ['查一次', '地方、電話、日期、人名，都自己查一次。'], ['留祕密', '密碼和身分證號碼，不要打給它看。']] },
    practice: { intro: 'AI 說了三件事。哪一件可以直接用，哪一件先查一次？慢慢看，沒有時間限制。', choices: ['可以用', '先查一次'], items: [
      { who: '手機裡的 AI', text: '幫你想好三句生日祝福，挑一句喜歡的吧！', best: 0, replies: ['祝福的話，你喜歡就好。再加一件只有你們知道的事，會更棒。', '小心一點也可以。祝福的話沒有標準答案，你喜歡就好。'] },
      { who: '手機裡的 AI', text: '這兩種藥可以一起吃，不用擔心。', best: 1, replies: ['它說得很肯定，聽了會放心很正常。藥的事，打電話問藥局的藥師，把兩種藥的名字唸給他聽。', '藥的事，問藥師最安心。打電話去藥局，把兩種藥的名字唸給他聽。'] },
      { who: '手機裡的 AI', text: '轉角那家診所，星期日也有開，直接去就可以。', best: 1, replies: ['不舒服的時候，會想趕快出門。先打一通電話到診所問，才不會白跑一趟。', '先打一通電話到診所問，就不會白跑一趟。'] },
    ] },
    remember: 'AI 寫得很順，\n重要的事還是要查。',
    next: [
      ['第一次用 AI', '問它一件你最懂的事，像你的家鄉、你的拿手菜，找找看它哪裡說得怪怪的。你懂的事，你抓得到；你不懂的事，它說錯了，你看不出來。所以更要查。'],
      ['家裡的小朋友想用', '大人陪著一起用。教育部也提醒，不在學校用的時候，請家長陪伴。'],
      ['AI 說錯了', '跟它說哪裡不一樣，再去別的地方查。能抓到它說錯，代表你很懂。'],
      ['發現我們寫錯了', '謝謝你看得這麼仔細！打開下面的「資料從哪裡來」，最後一個連結可以告訴我們。'],
      ['正在找作業資料', '打開下面的「資料從哪裡來」，每一筆都有原文連結。直接引用原文，比引用我們更有力。'],
    ],
    facts: [
      '**做 AI 的公司自己也這樣說**：Anthropic 是做 Claude 這個 AI 的公司，它的說明寫著，Claude 可能寫出看起來正確、其實錯得很嚴重的內容，不要把它當成唯一的依據。',
      '**記者檢查過**：歐洲廣播聯盟和英國 BBC 在 2025 年，請 22 家公共媒體檢查 ChatGPT、Copilot、Gemini 和 Perplexity 回答的新聞問題。45% 的回答至少有一個重大問題，最常見的是出處，占 31%，準確度的問題占 20%。',
      '**看病的事**：2026 年《Nature Medicine》的一項研究，讓 AI 自己作答，94.9% 認得出是什麼狀況。一般人用同樣的 AI 來判斷，認出來的不到 34.5%，沒有比不用這些 AI 的人好。',
      '**這兩項研究沒有測到每一種 AI**：例如 Claude 就不在裡面。沒有測到，不代表它沒有這些問題。',
      '**教育部的提醒**：AI 工具沒辦法自己判斷寫出來的東西對不對。教育部也舉了例子：請它排旅遊行程，可能會排進不存在的景點。',
      '**練習裡的回答**：三則和開頭的行程，都是我們編的。',
    ],
    sources: [
      { id: 'claude', title: 'Anthropic 說明〈Claude is providing incorrect or misleading responses〉（英文），2026 年 12 月 25 日查詢', url: 'https://support.claude.com/en/articles/8525154-claude-is-providing-incorrect-or-misleading-responses-what-s-going-on' },
      { id: 'ebu', title: '歐洲廣播聯盟、BBC《News Integrity in AI Assistants》，2025 年 10 月（英文）', url: 'https://www.ebu.ch/files/live/sites/ebu/files/Publications/Intelligence/open/EBU-Intelligence-BBC_News_Integrity_in_AI_Assistants_Report_2025.pdf' },
      { id: 'natmed', title: '〈Reliability of LLMs as medical assistants for the general public〉，《Nature Medicine》，2026 年（英文）', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12920132/' },
      { id: 'moe', title: '教育部《中小學使用「生成式人工智慧」注意事項 2.1》教師、行政人員及家長版，2026 年 2 月', url: 'https://eliteracy.edu.tw/Upload/pdfs/%E9%99%84%E4%BB%B61-%E4%B8%AD%E5%B0%8F%E5%AD%B8%E4%BD%BF%E7%94%A8%E7%94%9F%E6%88%90%E5%BC%8F%E4%BA%BA%E5%B7%A5%E6%99%BA%E6%85%A7%E6%B3%A8%E6%84%8F%E4%BA%8B%E9%A0%852.1_%E6%95%99%E5%B8%AB_%E8%A1%8C%E6%94%BF%E4%BA%BA%E5%93%A1%E5%8F%8A%E5%AE%B6%E9%95%B7%E7%89%88_F1150211-.pdf' },
      { id: 'report', title: '告訴我們哪裡寫錯了：IT24hr 的回報區（GitHub，要先有帳號）', url: 'https://github.com/Tsun-u/it24hr/issues' },
    ],
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('digital', 'ask_ai', page);
})(typeof window !== 'undefined' ? window : globalThis);
