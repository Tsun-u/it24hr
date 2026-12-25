// classroom/ai_intro/ai_ethics.js — 人工智慧概論小教室「人工智慧的責任與法規」這一頁：講義內容、從資料到使用者的五個環節與真實案例的沙盒（寫法見 classroom-handout skill）
// 法規與案例查證日期就是 notice.updated，來源列在 sources；重查過、改過內容就一起更新日期
(function (root) {
  // 一個 AI 從做出來到用出去的五個環節；案例標出事的地方（where）和最後誰負責（who，沒有就是 null）
  const LINKS = ['教它的資料', '做出它的公司', '用它來服務的單位', '它給的結果', '拿結果去用的人'];
  // 可以找的人：link 是他在哪個環節；最後一個是沒有人受罰
  const ROLES = [{ op: 'maker', link: 1 }, { op: 'server', link: 2 }, { op: 'taker', link: 4 }, { op: 'nobody', link: null }];
  const roleName = (link) => (link === null ? '沒有人受罰' : LINKS[link]);
  const CASES = [
    { name: '客服機器人答錯優惠規定', where: 3, who: 2, what: ['機器人說可以事後申請，', '公司的規定卻不行。'], ruling: '仲裁庭要航空公司賠錢：網站上的話，不管是網頁還是機器人說的，公司都要負責。' },
    { name: '抓網路照片做人臉搜尋', where: 0, who: 1, what: ['公司沒問過照片裡的人，', '就拿去建資料庫。'], ruling: '荷蘭的個資機關罰做出它的公司 3,050 萬歐元。' },
    { name: '律師交出編造的判決', where: 3, who: 4, what: ['聊天機器人編出不存在的判決，', '律師沒查就交給法院。'], ruling: '法官罰律師和事務所 5,000 美元：可以用工具，交出去的內容要自己把關。' },
    { name: '廣告用 AI 做的人像卻沒標示', where: 3, who: 2, what: ['看廣告的人不知道', '畫面裡的人是假的。'], ruling: '台灣的主管機關罰刊登廣告的平臺業者 500 萬元。' },
    { name: '看臉判斷性別，有的人常被認錯', where: 3, who: null, what: ['淺膚色男性幾乎不會錯，', '深膚色女性三個錯一個。'], ruling: '這是研究者測出來的，沒有人因此受罰。能不能發現，要看有沒有人去測。' },
  ];

  const page = {
    notice: { text: '這一塊變動很快，法規、判決和大家的共識隨時可能更動。這一頁的內容僅供參考，不是法律意見；真的要用到的時候，請自己再查一次全國法規資料庫和主管機關的最新資料。', updated: '2026-12-25' },
    definition: '人工智慧的責任與法規，談的是它被拿來用之後的事：會影響到誰、出了錯算誰的、可以拿什麼資料來教它。',
    analogy: '家裡有人過世，你要趕飛機回去。航空公司網站的聊天機器人告訴你：先買票，90 天內再申請喪親優惠就好。你照著做，申請卻被退回來，公司說規定不能事後申請，是機器人講錯了。這筆差價該算誰的？',
    review: [
      '先憑直覺選一個：航空公司、寫出機器人的廠商、機器人自己，還是沒有把規定看完的你？選好之後，試著說出理由。',
      '選「機器人自己」會卡住：它沒有錢可以賠，也不會因為被罵就改。選「你」也有點怪，因為你問的就是那家公司的網站。所以要找的是人：是誰決定讓它站在那裡回答問題的？',
      { quote: '人工智慧不會自己負責，要往回找：誰教它、誰做出它、誰決定用它、誰拿它的結果去用。' },
    ],
    summary: '那筆差價，仲裁庭判給航空公司付：是公司決定讓機器人站在那裡回答的，它說的話就是公司說的話。下次看到 AI 出錯的新聞，先不要只問「它怎麼這麼笨」，再多問三句：誰決定用它、拿什麼教它的、錯了可以找誰。你自己拿它的答案去交作業、做決定的時候，最後一句的答案就是你。',
    frames: ['maker', 'server', 'next', 'maker', 'next', 'taker'],
    uses: [
      '交作業：請 AI 幫忙查資料，它寫的書名和數字可能是編的。名字寫的是你，就要自己查過一次。',
      '上傳照片：把同學的照片丟進修圖或換臉的網站之前，照片裡的人知道嗎？那個網站會拿去做什麼？',
      { text: '看廣告：畫面裡的名人推薦投資，可能是合成的。台灣規定網路廣告平臺要標示這種畫面，沒有標示可以處罰。', cite: ['fraud_act'] },
      { text: '找工作：路透社 2018 年報導，亞馬遜曾經開發過篩履歷的工具，它從過去十年大多是男性的履歷學，結果履歷上出現「女子」相關的字就被扣分。這個計畫後來停掉了，亞馬遜說招募人員沒有拿它來評選應徵者。', cite: ['amazon'] },
    ],
    concept: [
      { text: '出錯算誰的。開頭的事真的發生過，乘客告的是加拿大航空。2024 年，加拿大卑詩省一個專門處理小額糾紛的仲裁庭裁決：資訊來自網頁還是聊天機器人，沒有差別，公司都要負責。航空公司一共要付 812.02 加幣。', cite: ['moffatt', 'hill'] },
      { text: '拿結果去用的人也有責任。2023 年，美國有兩位律師把聊天機器人編出來的判決寫進書狀，被罰 5,000 美元。法官說，用可靠的 AI 工具幫忙沒有什麼不對，但是律師要替自己交出去的內容把關。', cite: ['mata'] },
      { text: '偏見從哪裡來。它從例子裡學，例子裡誰比較少，它就容易對誰比較不準。2018 年，兩位研究者測了三家公司「看臉判斷性別」的服務，其中 IBM 那一套，淺膚色男性的錯誤率是 0.3%，深膚色女性是 34.7%。沒有人故意這樣寫，是有人分開來測，才看得到。', cite: ['shades'] },
      { text: '我的資料能不能被拿去用。能認出是你的資料，就受《個人資料保護法》保護，蒐集的人要有正當的理由，也不能超過當初說好的用途。放在網路上看得到，不等於可以隨便拿。2024 年，荷蘭的個資保護機關就罰了一家抓網路照片做人臉搜尋的公司 3,050 萬歐元。', cite: ['privacy_act', 'clearview', 'techcrunch'] },
      { text: '作品呢。智慧財產局是台灣管著作權的機關，2026 年 12 月公布了指引，兩邊都談到：拿別人的作品來教 AI，算不算合理使用還不明確，它建議先取得授權；只下提示詞、沒有人的創意投入，生成的東西不受著作權保護，提示再多次也一樣。這份指引沒有法律拘束力，真的有爭議要由法院決定。', cite: ['tipo', 'tipo_guide'] },
      { text: '現在有哪些法規。台灣的《人工智慧基本法》2026 年 1 月 14 日施行，寫的是大原則，例如保護隱私、公平不歧視、出事要有人負責，並且要政府在兩年內檢討其他法規。它本身沒有罰則，會罰人的是各個領域的法律：例如用電腦合成別人的不實性影像、打算散布出去，可以判到五年，為了賺錢做的還會更重。', cite: ['basic_act', 'criminal'] },
      { text: '別的國家也在訂。歐盟的《人工智慧法》照風險分級：像替人民打社會分數這種直接禁止，用在教育、就業這類重要決定的要符合比較嚴的要求，一般用途管得很少；其中嚴的那一級延到 2027 年 12 月才開始適用。日本和韓國也已經有全國性的法律。', cite: ['eu', 'japan', 'korea'] },
    ],
    traps: [
      { wrong: '是機器人說的，公司可以不認帳', right: '仲裁庭沒有接受這個說法。決定用它來服務客人的是公司，它回答的內容就要由公司負責。', cite: ['moffatt'] },
      { wrong: '電腦只看數字，所以一定公平', right: '它學的是過去的例子。例子裡本來就有的偏差，它會照樣學起來，還用在每一個人身上。' },
      { wrong: '台灣的《人工智慧基本法》沒有罰則，所以出事不會怎樣', right: '其他法律照樣管得到。2026 年 8 月，數位產業署就因為廣告沒有標示 AI 做的人像，依詐欺犯罪危害防制條例罰了一家平臺業者 500 萬元。', cite: ['adi'] },
      { wrong: '我下的提示詞，所以生成的圖是我的著作', right: '照智慧局的指引，只下提示詞不夠。要有人的實際創意投入，而且受保護的只有人投入的那一部分。', cite: ['tipo_guide'] },
    ],
    tryit: [
      { prompt: '換一個情況：補習班的網站放了聊天機器人，它告訴你開課前都能全額退費。你報名後想退，補習班說規定只退七成，是機器人講錯了。照航空公司那一份裁決的想法，應該先找誰？', extends: 'review',
        options: ['機器人', '寫機器人的廠商', '補習班', '沒有人，網站上的話本來就只能參考'],
        answer: 2,
        why: ['它沒有辦法賠償，也不是它自己決定要站在那裡的。', '補習班之後可以自己去找廠商算帳，但你打交道的對象是補習班。', '是補習班決定用它來回答客人的，它說的話就像補習班說的。各地法律不同，真的遇到還是要看當地的規定。', '裁決說得很清楚，資訊來自網頁還是機器人沒有差別，公司都要對自己網站上的話負責。'] },
      { prompt: '學校想用 AI 從申請資料挑出「比較可能中途休學」的學生，用過去十年的紀錄來教它。最應該先檢查哪一件事？',
        options: ['程式跑得夠不夠快', '過去的紀錄裡，某些學生是不是特別少或特別常被標成休學', '畫面好不好看', '用的是不是最新的模型'],
        answer: 1,
        why: ['快慢重要，但是快速地做出不公平的決定，影響更大。', '它學的就是這些紀錄。以前的紀錄有偏差，它就會把同樣的偏差用在新的學生身上。', '介面跟判斷公不公平沒有關係。', '模型再新，拿有偏差的例子教，學到的還是一樣。'] },
      { prompt: '你請聊天機器人整理報告，它附了三本參考書，其中一本你怎麼都找不到。最好的做法是？',
        options: ['照樣放進去，註明是 AI 找的', '再問一次它，它說有就放', '刪掉那本，另外兩本也去查有沒有這本書、有沒有這樣寫', '把三本都換成比較有名的書'],
        answer: 2,
        why: ['註明來源很好，但是編造的書還是編造的，交出去的人是你。', '它可能很有把握地再編一次。', '有一本是假的，另外兩本也要親自查。這就是「拿結果去用的人」要做的事。', '換書名沒有解決問題，內容還是沒有人查過。'] },
    ],
    extra: [
      { text: '不只網頁和文字。2018 年，美國亞利桑那州有一輛測試中的自駕車撞死了路人。調查機關認為主要原因是車上的安全駕駛被手機分心，沒有看路，也指出公司的安全管理不足。最後被追究刑事責任的是那位安全駕駛，檢察官決定不起訴公司。你覺得這樣分對嗎？', cite: ['ntsb', 'azfamily'] },
      { text: '政府機關自己也有規矩。行政院的參考指引要求公務員：機密文書不能用生成式 AI 處理，不能把個人資料告訴它，也不能拿沒確認過的產出當成唯一依據。這三條拿來當自己的習慣也很好用。', cite: ['ey_guide'] },
    ],
    sources: [
      { id: 'moffatt', title: 'Moffatt 訴加拿大航空裁決書，2024 BCCRT 149（英文）', url: 'https://cdn.lawreportgroup.com/acuris/files/Cybersecurity-New/Utah%202024bccrt149.pdf' },
      { id: 'hill', title: '加拿大航空要為聊天機器人的話負責（《國會山報》報導，雅虎新聞轉載，英文）', url: 'https://ca.news.yahoo.com/air-canada-must-pay-refund-040527669.html' },
      { id: 'mata', title: 'Mata 訴哥倫比亞航空，律師引用編造判決的處分，2023 年（美國紐約南區聯邦地方法院文件，英文）', url: 'https://storage.courtlistener.com/recap/gov.uscourts.nysd.575368/gov.uscourts.nysd.575368.54.0_3.pdf' },
      { id: 'amazon', title: '亞馬遜停掉有偏見的招募工具（路透社 2018 年報導，雅虎財經轉載，英文）', url: 'https://finance.yahoo.com/news/amazon-scraps-secret-ai-recruiting-174002175.html' },
      { id: 'shades', title: 'Gender Shades 論文全文，2018 年（機器學習研究論文集，英文）', url: 'https://proceedings.mlr.press/v81/buolamwini18a/buolamwini18a.pdf' },
      { id: 'privacy_act', title: '個人資料保護法（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=I0050021' },
      { id: 'clearview', title: '荷蘭個資機關對 Clearview AI 的處分（歐洲資料保護委員會，英文）', url: 'https://www.edpb.europa.eu/news/national-news/2024/dutch-supervisory-authority-imposes-fine-clearview-because-illegal-data_en' },
      { id: 'techcrunch', title: '做人臉搜尋的公司被荷蘭罰款（科技媒體 TechCrunch，英文）', url: 'https://techcrunch.com/2024/09/03/clearview-ai-hit-with-its-largest-gdpr-fine-yet-as-dutch-regulator-considers-holding-execs-personally-liable' },
      { id: 'tipo', title: '公布生成式人工智慧著作權指引的新聞稿，2026 年 12 月 24 日（經濟部智慧財產局）', url: 'https://www.tipo.gov.tw/tw/tipo1/891-105843.html' },
      { id: 'tipo_guide', title: '《生成式人工智慧著作權指引》1.0 版全文（經濟部智慧財產局，PDF）', url: 'https://www.tipo.gov.tw/wSite/public/Attachment/008/f1798094656469.pdf' },
      { id: 'basic_act', title: '人工智慧基本法（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=H0160093' },
      { id: 'criminal', title: '刑法第 319 條之 4（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawSingle.aspx?pcode=C0000001&flno=319-4' },
      { id: 'fraud_act', title: '詐欺犯罪危害防制條例第 31 條、第 40 條（全國法規資料庫）', url: 'https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0080226' },
      { id: 'adi', title: '違反第 31 條的處分紀錄，2026 年 8 月 14 日（數位發展部數位產業署）', url: 'https://moda.gov.tw/ADI/antifraud/admin0620/ad/16520' },
      { id: 'eu', title: '歐盟《人工智慧法》的風險分級與適用日期（歐盟執委會，英文）', url: 'https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai' },
      { id: 'japan', title: '日本的人工智慧法（日本內閣府，日文）', url: 'https://www8.cao.go.jp/cstp/ai/ai_act/ai_act.html' },
      { id: 'korea', title: '韓國《人工智慧基本法》施行（韓國科學技術資訊通信部，英文）', url: 'https://www.msit.go.kr/eng/bbs/view.do?bbsSeqNo=42&mId=4&mPid=2&nttSeqNo=1214&sCode=eng' },
      { id: 'ntsb', title: '2018 年自駕測試車事故調查（美國國家運輸安全委員會，英文）', url: 'https://www.ntsb.gov/investigations/Pages/HWY18MH010.aspx' },
      { id: 'azfamily', title: '自駕測試車的安全駕駛認罪，2023 年（亞利桑那州地方電視台，英文）', url: 'https://www.azfamily.com/2023/07/28/backup-driver-pleads-guilty-endangerment-after-self-driving-car-kills-woman-tempe/' },
      { id: 'ey_guide', title: '行政院及所屬機關使用生成式 AI 參考指引（國家科學及技術委員會）', url: 'https://www.nstc.gov.tw/nstc/attachments/da74d556-5b1b-4cbd-9015-901cce87ff91' },
    ],
    // 沙盒：每個案例都要自己找出誰負責，找到才能看下一個
    sandbox: {
      ops: [...ROLES.map(({ op, link }) => ({ op, label: roleName(link) })), { op: 'next', label: '看下一個案例' }],
      hint: '這是真的發生過的事：機器人答錯了，該找誰負責？按你猜的那一個，猜錯沒關係，再往回找。',
      errors: { left: '還沒找到誰負責，先猜猜看。', found: '這一個已經找到了，按「看下一個案例」。', done: '五個案例都找完了。有受罰的那四次，找的都是人或公司，沒有一次是 AI 自己負責。' },
      init() { return { at: 0, tried: [], last: null, error: null }; },
      apply(s, op) {
        const found = s.tried.includes(CASES[s.at].who), end = s.at === CASES.length - 1;
        if (found && end) return { ...s, last: { op }, error: 'done' };
        if (op === 'next') return found ? { at: s.at + 1, tried: [], last: { op }, error: null } : { ...s, last: { op }, error: 'left' };
        return found ? { ...s, last: { op }, error: 'found' } : { ...s, tried: [...s.tried, ROLES.find(r => r.op === op).link], last: { op }, error: null };
      },
      label(op, s) {
        const c = CASES[s.at];
        if (op === 'next') return `第 ${s.at + 1} 個案例，一共 ${CASES.length} 個\n這一次該找誰？`;
        const { link } = ROLES.find(r => r.op === op);
        if (link === c.who) return `${link === null ? '沒錯，沒有人受罰' : `找到了：${roleName(link)}`}\n${c.ruling}`;
        return `${link === null ? '這一次真的有人要負責' : `這一次不是找${roleName(link)}`}\n再找找看`;
      },
    },
    // 上面是案例，下面五個環節由上往下；出事的那一格黃色、找到的那一格藍色，猜過不是的在右邊標字
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, TOP = 76, BOX_W = 176, BOX_H = 32, GAP = 12, H = TOP + LINKS.length * (BOX_H + GAP) - GAP + 6;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const c = CASES[s.at];
      svgText(svg, W / 2, 12, c.name, 15);
      c.what.forEach((text, i) => svgText(svg, W / 2, 34 + i * 18, text, 13));
      LINKS.forEach((name, i) => {
        const y = TOP + i * (BOX_H + GAP), tried = s.tried.includes(i), pays = tried && c.who === i, here = c.where === i;
        svg.append(rc.rectangle(4, y, BOX_W, BOX_H, { ...line, fill: pays ? FILL : here ? NEW : '#ffffff', seed: 620 + i }));
        svgText(svg, 4 + BOX_W / 2, y + BOX_H / 2, name, 14);
        const mark = here ? '← 出事在這裡' : pays ? '← 要負責的' : tried ? '← 不是這裡' : null;
        if (mark) svgText(svg, 4 + BOX_W + 66, y + BOX_H / 2, mark, 13);
        if (i < LINKS.length - 1) svg.append(rc.line(4 + BOX_W / 2, y + BOX_H + 2, 4 + BOX_W / 2, y + BOX_H + GAP - 2, { ...line, seed: 630 + i }));
      });
      return svg;
    },
  };
  page.cases = { LINKS, ROLES, CASES };   // 測試拿它核對案例
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('ai_intro', 'ai_ethics', page);
})(typeof window !== 'undefined' ? window : globalThis);
