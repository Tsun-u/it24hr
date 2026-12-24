// classroom/intro/image_audio.js — 計算機概論小教室「圖片和聲音」這一頁：講義內容、調格子數和顏色數的沙盒、把同一個畫面切格再量成數字的圖（寫法見 classroom-handout skill）
(function (root) {
  // 一邊切成幾格；每格用幾個位元記顏色（紅、綠、藍平分）
  const SIZES = [8, 16, 32, 64], DEPTHS = [3, 6, 24];
  const START = { size: 1, depth: 0 };
  const FINE = 128;                                  // 原本的畫面先算成 128 × 128 點，當成眼睛看到的樣子
  const ZOOM = { x: 0, y: 0.5, span: 0.5 };          // 放大時看左下角這一塊，招牌在裡面

  const cells = (s) => SIZES[s.size] ** 2;
  const bits = (s) => DEPTHS[s.depth];
  const bytes = (s) => cells(s) * bits(s) / 8;       // 沒壓縮：格數 × 每格幾個位元，8 個位元是 1 個位元組
  const comma = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const colors = (s) => ({ 3: '8 種顏色', 6: '64 種顏色', 24: '約 1,678 萬種顏色' })[bits(s)];
  const gridText = (s) => `${SIZES[s.size]} × ${SIZES[s.size]} ＝ ${comma(cells(s))} 格`;
  const byteText = (s) => `${comma(bytes(s))} 位元組`;

  // 原本的畫面：傍晚的天空、太陽、草地，左下角立著一塊寫「山」的招牌。u、v 是 0～1 的位置，回傳紅綠藍各 0～1
  const inside = (u, v, [left, top, right, bottom]) => u >= left && u < right && v >= top && v < bottom;
  const at64 = (edges) => edges.map(e => e / 64);     // 招牌和筆畫對齊 64 × 64 的格線，切到最細時邊緣是乾淨的
  const BOARD = at64([4, 34, 29, 58]);
  const STROKES = [[15, 37, 18, 54], [7, 42, 10, 54], [23, 42, 26, 54], [7, 51, 26, 54]].map(at64);
  function scene(u, v) {
    if (STROKES.some(r => inside(u, v, r))) return [0.12, 0.14, 0.2];
    if (inside(u, v, BOARD)) return [0.99, 0.96, 0.88];
    if (v >= 0.7) return [0.24, 0.42, 0.22];
    if ((u - 0.73) ** 2 + (v - 0.45) ** 2 < 0.012) return [1, 0.97, 0.72];
    const t = v / 0.7;
    return [0.22 + 0.78 * t, 0.42 + 0.26 * t, 0.86 - 0.5 * t];
  }
  // 取樣：每一格把裡面的畫面平均成一個顏色；量化：紅綠藍各選最接近的刻度，換成 0～255
  function sample(size, depth) {
    const step = FINE / size, top = 2 ** (depth / 3) - 1;
    return Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, col) => {
      const sum = [0, 0, 0];
      for (let y = 0; y < step; y++) for (let x = 0; x < step; x++) {
        scene((col * step + x + 0.5) / FINE, (row * step + y + 0.5) / FINE).forEach((c, k) => { sum[k] += c; });
      }
      return sum.map(total => Math.round(Math.round(total / step ** 2 * top) / top * 255));
    }));
  }

  const ERRORS = {
    finest: '這裡最細就切到 64 × 64 格',
    coarsest: '這裡最粗就切到 8 × 8 格',
    deepest: '每格已經用 24 個位元，紅綠藍各 0～255，照片很常用這一種',
    shallowest: '每格最少用 3 個位元：紅、綠、藍各一個，只分有和沒有',
  };

  const page = {
    layout: 'math',
    analogy: '朋友傳來一張出遊的合照，你想看清楚後面的招牌寫什麼。兩根手指一直放大，字卻越來越糊。朋友說，他手機裡那張明明看得到。字跑去哪裡了？',
    guess: {
      prompt: '想看清楚招牌上的字，先做哪一件事最有機會？',
      options: ['繼續放大，放到最大', '用修圖軟體把照片的寬和高改成兩倍', '請朋友用原始畫質再傳一次', '把螢幕調到最亮'],
      goal: '照片存成檔案，就是一格一格的數字。知道切了幾格、每格記了什麼，就看得出它還能放多大。',
      answer: 2,
      why: [
        '放大是把每一格畫得更大塊，檔案裡的格子沒有變多，字的筆畫也不會跑出來。',
        '寬和高改成兩倍，格子是變多了，但多出來的格子是照旁邊的顏色填的，當初沒留下來的筆畫還是不在裡面。',
        '有些服務在上傳的時候，會先把大張的照片縮小。原本那張切的格子比較多，筆畫才有機會分得開。',
        '調亮的是螢幕，照片裡記的數字一個都沒有變。',
      ],
    },
    summary: '照片縮小的時候，招牌的好幾筆擠進了同一格，一格只留得下一個顏色，字就在那時候不見了。放大只是把格子畫得更大塊。下次要把照片、影片或錄音存得小一點，可以先想想：以後會不會想放大來看、回頭仔細聽？要的話，把原始檔留一份。',
    frames: ['whole', 'zoom', 'finer', 'finer', 'zoom', 'deeper', 'deeper'],
    concept: [
      '眼睛看到的畫面是連續的，電腦只存得了數字。所以相機先把畫面切成一格一格，每一格量出一個顏色，記成數字。一格叫一個像素（pixel），寬和高各有幾格叫解析度（resolution），例如 4000 × 3000 就是一千兩百萬格。像這樣隔一段量一次，叫取樣（sampling）。',
      '量的時候要有刻度。照片很常見的做法是每一格記三個數字：紅、綠、藍各有多亮，從 0 到 255。量到的亮度落在兩個刻度中間，就選最接近的那一個，這個動作叫量化（quantization）。刻度太少的話，本來慢慢變色的天空，會變成一條一條的色帶。',
      '所以有兩個地方會弄丟細節：格子切得太粗，招牌的筆畫擠在同一格；刻度太少，相近的顏色變成同一個。存檔之後，這些細節就不在檔案裡了。有些 AI 放大功能會讓照片看起來更清楚，它是看過大量照片之後推算該補什麼。補得很像，也不保證跟當時的招牌一樣。',
      '聲音也是同一套做法，只是切的是時間。麥克風收到的聲音會一直上下振動，電腦每隔一小段時間量一次高低，記成數字。音樂 CD 每秒量 44,100 次。量得越密、刻度越細，留下來的聲音就越接近原本的，要存的數字也越多。',
      { text: '檔案有多大，可以自己算：格數乘上每格幾個位元，8 個位元是 1 個位元組。4000 × 3000 格、每格 24 個位元，算出來是 3600 萬個位元組，大約 36MB。手機裡的照片通常比這個小得多，因為存檔時還壓縮過。JPEG 常用的壓縮會再丟掉一些眼睛比較不容易發現的細節。', see: ['memory_storage', 'algorithms/huffman', 'binary'] },
    ],
    // 沙盒：同一個畫面，調格子數、每格的位元數，或放大看招牌那一塊。放大只改看的範圍，不動檔案
    sandbox: {
      hint: '先放大看看招牌，再想辦法讓上面的字跑出來。檔案會變多大？',
      errors: ERRORS,
      ops: [
        { op: 'finer', label: '格子切細' }, { op: 'coarser', label: '格子切粗' },
        { op: 'deeper', label: '顏色變多' }, { op: 'shallower', label: '顏色變少' },
        { op: 'zoom', label: '放大／縮回' },
      ],
      init() { return { ...START, zoom: false, last: null, error: null }; },
      apply(s, op) {
        const fail = (error) => ({ ...s, last: { op }, error });
        const done = (next) => ({ ...s, ...next, last: { op, before: bytes(s) }, error: null });
        switch (op) {
          case 'finer': return s.size === SIZES.length - 1 ? fail('finest') : done({ size: s.size + 1 });
          case 'coarser': return s.size === 0 ? fail('coarsest') : done({ size: s.size - 1 });
          case 'deeper': return s.depth === DEPTHS.length - 1 ? fail('deepest') : done({ depth: s.depth + 1 });
          case 'shallower': return s.depth === 0 ? fail('shallowest') : done({ depth: s.depth - 1 });
          case 'zoom': return done({ zoom: !s.zoom });
          case 'whole': return done({ zoom: false });   // 分格圖的第一格：先看整張
        }
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        const size = `${comma(s.last.before)} → ${byteText(s)}`;
        return {
          finer: () => `寬和高的格數都變兩倍\n檔案變 4 倍：${size}`,
          coarser: () => `寬和高的格數都剩一半\n檔案剩四分之一：${size}`,
          deeper: () => `每格改用 ${bits(s)} 個位元記顏色\n檔案變大：${size}`,
          shallower: () => `每格改用 ${bits(s)} 個位元記顏色\n檔案變小：${size}`,
          zoom: () => (s.zoom ? `放大招牌那一塊：格子變大塊，沒有變多\n檔案還是 ${byteText(s)}` : `縮回來看整張\n檔案還是 ${byteText(s)}`),
          whole: () => `整張照片切成 ${gridText(s)}\n檔案是 ${byteText(s)}`,
        }[op]();
      },
    },
    handson: [
      {
        task: '找一張自己拍的照片，看看它寬和高各有幾格、檔案多大。',
        note: '如果同一張照片你也用通訊軟體傳過，把對方收到的那張找出來比一比，看格數有沒有變少。',
        systems: {
          ios: { do: '「照片」App → 點開一張照片 → 往上滑', see: '拍照的裝置、日期和檔案大小，通常也看得到寬 × 高的格數。' },
          android: { do: 'Google 相簿 → 點開一張照片 → 往上滑', see: '檔案大小和寬 × 高的格數。', stuck: '用手機自己的相簿 App 的話，找找看「詳細資料」或「資訊」。' },
          windows: { do: '在照片檔上按右鍵 → 內容 → 詳細資料', see: '「影像」那一區的寬度和高度，單位是像素；檔案大小在「一般」那一頁。' },
          mac: { do: '選取照片檔 → 按 Command + I', see: '上面是檔案大小，「更多資訊」裡有尺寸。' },
        },
      },
    ],
    traps: [
      { wrong: '像素越多，照片一定越清楚', right: '格子多，代表切得細。拍的時候手晃到、沒對到焦，每一格量到的本來就是糊的，切再細也一樣。' },
      { wrong: '照片檔案的大小，就是格數乘上每格的大小', right: '那是還沒壓縮的大小。JPEG 這類格式會壓縮，所以同樣是 4000 × 3000 格，每張照片的檔案大小都不太一樣。' },
      { wrong: '存成 JPEG 之後，照片跟原本一模一樣', right: 'JPEG 常用的壓縮方式會丟掉一些細節，換到比較小的檔案。想讓存檔前後完全一樣，可以選 PNG 這種無失真的格式。' },
      { wrong: '錄音的取樣率越高，聲音越大聲', right: '取樣率是每秒量幾次，跟量得多密有關。聲音大不大，看的是每次量到的數字有多大。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '這次換成聲音。你用最省空間的設定錄了一堂課，回家發現老師的話糊成一團。把這個錄音轉成高音質的格式，再存一次，會怎樣？',
        options: ['每秒的數字變多，聲音就會變清楚', '檔案可能變大，但錄的時候沒量到的聲音還是沒有', '只要再把音量調大，就聽得清楚了', '沒辦法轉，聲音存好之後就不能換格式'],
        answer: 1,
        why: [
          '多出來的數字是從原本那些數字推算的，跟把照片的寬高改成兩倍一樣，裡面沒有新的內容。',
          '錄音的那一刻，每秒量幾次、刻度多細就決定了。之後換成比較大的格式，等於用更多格子裝同樣的東西。',
          '調大音量，糊掉的地方也會一起變大聲。',
          '格式可以換，只是換了之後不會多出細節。',
        ],
      },
      {
        prompt: '同一個畫面，寬和高的格數都變成兩倍，每一格記顏色的方式不變。沒有壓縮的話，檔案會變成幾倍？',
        options: ['不變', '2 倍', '3 倍', '4 倍'],
        answer: 3,
        why: [
          '每一格都要記一組數字，格子變多，檔案就跟著變大。',
          '只有寬變兩倍的時候才是 2 倍，這裡高也變兩倍。',
          '寬兩倍、高兩倍是相乘，不是相加。',
          '寬兩倍、高兩倍，格子總共是 2 × 2 ＝ 4 倍，要存的數字也是 4 倍。',
        ],
      },
      {
        prompt: '你把夕陽的照片存成另一種格式。寬和高的格數都沒變，天空卻從慢慢變色，變成一條一條的色帶。最可能是哪裡變了？',
        options: ['每一格能記的顏色變少了', '格子切得比較細了', '照片被放大了', '螢幕變亮了'],
        answer: 0,
        why: [
          '刻度變少，相近的顏色被歸成同一個，本來慢慢變的地方就出現一階一階的邊界。',
          '題目說寬和高的格數都沒變。而且切得更細，只會更接近原本的畫面。',
          '放大會讓格子變大塊，顏色的種類不會因此變少。',
          '螢幕變亮，整張照片會一起變亮，不會讓顏色併成一條一條。',
        ],
      },
    ],
    // 上面是照片（放大時只看招牌那一塊），每一格塗一個顏色；下面是格數、每格幾個位元、沒壓縮的大小
    draw({ rough, svgEl, svgText, INK }, s, { sandbox } = {}) {
      const W = 320, SIDE = sandbox ? 256 : 192, LEFT = (W - SIDE) / 2, TOP = 28, H = TOP + SIDE + 68;
      const svg = svgEl(W, H); const rc = rough.svg(svg);
      const size = SIZES[s.size], grid = sample(size, bits(s));
      const view = s.zoom ? { row: ZOOM.y * size, col: ZOOM.x * size, count: ZOOM.span * size } : { row: 0, col: 0, count: size };
      const cell = SIDE / view.count, showLines = cell >= 12;
      svgText(svg, W / 2, 14, s.zoom ? '放大 2 倍，看招牌這一塊' : '整張照片', 14);
      for (let r = 0; r < view.count; r++) {
        const colorAt = (c) => `rgb(${grid[view.row + r][view.col + c].join(',')})`;
        for (let c = 0; c < view.count;) {
          let end = c + 1;                             // 格子很小時不畫格線，同色的相鄰格合成一塊
          while (!showLines && end < view.count && colorAt(end) === colorAt(c)) end++;
          const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          const attrs = { x: LEFT + c * cell, y: TOP + r * cell, width: (end - c) * cell, height: cell, fill: colorAt(c), 'shape-rendering': 'crispEdges' };
          if (showLines) Object.assign(attrs, { stroke: INK, 'stroke-opacity': 0.25, 'stroke-width': 1 });
          for (const [name, value] of Object.entries(attrs)) rect.setAttribute(name, value);
          svg.append(rect); c = end;
        }
      }
      svg.append(rc.rectangle(LEFT, TOP, SIDE, SIDE, { stroke: INK, strokeWidth: 1.4, roughness: 0.9, seed: 3 }));
      svgText(svg, W / 2, TOP + SIDE + 16, `整張 ${gridText(s)}`, 13);
      svgText(svg, W / 2, TOP + SIDE + 36, `每格 ${bits(s)} 個位元，${colors(s)}`, 13);
      svgText(svg, W / 2, TOP + SIDE + 56, `沒壓縮的檔案：${byteText(s)}`, 13);
      return svg;
    },
  };
  // 測試用：取樣和大小的純函式
  page.picture = { SIZES, DEPTHS, sample, bytes };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'image_audio', page);
})(typeof window !== 'undefined' ? window : globalThis);
