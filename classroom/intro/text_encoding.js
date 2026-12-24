// classroom/intro/text_encoding.js — 計算機概論小教室「文字和亂碼」這一頁：講義內容、換編碼打開檔案的沙盒、位元組對到字的圖（寫法見 classroom-handout skill）
(function (root) {
  const NAMES = { utf8: 'UTF-8', big5: 'Big5' };
  const LOST = '\ufffd';   // 替代字元：讀不懂的位元組用它頂著
  const encode = (text) => [...new TextEncoder().encode(text)];
  // 「明天」的 Big5 是 A9 FA A4 D1；瀏覽器只會解 Big5、不會編，所以直接寫位元組。
  // 用 Python 重現：'明天 8:30'.encode('big5').hex(' ')
  const FILES = [
    { name: '舊電腦的記事', from: 'Big5', text: '明天 8:30', bytes: [0xa9, 0xfa, 0xa4, 0xd1, ...encode(' 8:30')] },
    { name: '手機寫的記事', from: 'UTF-8', text: '天氣 OK', bytes: encode('天氣 OK') },
  ];

  // 一個一個位元組餵進去，記下每個字是由哪幾個位元組讀出來的
  function read(bytes, view) {
    const decoder = new TextDecoder(NAMES[view]); const groups = []; let waiting = [];
    bytes.forEach((byte, i) => {
      waiting.push(byte);
      const char = decoder.decode(Uint8Array.of(byte), { stream: i < bytes.length - 1 });
      if (!char) return;
      // 前面的位元組等不到下一個、這個位元組自己又是一個字：一次會吐出「�」和這個字，拆成兩組
      if (char.length > 1) { groups.push({ char: LOST, bytes: waiting.slice(0, -1) }, { char: char.at(-1), bytes: [byte] }); }
      else groups.push({ char, bytes: waiting });
      waiting = [];
    });
    return groups;
  }
  const textOf = (s) => read(s.bytes, s.view).map(g => g.char).join('');

  const page = {
    layout: 'math',
    analogy: '整理舊電腦，翻出一份十幾年前存的純文字檔。傳到手機打開，整頁都是看不懂的怪字；回頭用舊電腦看，明明好好的。檔案是在半路上壞掉了嗎？',
    guess: {
      prompt: '想在手機上看到原本的內容，先做哪一件事最可能有用？',
      options: ['再傳一次，剛剛可能沒傳好', '換一套有中文的字型', '找一個可以選編碼的 App，換一種編碼打開', '把手機重新開機'],
      goal: '看到亂碼的時候，分得出是檔案壞了，還是讀的方法不對。',
      answer: 2,
      why: [
        '檔案傳過來沒有少，再傳一次還是同一份，打開還是一樣的怪字。',
        '字型決定字長得好不好看。現在是每個字都認錯了，換字型只會把錯的字畫得漂亮一點。',
        '舊電腦照一種編碼寫，手機照另一種編碼讀。換成跟寫的時候一樣的編碼，字就回來了。',
        '重新開機之後，手機還是用同一種編碼去讀，結果不會變。',
      ],
    },
    summary: '檔案沒有在半路上壞掉，是手機拿錯了對照表。舊電腦用 Big5 寫，手機用 UTF-8 讀，換成 Big5 打開，字就回來了。下次看到滿頁怪字，先別急著存檔，想一想：寫的人和讀的人，用的是同一種編碼嗎？',
    frames: ['big5', 'utf8', 'save', 'big5'],
    concept: [
      { text: '電腦裡只有數字，所以每個字都要先有一個號碼。哪個字是幾號、存進檔案時寫成哪幾個位元組，要照一張說好的對照表，這張表就叫字元編碼（character encoding），平常簡稱編碼。寫的人和讀的人用同一張表，字就會對；用了不同的表，就變成亂碼。', see: 'programming/strings' },
      { text: '同樣是「明天」兩個字，用 Big5 存是 A9 FA A4 D1，四個位元組；用 UTF-8 存是 E6 98 8E E5 A4 A9，六個位元組。（一個位元組是 0 到 255 的一個數字，這裡用兩個符號寫一個，A 到 F 代表 10 到 15，是工程師常用的寫法。）Big5 是台灣早年的繁體中文編碼，負責推動資訊產業的資策會在民國 73 年發表，舊系統現在還在用；UTF-8 是現在的通用編碼，什麼語言的字都裝得下。', see: ['binary', 'taiwan'] },
      '亂碼裡的英文和數字，常常還是好好的。因為英文字母、數字和常用的半形符號，在這兩張表裡都只佔一個位元組，號碼也一樣，用哪一張讀都對。中文在 Big5 佔兩個位元組，在 UTF-8 大多佔三個，一讀錯就對不上了。',
      '純文字檔裡通常沒有寫自己用的是哪一張表，打開它的程式只能照預設的讀，或是用猜的。猜錯了，畫面上就是怪字。這時候檔案本身一個位元組都沒有變，換成對的編碼再打開，字就會回來。',
      '那什麼時候會真的弄壞？存檔的時候。用 UTF-8 去讀 Big5 的檔案，遇到讀不懂的位元組，程式會先放一個「�」頂著，它叫替代字元。如果這時候按下存檔，存進去的就是那一排「�」，原本的位元組就不見了。',
    ],
    // 換編碼打開檔案的沙盒：打開只是換一張表讀，位元組不變；存檔會把現在畫面上的字用 UTF-8 寫回去
    sandbox: {
      hint: '這是舊電腦的記事，手機先用 UTF-8 打開了它。換一種編碼試試看，再試試看存檔會怎樣。',
      ops: [
        { op: 'utf8', label: '用 UTF-8 打開' }, { op: 'big5', label: '用 Big5 打開' },
        { op: 'save', label: '照畫面存檔' }, { op: 'swap', label: '換另一份檔案' },
      ],
      init() { return { file: 0, bytes: FILES[0].bytes, view: 'utf8', error: null }; },
      apply(s, op) {
        if (op === 'save') return { ...s, bytes: encode(textOf(s)), view: 'utf8' };
        if (op === 'swap') { const file = (s.file + 1) % FILES.length; return { ...s, file, bytes: FILES[file].bytes, view: 'utf8' }; }
        return { ...s, view: op };
      },
      label(op, s) {
        const { name, from, text } = FILES[s.file], now = textOf(s), right = now === text;
        if (op === 'swap') return `換成「${name}」，它是用 ${from} 存的\n先用 UTF-8 打開`;
        const saved = read(s.bytes, 'utf8').map(g => g.char).join('');
        if (op === 'save') {
          if (right) return '字都對，用 UTF-8 存好了';
          return now.includes(LOST) ? '存進去的是「�」\n原本的位元組不見了' : '把怪字存進去了\n檔案的內容真的變了';
        }
        const head = `用 ${NAMES[s.view]} 打開，檔案沒有變`;
        if (right) return `${head}\n每個字都讀對了`;
        // 已經被「�」蓋掉的檔案，換哪一種編碼都讀不回來
        const lost = !FILES[s.file].bytes.every((b, i) => b === s.bytes[i]) && saved.includes(LOST);
        return `${head}\n${lost ? '原本的字已經被「�」蓋掉，讀不回來了' : '用的表不對，所以是怪字'}`;
      },
    },
    handson: [
      {
        task: '打開一份純文字檔，找找看它用的是哪一種編碼。',
        note: '手機內建的 App 通常不會顯示編碼，這一件換到電腦上做。看就好，先不要存檔。',
        systems: {
          windows: { do: '用記事本打開一份 .txt 檔 → 看視窗最下面那一排的右邊', see: '會寫著 UTF-8 或 ANSI。在繁體中文的 Windows 上，ANSI 指的通常就是 Big5。', stuck: '手邊沒有 .txt 檔的話，打開一份空白的記事本，下面也會寫。' },
        },
      },
    ],
    traps: [
      { wrong: '看到亂碼，就是檔案壞掉了', right: '多半是讀的編碼不對，檔案還是好的。先換一種編碼打開看看，在看懂之前不要存檔。' },
      { wrong: '亂碼是因為少了中文字型', right: '少了字型，常見的樣子是一格一格的方框。亂碼是認成了別的字，或是出現「�」，換字型沒有用。' },
      { wrong: '編碼就是加密', right: '編碼是公開的對照表，誰都可以拿來讀，目的是讓大家讀得懂。加密才是要有鑰匙的人才讀得到。' },
      { wrong: 'UTF-8 裡每個字都一樣長', right: '不一樣長，一個字佔一到四個位元組：英文字母佔一個，常用的中文字佔三個，表情符號多半佔四個。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '那份舊檔案被別人打開過，還順手存了檔。你拿回來用 Big5 打開，滿滿都是「嚙踝蕭嚙踝蕭」。這次再換一種編碼打開，原本的字回得來嗎？',
        options: ['回得來，換成 UTF-8 就會變回原本的字', '回不來，要去找沒有被改過的那一份', '回得來，把每一種編碼都試過就好', '回得來，裝一套新的字型'],
        answer: 1,
        why: [
          '換成 UTF-8，看到的會是一排「�」。原本的位元組在存檔的時候就被它們蓋掉了。',
          '「嚙踝蕭」就是兩個「�」用 Big5 讀出來的樣子。看到它，代表原本的字已經被「�」換掉並存了檔，只能找備份，或請對方再給一次原檔。',
          '換編碼救得回來，要靠檔案裡還留著原本的位元組。這一份已經沒有了。',
          '字型只管字怎麼畫。檔案裡已經沒有原本的字，換什麼字型都畫不出來。',
        ],
      },
      {
        prompt: '朋友傳來的通訊錄，姓名和地址全是怪字，電話號碼和電子信箱卻都正常。為什麼？',
        options: ['英文和數字在兩種編碼裡的位元組一樣', '電話和信箱存在另一個檔案裡', '怪字的部分在傳送的時候弄丟了', '姓名和地址被加密了'],
        answer: 0,
        why: [
          '半形的英文、數字和常用符號，在 Big5 和 UTF-8 裡都是同一個號碼、佔一個位元組，用哪一張表讀都對。中文就不一樣了。',
          '它們都在同一個檔案裡，只是中文的部分在兩張表裡寫法不同。',
          '如果是弄丟，不會剛好只丟中文。中文的位元組都還在，是讀的表不對。',
          '沒有人加密它。換成對的編碼，不需要密碼就讀得到。',
        ],
      },
      {
        prompt: '打開一份重要的舊檔案，畫面上全是怪字。下面哪一個動作最可能把它真的弄壞？',
        options: ['直接關掉，什麼都不存', '換一種編碼再打開一次', '先複製一份，再拿複製的來試', '順手按下存檔'],
        answer: 3,
        why: [
          '沒有存檔，檔案就沒有變，下次還可以再試。',
          '打開只是換一張表來讀，檔案裡的位元組不會變。',
          '這是很好的習慣：就算試壞了，原本那一份還在。',
          '存檔會把畫面上的怪字寫回檔案，讀不懂的地方會變成「�」，原本的位元組就不見了。',
        ],
      },
    ],
    extra: [
      '有些 UTF-8 的檔案，開頭會多放三個看不見的位元組（EF BB BF），叫做 BOM，用來標記「我是 UTF-8」。有的程式靠它認出編碼，有的程式反而會被它絆倒，所以檔案要給哪支程式讀，得先看那支程式認不認得。',
    ],
    reader: { FILES, read, textOf },
    // 上面是現在用哪種編碼讀、畫面上看到什麼；下面一排六個位元組，每一組同色的位元組讀成底下那個字，讀不懂的上紅色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const PER_ROW = 6, CELL = 48, LEFT = 16, TOP = 116, ROW = 54, BAD = '#f6b8a8', OTHER = '#dbe9fb';
      const rows = Math.ceil(s.bytes.length / PER_ROW), W = 320, H = TOP + rows * ROW + 10;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const cell = (x, y, w, h, fill, seed) => svg.append(rc.rectangle(x, y, w, h, { stroke: INK, fill, strokeWidth: 1.4, roughness: 0.9, fillStyle: 'solid', seed }));
      const groups = read(s.bytes, s.view), text = groups.map(g => g.char).join('');
      svgText(svg, W / 2, 12, `${FILES[s.file].name}　用 ${NAMES[s.view]} 讀`, 13);
      cell(LEFT, 26, CELL * PER_ROW, 44, text === FILES[s.file].text ? NEW : '#ffffff', 2);
      svgText(svg, W / 2, 49, text, 20);
      svgText(svg, W / 2, 86, '檔案裡的位元組，下面是讀出來的字', 12);
      svgText(svg, W / 2, 102, text.includes(LOST) ? '紅色：讀成「�」的位元組' : '同一個顏色的讀成一個字', 12);
      let i = 0;
      groups.forEach((g, k) => {
        const x = LEFT + (i % PER_ROW) * CELL, y = TOP + Math.floor(i / PER_ROW) * ROW;
        const fill = g.char === LOST ? BAD : k % 2 ? OTHER : FILL;
        g.bytes.forEach((byte, j) => {
          cell(x + j * CELL + 1, y, CELL - 2, 26, fill, 10 + i + j);
          svgText(svg, x + (j + 0.5) * CELL, y + 14, byte.toString(16).toUpperCase().padStart(2, '0'), 13);
        });
        svgText(svg, x + g.bytes.length * CELL / 2, y + 39, g.char === ' ' ? '空格' : g.char, g.char === ' ' ? 12 : 15);
        i += g.bytes.length;
      });
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'text_encoding', page);
})(typeof window !== 'undefined' ? window : globalThis);
