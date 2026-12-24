// classroom/intro/how_code_runs.js — 計算機概論小教室「程式怎麼變成電腦懂的」這一頁：講義內容、編譯和直譯帶到另一台電腦的沙盒、從原始碼到輸出的圖（寫法見 classroom-handout skill）
(function (root) {
  const WRONG = '#f6b8a8';
  // 沙盒裡的那一行：一杯 30 元、買 2 杯，加 5 元袋子
  const PRICE = 30, CUPS = 2, BAG = 5, TOTAL = CUPS * PRICE + BAG;
  // 同一行「cups * 30 + 5」翻出來的機器語言開頭幾個位元組（十六進位）：
  // Windows 是 gcc 15.2 -O1 -mabi=ms 給 Intel 處理器的，Mac 是 clang -O1 給 Apple 晶片的
  const MACHINES = {
    Windows: { cpu: 'Intel 處理器', bytes: ['6B C1 1E', '83 C0 05'] },
    Mac: { cpu: 'Apple 晶片', bytes: ['C8 03 80 52', 'A9 00 80 52'] },
  };
  const OTHER = { Windows: 'Mac', Mac: 'Windows' };
  const ERRORS = { noFile: '還沒有翻好的檔案可以打開，先按「編譯整份」' };

  const page = {
    layout: 'math',
    analogy: '你請 AI 幫你寫一小段程式，它給你好幾行夾著英文單字的文字。電腦裡明明只有 0 和 1，按下執行，螢幕上卻真的跳出了結果。那些英文字，電腦到底是怎麼看懂的？',
    guess: {
      prompt: '朋友在 Windows 電腦上做好一個小遊戲，把 game.exe 傳給你，你用的是 Mac。點兩下會怎樣？',
      options: ['照樣能玩，程式到哪裡都一樣', '打不開，要另外拿到給 Mac 的版本', '會自動變成 Mac 的版本', '打得開，只是裡面的字會變成亂碼'],
      goal: '寫給人看的程式，都要翻譯過電腦才做得了。分得出是誰翻、什麼時候翻，就知道它換一台電腦還動不動得了。',
      answer: 1,
      why: [
        '遊戲的玩法到哪裡都一樣，但 game.exe 裡面裝的已經是翻好的結果，而且是翻給 Windows 用的。',
        'game.exe 是照 Windows 的規矩翻好的檔案，Mac 認不得。請朋友再翻一份給 Mac 的，或另外安裝相容軟體，才有機會打開。',
        '翻譯要從原始碼開始，還要有人去做這件事，點兩下不會自己重翻一次。',
        '亂碼是文字對照錯了。這裡是整個檔案都不認得，連第一步都開始不了。',
      ],
    },
    summary: '電腦沒有看懂英文，是中間有人翻譯：編譯器先把整份翻好，或是直譯器在旁邊一步一步帶著做。下次在下載頁看到 Windows 版和 Mac 版，你就知道那是翻給不同電腦的兩份；有人只傳給你一份程式碼，先問它需要哪一位翻譯，裝好了才跑得起來。',
    frames: ['compile', 'open', 'move', 'open', 'interpret'],
    concept: [
      '寫程式的人打的那些字叫原始碼（source code），它就是一份普通的文字檔。print、if 這些英文單字是給人看的，方便人記、方便人改。處理器像一位只會幾十種固定動作的工人，它只看得懂自己的工作單，也就是用 0 和 1 寫成的機器語言（machine language）。所以中間一定要有人翻譯，常見的翻法有兩種。',
      '第一種是先翻好整份，叫編譯（compile），負責翻的程式叫編譯器（compiler）。它像翻譯一本書：從頭到尾翻完，印成一份新的檔案，Windows 上常見的 .exe 就是這種。之後打開的人不需要原始碼，也不需要編譯器。C 和 C++ 通常這樣做。',
      { text: '不過，這本書是翻給某一種讀者看的。各家處理器的工作單寫法不一樣，每個作業系統也有自己的規矩，所以同一份原始碼要替 Windows 和 Mac 各翻一份。軟體的下載頁要你選版本，就是這個原因。', see: 'os_apps' },
      '第二種是請翻譯跟在旁邊，叫直譯（interpret），負責翻的程式叫直譯器（interpreter）。它像現場口譯：拿著你的原始碼，一步一步帶著電腦做。Python 就是這樣，所以同一份 Python 原始碼，拿到 Windows、Mac 或 Linux（另一種作業系統）通常都能跑，條件是那台電腦要先裝好 Python 的直譯器。翻譯一直跟在旁邊，通常也會跑得慢一點。',
      { text: '來看一眼真的工作單。飲料一杯 30 元，再加 5 元袋子，寫成 cups * 30 + 5，cups 是杯數、* 是乘。我們用編譯器替一顆 Intel 處理器翻，得到 6B C1 1E 和 83 C0 05 兩道指令：前一道是乘以 30，後一道是加 5。這是十六進位的寫法，裡面的 1E 就是 30、05 就是 5。換成替 Mac 的 Apple 晶片翻，同樣的算式開頭變成 C8 03 80 52，完全是另一套寫法。', see: ['co/instruction', 'text_encoding'] },
    ],
    // 編譯出來的檔案只認一種電腦，原始碼配上直譯器到哪裡都能跑；兩台電腦都已經裝好編譯器和直譯器
    sandbox: {
      hint: '兩台電腦都裝好編譯器和直譯器了。先「編譯整份」再打開，接著帶去另一台試試看。',
      errors: ERRORS,
      ops: [
        { op: 'compile', label: '編譯整份' }, { op: 'open', label: '打開翻好的檔案' },
        { op: 'interpret', label: '交給直譯器跑' }, { op: 'move', label: '帶去另一台電腦' },
      ],
      init() { return { machine: 'Windows', file: null, output: null, via: null, rejected: false, last: null, error: null }; },
      apply(s, op) {
        const next = { ...s, output: null, via: null, rejected: false, last: { op }, error: null };
        switch (op) {
          case 'compile': return { ...next, file: s.machine };
          case 'open':
            if (!s.file) return { ...next, error: 'noFile' };
            return s.file === s.machine ? { ...next, output: TOTAL, via: 'file' } : { ...next, rejected: true };
          case 'interpret': return { ...next, output: TOTAL, via: 'interpreter' };
          case 'move': return { ...next, machine: OTHER[s.machine] };
        }
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        return {
          compile: () => `編譯器翻好整份，存成一個檔案\n這一份是給 ${s.machine} 的`,
          open: () => (s.rejected ? `打不開：這一份是給 ${s.file} 的\n${s.machine} 看不懂` : `處理器照著翻好的檔案做\n算出 ${s.output}`),
          interpret: () => `直譯器拿著原始碼，一步一步帶著做\n算出 ${s.output}`,
          move: () => `原始碼${s.file ? '和翻好的檔案' : ''}都帶到 ${s.machine} 上了`,
        }[op]();
      },
    },
    handson: [
      {
        task: '查一查你的電腦用的是哪一種處理器。下次下載頁問你要哪個版本，就知道怎麼選。',
        note: '這一件在電腦上做。手機的 App 商店會自己幫你挑好版本，不用選。',
        systems: {
          windows: { do: '開始 → 設定 → 系統 → 關於（或系統資訊）→ 裝置規格的「系統類型」', see: '寫著 x64 就選 x64 版，寫著 ARM 就選 ARM64 版。' },
          mac: { do: '蘋果選單 → 關於這台 Mac', see: '看到「晶片」，就是 Apple 晶片，選 Apple Silicon 或 ARM64 版；看到「處理器」，後面寫著 Intel，就選 Intel 版。' },
        },
      },
    ],
    traps: [
      { wrong: '程式用英文寫，是因為電腦看得懂英文', right: '電腦不懂英文。print 這些字是跟翻譯約好的暗號，寫錯一個字母，翻譯就不認得了。用英文單字，是為了讓人好讀。' },
      { wrong: '把檔名改成 .exe，就會變成可以打開的程式', right: '改名字不會動到裡面的內容。要先經過編譯器翻譯，才會有處理器做得了的東西。' },
      { wrong: 'Python 不用翻譯，處理器直接就看得懂', right: '有翻，只是你沒看到。最常用的那一版 Python 會先把原始碼整理成比較好做的中間步驟，叫位元組碼（bytecode），再由直譯器照著一步一步做。' },
      { wrong: '一種程式語言，天生就只能編譯或只能直譯', right: '編譯和直譯是做法，不是語言的血型，很多時候兩種混著用。例如 Chrome 裡跑網頁程式的 V8，會把 JavaScript 編譯之後再執行。' },
    ],
    tryit: [
      {
        prompt: '飲料程式的原始碼本來寫一杯 30 元，你昨天編譯好一個檔案。今天漲價，你把原始碼改成 35 元、存檔，然後打開昨天那個檔案，算 2 杯加 5 元袋子。會算出多少？',
        options: ['65 元', '75 元', '打不開，會出現錯誤', '每次打開都不一樣'],
        answer: 0,
        why: [
          '昨天翻好的那一份，裡面寫的還是 30。原始碼改了，要重新編譯一次，新的價錢才會進去：2 × 30 + 5 = 65。',
          '這是重新編譯之後才會看到的答案。昨天翻好的檔案不會跟著原始碼自己改。',
          '昨天的檔案好好的，照樣打得開，只是它記得的是昨天的價錢。',
          '翻好的步驟是固定的，同樣買 2 杯，每次都算出一樣的結果。',
        ],
      },
      {
        extends: 'guess',
        prompt: '朋友這次改寄 game.py，是他用 Python 寫的原始碼，沒有編譯過。他在 Windows 上寫的，你還是用 Mac。要怎樣才玩得到？',
        options: ['沒辦法，在 Windows 上寫的只能在 Windows 跑', '把檔名改成 game.app', '請他先編譯成 game.exe 再傳一次', '先在 Mac 上裝好 Python，再用它來跑這份原始碼'],
        answer: 3,
        why: [
          '原始碼是文字，還沒有翻給任何一種電腦，在哪裡寫的不是重點。',
          '改名字不會動到內容，也不會多出一位翻譯。',
          '這樣就回到一開始那題了：.exe 是翻給 Windows 的，Mac 打不開。',
          'Mac 上的 Python 直譯器會看著同一份原始碼，用 Mac 做得到的方式帶著做。要是遊戲還用到別的套件，或只有 Windows 才有的功能，就得再多準備一點。',
        ],
      },
      {
        prompt: 'AI 幫你寫了一份 Python 程式，在你的電腦上跑得很順。你把同一份檔案傳給同學，他打開來，看到的卻是一整頁文字，沒有結果。最可能少了什麼？',
        options: ['他的網路太慢，檔案沒有傳完', '檔案太大，他的電腦裝不下', '他的電腦沒有裝 Python 的直譯器', '他的電腦不支援中文'],
        answer: 2,
        why: [
          '打開之後看得到整頁文字，檔案已經好好地到了。',
          '原始碼只是文字，通常很小。',
          '沒有翻譯在場，電腦就把它當成一般的文字檔，只能打開來給他看字。',
          '字都顯示得出來。他看到的是程式的內容，只是沒有人帶著電腦照做。',
        ],
      },
    ],
    // 上面是原始碼，中間左邊是翻好的檔案、右邊是直譯器，下面是這台電腦和算出來的結果；這一步動到的上黃色，打不開是紅色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 296; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const op = s.last?.op, viaFile = s.via === 'file' || s.rejected, viaInterpreter = s.via === 'interpreter';
      const box = (x, y, w, h, fill, seed) => svg.append(rc.rectangle(x, y, w, h, { stroke: INK, strokeWidth: 1.4, fill, fillStyle: 'solid', roughness: 0.9, seed }));
      const arrow = (x1, y1, x2, y2, on, seed) => {
        const opt = { stroke: INK, strokeWidth: on ? 2.6 : 1, roughness: 0.4, seed }, a = Math.atan2(y2 - y1, x2 - x1);
        svg.append(rc.line(x1, y1, x2, y2, opt));
        for (const d of [0.5, -0.5]) svg.append(rc.line(x2, y2, x2 - 9 * Math.cos(a + d), y2 - 9 * Math.sin(a + d), opt));
      };
      svgText(svg, 160, 10, '原始碼（給人看的）', 12);
      box(70, 22, 180, 34, op === 'move' ? NEW : FILL, 3); svgText(svg, 160, 39, 'cups * 30 + 5', 14);
      arrow(110, 58, 84, 84, op === 'compile', 21); arrow(210, 58, 236, 84, viaInterpreter, 22);

      const file = s.file && MACHINES[s.file];
      box(12, 88, 140, 84, s.rejected ? WRONG : op === 'compile' || s.via === 'file' || (op === 'move' && file) ? NEW : file ? FILL : '#ffffff', 4);
      svgText(svg, 82, 103, file ? `翻好的檔案` : '還沒有', 13);
      svgText(svg, 82, 120, file ? `給 ${s.file}` : '翻好的檔案', 13);
      if (file) file.bytes.forEach((b, i) => svgText(svg, 82, 139 + i * 17, b + (i ? ' …' : ''), 12));
      box(168, 88, 140, 84, viaInterpreter ? NEW : FILL, 5);
      svgText(svg, 238, 120, '直譯器', 14); svgText(svg, 238, 141, `${s.machine} 版`, 12);
      arrow(82, 174, 108, 200, viaFile, 23); arrow(238, 174, 212, 200, viaInterpreter, 24);
      if (s.rejected) for (const d of [1, -1]) svg.append(rc.line(88, 187 - 8 * d, 104, 187 + 8 * d, { stroke: INK, strokeWidth: 2.6, roughness: 0.4, seed: 30 + d }));

      box(40, 204, 240, 66, op === 'move' || s.output !== null ? NEW : '#ffffff', 6);
      svgText(svg, 160, 222, `${s.machine} 電腦（${MACHINES[s.machine].cpu}）`, 13);
      svgText(svg, 160, 249, s.output !== null ? `買 ${CUPS} 杯：${s.output} 元` : s.rejected ? '看不懂這個檔案' : '等著做事', 15);
      svgText(svg, 160, 287, '黃色：這一步動到的地方', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'how_code_runs', page);
})(typeof window !== 'undefined' ? window : globalThis);
