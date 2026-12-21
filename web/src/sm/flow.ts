// @ts-nocheck — logic ported verbatim from prototype/js/flow.js; typed progressively.
import { SM } from './sm';

/* Sauda Market — бизнес-процессы, общие для трёх приложений (клиент, агент, админка).
   Модель 7.0: продавец для покупателя — Sauda Market, товар отгружают заводы (покупатель их не видит).
   Заказ: магазин или агент оформил → документ в 1С Sauda и заказы заводам → подтверждён → сборка → в пути → магазин принял.
   Деньги: лимит отсрочки резервируется при заказе, долг появляется при доставке, оплата Kaspi закрывает его в 1С Sauda.
   Плюс бонусы и акции, претензии с арбитражем Sauda, модерация товаров и акций, уведомления и журнал действий. */
const L = SM.L;
const pad = n => String(n).padStart(2, '0');
const now = () => { const d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
SM.now = now;
SM.addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
/* Текст сразу на трёх языках: SM.TL(() => L(...) + SM.money(x)) → {ru, kk, en} */
SM.TL = f => { const cur = SM.lang, r = {}; ['ru', 'kk', 'en'].forEach(l => { SM.lang = l; r[l] = f(); }); SM.lang = cur; return r; };
const TL = SM.TL;
const ME = () => SM.D.me.shop;

/* ---------- справочники ---------- */
SM.FLOW = ['new', 'erp', 'picking', 'shipping', 'delivered'];
SM.stepIx = s => SM.FLOW.indexOf(s);
SM.DEFER = { transfer: 3, delay14: 14, delay30: 30, consign: 30 };
SM.ONDELIV = ['now', 'card', 'qr'];   // оплата курьеру при доставке
SM.isDefer = p => !!SM.DEFER[p];
SM.DISPUTE = {
  short:   { ic: 'box',   t: { ru: 'Недовоз — привезли меньше', kk: 'Толық әкелмеді', en: 'Short delivery' } },
  damaged: { ic: 'alert', t: { ru: 'Повреждён товар', kk: 'Тауар зақымдалған', en: 'Damaged goods' } },
  wrong:   { ic: 'repeat', t: { ru: 'Привезли не тот товар', kk: 'Басқа тауар әкелді', en: 'Wrong product' } },
  late:    { ic: 'clock', t: { ru: 'Опоздание доставки', kk: 'Жеткізу кешікті', en: 'Late delivery' } }
};

/* ---------- уведомления, журнал, отметки сценария ---------- */
SM.notify = (to, n) => { SM.S.nseq = (SM.S.nseq || 0) + 1; SM.S.notif.unshift(Object.assign({ id: 'nt' + SM.S.nseq, to, tm: now(), u: 1, at: Date.now() }, n)); SM.S.notif = SM.S.notif.slice(0, 60); };
SM.notifs = to => SM.S.notif.filter(n => n.to === to);
SM.log = (who, t, ic) => { SM.S.events.unshift({ tm: now(), who, t, ic: ic || 'history' }); SM.S.events = SM.S.events.slice(0, 80); };
const mark = k => { SM.S.flags['e:' + k] = Date.now(); };
let flagT;
/* Отметка «экран открыт» пишется, только если она что-то меняет (первый визит или есть событие новее прошлого визита).
   Иначе две открытые вкладки бесконечно перерисовывали бы друг друга через событие storage. */
SM.visit = id => {
  const k = 'v:' + id, prev = SM.S.flags[k] || 0;
  if (prev && !Object.keys(SM.S.flags).some(f => f.startsWith('e:') && SM.S.flags[f] >= prev)) return;
  SM.S.flags[k] = Date.now(); SM.persist(); clearTimeout(flagT); flagT = setTimeout(() => SM.emit('flag'), 0);
};
SM.seenAfter = (page, ev) => (SM.S.flags['v:' + page] || 0) > (SM.S.flags['e:' + ev] || Infinity);
const stamp = (id, s) => { (SM.S.hist[id] = SM.S.hist[id] || {})[s] = now(); };
SM.hist = id => SM.S.hist[id] || {};
SM.erpNo = o => 'ЗК-' + (108000 + (parseInt(String(o.id).replace(/\D/g, ''), 10) % 1000));

/* ---------- бонусы, акции, товары ---------- */
SM.bonusBal = d => Math.max(0, (SM.D.bonus[d] || 0) + (SM.S.bonusEarn[d] || 0) - (SM.S.bonusUse[d] || 0));
SM.isLive = x => !x.isNew || SM.S.mod[x.id] === 'ok';
SM.promosAll = () => SM.D.promos.concat(SM.S.promosNew || []).filter(SM.isLive);
SM.modState = id => SM.S.mod[id] === 'ok' ? 'ok' : SM.S.mod[id] === 'no' ? 'no' : 'review';

/* ---------- долги и лимит отсрочки ---------- */
SM.debtsAll = () => SM.S.debts.concat(SM.D.debts);
SM.debtLeft = d => SM.S.paid[d.id] ? 0 : Math.max(0, d.amount - (SM.S.credit[d.id] || 0));
SM.debtsOf = (shop, dist) => SM.debtsAll().filter(d => (!shop || d.shop === shop) && (!dist || d.dist === dist));
SM.debtOfOrder = id => SM.debtsAll().find(d => d.order === id);
SM.toPay = o => o.total - (o.bonus || 0);
SM.reserved = shop => SM.S.orders.filter(o => o.shop === shop && SM.isDefer(o.pay) && !['delivered', 'cancelled'].includes(o.status)).reduce((s, o) => s + SM.toPay(o), 0);
SM.debtOpen = shop => SM.debtsOf(shop).reduce((s, d) => s + SM.debtLeft(d), 0);
SM.limitUsed = shop => SM.debtOpen(shop) + SM.reserved(shop);
SM.limitLeft = shop => SM.shop(shop).limit - SM.limitUsed(shop);

/* ---------- факторинг: банк-партнёр сразу платит Sauda за заказ, магазин гасит банку через 30–90 дней ---------- */
SM.FACT = { limit: 8000000, max: 10000000, fee: 1.5, terms: [30, 60, 90] };
SM.fFee = o => Math.round(SM.toPay(o) * SM.FACT.fee * (o.fTerm || 30) / 30 / 100);
SM.fDue = o => SM.addDays(o.fFrom || SM.addDays(o.date, SM.dist(o.dist).delivery), o.fTerm || 30);
SM.factorDeals = shop => SM.S.orders.filter(o => o.shop === shop && o.pay === 'factor' && o.status !== 'cancelled');
SM.fLeft = o => SM.S.fpaid[o.id] ? 0 : SM.toPay(o) + SM.fFee(o);
SM.factorUsed = shop => SM.factorDeals(shop).filter(o => !SM.S.fpaid[o.id]).reduce((s, o) => s + SM.toPay(o), 0);
SM.factorOn = () => SM.S.factor.st === 'on';
SM.factorLeft = shop => SM.factorOn() ? SM.FACT.limit - SM.factorUsed(shop) : 0;
SM.factorApply = cb => {
  if (SM.S.factor.st !== 'none') return; const sh = SM.shop(ME());
  SM.S.factor = { st: 'review', at: now() }; mark('fapply');
  SM.log(sh.name, TL(() => L('подал заявку на факторинг · подписано ЭЦП', 'факторингке өтінім берді · ЭЦҚ-мен қол қойылды', 'applied for factoring · signed with e-signature')), 'bank');
  SM.save();
  setTimeout(() => {
    SM.S.factor = { st: 'on', at: now() }; mark('fon');
    SM.notify('shop', { ic: 'bank', go: ['factoring'], t: TL(() => L('Факторинг одобрен', 'Факторинг мақұлданды', 'Factoring approved') + ' · ' + SM.money(SM.FACT.limit)), d: TL(() => L('Банк-партнёр оплатит заказы Sauda, вы — через 30–90 дней', 'Серіктес банк тапсырыстарды Sauda-ға төлейді, сіз — 30–90 күннен кейін', 'The partner bank pays Sauda, you repay in 30–90 days')) });
    SM.log('Sauda', TL(() => L('банк-партнёр одобрил факторинг', 'серіктес банк факторингті мақұлдады', 'the partner bank approved factoring') + ` · ${SM.nm(sh.name)} · ${SM.money(SM.FACT.limit)}`), 'bank');
    SM.save(); if (cb) cb();
  }, 2600);
};
SM.factorRepay = id => {
  const o = SM.order(id); if (!o || o.pay !== 'factor' || SM.S.fpaid[id]) return;
  const amt = SM.fLeft(o); SM.S.fpaid[id] = { tm: now(), amt }; mark('frepay');
  SM.log(SM.shop(o.shop).name, TL(() => L('погасил факторинг через Kaspi', 'факторингті Kaspi арқылы өтеді', 'repaid factoring via Kaspi') + ` ${id} · ${SM.money(amt)}`), 'card');
  SM.save();
};

/* Оплата заказа: что показать магазину / админке */
SM.payState = o => {
  if (o.status === 'cancelled') return { k: 'none', c: 'gray', t: L('Отменён — оплаты нет', 'Бас тартылды — төлем жоқ', 'Cancelled — nothing to pay') };
  const dbt = SM.debtOfOrder(o.id);
  if (dbt) { const left = SM.debtLeft(dbt); const over = left && dbt.due < SM.TODAY;
    return left ? { k: 'debt', c: over ? 'red' : 'amber', dbt, left, t: (over ? L('Просрочено', 'Мерзімі өтті', 'Overdue') : L('Счёт к оплате до', 'Шотты төлеу мерзімі', 'Invoice due')) + ' ' + SM.date(dbt.due) + ' · ' + SM.money(left) }
      : { k: 'paid', c: 'green', dbt, t: L('Оплачено', 'Төленді', 'Paid') + (SM.S.paid[dbt.id] && SM.S.paid[dbt.id].tm ? ' ' + L('через Kaspi в', 'Kaspi арқылы', 'via Kaspi at') + ' ' + SM.S.paid[dbt.id].tm : '') }; }
  if (o.pay === 'factor') {
    if (o.status !== 'delivered') return { k: 'reserve', c: 'brand', t: L('Факторинг · банк-партнёр оплатит заказ после доставки', 'Факторинг · серіктес банк жеткізуден кейін тапсырысты төлейді', 'Factoring · the partner bank pays on delivery') };
    if (SM.S.fpaid[o.id]) return { k: 'paid', c: 'green', t: L('Оплачено банком-партнёром · факторинг погашен', 'Серіктес банк төледі · факторинг өтелді', 'Paid by the partner bank · factoring repaid') };
    return { k: 'factor', c: 'green', t: L('Оплачено банком-партнёром · факторинг до', 'Серіктес банк төледі · факторинг мерзімі', 'Paid by the partner bank · factoring due') + ' ' + SM.date(SM.fDue(o)) };
  }
  if (o.pay === 'kaspi') return { k: 'paid', c: 'green', t: L('Оплачено удалённо через Kaspi', 'Kaspi арқылы қашықтан төленді', 'Paid remotely via Kaspi') };
  if (SM.ONDELIV.includes(o.pay)) { const st = SM.S.settle[o.id]; return o.status === 'delivered' ? { k: 'paid', c: 'green', t: L('Оплачено курьеру', 'Курьерге төленді', 'Paid to the courier') + ' · ' + SM.tx(SM.D.pays[(st && st.how) || o.pay]) + (st && st.tm ? ' · ' + st.tm : '') } : { k: 'later', c: 'gray', t: L('Оплата при получении', 'Алғанда төлеу', 'Pay on delivery') + ' · ' + SM.tx(SM.D.pays[o.pay]) }; }
  if (o.pay === 'transfer') return { k: 'reserve', c: 'brand', t: L('Перевод по счёту · счёт придёт после доставки, оплата в течение 3 дней', 'Шот бойынша аударым · шот жеткізуден кейін келеді, 3 күн ішінде төлеу', 'Bank transfer · invoice after delivery, pay within 3 days') };
  return { k: 'reserve', c: 'brand', t: L('Отсрочка', 'Кейінге қалдыру', 'Deferred') + ' ' + SM.DEFER[o.pay] + ' ' + L('дн. с даты доставки · лимит зарезервирован', 'күн жеткізуден бастап · лимит брондалды', 'days from delivery · limit reserved') };
};

/* ================= ЗАКАЗ ================= */
/* Создать заказ: продавец один — Sauda ('sm'); заводы видны только внутри (SM.facsOf). opts: {shop, pay, src, bonus:{distId: ₸}} */
SM.placeOrder = (items, opts = {}) => {
  const groups = {};
  items.forEach(it => { (groups[it.dist] = groups[it.dist] || []).push(it); });
  const shop = opts.shop || ME(); const time = now();
  const made = Object.keys(groups).map(dist => {
    const lines = groups[dist].map(it => ({ pid: it.pid, qty: it.qty, price: SM.offer(it.pid, dist).price }));
    const total = lines.reduce((s, x) => s + x.qty * x.price, 0);
    const o = { id: 'SM-' + (++SM.S.seq), shop, dist, items: lines, total, status: 'new', src: opts.src || groups[dist][0].src || 'app',
      pay: opts.pay || 'now', date: SM.TODAY, time, erpNo: null, fresh: true, bonus: 0, promo: {} };
    const bon = Math.min((opts.bonus || {})[dist] || 0, SM.bonusBal(dist));
    if (bon > 0) { o.bonus = bon; SM.S.bonusUse[dist] = (SM.S.bonusUse[dist] || 0) + bon; }
    if (SM.loyOnPlace) SM.loyOnPlace(o, opts);
    /* накопительные акции и N+1 — прогресс сразу, подарок едет в этом же заказе */
    SM.promosAll().forEach(pr => {
      if (pr.dist !== dist || pr.type === 'discount' || pr.type === 'bonus') return;
      const add = pr.unit === 'money' ? total : lines.filter(x => (pr.pids || []).includes(x.pid)).reduce((s, x) => s + x.qty, 0);
      if (!add) return;
      const before = SM.promoProgress(pr);
      SM.S.promo[pr.id] = (SM.S.promo[pr.id] || 0) + add; o.promo[pr.id] = add;
      if (pr.type === 'nplus1') { const free = Math.floor(add / pr.target);   /* N+1 counts within ONE order (client rule, 2026-12-21) */
        if (free > 0) { const gp = pr.pids.find(pid => lines.some(x => x.pid === pid)) || pr.pids[0]; o.items.push({ pid: gp, qty: free, price: 0, gift: pr.id }); } }
    });
    if (o.pay === 'kaspi') o.paid = true;
    if (o.pay === 'factor') o.fTerm = (opts.fTerm || {})[dist] || 30;
    SM.S.orders.unshift(o); stamp(o.id, 'new'); mark('order'); SM.reserve(o);
    const sh = SM.shop(shop), d = SM.dist(dist);
    if (o.src === 'rep' && shop === ME()) SM.notify('shop', { ic: 'users', go: ['order', o.id], t: TL(() => L('Агент Sauda оформил заказ', 'Sauda агенті тапсырыс берді', 'A Sauda agent placed an order') + ' ' + o.id), d: TL(() => SM.nm(SM.agent().name) + ' · ' + SM.money(total) + ' · ' + L('проверьте состав', 'құрамын тексеріңіз', 'please check the items')) });
    SM.notify('fac', { dist, ic: 'receipt', go: ['orders', o.id], t: TL(() => L('Новый заказ', 'Жаңа тапсырыс', 'New order') + ' ' + o.id), d: TL(() => SM.nm(sh.name) + ' · ' + SM.money(total) + ' · ' + SM.tx(SM.D.sources[o.src])) });
    SM.log(sh.name, TL(() => L('оформил заказ', 'тапсырыс берді', 'placed order') + ` ${o.id} → ${SM.nm(d.name)} · ${SM.money(total)} · ${SM.tx(SM.D.pays[o.pay])}`), 'receipt');
    if (o.pay === 'kaspi') SM.log(sh.name, TL(() => L('оплатил через Kaspi', 'Kaspi арқылы төледі', 'paid via Kaspi') + ` ${o.id} · ${SM.money(SM.toPay(o))}`), 'card');
    return o;
  });
  SM.save();
  /* через ~2,5 с интеграция создаёт «Заказ клиента» в 1С Sauda и раскладывает его по заводам */
  setTimeout(() => {
    made.forEach(m => { const x = SM.S.orders.find(y => y.id === m.id); if (!x || x.status === 'cancelled' || x.erpNo) return;
      x.erpNo = SM.erpNo(x); mark('erp');
      SM.log('Sauda', TL(() => L('1С: создан «Заказ клиента»', '1С: «Клиент тапсырысы» жасалды', '1C: customer order created') + ` ${x.erpNo} ← ${x.id} · ` + L('заказы заводам', 'зауыттарға тапсырыс', 'factory orders') + ': ' + SM.facsOf(x).map(f => SM.nm(SM.fac(f).name)).join(', ')), 'database');
      /* заводы подтверждают автоматически; сборку и отгрузку в демо двигает админка */
      setTimeout(() => { const y = SM.S.orders.find(z => z.id === x.id); if (y && y.status === 'new') SM.setStatus(y.id, 'erp', 'auto'); }, 3500);
    });
    SM.save();
  }, 2500);
  return made;
};

/* Сменить статус заказа. by: 'dist' | 'shop' | 'admin' | 'auto' */
SM.setStatus = (id, s, by) => {
  const o0 = SM.order(id); if (!o0 || o0.status === s) return;
  const ex = SM.S.orders.find(x => x.id === id);
  if (ex) { ex.status = s; ex.fresh = false; if (s !== 'cancelled' && !ex.erpNo) ex.erpNo = SM.erpNo(ex); }
  else SM.S.status[id] = s;
  stamp(id, s); mark('st:' + s);
  const o = SM.order(id); const sh = SM.shop(o.shop), d = SM.dist(o.dist); const mine = o.shop === ME();
  const who = by === 'shop' ? sh.name : by === 'admin' ? 'Sauda' : d.name;
  const toShop = (ic, t, dd, go) => { if (mine) SM.notify('shop', { ic, t, d: dd, go: go || ['order', id] }); };
  if (s === 'erp') toShop('check-c', TL(() => L('Заказ подтверждён', 'Тапсырыс расталды', 'Order confirmed') + ' · ' + id), TL(() => SM.nm(d.name) + ' · ' + L('доставка', 'жеткізу', 'delivery') + ' ' + SM.date(SM.addDays(SM.TODAY, d.delivery))));
  if (s === 'picking') toShop('box', TL(() => L('Заказ собирают на складе', 'Тапсырыс қоймада жиналуда', 'Your order is being picked') + ' · ' + id), TL(() => SM.nm(d.name)));
  if (s === 'shipping') toShop('truck', TL(() => L('Заказ в пути', 'Тапсырыс жолда', 'Order on the way') + ' · ' + id), TL(() => L('Курьер', 'Курьер', 'Courier') + ' ' + SM.nm(SM.courierOf(o).name) + ' · ' + L('приедет через ~40 минут', '~40 минуттан кейін', 'arriving in ~40 min')));
  if (s === 'delivered') {
    const terms = SM.DEFER[o.pay];
    if (terms && !SM.debtOfOrder(id)) {
      const dbt = { id: 'dn-' + id, shop: o.shop, dist: o.dist, order: id, amount: SM.toPay(o), issued: SM.TODAY, due: SM.addDays(SM.TODAY, terms), terms, consign: o.pay === 'consign' };
      SM.S.debts.unshift(dbt); mark('debt');
      toShop('clock', TL(() => L('Счёт к оплате до', 'Шотты төлеу мерзімі', 'Invoice due') + ' ' + SM.date(dbt.due) + ' · ' + SM.money(dbt.amount)), TL(() => SM.nm(d.name) + ' · ' + L('оплатить можно через Kaspi в разделе «Долги»', '«Қарыздар» бөлімінде Kaspi арқылы төлеуге болады', 'pay via Kaspi in “Debts”')), ['debts']);
    }
    if (SM.ONDELIV.includes(o.pay) && ex) ex.paid = true;
    if (o.pay === 'factor' && ex && !ex.fFrom) {
      ex.fFrom = SM.TODAY; mark('fbank');
      SM.notify('fac', { dist: o.dist, ic: 'bank', go: ['orders', id], t: TL(() => L('Банк оплатил заказ', 'Банк тапсырысты төледі', 'The bank paid the order') + ' ' + id + ' · ' + SM.money(SM.toPay(o))), d: TL(() => SM.nm(sh.name) + ' · ' + L('факторинг Sauda: деньги сегодня, дебиторки нет', 'Sauda факторингі: ақша бүгін, дебиторлық жоқ', 'Sauda factoring: paid today, no receivable')) });
      toShop('bank', TL(() => L('Банк оплатил ваш заказ', 'Банк тапсырысыңызды төледі', 'The bank paid for your order') + ' · ' + id), TL(() => L('Погасить до', 'Өтеу мерзімі', 'Repay by') + ' ' + SM.date(SM.fDue(ex)) + ' · ' + SM.money(SM.fLeft(ex))), ['factoring']);
      SM.log('Sauda', TL(() => L('факторинг: банк-партнёр перечислил', 'факторинг: серіктес банк аударды', 'factoring: the partner bank paid') + ` ${SM.money(SM.toPay(o))} → ${SM.nm(d.name)} · ${id}`), 'bank');
    }
    let earned = 0;
    SM.promosAll().filter(pr => pr.dist === o.dist && pr.type === 'bonus').forEach(pr => {
      const base = o.items.filter(i => !(pr.pids || []).length || pr.pids.includes(i.pid)).reduce((t, i) => t + i.qty * i.price, 0);
      earned += Math.round(base * pr.pct / 100); });
    if (earned) { SM.S.bonusEarn[o.dist] = (SM.S.bonusEarn[o.dist] || 0) + earned; if (ex) ex.earned = earned; }
    SM.S.fee[id] = SM.feeOf(o); mark('delivered');
    if (SM.loyOnDelivered) SM.loyOnDelivered(o, ex);
    toShop('check-c', TL(() => L('Заказ доставлен', 'Тапсырыс жеткізілді', 'Order delivered') + ' · ' + id), TL(() => (earned ? '+' + SM.num(earned) + ' ' + L('бонусов', 'бонус', 'bonus') + ' · ' : '') + L('оцените доставку', 'жеткізуді бағалаңыз', 'rate the delivery')));
    if (by === 'shop') SM.notify('fac', { dist: o.dist, ic: 'check-c', go: ['orders', id], t: TL(() => L('Клиент принял заказ', 'Клиент тапсырысты қабылдады', 'Client accepted the order') + ' ' + id), d: TL(() => SM.nm(sh.name)) });
    SM.log('Sauda', TL(() => L('кешбэк от заводов', 'зауыттардан кешбэк', 'factory cashback') + ` ${SM.pct(100 * SM.S.fee[id] / o.total, 1)} ${L('по', 'бойынша', 'on')} ${id}: ${SM.money(SM.S.fee[id])}`), 'coins');
  }
  if (s === 'cancelled' && ex) {
    if (ex.bonus) SM.S.bonusUse[o.dist] = (SM.S.bonusUse[o.dist] || 0) - ex.bonus;
    Object.keys(ex.promo || {}).forEach(k => { SM.S.promo[k] = (SM.S.promo[k] || 0) - ex.promo[k]; });
    ex.items = ex.items.filter(i => !i.gift);
    if (SM.loyOnCancel) SM.loyOnCancel(o, ex);
    SM.unreserve(ex);
    if (by === 'shop') SM.notify('fac', { dist: o.dist, ic: 'x', go: ['orders', id], t: TL(() => L('Клиент отменил заказ', 'Клиент тапсырыстан бас тартты', 'Client cancelled order') + ' ' + id), d: TL(() => SM.nm(sh.name)) });
    else toShop('x', TL(() => L('Заказ отменён', 'Тапсырыс жойылды', 'Order cancelled') + ' · ' + id), TL(() => SM.nm(d.name) + ' · ' + L('лимит и бонусы вернулись', 'лимит пен бонустар қайтарылды', 'limit and bonuses restored')));
  }
  SM.log(who, TL(() => `${id}: ${SM.status(s)}` + (s === 'delivered' && by === 'shop' ? ' · ' + L('подтверждено магазином', 'дүкен растады', 'confirmed by the shop') : '')), s === 'delivered' ? 'check-c' : s === 'cancelled' ? 'x' : 'refresh');
  SM.save();
};

/* Оплата долга (Kaspi) — сразу закрывается в 1С Sauda */
SM.payDebt = (id, how, cb) => {
  const dbt = SM.debtsAll().find(x => x.id === id); if (!dbt || SM.S.paid[id]) return;
  const amt = SM.debtLeft(dbt); cb = Math.min(cb || 0, amt); SM.S.paid[id] = { tm: now(), amt, how: how || 'kaspi', cb }; mark('paid');
  if (SM.loyOnPaid) SM.loyOnPaid(dbt, amt, cb);
  const sh = SM.shop(dbt.shop), d = SM.dist(dbt.dist);
  SM.notify('fac', { dist: dbt.dist, ic: 'card', go: ['debts'], t: TL(() => L('Оплата', 'Төлем', 'Payment') + ' ' + SM.money(amt) + ' · Kaspi'), d: TL(() => SM.nm(sh.name) + ' · ' + dbt.order + ' · ' + L('долг закрыт в 1С', 'қарыз 1С-те жабылды', 'debt closed in 1C')) });
  SM.log(sh.name, TL(() => L('оплатил долг через Kaspi', 'қарызды Kaspi арқылы төледі', 'paid a debt via Kaspi') + ` ${SM.money(amt)} → ${SM.nm(d.name)} · ${dbt.order}`), 'card');
  SM.save();
};

/* ================= ПРЕТЕНЗИИ ================= */
SM.disputeOf = orderId => SM.S.disputes.find(x => x.order === orderId);
SM.openDispute = (orderId, type, pid) => {
  const o = SM.order(orderId); const line = o.items.find(i => i.pid === pid && !i.gift) || o.items.find(i => !i.gift);
  const ds = { id: 'CL-' + (3101 + SM.S.disputes.length), order: orderId, shop: o.shop, dist: o.dist, type, pid: line.pid, qty: 1, amount: type === 'late' ? 0 : line.price, status: 'open', date: SM.TODAY, tm: now() };
  SM.S.disputes.unshift(ds); mark('dispute');
  const sh = SM.shop(o.shop);
  SM.notify('admin', { dist: o.dist, ic: 'alert', go: ['orders', 'disp'], t: TL(() => L('Претензия', 'Шағым', 'Claim') + ' ' + ds.id + ' · ' + orderId), d: TL(() => SM.nm(sh.name) + ' · ' + SM.tx(SM.DISPUTE[type].t) + (ds.amount ? ' · ' + SM.money(ds.amount) : '')) });
  SM.log(sh.name, TL(() => L('открыл претензию', 'шағым ашты', 'opened claim') + ` ${ds.id} ${L('по', 'бойынша', 'on')} ${orderId}: ${SM.tx(SM.DISPUTE[type].t)}`), 'alert');
  SM.save(); return ds;
};
/* how: refund — вернуть деньги (уменьшить долг или зачесть в следующий заказ); redeliver — довезти; reject — отказ → арбитраж Sauda;
   admin: shop — решение в пользу магазина (как refund); dist — отклонить (завод подтвердил отгрузку полностью) */
SM.resolveDispute = (id, how, by) => {
  const ds = SM.S.disputes.find(x => x.id === id); if (!ds) return;
  const d = SM.dist(ds.dist), sh = SM.shop(ds.shop); const mine = ds.shop === ME();
  ds.by = by; ds.rtm = now();
  if (how === 'reject') { ds.status = 'arbitration'; mark('arb');
    SM.notify('admin', { ic: 'shield', go: ['orders', 'disp'], t: TL(() => L('Спор на арбитраж', 'Дау арбитражға', 'Dispute escalated') + ' · ' + ds.id), d: TL(() => SM.nm(d.name) + ' ↔ ' + SM.nm(sh.name)) }); }
  else if (how === 'redeliver') { ds.status = 'resolved'; ds.res = 'redeliver'; }
  else if (how === 'refund' || how === 'shop') { ds.status = 'resolved'; ds.res = 'refund';
    const dbt = SM.debtOfOrder(ds.order);
    if (dbt && SM.debtLeft(dbt) > 0) { SM.S.credit[dbt.id] = (SM.S.credit[dbt.id] || 0) + ds.amount; ds.how = 'debt'; }
    else { SM.S.bonusEarn[ds.dist] = (SM.S.bonusEarn[ds.dist] || 0) + ds.amount; ds.how = 'wallet'; } }
  else if (how === 'dist') { ds.status = 'closed'; ds.res = 'rejected'; }
  if (ds.status !== 'arbitration') mark('disputeRes');
  if (mine) SM.notify('shop', { ic: ds.status === 'arbitration' ? 'shield' : ds.res === 'rejected' ? 'x' : 'check-c', go: ['order', ds.order], t: TL(() => L('Претензия', 'Шағым', 'Claim') + ' ' + ds.id + ': ' + SM.disputeRes(ds)), d: TL(() => SM.nm(d.name) + ' · ' + ds.order) });
  SM.log(by === 'admin' ? 'Sauda' : d.name, TL(() => `${ds.id}: ${SM.disputeRes(ds)}`), 'shield');
  SM.save();
};
SM.disputeRes = ds => ds.status === 'open' ? L('на рассмотрении в Sauda, ответ до 24 часов', 'Sauda қарауда, жауап 24 сағатқа дейін', 'under review by Sauda, reply within 24 hours')
  : ds.status === 'arbitration' ? L('Sauda сверяет отгрузку с заводом', 'Sauda жөнелтуді зауытпен салыстыруда', 'Sauda is checking the shipment with the factory')
  : ds.res === 'redeliver' ? L('довезут со следующей доставкой', 'келесі жеткізумен әкеледі', 'will be delivered with the next run')
  : ds.res === 'rejected' ? L('отклонена — отгрузка подтверждена полностью', 'қабылданбады — жөнелту толық расталды', 'rejected — the shipment was confirmed in full')
  : ds.how === 'debt' ? L('долг уменьшен на', 'қарыз азайтылды:', 'debt reduced by') + ' ' + SM.money(ds.amount)
  : L('зачтено в следующий заказ', 'келесі тапсырысқа есептелді', 'credited to the next order') + ' ' + SM.money(ds.amount);

/* ================= МОДЕРАЦИЯ ================= */
SM.moderate = (id, v) => {
  SM.S.mod[id] = v;
  const p = (SM.S.products || []).find(x => x.id === id), pr = (SM.S.promosNew || []).find(x => x.id === id);
  if (p || pr) {
    const it = p || pr; const ok = v === 'ok'; mark(p ? (ok ? 'productOk' : 'productNo') : (ok ? 'promoOk' : 'promoNo'));
    SM.notify('fac', { dist: it.dist, ic: ok ? 'check-c' : 'x', go: [p ? 'products' : 'promos'], t: TL(() => (p ? L('Карточка', 'Карточка', 'Product card') : L('Акция', 'Акция', 'Promotion')) + ' ' + (ok ? L('одобрена', 'мақұлданды', 'approved') : L('отклонена', 'қабылданбады', 'rejected'))), d: TL(() => SM.tx(p ? p.n : pr.t)) });
    if (pr && ok) SM.notify('shop', { ic: 'gift', go: ['promos'], t: TL(() => L('Новая акция', 'Жаңа акция', 'New promotion') + ': ' + SM.tx(pr.t)), d: TL(() => SM.brand(pr.brand) ? SM.brand(pr.brand).name : 'Sauda') });
    SM.log('Sauda', TL(() => (p ? L('модерация карточки', 'карточка модерациясы', 'card review') : L('модерация акции', 'акция модерациясы', 'promo review')) + ` «${SM.tx(p ? p.n : pr.t)}»: ${ok ? L('одобрено', 'мақұлданды', 'approved') : L('отклонено', 'қабылданбады', 'rejected')}`), 'shield');
  }
  SM.save();
};

/* ================= ИИ-АГЕНТ: кампания → ответ клиента → заказ ================= */
SM.agentCampaign = () => {
  const chat = { id: 'n' + Date.now(), shop: 's13', ch: 'whatsapp', status: 'waiting', amount: 0, time: L('сейчас', 'қазір', 'now'),
    msgs: [{ from: 'ai', ru: 'Акбота, добрый день! Давно не виделись. Для вас −3% на заказ и бесплатная доставка до пятницы. Привезти воду Elma и молоко Ақ Қар, как обычно?', kk: 'Ақбота, қайырлы күн! Көптен көрмедік. Сізге тапсырысқа −3% және жұмаға дейін тегін жеткізу. Әдеттегідей Elma суы мен Ақ Қар сүтін әкелейін бе?', en: 'Hi Akbota! It’s been a while. Here’s 3% off and free delivery until Friday. Shall I bring Elma water and Ak Kar milk as usual?' }] };
  SM.S.agentNew = [chat].concat(SM.S.agentNew || []); mark('agent');
  SM.log('Sauda', TL(() => L('ИИ-агент: кампания «спящие клиенты» — 140 сообщений в WhatsApp', 'ЖИ-агент: «ұйқыдағы клиенттер» науқаны — WhatsApp-та 140 хабар', 'AI agent: “dormant clients” campaign — 140 WhatsApp messages')), 'bot');
  SM.save();
  setTimeout(() => { const c = SM.S.agentNew.find(x => x.id === chat.id); if (!c) return;
    c.msgs.push({ from: 'shop', ru: 'Добрый! Да, привезите воду 6 блоков и молоко 4', kk: 'Сәлеметсіз бе! Иә, су 6 блок және сүт 4 әкеліңіз', en: 'Hi! Yes, bring 6 cases of water and 4 of milk' });
    c.status = 'typing'; SM.save(); }, 2500);
  setTimeout(() => { const c = SM.S.agentNew.find(x => x.id === chat.id); if (!c) return;
    const [o] = SM.placeOrder([{ pid: 'p06', dist: 'sm', qty: 6, src: 'agent' }, { pid: 'p09', dist: 'sm', qty: 4, src: 'agent' }], { shop: 's13', pay: 'transfer', src: 'agent' });
    c.msgs.push({ from: 'ai', ru: `Оформила заказ ${o.id} на ${SM.TL(() => SM.money(o.total)).ru}: вода Elma 6 блоков и молоко Ақ Қар 4. Привезём завтра до 13:00, оплата — отсрочка 14 дней.`, kk: `${o.id} тапсырысы рәсімделді, ${SM.TL(() => SM.money(o.total)).kk}: Elma суы 6 блок және Ақ Қар сүті 4. Ертең 13:00-ге дейін жеткіземіз, төлем — 14 күн кейін.`, en: `Order ${o.id} placed for ${SM.TL(() => SM.money(o.total)).en}: 6 cases of Elma water and 4 of Ak Kar milk. Delivery tomorrow before 13:00 on 14-day terms.` });
    c.status = 'ordered'; c.amount = o.total; c.order = o.id; mark('agentOrder'); SM.save(); }, 5500);
  return chat;
};


/* ================= ОСТАТКИ: живые, обновляются каждые 4 секунды ================= */
/* остаток = на складе (+ ночная приёмка) − брони демо-заказов − продажи других магазинов (тик от времени, одинаков во всех вкладках) */
const RATE = { p01: .9, p02: .4, p03: .2, p05: .3, p06: 1.2, p07: .4, p09: .7, p10: .3, p13: .2, p14: .25, p16: .3, p18: .2, p22: .4, p26: .2, p30: .2 };
SM.recvQty = pid => Object.keys(SM.S.recv).reduce((t, k) => { const r = SM.S.recv[k]; return t + (r.done && r.scan[pid] ? r.scan[pid] : 0); }, 0);
SM.stkBase = pid => { const p = SM.prod(pid); return (p && p.offers[0] ? p.offers[0].stock : 0) + SM.recvQty(pid); };
SM.stkTick = pid => { const r = RATE[pid] || 0; if (!r) return 0; const n = Math.floor((Date.now() - (SM.S.t0 || Date.now())) / 4000 * r); return pid === 'p14' ? n : Math.min(n, Math.floor(SM.stkBase(pid) * .3)); };
SM.stk = pid => Math.max(0, SM.stkBase(pid) - (SM.S.sold[pid] || 0) - SM.stkTick(pid));
SM.inStock = p => { p = typeof p === 'string' ? SM.prod(p) : p; return !!p && SM.stk(p.id) >= ((p.offers[0] || {}).minQty || 1); };
let hidKey = null;
setInterval(() => {
  SM.emit('stock');
  const k = SM.D.products.filter(p => !SM.inStock(p)).map(p => p.id).join(',');
  if (hidKey !== null && k !== hidKey) { SM.log('Sauda', TL(() => L('остаток закончился — позиция скрыта у покупателей', 'қалдық бітті — позиция сатып алушылардан жасырылды', 'out of stock — item hidden from buyers') + ': ' + k.split(',').filter(Boolean).map(id => SM.pname(id)).join(', ')), 'eye'); SM.emit('state'); }
  hidKey = k;
}, 4000);

/* ================= СКЛАД: бронь → сводный заказ → ночная приёмка → сборка → машины ================= */
SM.reserve = o => {
  const fs = {};
  o.items.forEach(i => { if (i.gift) return; const f = (SM.prod(i.pid) || {}).factory; SM.S.sold[i.pid] = (SM.S.sold[i.pid] || 0) + i.qty; SM.S.resv.push({ order: o.id, pid: i.pid, qty: i.qty, f, tm: now() }); fs[f] = (fs[f] || 0) + 1; });
  SM.log('Sauda', TL(() => L('бронь у заводов', 'зауыттарда бронь', 'reserved at factories') + ` · ${o.id} · ` + Object.keys(fs).map(f => SM.nm(SM.fac(f).name) + ' (' + fs[f] + ')').join(', ')), 'lock');
};
SM.unreserve = o => { if (!o) return; SM.S.resv.filter(r => r.order === o.id).forEach(r => { SM.S.sold[r.pid] = Math.max(0, (SM.S.sold[r.pid] || 0) - r.qty); }); SM.S.resv = SM.S.resv.filter(r => r.order !== o.id); };
/* сводный заказ заводу: брони других магазинов за день + брони демо */
SM.poLines = f => { const m = {}; SM.D.products.filter(p => p.factory === f).forEach(p => { const q = (SM.D.resv0[p.id] || 0); if (q) m[p.id] = q; });
  SM.S.resv.filter(r => r.f === f).forEach(r => { m[r.pid] = (m[r.pid] || 0) + r.qty; }); return Object.keys(m).map(pid => ({ pid, qty: m[pid], price: SM.prod(pid).offers[0].price })); };
SM.poSum = f => SM.poLines(f).reduce((t, l) => t + l.qty * l.price, 0);
SM.poSend = f => { if (SM.S.po[f]) return; SM.S.po[f] = now(); mark('po');
  SM.log('Sauda', TL(() => L('сводный заказ отправлен в 1С завода', 'жиынтық тапсырыс зауыт 1С-іне жіберілді', 'consolidated order sent to the factory 1C') + ` · ${SM.nm(SM.fac(f).name)} · ${SM.poLines(f).length} ${L('поз.', 'поз.', 'lines')} · ${SM.money(SM.poSum(f))}`), 'send'); SM.save(); };
/* ночная приёмка сканером */
SM.inb = id => SM.D.inbound.find(x => x.id === id);
SM.recvOf = id => SM.S.recv[id] || (SM.inb(id).st === 'done' ? { scan: Object.fromEntries(SM.inb(id).lines), done: '01:58', seed: 1 } : { scan: {} });
SM.recvScan = id => { const ib = SM.inb(id); const r = SM.S.recv[id] = SM.S.recv[id] || { scan: {} }; if (r.done) return null;
  const ln = ib.lines.find(([pid, q]) => (r.scan[pid] || 0) < q - (ib.short[pid] || 0)); if (!ln) return null;
  const [pid, q] = ln; r.scan[pid] = q - (ib.short[pid] || 0); mark('scan'); SM.save(); return { pid, q: r.scan[pid], short: ib.short[pid] || 0 }; };
SM.recvDone = id => { const ib = SM.inb(id); const r = SM.S.recv[id]; if (!r || r.done) return; r.done = now(); mark('recv');
  const sh = Object.keys(ib.short); const f = SM.fac(ib.factory);
  SM.log(SM.tx({ ru: 'Кладовщик', kk: 'Қоймашы', en: 'Storekeeper' }), TL(() => L('ночная приёмка завершена', 'түнгі қабылдау аяқталды', 'night receiving finished') + ` · ${SM.nm(f.name)} · ${Object.keys(r.scan).length} ${L('поз.', 'поз.', 'lines')}` + (sh.length ? ' · ' + L('акт расхождения', 'айырмашылық актісі', 'discrepancy report') + ': ' + sh.map(pid => SM.pname(pid) + ' −' + ib.short[pid]).join(', ') : '')), 'check-c');
  SM.save(); };
/* распределение по машинам: район магазина → машина, следующая свободная ячейка */
SM.loadOf = id => SM.S.load[id] || SM.D.load0[id] || null;
SM.vehOrders = v => SM.orders().filter(o => { const l = SM.loadOf(o.id); return l && l.veh === v && o.status !== 'cancelled'; });
SM.courierOf = o => { const l = SM.loadOf(o.id); const v = SM.D.vehicles.find(x => x.id === (l ? l.veh : SM.D.vehOf[o.shop] || 'v1')); return SM.D.couriers.find(c => c.id === v.courier); };
SM.loadOne = id => { const o = SM.order(id); if (!o || SM.loadOf(id)) return SM.loadOf(id); const v = SM.D.vehOf[o.shop] || 'v1';
  const used = SM.vehOrders(v).filter(x => x.status !== 'delivered').map(x => SM.loadOf(x.id).cell); let c = 1; while (used.includes(c)) c++;
  SM.S.load[id] = { veh: v, cell: c, tm: now() }; mark('load'); return SM.S.load[id]; };
SM.loadAuto = () => { const os = SM.orders().filter(o => o.status === 'picking' && !SM.loadOf(o.id)); os.forEach(o => SM.loadOne(o.id));
  if (os.length) SM.log(SM.tx({ ru: 'Логист', kk: 'Логист', en: 'Dispatcher' }), TL(() => L('распределил заказы по машинам', 'тапсырыстарды көліктерге бөлді', 'assigned orders to vehicles') + ': ' + os.length), 'truck');
  SM.save(); return os.length; };
SM.ship = id => { SM.loadOne(id); SM.setStatus(id, 'shipping', 'admin'); };
/* доставка: приёмка на планшете (подпись), возвраты, взаиморасчёт */
SM.retSum = (o, ret) => Object.keys(ret || {}).reduce((t, pid) => { const it = o.items.find(i => i.pid === pid && !i.gift); return t + (it ? it.price * ret[pid] : 0); }, 0);
SM.deliver = (id, d) => {
  const o = SM.order(id); if (!o || o.status === 'delivered') return;
  const ret = d.ret || {}; const rs = SM.retSum(o, ret); const ex = SM.S.orders.find(x => x.id === id);
  const due = SM.toPay(o) - rs;
  SM.S.settle[id] = { how: d.how || o.pay, amount: SM.ONDELIV.includes(d.how || o.pay) ? due : 0, ret, retSum: rs, tm: now(), sign: !!d.sign, by: SM.D.courierMe };
  if (rs && ex) { ex.items.forEach(i => { if (ret[i.pid] && !i.gift) i.qty = Math.max(0, i.qty - ret[i.pid]); }); ex.items = ex.items.filter(i => i.qty > 0); ex.total = ex.items.reduce((t, i) => t + i.qty * i.price, 0); }
  if (ex && d.how && d.how !== ex.pay && SM.ONDELIV.includes(d.how) && SM.ONDELIV.includes(ex.pay)) ex.pay = d.how;
  mark('deliver');
  const c = SM.D.couriers.find(x => x.id === SM.D.courierMe);
  SM.log(c.name, TL(() => L('доставил', 'жеткізді', 'delivered') + ` ${id} · ${SM.nm(SM.shop(o.shop).name)} · ${L('подпись на планшете', 'планшеттегі қолтаңба', 'signed on tablet')}` + (rs ? ' · ' + L('возврат', 'қайтару', 'return') + ' ' + SM.money(rs) : '') + (SM.S.settle[id].amount ? ' · ' + L('получено', 'алынды', 'collected') + ' ' + SM.money(SM.S.settle[id].amount) + ' · ' + SM.tx(SM.D.pays[SM.S.settle[id].how]) : '')), 'check-c');
  SM.setStatus(id, 'delivered', 'courier');
};
/* касса курьера за смену */
SM.cashOf = cid => Object.keys(SM.S.settle).filter(k => SM.S.settle[k].by === cid).reduce((m, k) => { const x = SM.S.settle[k]; m[x.how] = (m[x.how] || 0) + x.amount; return m; }, {});

/* ================= КЕШБЭК ОТ ЗАВОДОВ (доход Sauda) ================= */
/* кешбэк завода Sauda по каждой строке заказа — по договору с заводом (f.cb, %) */
SM.feeOf = o => Math.round((o.items || []).reduce((t, i) => { const f = SM.fac((SM.prod(i.pid) || {}).factory); return t + i.qty * i.price * (f ? f.cb || f.commission : 5) / 100; }, 0));

/* ================= АГЕНТ SAUDA: визит → обучение → первый заказ; всё уходит в Sales Doctor ================= */
SM.agent = id => SM.D.agents.find(a => a.id === (id || SM.D.agentMe));
SM.sdPush = t => { SM.S.sd.unshift({ tm: now(), t }); SM.S.sd = SM.S.sd.slice(0, 40); };
SM.routeAll = () => SM.D.route.concat(SM.S.routeNew || []);
SM.routeOf = vid => SM.routeAll().find(r => r.id === vid);
SM.vState = r => { const v = SM.S.visits[r.id]; return v && v.done ? 'done' : v && v.start ? 'work' : r.st; };
SM.vSteps = r => { const v = SM.S.visits[r.id]; return r.st === 'done' && !v ? SM.D.trainSteps.length : v ? Object.keys(v.steps).length : 0; };
SM.isLead = id => { const s = SM.shop(id); return !!(s && s.lead && !SM.S.onb[id]); };
const ag = () => SM.agent().name;
SM.visitStart = vid => {
  const r = SM.routeOf(vid); if (!r || SM.S.visits[vid]) return; const sh = SM.shop(r.shop);
  SM.S.visits[vid] = { start: now(), steps: {} }; mark('vstart');
  SM.sdPush(TL(() => `POST /visits/check-in · ${SM.nm(ag())} → ${SM.nm(sh.name)} · GPS 18 ${L('м от точки', 'м нүктеден', 'm from the outlet')}`));
  SM.log(ag(), TL(() => L('начал визит', 'сапарды бастады', 'started a visit') + ` · ${SM.nm(sh.name)}`), 'map');
  SM.save();
};
SM.visitStep = (vid, sid) => {
  const v = SM.S.visits[vid]; if (!v || v.done) return;
  if (v.steps[sid]) delete v.steps[sid]; else v.steps[sid] = now();
  mark('vstep'); SM.save();
};
SM.visitEnd = vid => {
  const r = SM.routeOf(vid), v = SM.S.visits[vid]; if (!r || !v || v.done) return; const sh = SM.shop(r.shop);
  v.done = now(); const n = Object.keys(v.steps).length, tot = SM.D.trainSteps.length;
  if (sh.lead && v.steps.install && v.steps.login && !SM.S.onb[sh.id]) { SM.S.onb[sh.id] = now(); mark('onboard'); }
  mark('vdone');
  SM.sdPush(TL(() => `POST /visits/${vid} · ${SM.nm(sh.name)} · ${L('обучение', 'оқыту', 'training')} ${n}/${tot}${v.order ? ' · ' + L('заказ', 'тапсырыс', 'order') + ' ' + v.order : ''}`));
  SM.log(ag(), TL(() => L('завершил визит', 'сапарды аяқтады', 'finished a visit') + ` · ${SM.nm(sh.name)} · ${L('обучение', 'оқыту', 'training')} ${n}/${tot}` + (SM.S.onb[sh.id] === v.done ? ' · ' + L('магазин подключён', 'дүкен қосылды', 'shop onboarded') : '')), 'check-c');
  SM.notify('admin', { ic: 'users', go: ['agents'], t: TL(() => L('Визит агента завершён', 'Агент сапары аяқталды', 'Agent visit finished') + ' · ' + SM.nm(sh.name)), d: TL(() => SM.nm(ag()) + ' · ' + L('обучение', 'оқыту', 'training') + ` ${n}/${tot}`) });
  SM.save();
};
SM.agentOrder = (vid, items, pay) => {
  const r = SM.routeOf(vid); if (!r) return null; const v = SM.S.visits[vid] || (SM.S.visits[vid] = { start: now(), steps: {} });
  const [o] = SM.placeOrder(items.map(i => ({ pid: i.pid, dist: 'sm', qty: i.qty, src: 'rep' })), { shop: r.shop, pay: pay || 'now', src: 'rep' });
  v.order = o.id; v.steps.order = v.steps.order || now(); mark('vorder');
  SM.sdPush(TL(() => `POST /orders · ${L('заказ агента', 'агент тапсырысы', 'agent order')} ${o.id} · ${SM.money(o.total)} → 1С`));
  SM.log(ag(), TL(() => L('оформил заказ за клиента', 'клиент атынан тапсырыс берді', 'ordered on behalf of the client') + ` ${o.id} · ${SM.nm(SM.shop(r.shop).name)} · ${SM.money(o.total)}`), 'receipt');
  SM.save(); return o;
};
SM.agentRegister = d => {
  const id = 's' + (17 + (SM.S.leadsNew || []).length);
  const sh = { id, name: d.name, legal: d.legal, bin: d.bin, type: d.type || 'shop', city: 'Алматы', district: d.addr, owner: d.owner, phone: d.phone,
    pos: d.pos || null, since: null, limit: 400000, gmv: 0, orders: 0, last: null, channel: 'rep', score: 0, points: 1, lead: true, fresh: true };
  SM.S.leadsNew = (SM.S.leadsNew || []).concat(sh);
  const rid = 'vn' + SM.S.leadsNew.length;
  SM.S.routeNew = (SM.S.routeNew || []).concat({ id: rid, shop: id, time: now(), goal: 'onboard', st: 'plan', added: 1 });
  mark('lead');
  SM.sdPush(TL(() => `POST /outlets · ${L('новая точка', 'жаңа нүкте', 'new outlet')} ${SM.nm(sh.name)} · ${L('БИН', 'БСН', 'BIN')} ${sh.bin}`));
  SM.sdPush(TL(() => `WhatsApp · ${L('приглашение в Sauda отправлено', 'Sauda-ға шақыру жіберілді', 'Sauda invite sent')} ${sh.phone}`));
  SM.log(ag(), TL(() => L('зарегистрировал новую точку', 'жаңа нүктені тіркеді', 'registered a new outlet') + ` · ${SM.nm(sh.name)}`), 'store');
  SM.save(); return { sh, rid };
};
