/* Sauda Market — ядро прототипа: язык, форматирование, иконки, состояние, UI-примитивы, графики. */
(function () {
const SM = window.SM;

/* ================= ЯЗЫК ================= */
SM.lang = (function () { const q = new URLSearchParams(location.search).get('lang'); if (['ru', 'kk', 'en'].includes(q)) { try { localStorage.setItem('sauda.lang', q); } catch (e) { } return q; } return localStorage.getItem('sauda.lang') || 'ru'; })();
/* L('рус', 'қаз', 'eng') — строка на текущем языке (пустой kk/en → русская) */
SM.L = (ru, kk, en) => (SM.lang === 'kk' ? (kk || ru) : SM.lang === 'en' ? (en || ru) : ru);
/* tx({ru,kk,en}) — для объектов из данных */
SM.tx = o => (o == null ? '' : typeof o === 'string' ? o : (o[SM.lang] || o.ru || ''));
SM.setLang = l => { SM.lang = l; localStorage.setItem('sauda.lang', l); document.documentElement.lang = l; SM.emit('lang'); };

/* ================= ФОРМАТ ================= */
const nbsp = ' ';
SM.num = (n, d = 0) => {
  const s = Number(n || 0).toFixed(d);
  const [i, f] = s.split('.');
  const ii = i.replace(/\B(?=(\d{3})+(?!\d))/g, SM.lang === 'en' ? ',' : nbsp);
  return f ? ii + (SM.lang === 'en' ? '.' : ',') + f : ii;
};
SM.money = n => (SM.lang === 'en' ? '₸' + SM.num(n) : SM.num(n) + nbsp + '₸');
/* компактно: 1,84 млрд ₸ / 12,4 млн ₸ / 320 тыс ₸ */
SM.moneyK = n => {
  const a = Math.abs(n);
  const U = SM.lang === 'en' ? { b: 'B', m: 'M', k: 'K' } : SM.lang === 'kk' ? { b: 'млрд', m: 'млн', k: 'мың' } : { b: 'млрд', m: 'млн', k: 'тыс' };
  let v, u;
  if (a >= 1e9) { v = n / 1e9; u = U.b; } else if (a >= 1e6) { v = n / 1e6; u = U.m; } else if (a >= 1e3) { v = n / 1e3; u = U.k; } else return SM.money(n);
  const s = SM.num(v, v >= 100 ? 0 : v >= 10 ? 1 : 2).replace(/[,.]0+$/, '');
  return SM.lang === 'en' ? '₸' + s + u : s + nbsp + u + nbsp + '₸';
};
SM.usd = n => '$' + Number(n).toLocaleString('en-US');
SM.pct = (n, d = 1) => SM.num(n, d).replace(/[,.]0$/, '') + '%';
const MON = {
  ru: ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  kk: ['қаң', 'ақп', 'нау', 'сәу', 'мам', 'мау', 'шіл', 'там', 'қыр', 'қаз', 'қар', 'жел'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
};
SM.date = (iso, withYear) => {
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  const mm = MON[SM.lang][m - 1];
  const s = SM.lang === 'en' ? `${mm} ${d}` : `${d} ${mm}`;
  return withYear ? s + ' ' + y : s;
};
SM.dshort = iso => { const [, m, d] = iso.slice(0, 10).split('-'); return d + '.' + m; };
SM.daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 864e5);
SM.esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* Кириллица → латиница для имён в режиме EN */
const TR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',ә:'a',ғ:'g',қ:'k',ң:'n',ө:'o',ұ:'u',ү:'u',һ:'h',і:'i' };
SM.lat = s => (SM.lang !== 'en' ? s : String(s).replace(/[А-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі]/g, ch => {
  const lo = ch.toLowerCase(); const r = TR[lo] ?? ch; return ch === lo ? r : r.charAt(0).toUpperCase() + r.slice(1);
}).replace(/«|»/g, '"'));
/* Имя сущности на текущем языке (названия компаний транслитерируются в EN) */
SM.nm = s => SM.lat(s);

/* ================= ДОСТУП К ДАННЫМ ================= */
const by = (arr, id) => arr.find(x => x.id === id);
SM.prod = id => by(SM.D.products, id) || (SM.S && (SM.S.products || []).find(x => x.id === id));
SM.dist = id => by(SM.D.dists, id) || by(SM.D.factories || [], id);
SM.fac = id => by(SM.D.factories || [], id);
/* заводы, которые отгружают заказ (покупатель их не видит) */
SM.facsOf = o => [...new Set((o.items || []).map(i => (SM.prod(i.pid) || {}).factory).filter(Boolean))];
SM.brand = id => by(SM.D.brands, id);
SM.shop = id => by(SM.D.shops, id) || (SM.S && (SM.S.leadsNew || []).find(x => x.id === id));
SM.cat = id => by(SM.D.cats, id);
SM.promo = id => by(SM.D.promos, id);
SM.unit = (u, n) => SM.tx(SM.D.units[u]);
SM.offer = (p, distId) => (typeof p === 'string' ? SM.prod(p) : p).offers.find(o => o.dist === distId);
SM.bestOffer = p => (typeof p === 'string' ? SM.prod(p) : p).offers.slice().sort((a, b) => a.price - b.price)[0];
SM.pname = p => SM.tx((typeof p === 'string' ? SM.prod(p) : p).n);
SM.status = s => SM.tx(SM.D.statuses[s]);
SM.badge = (s, extra) => { const st = SM.D.statuses[s]; return `<span class="badge b-${st.c}">${SM.tx(st)}${extra || ''}</span>`; };

/* ================= СОСТОЯНИЕ (общее для всех трёх приложений) =================
   Динамика (корзина, новые заказы, статусы, прогресс акций, лента ИИ-агента)
   хранится в localStorage, чтобы заказ из мобилки или от агента сразу появлялся в админке. */
const KEY = 'sauda.state.v4';
const defaults = () => ({
  cart: [],                 // [{pid, dist, qty, src}]
  orders: [],               // новые заказы, созданные в демо (поверх SM.D.orders)
  status: {},               // переопределения статусов сгенерированных заказов: {orderId: status}
  hist: {},                 // время каждого шага заказа: {orderId: {new:'10:02', erp:'10:03', ...}}
  promo: {},                // доп. прогресс акций: {promoId: +n}
  paid: {},                 // оплаченные долги: {debtId: {tm, amt, how}}
  debts: [],                // долги, возникшие в демо (отсрочка после доставки)
  credit: {},               // корректировки долга по претензиям: {debtId: ₸}
  bonusUse: {}, bonusEarn: {}, // движение бонусного кошелька: {distId: ₸}
  fee: {},                  // комиссия Sauda по доставленным в демо заказам: {orderId: ₸}
  disputes: [],             // претензии магазинов
  products: [],             // товары, добавленные дистрибьютором
  promosNew: [],            // акции, созданные дистрибьютором
  mod: {},                  // решения модерации: {id: 'ok' | 'no' | 'merged'}
  agentNew: [],             // новые диалоги ИИ-агента
  notif: [],                // уведомления: {to:'shop'|'dist'|'admin', ...}
  events: [],               // журнал действий для админки
  rates: {},                // оценки доставки: {orderId: 1..5}
  flags: {},                // отметки сценария демо: {key: timestamp}
  cb: [],                   // движения кешбека Sauda Club: {shop, amt ±, kind, ref, tm}
  missions: {},             // забранные бонусы за миссии: {missionId: 'hh:mm'}
  refs: [],                 // приглашённые магазины
  factor: { st: 'none' },   // факторинг: none → review → on
  fpaid: {},                // погашенные сделки факторинга: {orderId: {tm, amt}}
  visits: {},               // визиты агента: {routeId: {start, steps:{stepId:'hh:mm'}, done, order}}
  sd: [],                   // обмен с Sales Doctor в демо: {tm, t}
  leadsNew: [],             // магазины, зарегистрированные агентом в демо
  ship: {},                 // отгрузки заводов по заказу: {orderId: {factoryId: 'hh:mm'}}
  routeNew: [],             // визиты, добавленные агентом в маршрут
  t0: Date.now(),           // старт демо: от него «живые» остатки
  tickets: [],              // билеты розыгрышей магазина
  sold: {},                 // забронировано у заводов демо-заказами: {pid: qty}
  resv: [],                 // брони у заводов: {order, pid, qty, f, tm}
  po: {},                   // сводные заказы заводам: {factoryId: 'hh:mm'}
  recv: {},                 // ночная приёмка: {inboundId: {scan:{pid:qty}, done}}
  load: {},                 // заказы в машинах: {orderId: {veh, cell, tm}}
  settle: {},               // взаиморасчёт курьера: {orderId: {how, amount, ret, tm}}
  role: 'owner',            // роль в админке: owner | store
  onb: {},                  // подключённые агентом магазины: {shopId: 'hh:mm'}
  seq: 24900, nseq: 0
});
SM.S = Object.assign(defaults(), JSON.parse(localStorage.getItem(KEY) || '{}'));
SM.save = () => { localStorage.setItem(KEY, JSON.stringify(SM.S)); SM.emit('state'); };
SM.persist = () => localStorage.setItem(KEY, JSON.stringify(SM.S));   // сохранить без перерисовки
SM.reset = () => { localStorage.removeItem(KEY); SM.S = defaults(); SM.emit('state'); };

/* Все заказы = сгенерированные + созданные в демо, со статусами-переопределениями */
SM.orders = () => SM.S.orders.concat(SM.D.orders).map(o => (SM.S.status[o.id] ? Object.assign({}, o, { status: SM.S.status[o.id] }) : o));
SM.order = id => SM.orders().find(o => o.id === id);
SM.promoProgress = pr => (pr.progress || 0) + (SM.S.promo[pr.id] || 0);

/* Корзина */
SM.cart = {
  items: () => SM.S.cart,
  count: () => SM.S.cart.reduce((s, x) => s + x.qty, 0),
  qty: (pid, dist) => (SM.S.cart.find(x => x.pid === pid && x.dist === dist) || {}).qty || 0,
  set(pid, dist, qty, src) {
    const it = SM.S.cart.find(x => x.pid === pid && x.dist === dist);
    if (qty <= 0) SM.S.cart = SM.S.cart.filter(x => x !== it);
    else if (it) it.qty = qty;
    else SM.S.cart.push({ pid, dist, qty, src: src || 'app' });
    SM.save();
  },
  add(pid, dist, qty = 1, src) { this.set(pid, dist, this.qty(pid, dist) + qty, src); },
  clear() { SM.S.cart = []; SM.save(); },
  total: () => SM.S.cart.reduce((s, x) => s + x.qty * SM.offer(x.pid, x.dist).price, 0),
  byDist() {
    const g = {};
    SM.S.cart.forEach(x => { (g[x.dist] = g[x.dist] || []).push(x); });
    return Object.keys(g).map(d => ({ dist: d, items: g[d], total: g[d].reduce((s, x) => s + x.qty * SM.offer(x.pid, d).price, 0) }));
  }
};

/* ИИ-дозаказ: рассчитать рекомендации по остаткам POS */
SM.reorder = () => SM.D.stock.map(s => {
  const p = SM.prod(s.pid); const of = SM.bestOffer(p); const d = SM.dist(of.dist);
  const daysLeft = s.onHand / s.perDay; const lead = d.delivery; const safety = 2;
  const need = Math.max(0, Math.ceil(s.perDay * (lead + safety + 3) - s.onHand));
  const urgent = daysLeft <= lead + 0.5; const soon = daysLeft <= lead + safety;
  return Object.assign({}, s, { p, of, d, daysLeft, lead, need, urgent, soon });
}).filter(x => x.soon && x.need > 0).sort((a, b) => a.daysLeft - b.daysLeft);

/* ================= ШИНА СОБЫТИЙ ================= */
const bus = {};
SM.on = (ev, fn) => { (bus[ev] = bus[ev] || []).push(fn); };
SM.emit = ev => (bus[ev] || []).forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
window.addEventListener('storage', e => { if (e.key === KEY) { SM.S = Object.assign(defaults(), JSON.parse(e.newValue || '{}')); SM.emit('state'); } });

/* ================= ИКОНКИ (линейные, 24×24) ================= */
const I = {
  award:'<circle cx="12" cy="9" r="6"/><path d="M8.5 13.9 7 22l5-3 5 3-1.5-8.1"/>',
  gem:'<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M11 3 8 9l4 12 4-12-3-6M2 9h20"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  cart:'<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3h2.6l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.1L21.5 7H6"/>',
  chat:'<path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5A8.5 8.5 0 1 1 21 12z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>',
  check:'<path d="m4.5 12.5 5 5L20 7"/>', 'check-c':'<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
  'chev-r':'<path d="m9 5 7 7-7 7"/>', 'chev-l':'<path d="m15 5-7 7 7 7"/>', 'chev-d':'<path d="m5 9 7 7 7-7"/>', 'chev-u':'<path d="m5 15 7-7 7 7"/>',
  'arrow-r':'<path d="M5 12h14M13 6l6 6-6 6"/>', 'arrow-l':'<path d="M19 12H5M11 6l-6 6 6 6"/>',
  camera:'<path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2.6l1.6-2.5h6.6L16.9 7h2.6A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/><circle cx="12" cy="13" r="3.8"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  send:'<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
  sparkle:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3 8 3.5 6.5 8 12 8zM12 8s1.5-5 4-4.5S17.5 8 12 8z"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  truck:'<path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  box:'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  wallet:'<path d="M3 7a2 2 0 0 1 2-2h13v4"/><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="16.5" cy="13.5" r="1.3"/>',
  card:'<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  filter:'<path d="M3 5h18l-7 8.5V20l-4-2v-4.5z"/>',
  chart:'<path d="M3 3v18h18"/><path d="M7 15v3M11 10v8M15 12v6M19 6v12"/>',
  pie:'<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.3A9 9 0 0 1 20.7 9H15z"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  store:'<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 11.5V21h14v-9.5M9.5 21v-5h5v5"/>',
  bank:'<path d="M3 9.5 12 4l9 5.5M4.5 10v8M9.5 10v8M14.5 10v8M19.5 10v8M3 20.5h18"/>',
  building:'<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
  tag:'<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  percent:'<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.3"/><circle cx="17" cy="17" r="2.3"/>',
  megaphone:'<path d="M3 10v4a1 1 0 0 0 1 1h2l5 4V5L6 9H4a1 1 0 0 0-1 1z"/><path d="M15 8a5 5 0 0 1 0 8M18 5a9 9 0 0 1 0 14"/>',
  shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  file:'<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h5"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  download:'<path d="M12 4v12M7 11l5 5 5-5M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  refresh:'<path d="M20 11a8 8 0 0 0-14.8-3.5M4 4v4h4M4 13a8 8 0 0 0 14.8 3.5M20 20v-4h-4"/>',
  phone:'<path d="M5 3h3.5l2 5-2.5 1.5a11 11 0 0 0 6.5 6.5L16 13.5l5 2V19a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  map:'<path d="M12 21s-7-6.3-7-12a7 7 0 0 1 14 0c0 5.7-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  'trend-up':'<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>', 'trend-down':'<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
  alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4.5M12 17.5v.01"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
  logout:'<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
  bot:'<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13v1.5M15 13v1.5M2 13v3M22 13v3"/><circle cx="12" cy="3.5" r="1"/>',
  whatsapp:'<path d="M3.5 20.5l1.3-4.4A8.5 8.5 0 1 1 8 19.3z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2z"/>',
  telegram:'<path d="M21.5 4 2.5 11.3l6 2.2 2.2 6.5 3.3-4.4 5 3.7z"/><path d="m8.5 13.5 10-7.5"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  crown:'<path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 12H5z"/>',
  receipt:'<path d="M5 3h14v18l-2.5-1.5L14 21l-2-1.5L10 21l-2.5-1.5L5 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  zap:'<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  heart:'<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
  more:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  bottle:'<path d="M10 2h4v3l1.5 3v12a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V8L10 5z"/><path d="M8.5 12h7"/>',
  drop:'<path d="M12 3s6.5 7 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10 12 3 12 3z"/>',
  milk:'<path d="M8 2h8v3l2 3v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V8l2-3z"/><path d="M6 12h12"/>',
  candy:'<rect x="7" y="7" width="10" height="10" rx="5"/><path d="M7.5 9.5 3 7l1.5 5L3 17l4.5-2.5M16.5 9.5 21 7l-1.5 5L21 17l-4.5-2.5"/>',
  cup:'<path d="M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 9.5h1.5a2.5 2.5 0 0 1 0 5H16.5M8 2.5v2.5M12 2.5v2.5"/>',
  wheat:'<path d="M12 22V9"/><path d="M12 9c-3 0-4-3-4-5 3 0 4 2.5 4 5zM12 9c3 0 4-3 4-5-3 0-4 2.5-4 5zM12 14c-3 0-4-3-4-5 3 0 4 2.5 4 5zM12 14c3 0 4-3 4-5-3 0-4 2.5-4 5zM12 19c-3 0-4-3-4-5 3 0 4 2.5 4 5zM12 19c3 0 4-3 4-5-3 0-4 2.5-4 5z"/>',
  spray:'<path d="M7 9h6v12H7z"/><path d="M8 9V6h4v3M12 6h3l2-2M17 7h2M17 10h2M16.5 4.5l1.5-1"/>',
  snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="m9.5 4 2.5 2 2.5-2M9.5 20l2.5-2 2.5 2"/>',
  scan:'<path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3M7 12h10"/>',
  barcode:'<path d="M4 5v14M7 5v14M10.5 5v14M13 5v14M16.5 5v14M20 5v14"/>',
  repeat:'<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  coins:'<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M9 14v4c0 1.7 2.7 3 6 3s6-1.3 6-3v-4c0-1.7-2.7-3-6-3"/>',
  route:'<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h8a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h8"/>',
  list:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  moon:'<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  fridge:'<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 10h14M8 5.5v2M8 13v3"/>',
  kaaba:'<path d="M4 7l8-3 8 3v12l-8 3-8-3z"/><path d="M4 10l8 3 8-3"/>',
  img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 9"/>',
  play:'<path d="M7 4v16l13-8z"/>',
  pause:'<path d="M8 5v14M16 5v14"/>',
  cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  database:'<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  key:'<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.3-9.3M17 6l3 3M14.5 8.5l2 2"/>',
  history:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3.5 2"/>',
  qr:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>',
  pen:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  ticket:'<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4Z"/><path d="M13 6v12" stroke-dasharray="2 2"/>',
  cells:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
  pkg:'<path d="m21 8-9-5-9 5 9 5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>',
  warehouse:'<path d="M3 21V8l9-5 9 5v13"/><path d="M7 21v-8h10v8M7 17h10"/>'
};
SM.ic = (name, size, sw) => `<svg viewBox="0 0 24 24" width="${size || 18}" height="${size || 18}" fill="none" stroke="currentColor" stroke-width="${sw || 1.8}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[name] || I.box}</svg>`;
SM.icons = I;

/* ================= БРЕНД: ЛОГОТИП И ОРНАМЕНТ ================= */
/* Знак Sauda Market — логотип клиента: геометрическая «S», нижний штрих которой уходит в ручку и корзину тележки, два колеса.
   Белый знак на королевском синем #0A1C9E; рядом — тонкий разделитель и «Sauda / Market» в две строки (Montserrat ExtraBold). */
const MARK = '<path d="M594 347L563 397Q556 409 540 409L410 409C392 409 384 420 384 431C384 443 393 453 405 453L520 453C575 453 612 488 612 532C612 578 570 617 515 617L350 617C337 617 327 609 322 600L292 545C287 533 277 525 262 525L243 525C239 516 236 507 235 498L285 498C300 498 311 507 318 520L343 566C346 572 352 575 360 575L500 575C512 575 523 570 530 560C537 552 541 542 541 533C541 522 533 515 518 515L395 515C345 515 312 478 312 433C312 385 352 347 408 347Z"/><circle cx="378" cy="652" r="25"/><circle cx="488" cy="652" r="25"/>';
SM.MARK = MARK; SM.LOGO_BLUE = '#0A1C9E';
SM.mark = (h, color) => `<svg class="sm-mark" width="${Math.round(h * 397 / 351)}" height="${h}" viewBox="225 337 397 351" fill="${color || '#fff'}" aria-hidden="true">${MARK}</svg>`;
SM.logo = (s, cls) => `<svg class="sm-logo ${cls || ''}" width="${s}" height="${s}" viewBox="0 0 64 64" role="img" aria-label="Sauda Market"><rect width="64" height="64" rx="15" fill="#0A1C9E"/><svg x="10" y="12.5" width="44" height="39" viewBox="225 337 397 351" fill="#fff">${MARK}</svg></svg>`;
SM.lockup = (h, color) => `<span class="sm-lock" style="--lh:${h}px;color:${color || '#fff'}">${SM.mark(h, 'currentColor')}<i></i><span class="wm-t">Sauda<br>Market<sup>™</sup></span></span>`;
/* QR-код для демо (похожий на настоящий: три «глаза», модули по сиду) */
SM.qr = (seed, size) => { const N = 25; let h = 2166136261; for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; };
  const eye = (x, y) => (x >= 0 && x < 7 && y >= 0 && y < 7);
  const inEye = (x, y) => eye(x, y) || eye(x - (N - 7), y) || eye(x, y - (N - 7));
  const near = (x, y) => (x < 8 && y < 8) || (x >= N - 8 && y < 8) || (x < 8 && y >= N - 8);
  let r = ''; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (near(x, y)) continue; if (rnd() > .52) r += `M${x} ${y}h1v1h-1z`; }
  const E = (x, y) => `<rect x="${x + .5}" y="${y + .5}" width="6" height="6" fill="none" stroke="#0B1220" stroke-width="1"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#0B1220"/>`;
  return `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" width="${size || 160}" height="${size || 160}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#fff"/><path d="${r}" fill="#0B1220"/>${E(0, 0)}${E(N - 7, 0)}${E(0, N - 7)}</svg>`; };
SM.wordmark = sub => `<span class="wm"><span class="wm-t">Sauda<br>Market</span>${sub ? `<small>${sub}</small>` : ''}</span>`;

/* ================= КАРТИНКИ ================= */
/* Фото товара/баннера из js/photos.js (window.SM_PHOTOS), иначе — аккуратная заглушка цвета бренда */
SM.photo = key => (window.SM_PHOTOS && window.SM_PHOTOS[key]) || null;
SM.pimg = (p, cls, style) => {
  p = typeof p === 'string' ? SM.prod(p) : p;
  const src = SM.photo(p.img || p.id);
  if (src) return `<div class="pimg ${cls || ''}" style="${style || ''}"><img src="${src}" alt="" loading="lazy"></div>`;
  const b = SM.brand(p.brand); const c = SM.cat(p.cat);
  return `<div class="pimg ph ${cls || ''}" style="--c:${b.color};${style || ''}">${SM.ic(c.ic, 30, 1.5)}<span>${SM.esc(b.name)}</span></div>`;
};
/* Логотип дистрибьютора / бренда — инициалы на цветной плашке */
SM.dlogo = (d, size) => { d = typeof d === 'string' ? SM.dist(d) : d; const s = size || 36;
  if (d && d.id === 'sm') return SM.logo(s, 'dlogo-sm');
  return `<span class="dlogo" style="--c:${d.color};width:${s}px;height:${s}px;font-size:${Math.round(s * .36)}px">${SM.esc(SM.lang === 'en' ? SM.lat(d.init) : d.init)}</span>`; };
SM.blogo = (b, size) => { b = typeof b === 'string' ? SM.brand(b) : b; const s = size || 36;
  return `<span class="dlogo br" style="--c:${b.color};width:${s}px;height:${s}px;font-size:${Math.round(s * .34)}px">${SM.esc(b.name.replace(/[^A-Za-zА-Яа-яӘәҚқҰұҮүІіӨөҒғҢң]/g, '').slice(0, 2))}</span>`; };
SM.stars = (r, size) => { const s = size || 12; let h = '<span class="stars">';
  for (let i = 1; i <= 5; i++) h += `<svg viewBox="0 0 24 24" width="${s}" height="${s}" class="${r >= i - 0.25 ? 'on' : r >= i - 0.75 ? 'half' : ''}"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>`;
  return h + '</span>'; };

/* ================= UI-ПРИМИТИВЫ ================= */
let toastT;
SM.toast = (msg, kind) => {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.className = 'toast show ' + (kind || '');
  el.innerHTML = SM.ic(kind === 'err' ? 'alert' : kind === 'ai' ? 'sparkle' : 'check-c', 18) + '<span>' + msg + '</span>';
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600);
};
/* Модалка: SM.modal(html, {w:560}) ; закрыть — SM.closeModal() */
SM.modal = (html, o = {}) => {
  SM.closeModal();
  const el = document.createElement('div'); el.className = 'ov'; el.id = 'modal';
  el.innerHTML = `<div class="mdl" style="width:${o.w || 560}px">${html}</div>`;
  el.addEventListener('mousedown', e => { if (e.target === el) SM.closeModal(); });
  document.body.appendChild(el);
};
SM.closeModal = () => { const m = document.getElementById('modal'); if (m) m.remove(); };
/* Правая шторка для десктопных панелей */
SM.drawer = (html, o = {}) => {
  SM.closeDrawer();
  const el = document.createElement('div'); el.className = 'ov dr-ov'; el.id = 'drawer';
  el.innerHTML = `<aside class="drw" style="width:${o.w || 520}px">${html}</aside>`;
  el.addEventListener('mousedown', e => { if (e.target === el) SM.closeDrawer(); });
  document.body.appendChild(el);
};
SM.closeDrawer = () => { const m = document.getElementById('drawer'); if (m) m.remove(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') { SM.closeModal(); SM.closeDrawer(); } });
/* Добавить CSS модуля один раз */
SM.css = (id, css) => { if (document.getElementById('css-' + id)) return; const s = document.createElement('style'); s.id = 'css-' + id; s.textContent = css; document.head.appendChild(s); };

/* ================= ГРАФИКИ (SVG, без библиотек) ================= */
SM.chart = {
  /* Столбцы: data [{l:'Пн', v:120, v2?:80}], {h:180, fmt, c, c2, legend:['A','B']} */
  bars(data, o = {}) {
    const h = o.h || 180, w = o.w || 600, pad = 26, bw = (w - pad) / data.length;
    const max = Math.max(...data.map(d => Math.max(d.v, d.v2 || 0))) * 1.12 || 1;
    const fmt = o.fmt || (v => SM.num(v));
    let s = `<svg class="chart" viewBox="0 0 ${w} ${h + 26}" preserveAspectRatio="none">`;
    for (let i = 0; i <= 3; i++) { const y = 6 + (h - 6) * i / 3; s += `<line x1="${pad}" x2="${w}" y1="${y}" y2="${y}" class="grid"/><text x="0" y="${y + 4}" class="ax">${fmt(max * (1 - i / 3))}</text>`; }
    data.forEach((d, i) => {
      const x = pad + i * bw; const two = d.v2 != null; const cw = two ? bw * .3 : bw * .52; const x0 = x + (bw - (two ? cw * 2 + 3 : cw)) / 2;
      const y1 = h - (d.v / max) * (h - 6);
      s += `<rect x="${x0}" y="${y1}" width="${cw}" height="${h - y1}" rx="4" fill="${o.c || 'var(--brand)'}"><title>${SM.esc(d.l)}: ${fmt(d.v)}</title></rect>`;
      if (two) { const y2 = h - (d.v2 / max) * (h - 6); s += `<rect x="${x0 + cw + 3}" y="${y2}" width="${cw}" height="${h - y2}" rx="4" fill="${o.c2 || 'var(--gold)'}"><title>${SM.esc(d.l)}: ${fmt(d.v2)}</title></rect>`; }
      s += `<text x="${x + bw / 2}" y="${h + 18}" class="ax" text-anchor="middle">${SM.esc(d.l)}</text>`;
    });
    s += '</svg>';
    if (o.legend) s += `<div class="lgd"><span><i style="background:${o.c || 'var(--brand)'}"></i>${o.legend[0]}</span>${o.legend[1] ? `<span><i style="background:${o.c2 || 'var(--gold)'}"></i>${o.legend[1]}</span>` : ''}</div>`;
    return s;
  },
  /* Линия с заливкой: values [..], labels [..], {h, c, fmt} */
  line(values, labels, o = {}) {
    const h = o.h || 170, w = o.w || 600, pad = 30;
    const max = Math.max(...values) * 1.12 || 1, min = o.zero === false ? Math.min(...values) * .9 : 0;
    const X = i => pad + (w - pad - 8) * i / (values.length - 1), Y = v => 6 + (h - 6) * (1 - (v - min) / (max - min));
    const fmt = o.fmt || (v => SM.num(v));
    const pts = values.map((v, i) => `${X(i)},${Y(v)}`).join(' ');
    const id = 'g' + Math.random().toString(36).slice(2, 7);
    let s = `<svg class="chart" viewBox="0 0 ${w} ${h + 24}" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${o.c || 'var(--brand)'}" stop-opacity=".22"/><stop offset="1" stop-color="${o.c || 'var(--brand)'}" stop-opacity="0"/></linearGradient></defs>`;
    for (let i = 0; i <= 3; i++) { const y = 6 + (h - 6) * i / 3; s += `<line x1="${pad}" x2="${w}" y1="${y}" y2="${y}" class="grid"/><text x="0" y="${y + 4}" class="ax">${fmt(max - (max - min) * i / 3)}</text>`; }
    s += `<polygon points="${X(0)},${h} ${pts} ${X(values.length - 1)},${h}" fill="url(#${id})"/><polyline points="${pts}" fill="none" stroke="${o.c || 'var(--brand)'}" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    values.forEach((v, i) => { s += `<circle cx="${X(i)}" cy="${Y(v)}" r="3.2" fill="#fff" stroke="${o.c || 'var(--brand)'}" stroke-width="2" vector-effect="non-scaling-stroke"><title>${SM.esc(labels[i])}: ${fmt(v)}</title></circle>`; });
    labels.forEach((l, i) => { if (labels.length > 14 && i % 2) return; s += `<text x="${X(i)}" y="${h + 18}" class="ax" text-anchor="middle">${SM.esc(l)}</text>`; });
    return s + '</svg>';
  },
  /* Кольцо: parts [{l, v, c}], {size, label, sub} */
  donut(parts, o = {}) {
    const sz = o.size || 150, r = sz / 2 - 12, C = 2 * Math.PI * r, tot = parts.reduce((s, p) => s + p.v, 0) || 1;
    let off = 0, s = `<div class="donut"><svg viewBox="0 0 ${sz} ${sz}" width="${sz}" height="${sz}"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="var(--line-soft)" stroke-width="16"/>`;
    parts.forEach(p => { const len = C * p.v / tot; s += `<circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" fill="none" stroke="${p.c}" stroke-width="16" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-off}" transform="rotate(-90 ${sz / 2} ${sz / 2})"><title>${SM.esc(p.l)}</title></circle>`; off += len; });
    s += `</svg>${o.label ? `<div class="dc"><b>${o.label}</b><span>${o.sub || ''}</span></div>` : ''}</div>`;
    s += `<div class="dl">${parts.map(p => `<div><i style="background:${p.c}"></i><span>${SM.esc(p.l)}</span><b>${o.fmt ? o.fmt(p.v) : SM.pct(100 * p.v / tot, 0)}</b></div>`).join('')}</div>`;
    return `<div class="donut-wrap">${s}</div>`;
  },
  spark(values, c) {
    const w = 90, h = 28, max = Math.max(...values), min = Math.min(...values);
    const pts = values.map((v, i) => `${(w * i / (values.length - 1)).toFixed(1)},${(h - 3 - (h - 6) * (v - min) / ((max - min) || 1)).toFixed(1)}`).join(' ');
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><polyline points="${pts}" fill="none" stroke="${c || 'var(--brand)'}" stroke-width="2" stroke-linejoin="round"/></svg>`;
  },
  /* Горизонтальные полосы: rows [{l, v, c?}], {fmt} */
  hbars(rows, o = {}) {
    const max = Math.max(...rows.map(r => r.v)) || 1;
    return `<div class="hb">${rows.map(r => `<div class="hb-r"><span class="hb-l">${r.l}</span><div class="hb-t"><i style="width:${(100 * r.v / max).toFixed(1)}%;background:${r.c || 'var(--brand)'}"></i></div><b>${o.fmt ? o.fmt(r.v) : SM.num(r.v)}</b></div>`).join('')}</div>`;
  }
};
SM.bar = (pct, c) => `<div class="pbar"><i style="width:${Math.min(100, pct).toFixed(1)}%;${c ? 'background:' + c : ''}"></i></div>`;

/* ================= ОБОЛОЧКА ДЕСКТОПНОЙ ПАНЕЛИ =================
   SM.desk(el, {
     who:{init, name, sub, color}, groups:[{t:'Раздел', items:[{id, ic, l, n?}]}],
     page: id => html,          // контент main для страницы
     after?: (mainEl, id) => {}, // повесить обработчики после рендера
     foot?: html
   }) → { go(id), render(), id }  */
SM.desk = (el, cfg) => {
  const api = { id: cfg.start || cfg.groups[0].items[0].id };
  api.render = () => {
    const groups = typeof cfg.groups === 'function' ? cfg.groups() : cfg.groups;
    const who = typeof cfg.who === 'function' ? cfg.who() : cfg.who;
    const curIt = groups.reduce((a, g) => a.concat(g.items), []).find(it => it.id === api.id) || {};
    el.innerHTML = `<div class="panel"><div class="mbar"><button class="mb-btn" aria-label="${SM.L('Меню', 'Мәзір', 'Menu')}" onclick="this.closest('.panel').classList.add('open')">${SM.ic('menu', 20)}</button><b>${curIt.l || ''}</b>${curIt.n ? `<span class="badge b-brand plain">${curIt.n}</span>` : ''}</div><div class="side-ov" onclick="this.closest('.panel').classList.remove('open')"></div><aside class="side">
      <div class="who">${who.logo ? SM.logo(38) : `<i style="background:${who.color || 'var(--brand)'}">${who.init}</i>`}<div><b>${who.name}</b><span>${who.sub}</span></div></div>
      <nav>${groups.map(g => `<div class="grp">${g.t}</div>` + g.items.map(it => `<button data-nav="${it.id}" class="${it.id === api.id ? 'on' : ''}">${SM.ic(it.ic, 18)}<span>${it.l}</span>${it.n ? `<span class="n">${it.n}</span>` : ''}</button>`).join('')).join('')}</nav>
      <div class="foot">${cfg.foot ? (typeof cfg.foot === 'function' ? cfg.foot() : cfg.foot) : ''}</div></aside>
      <main class="main" id="main-${cfg.key || 'x'}">${cfg.page(api.id)}</main></div>`;
    if (SM.visit) SM.visit((cfg.key || 'x') + ':' + api.id);
    el.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => api.go(b.dataset.nav));
    const m = el.querySelector('.main'); if (cfg.after) cfg.after(m, api.id);
  };
  api.go = id => { api.id = id; api.render(); const m = el.querySelector('.main'); if (m) m.scrollTop = 0; if (window.innerWidth <= 900) window.scrollTo(0, 0); };
  api.refresh = () => { const m = el.querySelector('.main'); const st = m ? m.scrollTop : 0; api.render(); const m2 = el.querySelector('.main'); if (m2) m2.scrollTop = st; };
  return api;
};
/* Заголовок страницы */
SM.phead = (title, sub, right) => `<div class="phead"><div><h1 class="h1">${title}</h1>${sub ? `<p class="h1s">${sub}</p>` : ''}</div><div class="sp"></div>${right || ''}</div>`;
SM.kpi = (k, v, d, cls) => `<div class="kpi ${cls || ''}"><div class="k">${k}</div><div class="v">${v}</div>${d ? `<div class="d">${d}</div>` : ''}</div>`;
SM.delta = (n, suffix) => `<span class="dlt ${n >= 0 ? 'up' : 'dn'}">${SM.ic(n >= 0 ? 'trend-up' : 'trend-down', 13)}${n >= 0 ? '+' : ''}${SM.pct(n)}${suffix ? ' ' + suffix : ''}</span>`;

SM.apps = {};
window.L = SM.L;
})();
