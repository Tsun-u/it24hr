// tests/office-family.test.js（node --test）：正式上班第四關「清官難斷家務事」
const test = require('node:test');
const assert = require('node:assert');
const { C, Engine, Sandbox, at, tickTo, right, doAll, shipped } = require('./scenery-helpers.js');
const { Family } = require('../sandbox-family.js');
const Works = require('../works.js');
const HAN = '三益 總經理 承翰', YING = '三益 行政 承穎', DONG = '三益 中部廠 國棟', HUI = '三益 南部廠 惠姐', PAN = '同事 小潘';
const play = (mode = 'legacy') => new Engine(Sandbox.make('family', mode), { name: '測試', title: '工程師' });
const cells = (e, opts) => Family.cellsOf(e, opts).cells;
const from = (e, who, origin) => e.docs.filter(d => d.from === who && d.origin === origin && d.kind === 'chat' && !d.group).map(d => d.text);
// 開一張小卡：等它的訊息到、（要的話先追問）、自己開卡
function open(e, id, { ask = false } = {}) {
  const src = e.script.sources.find(s => s.id === `${id}_msg`);
  tickTo(e, C.DAY_START_MIN + src.at + 1);
  if (ask) e.replyTo(`${id}_msg`, [0]);
  return e.openCardFrom(`${id}_msg`, { assignee: 'me' });
}
// 兩邊都接受的版本：前端程式第 1 題選第四個選項
const both = { ui_design: [Family.BOTH] };
// 檢閱全部抓對：要抓的區塊／行都標上正確原因
const marksOf = (q) => (q.kind === 'spot' ? q.spots.filter(s => !s.trap).map(s => ({ key: s.region, reason: s.reason })) : q.lines.filter(l => l.issue).map(l => ({ key: l.n, reason: l.issue })));
const reviewed = (work) => (e, card) => ({ marks: marksOf(card.subtasks.find(s => s.work === work).question), lgtm: false, hintsUsed: 0 });

test('開場：第一階段四張是小潘做好的已完成，內部轉單與調貨是 #605；便條和交接文件是小潘留的', () => {
  const e = play(); tickTo(e, at(10, 15));
  assert.deepStrictEqual(e.board.cards.map(c => [c.no, c.id, c.status === 'archived']),
    [[600, 'erp', false], [601, 'count', true], [602, 'roster', true], [603, 'share', true], [604, 'payroll', true], [605, 'transfer', false]]);
  assert.ok(['count', 'roster', 'share', 'payroll'].every(id => e.board.get(id).assignee === PAN));
  const note = e.papers.find(p => p.id === 'note');
  assert.strictEqual(note.text, '看文件^_^y\n\n小潘'); assert.strictEqual(note.from, PAN);
  const handover = e.docs.find(d => d.id === 'handover').text;
  assert.match(handover, /^我帶老婆和小孩去沖繩渡假了。.*黑糖.*苦瓜/s); assert.match(handover, /我放兩個禮拜。不要打給我。/);
  assert.deepStrictEqual(cells(e), Family.START);
});

for (const mode of ['legacy', 'hybrid', 'speedrun']) {
  test(`#605 內部轉單與調貨（${mode}）：照正解做完、交 QC 結案，母議題跟著結案`, () => {
    const e = play(mode); tickTo(e, at(10, 15));
    assert.strictEqual(shipped(e, 'transfer', { review_front: reviewed('review_front'), review_back: reviewed('review_back') }).status, 'archived');
    assert.strictEqual(e.board.get('erp').status, 'archived');
    assert.deepStrictEqual(e.cardOutcomes(e.board.get('transfer')), [], '記帳簿的毛病都挑出來改掉了');
  });
  test(`#605（${mode}）：沒檢閱就照搬，記帳簿那一版的毛病原樣上線`, () => {
    const e = play(mode); tickTo(e, at(10, 15));
    doAll(e, 'transfer');
    const kept = { legacy: [1, 0, 1, 1], hybrid: [0, 0, 2, 0], speedrun: [0, 1, 0, 2, 1] }[mode];
    assert.deepStrictEqual(e.board.get('transfer').picks.ui_design, kept);
  });
}

test('小卡照字面做：國棟的件數照車縫上線，工資和對帳一起變成車縫，承穎幾分鐘後來信', () => {
  const e = play(); open(e, 'count_sew');
  assert.strictEqual(shipped(e, 'count_sew').status, 'archived');
  assert.strictEqual(cells(e).wage, 'sew'); assert.strictEqual(cells(e).recon, 'sew');
  tickTo(e, e.clock.minute + 6);
  assert.match(from(e, YING, 'mail').join(), /中部的計件數怎麼變成車縫產出了/);
});

test('追問了原因才看得到兩邊都接受的版本；做了它對帳不動、沒有人來問，承穎那封信也不來', () => {
  const e = play();
  const plain = open(e, 'count_sew');
  const q = plain.subtasks.find(s => s.work === 'ui_design').question;
  assert.deepStrictEqual(require('../works.js').hiddenOptions(q.items[0], plain.picks || {}), [Family.BOTH], '沒追問看不到');
  const e2 = play(); const card = open(e2, 'count_sew', { ask: true });
  assert.deepStrictEqual(require('../works.js').hiddenOptions(q.items[0], card.picks), []);
  assert.strictEqual(shipped(e2, 'count_sew', both).status, 'archived');
  assert.deepStrictEqual([cells(e2).wage, cells(e2).recon], ['sew', 'ship']);
  tickTo(e2, at(14, 0));
  assert.deepStrictEqual(from(e2, YING, 'mail'), []);
  assert.ok(!e2.docs.some(d => d.id === 'count_ship_msg'), '對帳還是出貨，她不用寫信');
});

test('後上線的蓋掉先上線的：承穎的信換成「改回出貨」；照做之後工資變回出貨，國棟來問；結算卡寫換過兩次', () => {
  const e = play(); open(e, 'count_sew'); shipped(e, 'count_sew');
  tickTo(e, at(13, 31));
  assert.match(e.docs.find(d => d.id === 'count_ship_msg').text, /請改回出貨/);
  e.openCardFrom('count_ship_msg', { assignee: 'me' }); shipped(e, 'count_ship');
  assert.deepStrictEqual([cells(e).wage, cells(e).recon], ['ship', 'ship']);
  tickTo(e, e.clock.minute + 6);
  assert.match(from(e, DONG, 'line').join(), /怎麼又跳回出貨數了/);
  const report = e.script.report(e);
  assert.ok(report.extra.some(l => /工資照出貨算.*中間換過 2 次/.test(l)), report.extra.join('\n'));
  assert.ok(report.traits.some(t => t.title === '重工'));
});

test('沒人動過的時候承穎的信是「請不要改」；照做也不算蓋，沒有人來問', () => {
  const e = play(); tickTo(e, at(13, 31));
  assert.match(e.docs.find(d => d.id === 'count_ship_msg').text, /這張請不要改/);
  e.openCardFrom('count_ship_msg', { assignee: 'me' }); shipped(e, 'count_ship');
  tickTo(e, e.clock.minute + 6);
  assert.deepStrictEqual(from(e, DONG, 'line'), []);
});

test('退回去請他們自己講好：國棟的卡掛著、他知道你講出去了；承穎的卡她說三間都一樣、照樣還回來；結算卡寫還在等', () => {
  const e = play(); open(e, 'count_sew');
  e.rejectToSA('count_sew', [[0]]); tickTo(e, e.clock.minute + C.SA_RECHECK_MIN + 6);
  const card = e.board.get('count_sew');
  assert.strictEqual(card.held, 'held'); assert.strictEqual(card.status, 'rejected_to_sa');
  assert.deepStrictEqual(from(e, DONG, 'line'), ['你怎麼跟總公司講了？']);
  assert.strictEqual(cells(e).wage, 'ship', '線上的東西沒變');
  tickTo(e, at(13, 31)); e.openCardFrom('count_ship_msg', { assignee: 'me' });
  e.rejectToSA('count_ship', [[0]]); tickTo(e, e.clock.minute + C.SA_RECHECK_MIN + 1);
  assert.notStrictEqual(e.board.get('count_ship').status, 'rejected_to_sa');
  const report = e.script.report(e);
  assert.ok(report.extra.some(l => /#606 件數照車縫產出算 還在等他們家自己講好/.test(l)), report.extra.join('\n'));
  assert.match(report.peers.find(p => p.who === DONG).text, /早知道不要私下跟你講/);
});

test('借人代做三張互相蓋：承翰的上線承穎和惠姐都來；承穎的蓋上去，惠姐說一筆都登不進去', () => {
  const e = play(); open(e, 'lend_open'); shipped(e, 'lend_open');
  assert.strictEqual(cells(e).lend, 'open');
  tickTo(e, e.clock.minute + 8);
  assert.match(from(e, YING, 'line').join(), /我哥真的叫你做上去了/);
  assert.match(from(e, HUI, 'line').join(), /以後不借了/);
  open(e, 'lend_insured'); shipped(e, 'lend_insured');
  assert.strictEqual(cells(e).lend, 'insured');
  tickTo(e, e.clock.minute + 6);
  assert.match(from(e, HUI, 'line').join(), /一筆都登不進去/);
});

test('三組都談成兩邊都接受：國棟沒話說；借人的事沒進系統，惠姐還是擔心、大房還是有一句', () => {
  const e = play();
  for (const id of ['count_sew', 'roster_month', 'share_usage', 'roster_insured', 'count_month']) { open(e, id, { ask: true }); shipped(e, id, both); }
  assert.deepStrictEqual(cells(e), { recon: 'ship', wage: 'sew', south: 'two', temp: 'roll', roster: 'split', share: 'mixed', lend: 'none' });
  const report = e.script.report(e); const says = (who) => report.peers.find(p => p.who === who).text;
  assert.match(says(DONG), /可以啦，謝謝。/);
  assert.match(says(HUI), /總經理現在連借人的事都盯上了/);
  assert.match(says(HAN), /一半的事要打電話去問/);
  assert.ok(report.traits.some(t => /家族和諧大使/.test(t.title)));
});

test('下班時還在交 QC、驗得過的小卡，結算時算上線', () => {
  const e = play(); open(e, 'count_sew'); doAll(e, 'count_sew'); e.submit('count_sew');
  assert.strictEqual(cells(e).wage, 'ship');
  assert.strictEqual(cells(e, { pending: true }).wage, 'sew');
});

test('LIME 小潘：他在放假，四句講完就不回了', () => {
  const e = play(); tickTo(e, at(10, 15)); const backs = [];
  for (let i = 0; i < 5; i++) {
    const [opt] = e.contactOptions(PAN); if (!opt) break;
    e.talk(opt.talkId, opt.i); tickTo(e, e.clock.minute + 41);
    backs.push(e.docs.filter(d => d.from === PAN && d.kind === 'chat').at(-1).text);
  }
  assert.strictEqual(backs.length, 4);
  assert.strictEqual(backs[0], '加油啊，家族和諧大使。'); assert.match(backs[3], /三益家的阿媽/);
});

test('結算卡最後一行連到認識軟體工程第 3 站', () => {
  const e = play(); tickTo(e, at(10, 15));
  assert.deepStrictEqual(e.report({}).closing, { text: '如果需求方一定會有人不滿意時要怎麼辦？', href: 'se.html#station-3' });
});

test('來講過卻沒做的小卡：到家後主任各傳一句；沒來講過的、已經上線的不傳', () => {
  const e = play(); open(e, 'count_sew'); shipped(e, 'count_sew');
  tickTo(e, at(15, 5));
  e.leave(); tickTo(e, e.clock.minute + 90);
  const dong = from(e, DONG, 'line').join('\n'), hui = from(e, HUI, 'line').join('\n');
  assert.match(dong, /反正每年都是我們攤最多/); assert.match(dong, /到時候勞動部來問/);
  assert.doesNotMatch(dong, /所以還是照出貨算喔/, '件數照車縫已經上線');
  assert.match(hui, /我晚上回家再慢慢打/); assert.match(hui, /沒關係，我再想辦法/);
  assert.doesNotMatch(from(e, YING, 'line').join(), /勞檢問起來/, '借人那幾張還沒來');
});

test('退回去掛著的小卡不算沒做，主任到家後不再多傳一句', () => {
  const e = play(); open(e, 'share_usage');
  e.rejectToSA('share_usage', [[0]]); tickTo(e, e.clock.minute + C.SA_RECHECK_MIN + 1);
  e.leave(); tickTo(e, e.clock.minute + 90);
  assert.doesNotMatch(from(e, DONG, 'line').join(), /反正每年都是我們攤最多/);
});

test('隔天早上：承穎的信沒處理她來追；承翰問借人那頁排進去了沒', () => {
  const e = play(); open(e, 'count_sew'); shipped(e, 'count_sew');
  tickTo(e, at(16, 5));
  const morning = Family.nextMorning(e);
  assert.deepStrictEqual(morning.map(m => m.who), [`${YING}（隔天早上來信）`, `${HAN}（隔天早上來信）`]);
  assert.match(morning[0].text, /對帳件數還是車縫產出/); assert.strictEqual(morning[1].text, '那個功能有排進去嗎？');
  assert.ok(e.script.report(e).peers.some(p => p.who === `${YING}（隔天早上來信）`));
});

test('隔天早上：下班前還在交 QC 的卡補驗後才蓋掉，被蓋的人隔天才來問', () => {
  const e = play(); open(e, 'count_sew'); doAll(e, 'count_sew'); e.submit('count_sew');
  const morning = Family.nextMorning(e);
  assert.deepStrictEqual(morning.map(m => m.who), [`${YING}（隔天早上來信）`]);
  assert.match(morning[0].text, /中部的計件數怎麼變成車縫產出了/);
});

test('隔天早上：借人那頁被加保那一格蓋掉，承翰來信說一筆登記都沒有', () => {
  const e = play(); open(e, 'lend_open'); shipped(e, 'lend_open'); open(e, 'lend_insured'); shipped(e, 'lend_insured');
  const morning = Family.nextMorning(e);
  assert.deepStrictEqual(morning.map(m => m.text), ['廠間支援那頁從昨天到現在一筆登記都沒有，是不是哪裡卡住了？']);
});

test('第一階段四張卡打得開線上的畫面；小卡上線後被換掉的那幾格跟著變', () => {
  const Screen = require('../screen.js');
  const e = play(); tickTo(e, at(10, 15));
  const page = (id) => Screen.model(e.board.get(id));
  for (const id of ['count', 'roster', 'share', 'payroll']) assert.ok(page(id).built && page(id).rows.length >= 3, id);
  assert.ok(page('count').fields.includes('對帳件數'));
  open(e, 'count_sew', { ask: true }); shipped(e, 'count_sew', both);
  assert.deepStrictEqual(page('count').fields.slice(-3), ['對帳件數（出貨）', '工資計件數（車縫）', '重工']);
  assert.deepStrictEqual(page('count').rows[0].slice(-3), ['990', '1,010', '2']);
  assert.ok(page('payroll').fields.includes('計件數（車縫）'));
  open(e, 'roster_month'); shipped(e, 'roster_month');
  assert.match(page('payroll').rows[2].join('｜'), /臨時工 14 人.*已報總額 86,400.*無法核對/);
});

test('早會後被加進客戶的群組：往上捲看得到檢討的對話、不跳通知；最後是怡君加人、系統訊息、#605 開好後她標玩家', () => {
  const GROUP = '三益系統討論群組';
  const e = play('speedrun'); const noticed = []; e.on('doc:arrived', (d) => noticed.push(d.id));
  tickTo(e, at(9, 9)); assert.ok(!e.docs.some(d => d.group === GROUP), '早會還沒散');
  tickTo(e, at(9, 15));
  const talk = e.chatLog(e.docs.filter(d => d.group === GROUP)).map(x => x.msg);
  assert.deepStrictEqual(talk.map(m => m.kind), ['chat', 'chat', 'sticker', ...Array(7).fill('chat'), 'system', 'chat']);
  assert.deepStrictEqual([talk[2].from, talk[2].sticker], ['三益 南部廠 惠姐', 'thumb'], '惠姐在群組裡回的是讚貼圖');
  assert.match(talk[4].text, /有些資料根本輸入不進去/);
  assert.deepStrictEqual([talk[9].from, talk[9].text], ['SA 怡君', '第二階段會由我們另外一位 IT 負責開發，我加他進群組。']);
  assert.strictEqual(talk[10].text, '測試已加入');
  assert.deepStrictEqual([talk[11].from, talk[11].text, talk[11].cardId], ['SA 怡君', '@測試 內部轉單調貨已經開卡', 'transfer']);
  assert.deepStrictEqual(noticed.filter(id => id.startsWith(GROUP) || id.startsWith('transfer')), ['transfer:mention'], '舊對話不跳通知，#605 也不另外私訊');
  assert.strictEqual(e.script.meetings.length, 1, '只剩早會');
  assert.strictEqual(e.board.get('transfer').no, 605);
});

test('檢閱前端要抓的每一塊，畫面上都有東西可以點（表單欄位或另外畫的那幾塊）', () => {
  for (const mode of ['legacy', 'hybrid', 'speedrun']) {
    const e = play(mode); tickTo(e, at(10, 15));
    const card = e.board.get('transfer'), q = card.subtasks.find(s => s.work === 'review_front').question;
    const clickable = new Set([...card.screen.fields, ...q.decor.map(d => d.region)]);
    for (const spot of q.spots.filter(s => !s.trap)) assert.ok(clickable.has(spot.region), `${mode}：${spot.region}`);
  }
});

test('開卡表單的影響範圍是這一關的四個模組；借人代做不屬於哪一個，選什麼都不算錯', () => {
  const { gradeDraft } = require('../sources.js');
  const e = play(); const src = (id) => e.script.sources.find(s => s.id === `${id}_msg`);
  assert.deepStrictEqual(Object.values(e.script.modules), ['件數回報', '人員名冊與出勤', '共用支援費分攤', '工資結算']);
  assert.deepStrictEqual(['count_sew', 'roster_month', 'share_usage', 'lend_open'].map(id => src(id).module), ['count', 'roster', 'share', null]);
  const draft = (module) => ({ module, sentences: [0], attach: true });
  assert.ok(!gradeDraft(src('count_sew'), draft('count')).missing.includes('module'));
  assert.ok(gradeDraft(src('count_sew'), draft('payroll')).missing.includes('module'));
  assert.ok(!gradeDraft(src('lend_open'), draft('')).missing.includes('module'));
  assert.ok(!gradeDraft(src('lend_open'), draft('count')).missing.includes('module'));
});

test('隔天早上：借人那頁已經照惠姐的版本上線，承翰當天就來信了，隔天不再問排進去了沒', () => {
  const e = play(); open(e, 'lend_quiet'); shipped(e, 'lend_quiet');
  assert.deepStrictEqual(Family.nextMorning(e), []);
});

test('hybrid、speedrun 每個有錯法可選的題和欄位都有 AI 錯法；檢閱題的陷阱都有 AI 會給的理由', () => {
  const missing = []; let total = 0;
  const hasWrong = (options, answer) => (options || []).some((_, i) => ![].concat(answer).includes(i));
  for (const mode of ['hybrid', 'speedrun']) {
    const script = Sandbox.make('family', mode);
    for (const card of [...script.cards, ...script.sources.map(s => s.cardSpec).filter(Boolean)]) for (const s of card.subtasks || []) {
      const q = s.question || {};
      for (const item of q.items || []) {
        if (item.type === 'hours') { total++; if (!item.ai) missing.push(`${mode} ${card.id} 估時`); continue; }
        if (item.free || !hasWrong(item.options, item.answer)) continue;
        total++; if (!item.ai) missing.push(`${mode} ${card.id} ${s.work}：${item.text}`);
      }
      for (const f of q.functions || []) for (const [key, field] of Object.entries(f.fields || {})) {
        if (!hasWrong(field.options, field.answer)) continue;
        total++; if (!field.ai) missing.push(`${mode} ${card.id} ${s.work} ${f.name}.${key}`);
      }
      const reasons = new Set((q.reasons || []).map(r => r.id));
      for (const t of [...(q.spots || []).filter(x => x.trap), ...(q.lines || []).filter(x => x.nit)]) {
        total++; if (!reasons.has(t.aiReason)) missing.push(`${mode} ${card.id} ${s.work} 陷阱「${t.text || t.code}」`);
      }
    }
  }
  assert.ok(total > 120, `只走到 ${total} 個`); assert.deepStrictEqual(missing, []);
});

test('小卡交給 Claire：追問過，退回時可以叫它改成兩邊都接受的版本；沒追問只有照字面那句', () => {
  const revise = (ask) => {
    const e = play('speedrun'); open(e, 'count_sew', { ask });
    const job = e.delegate('count_sew', 'ui_design', 'Essay'); e.tick(30 * C.MS_PER_GAME_MIN);
    const card = e.board.get('count_sew');
    const fixes = Works.aiSpots(card.subtasks.find(s => s.work === 'ui_design').question, job.answers, e.aiCtx(card))[0].fixes;
    const both = fixes.findIndex(f => f.pick === Family.BOTH);
    const r = e.reviseAi('count_sew', 'ui_design', job.id, job.answers, [{ key: 'i0', fix: both < 0 ? null : both }]); e.tick(30 * C.MS_PER_GAME_MIN);
    return { both, answer: r.job.answers[0], same: fixes.filter(f => f.pick === job.answers[0]).length };
  };
  assert.deepStrictEqual([revise(false).both, revise(false).same], [-1, 0], '沒追問：沒有那一句；跟它已經填的一樣的那句也不列');
  assert.strictEqual(revise(true).answer, Family.BOTH);
});

test('單卡試玩：小卡只來它那一則訊息（09:15），做完上線照樣改到第一階段的線上畫面；#605 照各關共用的裁法', () => {
  const { cardsOf } = require('../card-links.js');
  const listed = cardsOf(Sandbox.make('family', 'legacy')).map(c => c.id);
  assert.deepStrictEqual(listed.slice(0, 6), ['erp', 'count', 'roster', 'share', 'payroll', 'transfer']);
  assert.strictEqual(listed.length, 16, '十張小卡各列一次');
  const script = Sandbox.make('family', 'speedrun', { only: 'count_sew' });
  assert.strictEqual(script.trial, 'count_sew');
  const e = new Engine(script, { name: '測試', title: '工程師' }); tickTo(e, at(10, 6));
  assert.deepStrictEqual(e.docs.filter(d => d.from === DONG && !d.group).map(d => d.id), ['count_sew_msg']);
  assert.ok(!e.board.get('transfer'));
  e.openCardFrom('count_sew_msg', { assignee: 'me' }); shipped(e, 'count_sew');
  assert.strictEqual(cells(e).wage, 'sew');
  tickTo(e, at(19, 0));
  assert.deepStrictEqual(e.docs.filter(d => [HUI, HAN].includes(d.from) && !d.group).map(d => d.id), [], '其他主任的訊息不來');
  const main = Sandbox.make('family', 'legacy', { only: 'transfer' });
  assert.deepStrictEqual([main.trial, main.cards.map(c => c.id), main.sources.length], ['transfer', ['erp', 'count', 'roster', 'share', 'payroll', 'transfer'], 0]);
});

test('還沒交 QC 的小卡結算時不算上線；需求單位收回的小卡不擋母議題結案；從訊息開的卡算自己開的', () => {
  const e = play(); open(e, 'count_sew'); doAll(e, 'count_sew'); tickTo(e, at(18, 0));
  assert.strictEqual(e.stats.selfOpened, 1);
  assert.strictEqual(cells(e, { pending: true }).wage, Family.START.wage, '做完沒交 QC');
  e.submit('count_sew'); assert.strictEqual(cells(e, { pending: true }).wage, 'sew');
  const w = play(); open(w, 'lend_insured'); w.rejectToSA('lend_insured', [[0]]); tickTo(w, w.clock.minute + C.SA_RECHECK_MIN + 2);
  assert.strictEqual(w.board.get('lend_insured').held, 'withdrawn');
  // 信來的需求怡君已經開成卡了：它們沒結案，母議題就不會跟著結案
  shipped(w, 'transfer', { review_front: reviewed('review_front'), review_back: reviewed('review_back') });
  assert.notStrictEqual(w.board.get('erp').status, 'archived');
  for (const c of w.board.cards.filter(c => c.parent === 'erp' && c.status !== 'archived' && !c.held)) shipped(w, c.id);
  tickTo(w, w.clock.minute + C.QC_HOME_TURNAROUND_MIN);   // 最後一張交出去時阿姿已經回家了，驗得比較慢
  assert.strictEqual(w.board.get('erp').status, 'archived');
  assert.throws(() => Sandbox.make('family', 'legacy', { only: 'nope' }), /沒有這張卡/);
});

test('被你放棄的議題：沒交出去的卡和沒開卡的訊息列出來；交出去的、掛著的不列', () => {
  const e = play(); tickTo(e, at(10, 15));
  const opened = open(e, 'count_sew'); tickTo(e, at(15, 0));
  const untouched = e.report(); const dropped = untouched.dropped;
  assert.ok(!untouched.tally.some(t => /跳過的文件/.test(t.text)) && !untouched.traits.some(t => t.title === '測試') && !untouched.peers.some(p => /^(SA|QC|同事) /.test(p.who)), '#605 沒動：不列針對它的行');
  assert.ok(dropped.includes('#605 內部轉單與調貨') && dropped.includes(`#${opened.no} ${opened.title}`));
  assert.ok(!dropped.some(t => /^#600 /.test(t)), '母議題不算');
  assert.deepStrictEqual(dropped.filter(t => !/^#/.test(t)).map(t => /^另外 [1-9]\d* 則需求沒開卡$/.test(t)), [true], '沒開卡的訊息收成一行，只寫則數');
  const done = play(); tickTo(done, at(10, 15));
  shipped(done, 'transfer', { review_front: reviewed('review_front'), review_back: reviewed('review_back') });
  assert.ok(!(done.report().dropped || []).some(t => /^#605 /.test(t)));
  assert.ok(done.report().traits.some(t => t.title === '測試') && done.report().peers.some(p => p.who === 'QC 阿姿'), '做了就照常列');
});

test('小卡的前端程式沒做：那一格是空白的文字框，不跳紅字，用的人也不會為它抱怨', () => {
  const Screen = require('../screen.js');
  const e = play(); tickTo(e, at(10, 15));
  const card = open(e, 'count_sew'); const sub = (w) => card.subtasks.find(s => s.work === w);
  e.doWork(card.id, 'code', right(sub('code').question, card.picks));
  assert.deepStrictEqual(Screen.model(card).fieldLooks['對帳件數'], { look: 'free', text: '' });
  assert.ok(!e.cardOutcomes(card).some(o => o.kind === 'annoy'));
});

test('對外的信由怡君接洽：玩家是副本，卡是她開的；在信上追問是問她，一小時後補在卡上、LIME 說一聲', () => {
  const e = play(); tickTo(e, at(16, 5));
  const mail = e.docs.find(d => d.id === 'lend_open_msg'); const card = e.board.get('lend_open');
  assert.ok(card && card.from === 'SA 怡君' && card.assignee === '測試' && mail.carded, '信一到卡就開好了');
  assert.match(mail.text, /^怡君你好：/);
  assert.deepStrictEqual(e.mailThread(mail).map(m => [m.who, m.to]), [['SA 怡君', HAN], ['SA 怡君', '測試']]);
  assert.strictEqual(e.mailThread(mail)[1].text, `已開卡，#${card.no}，有疑問找我討論。`);
  assert.ok(!e.docs.some(d => d.id === 'lend_open:handover'), '信上說過了，LIME 不再說一次');
  assert.strictEqual(e.openCardFrom('lend_open_msg', { assignee: 'me' }), null, '玩家不用也不能再開一次');
  // LIME 來的照舊：沒有人替玩家開卡
  assert.ok(e.docs.find(d => d.id === 'count_sew_msg') && !e.board.get('count_sew'));
  e.replyTo('lend_open_msg', [0]); tickTo(e, e.clock.minute + 5);
  assert.ok(!e.docs.some(d => d.from === HAN && d.id.startsWith('lend_open_msg:re')), '需求單位不會直接回玩家');
  assert.ok(!/承翰：/.test(card.body));
  tickTo(e, e.clock.minute + C.SA_RECHECK_MIN);
  assert.match(card.body, /・承翰：對啊。南部缺工/); assert.deepStrictEqual(card.picks.reply, [0]);
  const told = e.docs.find(d => d.id === 'lend_open_msg:sa-asked');
  assert.ok(told.from === 'SA 怡君' && told.origin === 'line'); assert.match(told.text, /問到了，承翰：.*已經加在卡上。$/);
});

test('怡君開的卡也能從卡上退回 SA 追問：問到的跟在信上問一樣，兩邊都接受的做法跟著出現；問過了再問她說卡上有寫', () => {
  const e = play(); const src = e.script.sources.find(s => s.id === 'roster_daily_msg');
  tickTo(e, C.DAY_START_MIN + src.at + 1);
  const card = e.board.get('roster_daily'); const ask = card.saChecks[0].options.findIndex(o => /^請窗口幫忙問/.test(o.text));
  const item = card.subtasks.find(s => s.work === 'ui_design').question.items[0];
  assert.deepStrictEqual(Works.hiddenOptions(item, card.picks || {}), [Family.BOTH], '還沒問：看不到兩邊都接受的做法');
  e.rejectToSA('roster_daily', [[ask]]); tickTo(e, e.clock.minute + C.SA_RECHECK_MIN + 1);
  assert.strictEqual(card.status, 'new'); assert.match(card.body, /・承穎：對，到職當天就要保/);
  assert.deepStrictEqual(Works.hiddenOptions(item, card.picks), []);
  e.replyTo('roster_daily_msg', [0]); const body = card.body; tickTo(e, e.clock.minute + C.SA_RECHECK_MIN + 1);
  assert.strictEqual(card.body, body, '卡上已經有了，不會再補一次');
});
