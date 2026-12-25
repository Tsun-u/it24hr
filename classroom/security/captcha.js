// classroom/security/captcha.js — 資訊安全小教室「我不是機器人」這一頁：講義內容、替登入頁加防護、再派兩種人來試的沙盒，每一代長什麼樣子的圖（寫法見 classroom-handout skill）
(function (root) {
  // 每一代：靠什麼分辨（by）、現在怎麼樣（now）
  const GENS = {
    text: { name: '扭曲的英文字', by: '字扭到機器認不出來', now: '2014 年 Google 自家的 AI 已經解得比人還準' },
    image: { name: '選出有紅綠燈的圖', by: '看圖說故事，機器不會', now: '2024 年有研究團隊全部解開' },
    check: { name: '我不是機器人', by: '看你打勾前後的動作和瀏覽紀錄', now: '覺得可疑，才再拿圖片出來考你' },
    score: { name: '什麼都不用按', by: '在背後看瀏覽器和操作，打一個分數', now: '你沒感覺，網站自己決定要不要多問一步' },
  };
  // 三層防護，和兩種來試的人。tryDoor 回傳結果（stop 擋下、slow 擋一部分、in 進去）和原因
  const LAYERS = { captcha: '圖形驗證', limit: '限制次數', two: '兩步驟驗證' };
  const VISITORS = { bot: '亂試密碼的機器人', human: '拿到你密碼的人' };
  const RESULT = { stop: '擋下來了', slow: '只擋住一部分', in: '進去了' };
  function tryDoor(layers, who) {
    if (layers.includes('two')) return ['stop', '就算密碼是對的，沒有你的手機也進不來'];
    if (who === 'human') {
      if (layers.includes('captcha')) return ['in', '他是真人，自己打個勾就過去了'];
      return ['in', layers.includes('limit') ? '他知道密碼，一次就對，不用試很多次' : '他知道密碼，直接登入'];
    }
    if (layers.includes('limit')) return ['stop', '錯幾次就要等，不能一秒試好幾組了'];
    return layers.includes('captcha') ? ['slow', '便宜的機器人停下來了，會解題的還是過得去'] : ['in', '沒有人攔，它一秒試好幾組，早晚試中'];
  }

  // 上面三格是防護，加上的變綠；下面兩列是來試的人和結果
  function drawDoor({ rough, svgEl, svgText, INK, NEW }, s) {
    const W = 320, H = 172; const svg = svgEl(W, H); const rc = rough.svg(svg);
    const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
    const COLOR = { stop: '#d9ead3', slow: NEW, in: '#f6b8a8' };
    svgText(svg, W / 2, 12, '你的登入頁', 13);
    Object.entries(LAYERS).forEach(([id, name], i) => {
      const x = 8 + i * 103, on = s.layers.includes(id);
      svg.append(rc.rectangle(x, 26, 96, 36, { ...opt, fill: on ? COLOR.stop : '#ffffff', seed: 70 + i })); svgText(svg, x + 48, 44, on ? name : `沒有${name}`, 12);
    });
    Object.entries(VISITORS).forEach(([id, name], i) => {
      const y = 80 + i * 46, result = s.tried.includes(id) ? tryDoor(s.layers, id)[0] : null;
      svgText(svg, 72, y + 18, name, 13);
      svg.append(rc.rectangle(144, y, 168, 36, { ...opt, fill: result ? COLOR[result] : '#ffffff', seed: 80 + i })); svgText(svg, 228, y + 18, result ? RESULT[result] : '還沒試', 14);
    });
    return svg;
  }

  const page = {
    layout: 'math',
    analogy: '登入前要先認一串歪七扭八的英文字，你看了三次都打錯。它說這是為了擋機器人。可是，機器人真的比你更不會認嗎？',
    guess: {
      prompt: '同一批扭曲的字，讓真人和機器人各認一次，現在誰比較準？',
      options: ['真人，因為字是給人看的', '差不多', '看字扭得多厲害，愈扭愈對真人有利', '機器人'],
      goal: '說得出那個框框在擋什麼，還有為什麼不能只靠它。',
      answer: 3,
      why: [
        '以前是這樣，現在反過來了。',
        '差得不少，而且是機器人贏。',
        '扭得愈厲害，真人先看不懂。Google 測的正是最難的那一種，機器還是認得出來。',
        '2023 年的研究找了 1,400 人實測，扭曲的字真人大約答對五到八成；文獻裡的機器人超過九成九，還不用一秒。',
      ],
    },
    summary: '認字這件事，機器人早就贏了，打錯不是你的問題。所以圖形驗證一直換樣子：從考你認字、認圖，變成在背後看你的動作像不像人。它擋的是大量、便宜的自動嘗試，擋不住專門盯上你的人。下次看到「我不是機器人」，就知道它是一道減速丘，後面還要有限制次數和兩步驟驗證。',
    frames: ['text', 'image', 'check', 'score'],
    concept: [
      { text: '網站為什麼要擋機器人？因為機器人不會累。它可以一秒試好幾組帳號密碼、搶光所有的票、在留言板貼滿廣告。CAPTCHA（圖形驗證，也有人叫它圖形驗證碼）就是出一題人會、機器不會的題目。它跟手機收到的那六位數驗證碼是兩回事：這個問「你是不是人」，那個問「你是不是本人」。這個名字來自 2003 年卡內基美隆大學等人的論文，他們說的條件是：多數人能通過，當時的電腦程式過不了。', cite: ['cmu'] },
      { text: '第一代考認字。問題是機器愈學愈會。Google 在 2014 年公布，他們的 AI 解最難的那種扭曲文字，正確率有 99.8%，所以不能再只靠它。同一篇文章推出了「我不是機器人」的打勾框，覺得可疑時，再請你選圖片。', cite: ['g2014'] },
      { text: '選圖片也撐不久。2024 年有研究團隊用影像辨識模型，把 Google 第二版圖形驗證的圖片題全部解開，還發現它很看重瀏覽器的 Cookie 和瀏覽紀錄。也就是說，打勾和圖片只是看得到的部分，它同時在看你平常像不像一個真人。', cite: ['v2'] },
      { text: '到了第三版，連框框都不見了。它在背後打一個分數，告訴網站這次操作有多可疑，讓網站決定要放行，還是多問一步。Cloudflare（替很多網站擋攻擊的網路公司）的 Turnstile 則是讓你的瀏覽器在背後解幾道小題目，多半不會打擾你。', cite: ['v3', 'turnstile'] },
      { text: '那到底哪一種擋得住？沒有一種能單獨擋住。OWASP（研究網站安全的國際非營利組織）的說法是，把它當成多層防護的其中一層，讓攻擊更花時間、更花錢，不要當成根本的預防。真正盯上某個人的攻擊，要靠兩步驟驗證。', cite: ['owasp'] },
    ],
    // 圖解看四代圖形驗證；沙盒換讀者替登入頁加防護
    sandbox: {
      hint: '目標：讓兩種人都進不來。先只加「圖形驗證」，派兩種人來試，看它擋得住誰、擋不住誰，再決定還要加什麼。',
      ops: [
        ...Object.entries(LAYERS).map(([op, name]) => ({ op, label: name })),
        { op: 'bot', label: '派機器人來試' }, { op: 'human', label: '派拿到密碼的人來試' },
      ],
      init() { return { gen: 'text', layers: [], tried: [], last: null, error: null }; },
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        if (GENS[op]) return done({ gen: op });
        if (VISITORS[op]) return done({ tried: s.tried.includes(op) ? s.tried : [...s.tried, op] });
        return done({ tried: [], layers: s.layers.includes(op) ? s.layers.filter(id => id !== op) : [...s.layers, op] });
      },
      label(op, s) {
        if (GENS[op]) return `靠什麼分辨：${GENS[op].by}\n${GENS[op].now}`;
        if (LAYERS[op]) return `${s.layers.includes(op) ? '加上' : '拿掉'}${LAYERS[op]}\n派人來試試看`;
        const [result, why] = tryDoor(s.layers, op);
        return `${VISITORS[op]}：${RESULT[result]}\n${why}`;
      },
    },
    traps: [
      { wrong: '沒有跳出題目，就是網站沒有在擋', right: '自動通過，多半是它已經在背後看過了。要你親手打字的那種看起來最認真，反而最容易被機器解開。看起來有在驗證，跟真的比較安全，是兩件事。', cite: ['g2014', 'v3'] },
      { wrong: '有圖形驗證，帳號就不會被盜', right: '它擋的是大量亂試的機器。拿到你密碼的真人，自己打個勾就過去了。守住帳號，要靠不重複的密碼和兩步驟驗證。', cite: ['owasp'], see: 'security/two_step' },
      { wrong: '自己寫一個圖形驗證，掌握在自己手上最安全', right: '自己掌握，不等於安全。破解的方法一直在進步，自己寫的要有人一直跟著改；沒人維護，它就變成大家以為有鎖、其實推得開的門。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '有個網站決定把字扭得更厲害，讓機器人認不出來。最可能的結果是什麼？',
        options: ['機器人被擋住，真人不受影響', '真人更常打錯，機器人照樣認得出來', '真人和機器人都被擋住', '沒有任何改變'],
        answer: 1,
        why: [
          '最難的那種，機器在 2014 年就已經認得出來了。',
          '題目變難，先被難倒的是人，尤其是視力不好、用小螢幕的人。',
          '機器還是認得出來，被擋住的主要是真人。',
          '真人會更辛苦，這就是改變。',
        ],
      },
      {
        prompt: '你的網站登入頁，半夜一直有機器人拿外洩的帳密來試。除了圖形驗證，最該先加上哪一個？',
        options: ['把網站的顏色改掉', '規定大家每個月換密碼', '限制同一個來源短時間內能試幾次，並支援兩步驟驗證', '換成更扭曲的圖形驗證'],
        answer: 2,
        why: [
          '機器人不看顏色。',
          '對方拿的是別的網站外洩的密碼，定期換擋不住正在試的這一波。',
          '限制次數讓亂試變得很慢，兩步驟驗證讓試中的那幾組也進不去。',
          '真人先受不了，機器人照樣認得出來。',
        ],
      },
      {
        prompt: '你按了「我不是機器人」，直接就過了，沒有出圖片。最可能是為什麼？',
        options: ['它在背後看過你的動作和瀏覽紀錄，覺得你像真人', '網站的圖形驗證壞了', '每個人都會直接過', '你運氣好，抽到不用考的'],
        answer: 0,
        why: [
          '打勾只是看得到的那一步，判斷多半在你按下去之前和之後就做完了。',
          '沒有出題也是它正常的樣子。',
          '覺得可疑的時候，它會再拿圖片出來。',
          '不是抽籤，它有依據，只是沒有告訴你。',
        ],
      },
    ],
    extra: [
      { text: '2023 年那份研究比較了好幾種圖形驗證：真人的正確率大約 50% 到 85%，機器人 85% 到 100%，而且快得多。要注意的是，真人的數字是研究團隊找人實測的，機器人的數字則整理自其他論文，兩邊不是同一場比賽。', cite: ['uci'] },
    ],
    sources: [
      { id: 'cmu', title: 'von Ahn 等人〈CAPTCHA: Using Hard AI Problems for Security〉，2003 年（英文論文）', url: 'https://www.cs.cmu.edu/~biglou/captcha_crypt.pdf' },
      { id: 'g2014', title: 'Google 安全部落格〈Are you a robot? Introducing "No CAPTCHA reCAPTCHA"〉，2014 年 12 月（英文）', url: 'https://security.googleblog.com/2014/12/are-you-robot-introducing-no-captcha.html' },
      { id: 'v2', title: 'Plesner 等人〈Breaking reCAPTCHAv2〉，2024 年（英文論文）', url: 'https://arxiv.org/abs/2409.08831' },
      { id: 'v3', title: 'Google〈選擇 reCAPTCHA 類型〉', url: 'https://developers.google.com/recaptcha/docs/versions?hl=zh-tw' },
      { id: 'turnstile', title: 'Cloudflare〈Turnstile〉說明文件（英文）', url: 'https://developers.cloudflare.com/turnstile/' },
      { id: 'owasp', title: 'OWASP〈Authentication Cheat Sheet〉（英文）', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' },
      { id: 'uci', title: 'Searles 等人〈An Empirical Study & Evaluation of Modern CAPTCHAs〉，USENIX Security 2023（英文論文）', url: 'https://www.usenix.org/system/files/usenixsecurity23-searles.pdf' },
    ],
    // 圖解畫這一代長什麼樣子，沙盒畫登入頁的防護
    draw(kit, s, { sandbox } = {}) {
      if (sandbox) return drawDoor(kit, s);
      const { rough, svgEl, svgText, INK, FILL, NEW } = kit;
      const W = 320, H = 142; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const opt = { stroke: INK, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid' };
      svg.append(rc.rectangle(40, 6, 240, 128, { ...opt, fill: '#ffffff', seed: 3 }));
      if (s.gen === 'text') {
        [...'x7Qm4K'].forEach((c, i) => {
          const x = 76 + i * 34, y = 62 + (i % 2 ? 10 : -8);
          svgText(svg, x, y, c, 28); svg.lastChild.setAttribute('transform', `rotate(${[-24, 18, -12, 28, -20, 14][i]} ${x} ${y})`);
        });
        svg.append(rc.curve([[56, 74], [110, 44], [170, 84], [230, 48], [266, 72]], { ...opt, roughness: 1.6, seed: 5 }));
        svgText(svg, 160, 112, '請輸入圖中的字', 13);
      } else if (s.gen === 'image') {
        // 九宮格：有紅綠燈的是第 1、5、6 格
        for (let i = 0; i < 9; i++) {
          const x = 104 + (i % 3) * 38, y = 12 + Math.floor(i / 3) * 38, light = [0, 4, 5].includes(i);
          svg.append(rc.rectangle(x, y, 35, 35, { ...opt, fill: light ? NEW : FILL, seed: 10 + i }));
          if (light) {
            svg.append(rc.rectangle(x + 11, y + 4, 13, 27, { ...opt, strokeWidth: 1, fill: '#4b5563', seed: 30 + i }));
            ['#e06666', '#ffe599', '#93c47d'].forEach((fill, k) => svg.append(rc.circle(x + 17.5, y + 9 + k * 8.5, 6, { ...opt, strokeWidth: 0.8, fill, seed: 40 + i * 3 + k })));
          } else svg.append(rc.polygon([[x + 6, y + 28], [x + 17, y + 10], [x + 29, y + 28]], { ...opt, strokeWidth: 1, fill: '#d9ead3', seed: 50 + i }));
        }
      } else if (s.gen === 'check') {
        svg.append(rc.rectangle(70, 54, 28, 28, { ...opt, fill: '#ffffff', seed: 60 }));
        svg.append(rc.linearPath([[75, 68], [83, 77], [95, 56]], { ...opt, stroke: '#3a7d44', strokeWidth: 3, seed: 61 }));
        svgText(svg, 180, 69, '我不是機器人', 17);
      } else {
        svgText(svg, 160, 34, '你什麼都沒看到', 14); svgText(svg, 74, 78, '可疑', 12); svgText(svg, 246, 78, '像真人', 12);
        svg.append(rc.rectangle(92, 68, 130, 20, { ...opt, fill: '#ffffff', seed: 62 })); svg.append(rc.rectangle(92, 68, 104, 20, { ...opt, fill: '#d9ead3', seed: 63 }));
        svgText(svg, 160, 112, '背後打了一個分數', 13);
      }
      return svg;
    },
    tryDoor,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'captcha', page);
})(typeof window !== 'undefined' ? window : globalThis);
