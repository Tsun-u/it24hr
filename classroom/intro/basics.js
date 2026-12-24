// classroom/intro/basics.js — 計算機概論小教室「電腦怎麼做一件事」這一頁：講義內容、販賣機的沙盒、輸入／處理／儲存／輸出四格的圖（寫法見 classroom-handout skill）
(function (root) {
  const PRICE = { tea: 25, coffee: 35 };
  const NAME = { tea: '紅茶', coffee: '咖啡' };
  const COIN = { c10: 10, c50: 50 };

  const page = {
    layout: 'math',
    analogy: '你投了一枚 50 元，按下 25 元的紅茶。販賣機掉出飲料，又叮叮噹噹吐出 25 元。裡面沒有坐著店員，它怎麼知道你投了多少、該找多少？',
    guess: {
      prompt: '下面哪一樣東西做事的方法，跟這台販賣機最像？',
      options: ['轉開就有水的水龍頭', '按一下就亮的手電筒', '踩了就會走的腳踏車', '按了樓層就會來接你的電梯'],
      goal: '一台機器從哪裡收、記著什麼、算了什麼、送出什麼。看得出這四件事，就看得懂一台電腦在忙什麼。',
      answer: 3,
      why: [
        '水龍頭轉多少就流多少，不用記得什麼，也不用算。',
        '這種手電筒只是把電路接通，按了就亮，沒有要記的事。',
        '你踩多少，它就走多少。它不會記得你要去哪裡。',
        '電梯收到你按的樓層，要先記著，再決定先停哪一樓，然後才開過去。收、記、算、送出去，跟販賣機一樣。',
      ],
    },
    summary: '它把你投的錢記著，等你按下按鈕，拿記住的金額減掉價錢，再把剩下的吐出來。收進來、記著、算一算、送出去，販賣機做的就是這四件事；你口袋裡的手機也是，只是一秒鐘做的次數多得多。下次碰到一台沒看過的機器，先找找它從哪裡收、往哪裡送，你就已經看懂一半了。',
    frames: ['c10', 'tea', 'c50', 'tea'],
    concept: [
      '從外面收東西進來，叫輸入（input）。販賣機的輸入是硬幣和你按的按鈕；手機的輸入是你的手指、麥克風聽到的聲音、鏡頭看到的畫面。',
      '把東西送到外面，叫輸出（output）。飲料、零錢和螢幕上的數字都是販賣機的輸出；手機的輸出是畫面、聲音和震動。',
      { text: '收進來的東西要先記著，叫儲存（storage）。你投第一枚硬幣的時候，販賣機還不知道你要買什麼，得先記住「已經投了 50 元」；飲料賣多少錢，也是早就記在裡面的。手機和電腦記東西的地方有兩種，下一頁再來分。', see: 'memory_storage' },
      { text: '最後是處理（processing）：拿記住的東西來比一比、算一算。50 比 25 大，可以賣；50 減 25，找 25。電腦裡負責處理的零件叫處理器（CPU，中央處理器）。', see: 'co/datapath' },
      '那它怎麼知道要先比、再減？因為有人把步驟一條一條寫好，也存在裡面，這份步驟叫程式。所以店家想調整價錢，或是換一種賣法，機器不用重做，改掉裡面記住的東西就行。手機也是這樣：裝一個地圖，它會帶路；裝一個遊戲，它陪你玩，手機還是同一支。',
      '今天很多家電裡面都有一顆負責控制的小電腦，叫微控制器（microcontroller），微波爐和洗衣機常常就是。等一下經過家裡的微波爐，可以試試看：它的輸入是哪幾顆按鈕？要記住什麼？在算什麼？輸出又是什麼？',
    ],
    // 販賣機的沙盒：投錢先記著，按飲料才比價錢、算找零；不夠就先不賣，錢還記著
    sandbox: {
      hint: '先投 10 元就按紅茶，看看它會怎麼做。',
      ops: [
        { op: 'c10', label: '投 10 元' }, { op: 'c50', label: '投 50 元' },
        { op: 'tea', label: '紅茶 25 元' }, { op: 'coffee', label: '咖啡 35 元' },
        { op: 'back', label: '退幣' },
      ],
      init() { return { credit: 0, input: '', process: '', output: '請投幣', last: null, error: null }; },
      apply(s, op) {
        const step = (credit, input, process, output, kind, extra = {}) => ({ credit, input, process, output, last: { op, kind, ...extra }, error: null });
        if (COIN[op]) {
          const credit = s.credit + COIN[op];
          return step(credit, `${COIN[op]} 元硬幣`, `${s.credit} + ${COIN[op]} = ${credit}`, `螢幕：${credit} 元`, 'coin');
        }
        if (op === 'back') return step(0, '按了退幣', s.credit ? `要退 ${s.credit} 元` : '沒有錢可以退', s.credit ? `吐出 ${s.credit} 元` : '螢幕：請投幣', 'back', { credit: s.credit });
        const price = PRICE[op];
        if (s.credit < price) return step(s.credit, `按了${NAME[op]}`, `${s.credit} 比 ${price} 小`, `螢幕：還差 ${price - s.credit} 元`, 'short', { lack: price - s.credit });
        const change = s.credit - price;
        return step(0, `按了${NAME[op]}`, `${s.credit} − ${price} = ${change}`, change ? `${NAME[op]}、${change} 元` : NAME[op], 'sold', { change });
      },
      label(op, s) {
        const { kind, lack, change, credit } = s.last;
        return {
          coin: () => `投進 ${COIN[op]} 元\n記住：現在總共 ${s.credit} 元`,
          short: () => (s.credit ? `還差 ${lack} 元，先不賣\n投過的 ${s.credit} 元還記著` : '還沒投錢，先不賣'),
          sold: () => (change ? `掉出${NAME[op]}，找 ${change} 元\n賣完了，金額歸零` : `掉出${NAME[op]}，錢剛剛好\n賣完了，金額歸零`),
          back: () => (credit ? `退還 ${credit} 元\n金額歸零` : '沒有投過錢，不用退'),
        }[kind]();
      },
    },
    traps: [
      { wrong: '要有螢幕和鍵盤，才算電腦', right: '看它做的事：會收、會記、會照寫好的步驟處理、再送出結果。微波爐、洗衣機裡負責控制的那一小顆，做的就是這些。' },
      { wrong: '觸控螢幕是輸出，因為它會顯示畫面', right: '它兩種都是。顯示畫面的時候是輸出，你用手指點它的時候是輸入。' },
      { wrong: '販賣機會自己判斷要不要賣給你', right: '「錢夠才賣」這條規則是人寫進程式的，它只是照著比大小。規則寫錯了，它也會照著錯的做。' },
    ],
    tryit: [
      {
        extends: 'guess',
        prompt: '你在 1 樓進電梯，按了 7 樓，旁邊的人按了 3 樓。電梯在 3 樓放下那個人，門關上之後就停住不動了，要你再按一次 7 樓才肯走。它的哪一件事沒做好？',
        options: ['輸入：按鈕沒有反應', '輸出：馬達不會動', '儲存：忘了還有人要去 7 樓', '處理：不知道 7 樓比 3 樓高'],
        answer: 2,
        why: [
          '再按一次它就肯走，按鈕是有反應的。',
          '它開到了 3 樓，門也會開關，馬達是好的。',
          '兩個樓層都收到了，去完 3 樓卻不記得還有 7 樓。要記住還沒做完的事，靠的是儲存。',
          '它先停 3 樓、再去 7 樓，順序是對的，問題出在停完一站之後。',
        ],
      },
      {
        prompt: '你用手機跟朋友視訊。對你的手機來說，下面哪一組都是輸入？',
        options: ['喇叭放出的朋友聲音、螢幕上的朋友', '麥克風收到你的聲音、鏡頭拍到你的臉', '麥克風收到你的聲音、螢幕上的朋友', '鏡頭拍到你的臉、喇叭放出的朋友聲音'],
        answer: 1,
        why: [
          '這兩個都是手機送出來給你看、給你聽的，是輸出。',
          '聲音和畫面都是從你這邊收進手機的，所以兩個都是輸入。',
          '麥克風收到的是輸入，螢幕上的畫面是送出來給你看的，是輸出。',
          '鏡頭拍到的是輸入，喇叭放出來的聲音是輸出。',
        ],
      },
      {
        prompt: '店家把紅茶從 25 元調成 30 元。投幣口、按鈕和掉飲料的馬達都沒有換，之後買紅茶卻真的變成 30 元。改掉的是什麼？',
        options: ['存在機器裡的價錢', '按鈕的位置', '投幣口認得的硬幣', '什麼都沒改，是它自己學會的'],
        answer: 0,
        why: [
          '處理的步驟一樣是「夠不夠、減掉、找零」，拿來比的價錢換成 30，結果就跟著變。',
          '按鈕只負責告訴機器你按了哪一顆，價錢不在按鈕上。',
          '硬幣還是一樣的硬幣，投幣口不用變。',
          '這台販賣機照人寫好的步驟做事，價錢要有人改，它才會變。',
        ],
      },
    ],
    // 上面一排是輸入 → 處理 → 輸出，下面是儲存（現在記住的金額、早就存好的價錢）。這一步寫了新內容的格子上黃色
    draw({ rough, svgEl, svgText, INK, FILL, NEW }, s) {
      const W = 320, H = 254; const svg = svgEl(W, H); const rc = rough.svg(svg);
      const { last } = s, touched = last ? NEW : '#ffffff';
      const box = (x, y, w, h, fill, seed) => svg.append(rc.rectangle(x, y, w, h, { stroke: INK, strokeWidth: 1.4, fill, fillStyle: 'solid', roughness: 0.9, seed }));
      const arrow = (x1, y1, x2, y2, seed) => {
        const angle = Math.atan2(y2 - y1, x2 - x1), tip = (turn) => [x2 - 7 * Math.cos(angle + turn), y2 - 7 * Math.sin(angle + turn)];
        svg.append(rc.line(x1, y1, x2, y2, { stroke: INK, strokeWidth: 1.4, roughness: 0.5, seed }));
        for (const turn of [0.5, -0.5]) svg.append(rc.line(x2, y2, ...tip(turn), { stroke: INK, strokeWidth: 1.4, roughness: 0.3, seed: seed + 1 }));
      };
      // 上排：輸入、輸出各一格，處理放中間往下一點，好讓三段文字都有位子
      svgText(svg, 74, 12, '輸入', 14); box(6, 24, 136, 40, touched, 3); svgText(svg, 74, 44, s.input || '（還沒有）', 13);
      svgText(svg, 246, 12, '輸出', 14); box(178, 24, 136, 40, touched, 5); svgText(svg, 246, 44, s.output, 13);
      svgText(svg, 160, 88, '處理', 14); box(85, 100, 150, 38, touched, 7); svgText(svg, 160, 119, s.process || '（等你投錢）', 13);
      arrow(74, 66, 100, 97, 11); arrow(220, 97, 246, 67, 13);
      const remembered = last && (['coin', 'sold'].includes(last.kind) || last.credit > 0);
      box(6, 172, 150, 38, remembered ? NEW : '#ffffff', 17); svgText(svg, 81, 191, `已經投了 ${s.credit} 元`, 13);
      box(164, 172, 150, 38, FILL, 19); svgText(svg, 239, 191, '紅茶 25、咖啡 35', 13);
      arrow(125, 141, 100, 169, 23); arrow(220, 169, 195, 141, 25);
      svgText(svg, 160, 224, '儲存（記著的東西）', 14);
      svgText(svg, 160, 245, '黃色：這一步寫了新東西的地方', 12);
      return svg;
    },
  };
  if (typeof module !== 'undefined') module.exports = page; else root.Classroom.add('intro', 'basics', page);
})(typeof window !== 'undefined' ? window : globalThis);
