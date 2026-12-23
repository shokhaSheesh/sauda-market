// @ts-nocheck — logic ported verbatim from prototype/js/loyalty.js; typed progressively.
import { SM } from './sm';
import { history } from './history';

/* Sauda Market — уровни, кешбек и баллы «Sauda Club».
   Уровень — по закупкам за месяц (доставленные заказы). Кешбек с каждого доставленного заказа — процент уровня.
   Тратится при удалённой оплате Kaspi: в корзине или при оплате счёта, до SM.CB.cap % платежа.
   Баллы: 1 балл за каждые SM.CB.per ₸ закупок — на билеты розыгрышей (sm/raffles.ts). */
const L = SM.L;
const TL = (...a) => SM.TL(...a);
const ME = () => SM.D.me.shop;

/* ---------- уровни: начальные значения, админ меняет их в /admin/loyalty (SM.S.club) ----------
   more — преимущества, которые вписывает админ; строки про кешбек и баллы собираются из полей (SM.perksOf). */
const LEVELS0 = [
  { id: 'bronze', from: 0, earn: 1, mk: 1, c1: '#8E4F22', c2: '#D08A4E', ic: 'award', n: { ru: 'Бронза', kk: 'Қола', en: 'Bronze' }, more: [] },
  { id: 'silver', from: 500000, earn: 1.5, mk: 1, c1: '#566876', c2: '#A3B2BD', ic: 'award', n: { ru: 'Серебро', kk: 'Күміс', en: 'Silver' },
    more: [{ ru: 'Ранний доступ к акциям', kk: 'Акцияларға ерте қолжетімділік', en: 'Early access to promotions' }, { ru: 'Поддержка в WhatsApp 24/7', kk: 'WhatsApp-та 24/7 қолдау', en: '24/7 WhatsApp support' }] },
  { id: 'gold', from: 2000000, earn: 3, mk: 1.5, c1: '#A06E00', c2: '#F2C230', ic: 'crown', n: { ru: 'Золото', kk: 'Алтын', en: 'Gold' }, more: [{ ru: 'Персональный агент Sauda', kk: 'Sauda жеке агенті', en: 'Personal Sauda agent' }] },
  { id: 'platinum', from: 3000000, earn: 5, mk: 2, c1: '#17303C', c2: '#5D7A8A', ic: 'gem', n: { ru: 'Платина', kk: 'Платина', en: 'Platinum' }, more: [{ ru: 'Закрытые акции заводов', kk: 'Зауыттардың жабық акциялары', en: 'Private factory deals' }] }
];
Object.defineProperty(SM, 'LEVELS', { get: () => LEVELS0.map(lv => ({ ...lv, ...((SM.S.club.levels || []).find(x => x.id === lv.id) || {}) })) });
/* cap — сколько процентов платежа через Kaspi можно оплатить кешбеком; per — за сколько ₸ даётся 1 балл */
SM.CB = { get cap() { return SM.S.club.cap ?? 20; }, get per() { return SM.S.club.per ?? 1000; } };
const dec = n => String(n).replace('.', L(',', ',', '.'));
SM.perksOf = lv => [
  TL(() => L(`Кешбек ${dec(lv.earn)}% с каждого заказа`, `Әр тапсырыстан ${dec(lv.earn)}% кешбэк`, `${dec(lv.earn)}% cashback on every order`)),
  TL(() => lv.mk > 1 ? L(`Баллы и награды за задания ×${dec(lv.mk)}`, `Ұпайлар мен тапсырма сыйақысы ×${dec(lv.mk)}`, `Points and mission rewards ×${dec(lv.mk)}`) : L('Баллы на розыгрыши', 'Ұтыстарға ұпайлар', 'Points for prize draws')),
  ...lv.more
];

/* ---------- закупки за месяц, кешбек и баллы: считаются из доставленных заказов ----------
   Программа работает с LOY_START. Демо-заказы посчитаны один раз по начальным уровням (base), поэтому правки админа не меняют прошлое.
   Каждая доставка в демо записывается в SM.S.loy: {orderId: {shop, sum, pts, earn, tm}}. */
const LOY_START = '2026-12-01';
const lvlIn = (list, v) => list.slice().reverse().find(lv => v >= lv.from) || list[0];
const lvlByVol = v => lvlIn(SM.LEVELS, v);
const earnBy = (o, pct) => Math.round((o.total - (o.bonus || 0)) * pct / 100) + SM.promoBonus(o.items);   // уровень + бонусные акции
let base0 = null;
const base = () => {
  if (base0) return base0;
  const by = {}, orders = {}, pct = {};
  SM.D.shops.forEach(s => {
    const all = SM.D.orders.filter(o => o.shop === s.id).concat(history(s.id)).filter(o => o.date >= LOY_START && o.status !== 'cancelled');
    const done = all.filter(o => o.status === 'delivered').map(o => {
      const se = SM.D.settle0[o.id], day = SM.addDays(o.date, 2);
      const items = se && se.retSum ? o.items.map(i => (i.gift || !se.ret[i.pid] ? i : { ...i, qty: i.qty - se.ret[i.pid] })) : o.items;
      return { o: { ...o, items, total: o.total - (se ? se.retSum || 0 : 0) }, date: se || day > SM.TODAY ? SM.TODAY : day, tm: se && se.tm };
    }).sort((a, b) => a.date.localeCompare(b.date) || a.o.id.localeCompare(b.o.id));
    all.forEach(o => { pct[o.id] = lvlIn(LEVELS0, done.filter(x => x.date <= o.date && x.o.id !== o.id).reduce((t, x) => t + x.o.total, 0)).earn; });
    let vol = 0;
    by[s.id] = done.map(({ o, date, tm }) => {
      const r = { id: o.id, shop: s.id, date, tm, sum: o.total, earn: earnBy(o, pct[o.id]), pts: Math.floor(o.total / 1000 * lvlIn(LEVELS0, vol).mk) };
      vol += o.total;
      return (orders[o.id] = r);
    });
  });
  return (base0 = { by, orders, pct });
};
const loyNow = sid => Object.entries(SM.S.loy).filter(([, x]) => x.shop === sid).map(([id, x]) => ({ id, date: SM.TODAY, ...x }));
const loyAll = sid => (base().by[sid] || []).concat(loyNow(sid));
SM.vol90 = sid => loyAll(sid).reduce((t, x) => t + x.sum, 0);
SM.level = sid => lvlByVol(SM.vol90(sid || ME()));
SM.nextLevel = sid => { const l = SM.LEVELS, id = SM.level(sid).id; return l[l.findIndex(x => x.id === id) + 1] || null; };
SM.lvlName = lv => SM.tx(lv.n);
/** Points by order. Tickets are subtracted in sm/raffles.ts. */
export const ptsLog = sid => loyAll(sid);

/* ---------- кошелёк кешбека ---------- */
const add = (shop, amt, kind, ref) => { SM.S.cb.unshift({ id: 'cb' + Date.now() + Math.random().toString(36).slice(2, 5), shop, amt, kind, ref: ref || '', date: SM.TODAY, tm: SM.now() }); };
/* все движения магазина, новые сверху: {shop, amt, kind, ref, date, tm} */
SM.cbHist = sid => SM.S.cb.filter(x => x.shop === (sid || ME())).map(x => ({ date: SM.TODAY, ...x }))
  .concat((base().by[sid || ME()] || []).filter(x => x.earn).map(x => ({ id: 'b' + x.id, shop: x.shop, amt: x.earn, kind: 'order', ref: x.id, date: x.date, tm: x.tm })).reverse());
SM.cbBal = sid => Math.max(0, SM.cbHist(sid).reduce((t, x) => t + x.amt, 0));
/* начисленное за доставленный заказ, иначе ожидаемое: по проценту, с которым заказ оформили */
SM.cbEarnOf = o => { const x = SM.S.loy[o.id] || base().orders[o.id];
  return x ? x.earn : o.cbEarn != null ? o.cbEarn : o.date < LOY_START ? 0 : earnBy(o, o.earn ?? base().pct[o.id] ?? SM.level(o.shop).earn); };
SM.cbPending = sid => SM.orders().filter(o => o.shop === (sid || ME()) && !['delivered', 'cancelled'].includes(o.status)).reduce((t, o) => t + SM.cbEarnOf(o), 0);
SM.cbMax = (sum, sid) => Math.min(SM.cbBal(sid), Math.floor(sum * SM.CB.cap / 100));

/* ---------- хуки процесса (вызываются из flow.js) ---------- */
/* при оформлении: заказ запоминает процент уровня и лимит; кешбек списывается только если заказ оплачивают через Kaspi */
SM.loyOnPlace = (o, opts) => {
  o.earn = SM.level(o.shop).earn; o.cap = SM.CB.cap;
  if (o.pay !== 'kaspi') return;
  const use = Math.min((opts.cb || {})[o.dist] || 0, SM.cbMax(o.total - (o.bonus || 0), o.shop));
  if (use > 0) { o.cb = use; add(o.shop, -use, 'spend', o.id); SM.S.flags['e:cbSpend'] = Date.now(); }
};
/* при доставке: начисляем кешбек и баллы, проверяем новый уровень */
SM.loyOnDelivered = o => {
  if (SM.S.loy[o.id] || base().orders[o.id]) return;
  const before = SM.level(o.shop), earn = SM.cbEarnOf(o);
  SM.S.loy[o.id] = { shop: o.shop, sum: o.total, earn, pts: Math.floor(o.total / SM.CB.per * before.mk), tm: SM.now() };
  if (earn) { add(o.shop, earn, 'order', o.id); SM.S.flags['e:cbEarn'] = Date.now(); }
  const after = SM.level(o.shop); const mine = o.shop === ME();
  if (mine && earn) SM.notify('shop', { ic: 'coins', go: ['loyalty'], t: TL(() => L('Кешбек', 'Кешбэк', 'Cashback') + ' +' + SM.money(earn)), d: TL(() => L('за заказ', 'тапсырыс үшін', 'for order') + ' ' + o.id) });
  if (after.from > before.from) { SM.S.flags['e:levelUp'] = Date.now();
    if (mine) SM.notify('shop', { ic: 'crown', go: ['loyalty'], t: TL(() => L('Новый уровень', 'Жаңа деңгей', 'New level') + ': ' + SM.lvlName(after) + '!'), d: TL(() => SM.perksOf(after).slice(0, 2).map(p => SM.tx(p)).join(' · ')) }); }
};
/* отмена: потраченный кешбек возвращается */
SM.loyOnCancel = (o, ex) => { if (ex && ex.cb && !ex.cbBack) { ex.cbBack = 1; add(o.shop, ex.cb, 'back', o.id); } };
/* оплата счёта: часть можно оплатить кешбеком (Sauda получает всю сумму) */
SM.loyOnPaid = (dbt, amt, cb) => { if (cb > 0) { add(dbt.shop, -cb, 'spend', dbt.order); SM.S.flags['e:cbSpend'] = Date.now(); } };

/* ---------- миссии ---------- */
const myDemo = () => SM.S.orders.filter(o => o.shop === ME() && o.status !== 'cancelled');
const MISSIONS0 = [
  { id: 'ms_kaspi', cb: 1000, ic: 'card', t: { ru: 'Оплатите удалённо через Kaspi — заказ или счёт', kk: 'Kaspi арқылы қашықтан төлеңіз — тапсырыс не шот', en: 'Pay remotely via Kaspi — an order or an invoice' },
    prog: () => [myDemo().some(o => o.pay === 'kaspi') || SM.debtsOf(ME()).some(d => SM.S.paid[d.id] && d.due >= SM.TODAY) ? 1 : 0, 1] },
  { id: 'ms_chat', cb: 500, ic: 'sparkle', t: { ru: 'Сделайте заказ через ИИ-чат или голосом', kk: 'ЖИ-чат немесе дауыс арқылы тапсырыс беріңіз', en: 'Order via AI chat or voice' },
    prog: () => [myDemo().some(o => o.src === 'chat' || o.src === 'voice') ? 1 : 0, 1] },
  { id: 'ms_scan', cb: 1500, ic: 'barcode', t: { ru: 'Соберите заказ сканером штрихкодов', kk: 'Тапсырысты штрихкод сканерімен жинаңыз', en: 'Build an order with the barcode scanner' },
    prog: () => [myDemo().some(o => o.scan) ? 1 : 0, 1] },
  { id: 'ms_ref', cb: 5000, ic: 'users', t: { ru: 'Пригласите магазин-соседа', kk: 'Көрші дүкенді шақырыңыз', en: 'Invite a neighbouring shop' },
    prog: () => [(SM.S.refs || []).length ? 1 : 0, 1] }
];
/* награда и «выключено» — из админки */
Object.defineProperty(SM, 'MISSIONS', { get: () => MISSIONS0.map(m => ({ ...m, ...((SM.S.club.missions || {})[m.id] || {}) })) });
SM.missionCb = m => Math.round(m.cb * SM.level().mk);
SM.missionState = m => { const [a, b] = m.prog(); return { a, b, done: a >= b, claimed: !!SM.S.missions[m.id] }; };
SM.claimMission = id => { const m = SM.MISSIONS.find(x => x.id === id); const st = SM.missionState(m); if (m.off || !st.done || st.claimed) return 0;
  const v = SM.missionCb(m); SM.S.missions[id] = SM.now(); add(ME(), v, 'mission', id); SM.S.flags['e:mission'] = Date.now(); SM.save(); return v; };
SM.invite = () => {
  setTimeout(() => { if ((SM.S.refs || []).length) return; SM.S.refs = [{ shop: 'Минимаркет «Самал-2»', tm: SM.now() }];
    SM.notify('shop', { ic: 'users', go: ['loyalty'], t: TL(() => L('«Самал-2» зарегистрировался по вашему коду', '«Самал-2» сіздің кодыңызбен тіркелді', 'Samal-2 signed up with your code')), d: TL(() => L('заберите награду в Sauda Club', 'сыйақыны Sauda Club-тан алыңыз', 'claim your reward in Sauda Club')) });
    SM.save(); }, 2500); };


/* подписи для истории */
SM.cbKind = x => ({ order: L('Кешбек за заказ', 'Тапсырыс үшін кешбэк', 'Order cashback'), spend: L('Оплата кешбеком', 'Кешбэкпен төлем', 'Paid with cashback'), back: L('Возврат при отмене', 'Бас тартқанда қайтарылды', 'Refund on cancel'), mission: L('Награда за задание', 'Тапсырма сыйақысы', 'Mission reward') })[x.kind] || '';
SM.cbRef = x => x.kind === 'mission' ? SM.tx((SM.MISSIONS.find(m => m.id === x.ref) || { t: { ru: '', kk: '', en: '' } }).t) : x.ref;
