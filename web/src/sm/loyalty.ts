// @ts-nocheck — logic ported verbatim from prototype/js/loyalty.js; typed progressively.
import { SM } from './sm';

/* Sauda Market — рейтинг магазина и бонусы «Sauda Club».
   Живёт только в приложении магазина. Уровень — по закупкам за месяц (доставленные заказы).
   Бонусы с каждого доставленного заказа — из скидок заводов: 1% → 1,5% → 3% → 5% по уровню.
   Тратятся при удалённой оплате Kaspi — в корзине или при оплате счёта, до 20% платежа.
   Баллы: 1 балл за каждые 1 000 ₸ закупок — на билеты розыгрышей (iPhone, холодильник, сертификаты). */
const L = SM.L;
const TL = (...a) => SM.TL(...a);
const ME = () => SM.D.me.shop;

/* ---------- уровни (пороги — закупки за месяц; проценты настраивает админ) ---------- */
SM.LEVELS = [
  { id: 'bronze', from: 0, earn: 1, mk: 1, c1: '#8E4F22', c2: '#D08A4E', ic: 'award', n: { ru: 'Бронза', kk: 'Қола', en: 'Bronze' }, range: { ru: 'до 500 тыс ₸', kk: '500 мың ₸ дейін', en: 'up to ₸500K' },
    perks: [{ ru: 'Бонусы 1% с каждого заказа', kk: 'Әр тапсырыстан 1% бонус', en: '1% bonus on every order' }, { ru: 'Баллы на розыгрыши', kk: 'Ұтыстарға ұпайлар', en: 'Points for prize draws' }] },
  { id: 'silver', from: 500000, earn: 1.5, mk: 1, c1: '#566876', c2: '#A3B2BD', ic: 'award', n: { ru: 'Серебро', kk: 'Күміс', en: 'Silver' }, range: { ru: 'около 1 млн ₸', kk: 'шамамен 1 млн ₸', en: 'about ₸1M' },
    perks: [{ ru: 'Бонусы 1,5% с каждого заказа', kk: 'Әр тапсырыстан 1,5% бонус', en: '1.5% bonus on every order' }, { ru: 'Ранний доступ к акциям', kk: 'Акцияларға ерте қолжетімділік', en: 'Early access to promotions' }, { ru: 'Поддержка в WhatsApp 24/7', kk: 'WhatsApp-та 24/7 қолдау', en: '24/7 WhatsApp support' }] },
  { id: 'gold', from: 2000000, earn: 3, mk: 1.5, c1: '#A06E00', c2: '#F2C230', ic: 'crown', n: { ru: 'Золото', kk: 'Алтын', en: 'Gold' }, range: { ru: '2–3 млн ₸', kk: '2–3 млн ₸', en: '₸2–3M' },
    perks: [{ ru: 'Бонусы 3% с каждого заказа', kk: 'Әр тапсырыстан 3% бонус', en: '3% bonus on every order' }, { ru: 'Баллы ×1,5', kk: 'Ұпайлар ×1,5', en: '×1.5 points' }, { ru: 'Персональный агент Sauda', kk: 'Sauda жеке агенті', en: 'Personal Sauda agent' }] },
  { id: 'platinum', from: 3000000, earn: 5, mk: 2, c1: '#17303C', c2: '#5D7A8A', ic: 'gem', n: { ru: 'Платина', kk: 'Платина', en: 'Platinum' }, range: { ru: 'от 3 млн ₸', kk: '3 млн ₸ бастап', en: 'from ₸3M' },
    perks: [{ ru: 'Бонусы 5% с каждого заказа', kk: 'Әр тапсырыстан 5% бонус', en: '5% bonus on every order' }, { ru: 'Баллы ×2', kk: 'Ұпайлар ×2', en: '×2 points' }, { ru: 'Закрытые акции заводов', kk: 'Зауыттардың жабық акциялары', en: 'Private factory deals' }] }
];
SM.CB = { cap: 20 };   // кешбеком можно оплатить до 20% платежа через Kaspi

/* закупки за месяц: стартовые + доставленные в демо */
const VOL0 = { s1: 1850000 };
SM.vol0 = sid => VOL0[sid] != null ? VOL0[sid] : SM.shop(sid).vol != null ? SM.shop(sid).vol : Math.round((SM.shop(sid).gmv || 0) * 0.42 / 1000) * 1000;
SM.vol90 = sid => SM.vol0(sid) + SM.S.orders.filter(o => o.shop === sid && o.status === 'delivered').reduce((t, o) => t + o.total, 0);
const lvlByVol = v => SM.LEVELS.slice().reverse().find(lv => v >= lv.from) || SM.LEVELS[0];
SM.level = sid => lvlByVol(SM.vol90(sid || ME()));
SM.nextLevel = sid => SM.LEVELS[SM.LEVELS.indexOf(SM.level(sid)) + 1] || null;
SM.lvlName = lv => SM.tx(lv.n);
SM.lvlBadge = (lv, sm) => `<span class="lv-b${sm ? ' sm' : ''}" style="--l1:${lv.c1};--l2:${lv.c2}">${SM.ic(lv.ic, sm ? 11 : 13)}${SM.lvlName(lv)}</span>`;

/* ---------- кошелёк кешбека ---------- */
const CB0 = { s1: 18640 };
const add = (shop, amt, kind, ref) => { SM.S.cb.unshift({ id: 'cb' + Date.now() + Math.random().toString(36).slice(2, 5), shop, amt, kind, ref: ref || '', tm: SM.now() }); };
SM.cbBal = sid => Math.max(0, (CB0[sid || ME()] || 0) + SM.S.cb.filter(x => x.shop === (sid || ME())).reduce((t, x) => t + x.amt, 0));
SM.cbHist = sid => SM.S.cb.filter(x => x.shop === (sid || ME()));
SM.cbEarnOf = (o, sid) => Math.round((o.total - (o.bonus || 0)) * SM.level(sid || o.shop).earn / 100) + SM.promoBonus(o.items);   // уровень + бонусные акции
SM.cbPending = sid => SM.S.orders.filter(o => o.shop === (sid || ME()) && !['delivered', 'cancelled'].includes(o.status)).reduce((t, o) => t + SM.cbEarnOf(o), 0);
SM.cbMax = (sum, sid) => Math.min(SM.cbBal(sid), Math.floor(sum * SM.CB.cap / 100));
SM.cbIn = sid => SM.cbHist(sid).filter(x => x.amt > 0).reduce((t, x) => t + x.amt, 0);

/* ---------- хуки процесса (вызываются из flow.js) ---------- */
/* при оформлении: кешбек списывается только если заказ оплачивают через Kaspi */
SM.loyOnPlace = (o, opts) => {
  if (o.pay !== 'kaspi') return;
  const use = Math.min((opts.cb || {})[o.dist] || 0, SM.cbMax(o.total - (o.bonus || 0), o.shop));
  if (use > 0) { o.cb = use; add(o.shop, -use, 'spend', o.id); SM.S.flags['e:cbSpend'] = Date.now(); }
};
/* при доставке: начисляем кешбек, проверяем новый уровень */
SM.loyOnDelivered = (o, ex) => {
  if (!ex || ex.cbDone) return;
  const before = lvlByVol(SM.vol90(o.shop) - o.total);
  const earn = Math.round((o.total - (o.bonus || 0)) * before.earn / 100) + SM.promoBonus(o.items);
  ex.cbDone = 1; ex.cbEarn = earn;
  if (earn) { add(o.shop, earn, 'order', o.id); SM.S.flags['e:cbEarn'] = Date.now(); }
  const after = SM.level(o.shop); const mine = o.shop === ME();
  if (mine && earn) SM.notify('shop', { ic: 'coins', go: ['loyalty'], t: TL(() => L('Кешбек', 'Кешбэк', 'Cashback') + ' +' + SM.money(earn)), d: TL(() => L('за заказ', 'тапсырыс үшін', 'for order') + ' ' + o.id) });
  if (after.id !== before.id) { SM.S.flags['e:levelUp'] = Date.now();
    if (mine) SM.notify('shop', { ic: 'crown', go: ['loyalty'], t: TL(() => L('Новый уровень', 'Жаңа деңгей', 'New level') + ': ' + SM.lvlName(after) + '!'), d: TL(() => after.perks.slice(0, 2).map(p => SM.tx(p)).join(' · ')) }); }
};
/* отмена: потраченный кешбек возвращается */
SM.loyOnCancel = (o, ex) => { if (ex && ex.cb && !ex.cbBack) { ex.cbBack = 1; add(o.shop, ex.cb, 'back', o.id); } };
/* оплата счёта: часть можно оплатить бонусами (Sauda получает всю сумму) */
SM.loyOnPaid = (dbt, amt, cb) => { if (cb > 0) { add(dbt.shop, -cb, 'spend', dbt.order); SM.S.flags['e:cbSpend'] = Date.now(); } };

/* ---------- миссии ---------- */
const myDemo = () => SM.S.orders.filter(o => o.shop === ME() && o.status !== 'cancelled');
SM.MISSIONS = [
  { id: 'ms_kaspi', cb: 1000, ic: 'card', t: { ru: 'Оплатите удалённо через Kaspi — заказ или счёт', kk: 'Kaspi арқылы қашықтан төлеңіз — тапсырыс не шот', en: 'Pay remotely via Kaspi — an order or an invoice' },
    prog: () => [myDemo().some(o => o.pay === 'kaspi') || SM.debtsOf(ME()).some(d => SM.S.paid[d.id] && d.due >= SM.TODAY) ? 1 : 0, 1] },
  { id: 'ms_chat', cb: 500, ic: 'sparkle', t: { ru: 'Сделайте заказ через ИИ-чат или голосом', kk: 'ЖИ-чат немесе дауыс арқылы тапсырыс беріңіз', en: 'Order via AI chat or voice' },
    prog: () => [myDemo().some(o => o.src === 'chat' || o.src === 'voice') ? 1 : 0, 1] },
  { id: 'ms_scan', cb: 1500, ic: 'barcode', t: { ru: 'Соберите заказ сканером штрихкодов', kk: 'Тапсырысты штрихкод сканерімен жинаңыз', en: 'Build an order with the barcode scanner' },
    prog: () => [myDemo().some(o => o.src === 'scan') ? 1 : 0, 1] },
  { id: 'ms_ref', cb: 5000, ic: 'users', t: { ru: 'Пригласите магазин-соседа', kk: 'Көрші дүкенді шақырыңыз', en: 'Invite a neighbouring shop' },
    prog: () => [(SM.S.refs || []).length ? 1 : 0, 1] }
];
SM.missionCb = m => Math.round(m.cb * SM.level().mk);
SM.missionState = m => { const [a, b] = m.prog(); return { a, b, done: a >= b, claimed: !!SM.S.missions[m.id] }; };
SM.claimMission = id => { const m = SM.MISSIONS.find(x => x.id === id); const st = SM.missionState(m); if (!st.done || st.claimed) return 0;
  const v = SM.missionCb(m); SM.S.missions[id] = SM.now(); add(ME(), v, 'mission', id); SM.S.flags['e:mission'] = Date.now(); SM.save(); return v; };
SM.invite = () => {
  setTimeout(() => { if ((SM.S.refs || []).length) return; SM.S.refs = [{ shop: 'Минимаркет «Самал-2»', tm: SM.now() }];
    SM.notify('shop', { ic: 'users', go: ['loyalty'], t: TL(() => L('«Самал-2» зарегистрировался по вашему коду', '«Самал-2» сіздің кодыңызбен тіркелді', 'Samal-2 signed up with your code')), d: TL(() => L('заберите бонус в Sauda Club', 'бонусты Sauda Club-тан алыңыз', 'claim your bonus in Sauda Club')) });
    SM.save(); }, 2500); };


/* ---------- баллы и розыгрыши ---------- */
SM.ptsEarned = sid => Math.floor(SM.S.orders.filter(o => o.shop === (sid || ME()) && o.status === 'delivered').reduce((t, o) => t + o.total, 0) / 1000 * SM.level(sid || ME()).mk);
SM.ptsSpent = sid => (SM.S.tickets || []).filter(t => (t.shop || ME()) === (sid || ME())).reduce((s, t) => s + t.cost, 0);
SM.pts = sid => ((SM.D.pts0 || {})[sid || ME()] || 0) + SM.ptsEarned(sid) - SM.ptsSpent(sid);
SM.myTickets = rid => (SM.S.tickets || []).filter(t => t.rid === rid && (t.shop || ME()) === ME());
SM.buyTicket = rid => {
  const r = SM.D.raffles.find(x => x.id === rid); if (!r || SM.pts() < r.cost) return null;
  const n = String(r.tickets + 1 + (SM.S.tickets || []).filter(t => t.rid === rid).length).padStart(5, '0');
  SM.S.tickets = (SM.S.tickets || []).concat({ rid, n, cost: r.cost, tm: SM.now(), shop: ME() }); SM.S.flags['e:ticket'] = Date.now();
  SM.log(SM.shop(ME()).name, TL(() => L('купил билет розыгрыша', 'ұтыс билетін алды', 'bought a draw ticket') + ` №${n} · ${SM.tx(r.t)} · ${r.cost} ${L('баллов', 'ұпай', 'points')}`), 'gift');
  SM.save(); return n;
};

/* подписи для истории */
SM.cbKind = x => ({ order: L('Кешбек за заказ', 'Тапсырыс үшін кешбэк', 'Order cashback'), spend: L('Оплата кешбеком', 'Кешбэкпен төлем', 'Paid with cashback'), back: L('Возврат при отмене', 'Бас тартқанда қайтарылды', 'Refund on cancel'), mission: L('Бонус за миссию', 'Миссия бонусы', 'Mission bonus') })[x.kind] || '';
SM.cbRef = x => x.kind === 'mission' ? SM.tx((SM.MISSIONS.find(m => m.id === x.ref) || { t: { ru: '', kk: '', en: '' } }).t) : x.ref;

SM.css('loyalty', `
.lv-b{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:999px;background:linear-gradient(135deg,var(--l1),var(--l2));color:#fff;font-size:11.5px;font-weight:700;white-space:nowrap;line-height:1.3;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22)}
.lv-b.sm{font-size:10.5px;padding:2px 7px}
`);
