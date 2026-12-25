// classroom/ai_intro/ai_debate.js — 人工智慧概論小教室「為什麼要發展AI？」這一頁：講義內容、對一句話問三個問題的沙盒（寫法見 classroom-handout skill）
// 引文查證日期就是 notice.updated，來源列在 sources；人的職位和說法會變，重查過就一起更新日期
(function (root) {
  // 三個問題就是這一頁的目標，沙盒的三顆按鈕照順序對到它們
  const ASKS = [{ op: 'who', label: '誰說的？' }, { op: 'when', label: '什麼時候說的？' }, { op: 'stake', label: '有什麼利害關係？' }];
  // 每張卡：說的話（翻成中文，一行一段）、三個問題的答案（一行一段）、三題都問完之後可以怎麼聽這句話
  const CARDS = [
    { words: ['我們必須放慢。', '任何程度的災難風險都不能接受。'], who: ['班吉歐，加拿大的 AI 學者'], when: ['2026 年 10 月'], stake: ['創辦了 AI 安全的', '研究機構，還在籌錢'],
      so: '他研究 AI，也在替安全研究籌錢。這不代表他說錯，是提醒你也聽聽別人的理由' },
    { words: ['暫停 AI 的進展，', '壞處會比好處多很多。'], who: ['吳恩達，史丹佛大學', '兼任教師'], when: ['2026 年 9 月'], stake: ['創辦了教 AI 的公司'],
      so: '越多人想學 AI，對他的公司越好。他的理由可以聽，再找一個不教 AI 的人對照' },
    { words: ['我們必須放慢', '提升模型能力的速度。'], who: ['阿莫戴，做 Claude 的', 'Anthropic 執行長'], when: ['2026 年 9 月'], stake: ['公司靠 AI 賺錢，', '也做了寫這頁的 Claude'],
      so: '兩個月後他又寫，完全停下來做不到，也不應該。有日期，才知道你聽到的是哪一次' },
    { words: ['拿一個數字說人類會不會滅絕，', '是客廳遊戲，不是科學。'], who: ['班德，美國的', '語言學教授'], when: ['2026 年 9 月'], stake: ['跟人合寫了一本', '批評 AI 宣傳的書'],
      so: '這句提醒你，有數字不代表真的算得出來。也記得，說的人有一本同樣立場的書' },
    { words: ['治理要用科學的眼光，', '不是科幻的眼光。'], who: ['李飛飛，史丹佛大學教授'], when: ['2026 年 12 月'], stake: ['也是晶片公司 AMD', '的副總和首席科學家'],
      so: '聽起來兩邊都不得罪的話，說的人一樣有自己的位置。三個問題對誰都要問' },
    { words: ['所以我們必須', '讓 AI 保持開放。'], who: ['黃仁勳，輝達執行長'], when: ['2026 年 12 月'], stake: ['公司賣的就是', 'AI 用的晶片'],
      so: 'AI 用得越多，晶片賣得越好。這不代表他說錯，是提醒你再聽聽不賣晶片的人怎麼說' },
  ];

  const page = {
    notice: { text: '這個題目每個月都有新的說法，內容僅供參考，請自己再查最新的資料。這一頁由 Claude 參與寫作，Claude 是 AI 公司 Anthropic 做的，所以談到 AI 公司的地方，我們不是中立的旁觀者。', updated: '2026-12-25' },
    definition: '要不要繼續發展 AI、要走多快，是一場還沒有結論的討論。這一頁不替你選邊，只帶你聽懂每一方在說什麼。',
    analogy: '晚餐的時候，新聞說「因為 AI，網路攻擊變多了」。家裡的長輩放下筷子問你：「AI 這麼恐怖，為什麼大家還要發展？」你會怎麼回答？',
    review: [
      '先不要往下看，在心裡回答一次。你想到的是「因為它很有用」，還是「對啊，應該停下來」？再想一想，你的答案是從哪裡聽來的：新聞、老師、網紅，還是賣 AI 的公司？',
      { text: '長輩說的「恐怖」，也可以拆開來問：是怕壞人拿它來騙人，怕它出錯沒有人負責，怕工作不見，還是怕它有一天不聽人的話？這幾種擔心，講的是不同的事，答案也不一樣。', see: ['security/ai_attacks', 'ai_ethics'] },
      { quote: '聽到一個說法，先問三件事：誰說的、什麼時候說的、他有什麼利害關係。' },
    ],
    summary: '長輩的問題沒有標準答案，做 AI 的人自己也還在吵。你可以先問他：「你最擔心的是哪一種？」擔心被騙，就陪他把帳號和防詐騙設定好；擔心失控，可以告訴他，很多科學家和政府也在擔心，正在談怎麼管。下次看到一句很肯定的話，不管是「AI 會毀滅人類」還是「AI 會解決一切」，先把那三個問題問完，再決定要相信多少。',
    frames: ['who', 'when', 'stake', 'next'],
    uses: [
      '看新聞標題：「專家警告」的專家是哪一位？他做什麼研究？原文是「可能」，還是「一定」？',
      '家人轉傳的訊息：找得到原文嗎？是今年說的，還是三年前的舊話？',
      '公司或學校要不要用 AI：賣的人說好處，反對的人說風險，兩邊都聽完，再看自己的情況。',
      { text: '覺得只有自己在擔心：美國的民調機構皮尤 2026 年問了 37 個國家，最多人選「擔心和期待一樣多」，各國的中間值是 41%；「擔心比較多」是 37%，「期待比較多」是 13%。', cite: ['pew'] },
    ],
    concept: [
      { lead: '為什麼要發展', text: '已經有看得到的好處。2024 年的諾貝爾化學獎，有一半頒給用 AI 預測蛋白質形狀的研究，這個工具已經有 190 個國家、超過兩百萬人用過。瑞典有一個大型試驗讓 AI 幫忙看乳房 X 光片，結果不比原本兩位醫師看的差。歐洲的氣象中心也開始用 AI 預報，跟原本的方法一起用。', cite: ['nobel', 'masai', 'ecmwf'] },
      { lead: '未來會扮演什麼角色', text: '先看跟每個人都有關的工作。聯合國底下的國際勞工組織 2025 年估計，全世界每四個工作的人，就有一個人的職業會碰到生成式 AI，但是大部分是工作內容改變，不是整個消失。看到「影響四成工作」這種標題，先看清楚寫的是「影響」還是「取代」。', cite: ['ilo'] },
      { lead: '各國政府和國際組織', text: '我們查到的這幾個政府，沒有一個說「不要做」，差別在先顧哪一邊。美國 2026 年的行政命令說，不要用太重的規定扼殺創新，安全的部分先請公司自願配合。歐盟照風險分級訂了法律。英國首相主張人類一定要能控制 AI，各國要一起劃線。台灣說要在管好風險、保障人權的前提下，用科技立國。聯合國請來的科學家則提醒，AI 進步得比科學的理解和政府的反應還快。', cite: ['us', 'eu', 'uk', 'tw', 'un'] },
      { lead: '學術界', text: '至少有三種聲音。第一種擔心重大的危險，主張先放慢，或先訂好安全要求。第二種認為末日的說法誇大了，停下來反而失去好處。第三種覺得大家吵錯了重點，應該先管已經發生的事：偏見、監視、勞工的處境、作品被拿去用。也有人兩邊都要，像史丹佛大學的李飛飛說，管理 AI 要看科學，不要看科幻，同時也不贊成不顧安全一直衝。', cite: ['bengio', 'russell', 'ng', 'lecun', 'bulletin', 'aicon', 'li'] },
      { lead: '失控的擔心', text: '這件事離我們有多近？一百多位專家協助寫成的國際 AI 安全報告，2026 年版說，現在的系統還沒有能力造成那種危險，但是相關的能力正在進步。另一份問卷問了 AI 研究者，51% 的人認為，發生「人類滅絕或嚴重失去掌控」這種結果的機會至少有一成。這份問卷只有一成的人回覆，題目換一種問法，答案也會變。', cite: ['safety', 'impacts'] },
      { lead: 'AI 公司和產業', text: '他們靠這個賺錢，所以更要看他們說了什麼、又做了什麼。做 Claude 的 Anthropic 和做 ChatGPT 的 OpenAI，兩位執行長都說自己的公司已經放慢一些；Anthropic 的執行長同時寫道，完全停下來做不到，也不應該。新聞網站 Axios 引述接近 Anthropic 的人說，這個放慢大致是空的，因為研究沒有停。做 Facebook 的 Meta，執行長認為不需要整個業界一起協調，賣晶片的輝達主張保持開放。', cite: ['amodei1', 'amodei2', 'altman', 'axios', 'zuck', 'huang'] },
    ],
    traps: [
      { wrong: '有專家警告危險，就代表專家都反對發展', right: '很多提出警告的人自己也在做 AI 研究，他們要的是放慢、訂規則、先確認安全，不是全部停掉。' },
      { wrong: '一半的 AI 研究者認為 AI 會毀滅人類', right: '問卷的結果是大約一半的人認為機會至少有一成，題目還包含「嚴重失去掌控」，跟「一定會毀滅」差很多。', cite: ['impacts'] },
      { wrong: '有利害關係的人，說的話就不能信', right: '幾乎每個人都有利害關係，募款的、賣東西的、寫書的都有。知道他的位置，是為了多找一個站在不同位置的人來對照，不是直接不聽。' },
      { wrong: '一定要選一邊：支持 AI，或是反對 AI', right: '很多人兩邊都要：想要它幫忙看病，也想要它先通過檢查。可以支持一種用途，同時反對另一種。' },
    ],
    tryit: [
      { prompt: '同一位長輩隔天傳來一則訊息：「知名教授說 AI 再過幾年就會毀滅人類！」沒有名字，也沒有日期。你最先要做什麼？', extends: 'review',
        options: ['回他「假的啦，不要亂傳」', '轉傳給更多人，提醒大家小心', '找原文，看是誰說的、哪一天、原話是「可能」還是「一定」', '請 AI 直接告訴你是真是假'],
        answer: 2,
        why: ['還沒查就說是假的，跟還沒查就相信是一樣的。', '還不知道真假就轉傳，只會讓更多人看到沒有出處的話。', '找到原文，才知道話有沒有被改過，也才能判斷要相信多少。', '它可能說得很通順卻是編的，可以請它幫忙找線索，最後還是要自己看到原文。'] },
      { prompt: '一家做 AI 的公司說「AI 需要更嚴格的管理」。聽到這句話，哪一種反應最公平？',
        options: ['公司這樣說一定是真心的', '一定是作秀，不用聽', '看規定的內容對誰有利，再看公司自己有沒有照做', '公司說的話跟我沒有關係'],
        answer: 2,
        why: ['有可能，但只看一句話看不出來。', '也有可能真的在做，直接不聽就看不到了。', '有的規定會保護大眾，有的只會讓小公司進不來。說的和做的都看，才判斷得出來。', '規則怎麼訂，會影響每一個用到 AI 的人。'] },
      { prompt: '新聞標題寫「AI 將影響四成工作」。最先該弄清楚的是？',
        options: ['記者的名字', '「影響」是工作內容改變，還是工作不見', '四成是不是很多', '自己的工作在不在名單上'],
        answer: 1,
        why: ['知道也好，但是先弄懂那個數字在說什麼比較要緊。', '改變、變好做、消失都算「影響」。看清楚原文指哪一種，才知道該擔心多少。', '還不知道四成的什麼，就沒辦法說多不多。', '這很實際，不過要先知道名單指的是「會改變」還是「會消失」。'] },
    ],
    sources: [
      { id: 'pew', title: '37 國民眾對 AI 的看法，2026 年 9 月（皮尤研究中心，英文）', url: 'https://www.pewresearch.org/wp-content/uploads/sites/20/2026/09/pg_2026.09.17_global-views-of-ai_report.pdf' },
      { id: 'nobel', title: '2024 年諾貝爾化學獎新聞稿（諾貝爾獎官網，英文）', url: 'https://www.nobelprize.org/prizes/chemistry/2024/press-release/' },
      { id: 'masai', title: 'AI 協助乳癌篩檢的隨機試驗，2026 年（《刺胳針》論文摘要，英文）', url: 'https://pubmed.ncbi.nlm.nih.gov/41620232/' },
      { id: 'ecmwf', title: 'AI 預報正式上線，2025 年（歐洲中期天氣預報中心，英文）', url: 'https://www.ecmwf.int/en/about/media-centre/news/2025/ecmwfs-ai-forecasts-become-operational' },
      { id: 'ilo', title: '生成式 AI 與工作，2025 年更新（國際勞工組織，英文）', url: 'https://www.ilo.org/publications/generative-ai-and-jobs-2025-update' },
      { id: 'us', title: '促進先進 AI 創新與安全的行政命令，2026 年 6 月（美國白宮，英文）', url: 'https://www.whitehouse.gov/presidential-actions/2026/06/promoting-advanced-artificial-intelligence-innovation-and-security/' },
      { id: 'eu', title: '《人工智慧法》的風險分級（歐盟執委會，英文）', url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai' },
      { id: 'uk', title: '首相談人類必須能控制 AI，2026 年 11 月（英國政府，英文）', url: 'https://www.gov.uk/government/news/prime-minister-andy-burnham-we-need-to-draw-a-line-in-the-sand-humans-must-remain-in-control-of-ai' },
      { id: 'tw', title: '《人工智慧基本法》施行規劃，2026 年 5 月（行政院）', url: 'https://www.ey.gov.tw/Page/9277F759E41CCD91/999df6da-6539-4941-913f-5125d684c58d' },
      { id: 'un', title: '聯合國 AI 科學小組的初步報告，2026 年 7 月（聯合國新聞，英文）', url: 'https://news.un.org/en/story/2026/07/1167853' },
      { id: 'bengio', title: '班吉歐的演講，2026 年 10 月（Transformer，英文）', url: 'https://www.transformernews.ai/p/yoshua-bengio-if-you-prioritize-safety-leave-frontier-ai-companies' },
      { id: 'russell', title: '羅素談 AI 的安全要求，2026 年 9 月（《衛報》，英文）', url: 'https://www.theguardian.com/commentisfree/2026/sep/15/ai-safety-requirements' },
      { id: 'ng', title: '吳恩達的公開信，2026 年 9 月（DeepLearning.AI，英文）', url: 'https://www.deeplearning.ai/the-batch/issue-371/' },
      { id: 'lecun', title: '楊立昆專訪，2026 年 10 月（《財星》，英文）', url: 'https://fortune.com/2026/10/01/ai-godfather-yann-lecun-has-zero-concerns-about-human-extinction-says-anthropic-ceo-dario-amodei-is-deuded/' },
      { id: 'bulletin', title: '班德等人談末日說法與眼前的傷害，2026 年 9 月（《原子科學家公報》，英文）', url: 'https://thebulletin.org/2026/09/how-the-bad-science-of-ai-doomerism-is-good-for-big-business/' },
      { id: 'aicon', title: '《The AI Con》這本書的網站，班德與漢娜合著（英文）', url: 'https://thecon.ai' },
      { id: 'li', title: '李飛飛談 AI 的管理，2026 年 12 月（《財星》，英文）', url: 'https://fortune.com/2026/12/08/fei-fei-li-amd-godmother-of-ai-nairr-recursive-self-improvement-nvidia-brainstorm-ai/' },
      { id: 'safety', title: '國際 AI 安全報告 2026 年版摘要（英文）', url: 'https://internationalaisafetyreport.org/publication/2026-report-executive-summary' },
      { id: 'impacts', title: 'AI 研究者問卷，2024 年填答、2026 年發表（AI Impacts，英文）', url: 'https://aiimpacts.org/wp-content/uploads/2026/09/ESPAI2024.pdf' },
      { id: 'amodei1', title: '阿莫戴談放慢步調，2026 年 9 月（本人網站，英文）', url: 'https://darioamodei.com/post/we-must-pace-the-frontier' },
      { id: 'amodei2', title: '阿莫戴談放慢步調的後續，2026 年 11 月（本人網站，英文）', url: 'https://darioamodei.com/post/we-must-pace-the-frontier-part-2' },
      { id: 'altman', title: 'OpenAI 執行長奧特曼談放慢，2026 年 12 月（美國廣播公司，英文）', url: 'https://abcnews.com/Technology/wireStory/openais-altman-warns-ai-reached-turning-point-urges-139170410' },
      { id: 'axios', title: '對 Anthropic 放慢說法的質疑，2026 年 12 月（Axios，英文）', url: 'https://www.axios.com/2026/12/22/anthropic-ai-pause-safety-research' },
      { id: 'zuck', title: 'Meta 執行長祖克柏專訪，2026 年 9 月（NBC 新聞，英文）', url: 'https://www.nbcnews.com/tech/tech-news/mark-zuckerberg-interview-ai-slowdown-meta-muse-openai-chatgpt-rcna599279' },
      { id: 'huang', title: '黃仁勳給員工的信，2026 年 12 月（CNBC，英文）', url: 'https://www.cnbc.com/2026/12/21/nvidia-jensen-huang-holiday-letter-employees-trust.html' },
    ],
    // 沙盒：每一句話都要把三個問題問完，才能換下一句
    sandbox: {
      ops: [...ASKS, { op: 'next', label: '換下一句' }],
      hint: '長輩傳來一句話，沒說是誰說的。先想想你同不同意，再把三個問題問完，看看感覺有沒有變。這些話都真的有人說過，翻成了中文。',
      errors: { asked: '這個問題問過了，換另一個。', left: '還有問題沒問完，先問完再換下一句。', done: '六句都問完了。下次有人傳話給你，也用這三個問題問問看。' },
      init() { return { at: 0, asked: [], last: null, error: null }; },
      apply(s, op) {
        const full = s.asked.length === ASKS.length;
        if (op !== 'next') return s.asked.includes(op) ? { ...s, last: { op }, error: 'asked' } : { ...s, asked: [...s.asked, op], last: { op }, error: null };
        if (!full) return { ...s, last: { op }, error: 'left' };
        return s.at === CARDS.length - 1 ? { ...s, last: { op }, error: 'done' } : { at: s.at + 1, asked: [], last: { op }, error: null };
      },
      label(op, s) {
        if (op === 'next') return `換一句，再問一次\n第 ${s.at + 1} 句，一共 ${CARDS.length} 句`;
        const left = ASKS.length - s.asked.length;
        return left ? `問了「${ASKS.find(a => a.op === op).label}」\n還有 ${left} 個問題` : `三個問題都問完了\n${CARDS[s.at].so}`;
      },
    },
    // 上面是傳來的那句話，下面一列一個問題：還沒問是問號，剛問到的黃色，之前問過的藍色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 250, ASK_W = 112, ROW = 46;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.8, fillStyle: 'solid' };
      const card = CARDS[s.at];
      const middle = (texts, x, y, size) => texts.forEach((text, i) => svgText(svg, x, y + (i - (texts.length - 1) / 2) * (size + 5), text, size));
      svgText(svg, W / 2, 12, '長輩傳來一句話', 12);
      svg.append(rc.rectangle(4, 24, W - 8, 68, { ...line, fill: '#ffffff', seed: 970 }));
      middle(card.words, W / 2, 58, 15);
      ASKS.forEach(({ op, label }, i) => {
        const y = 102 + i * (ROW + 2), known = s.asked.includes(op), fresh = known && s.last.op === op;
        svgText(svg, 4 + ASK_W / 2, y + ROW / 2, label, 12);
        svg.append(rc.rectangle(4 + ASK_W, y, W - 8 - ASK_W, ROW - 4, { ...line, fill: fresh ? NEW : known ? FILL : '#ffffff', seed: 971 + i }));
        middle(known ? card[op] : ['？'], 4 + ASK_W + (W - 8 - ASK_W) / 2, y + (ROW - 4) / 2, 13);
      });
      return svg;
    },
  };
  page.voices = CARDS;   // 測試拿它核對兩邊的張數
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'ai_debate', page);
})(typeof window !== 'undefined' ? window : globalThis);
