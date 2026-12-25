// classroom/security/scams.js — 資訊安全小教室「詐騙為什麼有效」這一頁：講義內容、聽一通假檢警電話、認出每一句用了哪一招的沙盒，每一步都能停下來的圖（寫法見 classroom-handout skill）
(function (root) {
  // 一通電話的六步。said 是對方想做什麼（只寫到認得出來），signal 是這一步出現的訊號，kept 是這時候停下來還守得住什麼
  const STEPS = [
    { name: '來電', kept: '你什麼都還沒給出去' },
    { name: '轉接', said: '他說證件被冒用，要幫你把電話轉給警察', note: '戶政事務所不會替你轉接警察', kept: '你什麼都還沒給出去' },
    { name: '保密', said: '他說案件不能講，連家人都要瞞著', signal: 'secret', kept: '錢和帳戶都還在你手上' },
    { name: '催促', said: '他說今天不處理，後果更嚴重', signal: 'urgent', kept: '錢和帳戶都還在你手上' },
    { name: '要帳戶', said: '他要你交出金融卡和密碼，讓他們保管', signal: 'money', kept: '卡片還在你手上，沒有損失' },
    { name: '交出去', said: '卡片交出去了，他叫你等消息', note: '現在停還是有用，按「掛掉，自己打 165」看看', kept: '也馬上打給銀行，越早越有機會攔下來' },
  ];
  const SIGNALS = [['urgent', '很急'], ['secret', '要保密'], ['money', '要錢或帳戶']];
  const LAST = STEPS.length - 1;
  const nameOf = (signal) => SIGNALS.find(([id]) => id === signal)[1];
  const ERRORS = {
    transfer: '電話沒掛，轉過去接的可能是他的同夥\n要先掛斷，再自己打 165',
    stopped: '這通電話已經停下來了\n想再聽一次，按「重來」',
    name: '先說說看，這一句用的是哪一招？',
    other: '再聽一次這一句\n他是在趕你、叫你瞞著，還是跟你要東西？',
    none: '這一句還沒有用到這三招\n按「繼續聽」',
    last: '再等下去，攔得住的機會越小\n現在就掛掉，自己打 165',
  };

  const page = {
    layout: 'math',
    analogy: '電話那頭說你涉入一件刑案，偵查不公開，不能告訴家人。你明明什麼都沒做，心臟卻越跳越快，連對方問什麼都一一回答了。沒做過的事，為什麼還是會慌？',
    guess: {
      prompt: '換作是你，正在通話中，接下來先做哪一件事最好？',
      options: ['先照他說的保密，等事情弄清楚再告訴家人', '先掛掉，再自己打 165 問', '不掛電話，請他直接轉接 165 確認', '留在線上跟他解釋，證明自己沒做過'],
      goal: '聽得出一通電話用什麼在推著你走，也知道怎麼把時間拿回來。',
      answer: 1,
      why: [
        '不能告訴家人，剛好讓最可能勸你停一下的人都不知道。',
        '掛掉之後，換你決定要打給誰。165 是警政署的反詐騙諮詢專線，24 小時都有人接。',
        '電話沒有掛斷，轉過去的還是對方的人。刑事警察局說過，要你在通話中直接按 165 的，就是詐騙。',
        '你沒做過，不用向一通陌生電話證明。聊得越久，對方越有時間說服你。',
      ],
    },
    summary: '會慌，是因為這通電話照著讓人慌的方式設計：先搬出警察，再叫你別說出去，又催你快一點。慌不代表你做了什麼，也不代表你笨。下次聽到「很急、要保密、要錢或要帳戶」，不用當場分出真假，先掛掉，自己打 165。電話一掛，時間就回到你手上了。',
    frames: ['go', 'go', 'secret', 'go', 'urgent', 'go', 'money', 'hang'],
    concept: [
      { text: '沒做過還是會慌，不是只有你這樣。英國有個電視節目請人重現各種騙術，事後再告訴受騙的人真相。有一次，一位來買二手車的人遇到假警察，對方說他可能也有罪，叫他坐著不准動。假警察早就開車走了，他還在椅子上坐了二十多分鐘。', cite: ['stajano'] },
      { text: '劍橋大學的資安學者 Frank Stajano 和在節目裡重現騙術的 Paul Wilson，2009 年把這些騙術整理成幾條原則。其中一條是：社會教我們不要質疑權威，騙人的人就利用這一點。所以一聽到警察、檢察官，我們會先想「我該怎麼配合」，還來不及想「他真的是警察嗎」。', cite: ['stajano'] },
      { text: '第一個訊號是「很急」。兩位作者也寫到，在時間壓力下做重要的決定，人會改用另一種方式，想得比較少。今天不處理就來不及、十分鐘內要回覆，這些話是在拿走你想一想的時間。', cite: ['stajano'] },
      { text: '第二個訊號是「要保密」。身邊的人不知道，就沒有人能跟你說「欸，等一下」。偵查不公開是真的有這個規定，但刑事警察局說明過，它管的是辦案的人，不是一般民眾。你可以告訴家人。', cite: ['moi'] },
      { text: '第三個訊號是「要錢或要帳戶」。前面說的每件事，都是為了走到這一步。刑事警察局講得很清楚：法院、檢察署和警察，絕不會要民眾交出金融卡、存摺、密碼，也不會叫你把東西放在指定的地方。', cite: ['moi'] },
      { text: '換一個故事，推你的還是這幾樣。165 打詐儀錶板（警政署公布詐騙案例和統計的網站）上有一則案例，開頭是一筆從來沒買過的訂單。假客服說帳戶有異常，再換一位「銀行客服」教他操作網路銀行，錢就這樣轉出去了。那裡沒有警察，但一樣讓人著急，一樣動到帳戶。', cite: ['dashboard'], see: 'security/personal_data' },
      { text: '所以不用學會分辨每一種故事，聽到這些訊號，先停下來就好。順序是先掛斷，再自己打 165 反詐騙諮詢專線，這條專線 24 小時都有人接。錢或卡片已經交出去了，也一樣馬上打，並且聯絡銀行。內政部 2023 年說明過，165 會請銀行把款項圈存，也就是先把錢凍住、不讓人領走，最快 5 分鐘可以完成。', cite: ['hangup', 'line165'] },
    ],
    // 一通電話的沙盒：聽到用了招數的句子，要先認出來才往下聽；掛掉或告訴家人就停下來；請對方轉接 165 哪裡也去不了
    sandbox: {
      hint: '目標：聽出他用了哪幾招，隨時都可以掛掉。先按「繼續聽」，他說了一句話，你就選那是「很急」「要保密」還是「要錢或帳戶」。',
      errors: ERRORS,
      ops: [
        { op: 'go', label: '繼續聽' }, ...SIGNALS.map(([op, label]) => ({ op, label })),
        { op: 'transfer', label: '請他轉接 165' }, { op: 'tell', label: '先告訴家人' }, { op: 'hang', label: '掛掉，自己打 165' },
      ],
      init: () => ({ step: 0, named: [], stopped: false, last: null, error: null }),
      apply(s, op) {
        const done = (next) => ({ ...s, ...next, last: { op }, error: null });
        const fail = (error) => ({ ...s, last: { op }, error });
        const { signal } = STEPS[s.step], waiting = signal && !s.named.includes(signal);
        if (s.stopped) return fail('stopped');
        if (op === 'transfer') return fail('transfer');
        if (op === 'tell' || op === 'hang') return done({ stopped: true });
        if (op === 'go') return s.step === LAST ? fail('last') : waiting ? fail('name') : done({ step: s.step + 1 });
        if (!signal) return fail('none');
        return op === signal ? done({ named: waiting ? [...s.named, op] : s.named }) : fail('other');
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const { said, note, kept } = STEPS[s.step], heard = s.named.length ? `你聽出 ${s.named.length} 招，` : '';
        if (op === 'go') return `${said}\n${note || '這一句用的是哪一招？'}`;
        if (op === 'tell') return `家人說：先掛掉，我們一起打 165\n${heard}${kept}`;
        if (op === 'hang') return `停下來了，換你打給真的 165\n${heard}${kept}`;
        return `聽出來了，他用「${nameOf(op)}」推著你走\n現在就可以掛掉，想多練習就繼續聽`;
      },
    },
    handson: [
      {
        task: '看看手機內建的來電過濾在哪裡，現在是開著還是關著。',
        note: '這是手機打電話的功能，所以只列手機。把陌生來電設成靜音之前，先把學校、醫院、家人的號碼存進聯絡人，才不會漏接。過濾擋不到每一通，接起來覺得怪，還是可以掛掉。',
        systems: {
          ios: { do: '設定 → App → 電話 → 往下找「過濾未知的來電」', see: '三個選項：永不、詢問致電原因、靜音。再往下的「通話過濾」，可以把未知來電和垃圾來電另外分開。', stuck: '找不到的話，在「設定」裡搜尋「電話」。iOS 版本不同，選單也可能不一樣。' },
          android: { do: '打開 Google 的「電話」App → 更多選項 → 設定 → 來電顯示和騷擾電話', see: '「查看來電顯示和騷擾電話」的開關，預設是開著的。', stuck: '有些手機用的是廠商自己的電話 App，可以在它的設定裡找「騷擾電話」。' },
        },
      },
    ],
    traps: [
      { wrong: '會被騙的人，是太貪心或太不小心', right: '手法是針對每個人都有的反應設計的：怕惹上麻煩、想趕快解決、尊重警察。165 打詐儀錶板的案例裡，有外送員，也有替公司處理匯款的上班族。英國國家網路安全中心（NCSC，英國政府的資安機關）也說，有些詐騙連專家都騙得過。', cite: ['dashboard', 'stajano', 'spot'] },
      { wrong: '在電話裡直接按 165，就能查證', right: '要先掛斷。刑事警察局 2024 年公布過一件案子：假的銀行人員叫民眾別掛電話，直接按 165，其實是轉給同夥。掛斷之後自己重新撥，接到的才是真的。', cite: ['hangup'] },
      { wrong: '來電顯示是官方的號碼，就是官方打來的', right: '顯示的號碼可以造假。Apple 的說明提醒，詐騙的人會用假的發話號碼，讓電話看起來像正規公司打的。覺得可疑，就掛掉，自己撥查到的官方號碼。', cite: ['apple'] },
      { wrong: '錢都匯出去了，再打 165 也沒有用', right: '還是要打，而且越快越好。165 可以請銀行把還沒被領走的錢先凍住。不一定全部追得回來，但是早一分鐘，就多一分機會。', cite: ['line165'] },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你掛了電話，正要打 165，手機又響了。對方說：「這裡是 165，剛剛那通是詐騙。你的存款有危險，請先轉到安全帳戶。」接下來怎麼做？',
        options: ['照著做，165 是自己人', '請他報警員編號，報得出來就相信', '請他等一下，先打開網路銀行看餘額', '一樣掛掉，自己打 165'],
        answer: 3,
        why: [
          '他說自己是 165，跟剛剛那個人說自己是警察，是同一回事：都只是他說的。',
          '編號可以隨口編，你在電話裡沒辦法查證。',
          '電話還通著，他就還在催你。這時候打開網路銀行，離轉帳只差幾步。',
          '這一通也很急，也要動你的錢。不管對方說自己是誰，都是先掛斷，再由你打出去。',
        ],
      },
      {
        prompt: '客服打來，說系統出錯，幫你多訂了十二份商品，半小時內不取消就會扣款，要開視訊教你操作網路銀行。這通和假檢警的電話，哪裡最像？',
        options: ['都在催你，也都要動到你的帳戶', '都說自己是警察', '都知道你買過什麼', '都要你不能告訴家人'],
        answer: 0,
        why: [
          '故事換了，推你的方式一樣：先給一件很急的事，再走到你的帳戶。兩個訊號就夠了，可以掛掉。',
          '這一通沒有提到警察，用的是客服的身分。',
          '他說的是一筆出錯的訂單，沒有說出你真的買過什麼。',
          '這一通沒有要求保密。訊號不用三個都到齊，出現一兩個就值得停一下。',
        ],
      },
      {
        prompt: '爺爺小聲跟你說：「我在配合警察辦案，本來不能說的。明天要把存摺拿給他們保管。」你怎麼接話比較好？',
        options: ['「這麼明顯的詐騙，你怎麼會相信？」', '「那你先忙，辦完再跟我說。」', '「還好你告訴我，我們現在一起打 165 問。」', '「電話給我，我來罵他。」'],
        answer: 2,
        why: [
          '他可能會覺得丟臉，下次就不說了。他肯告訴你，已經是最重要的一步。',
          '明天存摺就交出去了。現在存摺還在，現在停最好。',
          '他本來被要求保密，現在有人陪了。一起打 165，由真的警察告訴他，也不用你們兩個爭誰對。',
          '跟對方吵贏了也沒有用。把電話掛掉，先陪爺爺查證。',
        ],
      },
    ],
    extra: [
      { text: '可以跟家人約一個只有自己人知道的詞，或一個別人答不出來的問題。美國聯邦調查局 2024 年這樣建議，因為現在有人用 AI 模仿家人的聲音，打來說出事了、急著要錢。約的時候當面說，別留在聊天室裡；接到這種電話，就請對方說出來。說不出來也別慌，掛掉，再打家人平常用的號碼。', cite: ['fbiai'] },
    ],
    sources: [
      { id: 'stajano', title: 'Frank Stajano、Paul Wilson〈了解詐騙受害者：給系統安全的七個原則〉，劍橋大學電腦實驗室技術報告 754 號，2009 年 8 月（英文）', url: 'https://www.cl.cam.ac.uk/techreports/UCAM-CL-TR-754.pdf' },
      { id: 'moi', title: '內政部〈假冒戶政、檢警一條龍詐騙老梗又現！〉，2026 年 7 月 12 日', url: 'https://www.moi.gov.tw/News_Content.aspx?n=4&s=339591' },
      { id: 'dashboard', title: '內政部警政署 165 打詐儀錶板〈假客服貼心教視訊 存款卻無情被轉出〉等案例（2026 年 12 月 25 日查）', url: 'https://165dashboard.tw/' },
      { id: 'hangup', title: '內政部〈通話中直接撥打165？小心詐騙集團假冒警察〉，2024 年 11 月 24 日', url: 'https://www.moi.gov.tw/News_Content.aspx?n=2&s=323333' },
      { id: 'line165', title: '內政部〈成功攔阻詐騙金額達 42 億 林右昌：165 守住反詐騙第一道防線〉，2023 年 4 月 26 日', url: 'https://www.moi.gov.tw/News_Content.aspx?n=4&s=279198' },
      { id: 'spot', title: '英國國家網路安全中心（NCSC）〈如何認出詐騙郵件、簡訊和電話〉（英文，2026 年 12 月 25 日查）', url: 'https://www.ncsc.gov.uk/collection/phishing-scams/spot-scams' },
      { id: 'apple', title: 'Apple〈辨識及防範社交工程詐騙，包括網路釣魚訊息、假的支援電話和其他詐騙〉，2026 年 6 月 22 日', url: 'https://support.apple.com/zh-tw/102568' },
      { id: 'fbiai', title: '美國聯邦調查局網路犯罪申訴中心〈有人用生成式 AI 詐財〉，2024 年 12 月 3 日（英文）', url: 'https://www.ic3.gov/PSA/2024/PSA241203' },
    ],
    // 上面六格是電話的六步，每一步都有一條線通到下面的「停下來」；走過的上藍色、現在這步上黃色；要讀者認的那幾步先寫問號，認出來才寫名字。最下面三格是三招，認出來的上紅色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 196; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9 }, solid = { ...line, fillStyle: 'solid' };
      const SIGNAL = '#f6b8a8', LEFT = 6, STEP = 52, BOX = 47, ROW = 30, TOP = 28, STOP_Y = 92;
      const box = (x, y, w, fill, seed, text) => {
        svg.append(rc.rectangle(x, y, w, ROW, { ...solid, fill, seed }));
        svgText(svg, x + w / 2, y + ROW / 2, text, 12);
      };
      svgText(svg, W / 2, 12, `這通電話走到第 ${s.step + 1} 步`, 13);
      STEPS.forEach(({ name, signal }, i) => {
        const x = LEFT + i * STEP, mid = x + BOX / 2, here = i === s.step;
        const used = here && s.stopped;
        svg.append(rc.line(mid, TOP + ROW, mid, STOP_Y, { ...line, strokeWidth: used ? 3 : 1.4, strokeLineDash: used ? undefined : [4, 4], seed: 40 + i }));
        box(x, TOP, BOX, here ? NEW : i < s.step ? FILL : '#ffffff', 3 + i, i > s.step ? '' : signal && !s.named.includes(signal) ? '？' : name);
      });
      box(LEFT, STOP_Y, STEP * LAST + BOX, s.stopped ? NEW : '#ffffff', 20, '停下來');
      svgText(svg, W / 2, 144, '你聽出來的', 12);
      SIGNALS.forEach(([id, name], i) => box(LEFT + i * 104, 160, 99, s.named.includes(id) ? SIGNAL : '#ffffff', 30 + i, name));
      return svg;
    },
    STEPS,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('security', 'scams', page);
})(typeof window !== 'undefined' ? window : globalThis);
