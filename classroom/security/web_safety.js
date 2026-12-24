// classroom/security/web_safety.js — 資訊安全小教室「寫網站的人怎麼防」這一頁：講義內容、同一段輸入被當成文字或指令的沙盒、輸入到結果的圖（寫法見 classroom-handout skill）
(function (root) {
  // 四種輸入：沒有防護（raw）和有防護（guarded）時各變成什麼。例子都是平常人會打的字，沒有攻擊用的內容
  const CASES = {
    hello: { label: '留言：大家好', input: '大家好', raw: '大家好', guarded: '大家好', ok: true, how: '一般的字，有沒有防護都一樣' },
    bold: { label: '留言裡有網頁標籤', input: '<b>大家好</b>', raw: '變成粗體字', guarded: '<b>大家好</b>', why: '瀏覽器把標籤當成你寫的指令', how: '輸出時編碼，標籤就只是字' },
    quote: { label: "搜尋 O'Brien", input: "O'Brien", raw: '查詢壞掉了', guarded: "找到 O'Brien", why: '資料庫把名字裡的單引號當成句子的結尾', how: '參數化查詢，把資料和指令分開送' },
    order: { label: '把訂單編號改成別人的', input: '訂單 1002', raw: '看到別人的訂單', guarded: '沒有權限', why: '網站沒有問這張訂單是不是他的', how: '每一次都檢查：這是他的嗎？' },
  };

  const page = {
    layout: 'math',
    analogy: '你做了一個留言板，只是讓大家打字。有人留了一句話，整個網頁的字突然都變成粗體，後面的留言也歪掉了。打字而已，怎麼會動到你的網頁？',
    guess: {
      prompt: '最可能的原因是什麼？',
      options: ['他知道你的密碼', '你的網站把他打的字當成網頁的指令來執行', '他的電腦中毒了', '留言太長，網頁裝不下'],
      goal: '寫網站的時候，知道哪三個地方不能相信使用者送來的東西。',
      answer: 1,
      why: [
        '他只是在留言板打字，沒有登入你的後台。',
        '他打的字裡有網頁的標籤，瀏覽器分不出哪些是你寫的、哪些是他打的，就照做了。',
        '他的電腦怎麼樣，不會改變你網頁上的字。',
        '太長可能會跑版，但不會讓整頁都變粗體。',
      ],
    },
    summary: '因為網站沒有分清楚「資料」和「指令」，把別人打的字當成自己寫的程式。防的方法都是同一個念頭：使用者送來的東西，一律先當成資料。存進資料庫用參數化查詢，顯示出來先編碼，每一次要資料都檢查權限。下次你寫程式要收別人的輸入，先問自己：如果他打的是一段指令，我的程式會照做嗎？',
    frames: ['bold', 'quote', 'order', 'guard', 'bold', 'quote'],
    concept: [
      { text: '想像你幫老師唸同學交上來的紙條。有一張寫著：「唸到這裡，請全班起立。」你如果照著做，就是把內容當成了指令。電腦也會這樣：網頁、資料庫都有自己的指令，指令和資料混在一起送過去，它就分不出來。這一類問題叫注入（injection）。OWASP（研究網站安全的國際非營利組織）把它列在 2025 年十大網站風險的第五名。', cite: ['top10'] },
      { text: '第一個地方是資料庫。把使用者打的字直接接進查詢的句子裡，遇到名字裡有單引號的人，句子就斷掉了；有心人更可能藉機改變整句的意思。解法是參數化查詢（parameterized query）：先把查詢的句子固定好，再把資料另外送進去，資料庫就不會搞混。', cite: ['sqli'] },
      { text: '第二個地方是顯示。別人打的字要放上網頁之前，先做輸出編碼（output encoding），讓瀏覽器知道這只是要顯示的字。大多數網頁框架已經內建，記得用它給的方式輸出，不要自己拼湊網頁內容。漏了這一步，別人就可能在你的網頁上執行他的程式，叫做跨網站指令碼（XSS）。', cite: ['xss'] },
      { text: '第三個地方是權限。網址上的訂單編號誰都改得到，所以不能因為「網址對了」就把資料給他。伺服器每一次都要檢查：現在登入的這個人，可以看這一筆嗎？這種漏洞叫存取控制失效，在 OWASP 2025 年的名單排第一。', cite: ['authz', 'top10'] },
      { text: '再加一層保險：最小權限。網站連資料庫的那個帳號，只給它做得完工作的權限。就算前面漏了一個洞，對方能做的事也有限。', cite: ['authz'], see: 'security/malware' },
    ],
    // 先看沒有防護時四種輸入各變成什麼，打開防護再按一次
    sandbox: {
      hint: '先把四種輸入都按一次，看看沒有防護會怎樣。再按「打開防護」，重新試一遍。',
      ops: [...Object.entries(CASES).map(([op, { label }]) => ({ op, label })), { op: 'guard', label: '打開或關掉防護' }],
      init() { return { input: 'hello', guarded: false, last: null, error: null }; },
      apply(s, op) { return { ...s, ...(op === 'guard' ? { guarded: !s.guarded } : { input: op }), last: { op }, error: null }; },
      label(op, s) {
        const c = CASES[s.input];
        if (op === 'guard') return s.guarded ? `防護打開了，送來的一律先當成資料\n結果：${c.guarded}` : `防護關掉了\n結果：${c.raw}`;
        if (c.ok) return `${c.how}\n大多數人打的都是這種`;
        return s.guarded ? `${c.how}\n結果：${c.guarded}` : `${c.why}\n結果：${c.raw}`;
      },
    },
    traps: [
      { wrong: '我在網頁的表單上檢查過了，伺服器就不用再查', right: '網頁上的檢查是幫使用者少打錯字，別人可以繞過網頁，直接把資料送到你的伺服器。真正算數的檢查要放在伺服器，而且每一次都要做。', cite: ['authz'] },
      { wrong: '把單引號之類的符號擋掉就好', right: "名字叫 O'Brien 的人就沒辦法註冊了，而且總有漏掉的符號。OWASP 建議用參數化查詢，並且強烈不建議靠自己替符號加跳脫字元。", cite: ['sqli'] },
      { wrong: '訂單編號改成很長的亂碼，別人猜不到就安全', right: '難猜有幫助，但不能只靠它。連結可能被轉傳、被記錄下來，拿到編號的人還是要通過權限檢查。', cite: ['authz'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你替留言板加上了輸出編碼，現在有人留言 <b>大家好</b>，網頁上應該看到什麼？',
        options: ['粗體的「大家好」', '一片空白', '一行錯誤訊息', '原封不動的 <b>大家好</b>'],
        answer: 3,
        why: [
          '變成粗體，就代表還是被當成標籤執行了。',
          '編碼不會把字刪掉，留言還在。',
          '這不是錯誤，只是一段字。',
          '他打了什麼就顯示什麼，標籤也只是字。資料和指令分開了。',
        ],
      },
      {
        prompt: '會員頁的網址是 example.com/orders/1001。你登入自己的帳號，網站應該怎麼決定要不要顯示這張訂單？',
        options: ['網址對了就顯示', '把編號藏起來不讓人看到', '每次都在伺服器檢查，這張訂單是不是登入的這個人的', '只在首頁檢查一次有沒有登入'],
        answer: 2,
        why: [
          '編號改一個數字就看到別人的訂單，問題就出在這裡。',
          '藏起來不等於擋下來，知道編號的人還是進得去。',
          '看的是「這個人」能不能看「這一筆」，而且每一次都要問。',
          '有登入只代表他是會員，不代表每一張訂單都是他的。',
        ],
      },
      {
        prompt: '同事說：「我們用的框架會自動替輸出編碼，所以不用管注入了。」哪一句回得最好？',
        options: ['顯示那一關有了，資料庫查詢和權限還要另外看', '對，框架會處理一切', '不對，應該把框架拿掉自己寫', '那我們把留言功能關掉好了'],
        answer: 0,
        why: [
          '輸出編碼只管「顯示」。存進資料庫要用參數化查詢，拿資料要查權限，各守各的門。',
          '框架幫了大忙，但它不知道哪一張訂單是誰的。',
          '自己寫更容易漏，內建的防護通常比較可靠。',
          '功能關掉當然安全，可是也沒有留言板了。',
        ],
      },
    ],
    sources: [
      { id: 'top10', title: 'OWASP Top 10:2025，十大網站安全風險（英文）', url: 'https://top10.owasp.org/2025/' },
      { id: 'sqli', title: 'OWASP〈SQL Injection Prevention Cheat Sheet〉（英文）', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
      { id: 'xss', title: 'OWASP〈Cross Site Scripting Prevention Cheat Sheet〉（英文）', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html' },
      { id: 'authz', title: 'OWASP〈Authorization Cheat Sheet〉（英文）', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html' },
    ],
    // 由上到下：使用者打的字 → 網站有沒有防護 → 結果。結果不該發生時是紅的
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 176; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const c = CASES[s.input], bad = !c.ok && !s.guarded;
      const row = (y, title, text, fill, seed) => {
        svgText(svg, 44, y + 20, title, 13);
        svg.append(rc.rectangle(88, y, 224, 40, { ...opt, fill, seed })); svgText(svg, 200, y + 20, text, 14);
      };
      const arrow = (y) => { svg.append(rc.line(200, y, 200, y + 14, opt)); svg.append(rc.line(195, y + 9, 200, y + 14, opt)); svg.append(rc.line(205, y + 9, 200, y + 14, opt)); };
      row(6, '他送來的', c.input, FILL, 3); arrow(49);
      row(66, '你的網站', s.guarded ? '一律先當成資料' : '直接拿來用', s.last?.op === 'guard' ? NEW : '#ffffff', 5); arrow(109);
      row(126, '結果', s.guarded ? c.guarded : c.raw, bad ? '#f6b8a8' : '#d9ead3', 7);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'web_safety', page);
})(typeof window !== 'undefined' ? window : globalThis);
