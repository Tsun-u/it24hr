// classroom/security/ai_attacks.js — 資訊安全小教室「AI 讓攻擊變多了嗎」這一頁：講義內容、攻守比速度的沙盒、兩條時間長條的圖（寫法見 classroom-handout skill）
(function (root) {
  // 假設的天數：對方找到洞要幾天、我們補好要幾天。每打開一項，天數就變短；兩步驟驗證是慢了一步時的第二道門
  const DAYS = { find: 14, findAI: 3, fix: 10, fixAI: 5, fixAuto: 1 }, MAX = 15;
  const findDays = (s) => (s.on.includes('attack') ? DAYS.findAI : DAYS.find);
  const fixDays = (s) => (s.on.includes('auto') ? DAYS.fixAuto : s.on.includes('defend') ? DAYS.fixAI : DAYS.fix);
  const late = (s) => Math.max(0, fixDays(s) - findDays(s));
  const ERRORS = { on: '這一項已經打開了' };

  const page = {
    layout: 'math',
    notice: { text: '這一塊變得很快，數字和案例是 2026 年 12 月查到的。這一頁的內容僅供參考，要引用的時候，請再查一次最新的說法。', updated: '2026-12-25' },
    analogy: '新聞又說：「因為 AI，網路攻擊變多了。」聽起來像有一個很聰明的機器人，正在挑下一個要攻擊的人。AI 到底替攻擊的人做了什麼？',
    guess: {
      prompt: '你覺得 AI 最主要幫攻擊的人做到什麼？',
      options: ['發明出以前完全沒有的攻擊方法', '把原本就有的手法，做得更快、更大量', '自己決定要攻擊誰', '讓密碼和更新都失去作用'],
      goal: '聽懂「因為 AI，攻擊變多」在說什麼，也知道自己該做的事有沒有變。',
      answer: 1,
      why: [
        '新的手法不是沒有，但資安院觀察到的，多半還是找沒更新的地方、試弱密碼這些老方法。',
        '一樣是找洞、試密碼、寫假訊息，只是以前一個人慢慢做，現在有一群不會累的幫手。',
        '資安院說的案例裡，目標和做法是人先設定好的，AI 照著去做。',
        '更新和好的密碼還是有用，因為對方走的多半是那幾扇門。',
      ],
    },
    summary: 'AI 替攻擊的人做的，主要是把老方法變快、變多、變便宜。所以「攻擊變多」是真的，「沒救了」不是真的：防守的人也在用 AI 搶先找洞，而對方走的多半還是那幾扇門。更新、不重複的密碼、兩步驟驗證、先查證再動作，這些事沒有變，只是愈來愈不能拖。下次聽到「因為 AI」，多問一句：它讓哪一件事變快了？',
    frames: ['attack', 'defend', 'auto', 'two'],
    concept: [
      { text: '想像有人沿著一條街，一家一家試門有沒有鎖。以前他只有兩隻手，會先挑看起來有錢的那幾家。現在他有一群不會累的幫手，可以把整條街全部試過一遍。國家資通安全研究院（資安院）2026 年 12 月的說法就是這樣：AI 沒有改變攻擊的基本流程，但是門檻變低、範圍變大，留給大家修補的時間變短。', cite: ['nics'] },
      { text: '所以小公司和一般人也會碰到。不是因為被盯上，是因為整片掃過去的時候，剛好你的門沒鎖。英國國家網路安全中心（NCSC，英國政府的資安機關）2025 年的評估也說，從漏洞公開到有人拿來攻擊，已經縮短到幾天，AI 幾乎一定會讓它更短。', cite: ['nics', 'ncsc'], see: 'security/cve' },
      { text: '騙人的訊息也變得更像真的。美國聯邦調查局（FBI）2024 年提醒，有人用 AI 寫出沒有錯字的訊息，也有人用一小段聲音模仿家人，打電話說出事了、急著要錢。', cite: ['fbi'], see: 'security/scams' },
      { text: '那防守的人呢？他們也在用。據 iThome 引述數位發展部的說法，台灣用四家國際公司的 AI 模型檢查政府系統，到 2026 年 12 月 6 日做了 64 次，找出 2,174 個嚴重和高風險的漏洞，並開始修補。這些洞本來就在那裡，差別是誰先找到。不過找到只是第一步，補完才算數。', cite: ['ithome'] },
      { text: '不過兩邊不是自動打平。NCSC 說，跟得上的和跟不上的會愈差愈多，沒有人照顧的舊系統會更危險。AI 偶爾也會找到以前沒人發現的新弱點，所以防守的人也要一直跟著更新。', cite: ['ncsc'], see: 'security/quantum' },
      { text: '看到這裡，你可能會想問：既然攻擊的人也在用，為什麼大家還要繼續發展 AI？有人主張放慢，有人主張加快，各有各的理由。這個問題放在人工智慧概論，那一頁把每一方說了什麼都列出來。', see: 'ai_intro/ai_debate' },
      '對你來說，要做的事沒有變：打開自動更新、重要的帳號用不重複的密碼加上兩步驟驗證、聽到很急的事先自己查證。以前晚一個月做可能沒事，現在別拖那麼久。',
      { text: '還有一個新的入口，是我們自己用的 AI 工具。它跟其他 App 一樣，拿到的權限愈多，出事的時候影響愈大。讓它讀信箱、開檔案、替你操作網頁之前，先想想：做這件事，真的需要給這麼多嗎？密碼、驗證碼和別人的個人資料，不要貼給它。', see: 'security/malware' },
    ],
    // 對方找到洞的天數和我們補好的天數比快慢；再打開兩步驟驗證當第二道門
    sandbox: {
      hint: '一開始我們補得比對方找得快。先讓攻擊的人用 AI，看看差幾天，再想辦法追回來。天數都是假設的。',
      errors: ERRORS,
      ops: [
        { op: 'attack', label: '攻擊的人用 AI' }, { op: 'defend', label: '防守的人也用 AI 找洞' },
        { op: 'auto', label: '打開自動更新' }, { op: 'two', label: '加上兩步驟驗證' },
      ],
      init() { return { on: [], last: null, error: null }; },
      apply(s, op) {
        return s.on.includes(op) ? { ...s, last: { op }, error: 'on' } : { on: [...s.on, op], last: { op }, error: null };
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const gap = late(s), race = gap ? `我們慢了 ${gap} 天，門空著 ${gap} 天` : '這一次，我們先補好了';
        return {
          attack: `對方找洞從 ${DAYS.find} 天變成 ${DAYS.findAI} 天\n${race}`,
          defend: `我們搶先找到洞，補好只要 ${fixDays(s)} 天\n${race}`,
          auto: `更新一出來就裝，只要 ${fixDays(s)} 天\n${race}`,
          two: gap ? `還是慢了 ${gap} 天，但密碼被偷也登不進去\n第二道門替你爭取時間` : '就算哪一天慢了一步，還有第二道門\n不把希望全放在同一道',
        }[op];
      },
    },
    traps: [
      { wrong: '這些攻擊是 AI 自己決定要做的', right: '至少在資安院描述的案例裡，是攻擊的人先替 AI 設定好角色和流程，它再照著一步一步做。看到這類新聞，可以多問一句：是誰在用它？', cite: ['nics'] },
      { wrong: '我又不是大人物，AI 不會找上我', right: '整片掃描的時候，不看你是誰，只看門有沒有鎖。先把最容易被試開的門鎖好，才不會第一輪就被掃到。', cite: ['nics'] },
      { wrong: '有 AI 幫忙防守，我就不用管了', right: 'AI 找得到公司和政府系統裡的洞，但按下更新、不把驗證碼唸給別人聽，還是要靠你自己。', cite: ['fbi'], see: 'security/stay_updated' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你幫家裡的小店做了一個網站，三年沒有更新。朋友說：「AI 那麼厲害，更新也沒用啦。」哪一句回答最有道理？',
        options: ['他說得對，那就不用更新了', '小店沒有人會攻擊，放著就好', '把網站的名字改掉，AI 就找不到了', '三年沒更新的洞最容易被掃到，更新至少擋掉這一批'],
        answer: 3,
        why: [
          '對方用 AI 找的，多半是已經公開、只是還沒補的洞。更新補的正是那些洞。',
          '整片掃描不挑對象，小店的網站一樣會被掃到。',
          '網站只要連得上，就掃得到，改名字躲不掉。',
          '更新不能保證什麼都擋得住，但最容易被掃到的，就是這種公開很久、一直沒補的洞。先從這裡補起。',
        ],
      },
      {
        prompt: '接到電話，聲音跟你弟弟一模一樣，哭著說出車禍、急著要錢。最好的下一步是什麼？',
        options: ['仔細聽聲音像不像', '掛掉，打他平常用的號碼', '先匯一半過去', '請他在電話裡多說幾句話'],
        answer: 1,
        why: [
          '聲音已經可以模仿得很像，靠耳朵聽不準。',
          '換一條你自己選的路去確認。打不通就找其他家人，真的出事也不差這幾分鐘。',
          '錢出去就很難追回來。',
          '說得愈多，他愈有機會讓你更慌。',
        ],
      },
      {
        prompt: '新聞標題：「AI 找出兩千多個政府系統漏洞！」怎麼理解比較準確？',
        options: ['政府系統被 AI 入侵了兩千多次', 'AI 製造了兩千多個漏洞', '要看是誰找的、找到之後做了什麼', '政府系統比較爛'],
        answer: 2,
        why: [
          '找出漏洞不等於被入侵。這則說的是自己人先找出來。',
          '漏洞本來就在那裡，AI 是把它找出來。',
          '防守的人找到，就能先補好；攻擊的人先找到，就是另一回事。同一個數字，意思差很多。',
          '每一套系統都會有洞。願意去找、找到就補，才是重點。',
        ],
      },
    ],
    extra: [
      { text: '用 AI 找洞、補洞已經有人辦過比賽。美國國防部的研究機構 DARPA 辦了兩年，2025 年 8 月公布決賽結果：參賽的系統在題目裡找出 54 個事先放進去的漏洞，自動補好 43 個；另外還找到 18 個主辦單位不知道的真漏洞，通報給負責維護的人。得獎的工具公開給大家用。', cite: ['darpa'] },
    ],
    sources: [
      { id: 'nics', title: '國家資通安全研究院〈AI 工具加速掃描與漏洞利用，資安院籲企業縮減對外攻擊面、加快漏洞修補〉，2026 年 12 月 3 日', url: 'https://www.nics.nat.gov.tw/latest_news/announcements/News/81b50c09-1986-43c8-8f80-18c3bd1ef98d/' },
      { id: 'ncsc', title: '英國國家網路安全中心（NCSC）〈Impact of AI on cyber threat from now to 2027〉，2025 年 5 月 7 日（英文）', url: 'https://www.ncsc.gov.uk/report/impact-ai-cyber-threat-now-2027' },
      { id: 'fbi', title: '美國聯邦調查局（FBI）〈Criminals Use Generative Artificial Intelligence to Facilitate Financial Fraud〉，2024 年 12 月 3 日（英文）', url: 'https://www.ic3.gov/PSA/2024/PSA241203' },
      { id: 'ithome', title: 'iThome〈臺灣政府取得 4 大先進 AI 模型，資安院已找出 2,174 個嚴重及高風險漏洞〉，2026 年 12 月 14 日', url: 'https://www.ithome.com.tw/news/181277' },
      { id: 'darpa', title: '美國國防高等研究計畫署（DARPA）〈AI Cyber Challenge marks pivotal inflection point for cyber defense〉，2025 年 8 月 8 日（英文）', url: 'https://www.darpa.mil/news/2025/aixcc-results' },
    ],
    // 兩條長條比天數：上面是對方找到洞，下面是我們補好；慢的那一段是紅的。最下面是第二道門
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 172; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      const find = findDays(s), fix = fixDays(s), at = (d) => 12 + (d / MAX) * 296, op = s.error ? null : s.last?.op;
      const bar = (from, to, y, fill, seed) => { if (to > from) svg.append(rc.rectangle(at(from), y, at(to) - at(from), 28, { ...opt, fill, seed })); };
      svgText(svg, 68, 14, `對方找到洞：${find} 天`, 13); bar(0, find, 26, op === 'attack' ? NEW : '#e5e7eb', 3);
      svgText(svg, 62, 74, `我們補好：${fix} 天`, 13); bar(0, Math.min(find, fix), 86, op === 'defend' || op === 'auto' ? NEW : FILL, 5); bar(find, fix, 86, '#f6b8a8', 6);
      const two = s.on.includes('two');
      svg.append(rc.rectangle(12, 130, 146, 32, { ...opt, fill: late(s) ? '#f6b8a8' : '#d9ead3', seed: 8 })); svgText(svg, 85, 146, late(s) ? `門空著 ${late(s)} 天` : '先補好了', 13);
      svg.append(rc.rectangle(164, 130, 144, 32, { ...opt, fill: two ? '#d9ead3' : '#ffffff', seed: 9 })); svgText(svg, 236, 146, two ? '有第二道門' : '沒有第二道門', 13);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'ai_attacks', page);
})(typeof window !== 'undefined' ? window : globalThis);
