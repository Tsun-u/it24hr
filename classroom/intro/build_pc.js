// classroom/intro/build_pc.js — 計算機概論小教室「打開主機」這一頁：講義內容、把零件裝上主機板的沙盒、主機板和記憶體缺口的圖（寫法見 classroom-handout skill）。
// 斷電、缺口、世代、卡榫的規則和說法跟遊戲的 bench-ram.js 一致
(function (root) {
  const STICK_GB = 8;
  const CHIP_FILL = '#d6dbe1', BOARD_FILL = '#dcecd9';

  const ERRORS = {
    live: '電源還沒切斷，先拔掉電源線，再碰裡面的零件',
    done: '這個已經裝好了',
    noCpuYet: '散熱器要貼在處理器上面，先放處理器',
    flipped: '插不進去：金手指的缺口跟插槽的凸點對不上\n再按一次，轉 180° 再插',
    noPower: '按了沒反應：電源線沒插',
    noCpu: '少了處理器，開不了機，螢幕是黑的',
    noCooler: '處理器還沒有散熱器，會太燙，先不要開機',
    noRam: '主機嗶嗶叫，螢幕一直是黑的：沒有記憶體',
    on: '電腦已經開著了',
  };

  const page = {
    layout: 'math',
    analogy: '買了一條新的記憶體，想讓電腦順一點。對準插槽往下壓，壓不進去，仔細一看，缺口的位置對不上。是方向反了，還是買錯了？',
    guess: {
      prompt: '缺口對不上，記憶體卡在插槽上面。下一步先做哪一件事？',
      options: ['再用力一點，壓下去就好', '直接拿去退貨', '拿起來轉 180°，再比一次', '換旁邊的插槽插插看'],
      goal: '零件的形狀會告訴你能不能裝、要朝哪個方向裝。',
      answer: 2,
      why: [
        '形狀對不上的時候，用力只會傷到記憶體或插槽。',
        '說不定只是拿反了。先花三秒確認，再決定要不要退。',
        '缺口不在正中間，所以只有一個方向放得進去。先轉過來比一次，最快也最安全。',
        '同一張主機板上的記憶體插槽，凸點的位置都一樣，換一個還是對不上。',
      ],
    },
    summary: '缺口對不上，先轉 180° 再比一次：對上了，剛才就是方向反了；還是對不上，就是買到主機板不支援的那一種。缺口故意不放在正中間，就是要在你裝錯之前先擋住你。下次碰到只能照一個方向放的東西，像缺一角的 SIM 卡，你就知道：放不進去的時候，它是在請你先停一下，看看方向和規格。',
    frames: ['cpu', 'cooler', 'ram', 'ram', 'plug', 'boot'],
    concept: [
      { text: '打開一台桌上型電腦，最大的那塊板子叫主機板（motherboard）。其他零件都裝在它上面，或是用線接到它：處理器有專用的方形插座，記憶體插在細長的插槽裡，固態硬碟可以平躺在板子上，顯示卡插在另一條長插槽，電源供應器再把電分給大家。零件之間要說話，都得經過主機板。', see: 'ports' },
      '所以能不能裝，先看主機板認不認得。記憶體下緣那排金色的接點叫金手指，上面有一個缺口，插槽裡有一個凸點，兩個對上才壓得下去。缺口偏向一邊，拿反了就對不上。處理器也有一樣的設計，邊緣的凹口要對準插座的凸點。這種做法叫防呆：用形狀讓人裝不錯。',
      { text: '方向對了還是裝不進去，就是規格不合。記憶體一代一代叫 DDR3、DDR4、DDR5，每一代缺口的位置都不同，不能混著插。桌上型電腦和筆電用的長度也不一樣，筆電的短了一截。所以買記憶體之前先看兩件事：主機板支援哪一代，還有是桌機用的還是筆電用的。說明書或廠商網站上都查得到。', see: 'specs' },
      '動手的順序也有道理。先關機，再切斷電源，才碰裡面的零件。處理器先放好，散熱器才能蓋在它上面，因為處理器工作時會很燙，要靠散熱器把熱帶走。記憶體壓到兩邊的卡榫喀一聲扣上，才算插好。都裝好了，最後才接電、開機。',
      { text: '開機之後，看一眼系統認到多少記憶體。數字比預期少，常常是有一條沒插緊。想插兩條的話，位置通常也有講究：很多主機板要插在指定的同一組插槽，兩條才會一起工作（雙通道），該插哪兩個，說明書會寫。', see: 'memory_storage' },
    ],
    sandbox: {
      hint: '主機板和固態硬碟已經裝好了。剩下的零件由你來，順序隨你試。',
      errors: ERRORS,
      ops: [
        { op: 'cpu', label: '放處理器' }, { op: 'cooler', label: '裝散熱器' },
        { op: 'ram', label: '插記憶體' }, { op: 'plug', label: '插上／拔掉電源線' },
        { op: 'boot', label: '按電源鈕' },
      ],
      init() { return { cpu: false, cooler: false, ram: false, tried: false, plugged: false, on: false, changed: null, last: null, error: null }; },
      apply(s, op) {
        const fail = (error, extra = {}) => ({ ...s, ...extra, changed: null, last: { op }, error });
        const done = (next) => ({ ...s, ...next, changed: op, last: { op }, error: null });
        if (op === 'plug') return s.on ? done({ plugged: false, on: false }) : done({ plugged: !s.plugged });
        if (op === 'boot') {
          const missing = (s.on && 'on') || (!s.plugged && 'noPower') || (!s.cpu && 'noCpu') || (!s.cooler && 'noCooler') || (!s.ram && 'noRam');
          return missing ? fail(missing) : done({ on: true });
        }
        if (s.plugged) return fail('live');
        if (s[op]) return fail('done');
        if (op === 'cooler' && !s.cpu) return fail('noCpuYet');
        if (op === 'ram' && !s.tried) return fail('flipped', { tried: true });
        return done({ [op]: true });
      },
      label(op, s) {
        if (s.error) return ERRORS[s.error];
        return {
          cpu: '處理器的凹口對準凸點，平平地放進插座',
          cooler: '散熱器蓋在處理器上，風扇的線接到主機板',
          ram: '轉過來就對上了\n喀一聲，兩邊的卡榫扣上',
          plug: s.plugged ? '電源線插上了，可以按電源鈕' : '電源線拔掉了，可以動裡面的零件',
          boot: `開機成功，螢幕顯示記憶體 ${STICK_GB} GB`,
        }[op];
      },
    },
    handson: [
      {
        task: '不用拆機，看看你的電腦有幾個記憶體插槽、還有沒有空的。',
        note: '手機的記憶體固定在機器裡，沒有插槽可以看，這一件用電腦做。',
        systems: {
          windows: { do: '按 Ctrl + Shift + Esc 打開工作管理員 → 效能 → 記憶體', see: '右下方會寫已經用了幾個插槽、總共幾個，例如 1／2。', stuck: '筆電的記憶體如果是固定在主機板上，這裡寫的插槽數不一定能拿來加裝，要以廠商的說明為準。' },
          mac: { do: '蘋果選單 → 系統設定 → 一般 → 關於 → 系統報告 → 記憶體', see: '記憶體的容量和種類。', stuck: '沒有列出插槽的話，通常表示這台的記憶體不能自己加，要以 Apple 對那個機型的說明為準。' },
        },
      },
    ],
    traps: [
      { wrong: '壓不進去，就再用力一點', right: '先停下來看缺口。插對的時候確實要出一點力，卡榫才會扣上；缺口沒對上的時候，再用力只會弄壞它。' },
      { wrong: 'DDR5 比較新，插在 DDR4 的主機板上，頂多跑慢一點', right: '根本插不進去。兩代的缺口位置不同，就是為了不讓人混插。' },
      { wrong: '容量一樣的記憶體，桌機和筆電可以互換', right: '長度不同，筆電用的短了一截。容量、世代、桌機或筆電，三樣都對才裝得上。' },
      { wrong: '關機就等於沒有電，可以直接拆裝', right: '插頭還插著，主機板上就可能還有電。先關機，再拔掉電源線，或關掉電源供應器的開關。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你照做了，把記憶體轉 180° 再比一次。缺口離凸點近了一些，可是還是差一小段，怎麼轉都對不上。最可能是怎麼回事？',
        options: ['世代不同，要換主機板支援的那一代', '插槽髒了，擦一擦就會對上', '記憶體的容量太大，插槽裝不下', '還要再轉 180°'],
        answer: 0,
        why: [
          '兩個方向都試過了，缺口的位置就是不一樣，那是 DDR 的世代不同。查主機板支援哪一代，再換一條。',
          '灰塵會讓接觸不好，但不會讓缺口移動位置。',
          '容量多大不影響缺口的位置。主機板有支援的容量上限，那是另一件事，也寫在說明書裡。',
          '再轉一次就回到最一開始的方向了，那個方向剛剛也不行。',
        ],
      },
      {
        prompt: '插了兩條 8GB，開機後螢幕只顯示 8GB。先做哪一件事？',
        options: ['拿去退貨，一定有一條壞了', '電腦開著，直接把記憶體再壓緊一點', '重灌系統', '關機、切斷電源，把兩條重新插到卡榫扣上'],
        answer: 3,
        why: [
          '有可能，但先排除比較常見、也比較好處理的原因：沒插緊。',
          '裡面還有電，這時候碰零件很容易弄壞東西。先關機、斷電。',
          '系統只是把認到的容量寫出來，重灌不會讓另一條出現。',
          '少了剛好一條的容量，常常是其中一條沒插緊。斷電之後重插，聽到卡榫扣上再開機看一次。',
        ],
      },
      {
        prompt: '朋友自己組電腦，處理器和記憶體都裝好了，散熱器後天才會到。他想先開機看看會不會亮。你會怎麼說？',
        options: ['可以，開一下就關，不會有事', '先等散熱器到，處理器沒有散熱會很快變燙', '可以，把機殼打開吹冷氣就好', '可以，記憶體有裝就不會壞'],
        answer: 1,
        why: [
          '處理器一通電就開始發熱，沒有散熱器幫忙，「一下」也可能太久。',
          '處理器一工作就會燙，要有散熱器把熱帶走。其他線可以先接好，等它到了再開機。',
          '吹冷氣是讓周圍的空氣變涼，處理器的熱還是需要散熱器貼著它帶走。',
          '記憶體跟散熱沒有關係，沒辦法幫處理器降溫。',
        ],
      },
    ],
    // 主機板：處理器插座、固態硬碟、下方一條記憶體插槽（凸點偏一邊）；右邊是螢幕和電源線。插反時記憶體停在插槽上方，缺口對不上
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 262; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const rect = (x, y, w, h, fill, seed) => svg.append(rc.rectangle(x, y, w, h, { stroke: INK, fill, fillStyle: 'solid', strokeWidth: 1.4, roughness: 0.9, seed }));
      rect(6, 6, 228, 232, BOARD_FILL, 3); svgText(svg, 120, 20, '主機板', 13);

      const cpuFill = s.changed === 'cpu' ? NEW : s.cpu ? FILL : '#ffffff';
      rect(20, 34, 94, 76, cpuFill, 5);
      if (s.cooler) { rect(28, 42, 78, 60, s.changed === 'cooler' ? NEW : CHIP_FILL, 6); svgText(svg, 67, 64, '散熱器', 13); svgText(svg, 67, 84, '下面是處理器', 12); }
      else { svgText(svg, 67, 64, '處理器', 13); svgText(svg, 67, 84, s.cpu ? '裝好了' : '插座空著', 12); }
      rect(128, 34, 94, 32, FILL, 7); svgText(svg, 175, 50, '固態硬碟', 13);

      // 記憶體插槽和凸點：凸點在中間偏右；拿反時缺口會落在中間偏左
      const SLOT_X = 24, SLOT_W = 190, SLOT_Y = 198, KEY = 26, MID = SLOT_X + SLOT_W / 2, NOTCH = 12, STICK_H = 36;
      const flipped = s.error === 'flipped', showStick = s.ram || flipped;
      if (showStick) {
        const bottom = flipped ? SLOT_Y - 12 : SLOT_Y + 4, cut = MID + (flipped ? -KEY : KEY);
        rect(SLOT_X + 4, bottom - STICK_H, SLOT_W - 8, STICK_H, s.changed === 'ram' || flipped ? NEW : FILL, 8);
        rect(cut - NOTCH / 2, bottom - 9, NOTCH, 10, BOARD_FILL, 9);
        svgText(svg, MID, bottom - STICK_H + 14, `記憶體 ${STICK_GB} GB`, 13);
      }
      rect(SLOT_X, SLOT_Y, SLOT_W, 14, '#ffffff', 10);
      rect(MID + KEY - 4, SLOT_Y - 6, 8, 12, INK, 11);
      svgText(svg, MID, 226, flipped ? '缺口在左、凸點在右' : s.ram ? '缺口對上凸點，卡榫扣住' : '記憶體插槽，黑色是凸點', 12);

      rect(244, 34, 70, 56, s.on ? NEW : '#3a4048', 12);
      if (s.on) svgText(svg, 279, 62, `${STICK_GB} GB`, 15);
      svgText(svg, 279, 102, s.on ? '螢幕亮了' : '螢幕黑的', 12);
      rect(244, 146, 70, 42, s.changed === 'plug' ? NEW : s.plugged ? FILL : '#ffffff', 13);
      svgText(svg, 279, 160, '電源線', 13); svgText(svg, 279, 177, s.plugged ? '插著' : '沒插', 12);
      svgText(svg, W / 2, 252, '黃色：這一步動到的地方', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'build_pc', page);
})(typeof window !== 'undefined' ? window : globalThis);
