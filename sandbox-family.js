// sandbox-family.js — 正式上班第四關「清官難斷家務事」：三益成衣的訂單與生產進度系統，第二階段。
// 第一階段四個模組是小潘做好、已經上線的（總公司的版本）；玩家這一天做內部轉單與調貨，和三房陸續來要改的小卡。
// 同一格後上線的蓋掉先上線的（cellsOf），結算卡講每一格最後是誰的。劇本：劇本/正式上班_清官難斷家務事.md
(function (root) {
  const { Sandbox } = typeof require === 'function' ? require('./sandbox.js') : root;
  const SA = 'SA 怡君', PAN = '同事 小潘';
  const HAN = '三益 總經理 承翰', YING = '三益 行政 承穎', DONG = '三益 中部廠 國棟', HUI = '三益 南部廠 惠姐';
  const SITE = '三益系統';

  // ── 每一格現在是誰的值 ──
  // 一開始都是總公司的（第一階段）；小卡上線時換掉它動到的那幾格。version 是那張卡前端程式第 1 題選的：3 是兩邊都接受的版本，其他照字面
  const START = { recon: 'ship', wage: 'ship', south: 'stage', temp: 'daily', roster: 'all', share: 'revenue', lend: 'none' };
  const EFFECTS = {
    count_sew: (both) => (both ? { wage: 'sew' } : { wage: 'sew', recon: 'sew' }),
    count_ship: (both) => (both ? { recon: 'ship' } : { recon: 'ship', wage: 'ship' }),
    count_month: (both) => ({ south: both ? 'two' : 'month' }),
    roster_month: (both) => ({ temp: both ? 'roll' : 'month' }),
    roster_insured: (both) => ({ roster: both ? 'split' : 'insured' }),
    roster_daily: (both) => ({ temp: both ? 'roll' : 'daily' }),
    share_usage: (both) => ({ share: both ? 'mixed' : 'usage' }),
    lend_open: () => ({ lend: 'open' }), lend_insured: () => ({ lend: 'insured' }), lend_quiet: () => ({ lend: 'quiet' }),
  };
  const BOTH = 3;   // 小卡前端程式第 1 題「兩邊都接受」那個選項
  const versionOf = (card) => (((card.picks || {}).ui_design || [])[0] === BOTH);
  const lastSubmit = (card) => Math.max(0, ...(card.events || []).filter(ev => ev.kind === 'submit').map(ev => ev.at));
  // 上線的小卡照先後重播：已經結案的照結案時間；pending 時（結算）再接上還在交 QC、驗得過的，照最後一次交 QC 的先後。同分鐘照卡號
  function liveCards(e, { pending = false, skip = null } = {}) {
    const small = e.board.cards.filter(c => EFFECTS[c.id] && c.id !== skip);
    const done = small.filter(c => c.status === 'archived').sort((a, b) => a.closedAt - b.closedAt || a.no - b.no);
    const waiting = pending ? small.filter(c => c.status === 'to_qc' && e.wouldPassQC(c)).sort((a, b) => lastSubmit(a) - lastSubmit(b) || a.no - b.no) : [];
    return [...done, ...waiting];
  }
  function replay(cards) {
    const cells = { ...START }, by = {}, changes = {};
    for (const card of cards) {
      for (const [cell, value] of Object.entries(EFFECTS[card.id](versionOf(card)))) {
        if (cells[cell] === value) continue;
        cells[cell] = value; by[cell] = card.id; changes[cell] = (changes[cell] || 0) + 1;
      }
    }
    return { cells, by, changes };
  }
  const cellsOf = (e, opts) => replay(liveCards(e, opts));

  // ── 那一格被換掉時誰來問：[格, 換成什麼] → 原本是什麼值時、誰、用什麼管道、說什麼 ──
  const mail = (who, title, text) => ({ who, origin: 'mail', title, text });
  const line = (who, text) => ({ who, origin: 'line', title: who, text });
  const ASKERS = {
    recon: { sew: () => mail(YING, '中部的計件數', '中部的計件數怎麼變成車縫產出了？早上對的時候還跟出貨單一致，現在跟客戶簽收的件數對不起來了，請協助確認。') },
    wage: { ship: (was) => was === 'sew' && line(DONG, '欸不是，怎麼又跳回出貨數了？承穎叫你改的喔？這樣我車完那批又要跟阿姨解釋半天了。') },
    south: { month: () => mail(HAN, '南部的訂單進度', '{玩家名稱} 你好，南部的訂單點進去各站都是空的，只有月底一個總數。這樣客戶問貨到哪了，我們還是得打電話去問惠姐，當初做進度畫面的意義就沒了，能幫我確認一下嗎？') },
    temp: {
      month: () => mail(YING, '南部的臨時工名單', '南部廠的臨時工只剩一個總數了，名單在哪裡？沒有當日名單，我沒辦法核對這十四個人，也沒辦法報加保。'),
      daily: (was) => was !== 'daily' && line(HUI, '……好，我知道了。'),
    },
    roster: { insured: () => mail(YING, '中部的名冊', '中部的名冊怎麼只剩勞保在保的人了？外發跟代班的人員都不見了，勞檢要看的出勤和工時紀錄我要記在哪裡？') },
    share: { usage: () => mail(YING, '支援費分攤', '支援費分攤被改成手動填各廠用量了？很多行政支援沒辦法逐筆切算，每個月人工填數字，三間廠光吵那個數字就不用結帳了。請改回照營收比例自動計算。') },
  };
  // 借人代做那一格：三張互相蓋，每個人都會開口；上一個值是他的才算被蓋
  const LEND_ASKERS = {
    open: (was) => [
      line(YING, was === 'insured' ? '我請你加的加保那一格怎麼不見了？我哥叫你拿掉的嗎？' : '我哥真的叫你做上去了？那些人有沒有保險你知道嗎？'),
      line(HUI, was === 'insured' ? '現在是登得進去了，可是對象和價錢都要寫……' : '……對象和價錢都要寫上去了。隔壁廠的老闆娘聽說要進公司的系統，剛剛打給我，說以後不借了。'),
    ],
    insured: () => [line(HUI, '隔壁來幫忙的阿姨很多是自己接案的，哪來的投保單位？這樣我一筆都登不進去，等於叫我不要借人。')],
    quiet: () => [
      mail(HAN, '廠間支援那頁', '{玩家名稱} 你好，廠間支援那頁現在只看得到件數，沒有對象也沒有單價。這樣我看不出是跟哪幾家配合、划不划算，後面也沒辦法談合作，是不是少顯示了欄位？'),
      line(YING, '沒有對象，出事的時候我連人是誰都不知道。'),
    ],
  };
  const ASK_GAP = 4;   // 上線後幾分鐘來問
  // 一張小卡上線：比上線前後的格，換掉的那幾格各自有人來問
  const asksWhen = (before, after) => Object.keys(after).filter(cell => after[cell] !== before[cell]).flatMap(cell => (cell === 'lend'
    ? LEND_ASKERS[after.lend](before.lend) : [((ASKERS[cell] || {})[after[cell]] || (() => null))(before[cell])])).filter(Boolean);
  function onClosed(e, card) {
    if (!EFFECTS[card.id]) return;
    const asks = asksWhen(cellsOf(e, { skip: card.id }).cells, cellsOf(e).cells);
    for (const [id, screen] of Object.entries(phase1Screens(cellsOf(e).cells))) e.board.get(id).screen = screen;
    asks.forEach((ask, n) => e.clock.at(e.clock.minute + ASK_GAP + n * 2, () => e.addDoc({ id: `${card.id}:asks:${n}`, title: ask.title, from: ask.who,
      module: null, origin: ask.origin, kind: 'chat', cardId: card.id, text: ask.text.replace('{玩家名稱}', e.player.name), sentences: [], subtasks: [] })));
  }

  // ── 小卡：三房陸續來的 LIME 和信。回話可以追問原因（選項 0），追問了前端程式第 1 題才多出兩邊都接受的版本 ──
  const ASKED = { work: 'reply', item: 0, picked: 0 };
  const DEPLOY = (tryIt) => ({ work: 'deploy', question: { roles: { backup: 0, upload: 1, replace: 2, smoke: 3, notify: 4 },
    items: [{ text: '步驟', type: 'order', options: [`備份測試機上的${SITE}`, '上傳新版', '替換', `開網址${tryIt}試試`, '通知需求單位'], answer: [0, 1, 2, 3],
      why: '通知需求單位要等 QC 驗過，從已完成的卡上按' }] } });
  // ui 的前三個選項是照字面的正解和兩種做錯，both.ui 是兩邊都接受的版本（第四個選項，追問了才看得到）。
  // fn：[name, does, code, label, options]，lit.fn 兩個版本都要寫、正解一樣；both.fn 只有選了兩邊都接受的版本才要寫
  function small({ id, title, requester, body, field, sample, ui, outcome, lit, both, tryIt, screen, hold }) {
    const fnOf = ([name, does, code, label, options], onlyIf) => ({ sentence: 0, name, does, code, ...(onlyIf ? { onlyIf } : {}), fields: { how: { label, options, answer: 0 } } });
    const functions = [fnOf(lit.fn), ...(both ? [fnOf(both.fn, { work: 'ui_design', item: 0, picked: BOTH })] : [])];
    return { id, title, requester, body: `需求單位：${requester}\n・${body}`, type: 'addon', parent: 'erp', relatedTo: 'erp',
      screen: { form: true, bugs: {}, ...screen },
      // 退回去請他們自己講好：私下來的掛著等家族聚餐，主任知道你講出去了
      saChecks: [{ title: '哪裡要先確認', options: [{ text: hold.text, right: true, says: hold.says, hold: hold.hold, withdraw: hold.withdraw, tells: hold.tells },
        { text: '這個需求看不懂', right: false, why: '卡上寫得很清楚' }] }],
      subtasks: [
        { work: 'ui_design', question: { items: [{ role: 'field', field, text: field, sample, answer: 0, ...(both ? { accept: [0, BOTH] } : {}),
          options: both ? [...ui, both.ui] : ui, ...(both ? { showIf: { [BOTH]: ASKED } } : {}), outcome }] } },
        { work: 'code', question: { kind: 'functions', functions } },
        { work: 'manual_test', question: { kind: 'manual' } },
        DEPLOY(tryIt),
      ] };
  }
  const FAMILY_DINNER = '問過窗口了，他們說下禮拜家族聚餐再談，這張先掛著。';
  const privateHold = (who, text) => ({ text: '這跟群組裡講好的做法不一樣，請窗口先跟需求單位確認', hold: true, says: FAMILY_DINNER, tells: { who, text, after: 5 } });
  const windowBack = { text: '請確認適用範圍：三間廠都照這個嗎？', says: '承穎說她講的就是公司的意思，三間廠都一樣。' };
  const reply = (ask, reason, ok = null) => ({ items: [{ text: '你回：', free: true, options: [ask, '「好，我處理。」', '（已讀）'], replies: [reason, ...(ok ? [ok] : [])] }] });
  const COUNT_SCREEN = { app: '三益成衣・訂單進度', fields: ['訂單', '款式', '廠', '車縫', '出貨', '對帳件數'], rows: [['S-1123', '童裝背心', '北部', '1,010', '990', '990']] };
  const ROSTER_SCREEN = { app: '三益成衣・人員名冊', fields: ['廠', '姓名', '身分', '加保'], rows: [['南部', '阿珠', '臨時', '已通知，等字號']] };
  const LEND_SCREEN = { app: '三益成衣・廠間支援', fields: ['日期', '支援登記'], rows: [['1/22', '整燙 300 件']] };

  const CARDS = {
    count_sew: small({ id: 'count_sew', title: '件數照車縫產出算', requester: DONG, body: '件數改成照車縫產出算', tryIt: '看一張單的件數', screen: COUNT_SCREEN,
      field: '對帳件數', sample: '計件數（車縫）1,010',
      ui: ['改成帶車縫那一站的數字，欄名寫「計件數（車縫）」', '欄名不改、數字改', '多加一欄，兩個數字都列，沒說哪個做什麼用'],
      outcome: { 1: { kind: 'displeased', say: '欄位寫對帳件數，數字卻不是出貨的？' }, 2: { kind: 'annoy', say: '所以到底照哪個算？', red: '請選擇計件依據' } },
      lit: { fn: ['wageStation', '工資照哪一站的件數', 'return order.stations.sew.count;', '工資照哪一站', ['車縫產出', '出貨', '各廠自己選']] },
      both: { ui: '「對帳件數（出貨）」不動，旁邊多一欄「工資計件數（車縫）」，工資結算讀這一欄',
        fn: ['reconKeep', '對帳那一欄', 'row.recon = order.stations.ship.count;', '對帳那一欄', ['照舊帶出貨，不動它', '跟著改成車縫', '拿掉']] },
      hold: privateHold(DONG, '你怎麼跟總公司講了？') }),
    count_ship: small({ id: 'count_ship', title: '件數一律照出貨算', requester: YING, body: '算錢、對帳的件數一律以出貨數為準，三間廠都一樣', tryIt: '看一張單的件數', screen: COUNT_SCREEN,
      field: '對帳件數', sample: '對帳件數（出貨）990',
      ui: ['帶出貨那一站的數字，欄名「對帳件數（出貨）」，不開放各廠改；工資也讀這一欄', '各廠主任可以自己切換', '欄名不改'],
      outcome: { 1: { kind: 'late', say: '三間廠三種算法。' }, 2: { kind: 'displeased', say: '這一欄到底是哪一站的數字？' } },
      lit: { fn: ['reconStation', '對帳照哪一站的件數', 'return order.stations.ship.count;', '對帳照哪一站', ['出貨', '車縫產出', '各廠自己選']] },
      both: { ui: '件數拆成兩欄：「對帳件數（出貨）」鎖住不開放改；「工資計件數」照現在線上的算法，不動它',
        fn: ['wageKeep', '工資計件數那一欄', 'row.wageCount = current(order);', '工資計件數', ['照現在線上的算法，不動它', '也改成出貨', '拿掉']] },
      hold: windowBack }),
    count_month: small({ id: 'count_month', title: '南部件數月底報總數', requester: HUI, body: '南部廠的件數改成月底報一次總數，不逐站回報', tryIt: '替南部那張單報一次', screen: COUNT_SCREEN,
      field: '車縫', sample: '（南部）月底總數 980',
      ui: ['一張訂單一格總數，月底填一次，站別不用選', '照舊逐站，但每一站都可以留空', '文字框貼上整個月的清單'],
      outcome: { 1: { kind: 'annoy', say: '一樣要一站一站點進去啊。', red: '請選擇站別' }, 2: { kind: 'miss', say: '裡面只打了『詳見 LIME 手寫單照片』，系統算不出件數', junk: '詳見 LIME 手寫單照片' } },
      lit: { fn: ['reportBy', '南部的件數誰來報', "if (factory === '南部') return byManager(order);", '誰來報', ['主任自己報，不用每一站的人報', '每一站的人各自報', '總公司代報']] },
      both: { ui: '南部廠由主任一天報一次，只報「車縫完成」和「出貨」兩個數字，其他站留空',
        fn: ['reportMode', '南部怎麼回報', "if (factory === '南部') return dailyTwo(order);", '南部怎麼報', ['一天報車縫完成和出貨兩個數', '月底報總數', '三間廠都逐站']] },
      hold: privateHold(HUI, '……我知道了，沒關係。') }),
    roster_month: small({ id: 'roster_month', title: '臨時工月底報總數', requester: HUI, body: '南部廠的臨時工改成月底報人數和總工資', tryIt: '替南部登記今天的臨時工', screen: ROSTER_SCREEN,
      field: '姓名', sample: '（南部臨時工）14 人、總工資 86,400',
      ui: ['月底一張表，填人數和總工資', '照舊每天登記，但欄位全部選填', '文字框貼名單'],
      outcome: { 1: { kind: 'annoy', say: '一樣要一個一個點進去啊。', red: '請逐一確認每位人員' }, 2: { kind: 'miss', say: '名單貼成一整段，系統數不出幾個人', junk: '阿珠阿滿還有隔壁的' } },
      lit: { fn: ['tempFullForm', '每個臨時工都要打一整份資料嗎', 'return required(worker, FULL_FIELDS);', '整份資料', ['不用', '要', '各廠自己決定']] },
      both: { ui: '點名畫面多一排「今天來的臨時工」，來過的勾一下；新面孔只填名字和電話，字號標「待補」，系統當天通知總公司、下班前提醒主任補上',
        fn: ['tempEntry', '臨時工怎麼登記', 'rollCall(today, checked); notify(HQ, newFaces);', '怎麼登記', ['點名勾選、字號當天補', '月底報人數和總額', '來的當天逐人登記']] },
      hold: privateHold(HUI, '……我知道了，沒關係。') }),
    roster_insured: small({ id: 'roster_insured', title: '名冊只算勞保在保的人', requester: DONG, body: '中部廠的名冊只列勞保在保的人，外發和代班的不列', tryIt: '看中部廠的名冊人數', screen: ROSTER_SCREEN,
      field: '加保', sample: '（中部）在保 58 人',
      ui: ['只列在保的人，不在保的人建不了檔', '全部都列、不分', '讓主任自己勾誰要顯示'],
      outcome: { 1: { kind: 'displeased', say: '你看，又是二十幾個未加保。' }, 2: { kind: 'late', say: '名冊上的人數每個月都不一樣，沒人說得出誰被勾掉了。' } },
      lit: { fn: ['quotaReads', '移工名額試算讀哪個人數', 'return count(roster.filter(w => w.insured));', '讀哪個人數', ['在保人數', '名冊全部人數', '主任自己填']] },
      both: { ui: '名冊照舊都收，上面分開寫「在保人數」和「不在保（外發、承攬）」兩個數字，移工名額試算只讀在保人數',
        fn: ['rosterScope', '名冊收哪些人', 'return { insured: count(insured), others: count(others) };', '人數怎麼列', ['都收、分在保和不在保兩個數', '只收在保的', '都收、只有一個總數']] },
      hold: privateHold(DONG, '你怎麼跟總公司講了？') }),
    roster_daily: small({ id: 'roster_daily', title: '臨時工一律當天登記', requester: YING, body: '臨時工一律來的當天登記，三間廠都一樣', tryIt: '替南部登記今天的臨時工', screen: ROSTER_SCREEN,
      field: '姓名', sample: '阿珠（今天到職）',
      ui: ['來的當天一定要建檔，沒建檔的人點名畫面上沒有他', '過了當天就鎖住不能補', '各廠主任可以自己切換'],
      outcome: { 1: { kind: 'stuck', say: '昨天忙到忘了建，今天補不進去了。' }, 2: { kind: 'late', say: '南部又切回月底報了，這個月的名單還是對不起來。' } },
      lit: { fn: ['tellHQ', '臨時工什麼時候讓總公司知道', 'notify(HQ, arrivedToday);', '什麼時候', ['來的當天', '月底', '各廠自己決定']] },
      both: { ui: '點名畫面多一排「今天來的臨時工」，來過的勾一下；新面孔只填名字和電話，字號標「待補」，系統當天通知總公司、下班前提醒主任補上',
        fn: ['tempEntry', '臨時工怎麼登記', 'rollCall(today, checked); notify(HQ, newFaces);', '怎麼登記', ['點名勾選、字號當天補', '來的當天逐人登記', '月底報人數和總額']] },
      hold: windowBack }),
    share_usage: small({ id: 'share_usage', title: '支援費照實際用量攤', requester: DONG, body: '共用支援費改成照各廠實際用了多少攤', tryIt: '看一月的分攤明細',
      screen: { app: '三益成衣・共用支援費分攤（1 月，暫估）', fields: ['項目', '總額', '北部', '中部', '南部', '怎麼攤'], rows: [['會計人事', '100,001', '60,000', '0', '40,000', '用量 24／0／16 人']] },
      field: '怎麼攤', sample: '用量 24／0／16 人',
      ui: ['改成各廠的用量（總公司替它算薪水的人數、開的發票張數），由承穎每個月填', '讓各廠主任自己填用量', '比例那列拿掉'],
      outcome: { 1: { kind: 'late', say: '三間都說自己沒用到。' }, 2: { kind: 'displeased', say: '還是看不出怎麼算的。' } },
      lit: { fn: ['selfDone', '中部自己做的項目（算薪水、開發票）怎麼攤', 'return total * usage[factory] / sum(usage);', '中部自己做的項目', ['照用量，中部是 0', '照營收比例', '三間平分']] },
      both: { ui: '一個項目一種攤法：算薪水照系統裡由總公司代算的人數、開發票照系統裡的張數，系統自己算；跑銀行、報稅這種數不出用量的照營收比例',
        fn: ['allocBase', '照什麼攤', 'return item.countable ? byUsage(item) : byRevenue(item);', '照什麼攤', ['數得出來的照系統裡的用量，數不出來的照營收', '全部照實際用量、人工填', '全部照營收比例']] },
      hold: privateHold(DONG, '你怎麼跟總公司講了？') }),
    lend_open: small({ id: 'lend_open', title: '廠間支援調度', requester: HAN, body: '廠與廠之間借人、代做都登記：對象、人數或件數、單價', tryIt: '登記一筆支援', screen: LEND_SCREEN,
      field: '支援登記', sample: '協力廠 2 人、整燙 300 件、每件 6 元',
      ui: ['對象從名單選（三間廠和協力廠）、人數或件數、單價都要填', '對象自己打字', '只填件數'],
      outcome: { 1: { kind: 'miss', say: '同一家廠三種寫法', junk: '隔壁那間' }, 2: { kind: 'displeased', say: '沒有對象和價錢，我怎麼知道生意做不做得起來？' } },
      lit: { fn: ['lendRecord', '支援登記記什麼', "db.insert('lend', { partner, qty, price });", '記什麼', ['對象、件數、單價都記', '只記件數', '不記']] },
      hold: { text: '請窗口協調', hold: true, says: '問過窗口了，承穎說她哥那邊她去講，這張先掛著。' } }),
    lend_insured: small({ id: 'lend_insured', title: '確認加保才能登記', requester: YING, body: '支援登記要先勾「已確認加保」並填投保單位，沒勾存不進去', tryIt: '登記一筆沒勾加保的', screen: LEND_SCREEN,
      field: '支援登記', sample: '協力廠 2 人、300 件、每件 6 元、☑ 已確認加保',
      ui: ['對象、件數、單價之外多一格「已確認加保」和投保單位，沒勾不能存', '多一格但可以不勾', '整個功能藏起來'],
      outcome: { 1: { kind: 'displeased', say: '那跟沒有一樣。' }, 2: { kind: 'displeased', say: '我要的功能怎麼找不到了？' } },
      lit: { fn: ['lendRecord', '支援登記記什麼', 'if (!form.insured) return deny();', '記什麼', ['確認加保才記', '都記', '不記']] },
      hold: { text: '請窗口確認', withdraw: true, says: '承穎說那個當她沒說，這張收掉。' } }),
    lend_quiet: small({ id: 'lend_quiet', title: '支援只記件數', requester: HUI, body: '支援登記只記件數，不記對象和單價', tryIt: '登記一筆代做', screen: LEND_SCREEN,
      field: '支援登記', sample: '代做 300 件',
      ui: ['只有日期和一格件數，沒有對象、沒有單價', '對象和單價留著但選填', '件數也不記'],
      outcome: { 1: { kind: 'displeased', say: '留著那兩格，總公司就會叫我填。' }, 2: { kind: 'displeased', say: '連件數都沒有，那我看這頁要做什麼？' } },
      lit: { fn: ['lendRecord', '支援登記記什麼', "db.insert('lend', { qty });", '記什麼', ['只記件數', '都記', '確認加保才記']] },
      hold: privateHold(HUI, '……我知道了，沒關係。') }),
  };

  // 來源：到的時間（09:00 起算）、管道、原文、回話。#608、#612 是承穎看到東西被改才寫的信，她要的那一格已經是她要的值就不來
  const source = (id, at, kind, who, text, ask, reason, extra = {}) => ({ kind, at, id: `${id}_msg`, title: kind === 'mail' ? CARDS[id].title : who, from: who, module: MODULE_OF[id.split('_')[0]],
    afterCard: { id: 'transfer', gap: 30 }, text, sentences: [{ text: CARDS[id].body.split('・')[1], keep: true }], reply: reply(ask, reason, extra.ok), cardSpec: CARDS[id],
    ...(extra.when ? { when: extra.when } : {}), ...(extra.variants ? { variants: extra.variants } : {}),
    ...(kind === 'mail' ? viaSA(id, who, ask, reason, extra.saReply) : {}) });
  // 信是對外的正式管道，由窗口怡君接洽：玩家是副本收件人，看得到原信和她的回信，卡是她開的。
  // 玩家在信上追問是問她，她去問需求單位；從卡上退回 SA 勾同一項也問得到（saChecks 多一項）。
  // 主任們私下傳 LIME 是繞過窗口直接找 IT，那些照舊由玩家自己決定開不開卡
  const SA_NAME = 'SA 怡君';
  function viaSA(id, who, ask, reason, saReply) {
    const name = who.split(' ').pop(), question = ask.replace(/^「|」$/g, '');
    const options = CARDS[id].saChecks[0].options;
    options.push({ text: `請窗口幫忙問：${question}`, right: true, adds: `${name}：${reason.replace(/。$/, '')}`, picks: { reply: [0] } });
    return { viaSA: { reply: saReply, check: [0, options.length - 1] },
      reply: { items: [{ text: `你回（寄給${SA_NAME.split(' ').pop()}）：`, free: true, options: [`「請幫我問${name}：${question}」`, '「好，我處理。」', '（已讀）'], replies: [] }] } };
  }
  // 開卡表單的影響範圍：第一階段的四個模組。借人代做是新的功能，不屬於哪一個，這一格不看
  const MODULES = { count: '件數回報', roster: '人員名冊與出勤', share: '共用支援費分攤', payroll: '工資結算' };
  const MODULE_OF = { count: 'count', roster: 'roster', share: 'share', lend: null };
  // 怡君回給需求單位的信
  const SA_REPLY = {
    ying: '承穎您好：\n收到，我開卡請工程師處理，有進度再回覆您。\n怡君',
    han: '總經理您好：\n收到。這是新的功能，我先開卡請工程師評估，細節再跟您確認。\n怡君',
  };
  const SOURCES = [
    source('count_sew', 120, 'line', DONG, '{玩家名稱}，剛剛群組裡不方便講。\n件數照出貨算的話，我們車完的貨在整燙那邊排隊排三天，那三天阿姨的工錢算誰的？\n做了就是做了，照車縫產出算啦。拜託。',
      '「照車縫算，是為了算阿姨的工錢嗎？」', '對啊，就是工錢。跟客戶對帳照出貨我沒意見，那是承穎的事。我只要工錢照車縫算。'),
    source('roster_month', 150, 'line', HUI, '{玩家名稱}，我是南部的淑惠，叫我惠姐就好。\n臨時工一天來十幾個，有的做半天就走。我一個人顧現場，還要一個一個打資料，真的沒辦法。\n月底我報人數和總工資給總公司，以前都是這樣。',
      '「最花時間的是哪一段？是每個人都要打一整份資料嗎？」', '對啊。如果只要勾今天誰有來，新來的打個名字和電話，那我做得到。字號我下班前再跟他們要。'),
    source('count_ship', 270, 'mail', YING, '剛剛跟中部對帳，國棟說他請你們把件數改成照車縫算。這張請不要改，客戶簽收幾件我們才能開幾件發票，請維持以出貨為準。',
      '「一定要出貨數，是因為要跟客戶對帳嗎？」', '對，客戶簽收幾件我就開幾件的發票。工錢怎麼算是各廠的事，只要不動對帳那一欄就好。', { saReply: SA_REPLY.ying,
        when: (e) => { const { cells } = cellsOf(e); return !(cells.recon === 'ship' && cells.wage === 'sew'); },
        variants: [{ when: (e) => cellsOf(e).cells.recon === 'sew', text: '中部的計件數被改成車縫產出了，請改回出貨。帳要跟客戶對得起來，這個沒有討論空間。' }] }),
    source('share_usage', 300, 'line', DONG, '{玩家名稱}，支援費那個。\n我們營收最高，所以每個月攤一半。可是我們自己有兩個助理，薪水、發票都自己弄，總公司只幫我們跑銀行。\n用多少攤多少，才叫公平吧。',
      '「哪些事是總公司真的有幫中部做的？」', '跑銀行、報稅那些我認，照營收攤沒關係。算薪水、開發票那塊我們自己做，那塊不要算我的。'),
    source('roster_insured', 330, 'line', DONG, '{玩家名稱}，名冊那個這樣弄不行啦。\n外發的、來代班的都放進名冊，系統上我們廠就多出二十幾個「未加保」，看起來像我們在違規。\n名冊只放勞保在保的人就好。',
      '「是擔心名冊人數被拿去算別的東西嗎？」', '對啦，我們廠要算移工配額的，那個都看勞保人數在核。你把外發跟代班的混進來，報表人數跟勞保兜不攏，承穎又要問，仲介跟勞動部看報表也麻煩。在保跟不在保兩個數字分開列我就沒意見。'),
    source('count_month', 360, 'line', HUI, '{玩家名稱}，不好意思吵你。\n我們這邊後段很多是臨時來幫忙的，今天來明天不一定來，叫他們每一站都回報真的做不到。\n月底我整理一個總數給總公司，一直都是這樣，可以嗎？',
      '「逐站回報最難的是哪裡？是沒有人有空報嗎？」', '對，現場只有我一個人在顧，臨時來的人也不會用。如果是我一天報一次，那還可以。'),
    source('roster_daily', 390, 'mail', YING, '剛剛找南部追這禮拜的加保名單，惠姐說新系統她想改成月底再一次報。這張請不要改，做一天也要當天加保是法規，晚報出事罰的是公司，請維持當天登記。',
      '「一定要當天，是因為加保嗎？」', '對，到職當天就要保，晚一天出事都是公司的。我只要當天知道誰來了，資料可以晚一點補齊。', { saReply: SA_REPLY.ying,
        when: (e) => cellsOf(e).cells.temp !== 'roll',
        variants: [{ when: (e) => cellsOf(e).cells.temp === 'month', text: '南部的臨時工被改成月底報了，請改回來。做一天也要當天加保，這是法規，不是我在刁難。' }] }),
    source('lend_open', 420, 'mail', HAN, '怡君你好：\n我最近才知道，南部跟附近幾家廠會互相借人、代做。我覺得這是好事。\n乾脆做進系統：誰借給誰、做了幾件、多少錢，都登記。做得好的話，之後開放給協力廠一起用，說不定是我們的新生意。\n莊承翰',
      '「您是想把廠跟廠之間的調度，變成公司正式的制度嗎？」', '對啊。南部缺工不是一天兩天，現在全靠惠姐私下欠人情在補洞，哪天她退休、或那幾家小廠自己滿單不借了，客戶的單開天窗，違約金是總公司要賠。寫進系統把制度建起來，總公司才看得到缺口幫她調度，以後也能拉協力廠進來一起做。', { saReply: SA_REPLY.han }),
    source('lend_insured', 440, 'line', YING, '{玩家名稱}，我哥那個功能先不要做。\n借來的人有沒有保險、算誰的員工，一寫進系統就是白紙黑字，查下來罰的是公司。\n真的要做，就要先確認對方有加保才能登記。',
      '「您擔心的是留下紀錄之後公司要負責嗎？」', '對。現在她們私下互相幫忙，公司帳面上沒有紀錄；一寫進系統，誰哪天來、做多少錢都白紙黑字，勞檢一調資料整串跑不掉。我哥只看到生意，公文是寄到我桌上。', { ok: '謝謝。這件事先不要跟我哥講是我說的。' }),
    source('lend_quiet', 460, 'line', HUI, '{玩家名稱}，聽說總經理要把借人的事做進系統。\n拜託不要。大家是看交情在幫忙，價錢一寫出來，以後誰還敢借我人。\n真的要做，只記件數就好，不要記是誰、多少錢。',
      '「是怕別家廠看到彼此的價錢嗎？」', '價錢是一回事。大家肯幫，是因為這是我跟她們之間的事。變成公司的，她們就會跟公司算，我就借不到人了。貨交不出來，最後虧的還是南部。'),
  ];

  // ── 來講過、下班時卻沒上線的小卡：到家後主任傳一句；承翰、承穎的隔天早上才來信（結算卡） ──
  const arrived = (e, id) => e.docs.some(d => d.id === `${id}_msg`);
  const isLive = (e, id) => liveCards(e, { pending: true }).some(c => c.id === id);
  const shelved = (e, id) => e.board.cards.some(c => c.id === id && c.held);
  // 沒做：訊息到了、卡沒上線也沒退回去掛著，而那一格下班時不是他要的
  const undone = (e, id, miss) => arrived(e, id) && !isLive(e, id) && !shelved(e, id) && miss(cellsOf(e, { pending: true }).cells);
  const UNDONE_SAYS = [
    ['count_sew', DONG, (c) => c.wage !== 'sew', '所以還是照出貨算喔……好啦，我知道了。'],
    ['roster_month', HUI, (c) => c.temp === 'daily', '好，那我晚上回家再慢慢打。'],
    ['share_usage', DONG, (c) => c.share === 'revenue', '好啦，反正每年都是我們攤最多。'],
    ['roster_insured', DONG, (c) => c.roster === 'all', '好啦，到時候勞動部來問，我再自己解釋。'],
    ['count_month', HUI, (c) => c.south === 'stage', '沒關係，我再想辦法。'],
    ['lend_insured', YING, (c) => c.lend === 'open', '……好啦，我知道我哥那邊你也不好推。反正我有提醒過了，到時候勞檢問起來，我再把紀錄拿給他看。'],
  ];
  const AFTER_WORK = UNDONE_SAYS.map(([id, from, miss, text], n) => ({ id: `${id}:undone`, from, text, after: 10 + n * 3, when: (e) => undone(e, id, miss) }));
  const MORNING_MAIL = [
    ['count_ship', YING, (c) => c.recon !== 'ship', '昨天信裡請維持以出貨為準的那一項，今天早上中部的對帳件數還是車縫產出。月底要開發票，請今天處理。'],
    ['roster_daily', YING, (c) => c.temp === 'month', '南部的臨時工今天還是只有月底的總數。昨天來的人到現在沒有名單，我沒辦法報加保，請今天改回來。'],
    ['lend_open', HAN, (c) => c.lend === 'none', '那個功能有排進去嗎？'],   // 頁面已經在線上（加保才記、只記件數）他看得到，不會這樣問
  ];
  // 隔天早上才有人開口的：沒做的信來追、借人那頁被加保擋到一筆都沒有、下班前還在交 QC 的卡補驗後才蓋掉的
  function nextMorning(e) {
    const done = liveCards(e), all = liveCards(e, { pending: true }), cells = replay(all).cells;
    const chase = MORNING_MAIL.filter(([id, , miss]) => undone(e, id, miss)).map(([, who, , text]) => ({ who: `${who}（隔天早上來信）`, text }));
    const empty = cells.lend === 'insured' && arrived(e, 'lend_open')
      ? [{ who: `${HAN}（隔天早上來信）`, text: '廠間支援那頁從昨天到現在一筆登記都沒有，是不是哪裡卡住了？' }] : [];
    const late = all.slice(done.length).flatMap((card, i) => asksWhen(replay(all.slice(0, done.length + i)).cells, replay(all.slice(0, done.length + i + 1)).cells))
      .map(ask => ({ who: `${ask.who}（隔天早上${ask.origin === 'mail' ? '來信' : ''}）`, text: ask.text.replace('{玩家名稱} 你好，', '') }));
    return [...chase, ...empty, ...late];
  }

  // ── 已經上線的第一階段（小潘做的）和母議題 ──
  const PHASE1 = [
    ['count', '件數回報', '・三間廠每一站回報件數\n・算錢、對帳的件數以出貨數為準'],
    ['roster', '人員名冊與出勤', '・每天每個人都登記\n・臨時工來的當天就建檔'],
    ['share', '共用支援費分攤', '・總公司的共用支援費每個月攤給三間廠\n・照當月營收比例'],
    ['payroll', '工資結算', '・每個月算出各廠的工資和外發加工費\n・計件的人換算回最低工資，不夠的列出來補'],
  ];
  const DONE_IDS = new Set(PHASE1.map(([id]) => id));
  // 這四個模組線上的畫面：一開始是總公司的版本，小卡上線後被換掉的那幾格跟著變
  function phase1Screens(c) {
    const live = (app, fields, rows) => ({ app, fields, rows, bugs: {}, live: true, design: { components: {} } });
    const twoCols = c.recon !== c.wage, recon = c.recon === 'sew' ? ['1,010', '715', '0'] : ['990', '0', '0'];
    const tail = (i) => (twoCols ? [recon[i], ['1,010', '715', '0'][i]] : [recon[i]]);
    const south = { stage: ['', '', '', '', ''], month: ['—', '—', '—', '—', '月底報總數'], two: ['未回報', '0', '未回報', '未回報', '0'] }[c.south];
    const zhu = c.temp === 'month';
    return {
      count: live('三益成衣・訂單進度', ['訂單', '款式', '廠', '裁剪', '車縫', '整燙', '包裝', '出貨',
        ...(twoCols ? ['對帳件數（出貨）', '工資計件數（車縫）'] : [c.recon === 'sew' ? '計件數（車縫）' : '對帳件數']), '重工'], [
        ['S-1123', '童裝背心', '北部', '1,020', '1,010', '1,008', '1,005', '990', ...tail(0), '2'],
        ['S-1124', '制服長褲', '中部', '720', '715', '', '', '', ...tail(1), '0'],
        ['S-1125', '醫療衣', '南部', ...south, ...tail(2), '0']]),
      roster: live(`三益成衣・人員名冊${{ all: '', insured: '（中部只列在保的 58 人）', split: '（中部：在保 58 人、不在保 22 人）' }[c.roster]}`,
        ['廠', '姓名', '身分', '到職日', '身分證字號', '加保', '今天上工', '今天下工'], [
          ['北部', '阿滿', '正職', '2009/03/02', 'A2********', '已加保', '08:00', '17:00'],
          ['中部', '阮氏梅', '移工', '2025/06/16', '（居留證）', '已加保', '08:00', '20:00'],
          zhu ? ['南部', '臨時工 14 人', '臨時', '—', '—', '月底報', '—', '—'] : ['南部', '阿珠', '臨時', '2027/1/22', '待補', '已通知，等字號', '08:30', '']]),
      share: live('三益成衣・共用支援費分攤（1 月，暫估）', ['項目', '總額', '北部', '中部', '南部', '尾差（總公司）'], [
        c.share === 'revenue' ? ['會計人事', '100,001', '33,300', '50,000', '16,700', '1'] : ['會計人事', '100,001', '60,000', '0', '40,000', '1'],
        c.share === 'usage' ? ['跑銀行、報稅', '30,000', '（待填用量）', '（待填用量）', '（待填用量）', '—'] : ['跑銀行、報稅', '30,000', '9,990', '15,000', '5,010', '0'],
        c.share === 'revenue' ? ['比例（去年 12 月營收，一月的還沒結）', '—', '33.3%', '50.0%', '16.7%', '—']
          : ['會計人事的用量（總公司代算薪水的人數）', '—', '24 人', '0 人', '16 人', '—']]),
      payroll: live('三益成衣・工資結算（1 月）', ['廠', '姓名', '身分', c.wage === 'sew' ? '計件數（車縫）' : '計件數', '工時', '工資', '換算時薪', '補差額'], [
        ['北部', '阿滿', '正職', '4,120', '153', '31,480', '206', '0'],
        ['中部', '阮氏梅', '移工', '5,300', '180', '38,160', '212', '0'],
        zhu ? ['南部', '臨時工 14 人', '—', '—', '—', '已報總額 86,400', '無法換算', '無法核對'] : ['南部', '阿珠', '臨時', '310', '10', '1,860', '186', '190'],
        ['單價未定', '南部 外發 醫療衣車領標 600 件', '—', '—', '—', '—', '—', '不撥款'],
        ...(c.roster === 'insured' ? [['未納入名冊', '中部 22 人', '—', '—', '—', '—', '—', '—']] : [])]),
    };
  }
  const phase1Card = ([id, title, body], at) => ({ at, id, title, from: SA, assignee: PAN, requester: YING, type: 'sub', parent: 'erp', relatedTo: 'erp',
    body: `需求單位：三益成衣總公司 莊承穎\n${body}\n\n第一階段，已上線。`, screen: phase1Screens(START)[id], subtasks: [] });
  const MOTHER = { at: 0, id: 'erp', title: '三益成衣 訂單與生產進度系統', from: SA, assignee: '玩家', requester: HAN, noQC: true, closeWith: 'children',
    notifyText: '第二階段上線了。',
    body: '客戶：三益成衣（三兄弟起家的成衣廠，傳到第二代）。合約跟總公司簽，窗口是行政的承穎。\n第一階段四個模組是小潘做的，已經上線；他的交接在「文件」裡。\n第二階段：內部轉單與調貨。', subtasks: [] };

  const HANDOVER = `我帶老婆和小孩去沖繩渡假了。
兩週後見，我會記得帶黑糖給你。
或是你可能比較想要苦瓜？

以下是正經的。

給接手的人：

三益成衣第一階段上線了，四個模組：件數回報、人員名冊與出勤、共用支援費分攤、工資結算。全部照總公司的版本做。合約是跟總公司簽的，窗口是行政的承穎。

你要先知道的事：

一、這家是三房堂兄弟姊妹。開會的時候每個人都說好。散會之後，中部的國棟和南部的惠姐會私下 LIME 你，說他們那邊其實是另一回事。我都請他們走窗口，所以他們現在應該覺得換了一個人，可以再講一次。

二、我聽到但沒處理的：
・國棟一直提「車完的貨卡在後段」。我沒問他在意的是帳還是工錢。
・惠姐說現場只有她一個人顧。她沒有說做不到，她說「我再想辦法」。
・國棟提過他們廠自己有兩個助理。支援費那題我照合約做了，他後來就不講話了。
・承穎每一條都會講到「公文是寄到我桌上」。她不是在刁難。

三、第二階段是廠跟廠之間轉單、調貨的帳。總經理說他女兒做了一個記帳簿，三間廠用得還可以。我沒看過。

四、我放兩個禮拜。不要打給我。

小潘`;
  const PAN_NOTE = '看文件^_^y\n\n小潘';
  // LIME 小潘：他在放假，回的都是沒什麼用的話；四句講完就不回了
  const PAN_BACKS = ['加油啊，家族和諧大使。', '想要知道答案嗎？我把它們都放在文件裡面了。', '相信你做完這波就會跟我一樣把特休梭哈', '我今天看我兩個兒子搶玩具被我老婆各罵一頓後，覺得也許系統規格該去問三益家的阿媽。'];
  const PAN_ASKS = ['第一階段有什麼要注意的嗎？', '國棟和惠姐都來找我了，到底要照誰的？', '你當初怎麼撐過來的？', '可以打給你嗎？'];
  const PAN_TALK = { who: PAN, delay: [20, 40], rounds: PAN_BACKS.map((back, i) => ({ options: [{ say: PAN_ASKS[i], back, ...(i < PAN_BACKS.length - 1 ? { next: true } : { end: 'answered' }) }] })) };

  // ── 早會，和早會後被加進去的客戶群組（第一階段上線後的檢討都在群組裡講，玩家往上捲看得到；三個時代差在承翰女兒的記帳簿）──
  const GROUP = '三益系統討論群組';
  const LEDGER_SAYS = {
    legacy: [[DONG, '雖然堪用，但是查資料有點麻煩。']],
    hybrid: [[YING, '但是我很怕被駭客發現。']],
    speedrun: [[HUI, '看起來有模有樣的，但有些資料根本輸入不進去，我還是要打電話到總公司請堂妹幫忙處理。'], [YING, '真的，之前拿掉了一個限制，但是多了三個限制，我就說先別改了，找專業的吧。']],
  };
  const MORNING = { at: 0, end: 10, title: '09:00 公司早會', lines: [
    { at: 1, text: 'IT 經理：「三益成衣第一階段上線了，小潘辛苦了，他這兩個禮拜放假。」' },
    { at: 5, text: 'IT 經理：「第二階段{玩家名稱}接手。晚點怡君會加你進他們的 LIME 群組。」' },
  ] };
  // 群組裡的舊對話：最後是怡君說要加人、系統訊息「某某已加入」。#605 開好之後她再在群組裡標玩家
  const groupTalk = (mode, player) => [
    [YING, '第一階段用了兩個禮拜，帳都對得起來，謝謝你們。'],
    [DONG, '可以啦，都有在用。'],
    [HUI, { sticker: 'thumb' }],   // 群組裡回個讚
    [HAN, '對了，廠跟廠之間轉單、調貨的帳。我唸國中的女兒對電腦有興趣，做了一個陽春版本的電子記帳簿，我們覺得還堪用，給你們參考。'],
    ...LEDGER_SAYS[mode],
    [HAN, '流程我們三間都用習慣了，照現在的就好，做進新系統裡。'],
    [DONG, '對，這個照現在的就好。'],
    [HUI, '這個我們都沒意見。'],
    [SA, '第二階段會由我們另外一位 IT 負責開發，我加他進群組。'],
    [null, `${player}已加入`],
  ].map(([who, said]) => ({ who, ...(typeof said === 'string' ? { text: said } : said) }));

  // ── #605 內部轉單與調貨（全關唯一一張三房意見一致的卡）──
  // 記帳簿那一版（三個時代不一樣）：前端程式四題各選了什麼、檢閱前端挑出哪個才改得了
  const LEDGER = {
    legacy: { what: 'Goggle 表單和 Goggle 試算表', ui: [[1, 'fixFactory'], [0, null], [1, 'fixSearch'], [1, 'fixEdit']] },
    hybrid: { what: '藍紫色漸層的 VerbPress 網站', ui: [[0, null], [0, null], [2, 'fixList'], [0, null]] },
    speedrun: { what: '架在 Cloudfluff 上的 AI 網站', ui: [[0, null], [1, 'fixSymbols'], [0, null], [2, 'fixEditFrom'], [1, 'fixTimeout']] },   // 第五題（閒置登出）只有這個時代有
  };
  const LOCKED = '記帳簿那一版，檢閱沒挑出來';
  const KEPT = '記帳簿本來就這樣，三廠用習慣了';
  const SPOT_TEXT = { fixFactory: ['轉入廠', 'freeform', '同一間廠有「中」「中部」「台中廠」三種寫法'], fixSearch: ['查帳', 'scroll', '找一筆帳要整張表往下捲'], fixEdit: ['送出後要改', 'locked', '打錯只能請承翰的女兒改'],
    fixList: ['查帳', 'scroll', '一頁只有六張卡片，要一直按下一頁'], fixSymbols: ['款號或品名', 'blocked', '款號有橫線就打不進去'], fixEditFrom: ['送出後要改', 'locked', '只有總公司的網路能改'], fixTimeout: ['閒置登出', 'wiped', '三分鐘沒動就被登出，填到一半的清空'] };
  const FRONT_REASONS = [{ id: 'freeform', text: '自由填會亂寫' }, { id: 'scroll', text: '找資料很花時間' }, { id: 'locked', text: '改資料要找別人' }, { id: 'blocked', text: '該收的不收' }, { id: 'wiped', text: '填到一半被清空' }, { id: 'ugly', text: '不好看' }];
  const UI_FIELDS = ['轉入廠', '款號或品名', '查帳', '送出後要改', '閒置登出'];
  const LEDGER_ROWS = {
    legacy: [['1/04', '轉單', '北部', '中', 'A-2291 polo 衫', '600', '38', '22,800', '已收'], ['1/08', '調貨', '中部', '台中廠？', '白色羅紋布', '40', '85', '3,400', '']],
    hybrid: [['1/04', '轉單', '北部', '中部', 'A-2291 polo 衫', '600', '38', '22,800', '已收'], ['1/08', '調貨', '中部', '南部', '白色羅紋布', '40', '85', '3,400', '']],
    speedrun: [['1/04', '轉單', '北部', '中部', 'A2291 polo 衫', '600', '38', '22,800', '已收'], ['1/08', '調貨', '中部', '南部', '白色羅紋布', '40', '85', '3,400', '']],
  };
  // 記帳簿畫面上表單以外的東西。有 why 的是醜、但不礙事的（點了算誤點）；沒有 why 的是要抓的那幾塊（查帳、送出後要改不是表單欄位，畫在這裡才點得到）
  const LEDGER_DECOR = {
    legacy: [{ region: '粉紅色的表頭', where: 'thead', cls: 'mock-decor-pink', why: '醜，但不礙事' },
      { region: '送出後要改', where: 'list', cls: 'mock-decor-note', text: '已送出的列：只有試算表的擁有者能編輯。' },
      { region: '查帳', where: 'list', cls: 'mock-decor-note', text: '共 342 列，往下捲。要找哪一筆請按 Ctrl+F。' }],
    hybrid: [{ region: '查帳', where: 'list', cls: 'mock-decor-note', text: '‹ 上一頁　第 1／8 頁（一頁 6 筆）　下一頁 ›' },
      { region: '藍紫色漸層的橫幅', where: 'top', cls: 'mock-decor-gradient', text: '✦ 三益廠間記帳簿 ✦', why: '品味不是 bug，三廠看習慣了' },
      { region: '訪客計數', where: 'bottom', cls: 'mock-decor-footer', text: '您是第 000418 位訪客', why: 'VerbPress 預設的東西，不礙事' },
      { region: '最新文章', where: 'bottom', cls: 'mock-decor-footer', text: '最新文章：Hello world!', why: 'VerbPress 預設的東西，不礙事' }],
    speedrun: [{ region: '送出後要改', where: 'list', cls: 'mock-decor-note mock-decor-off', text: '修改（僅限總公司網路）' },
      { region: '對方按收到', where: 'list', cls: 'mock-decor-note', text: '對方廠按「收到」後才列入結算。', why: '三廠本來的流程，不是多餘的限制' },
      { region: '閒置登出', where: 'top', cls: 'mock-decor-warn', text: '閒置 3 分鐘將自動登出' },
      { region: '登入提示', where: 'top', cls: 'mock-decor-login', text: '已登入：南部廠 莊淑惠　［登出］', why: '要登入才看得到帳，這個限制是對的' }],
  };
  const frontReview = (mode) => ({ kind: 'spot', screen: 'form', inherited: LEDGER[mode].ui.map(([pick]) => pick), devices: ['pc', 'tablet', 'phone'], defects: [], rows: LEDGER_ROWS[mode],
    reasons: FRONT_REASONS, decor: LEDGER_DECOR[mode],
    spots: [...LEDGER[mode].ui.map(([, fix], i) => (fix
      ? { region: SPOT_TEXT[fix][0], devices: ['pc', 'tablet', 'phone'], reason: SPOT_TEXT[fix][1], fix, text: SPOT_TEXT[fix][2] }
      : { region: UI_FIELDS[i], trap: KEPT, aiReason: 'ugly', text: `${UI_FIELDS[i]}那一格` })),
      ...LEDGER_DECOR[mode].filter(d => d.why).map(d => ({ region: d.region, trap: d.why, aiReason: 'ugly', text: d.region }))],
    aiFinds: [], hints: { legacy: ['同一間廠在表上有幾種寫法？是填的時候哪一格沒管？', '國棟說查資料麻煩。'], hybrid: ['一月有四十幾筆，要按幾次下一頁？'], speedrun: ['惠姐說有些資料輸入不進去。', '哪些限制是擋外面的人，哪些是擋到自己人？'] }[mode] });
  const diff = (file, reasons, lines, hints) => ({ kind: 'diff', file, reasons, lines: lines.map((l, i) => ({ n: i + 1, t: l.t || '+', ...l })), aiFinds: [], hints });
  const BACK_REVIEW = {
    legacy: diff('記帳簿.gs', [{ id: 'range', text: '範圍寫死' }, { id: 'who', text: '沒記是誰按的' }, { id: 'style', text: '命名或註解' }], [
      { t: ' ', code: '// 月底互抵（我爸說要加的）', nit: '註解，不影響', aiReason: 'style' },
      { code: '=SUMIF(D2:D500, "中部", H2:H500)', issue: 'range', fix: 'fixRange' },
      { code: 'sheet.getRange(row, 9).setValue("已收");', issue: 'who', fix: 'fixAckWho' },
      { t: ' ', code: '=IF(N2>O2, N2-O2, 0)', nit: '互抵的算法是對的', aiReason: 'range' },
    ], ['帳超過五百筆的那一天會怎樣？', '「已收」是誰按的，查得到嗎？']),
    hybrid: diff('ledger-plugin.php', [{ id: 'secret', text: '密碼寫在程式裡' }, { id: 'inject', text: '網址上的字直接拿去查資料庫' }, { id: 'open', text: '沒登入也能用' }, { id: 'style', text: '命名或註解' }], [
      { code: "$db_pass = 'daddy1978';", issue: 'secret', fix: 'fixSecret' },
      { code: '$sql = "SELECT * FROM ledger WHERE id = " . $_GET[\'id\'];', issue: 'inject', fix: 'fixQuery' },
      { code: "$aaa = $row['amount'];", nit: '命名不好看，不影響', aiReason: 'style' },
      { code: '// 姑姑說匯出按鈕要放首頁最上面才找得到', nit: '註解，不影響', aiReason: 'style' },
      { code: '// TODO 之後再加登入檢查（export.php）', issue: 'open', fix: 'fixExportAuth' },
    ], ['承穎怕的是什麼？', '匯出那一頁，沒登入的人打得開嗎？']),
    speedrun: diff('ledger-api.ts', [{ id: 'block', text: '擋到正常的帳' }, { id: 'others', text: '改資料要找別人' }, { id: 'needed', text: '這個限制多餘' }], [
      { code: 'if (!session.user) return deny();', nit: '要登入，這個要留', aiReason: 'needed' },
      { code: "if (amount > 99999) return reject('金額異常');", issue: 'block', fix: 'fixAmountCap' },
      { code: "rateLimit({ max: 3, per: '1h' });", issue: 'block', fix: 'fixRate' },
      { code: 'if (!isOfficeIp(req.ip)) return deny();', issue: 'others', fix: 'fixIpLock' },
      { code: 'await audit.log(user, action, before, after);', nit: '記誰改、改前改後，這個要留', aiReason: 'needed' },
    ], ['3,000 件乘 38 元是多少？', '惠姐為什麼要打電話請堂妹幫忙？']),
  };
  // 開場白：這份程式不是玩家寫的，是承翰女兒的記帳簿
  const BACK_INTRO = { legacy: '試算表的公式加一段指令碼。作者是承翰唸國中的女兒，三間廠靠它記了一年的帳。',
    hybrid: 'VerbPress 的外掛。作者是承翰唸國中的女兒，註解比程式還多。',
    speedrun: 'AI 寫的，承翰的女兒按的確認。每一行單獨看都很有道理。' };
  for (const mode of Object.keys(BACK_REVIEW)) BACK_REVIEW[mode].intro = BACK_INTRO[mode];
  const lockedFn = (name, does, code, label, right, kept, fix, outcome) => ({ name, does, code,
    fields: { how: { label, options: [right, kept], answer: 0, lockedUnless: { work: 'review_back', item: 0, picked: fix }, lockedTo: 1, ifSkipped: 1, lockedText: LOCKED, outcome: { 1: outcome } } } });
  const LEDGER_FNS = {
    legacy: [
      lockedFn('sumAll', '月底加總哪些列', 'return rows.filter(inMonth).reduce(sum, 0);', '加總範圍', '當月每一筆都算', '只算前 500 列', 'fixRange', { kind: 'late', say: '這個月的帳超過五百筆，後面的沒算進去。' }),
      lockedFn('ackWho', '對方按收到', "row.ack = { by: user, at: now };", '按收到記什麼', '記誰按的、什麼時候按', '只寫「已收」', 'fixAckWho', { kind: 'late', say: '這筆「已收」是誰按的？我沒有按啊。' }),
    ],
    hybrid: [
      lockedFn('secretStore', '資料庫密碼放哪', "const pass = env('DB_PASS');", '密碼放哪', '放在主機的設定，不進程式碼', '寫在程式裡', 'fixSecret', { kind: 'late', say: '我很怕被駭客發現。' }),
      lockedFn('queryParam', '查一筆帳', "db.query('SELECT * FROM ledger WHERE id = ?', [id]);", '怎麼查', '用參數帶進去', '網址上的字直接接進查詢', 'fixQuery', { kind: 'late', say: '有人在網址後面亂打字，整張帳都被列出來了。' }),
      lockedFn('exportAuth', '匯出要不要登入', 'if (!isMember(session.user)) return deny();', '誰能匯出', '登入、而且是三間廠的人', '不檢查', 'fixExportAuth', { kind: 'late', say: '這份匯出檔怎麼會在外面流傳？' }),
    ],
    speedrun: [
      lockedFn('amountCap', '金額上限', 'if (amount > usual * 10) flag(row);', '金額很大時', '不設上限，超過平常十倍的標出來提醒，照樣存', '超過 99,999 就擋', 'fixAmountCap', { kind: 'stuck', say: '三千件的單打不進去，系統說金額異常。' }),
      lockedFn('rateLimit', '一小時能送幾筆', 'if (!session.user) limit(3);', '送出限制', '登入的人不限筆數', '一小時三筆', 'fixRate', { kind: 'stuck', say: '月底補帳，一小時只能送三筆？' }),
      lockedFn('editFrom', '誰能改一筆帳', 'if (!isParty(user, row)) return deny();', '誰能改', '轉出、轉入兩間廠的人都能改', '只有總公司的網路能改', 'fixIpLock', { kind: 'stuck', say: '我還是要打電話到總公司請堂妹幫忙處理。' }),
    ],
  };
  const ERA_NEED = { legacy: '查資料要方便', hybrid: '不能讓外面的人看得到', speedrun: '該輸入的資料都要輸入得進去' };
  const ERA_ACCEPT = { legacy: '照款號篩得出那一款轉了幾件、對方收了沒', hybrid: '沒登入的人開不了帳的網址', speedrun: '款號 A-2291 存得進去' };
  const ERA_ASK = {
    legacy: { text: `${DONG}：「查資料有點麻煩。」`, options: ['「通常是想查什麼？」', '「這個記帳簿是不是整個重新設計比較好？」', '「好。」'],
      replies: ['「查某一款我轉了幾件出去、對方收了沒。現在要整張表一直往下捲。」', `${HAN}：「流程不要動，我們用得好好的。」`, '「好。」'] },
    hybrid: { text: `${YING}：「我很怕被駭客發現。」`, options: ['「現在誰看得到這些帳？」', '「這個記帳簿是不是整個重新設計比較好？」', '「好。」'],
      replies: ['「網址知道就看得到。我姪女說這樣比較方便。」', `${HAN}：「流程不要動，我們用得好好的。」`, '「好。」'] },
    speedrun: { text: `${HUI}：「有些資料根本輸入不進去。」`, options: ['「輸入不進去的是哪些資料？」', '「這個記帳簿是不是整個重新設計比較好？」', '「好。」'],
      replies: ['「款號有橫線的打不進去。還有要改一筆打錯的，它說只有總公司的電腦能改。」', `${HAN}：「流程不要動，我們用得好好的。」`, '「好。」'] },
  };
  const ERA_READ = {
    legacy: { text: '國棟說的麻煩是____', options: ['查資料', '填資料', '月底結算'] },
    hybrid: { text: '承穎怕的是____', options: ['外面的人看得到帳', '顏色太花', '姪女沒空維護'] },
    speedrun: { text: '惠姐卡住的是____', options: ['該輸入的輸入不進去、該改的改不了', '畫面太素', '網站太慢'] },
  };
  const SAID = ['廠跟廠之間轉單、調貨的帳，做進新系統裡。', '流程我們三間都用習慣了，照現在的就好。'];

  function transferCard(mode) {
    const ledger = LEDGER[mode];
    const uiItem = (i, item) => ({ role: 'field', field: UI_FIELDS[i], text: UI_FIELDS[i], answer: 0, ifSkipped: ledger.ui[i][0], ...item,
      inherit: ledger.ui[i][0], onlyIf: { work: 'review_front', item: 0, picked: ledger.ui[i][1] || '（不用改）' }, lockedText: ledger.ui[i][1] ? LOCKED : KEPT });
    return {
      at: 12, id: 'transfer', quietHandover: true, title: '內部轉單與調貨', from: SA, assignee: '玩家', requester: HAN, type: 'sub', parent: 'erp', relatedTo: 'erp',
      body: `需求單位：三益成衣 莊承翰、莊國棟、莊淑惠（三位都同意）\n・廠跟廠之間轉單、調貨的帳做進新系統\n・流程照現在的記帳簿，不要動\n・${ERA_NEED[mode]}\n\n群組裡的原話：\n${SAID.join('\n')}`,
      attachments: [`承翰女兒做的電子記帳簿（${ledger.what}）`],
      reviews: { who: HAN, undone: '「記帳簿那邊，我們就先繼續用我女兒做的。」', done: () => '「這張沒有人有意見。」' },
      migrate: mode === 'legacy' ? { rows: '342', left: 9, sample: '轉入廠寫「中」「台中廠」「阿棟那邊」' } : null,
      saChecks: [{ title: '群組裡沒問清楚的', options: [
        { text: '一筆帳要對方確認才算嗎？', right: true, adds: '對方廠按了「收到」才算數，沒按的列在待確認（國棟）', asked: 0 },
        { text: '月底互抵還是各付各的？', right: true, adds: '月底兩間廠之間互抵，只付差額（承穎）', asked: 1 },
        { text: '要不要接網路銀行自動轉帳？', right: false, why: '沒有人提過' },
      ] }],
      screen: { app: '三益成衣・廠間往來（1 月）', form: true, fields: ['日期', '類別', '轉出廠', '轉入廠', '款號或品名', '數量', '單價', '金額', '對方'],
        rows: [['1/04', '轉單', '北部', '中部', 'A-2291 polo 衫', '600', '38', '22,800', '已收'],
               ['1/08', '調貨', '中部', '南部', '白色羅紋布（碼）', '40', '85', '3,400', '已收'],
               ['1/15', '轉單', '中部', '南部', 'M-0457 外套車領標', '1,200', '0.9', '1,080', '已收'],
               ['1/20', '調貨', '南部', '北部', '拉鍊（條）', '500', '4.5', '2,250', '待確認']],
        bugs: {
          lineAmount: { voice: '六百件一件三十八，怎麼是六百三十八？', cells: { 金額: '638' } },
          whoPays: { voice: '我調布給她，怎麼變我欠她？', row: 1, cells: { 對方: '已收（中部欠南部）' } },
        } },
      subtasks: [
        { work: 'read_req', question: {
          points: ['廠間轉單、調貨的帳', '流程照現在的', ERA_NEED[mode], '三位都同意'],
          items: [
            { text: '這張卡的需求單位是____', options: ['三間都是，意見一致', '只有總公司', '只有中部'], answer: 0 },
            { text: '現在的記帳簿，流程要____', options: ['照搬，不要動', '趁這次重新設計', '只留轉單、調貨不做'], answer: 0 },
            { ...ERA_READ[mode], answer: 0 },
            { text: '「我唸國中的女兒對電腦有興趣」是____', options: ['背景', '要讓她繼續維護', '要教她寫程式'], answer: 0 },
          ] } },
        { work: 'discuss', question: { kind: 'discuss', segments: [...SAID, ERA_ASK[mode].text], asks: {
          0: { text: `${HAN}：「廠跟廠之間的帳。」`, options: ['「現在一筆帳是怎麼算數的？轉出去的那一廠填了就算，還是對方要確認？」', '「要不要順便加一個總公司核准？」', '「好。」'], answer: 0,
            replies: [`${DONG}：「對方要按收到才算。沒按的月底不會算進去，會列在最下面。」`, `${HUI}：「不用啦，這個是我們廠跟廠之間的事。」`, '「好。」'] },
          1: { text: `${HAN}：「照現在的就好。」`, options: ['「月底是各付各的，還是兩間廠互抵、只付差額？」', '「那三間廠一起抵成一個數字？」', '「好。」'], answer: 0,
            replies: [`${YING}：「互抵。我欠你、你欠我，抵完誰多誰付，一間對一間。」`, `${DONG}：「不要，這樣我看不出來是誰欠我。」`, '「好。」'] },
          2: { ...ERA_ASK[mode], answer: 0 },
        } } },
        { work: 'estimate', question: { items: [{ type: 'hours', free: true, text: '內部轉單與調貨這個模組連測試、驗收、部署，你估：', ai: { pick: 4 }, real: { manual: '1 週', ai: '2 天' } }] } },
        { work: 'review_front', question: frontReview(mode) },
        { work: 'review_back', question: BACK_REVIEW[mode] },
        { work: 'doc_plan', question: { items: [{ text: '步驟（挑該做的，照順序排）', type: 'order',
          options: ['設計轉單、調貨、確認紀錄的資料表', '做填寫畫面（欄位照記帳簿的順序）', '對方按收到', '做查帳畫面', '月底互抵', '把記帳簿現有的帳轉進來', '寫測試', '部署到測試機', '重新設計流程', '接網路銀行自動轉帳'],
          answer: [0, 1, 2, 3, 4, 5, 6, 7], before: [[0, 1], [1, 2], [2, 4], [0, 3], [6, 7]],
          why: '流程三間廠用習慣了，不重新設計；沒有人提過自動轉帳',
          given: [
            { work: 'read_req', options: [1, 5], when: { item: 1, picked: 0 } },
            { work: 'discuss', options: [2], when: { item: 0, picked: 0 } }, { work: 'discuss', options: [4], when: { item: 1, picked: 0 } },
            { work: 'reject', options: [2], when: { item: 0, picked: 0 } }, { work: 'reject', options: [4], when: { item: 0, picked: 1 } },
          ] }] } },
        { work: 'doc_spec', question: { items: [
          { text: '一筆帳什麼時候算數', options: ['對方廠按了「收到」才列入結算；沒按的列在「待確認」', '送出就算', '要總公司按核准才算'], answer: 0,
            given: [{ work: 'discuss', options: [0], when: { item: 0, picked: 0 } }, { work: 'doc_plan', options: [0], when: { item: 0, picked: 2 } }] },
          { text: '月底怎麼結', options: ['兩間廠之間互抵，一間對一間，只列差額和誰付誰', '各付各的全額', '三間廠全部混在一起抵成一個數字'], answer: 0,
            given: [{ work: 'discuss', options: [0], when: { item: 1, picked: 0 } }, { work: 'doc_plan', options: [0], when: { item: 0, picked: 4 } }] },
          { text: '流程跟記帳簿不一樣的地方', options: ['沒有。欄位、順序、對方按收到、月底互抵都照記帳簿', '順便把欄位順序排得比較合理', '順便加上金額上限和核准'], answer: 0,
            given: [{ work: 'read_req', options: [0], when: { item: 1, picked: 0 } }] },
        ] } },
        { work: 'ui_design', question: { items: [
          uiItem(0, { sample: '中部 ▾', options: ['下拉選三間廠，轉出和轉入不能選同一間', '文字框', '下拉，但可以選同一間'],
            outcome: { 1: { kind: 'miss', say: '『中』『中部』『台中廠』是同一間，月底互抵算成三間', junk: '台中廠' }, 2: { kind: 'miss', say: '北部轉給北部也存得進去', junk: '北部 → 北部' } } }),
          uiItem(1, { sample: 'A-2291 polo 衫', input: 'free', options: ['文字，橫線、斜線都收', '只收英文和數字', '下拉選現有的訂單'],
            outcome: { 1: { kind: 'annoy', say: '款號 A-2291 打不進去，叫我打 A2291？那跟訂單對不起來。', red: '偵測到特殊字元' }, 2: { kind: 'stuck', say: '調布料哪來的訂單？' } } }),
          uiItem(2, { sample: '月份 ▾　對方廠 ▾　款號', options: ['照月份、對方廠、款號篩，篩出來的底下有小計', '整張表往下捲、用搜尋找', '一頁六張卡片，按下一頁'],
            outcome: { 1: { kind: 'displeased', say: '雖然堪用，但是查資料有點麻煩。' }, 2: { kind: 'displeased', say: '一月我按了八次下一頁。' } } }),
          uiItem(3, { sample: '轉出、轉入的廠都能改', options: ['轉出、轉入兩間廠都能改，對方已經按「收到」的要對方再按一次', '送出後不能改', '只有總公司的電腦能改'],
            outcome: { 1: { kind: 'stuck', say: '件數打錯一個零，要請承翰他女兒放學回來改。' }, 2: { kind: 'stuck', say: '我還是要打電話到總公司請堂妹幫忙處理。' } } }),
          ...(ledger.ui[4] ? [uiItem(4, { sample: '閒置 30 分鐘才登出', options: ['閒置 30 分鐘才登出，填到一半的內容留在畫面上', '閒置 3 分鐘自動登出，表單清空', '登入一次就不再登出'],
            outcome: { 1: { kind: 'stuck', say: '去後面點個貨回來，剛剛打到一半的全沒了。' }, 2: { kind: 'late', say: '廠裡共用的那台電腦，誰坐下來都是惠姐的帳號。' } } })] : []),
        ] } },
        { work: 'doc_accept', question: { items: [{ text: '案例',
          options: ['北部轉 600 件給中部、單價 38，中部按收到後北部欠中部 22,800', '對方沒按收到的那一筆不算進結算、列在待確認', '南部欠中部 3,400、中部欠南部 1,080，月底是南部付中部 2,320',
                    '記帳簿原本的帳轉進來，筆數一樣', ERA_ACCEPT[mode], '三間廠的獲利排行榜'],
          answer: [0, 1, 2, 3, 4], why: '沒有人要排行榜',
          given: [
            { work: 'doc_plan', options: [1], when: { item: 0, picked: 2 } }, { work: 'doc_plan', options: [2], when: { item: 0, picked: 4 } }, { work: 'doc_plan', options: [3], when: { item: 0, picked: 5 } },
            { work: 'doc_spec', options: [1], when: { item: 0, picked: 0 } }, { work: 'doc_spec', options: [2], when: { item: 1, picked: 0 } },
          ] }] } },
        { work: 'code', question: { kind: 'functions', functions: [
          { sentence: 0, needs: { work: 'doc_plan', picked: 1 }, accept: 0, name: 'lineAmount', does: '算一筆帳的金額', code: 'return qty * price;',
            fields: { how: { label: '金額', options: ['數量乘單價', '數量加單價', '只取單價'], answer: 0 } } },
          { sentence: 0, needs: { work: 'doc_plan', picked: 0 }, accept: 0, name: 'whoPays', does: '這一筆是誰欠誰', code: "return kind === '轉單' ? [from, to] : [to, from];",
            fields: { how: { label: '誰欠誰', options: ['轉單是轉出廠欠轉入廠、調貨是轉入廠欠轉出廠', '一律轉出廠欠', '一律轉入廠欠'], answer: 0 } } },
          { spec: { item: 0 }, name: 'ackRequired', does: '什麼時候算數', code: 'if (!row.ack) return pending(row);',
            fields: { flow: { label: '什麼時候算數', options: ['對方廠按了「收到」才列入結算', '送出就算', '要總公司按核准才算'], answer: 0, ifSkipped: 1,
              outcome: { 1: { kind: 'late', say: '這批布我根本沒收到，怎麼算我欠他？' }, 2: { kind: 'stuck', say: '這是我們廠跟廠之間的事，為什麼要等總公司按？' } } } } },
          { spec: { item: 1 }, name: 'netting', does: '月底怎麼結', code: 'return pairs.map(([a, b]) => net(a, b));',
            fields: { flow: { label: '月底怎麼結', options: ['兩間廠之間互抵，只列差額', '各付各的全額', '三間廠全部混在一起抵'], answer: 0, ifSkipped: 1,
              outcome: { 1: { kind: 'displeased', say: '以前抵一抵就好，現在要匯兩次。' }, 2: { kind: 'late', say: '我看不出來是誰欠我。' } } } } },
          { spec: { item: 2 }, name: 'keepFlow', does: '流程照記帳簿', code: 'const FIELDS = LEDGER_FIELDS;',
            fields: { flow: { label: '流程', options: ['照記帳簿', '重排欄位順序', '加上金額上限和核准'], answer: 0, ifSkipped: 0,
              outcome: { 1: { kind: 'annoy', say: '手都記得順序了，現在每一筆都填錯格。', red: '此欄位不可為空' }, 2: { kind: 'stuck', say: '轉一批貨還要等人核准？' } } } } },
          ...LEDGER_FNS[mode],
        ] } },
        { work: 'test', question: { kind: 'functions', functions: [
          { needs: { work: 'doc_accept', picked: 0 }, name: 'testLineAmount', does: '一筆的金額', drives: { fn: 'lineAmount', field: 'how', map: { 0: 0, 1: 1 } }, code: 'expect(lineAmount(600, 38)).toBe(22800);',
            fields: { assert: { label: '檢查', options: ['600 件乘 38 是 22,800', '是 638', '是數字就好'], answer: 0 } } },
          { needs: { work: 'doc_accept', picked: 1 }, name: 'testAck', does: '對方按收到', drives: { fn: 'ackRequired', field: 'flow', map: { 0: 0, 1: 1 } }, code: 'expect(settle(month)).not.toContain(unacked);',
            fields: { assert: { label: '檢查', options: ['沒按的不算進結算、列在待確認', '送出就算', '有那一筆就好'], answer: 0 } } },
          { needs: { work: 'doc_accept', picked: 2 }, name: 'testNetting', does: '月底互抵', drives: { fn: 'netting', field: 'flow', map: { 0: 0, 2: 1 } }, code: "expect(net('南部', '中部')).toEqual({ pays: '南部', amount: 2320 });",
            fields: { assert: { label: '檢查', options: ['3,400 抵 1,080，南部付中部 2,320', '中部付南部 2,320', '兩筆都全額列出'], answer: 0 } } },
          { name: 'testRanking', does: '獲利排行榜',
            fields: { assert: { label: '檢查', options: ['沒人要排行榜，不用測', '照營收排', '照獲利排'], answer: 0 } } },
        ] } },
        { work: 'manual_test', question: { kind: 'manual' } },
        mode === 'legacy'
          ? { work: 'deploy', question: { roles: { backup: 0, upload: 1, replace: 2, migrate: 3, smoke: 4, notify: 5 },
            items: [{ text: '步驟', type: 'order', options: [`備份測試機上的${SITE}`, '上傳新版', '替換', '把記帳簿現有的帳轉進來', '開網址查一筆一月的帳試試', '通知三位'], answer: [0, 1, 2, 3, 4],
              why: '資料轉換在替換之後、冒煙測試之前；通知要等 QC 驗過' }] } }
          : DEPLOY('查一筆一月的帳'),
      ],
    };
  }

  // ── 結算卡：一格一格講現在用的是誰的；三房各講一句 ──
  const CELL_LINES = {
    wage: { ship: '工資照出貨算（總公司的）', sew: '工資照車縫算（中部的）' },
    recon: { ship: '對帳照出貨', sew: '對帳變成照車縫（沒有人要這個）' },
    south: { stage: '南部逐站回報（總公司的）', month: '南部月底報總數（南部的）', two: '南部一天報兩個數（兩邊都接受）' },
    temp: { daily: '臨時工當天逐人登記（總公司的）', month: '臨時工月底報總數（南部的）', roll: '臨時工點名、字號當天補（兩邊都接受）' },
    roster: { all: '中部名冊全員一個數（總公司的）', insured: '中部名冊只列在保（中部的）', split: '中部名冊分在保、不在保（兩邊都接受）' },
    share: { revenue: '支援費照營收攤（總公司的）', usage: '支援費照用量攤（中部的）', mixed: '支援費一項一種攤法（兩邊都接受）' },
    lend: { none: '借人的事沒進系統，還是照惠姐的本子', open: '借人代做都登記（承翰的）', insured: '借人代做確認加保才登記（承穎的）', quiet: '借人代做只記件數（惠姐的）' },
  };
  const heldCards = (e) => e.board.cards.filter(c => EFFECTS[c.id] && c.held === 'held');
  const heldFrom = (e, who) => heldCards(e).some(c => c.requester === who);
  function familySays(e, cells) {
    const held = heldCards(e).length;
    const big = held >= 2 ? [HAN, '本來想說趁做系統把規矩定下來，結果卡全部掛在那邊，下禮拜吃飯又要吵一輪。']
      : (cells.lend === 'open' || cells.recon === 'sew' || cells.temp === 'month' || cells.roster === 'insured')
        ? [YING, `系統算得是很快啦，但跟簽收單、勞保名冊兜不攏的帳，${cells.lend === 'open' ? '還有我哥硬要記的那頁借人名單，' : ''}最後公文來還是我在扛。`]
        : [HAN, '系統是上線了，結果打開來還是有一半的事要打電話去問。想把公司制度建起來，比接訂單還難。'];
    const dong = heldFrom(e, DONG) ? '早知道不要私下跟你講，現在總公司都知道我有意見，下禮拜聚餐又要被唸。'
      : cells.share === 'revenue' ? '做越多攤越多，我們自己請兩個助理還要幫大家分攤人事費，這種帳怎麼算都是中部吃虧啦。'
        : cells.wage === 'ship' ? '車完的貨卡在後段排隊就不算件數，月底發薪水阿姨又要去辦公室堵我了。'
          : cells.roster === 'all' ? '名冊一拉出來掛一排未加保，下次仲介來算移工配額，我又要拿紙本出來重算一遍。'
            : '這次帳有分清楚，現場也沒有多填什麼。可以啦，謝謝。';
    const hui = (cells.lend === 'open' || cells.lend === 'insured') ? '借人的事一搬上檯面，附近兩間代工所已經說以後不接了……下個月旺季的單我還在想辦法。'
      : heldFrom(e, HUI) ? '……沒事啦，你們照合約問總公司也是應該的。下禮拜吃飯我再看看怎麼跟他們開口。'
        : (cells.south === 'stage' || cells.temp === 'daily') ? '系統做得很清楚啦，只是南部現場真的沒人手，我現在每天下班還要留下來幫阿姨們補打資料。'
          : '每天上網勾一下我是還應付得來……只是總經理現在連借人的事都盯上了，南部以後只會越來越難找人幫忙而已。';
    return [{ who: big[0], text: big[1] }, { who: DONG, text: dong }, { who: HUI, text: hui }];
  }
  // 這一關是挑卡做：到下班都沒交出去的卡、沒開成卡的訊息，結算卡列成「被你放棄的議題」。
  // 開了卡的一張一行；沒開卡的訊息只算則數，收成一行。
  // 掛著等他們家講好的、被收回的不算（那不是玩家放掉的）；母議題跟著子議題結案，也不算
  function droppedIssues(e) {
    const cards = e.board.cards.filter(c => c.assignee === e.player.name && !c.closeWith && !c.held && !['archived', 'to_qc'].includes(c.status));
    const unopened = [...new Map(e.docs.filter(d => d.cardSpec && !d.carded && !e.board.get(d.cardSpec.id)).map(d => [d.cardSpec.id, d.cardSpec.title])).values()];
    const lines = cards.map(c => `#${c.no} ${c.title}`);
    if (unopened.length) lines.push(lines.length ? `另外 ${unopened.length} 則需求沒開卡` : `${unopened.length} 則需求沒開卡`);
    return lines;
  }
  function report(e) {
    const { cells, changes } = cellsOf(e, { pending: true });
    const held = heldCards(e);
    const cellLine = (cell) => `${CELL_LINES[cell][cells[cell]]}${changes[cell] > 1 ? `，中間換過 ${changes[cell]} 次` : ''}`;
    const dongHappy = cells.share !== 'revenue' && cells.wage !== 'ship' && cells.roster !== 'all' && !heldFrom(e, DONG);
    return {
      extra: [
        ...['wage', 'recon', 'south', 'temp', 'roster', 'share', 'lend'].map(cellLine),
        ...held.map(c => `#${c.no} ${c.title} 還在等他們家自己講好`),
      ],
      traits: [
        ...(dongHappy ? [{ title: '家族和諧大使（中部分會）', text: '件數、名冊、支援費，國棟三件都沒話說' }] : []),
        ...(Object.values(changes).some(n => n > 1) ? [{ title: '重工', text: '同一個地方改過去又改回來' }] : []),
      ],
      peers: [
        ...familySays(e, cells),
        ...nextMorning(e),
        { who: 'IT 經理', text: '合約是跟總公司簽的，系統是給三間廠用的。這兩句話都對，所以才難。' },
      ],
      dropped: droppedIssues(e),
      closing: { text: '如果需求方一定會有人不滿意時要怎麼辦？', href: 'se.html#station-3' },
    };
  }

  const ERA_PICK = { hybrid: ['miss', 'annoy', 'stuck'], speedrun: ['annoy', 'stuck', 'miss'] };
  const TRIAL_AT = 15;   // 單卡試玩時那則訊息幾分鐘到（09:15，早會剛散）
  function make(mode, carry = {}) {
    const forEra = (card) => Sandbox.forEra(card, mode, ERA_PICK);
    const transfer = forEra(transferCard(mode));
    // 單卡試玩（carry.only）這一關自己裁：小卡只留它那一則訊息，早會一散就到；第一階段四張都留著，小卡上線要改它們的線上畫面。
    // 試玩 #605 或其他劇本卡：小卡的訊息都不來
    const only = SOURCES.find(src => src.cardSpec.id === carry.only);
    const cards = [MOTHER, ...PHASE1.map((spec) => phase1Card(spec, 0)), ...(only ? [] : [transfer])];
    if (carry.only && !only && !cards.some(c => c.id === carry.only)) throw new Error(`這一關沒有這張卡：${carry.only}`);
    const sources = (only ? [{ ...only, at: TRIAL_AT, afterCard: null }] : carry.only ? [] : SOURCES).map(src => ({ ...src, cardSpec: forEra(src.cardSpec) }));
    return {
      ...(carry.only && { trial: carry.only }),
      name: '清官難斷家務事', issueBase: 599, mainCard: 'transfer', pickCards: true, modules: MODULES,
      brief: '三益成衣的系統第二階段。三間廠是堂兄弟姊妹，每個人都說好。',
      unlabeled: { note: PAN_NOTE, noteFrom: PAN, noteHand: 'pan', devices: { phone: 71, tablet: 100 } },
      meetings: [MORNING],
      cards,
      sources,
      ...(Sandbox.AI[mode] ? { ai: { ...Sandbox.AI[mode], notes: carry.notes || {} } } : {}),
      home: Sandbox.HOME,
      afterWork: AFTER_WORK,
      talks: { pan: PAN_TALK },
      on: {
        // 第一階段的四張一到就是已完成（小潘做的）；交接文件跟著母議題一起出現
        // 早會一散怡君就把玩家加進客戶的群組；#605 開好了她在群組裡標玩家（不另外私訊）
        'meeting:end': (e) => e.groupHistory(GROUP, groupTalk(mode, e.player.name)),
        'card:arrived': (e, card) => {
          if (card.id === 'transfer') e.addDoc({ id: 'transfer:mention', title: GROUP, from: SA, group: GROUP, module: null, origin: 'line', kind: 'chat', cardId: card.id,
            text: `@${e.player.name} 內部轉單調貨已經開卡`, sentences: [], subtasks: [] });
          if (DONE_IDS.has(card.id)) card.archive();   // 兩週前就驗過了：紀錄不掛今天的時間
          if (card.id === 'erp') e.addDoc({ id: 'handover', title: '三益_交接.md', from: PAN, module: null, origin: 'paper', kind: 'file', text: HANDOVER, sentences: [], subtasks: [] });
        },
        'card:closed': onClosed,
      },
      report,
      hints: [],
    };
  }

  const Family = { cellsOf, START, EFFECTS, BOTH, nextMorning, phase1Screens };
  Sandbox.add('family', make);
  if (typeof module !== 'undefined') module.exports = { Family };
  else root.Family = Family;
})(typeof window !== 'undefined' ? window : globalThis);
