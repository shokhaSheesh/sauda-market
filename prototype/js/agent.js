/* Sauda Market — одно приложение для агента и доставщика.
   Агент (от владельца платформы): маршрут из Sales Doctor → визит с отметкой GPS → QR для активации магазина →
   обучение по чек-листу → первый заказ за клиента → завершение визита (всё уходит в Sales Doctor).
   Доставщик: заказы по ячейкам машины → приёмка на планшете с подписью и возвратами → оплата → касса смены. */
(function () {
const SM = window.SM, L = SM.L, ic = SM.ic, esc = SM.esc;
let root, st;
const init = () => ({ mode: localStorage.getItem('sauda.agmode') || 'agent', stack: [{ s: 'a_route', p: {} }], sheet: null, ord: {}, reg: { step: 0, type: 'shop', pos: 'Webkassa' }, sig: [], ret: {}, how: null, got: 0, cl: 'all' });
st = init();
const cur = () => st.stack[st.stack.length - 1];
const AG = () => SM.agent();
const CU = () => SM.D.couriers.find(c => c.id === SM.D.courierMe);
const VEH = () => SM.D.vehicles.find(v => v.id === CU().veh);
const hdr = (title, o = {}) => `<div class="m-hdr">${o.noBack ? '' : `<button class="m-back" onclick="Ag.back()" aria-label="${L('Назад', 'Артқа', 'Back')}">${ic('chev-l', 20)}</button>`}<h2>${title}</h2>${o.right || ''}</div>`;
const GOAL = { onboard: () => L('Подключение', 'Қосу', 'Onboarding'), train: () => L('Обучение', 'Оқыту', 'Training'), revisit: () => L('Повторный визит', 'Қайта сапар', 'Follow-up') };
const VST = { plan: ['b-gray', () => L('по плану', 'жоспар', 'planned')], work: ['b-amber', () => L('идёт визит', 'сапар жүруде', 'in progress')], done: ['b-green', () => L('завершён', 'аяқталды', 'done')] };
const myShops = () => [...new Set(['s1', 's5', 's9', 's7', 's15', 's16'].concat(SM.routeAll().map(r => r.shop), (SM.S.leadsNew || []).map(x => x.id)))].map(SM.shop).filter(Boolean);
const stage = id => SM.isLead(id) ? 'lead' : SM.orders().some(o => o.shop === id && o.status !== 'cancelled') || (SM.shop(id).orders || 0) > 0 ? 'live' : 'train';
const STG = { lead: ['b-amber', () => L('Подключение', 'Қосу', 'Onboarding')], train: ['b-brand', () => L('Обучение', 'Оқыту', 'Training')], live: ['b-green', () => L('Заказывает', 'Тапсырыс береді', 'Ordering')] };
const stgB = id => { const g = STG[stage(id)]; return `<span class="badge plain ${g[0]}">${g[1]()}</span>`; };
const PICK = t => t === 'cafe' || t === 'rest' || t === 'hotel' ? [['p09', 20], ['p20', 4], ['p13', 5], ['p26', 6]] : [['p01', 30], ['p06', 40], ['p09', 20], ['p13', 5]];
const sdChip = () => `<button class="ag-sd" onclick="Ag.sync()">${ic('refresh', 13)}<b>Sales Doctor</b><span>${(SM.S.sd[0] || {}).tm || '09:58'}</span></button>`;
const modeSeg = () => `<div class="ag-mode"><button class="${st.mode === 'agent' ? 'on' : ''}" onclick="Ag.mode('agent')">${ic('users', 15)}${L('Агент', 'Агент', 'Agent')}</button><button class="${st.mode === 'courier' ? 'on' : ''}" onclick="Ag.mode('courier')">${ic('truck', 15)}${L('Доставщик', 'Курьер', 'Courier')}</button></div>`;
const who = () => { const a = st.mode === 'agent' ? AG() : CU(); return `<div class="ag-who"><span class="sh-av">${esc(a.name.split(' ').map(x => x[0]).join(''))}</span><div style="flex:1;min-width:0"><b>${esc(SM.nm(a.name))}</b><small>${st.mode === 'agent' ? L('Агент Sauda', 'Sauda агенті', 'Sauda agent') + ' · ' + esc(SM.nm(a.zone)) : L('Доставщик', 'Курьер', 'Courier') + ' · ' + VEH().plate + ' · ' + esc(VEH().model)}</small></div></div>`; };

const ini = n => n.split(' ').map(x => x[0]).join('').slice(0, 2);
const hero = () => { const ag = st.mode === 'agent'; const a = ag ? AG() : CU(); let k;
  if (ag) { const rs = SM.routeAll(); const done = rs.filter(r => SM.vState(r) === 'done').length; const onb = a.onboarded + Object.keys(SM.S.onb).length; const first = a.first + Object.keys(SM.S.visits).filter(x => SM.S.visits[x].order).length;
    k = [[`${done}/${rs.length}`, L('визиты сегодня', 'бүгін сапар', 'visits today')], [`${onb}/${a.plan}`, L('подключено', 'қосылды', 'activated')], [SM.moneyK(onb * 5000 + first * 3000), L('бонус', 'бонус', 'bonus')]]; }
  else { const os = myDeliv(); const left = os.filter(o => o.status === 'shipping'); const due = left.filter(o => SM.ONDELIV.includes(o.pay)).reduce((t, o) => t + SM.toPay(o), 0);
    k = [[left.length, L('в машине', 'көлікте', 'in the van')], [os.filter(o => o.status === 'delivered').length, L('доставлено', 'жеткізілді', 'delivered')], [SM.moneyK(due), L('получить', 'алу', 'to collect')]]; }
  return `<div class="ag-hero m-fade"><div class="ag-hrow"><button class="ag-ava" onclick="Ag.tab('x_prof')" aria-label="${L('Профиль', 'Профиль', 'Profile')}">${esc(ini(SM.nm(a.name)))}</button><div class="t"><b>${esc(SM.nm(a.name))}</b><small>${ag ? L('Агент Sauda', 'Sauda агенті', 'Sauda agent') + ' · ' + esc(SM.nm(a.zone)) : L('Доставщик', 'Курьер', 'Courier') + ' · ' + VEH().plate + ' · ' + esc(VEH().model)}</small></div>
    <button class="ag-hb" onclick="SM.toast(L('2 новых: руководитель добавил визит, склад загрузил машину','2 жаңа: басшы сапар қосты, қойма көлікті тиеді','2 new: your manager added a visit, the warehouse loaded the van'))" aria-label="${L('Уведомления', 'Хабарламалар', 'Notifications')}">${ic('bell', 20)}<span class="nb">2</span></button></div>
    <div class="ag-hk">${k.map(x => `<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div></div>`; };
const vflow = (r, sh, v, vs) => { const nDone = SM.vSteps(r), n = SM.D.trainSteps.length;
  const F = [[L('GPS', 'GPS', 'GPS'), !!(v && v.start)], [L('QR', 'QR', 'QR'), !!SM.S.onb[sh.id] || !SM.isLead(sh.id)], [L('Обучение', 'Оқыту', 'Training'), nDone >= n || vs === 'done'], [L('Заказ', 'Тапсырыс', 'Order'), !!(v && v.order)], [L('Итог', 'Қорытынды', 'Wrap-up'), vs === 'done']];
  const ci = F.findIndex(x => !x[1]);
  return `<div class="ag-flow">${F.map((x, i) => `<div class="${x[1] ? 'ok' : i === ci ? 'cur' : ''}"><i>${x[1] ? ic('check', 11, 3) : i + 1}</i><span>${x[0]}</span></div>`).join('')}</div>`; };

/* ================= ЭКРАНЫ АГЕНТА ================= */
const S = {};
S.a_route = () => {
  const rs = SM.routeAll();
  return `${hero()}
  <div class="m-sec"><h3>${L('Маршрут на сегодня', 'Бүгінгі маршрут', 'Today’s route')}</h3>${sdChip()}</div>
  ${routeMap(rs)}
  <div class="ag-tl">${rs.map((r, i) => { const sh = SM.shop(r.shop); const vs = SM.vState(r); const g = VST[vs];
    return `<button class="ag-ti ${vs}" onclick="Ag.go('a_visit',{id:'${r.id}'})"><span class="tm">${r.time}</span><span class="dt">${vs === 'done' ? ic('check', 12, 3) : i + 1}</span><span class="cd"><span class="tx"><b>${esc(SM.nm(sh.name))}</b><small>${esc(SM.nm(sh.district))}</small><span class="row"><span class="badge plain ${r.goal === 'onboard' ? 'b-amber' : r.goal === 'train' ? 'b-brand' : 'b-gray'}">${GOAL[r.goal]()}</span><span class="badge plain ${g[0]}">${g[1]()}</span>${r.added ? `<span class="badge plain b-violet">${L('новая', 'жаңа', 'new')}</span>` : ''}</span></span>${ic('chev-r', 18)}</span></button>`; }).join('')}</div><div style="height:12px"></div>`;
};
const routeMap = rs => { const P = [[30, 90], [92, 46], [150, 100], [204, 52], [262, 96], [300, 40], [70, 112], [236, 18]];
  return `<svg class="ag-map" viewBox="0 0 330 130" role="img" aria-label="${L('Карта маршрута', 'Маршрут картасы', 'Route map')}"><rect width="330" height="130" rx="14" fill="#E8EEFA"/><g stroke="#fff" stroke-width="9" stroke-linecap="round"><path d="M0 70H330M120 0V130M250 0V130M0 24H330"/></g>
  <polyline points="${rs.map((r, i) => P[i % P.length].join(',')).join(' ')}" fill="none" stroke="#1D5BE8" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/>
  ${rs.map((r, i) => { const p = P[i % P.length]; const vs = SM.vState(r); return `<g transform="translate(${p[0]} ${p[1]})"><circle r="11" fill="${vs === 'done' ? '#16A34A' : vs === 'work' ? '#F59E0B' : '#1D5BE8'}" stroke="#fff" stroke-width="3"/><text y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${i + 1}</text></g>`; }).join('')}</svg>`; };

S.a_visit = p0 => {
  const r = SM.routeOf(p0.id) || SM.routeAll()[1]; const sh = SM.shop(r.shop); const v = SM.S.visits[r.id]; const vs = SM.vState(r); const lead = SM.isLead(sh.id);
  const steps = SM.D.trainSteps; const nDone = SM.vSteps(r);
  let body = '';
  if (vs === 'plan') body = `<div class="m-pad"><button class="m-btn btn-p" onclick="Ag.start('${r.id}')">${ic('map', 18)}${L('Начать визит · отметка GPS', 'Сапарды бастау · GPS белгісі', 'Start visit · GPS check-in')}</button><p class="xs mut" style="text-align:center;margin-top:8px">${L('Визит засчитается, если вы в 100 м от точки', 'Нүктеден 100 м ішінде болсаңыз, сапар есептеледі', 'The visit counts within 100 m of the outlet')}</p></div>`;
  else if (vs === 'done') body = `<div class="m-card"><div class="row">${ic('check-c', 22)}<div style="flex:1"><b class="sm">${L('Визит завершён и отправлен в Sales Doctor', 'Сапар аяқталды, Sales Doctor-ға жіберілді', 'Visit finished and sent to Sales Doctor')}</b><div class="xs mut">${L('обучение', 'оқыту', 'training')} ${nDone}/${steps.length}${v && v.order ? ' · ' + L('заказ', 'тапсырыс', 'order') + ' ' + v.order : ''}${v && v.done ? ' · ' + v.done : ''}</div></div></div>${r.note ? `<p class="sm" style="margin:10px 0 0;color:var(--ink-2)">${esc(SM.tx(r.note))}</p>` : ''}</div>`;
  else {
    const onb = !!SM.S.onb[sh.id];
    body = `${lead || onb ? `<div class="m-card ag-qr ${onb ? 'ok' : ''}"><div class="row" style="align-items:flex-start;gap:14px"><div class="q">${SM.qr('a1-' + sh.id, 104)}</div><div style="flex:1;min-width:0"><b class="sm">${onb ? L('Магазин активирован', 'Дүкен белсендірілді', 'Shop activated') : L('QR для активации магазина', 'Дүкенді белсендіруге арналған QR', 'Shop activation QR')}</b><p class="xs mut" style="margin:4px 0 10px;line-height:1.45">${onb ? L('Владелец отсканировал QR — компания, БИН и адрес уже в его приложении', 'Иесі QR-ды сканерледі — компания, БСН, мекенжай оның қосымшасында', 'The owner scanned the QR — company, BIN and address are in their app') : L('Покажите владельцу: он сканирует QR в приложении Sauda, данные точки подставятся сами', 'Иесіне көрсетіңіз: ол Sauda қосымшасында QR сканерлейді, деректер өзі толады', 'Show it to the owner: they scan it in the Sauda app and the outlet details fill in')}</p>${onb ? '' : `<button class="btn btn-p btn-sm" onclick="Ag.qrDone('${r.id}')">${ic('check', 14)}${L('Владелец отсканировал', 'Иесі сканерледі', 'Owner has scanned it')}</button>`}</div></div></div>` : ''}
    <div class="m-sec"><h3>${L('Обучение', 'Оқыту', 'Training')} · ${nDone}/${steps.length}</h3></div>
    <div class="m-card">${steps.map(t => { const on = !!v.steps[t.id]; return `<button class="ag-step ${on ? 'on' : ''}" onclick="Ag.step('${r.id}','${t.id}')"><i>${on ? ic('check', 14, 3) : ic(t.ic, 15)}</i><span><b>${esc(SM.tx(t.t))}</b><small>${esc(SM.tx(t.d))}</small></span></button>`; }).join('')}</div>
    <div class="m-sec"><h3>${L('Первый заказ за клиента', 'Клиент атынан алғашқы тапсырыс', 'First order for the client')}</h3></div>
    ${v.order ? `<button class="m-card" style="display:flex;gap:10px;align-items:center;width:calc(100% - 32px);text-align:left" onclick="SM.toast(L('Заказ виден клиенту в приложении и в админке','Тапсырыс клиент қосымшасында және әкімшіде көрінеді','The order shows in the client app and the admin'))">${ic('receipt', 20)}<div style="flex:1"><b class="sm">${v.order}</b><div class="xs mut">${SM.money((SM.order(v.order) || {}).total || 0)} · ${L('оплата при получении', 'алғанда төлеу', 'pay on delivery')}</div></div>${SM.badge((SM.order(v.order) || {}).status || 'new')}</button>` : orderBuilder(r, sh)}
    <div class="m-pad"><button class="m-btn btn-p" onclick="Ag.end('${r.id}')">${ic('check-c', 18)}${L('Завершить визит', 'Сапарды аяқтау', 'Finish visit')}</button><p class="xs mut" style="text-align:center;margin-top:8px">${L('Итог визита уйдёт в Sales Doctor', 'Сапар қорытындысы Sales Doctor-ға кетеді', 'The visit result goes to Sales Doctor')}</p></div>`;
  }
  return `${hdr(r.time + ' · ' + GOAL[r.goal]())}<div class="m-fade" style="padding-top:12px">${vflow(r, sh, v, vs)}
  <div class="m-card"><div class="row"><span class="sh-av">${ic(sh.type === 'shop' ? 'store' : 'cup', 20)}</span><div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(sh.name))}</b><div class="xs mut">${esc(SM.nm(sh.district))}</div></div>${stgB(sh.id)}</div>
    <div class="sh-kv"><span>${L('Владелец', 'Иесі', 'Owner')}</span><b>${esc(SM.nm(sh.owner || '—'))}</b></div><div class="sh-kv"><span>${L('Телефон', 'Телефон', 'Phone')}</span><b>${esc(sh.phone || '—')}</b></div><div class="sh-kv"><span>${L('Касса', 'Касса', 'Till')}</span><b>${esc(sh.pos || L('нет', 'жоқ', 'none'))}</b></div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn btn-s btn-sm" onclick="SM.toast(L('Звоним владельцу','Иесіне қоңырау','Calling the owner'))">${ic('phone', 14)}${L('Позвонить', 'Қоңырау', 'Call')}</button><button class="btn btn-s btn-sm" onclick="SM.toast(L('Открыли маршрут в 2ГИС','2ГИС-те маршрут ашылды','Route opened in 2GIS'))">${ic('map', 14)}2ГИС</button>${v && v.start ? `<span class="xs" style="margin-left:auto;color:var(--green);font-weight:700">${ic('map', 12)} GPS · ${v.start}</span>` : ''}</div></div>
  ${body}<div style="height:20px"></div></div>`;
};
const orderBuilder = (r, sh) => { const o = st.ord[r.id] || (st.ord[r.id] = Object.fromEntries(PICK(sh.type)));
  const tot = Object.keys(o).reduce((t, pid) => t + o[pid] * SM.prod(pid).offers[0].price, 0); const mo = SM.dist('sm').minOrder;
  return `<div class="m-card">${Object.keys(o).map(pid => { const p = SM.prod(pid); return `<div class="q-li"><span class="im">${SM.pimg(p)}</span><div class="t"><b>${esc(SM.pname(p))}</b><small>${SM.money(p.offers[0].price)} / ${SM.unit(p.unit)}</small><em>${SM.money(p.offers[0].price * o[pid])}</em></div><div class="qty lt"><button onclick="Ag.q('${r.id}','${pid}',-1)">${ic('minus', 16)}</button><b>${o[pid]}</b><button onclick="Ag.q('${r.id}','${pid}',1)">${ic('plus', 16)}</button></div></div>`; }).join('')}
    <div class="sh-kv" style="margin-top:6px"><span>${L('Итого', 'Барлығы', 'Total')}</span><b>${SM.money(tot)}</b></div>${tot < mo ? `<div class="xs" style="color:var(--amber);font-weight:600">${L('До минимального заказа', 'Ең аз тапсырысқа дейін', 'To the minimum order')} ${SM.money(mo - tot)}</div>` : ''}
    <button class="m-btn btn-o" style="margin-top:10px" ${tot < mo ? 'disabled' : ''} onclick="Ag.order('${r.id}')">${ic('receipt', 18)}${L('Оформить заказ за клиента', 'Клиент атынан рәсімдеу', 'Place the order for the client')}</button>
    <p class="xs mut" style="margin:8px 0 0">${L('Клиент получит пуш и увидит заказ в своём приложении. Оплата — при получении.', 'Клиент пуш алады және тапсырысты қосымшасында көреді. Төлем — алғанда.', 'The client gets a push and sees the order in their app. Payment on delivery.')}</p></div>`; };

S.a_clients = () => {
  const all = myShops(); const f = st.cl; const list = f === 'all' ? all : all.filter(s => stage(s.id) === f);
  return `${hdr(L('Мои клиенты', 'Менің клиенттерім', 'My clients'), { noBack: true })}<div class="m-fade">
  <div class="sh-chips" style="padding-top:10px">${[['all', L('Все', 'Барлығы', 'All') + ' · ' + all.length], ['lead', STG.lead[1]()], ['train', STG.train[1]()], ['live', STG.live[1]()]].map(c => `<button class="chip ${f === c[0] ? 'on' : ''}" onclick="Ag.cl('${c[0]}')">${c[1]}</button>`).join('')}</div>
  ${list.map(s => { const lv = SM.level(s.id); const act = (SM.D.activatedBy || {})[s.id];
    return `<button class="m-card" style="display:flex;gap:12px;align-items:center;width:calc(100% - 32px);text-align:left" onclick="Ag.go('a_shop',{id:'${s.id}'})"><span class="sh-av">${ic(s.type === 'shop' ? 'store' : 'cup', 19)}</span><div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(s.name))}</b><div class="xs mut">${esc(SM.nm(s.district))}</div><div class="row" style="gap:6px;margin-top:6px">${stgB(s.id)}${SM.isLead(s.id) ? '' : SM.lvlBadge(lv, 1)}${act ? `<span class="xs mut">${L('с', 'бастап', 'since')} ${SM.date(act.date)}</span>` : ''}</div></div>${ic('chev-r', 18)}</button>`; }).join('')}<div style="height:16px"></div></div>`;
};
S.a_shop = p0 => {
  const s = SM.shop(p0.id || 's1'); const lv = SM.level(s.id); const os = SM.orders().filter(o => o.shop === s.id); const act = (SM.D.activatedBy || {})[s.id];
  const vis = SM.routeAll().filter(r => r.shop === s.id);
  return `${hdr(esc(SM.nm(s.name)))}<div class="m-fade" style="padding-top:12px">
  <div class="m-card"><div class="row">${stgB(s.id)}${SM.isLead(s.id) ? '' : SM.lvlBadge(lv)}</div>
    <div class="sh-kv"><span>${L('Юрлицо', 'Заңды тұлға', 'Legal entity')}</span><b>${esc(SM.nm(s.legal || '—'))}</b></div><div class="sh-kv"><span>${L('БИН/ИИН', 'БСН/ЖСН', 'BIN/IIN')}</span><b>${s.bin || '—'}</b></div><div class="sh-kv"><span>${L('Адрес', 'Мекенжай', 'Address')}</span><b>${esc(SM.nm(s.district))}</b></div>
    <div class="sh-kv"><span>${L('Активирован', 'Белсендірілді', 'Activated')}</span><b>${SM.S.onb[s.id] ? L('сегодня', 'бүгін', 'today') + ' ' + SM.S.onb[s.id] : act ? SM.date(act.date, true) + ' · ' + esc(SM.nm(SM.agent(act.agent).name)) : '—'}</b></div>
    <div class="sh-kv"><span>${L('Закупки за месяц', 'Айлық сатып алу', 'Purchases this month')}</span><b>${SM.isLead(s.id) ? '—' : SM.moneyK(SM.vol90(s.id))}</b></div><div class="sh-kv"><span>${L('Заказов', 'Тапсырыс', 'Orders')}</span><b>${os.length || s.orders || 0}</b></div></div>
  <div class="m-sec"><h3>${L('Визиты', 'Сапарлар', 'Visits')}</h3></div>
  <div class="m-card">${vis.length ? vis.map(r => `<button class="m-li" style="width:100%;text-align:left" onclick="Ag.go('a_visit',{id:'${r.id}'})">${ic('route', 18)}<div style="flex:1"><div class="sm b6">${L('Сегодня', 'Бүгін', 'Today')} ${r.time} · ${GOAL[r.goal]()}</div><div class="xs mut">${VST[SM.vState(r)][1]()}</div></div>${ic('chev-r', 16)}</button>`).join('') : `<p class="xs mut" style="margin:0">${L('Сегодня визитов нет', 'Бүгін сапар жоқ', 'No visits today')}</p>`}</div>
  <div class="m-pad"><button class="m-btn btn-o" onclick="Ag.addVisit('${s.id}')">${ic('plus', 18)}${L('Добавить визит в маршрут', 'Маршрутқа сапар қосу', 'Add a visit to the route')}</button></div></div>`;
};
S.a_new = () => {
  const g = st.reg; const types = [['shop', L('Магазин', 'Дүкен', 'Shop')], ['cafe', L('Кафе', 'Кафе', 'Café')], ['rest', L('Ресторан', 'Мейрамхана', 'Restaurant')], ['hotel', L('Отель', 'Қонақүй', 'Hotel')]];
  if (g.step === 2) return `${hdr(L('Новая точка', 'Жаңа нүкте', 'New outlet'), { noBack: true })}<div class="m-fade" style="padding-top:12px"><div class="m-card" style="text-align:center;padding:22px 16px"><div class="q-ok" style="padding:0"><div class="c">${ic('check', 34, 3)}</div></div><b>${L('Точка зарегистрирована', 'Нүкте тіркелді', 'Outlet registered')}</b><p class="xs mut" style="margin:6px 0 14px">${L('Приглашение ушло владельцу в WhatsApp, точка — в Sales Doctor и в ваш маршрут', 'Шақыру иесіне WhatsApp-қа кетті, нүкте — Sales Doctor-ға және маршрутыңызға', 'The owner got a WhatsApp invite; the outlet is in Sales Doctor and on your route')}</p>
    <button class="m-btn btn-p" onclick="Ag.go('a_visit',{id:'${g.rid}'})">${ic('route', 18)}${L('Открыть визит', 'Сапарды ашу', 'Open the visit')}</button><button class="m-btn btn-o" style="margin-top:8px" onclick="Ag.regReset()">${L('Зарегистрировать ещё', 'Тағы тіркеу', 'Register another')}</button></div></div>`;
  return `${hdr(L('Новая точка', 'Жаңа нүкте', 'New outlet'), { noBack: true })}<div class="m-fade" style="padding-top:12px">
  <div class="m-card"><label class="lbl">${L('БИН / ИИН', 'БСН / ЖСН', 'BIN / IIN')}</label><div class="row" style="gap:8px"><div class="sh-in" style="flex:1">950814450321</div><button class="btn btn-s" onclick="Ag.bin()">${g.step === 0.5 ? '<span class="sh-spin"></span>' : ic('search', 16)}${L('Найти', 'Табу', 'Look up')}</button></div>
    ${g.step >= 1 ? `<div class="ag-found">${ic('check-c', 18)}<div><b class="sm">${L('ТОО «Алтын Дала Трейд»', '«Алтын Дала Трейд» ЖШС', 'Altyn Dala Trade LLP')}</b><div class="xs mut">${L('Госреестр · руководитель Касымов Б. Т. · Алмалинский р-н', 'Мемтізілім · басшы Қасымов Б. Т. · Алмалы ауданы', 'State registry · director B. T. Kassymov · Almaly district')}</div></div></div>` : `<p class="xs mut" style="margin:8px 0 0">${L('Название юрлица и адрес подтянем из госреестра', 'Заңды тұлға атауы мен мекенжайы мемтізілімнен алынады', 'We pull the legal name and address from the state registry')}</p>`}</div>
  ${g.step >= 1 ? `<div class="m-card"><label class="lbl">${L('Название точки', 'Нүкте атауы', 'Outlet name')}</label><div class="sh-in">${L('Магазин «Алтын Дала»', '«Алтын Дала» дүкені', 'Altyn Dala shop')}</div>
    <label class="lbl" style="margin-top:10px">${L('Адрес', 'Мекенжай', 'Address')}</label><div class="sh-in">${L('Алмалинский р-н, ул. Толе би, 158', 'Алмалы ауданы, Төле би к-сі, 158', 'Almaly district, Tole bi St 158')}</div>
    <label class="lbl" style="margin-top:10px">${L('Телефон владельца (WhatsApp)', 'Иесінің телефоны (WhatsApp)', 'Owner’s phone (WhatsApp)')}</label><div class="sh-in"><span class="sh-cc">KZ +7</span>707 455 12 90</div>
    <label class="lbl" style="margin-top:10px">${L('Тип', 'Түрі', 'Type')}</label><div class="row wrap" style="gap:6px">${types.map(t => `<button class="chip ${g.type === t[0] ? 'on' : ''}" onclick="Ag.reg('type','${t[0]}')">${t[1]}</button>`).join('')}</div>
    <label class="lbl" style="margin-top:10px">${L('Касса', 'Касса', 'Till')}</label><div class="row wrap" style="gap:6px">${['Webkassa', 'iiko', 'Kaspi POS', L('нет', 'жоқ', 'none')].map(t => `<button class="chip ${g.pos === t ? 'on' : ''}" onclick="Ag.reg('pos','${t}')">${t}</button>`).join('')}</div>
    <button class="m-btn btn-p" style="margin-top:14px" onclick="Ag.register()">${ic('whatsapp', 18)}${L('Зарегистрировать и пригласить', 'Тіркеу және шақыру', 'Register and invite')}</button></div>` : ''}
  <p class="xs mut" style="margin:4px 16px">${L('Точка сразу появится в Sales Doctor и в маршруте. Активировать магазин можно только на визите — по QR.', 'Нүкте бірден Sales Doctor-да және маршрутта пайда болады. Дүкенді тек сапарда — QR арқылы белсендіруге болады.', 'The outlet appears in Sales Doctor and on the route at once. The shop can only be activated on a visit, by QR.')}</p></div>`;
};
S.a_plan = () => {
  const a = AG(); const onb = a.onboarded + Object.keys(SM.S.onb).length; const first = a.first + Object.keys(SM.S.visits).filter(k => SM.S.visits[k].order).length;
  const bonus = onb * 5000 + first * 3000; const log = (SM.S.sd || []).map(x => ({ tm: x.tm, t: SM.tx(x.t) })).concat(SM.D.sdLog.map(x => ({ tm: x.tm, t: SM.tx(x.t) })));
  return `${hdr(L('План и бонус', 'Жоспар және бонус', 'Plan & bonus'), { noBack: true })}<div class="m-fade" style="padding-top:12px">
  <div class="m-card ag-kpi" style="background:var(--grad-navy);color:#fff"><div class="xs" style="opacity:.85">${L('Бонус агента за декабрь', 'Желтоқсандағы агент бонусы', 'Agent bonus for December')}</div><div style="font-size:30px;font-weight:800;letter-spacing:-.6px;margin:2px 0 6px">${SM.money(bonus)}</div><div class="xs" style="opacity:.85">5 000 ₸ ${L('за подключение', 'қосу үшін', 'per activation')} · 3 000 ₸ ${L('за первый заказ', 'алғашқы тапсырыс үшін', 'per first order')}</div></div>
  <div class="ag-tiles">${[[L('Подключено', 'Қосылды', 'Activated'), onb + ' / ' + a.plan, 100 * onb / a.plan], [L('Обучено', 'Оқытылды', 'Trained'), a.trained, 100 * a.trained / a.plan], [L('Первые заказы', 'Алғашқы тапсырыс', 'First orders'), first, 100 * first / a.plan], [L('Заказывают сами', 'Өздері тапсырыс береді', 'Ordering on their own'), a.active, 100 * a.active / a.plan]].map(t => `<div class="m-card"><div class="xs mut">${t[0]}</div><b>${t[1]}</b>${SM.bar(t[2])}</div>`).join('')}</div>
  <div class="m-sec"><h3>${L('Рейтинг агентов', 'Агенттер рейтингі', 'Agent leaderboard')}</h3></div>
  <div class="m-card">${SM.D.agents.slice().sort((x, y) => y.onboarded - x.onboarded).map((x, i) => `<div class="m-li"><span class="ag-rk ${i < 3 ? 'top' : ''}">${i + 1}</span><div style="flex:1;min-width:0"><div class="sm b6">${esc(SM.nm(x.name))}${x.id === a.id ? ` <span class="badge plain b-brand">${L('вы', 'сіз', 'you')}</span>` : ''}</div><div class="xs mut">${esc(SM.nm(x.zone))}</div></div><b class="sm">${x.onboarded + (x.id === a.id ? Object.keys(SM.S.onb).length : 0)}</b></div>`).join('')}</div>
  <div class="m-sec"><h3>${L('Обмен с Sales Doctor', 'Sales Doctor-мен алмасу', 'Sales Doctor exchange')}</h3></div>
  <div class="m-card ag-log">${log.slice(0, 8).map(x => `<div><span>${x.tm}</span>${esc(x.t)}</div>`).join('')}</div><div style="height:16px"></div></div>`;
};

S.x_prof = () => {
  const ag = st.mode === 'agent'; const a = ag ? AG() : CU(); const lang = { ru: 'Русский', kk: 'Қазақша', en: 'English' }[SM.lang];
  return `${hdr(L('Профиль', 'Профиль', 'Profile'), { noBack: true })}<div class="m-fade" style="padding-top:12px">
  <div class="m-card ag-pc"><span class="ag-ava lg">${esc(ini(SM.nm(a.name)))}</span><div style="flex:1;min-width:0"><b>${esc(SM.nm(a.name))}</b><small>${ag ? L('Агент Sauda', 'Sauda агенті', 'Sauda agent') : L('Доставщик Sauda', 'Sauda курьері', 'Sauda courier')}</small><small>${ag ? esc(SM.nm(a.zone)) : VEH().plate + ' · ' + esc(VEH().model)}</small></div></div>
  <div class="m-sec"><h3>${L('Роль в приложении', 'Қосымшадағы рөл', 'Role in the app')}</h3></div>
  <div class="m-card">${modeSeg()}<p class="xs mut" style="margin:10px 0 0;line-height:1.45">${L('Одно приложение для агента и доставщика: после входа открывается рабочее место по роли. В демо роль переключается здесь.', 'Агент пен курьерге бір қосымша: кіргеннен кейін рөл бойынша жұмыс орны ашылады. Демода рөл осы жерде ауысады.', 'One app for agents and couriers: after sign-in it opens the workspace for the role. In the demo you switch the role here.')}</p></div>
  <div class="m-card">${[['refresh', 'Sales Doctor', L('синхронизировано', 'синхрондалды', 'synced') + ' ' + ((SM.S.sd[0] || {}).tm || '09:58')], ['scan', L('Планшет для приёмки', 'Қабылдау планшеті', 'Check-in tablet'), L('подключён · подпись и оплата', 'қосылған · қолтаңба және төлем', 'connected · signature and payment')], ['globe', L('Язык', 'Тіл', 'Language'), lang], ['phone', L('Поддержка Sauda', 'Sauda қолдауы', 'Sauda support'), '+7 727 355 00 00']].map(x => `<button class="m-li" style="width:100%;text-align:left" onclick="SM.toast('${x[1]}')">${ic(x[0], 18)}<div style="flex:1;min-width:0"><div class="sm b6">${x[1]}</div><div class="xs mut">${x[2]}</div></div>${ic('chev-r', 16)}</button>`).join('')}</div>
  <div class="m-pad"><button class="m-btn btn-o" onclick="SM.toast(L('В демо выход отключён','Демода шығу өшірілген','Sign-out is off in the demo'))">${ic('logout', 18)}${L('Выйти', 'Шығу', 'Sign out')}</button></div></div>`;
};

/* ================= ЭКРАНЫ ДОСТАВЩИКА ================= */
const myDeliv = () => SM.vehOrders(VEH().id).slice().sort((a, b) => SM.loadOf(a.id).cell - SM.loadOf(b.id).cell);
S.c_list = () => {
  const os = myDeliv(); const left = os.filter(o => o.status === 'shipping'); const due = left.filter(o => SM.ONDELIV.includes(o.pay)).reduce((t, o) => t + SM.toPay(o), 0);
  const nx = left[0]; const nsh = nx && SM.shop(nx.shop);
  return `${hero()}
  ${nx ? `<div class="m-sec"><h3>${L('Следующая доставка', 'Келесі жеткізу', 'Next delivery')}</h3></div>
  <div class="m-card ag-nx"><div class="row"><span class="cell big">${SM.loadOf(nx.id).cell}</span><div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(nsh.name))}</b><div class="xs mut">${esc(SM.nm(nsh.district))}</div></div><div style="text-align:right"><b class="sm">${SM.money(SM.toPay(nx))}</b><div class="xs mut">${SM.tx(SM.D.pays[nx.pay])}</div></div></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn btn-s btn-sm" onclick="SM.toast(L('Звоним клиенту','Клиентке қоңырау','Calling the client'))">${ic('phone', 14)}${L('Позвонить', 'Қоңырау', 'Call')}</button><button class="btn btn-s btn-sm" onclick="SM.toast(L('Маршрут в 2ГИС','2ГИС маршруты','Route in 2GIS'))">${ic('map', 14)}2ГИС</button></div>
    <button class="m-btn btn-p" style="margin-top:12px" onclick="Ag.next()">${ic('pen', 18)}${L('Начать приёмку', 'Қабылдауды бастау', 'Start check-in')}</button></div>` : ''}
  <div class="m-sec"><h3>${L('Доставки по ячейкам', 'Ұяшықтар бойынша жеткізу', 'Deliveries by cell')}</h3><button onclick="Ag.tab('c_van')">${L('Машина', 'Көлік', 'Van')}</button></div>
  ${os.length ? os.map(o => { const sh = SM.shop(o.shop); const l = SM.loadOf(o.id);
    return `<button class="m-card ag-d ${o.status}" onclick="Ag.go('c_order',{id:'${o.id}'})"><span class="cell">${l.cell}</span><div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(sh.name))}</b><div class="xs mut">${esc(SM.nm(sh.district))}</div><div class="row" style="gap:6px;margin-top:6px">${SM.badge(o.status)}<span class="xs mut">${o.id} · ${SM.tx(SM.D.pays[o.pay])}</span></div></div><b class="sm">${SM.moneyK(SM.toPay(o))}</b></button>`; }).join('') : `<div class="empty">${ic('truck', 30)}<div>${L('Машина ещё не загружена — заказы распределяет склад', 'Көлік әлі тиелмеген — тапсырыстарды қойма бөледі', 'The van is not loaded yet — the warehouse assigns orders')}</div></div>`}<div style="height:16px"></div>`;
};
S.c_order = p0 => {
  const o = SM.order(p0.id) || myDeliv()[0]; if (!o) return `${hdr(L('Доставка', 'Жеткізу', 'Delivery'))}<div class="empty">${L('Нет заказа', 'Тапсырыс жоқ', 'No order')}</div>`;
  const sh = SM.shop(o.shop); const l = SM.loadOf(o.id) || {}; const se = SM.S.settle[o.id];
  const head = `<div class="m-card"><div class="row"><span class="cell big">${l.cell || '—'}</span><div style="flex:1;min-width:0"><b class="sm">${esc(SM.nm(sh.name))}</b><div class="xs mut">${esc(SM.nm(sh.district))}</div><div class="xs mut">${o.id} · ${esc(SM.nm(sh.owner || ''))} · ${esc(sh.phone || '')}</div></div>${SM.badge(o.status)}</div>
    <div class="row" style="gap:8px;margin-top:10px"><button class="btn btn-s btn-sm" onclick="SM.toast(L('Звоним клиенту','Клиентке қоңырау','Calling the client'))">${ic('phone', 14)}${L('Позвонить', 'Қоңырау', 'Call')}</button><button class="btn btn-s btn-sm" onclick="SM.toast(L('Маршрут в 2ГИС','2ГИС маршруты','Route in 2GIS'))">${ic('map', 14)}2ГИС</button></div></div>`;
  if (o.status === 'delivered') return `${hdr(L('Ячейка', 'Ұяшық', 'Cell') + ' ' + (l.cell || ''))}<div class="m-fade" style="padding-top:12px">${head}
    <div class="m-card"><div class="row">${ic('check-c', 22)}<div style="flex:1"><b class="sm">${L('Доставлено и принято', 'Жеткізілді және қабылданды', 'Delivered and accepted')}${se ? ' · ' + se.tm : ''}</b><div class="xs mut">${se ? (se.sign ? L('подпись клиента на планшете', 'клиент планшетте қол қойды', 'client signed on the tablet') + ' · ' : '') + (se.amount ? L('получено', 'алынды', 'collected') + ' ' + SM.money(se.amount) + ' · ' + SM.tx(SM.D.pays[se.how]) : esc(SM.payState(o).t)) + (se.retSum ? ' · ' + L('возврат', 'қайтару', 'return') + ' ' + SM.money(se.retSum) : '') : esc(SM.payState(o).t)}</div></div></div></div></div>`;
  if (o.status !== 'shipping') return `${hdr(o.id)}<div class="m-fade" style="padding-top:12px">${head}<div class="m-card"><p class="sm" style="margin:0">${L('Заказ ещё на складе — ждём погрузку в машину', 'Тапсырыс әлі қоймада — көлікке тиеуді күтеміз', 'The order is still in the warehouse — waiting to be loaded')}</p></div></div>`;
  const rs = SM.retSum(o, st.ret); const due = Math.max(0, SM.toPay(o) - rs); const ond = SM.ONDELIV.includes(o.pay); const how = st.how || (ond ? o.pay : null);
  const signed = st.sig.length > 12;
  const payBlock = !ond ? `<div class="m-card"><div class="row">${ic(o.pay === 'kaspi' ? 'check-c' : o.pay === 'factor' ? 'bank' : 'file', 20)}<div style="flex:1"><b class="sm">${o.pay === 'kaspi' ? L('Оплачено удалённо через Kaspi', 'Kaspi арқылы қашықтан төленді', 'Paid remotely via Kaspi') : o.pay === 'factor' ? L('Факторинг — оплатит банк-партнёр', 'Факторинг — серіктес банк төлейді', 'Factoring — the partner bank pays') : L('Перевод по счёту — счёт уйдёт клиенту после доставки', 'Шот бойынша аударым — шот жеткізуден кейін кетеді', 'Bank transfer — the invoice goes out after delivery')}</b><div class="xs mut">${L('Деньги брать не нужно', 'Ақша алудың қажеті жоқ', 'No money to collect')}${rs ? ' · ' + L('возврат уменьшит счёт на', 'қайтару шотты азайтады', 'the return reduces the invoice by') + ' ' + SM.money(rs) : ''}</div></div></div></div>`
    : `<div class="m-card"><div class="row" style="justify-content:space-between"><span class="sm mut">${L('К оплате', 'Төлеуге', 'To pay')}</span><b style="font-size:24px;letter-spacing:-.5px">${SM.money(due)}</b></div>${rs ? `<div class="xs mut" style="text-align:right">${L('с учётом возврата', 'қайтаруды ескергенде', 'after the return')} −${SM.money(rs)}</div>` : ''}
      <div class="sh-pay" style="margin-top:10px">${SM.ONDELIV.map(k => `<button class="${how === k ? 'on' : ''}" onclick="Ag.how('${k}')"><span class="t">${SM.tx(SM.D.pays[k])}</span>${ic({ now: 'cash', card: 'card', qr: 'qr' }[k], 17)}</button>`).join('')}</div>
      ${how === 'qr' ? `<div class="ag-kqr">${SM.qr('kaspi-' + o.id, 150)}<div><b class="sm">Kaspi QR · ${SM.money(due)}</b><p class="xs mut" style="margin:4px 0 0">${L('Покажите клиенту — оплата придёт за 2–3 секунды', 'Клиентке көрсетіңіз — төлем 2–3 секундта келеді', 'Show it to the client — payment lands in 2–3 seconds')}</p></div></div>` : how === 'card' ? `<p class="xs mut" style="margin:10px 0 0">${ic('card', 13)} ${L('POS-терминал в машине: приложите карту клиента', 'Көліктегі POS-терминал: клиент картасын тигізіңіз', 'POS terminal in the van: tap the client’s card')}</p>` : `<div class="row wrap" style="gap:6px;margin-top:10px">${[due, Math.ceil(due / 5000) * 5000, Math.ceil(due / 10000) * 10000 + 10000].filter((v, i, a) => a.indexOf(v) === i).map(v => `<button class="chip ${st.got === v ? 'on' : ''}" onclick="Ag.got(${v})">${SM.money(v)}</button>`).join('')}</div>${st.got > due ? `<div class="sh-kv"><span>${L('Сдача', 'Қайтарым', 'Change')}</span><b>${SM.money(st.got - due)}</b></div>` : ''}`}</div>`;
  return `${hdr(L('Ячейка', 'Ұяшық', 'Cell') + ' ' + (l.cell || '') + ' · ' + o.id)}<div class="m-fade" style="padding-top:12px">${head}
  <div class="m-sec"><h3>${L('1. Приёмка товара', '1. Тауарды қабылдау', '1. Goods check')}</h3><span class="xs mut">${o.items.length} ${L('поз.', 'поз.', 'lines')}</span></div>
  <div class="m-card">${o.items.map(i => { const p = SM.prod(i.pid); const r = st.ret[i.pid] || 0; return `<div class="q-li"><span class="im">${SM.pimg(p)}</span><div class="t"><b>${esc(SM.pname(p))}</b><small>${i.qty} ${SM.unit(p.unit)}${i.gift ? ' · ' + L('подарок', 'сыйлық', 'gift') : ''}${r ? ` · <span style="color:var(--red);font-weight:700">${L('возврат', 'қайтару', 'return')} ${r}</span>` : ''}</small></div>${i.gift ? '' : `<div class="qty lt"><button onclick="Ag.ret('${i.pid}',-1)" aria-label="−">${ic('minus', 16)}</button><b>${r}</b><button onclick="Ag.ret('${i.pid}',1)" aria-label="+">${ic('plus', 16)}</button></div>`}</div>`; }).join('')}
    <p class="xs mut" style="margin:6px 0 0">${L('Клиент проверяет товар на планшете. Брак или недовоз — отметьте возврат кнопкой «+».', 'Клиент тауарды планшетте тексереді. Ақау не толық емес — «+» арқылы қайтаруды белгілеңіз.', 'The client checks the goods on the tablet. Damaged or short — mark a return with “+”.')}</p></div>
  <div class="m-sec"><h3>${L('2. Подпись клиента', '2. Клиент қолтаңбасы', '2. Client signature')}</h3><button onclick="Ag.sigClear()">${L('Очистить', 'Тазалау', 'Clear')}</button></div>
  <div class="m-card ag-sig"><canvas id="agSig" width="600" height="220"></canvas>${signed ? '' : `<span class="ph">${ic('pen', 16)} ${L('Распишитесь пальцем', 'Саусақпен қол қойыңыз', 'Sign with your finger')}</span>`}<div class="xs mut">${esc(SM.nm(sh.owner || ''))} · ${L('накладная', 'жүкқұжат', 'waybill')} ${o.erpNo || o.id}</div></div>
  <div class="m-sec"><h3>${L('3. Оплата', '3. Төлем', '3. Payment')}</h3></div>
  ${payBlock}
  <div class="m-pad"><button class="m-btn btn-p" onclick="Ag.deliver('${o.id}')">${ic('check-c', 18)}${L('Завершить доставку', 'Жеткізуді аяқтау', 'Complete delivery')}</button></div></div>`;
};
S.c_van = () => {
  const v = VEH(); const os = SM.vehOrders(v.id); const byCell = {}; os.forEach(o => { byCell[SM.loadOf(o.id).cell] = o; });
  const kg = os.filter(o => o.status === 'shipping').reduce((t, o) => t + o.items.reduce((s, i) => s + i.qty * 9, 0), 0); const pc = Math.min(100, 100 * kg / v.kg);
  return `${hdr(L('Машина', 'Көлік', 'Van') + ' · ' + v.plate, { noBack: true })}<div class="m-fade" style="padding-top:12px">
  <div class="m-card"><div class="row"><span class="sh-av">${ic('truck', 20)}</span><div style="flex:1"><b class="sm">${esc(v.model)}</b><div class="xs mut">${esc(SM.tx(v.zone))}</div></div></div><div class="sh-kv"><span>${L('Загрузка', 'Жүктеме', 'Load')}</span><b>${SM.num(kg)} / ${SM.num(v.kg)} ${L('кг', 'кг', 'kg')}</b></div>${SM.bar(pc)}</div>
  <div class="m-sec"><h3>${L('Ячейки', 'Ұяшықтар', 'Cells')} · ${v.cells}</h3></div>
  <div class="ag-cells">${Array.from({ length: v.cells }, (_, i) => { const o = byCell[i + 1]; return o ? `<button class="c ${o.status}" onclick="Ag.go('c_order',{id:'${o.id}'})"><i>${i + 1}</i><b>${esc(SM.nm(SM.shop(o.shop).name).replace(/^[^«]*«|»$/g, ''))}</b><small>${o.id}</small>${o.status === 'delivered' ? ic('check-c', 14) : ''}</button>` : `<div class="c empty"><i>${i + 1}</i><small>${L('пусто', 'бос', 'empty')}</small></div>`; }).join('')}</div>
  <p class="xs mut" style="margin:8px 16px">${L('Склад кладёт каждый заказ в свою ячейку — доставщик не ищет товар в кузове.', 'Қойма әр тапсырысты өз ұяшығына салады — курьер тауарды кузовтан іздемейді.', 'The warehouse puts each order in its own cell, so the courier never hunts for goods.')}</p></div>`;
};
S.c_cash = () => {
  const c = CU(); const m = SM.cashOf(c.id); const seed = { now: 186400, card: 92300, qr: 141200 }; const tot = k => (seed[k] || 0) + (m[k] || 0);
  const ret = Object.keys(SM.S.settle).reduce((t, k) => t + (SM.S.settle[k].retSum || 0), 0) + 12400; const all = tot('now') + tot('card') + tot('qr');
  const list = Object.keys(SM.S.settle).filter(k => SM.S.settle[k].by === c.id).map(k => [k, SM.S.settle[k]]);
  return `${hdr(L('Касса смены', 'Ауысым кассасы', 'Shift cash'), { noBack: true })}<div class="m-fade" style="padding-top:12px">
  <div class="m-card" style="background:var(--grad-navy);color:#fff"><div class="xs" style="opacity:.85">${L('Собрано за смену', 'Ауысымда жиналды', 'Collected this shift')}</div><div style="font-size:30px;font-weight:800;letter-spacing:-.6px">${SM.money(all)}</div><div class="xs" style="opacity:.85">${L('возвраты', 'қайтарулар', 'returns')} ${SM.money(ret)} · ${L('сверка с 1С Sauda', 'Sauda 1С-імен салыстыру', 'reconciled with Sauda 1C')}</div></div>
  <div class="m-card">${[['now', 'cash'], ['card', 'card'], ['qr', 'qr']].map(([k, i]) => `<div class="m-li">${ic(i, 18)}<div style="flex:1" class="sm b6">${SM.tx(SM.D.pays[k])}</div><b class="sm">${SM.money(tot(k))}</b></div>`).join('')}<div class="m-li">${ic('file', 18)}<div style="flex:1" class="sm b6">${L('Переводы по счёту — ждём оплату', 'Шот бойынша аударым — төлемді күтеміз', 'Transfers — awaiting payment')}</div><b class="sm">${SM.money(64800)}</b></div></div>
  ${list.length ? `<div class="m-sec"><h3>${L('Доставки в демо', 'Демодағы жеткізулер', 'Demo deliveries')}</h3></div><div class="m-card">${list.map(([k, x]) => `<div class="m-li">${ic('check-c', 18)}<div style="flex:1;min-width:0"><div class="sm b6">${k} · ${esc(SM.nm(SM.shop(SM.order(k).shop).name))}</div><div class="xs mut">${x.tm} · ${SM.tx(SM.D.pays[x.how])}${x.retSum ? ' · ' + L('возврат', 'қайтару', 'return') + ' ' + SM.money(x.retSum) : ''}</div></div><b class="sm">${SM.money(x.amount)}</b></div>`).join('')}</div>` : ''}
  <div class="m-pad"><button class="m-btn btn-p" onclick="SM.toast(L('Касса сдана: наличные — кассиру, акт сверки ушёл в 1С Sauda','Касса тапсырылды: қолма-қол — кассирге, салыстыру актісі Sauda 1С-іне кетті','Cash handed in; the reconciliation went to Sauda 1C'))">${ic('wallet', 18)}${L('Сдать кассу', 'Кассаны тапсыру', 'Hand in cash')}</button></div></div>`;
};

/* ================= КАРТА ЭКРАНОВ И ПОДСКАЗКИ ================= */
const MAP = [
  { g: () => L('Агент Sauda', 'Sauda агенті', 'Sauda agent'), m: 'agent', items: [
    ['a_route', () => L('Маршрут из Sales Doctor', 'Sales Doctor маршруты', 'Route from Sales Doctor')], ['a_visit', () => L('Визит: QR, обучение, заказ', 'Сапар: QR, оқыту, тапсырыс', 'Visit: QR, training, order'), { id: 'v2' }],
    ['a_clients', () => L('Мои клиенты', 'Менің клиенттерім', 'My clients')], ['a_shop', () => L('Карточка клиента', 'Клиент карточкасы', 'Client card'), { id: 's1' }],
    ['a_new', () => L('Новая точка по БИН', 'БСН бойынша жаңа нүкте', 'New outlet by BIN')], ['a_plan', () => L('План, бонус, рейтинг', 'Жоспар, бонус, рейтинг', 'Plan, bonus, leaderboard')]] },
  { g: () => L('Доставщик', 'Курьер', 'Courier'), m: 'courier', items: [
    ['c_list', () => L('Доставки по ячейкам', 'Ұяшықтар бойынша жеткізу', 'Deliveries by cell')], ['c_order', () => L('Приёмка, подпись, оплата', 'Қабылдау, қолтаңба, төлем', 'Check, signature, payment'), null],
    ['c_van', () => L('Ячейки в машине', 'Көліктегі ұяшықтар', 'Cells in the van')], ['c_cash', () => L('Взаиморасчёт и касса', 'Өзара есеп және касса', 'Settlement and cash')], ['x_prof', () => L('Профиль и роль', 'Профиль және рөл', 'Profile and role')]] }
];
const NOTES = {
  a_route: () => L('Маршрут агента приходит из <b>Sales Doctor</b>: подключения, обучения, повторные визиты. Каждое действие агента уходит обратно — руководитель видит всё в Sales Doctor и в админке Sauda.', 'Агент маршруты <b>Sales Doctor</b>-дан келеді: қосу, оқыту, қайта сапар. Агенттің әр әрекеті кері қайтады.', 'The agent’s route comes from <b>Sales Doctor</b>: activations, training, follow-ups. Every action syncs back, so managers see it in Sales Doctor and the Sauda admin.'),
  a_visit: () => L('На визите агент <b>показывает QR</b> — владелец сканирует его в приложении, магазин активирован. Потом обучение по чек-листу и первый заказ вместе. Агент от владельца платформы, а не от завода.', 'Сапарда агент <b>QR көрсетеді</b> — иесі қосымшада сканерлейді, дүкен белсендірілді. Кейін чек-лист бойынша оқыту және бірге алғашқы тапсырыс.', 'On a visit the agent <b>shows a QR</b>; the owner scans it in the app and the shop is live. Then checklist training and a first order together. Agents work for the platform owner, not a factory.'),
  a_clients: () => L('Воронка агента: подключение → обучение → магазин заказывает сам. ИИ подсказывает, к кому ехать повторно.', 'Агент воронкасы: қосу → оқыту → дүкен өзі тапсырыс береді.', 'The agent’s funnel: activation → training → the shop orders on its own. AI suggests who needs a revisit.'),
  a_shop: () => L('Карточка клиента: когда и кто подключил, уровень, закупки, визиты.', 'Клиент карточкасы: кім және қашан қосты, деңгей, сатып алу, сапарлар.', 'Client card: who activated it and when, level, purchases, visits.'),
  a_new: () => L('Новую точку агент заводит по БИН — данные из госреестра, приглашение владельцу в WhatsApp, точка сразу в Sales Doctor.', 'Жаңа нүктені агент БСН бойынша енгізеді — мемтізілім деректері, иесіне WhatsApp шақыру.', 'The agent adds a new outlet by BIN: registry data, a WhatsApp invite to the owner, and the outlet goes straight into Sales Doctor.'),
  a_plan: () => L('План подключений, бонус агента и рейтинг команды — мотивация без торговых представителей заводов.', 'Қосу жоспары, агент бонусы және команда рейтингі.', 'Activation plan, agent bonus and team leaderboard: motivation without factory sales reps.'),
  c_list: () => L('То же приложение в режиме доставщика: заказы на сегодня по <b>ячейкам машины</b>, сумма к получению.', 'Сол қосымша курьер режимінде: бүгінгі тапсырыстар <b>көлік ұяшықтары</b> бойынша.', 'The same app in courier mode: today’s orders by <b>van cell</b> and the amount to collect.'),
  c_order: () => L('<b>Приёмка на планшете</b>: клиент проверяет товар, отмечает возврат и расписывается. Оплата — наличные, карта, Kaspi QR; перевод и удалённая оплата уже учтены.', '<b>Планшетте қабылдау</b>: клиент тауарды тексеріп, қайтаруды белгілеп, қол қояды.', '<b>Tablet check-in</b>: the client checks the goods, marks returns and signs. Payment by cash, card or Kaspi QR; transfers and remote payments are already accounted for.'),
  c_van: () => L('Склад раскладывает заказы по ячейкам машины — доставщик забирает нужный за секунды.', 'Қойма тапсырыстарды көлік ұяшықтарына салады.', 'The warehouse sorts orders into van cells, so the courier grabs the right one in seconds.'),
  x_prof: () => L('Одно приложение на две роли: агент подключает и обучает магазины, доставщик возит заказы. Роль задаётся при входе, в демо — переключателем.', 'Екі рөлге бір қосымша: агент дүкендерді қосады және оқытады, курьер тапсырыс жеткізеді.', 'One app for two roles: agents activate and train shops, couriers deliver orders. The role is set at sign-in; in the demo, by this switch.'),
  c_cash: () => L('Взаиморасчёт за смену: наличные, карта, QR, возвраты — сверяется с 1С Sauda.', 'Ауысымдағы өзара есеп: қолма-қол, карта, QR, қайтарулар — Sauda 1С-імен салыстырылады.', 'Shift settlement: cash, card, QR and returns, reconciled with Sauda 1C.')
};
const TABS = { agent: [['a_route', 'route', () => L('Маршрут', 'Маршрут', 'Route')], ['a_clients', 'users', () => L('Клиенты', 'Клиенттер', 'Clients')], ['a_new', 'plus', () => L('Новая точка', 'Жаңа нүкте', 'New outlet'), 1], ['a_plan', 'chart', () => L('План', 'Жоспар', 'Plan')], ['x_prof', 'user', () => L('Профиль', 'Профиль', 'Profile')]],
  courier: [['c_list', 'truck', () => L('Доставки', 'Жеткізу', 'Deliveries')], ['c_van', 'cells', () => L('Машина', 'Көлік', 'Van')], ['c_next', 'pen', () => L('Приёмка', 'Қабылдау', 'Check-in'), 1], ['c_cash', 'wallet', () => L('Касса', 'Касса', 'Cash')], ['x_prof', 'user', () => L('Профиль', 'Профиль', 'Profile')]] };
const TABOF = { a_route: 'a_route', a_visit: 'a_route', a_clients: 'a_clients', a_shop: 'a_clients', a_new: 'a_new', a_plan: 'a_plan', c_list: 'c_list', c_order: 'c_list', c_van: 'c_van', c_cash: 'c_cash', x_prof: 'x_prof' };
const SB = `<span>9:41</span><span class="ic">${ic('zap', 12)}</span>`;

function draw(top) {
  if (!root) return; const scr = root.querySelector('.m-scr'); if (!scr) return;
  const c = cur(); const md = c.s.startsWith('a_') ? 'agent' : c.s.startsWith('c_') ? 'courier' : st.mode; if (md !== st.mode) { st.mode = md; localStorage.setItem('sauda.agmode', md); }
  const body = scr.querySelector('.m-body'); const keep = top ? 0 : body.scrollTop;
  body.innerHTML = (S[c.s] || S.a_route)(c.p || {});
  body.scrollTop = keep;
  const act = c.s === 'c_order' ? 'c_next' : TABOF[c.s]; const tb = scr.querySelector('.m-tab');
  tb.innerHTML = TABS[st.mode].map(t => t[3] ? `<button class="k-mid ${act === t[0] ? 'on' : ''}" onclick="${t[0] === 'c_next' ? 'Ag.next()' : `Ag.tab('${t[0]}')`}"><i>${ic(t[1], 24)}</i>${t[2]()}</button>` : `<button class="${act === t[0] ? 'on' : ''}" onclick="Ag.tab('${t[0]}')">${ic(t[1], 23)}${t[2]()}</button>`).join('');
  const ix = root.querySelector('.m-index'); let n = 0;
  if (ix) ix.innerHTML = MAP.map(g => `<div class="grp"><h4>${g.g()}</h4>${g.items.map(it => { n++; return `<button class="${c.s === it[0] ? 'on' : ''}" onclick="Ag.jump('${it[0]}')"><i>${n}</i>${it[1]()}</button>`; }).join('')}</div>`).join('') + `<div class="m-note">${ic('info', 15)} ${(NOTES[c.s] || NOTES.a_route)()}</div>`;
  if (c.s === 'c_order') sigInit();
  if (SM.visit) SM.visit('agent:' + c.s);
}
function sigInit() {
  const cv = document.getElementById('agSig'); if (!cv) return; const g = cv.getContext('2d'); g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#0B2257';
  const paint = () => { g.clearRect(0, 0, cv.width, cv.height); g.beginPath(); st.sig.forEach((p, i) => { if (!p || i === 0 || !st.sig[i - 1]) { if (p) g.moveTo(p[0], p[1]); } else g.lineTo(p[0], p[1]); }); g.stroke(); };
  paint();
  let down = false; const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.onpointerdown = e => { down = true; cv.setPointerCapture(e.pointerId); st.sig.push(null, pt(e)); paint(); };
  cv.onpointermove = e => { if (!down) return; st.sig.push(pt(e)); paint(); };
  cv.onpointerup = cv.onpointercancel = () => { down = false; const ph = cv.parentNode.querySelector('.ph'); if (ph && st.sig.length > 12) ph.remove(); };
}

/* ================= ДЕЙСТВИЯ ================= */
const Ag = window.Ag = {
  _st: () => st,
  go(s, p) { st.stack.push({ s, p: p || {} }); if (s === 'c_order') { st.sig = []; st.ret = {}; st.how = null; st.got = 0; } draw(true); },
  back() { if (st.stack.length > 1) st.stack.pop(); draw(true); },
  tab(s) { st.stack = [{ s, p: {} }]; draw(true); },
  mode(m) { st.mode = m; localStorage.setItem('sauda.agmode', m); Ag.tab(m === 'agent' ? 'a_route' : 'c_list'); },
  next() { const o = myDeliv().find(x => x.status === 'shipping'); if (!o) { SM.toast(L('Все доставки на сегодня закрыты', 'Бүгінгі барлық жеткізу жабылды', 'All of today’s deliveries are closed')); return; } st.stack = [{ s: 'c_list', p: {} }]; Ag.go('c_order', { id: o.id }); },
  jump(s) { const g = MAP.find(x => x.items.some(i => i[0] === s)); if (g && g.m !== st.mode) { st.mode = g.m; localStorage.setItem('sauda.agmode', g.m); }
    const it = g.items.find(i => i[0] === s); let p = it[2] || {}; if (s === 'c_order') p = { id: (myDeliv().find(o => o.status === 'shipping') || myDeliv()[0] || {}).id };
    st.stack = TABOF[s] === s ? [{ s, p }] : [{ s: TABOF[s], p: {} }, { s, p }]; if (s === 'c_order') { st.sig = []; st.ret = {}; st.how = null; st.got = 0; } draw(true); },
  sync() { SM.sdPush(SM.TL(() => 'GET /routes · ' + L('маршрут обновлён', 'маршрут жаңартылды', 'route refreshed'))); SM.save(); SM.toast(L('Маршрут и клиенты обновлены из Sales Doctor', 'Маршрут пен клиенттер Sales Doctor-дан жаңартылды', 'Route and clients refreshed from Sales Doctor')); },
  start(vid) { SM.visitStart(vid); SM.toast(L('Визит начат · GPS: 18 м от точки', 'Сапар басталды · GPS: нүктеден 18 м', 'Visit started · GPS: 18 m from the outlet')); },
  qrDone(vid) { const r = SM.routeOf(vid); const v = SM.S.visits[vid]; if (!v) return; v.steps.install = v.steps.install || SM.now(); v.steps.login = v.steps.login || SM.now(); SM.S.onb[r.shop] = SM.now(); SM.S.flags['e:onboard'] = Date.now();
    SM.sdPush(SM.TL(() => 'POST /outlets/' + r.shop + '/activate · QR · ' + SM.nm(SM.shop(r.shop).name))); SM.log(SM.agent().name, SM.TL(() => L('активировал магазин по QR', 'дүкенді QR арқылы белсендірді', 'activated a shop by QR') + ' · ' + SM.nm(SM.shop(r.shop).name)), 'qr'); SM.save();
    SM.toast(L('Магазин активирован — данные в приложении владельца', 'Дүкен белсендірілді — деректер иесінің қосымшасында', 'Shop activated — details are in the owner’s app')); },
  step(vid, sid) { SM.visitStep(vid, sid); },
  q(vid, pid, d) { const o = st.ord[vid]; o[pid] = Math.max(0, o[pid] + d * SM.prod(pid).offers[0].minQty); draw(); },
  order(vid) { const o = st.ord[vid]; const items = Object.keys(o).filter(pid => o[pid] > 0).map(pid => ({ pid, qty: o[pid] })); const x = SM.agentOrder(vid, items, 'now'); if (x) SM.toast(L('Заказ', 'Тапсырыс', 'Order') + ' ' + x.id + ' ' + L('оформлен — клиент получил пуш', 'рәсімделді — клиент пуш алды', 'placed — the client got a push')); },
  end(vid) { const v = SM.S.visits[vid]; if (!v || !Object.keys(v.steps).length) { SM.toast(L('Отметьте хотя бы один пункт обучения', 'Кем дегенде бір оқыту тармағын белгілеңіз', 'Tick at least one training item'), 'err'); return; } SM.visitEnd(vid); SM.toast(L('Визит завершён и отправлен в Sales Doctor', 'Сапар аяқталды, Sales Doctor-ға жіберілді', 'Visit finished and sent to Sales Doctor')); Ag.tab('a_route'); },
  cl(f) { st.cl = f; draw(); },
  addVisit(id) { const n = (SM.S.routeNew || []).length + 1; SM.S.routeNew = (SM.S.routeNew || []).concat({ id: 'vr' + n + id, shop: id, time: '18:00', goal: SM.isLead(id) ? 'onboard' : 'revisit', st: 'plan', added: 1 }); SM.sdPush(SM.TL(() => 'POST /routes · ' + L('визит добавлен', 'сапар қосылды', 'visit added') + ' · ' + SM.nm(SM.shop(id).name))); SM.save(); SM.toast(L('Визит добавлен в маршрут и в Sales Doctor', 'Сапар маршрутқа және Sales Doctor-ға қосылды', 'Visit added to the route and Sales Doctor')); Ag.tab('a_route'); },
  bin() { st.reg.step = 0.5; draw(); setTimeout(() => { st.reg.step = 1; if (cur().s === 'a_new') draw(); }, 900); },
  reg(k, v) { st.reg[k] = v; draw(); },
  register() { const g = st.reg; const r = SM.agentRegister({ name: 'Магазин «Алтын Дала»', legal: 'ТОО «Алтын Дала Трейд»', bin: '950814450321', type: g.type, addr: 'Алмалинский р-н, ул. Толе би, 158', owner: 'Бахыт Касымов', phone: '+7 707 455 12 90', pos: g.pos === 'нет' || g.pos === 'жоқ' || g.pos === 'none' ? null : g.pos });
    st.reg = { step: 2, type: g.type, pos: g.pos, rid: r.rid }; draw(true); },
  regReset() { st.reg = { step: 0, type: 'shop', pos: 'Webkassa' }; draw(true); },
  ret(pid, d) { const o = SM.order(cur().p.id); const it = o.items.find(i => i.pid === pid && !i.gift); st.ret[pid] = Math.max(0, Math.min(it.qty, (st.ret[pid] || 0) + d)); if (!st.ret[pid]) delete st.ret[pid]; st.got = 0; draw(); },
  how(k) { st.how = k; st.got = 0; draw(); },
  got(v) { st.got = v; draw(); },
  sigClear() { st.sig = []; draw(); },
  deliver(id) { if (st.sig.length <= 12) { SM.toast(L('Нужна подпись клиента на планшете', 'Клиенттің планшеттегі қолтаңбасы керек', 'The client must sign on the tablet'), 'err'); return; }
    const o = SM.order(id); const how = SM.ONDELIV.includes(o.pay) ? (st.how || o.pay) : o.pay;
    SM.deliver(id, { how, ret: Object.assign({}, st.ret), sign: true }); st.sig = []; st.ret = {}; st.how = null; st.got = 0;
    SM.toast(L('Доставка закрыта — клиент получил бонусы и баллы', 'Жеткізу жабылды — клиент бонус пен ұпай алды', 'Delivery closed — the client got bonuses and points')); Ag.tab('c_list'); },
  demo(s, id) { if (s.startsWith('c_') && st.mode !== 'courier') { st.mode = 'courier'; localStorage.setItem('sauda.agmode', 'courier'); } if (s.startsWith('a_') && st.mode !== 'agent') { st.mode = 'agent'; localStorage.setItem('sauda.agmode', 'agent'); }
    if (TABOF[s] === s) Ag.tab(s); else { st.stack = [{ s: TABOF[s], p: {} }, { s, p: { id } }]; if (s === 'c_order') { st.sig = []; st.ret = {}; st.how = null; st.got = 0; } draw(true); } }
};

SM.css('agent', `
.ag-top{padding:6px 16px 0}.ag-mode{display:flex;background:#EEF0F4;border-radius:12px;padding:3px;gap:3px}.ag-mode button{flex:1;display:flex;gap:6px;align-items:center;justify-content:center;height:36px;border-radius:10px;font-weight:700;font-size:13.5px;color:var(--ink-2)}.ag-mode button.on{background:#fff;color:var(--brand);box-shadow:0 1px 3px rgba(15,23,42,.12)}
.ag-who{display:flex;gap:10px;align-items:center;margin:12px 0 2px}.ag-who b{display:block;font-size:15px}.ag-who small{font-size:12px;color:var(--muted)}
.ag-sd{white-space:nowrap;flex:none;display:flex;gap:5px;align-items:center;font-size:11.5px;color:var(--ink-2);background:#fff;border-radius:999px;padding:4px 10px}.ag-sd b{color:var(--brand)}.ag-sd span{color:var(--muted)}
.ag-prog{padding:12px 14px}.ag-prog .pbar{margin-top:8px}
.ag-map{display:block;width:calc(100% - 32px);margin:0 16px 10px;height:auto}
.ag-v,.ag-d{display:flex;gap:12px;align-items:center;width:calc(100% - 32px);text-align:left}.ag-v .tm{display:flex;flex-direction:column;align-items:center;font-weight:800;font-size:13px;min-width:44px}.ag-v .tm i{font-style:normal;margin-top:4px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--brand);color:#fff;font-size:11px}
.ag-v.done .tm i{background:var(--green)}.ag-v.work{box-shadow:inset 0 0 0 2px var(--amber)}.ag-v.done{opacity:.78}
.ag-qr .btn{white-space:normal;text-align:left;height:auto;min-height:34px;padding:7px 12px}.ag-qr .q{background:#fff;border:1px solid var(--line);border-radius:12px;padding:6px;flex:none}.ag-qr.ok .q{opacity:.35}.ag-qr.ok b{color:var(--green)}
.ag-step{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:9px 0;border-bottom:1px solid var(--line-soft)}.ag-step:last-child{border-bottom:0}.ag-step i{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--bg);color:var(--ink-2);flex:none}.ag-step.on i{background:var(--green);color:#fff}.ag-step b{display:block;font-size:13.5px}.ag-step small{font-size:12px;color:var(--muted)}.ag-step.on b{color:var(--green)}
.ag-found{display:flex;gap:10px;align-items:flex-start;margin-top:10px;padding:10px;border-radius:12px;background:var(--green-bg)}.ag-found svg{color:var(--green);flex:none}
.ag-tiles{display:grid;grid-template-columns:1fr 1fr;gap:0;padding:0 8px}.ag-tiles.three{grid-template-columns:repeat(3,1fr);margin-top:10px}.ag-tiles .m-card{margin:0 8px 12px;width:auto;padding:12px}.ag-tiles b{font-size:20px;font-weight:800;display:block;margin:2px 0 6px;letter-spacing:-.4px}
.ag-rk{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-weight:800;font-size:12px;background:var(--bg)}.ag-rk.top{background:var(--gold-bg);color:#8A6500}
.ag-log div{font-size:12px;padding:6px 0;border-bottom:1px dashed var(--line);color:var(--ink-2);font-family:ui-monospace,Menlo,monospace}.ag-log div:last-child{border-bottom:0}.ag-log span{color:var(--brand);font-weight:700;margin-right:8px}
.ag-d .cell,.cell.big{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;font-weight:800;background:var(--brand);color:#fff;flex:none;font-size:15px}.cell.big{width:48px;height:48px;font-size:20px}.ag-d.delivered{opacity:.7}.ag-d.delivered .cell{background:var(--green)}
.ag-sig{position:relative;padding:8px}.ag-sig canvas{width:100%;height:150px;border:1.5px dashed var(--line);border-radius:12px;touch-action:none;background:#FBFCFE;display:block;cursor:crosshair}.ag-sig .ph{position:absolute;left:0;right:0;top:66px;text-align:center;color:var(--muted);font-size:13px;pointer-events:none}.ag-sig .xs{margin-top:6px}
.ag-kqr{display:flex;gap:12px;align-items:center;margin-top:12px;padding:10px;border-radius:12px;background:var(--brand-050)}.ag-kqr svg{flex:none;border-radius:8px}
.ag-cells{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:0 16px}.ag-cells .c{position:relative;display:flex;flex-direction:column;gap:2px;text-align:left;padding:10px 12px;border-radius:14px;background:#fff;min-height:74px}.ag-cells .c i{font-style:normal;font-weight:800;font-size:18px;color:var(--brand)}.ag-cells .c b{font-size:13px;line-height:1.2}.ag-cells .c small{font-size:11px;color:var(--muted)}.ag-cells .c.empty{background:transparent;border:1.5px dashed var(--line)}.ag-cells .c.empty i{color:var(--muted)}.ag-cells .c.delivered{background:var(--green-bg)}.ag-cells .c.delivered i{color:var(--green)}.ag-cells .c>svg{position:absolute;right:10px;top:10px;color:var(--green)}
`);

SM.css('agent7', `
.ag-hero{margin:0;padding:10px 16px 16px;background:linear-gradient(160deg,#1D5BE8 0%,#123DA3 70%,#0A1C9E 100%);color:#fff;border-radius:0 0 24px 24px;position:relative;overflow:hidden}
.ag-hero::after{content:'';position:absolute;right:-60px;top:-70px;width:200px;height:200px;border-radius:50%;background:rgba(255,255,255,.07)}
.ag-hrow{display:flex;align-items:center;gap:10px;position:relative;z-index:1}
.ag-hrow .t{flex:1;min-width:0}.ag-hrow .t b{display:block;font-size:16px;font-weight:700;letter-spacing:-.2px}
.ag-hrow .t small{display:block;font-size:12px;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ag-ava{width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;display:grid;place-items:center;font-weight:700;font-size:15px;flex:0 0 auto;border:1.5px solid rgba(255,255,255,.35);cursor:pointer}
.ag-ava.lg{width:58px;height:58px;font-size:19px;background:var(--brand);border:0}
.ag-hb{position:relative;width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;display:grid;place-items:center;flex:0 0 auto}
.ag-hb .nb{position:absolute;top:5px;right:5px;min-width:16px;height:16px;padding:0 4px;border-radius:8px;background:#FFB800;color:#1F1F1F;font-size:10px;font-weight:800;display:grid;place-items:center}
.ag-hk{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:14px;position:relative;z-index:1}
.ag-hk div{background:rgba(255,255,255,.13);border-radius:14px;padding:10px 10px 9px;min-width:0}
.ag-hk b{display:block;font-size:18px;font-weight:800;letter-spacing:-.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ag-hk span{display:block;font-size:11px;opacity:.85;margin-top:1px;line-height:1.25}
.m-sec .ag-sd{border:1px solid var(--k-line)}.m-sec:has(.ag-sd) h3{white-space:nowrap}
@container (max-width:360px){.ag-sd span{display:none}}
.phone .m-sec .ag-sd span{display:none}
.ag-map{border-radius:16px}
.ag-tl{position:relative;margin:0 16px}
.ag-tl::before{content:'';position:absolute;left:61px;top:26px;bottom:26px;width:2px;background:#D9E5FF;border-radius:2px}
.ag-ti{display:grid;grid-template-columns:44px 24px minmax(0,1fr);gap:6px;align-items:center;width:100%;text-align:left;padding:5px 0;background:none}
.ag-ti .tm{font-size:13px;font-weight:700;color:var(--ink)}
.ag-ti .dt{position:relative;z-index:1;width:24px;height:24px;border-radius:50%;background:var(--brand);color:#fff;display:grid;place-items:center;font-size:11px;font-weight:800;box-shadow:0 0 0 3px var(--k-bg,#F2F3F5)}
.ag-ti.done .dt{background:#16A34A}.ag-ti.work .dt{background:#F59E0B}
.ag-ti .cd{display:flex;align-items:center;gap:8px;background:#fff;border-radius:14px;padding:11px 10px 11px 12px;min-width:0}
.ag-ti.work .cd{box-shadow:inset 0 0 0 2px #F59E0B}.ag-ti.done .cd{opacity:.8}
.ag-ti .tx{flex:1;min-width:0}.ag-ti .tx b{display:block;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ag-ti .tx small{display:block;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ag-ti .tx .row{gap:5px;margin-top:6px;flex-wrap:wrap}
.ag-ti .cd>svg{color:var(--muted-2);flex:0 0 auto}
.ag-flow{display:flex;margin:0 16px 10px;background:#fff;border-radius:16px;padding:12px 6px}
.ag-flow div{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px;position:relative;font-size:11px;color:var(--muted);font-weight:600;min-width:0}
.ag-flow div::before{content:'';position:absolute;top:11px;left:-50%;width:100%;height:2px;background:var(--k-line)}
.ag-flow div:first-child::before{display:none}
.ag-flow div.ok::before,.ag-flow div.cur::before{background:var(--brand)}
.ag-flow i{position:relative;z-index:1;width:24px;height:24px;border-radius:50%;background:#EEF0F4;color:var(--muted);display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:800}
.ag-flow div.ok i{background:var(--brand);color:#fff}.ag-flow div.cur i{background:#fff;color:var(--brand);box-shadow:inset 0 0 0 2px var(--brand)}
.ag-flow div.ok,.ag-flow div.cur{color:var(--ink)}
.ag-flow span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.ag-pc{display:flex;gap:14px;align-items:center}.ag-pc b{display:block;font-size:17px}.ag-pc small{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}
.ag-mode{background:#EEF0F4}
.ag-d{border-radius:16px}.ag-d .cell{border-radius:12px}
`);

SM.apps.agent = {
  mount(el) { root = el; el.innerHTML = `<div class="stage"><div class="phone"><div class="m-scr"><div class="m-sbar">${SB}</div><div class="m-body"></div><div class="m-tab"></div></div></div><aside class="m-index"></aside></div>`; if (!TABS[st.mode].some(t => t[0] === TABOF[cur().s])) st.stack = [{ s: st.mode === 'agent' ? 'a_route' : 'c_list', p: {} }]; draw(true); },
  render() { draw(); },
  onState() { if (root && root.querySelector('.m-scr')) draw(); },
  reset() { st = init(); st.mode = 'agent'; st.stack = [{ s: 'a_route', p: {} }]; localStorage.setItem('sauda.agmode', 'agent'); }
};
})();
