// classroom/intro/open_url.js — 計算機概論小教室「按下網址之後」這一頁：講義內容、找出哪一站壞掉的沙盒、一站一站排除的圖（寫法見 classroom-handout skill）
(function (root) {
  // 一張網頁要經過的四站。每種故障壞在一站；opens 是三種檢查各自打不打得開
  const STATIONS = ['網址', '手機', '家裡網路', '網站'];
  const CHECKS = [
    { op: 'mobile', text: '改用行動網路，開同一頁' },
    { op: 'other', text: '同一支手機，開別的網站' },
    { op: 'device', text: '同一個 Wi-Fi，換一台開' },
  ];
  const FAULTS = [
    { station: '家裡網路', opens: { mobile: true, other: false, device: false }, cause: '家裡的網路斷了，重新啟動路由器' },
    { station: '網站', opens: { mobile: false, other: true, device: false }, cause: '網站自己出問題，只能等它修好' },
    { station: '手機', opens: { mobile: true, other: false, device: true }, cause: '手機沒有連上 Wi-Fi，重新連一次' },
    { station: '網址', opens: { mobile: false, other: true, device: true }, cause: '網址打錯一個字，重新打一次' },
  ];
  // 跟目前看到的結果都不衝突的，才還有嫌疑
  const suspects = (s) => FAULTS.filter(f => s.checked.every(op => f.opens[op] === FAULTS[s.fault].opens[op])).map(f => f.station);

  const start = () => ({ fault: 0, checked: [], shown: false, last: null, error: null });

  const page = {
    layout: 'math',
    analogy: '今天是繳費的最後一天，剩十分鐘，繳費的網頁卻一直打不開。朋友說他那邊好好的。壞的是你的手機、家裡的網路，還是那個網站？先查哪裡最快？',
    guess: {
      prompt: '只剩十分鐘。先做哪一件事，最快知道問題大概在哪一段？',
      options: ['一直按重新整理', '打電話問網站的客服', '關掉手機的 Wi-Fi，改用行動網路再開一次', '把瀏覽器刪掉，重新安裝'],
      goal: '網頁要經過好幾站，才到得了你的畫面。一次只換掉一站，就看得出是哪一站卡住。',
      answer: 2,
      why: [
        '同一條路再走一次，卡住的地方多半還是卡住。偶爾會好，但不知道為什麼好。',
        '朋友那邊打得開，網站多半沒壞。等客服接通，十分鐘可能就過了。',
        '這樣做只是換一條路，網址、手機和網站都沒有變。打得開，問題就在手機用 Wi-Fi 連到家裡網路的這一段，帳單也順便繳了；打不開，就往網站那邊查。',
        '要花不少時間，而且還不知道是不是它的問題。',
      ],
    },
    summary: '先關掉 Wi-Fi，改用行動網路。打得開，就先把帳單繳完，回頭再處理家裡的路由器；還是打不開，再開一個別的網站，看看是不是那個網站的問題。下次有東西不通，不用從頭猜起：想想它經過哪幾站，一次換掉一站，問題自己會縮小。',
    frames: ['mobile', 'device', 'reveal', 'next', 'other', 'device'],
    concept: [
      '按下網址到看見畫面，中間大概有四站。第一站是網址：它寫著要去哪個網站、看哪一頁，打錯一個字就到不了。第二站是你的手機或電腦，瀏覽器在這裡，由它開口去要網頁。',
      '第三站是送你出門的網路。在家裡，手機先用 Wi-Fi 連到路由器（很多人叫它 Wi-Fi 分享器），再從路由器連到電信業者，接上網際網路。用行動網路的時候，手機直接連到電信業者在外面架的基地台，不經過家裡的路由器，所以它是一條現成的備用道路。',
      { text: '第四站是網站的伺服器（server），也就是一直開著、等人來要網頁的電腦。出門之前，瀏覽器還會先請一種叫 DNS 的服務，把網站的名字查成它在網路上的位址。查到了、連上了，伺服器就把網頁一塊一塊傳回來，瀏覽器再把它們排成你看到的畫面。', see: 'network/dns' },
      '打不開的時候，四站看起來都有嫌疑。一次只換掉一站，其他照舊，結果就會說話：換了就好，問題在換掉的那一站；換了還是一樣，那一站多半沒事。兩三次就縮小到一站，比每一樣都重來一遍快得多。',
      { text: '畫面上的錯誤訊息也是線索。說「沒有連上網際網路」，問題在你這一頭。出現 404，表示你已經順利連到網站，只是它找不到這一頁，可以檢查網址有沒有打錯。出現 500 這一類的號碼，是網站那一頭出了狀況，你能做的就是晚點再試。', see: 'network/http' },
    ],
    sandbox: {
      hint: '有一站壞掉了。按檢查的鈕，看嫌疑怎麼變少。',
      ops: [
        { op: 'mobile', label: '改用行動網路' }, { op: 'other', label: '開別的網站' }, { op: 'device', label: '換一台開' },
        { op: 'reveal', label: '看答案' }, { op: 'next', label: '換一題' },
      ],
      init: start,
      apply(s, op) {
        if (op === 'next') return { ...start(), fault: (s.fault + 1) % FAULTS.length, last: op };
        if (op === 'reveal') return { ...s, shown: true, last: op };
        return { ...s, checked: s.checked.includes(op) ? s.checked : [...s.checked, op], last: op };
      },
      label(op, s) {
        const fault = FAULTS[s.fault];
        if (op === 'next') return '換了一個故障\n四站又都有嫌疑了';
        if (op === 'reveal') return `壞的是「${fault.station}」\n${fault.cause}`;
        const left = suspects(s);
        return `${CHECKS.find(c => c.op === op).text}：${fault.opens[op] ? '打得開' : '打不開'}\n${left.length > 1 ? `還有嫌疑：${left.join('、')}` : `只剩「${left[0]}」有嫌疑`}`;
      },
    },
    handson: [
      {
        task: '趁現在沒事，先走一次備用道路：不用家裡的 Wi-Fi，打開同一個網頁。',
        note: '這樣會用到行動數據，挑一個文字多、沒有影片的網頁就好。試完記得把 Wi-Fi 開回來。',
        systems: {
          ios: { do: '設定 → Wi-Fi → 關掉，再打開網頁', see: '畫面上方的 Wi-Fi 圖示不見了，網頁照樣打得開。', stuck: '從控制中心按 Wi-Fi 只是先中斷連線，想完全關掉要到「設定」裡關。打不開的話，看看「行動服務」裡的行動數據有沒有開。' },
          android: { do: '設定 → 網路和網際網路 → 網際網路 → 關掉 Wi-Fi，再打開網頁', see: '畫面上方的 Wi-Fi 圖示不見了，網頁照樣打得開。', stuck: '各家手機的選單名稱不太一樣，可以在「設定」裡搜尋「Wi-Fi」。' },
          windows: { do: '手機先打開個人熱點，再按電腦工作列右邊的網路圖示 → 管理 Wi-Fi 連線 → 選手機的名稱', see: '電腦改從手機上網，網頁照樣打得開。', stuck: '密碼在手機的個人熱點設定裡。' },
          mac: { do: '手機先打開個人熱點，再按 Mac 選單列的 Wi-Fi 圖示 → 選手機的名稱', see: '電腦改從手機上網，網頁照樣打得開。', stuck: '密碼在手機的個人熱點設定裡。' },
        },
      },
    ],
    traps: [
      { wrong: 'Wi-Fi 滿格，網路就一定是通的', right: '滿格只表示手機到路由器這一段的訊號很好。路由器再出去的那一段如果斷了，照樣滿格、照樣上不了網。' },
      { wrong: '看到 404，表示我的網路壞了', right: '剛好相反，看到 404，表示你已經連到那個網站了。是它找不到這一頁，可能網址打錯，也可能那一頁搬走了。' },
      { wrong: '朋友打得開，問題一定出在我的手機', right: '朋友打得開，只說明網站多半沒事。你們走的路不一樣，卡住的也可能是你家的網路，或是你打錯了網址。' },
      { wrong: '打不開，就把能重來的全部重來一遍', right: '一次動很多樣，就算好了也不知道是哪一樣有用，下次還是得從頭來。一次換一站，才找得到原因。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '隔天又有一頁打不開。你照昨天的方法改用行動網路，還是打不開；可是同一支手機開別的網站，每一個都正常。問題最可能在哪裡？',
        options: ['家裡的路由器', '那個網站，或是網址打錯了', '手機沒有連上網路', '電信業者全面斷線'],
        answer: 1,
        why: [
          '改用行動網路時沒有經過家裡的路由器，還是打不開，所以跟它沒有關係。',
          '換了一條路還是一樣，家裡的網路沒事；別的網站都正常，手機也沒事。剩下的就是網址和那個網站。先檢查網址，再請朋友開開看。',
          '沒有連上網路的話，別的網站也會打不開。',
          '全面斷線的話，別的網站也會打不開。',
        ],
      },
      {
        prompt: '手機的 Wi-Fi 滿格，可是每個網站都打不開。家人的筆電連同一個 Wi-Fi，也是每個網站都打不開。先處理哪裡？',
        options: ['家人的筆電', '每一個打不開的網站', '你的手機', '路由器，或路由器往外的那一段'],
        answer: 3,
        why: [
          '你的手機也有一樣的狀況，不會只是筆電的問題。',
          '這麼多網站同時壞掉的機會很小。',
          '家人的筆電也有一樣的狀況，不會只是手機的問題。',
          '兩台裝置、每個網站都一樣，共同經過的只有路由器和它往外的線路。先重新啟動路由器，還是不行，再聯絡電信業者。',
        ],
      },
      {
        prompt: '點開朋友半年前傳的連結，畫面寫著「404 找不到網頁」。這句話告訴你什麼？',
        options: ['已經連到那個網站，只是這一頁不在了', '網站的伺服器關機了', '你的網路斷了', '手機的瀏覽器太舊'],
        answer: 0,
        why: [
          '404 是網站回給你的話，收得到回話，路就是通的。半年前的連結，那一頁可能已經搬走或刪掉了，可以從網站首頁找找看。',
          '伺服器關機的話，沒有人能回你 404。',
          '網路斷了，就收不到網站的回話。',
          '404 說的是找不到那一頁，跟瀏覽器的版本沒有關係。',
        ],
      },
    ],
    // 上面四站連成一條路，行動網路從家裡網路旁邊繞過去；下面三列是檢查的結果。白色還有嫌疑、藍色沒事、紅色是答案，這一步做的檢查上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 238; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const line = { stroke: INK, strokeWidth: 1.4, roughness: 0.9 }, solid = { ...line, fillStyle: 'solid' };
      const BOX = 66, STEP = 80, LEFT = 7, TOP = 44, TALL = 36;
      const left = suspects(s), broken = FAULTS[s.fault].station;
      STATIONS.forEach((name, i) => {
        const x = LEFT + i * STEP, y = TOP + TALL / 2;
        if (i) svg.append(rc.line(x - (STEP - BOX), y, x, y, { ...line, seed: 40 + i }));
        const fill = s.shown && name === broken ? '#f6b8a8' : left.includes(name) && !s.shown ? '#ffffff' : FILL;
        svg.append(rc.rectangle(x, TOP, BOX, TALL, { ...solid, fill, seed: 3 + i }));
        svgText(svg, x + BOX / 2, y, name, 13);
      });
      // 行動網路：從手機上方繞到網站
      const from = LEFT + STEP + BOX / 2, to = LEFT + 3 * STEP + BOX / 2, used = s.last === 'mobile';
      svg.append(rc.linearPath([[from, TOP], [from, 24], [to, 24], [to, TOP]], { ...line, strokeWidth: used ? 3 : 1.4, strokeLineDash: used ? undefined : [5, 4], seed: 50 }));
      svgText(svg, (from + to) / 2, 11, '行動網路', 12);

      CHECKS.forEach(({ op, text }, i) => {
        const y = 100 + i * 34, done = s.checked.includes(op);
        svg.append(rc.rectangle(LEFT, y, 220, 28, { ...solid, fill: s.last === op ? NEW : '#ffffff', seed: 20 + i }));
        svgText(svg, LEFT + 110, y + 14, text, 12);
        svg.append(rc.rectangle(LEFT + 226, y, 80, 28, { ...solid, fill: '#ffffff', seed: 30 + i }));
        svgText(svg, LEFT + 266, y + 14, done ? (FAULTS[s.fault].opens[op] ? '打得開' : '打不開') : '還沒試', 12);
      });
      svgText(svg, W / 2, 212, '白色：還有嫌疑　藍色：沒事　紅色：壞在這裡', 12);
      svgText(svg, W / 2, 230, '黃色：這一步做的檢查', 12);
      return svg;
    },
    suspects,
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'open_url', page);
})(typeof window !== 'undefined' ? window : globalThis);
