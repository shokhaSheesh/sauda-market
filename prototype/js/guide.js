/* Sauda Market — «Сценарий демо»: пошаговый проход по процессам между тремя приложениями.
   Шаги отмечаются сами — по реальному состоянию демо (заказы, статусы, долги, претензии, модерация). */
(function () {
const SM = window.SM, L = SM.L, ic = SM.ic;
SM.css('guide', `
.gd-btn{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:var(--brand-700);background:var(--brand-050);padding:7px 12px;border-radius:10px;white-space:nowrap}
.gd-btn b{background:var(--brand);color:#fff;border-radius:7px;padding:1px 7px;font-size:11px}
.gd-btn.on{background:var(--brand);color:#fff}.gd-btn.on b{background:#fff;color:var(--brand)}
.gd{position:fixed;right:20px;bottom:20px;width:368px;max-height:calc(100vh - 100px);display:flex;flex-direction:column;background:#fff;border:1px solid var(--line);border-radius:20px;box-shadow:0 24px 60px rgba(10,28,63,.22);z-index:150;overflow:hidden;font-size:13px}
.gd-h{display:flex;align-items:center;gap:8px;padding:14px 16px 10px;background:var(--grad);color:#fff}
.gd-h b{font-size:14.5px;flex:1}.gd-h button{color:#fff;opacity:.85;width:28px;height:28px;display:grid;place-items:center;border-radius:8px}.gd-h button:hover{opacity:1;background:rgba(255,255,255,.15)}
.gd-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:10px 12px 0}
.gd-tabs button{padding:7px 3px;border-radius:10px;font-size:10.5px;font-weight:600;color:var(--muted);background:var(--bg);display:flex;flex-direction:column;align-items:center;gap:3px;line-height:1.2;text-align:center}
.gd-tabs button.on{background:var(--brand-050);color:var(--brand-700);box-shadow:inset 0 0 0 1.5px var(--brand)}
.gd-tabs button.ok{color:var(--green)}
.gd-b{padding:12px 16px 14px;overflow-y:auto}
.gd-d{color:var(--muted);font-size:12.5px;line-height:1.45;margin-bottom:10px}
.gd-st{display:flex;gap:10px;padding:9px 10px;border-radius:12px;align-items:flex-start}
.gd-st>i{width:22px;height:22px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:700;background:var(--bg);color:var(--muted);margin-top:1px}
.gd-st.done>i{background:var(--green);color:#fff}.gd-st.done .tx{color:var(--muted)}
.gd-st.cur{background:var(--brand-050);box-shadow:inset 0 0 0 1.5px var(--brand-100)}.gd-st.cur>i{background:var(--brand);color:#fff}
.gd-st .tx{flex:1;line-height:1.42}.gd-st .tx b{display:block;font-size:13px;color:var(--ink)}.gd-st.done .tx b{color:var(--muted);font-weight:600}
.gd-app{display:inline-flex;align-items:center;gap:4px;font-size:10.5px;font-weight:700;letter-spacing:.2px;text-transform:uppercase;padding:2px 7px;border-radius:6px;margin-bottom:3px}
.gd-app.shop{background:#EAF1FF;color:#1546C7}.gd-app.agent{background:#E8F7EE;color:#167A3E}.gd-app.courier{background:#E6F6FA;color:#0A6E8C}.gd-app.keeper{background:#FFF4E0;color:#8A5A00}.gd-app.admin{background:#EEF0FA;color:#0A1C9E}
.gd-go{margin-top:7px;display:inline-flex;align-items:center;gap:5px;background:var(--brand);color:#fff;border-radius:9px;padding:6px 11px;font-size:12px;font-weight:600}
.gd-done{display:flex;gap:10px;align-items:center;background:var(--green-bg);color:var(--green);border-radius:12px;padding:10px 12px;font-weight:600;margin-top:8px}
.gd-f{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-top:1px solid var(--line-soft);font-size:12px;color:var(--muted)}
.gd-f button{color:var(--brand);font-weight:600;display:flex;gap:5px;align-items:center}
.gd-pill{position:fixed;left:16px;bottom:16px;z-index:150;display:flex;align-items:center;gap:10px;max-width:330px;background:var(--ink);color:#fff;border-radius:16px;padding:10px 14px 10px 12px;box-shadow:0 16px 40px rgba(10,28,63,.3);font-size:12.5px;text-align:left}
.gd-pill i{width:28px;height:28px;border-radius:9px;background:var(--grad);display:grid;place-items:center;flex:0 0 auto;font-style:normal}
.gd-pill span{flex:1;min-width:0;line-height:1.35}
@media (max-width:900px){.gd{left:8px;right:8px;bottom:8px;width:auto;max-height:74dvh}.gd-pill{left:8px;max-width:calc(100vw - 16px);bottom:12px;padding:8px 12px 8px 8px;font-size:12px}.gd-pill.done{display:none}}@media (max-width:560px){.gd-pill{display:none}body[data-app=shop] .gd-pill{bottom:calc(74px + env(safe-area-inset-bottom))}}
.gd-pill.ping{animation:gdping 1.2s ease 2}@keyframes gdping{0%,100%{box-shadow:0 16px 40px rgba(10,28,63,.3)}50%{box-shadow:0 0 0 6px rgba(31,28,25,.35),0 16px 40px rgba(10,28,63,.3)}}
@media (prefers-reduced-motion:reduce){.gd-pill.ping{animation:none}}.gd-pill small{display:block;opacity:.65;font-size:11px}
`);

/* ---------- помощники ---------- */
/* заказ сценария — первый, который магазин оформил сам в этом демо (более поздние заказы его не подменяют) */
const myO = () => SM.S.orders.filter(o => o.shop === 's1' && o.pay !== 'factor' && o.src !== 'rep' && o.status !== 'cancelled').pop();
const ix = o => o ? SM.stepIx(o.status) : -1;
const F = k => SM.S.flags[k] || 0;
const nav = (app, f) => { SM.closeModal(); SM.closeDrawer(); SM.goApp(app); if (f) setTimeout(f, 30); };
const SHOP = (s, id) => nav('shop', () => Shop.demoGo(s, id));
const ADM = (pg, f) => nav('admin', () => { if (SM.S.role === 'keeper' && !['resv', 'po', 'recv', 'cells', 'pick', 'catalog'].includes(pg)) SM.S.role = 'owner'; Adm.go(pg); if (f) f(); });
const KEEP = pg => nav('admin', () => { if (SM.S.role !== 'keeper') Adm.role('keeper'); Adm.go(pg); });
const AG = (s, id) => nav('agent', () => Ag.demo(s, id));
const claimOrder = () => { const x = myO(); return x && x.status === 'delivered' ? x.id : 'SM-24821'; };
const myClaim = () => SM.S.disputes.find(d => d.shop === 's1');
const agentOrder = () => SM.S.orders.find(o => o.src === 'rep');
const fOrder = () => SM.S.orders.find(o => o.shop === 's1' && o.pay === 'factor' && o.status !== 'cancelled');
const recvDone = () => SM.D.inbound.some(x => x.st !== 'done' && (SM.S.recv[x.id] || {}).done);
const LEAD = 'v2';

const SC = () => [
  { id: 'order', ic: 'receipt', t: L('Заказ и доставка', 'Тапсырыс және жеткізу', 'Order & delivery'),
    d: L('Магазин заказывает → товар бронируется у завода → вечером сводный заказ заводу → ночью приёмка на склад Sauda → утром сборка по машинам → доставщик привозит, магазин платит при получении → Sauda получает кешбэк от завода.', 'Дүкен тапсырыс береді → тауар зауытта брондалады → кешке зауытқа жиынтық тапсырыс → түнде Sauda қоймасына қабылдау → таңертең көліктерге жинау → курьер әкеледі, дүкен алғанда төлейді → Sauda зауыттан кешбэк алады.', 'The shop orders → stock is reserved at the factory → consolidated order in the evening → night receiving at the Sauda warehouse → morning picking into vans → the courier delivers and the shop pays on delivery → Sauda gets factory cashback.'),
    steps: [
      { app: 'shop', t: L('Оформите заказ', 'Тапсырыс рәсімдеңіз', 'Place an order'), d: L('Корзина собрана: Кола, вода Элма, молоко — больше минимума 280 000 ₸. Оплата при получении. Нажмите «Оформить заказ».', 'Себет жиналған: Кола, Элма суы, сүт — 280 000 ₸ минимумнан көп. Алғанда төлеу. «Тапсырысты рәсімдеу» басыңыз.', 'The cart is ready: Cola, Elma water, milk — above the ₸280,000 minimum. Pay on delivery. Tap “Place order”.'), ok: () => !!myO(), go: () => nav('shop', () => Shop.demoCart()) },
      { app: 'keeper', t: L('Товар забронирован у завода', 'Тауар зауытта брондалды', 'Stock reserved at the factory'), d: L('Админка в роли «Кладовщик» → «Бронь у заводов»: строки вашего заказа. У покупателей остаток уже уменьшился.', 'Әкімші «Қоймашы» рөлінде → «Зауыттардағы бронь»: тапсырысыңыздың жолдары. Сатып алушыларда қалдық азайды.', 'Admin as “Storekeeper” → “Factory reservations”: your order’s lines. Buyers already see less stock.'), ok: () => SM.seenAfter('admin:resv', 'order'), go: () => KEEP('resv') },
      { app: 'keeper', t: L('Сводный заказ в 1С завода', 'Зауыт 1С-іне жиынтық тапсырыс', 'Consolidated order into factory 1C'), d: L('«Сводный заказ» → «Отправить сейчас» у любого завода. Обычно уходит сам к 17:00–18:00.', '«Жиынтық тапсырыс» → кез келген зауытта «Қазір жіберу». Әдетте 17:00–18:00-де өзі кетеді.', '“Consolidated order” → “Send now” for any factory. Normally it goes by itself at 17:00–18:00.'), ok: () => Object.keys(SM.S.po).length > 0, go: () => KEEP('po') },
      { app: 'keeper', t: L('Ночная приёмка сканером', 'Түнгі сканермен қабылдау', 'Night receiving by scanner'), d: L('«Ночная приёмка» → машина «Элмы» на рампе → «Сканировать всё» → «Завершить приёмку». Недовоз уходит заводу актом.', '«Түнгі қабылдау» → рампадағы «Элма» көлігі → «Барлығын сканерлеу» → «Қабылдауды аяқтау». Жетпегені зауытқа актімен кетеді.', '“Night receiving” → the Elma truck at the dock → “Scan everything” → “Finish receiving”. Shortfalls go to the factory as a report.'), ok: recvDone, go: () => KEEP('recv') },
      { app: 'keeper', t: L('Сборка и машины', 'Жинау және көліктер', 'Picking and vans'), d: L('«Сборка и машины» → «Собрать все» → «Распределить по машинам» → «Выпустить» у машины с вашим заказом.', '«Жинау және көліктер» → «Барлығын жинау» → «Көліктерге бөлу» → тапсырысыңыз бар көлікте «Шығару».', '“Picking and vans” → “Pick all” → “Assign to vans” → “Dispatch” on the van with your order.'), ok: () => ix(myO()) >= 3, go: () => KEEP('pick') },
      { app: 'courier', t: L('Доставщик отдаёт заказ', 'Курьер тапсырысты береді', 'The courier hands over the order'), d: L('Приложение доставщика: заказ в своей ячейке машины → проверка товара → подпись на планшете → оплата Kaspi QR или наличными.', 'Курьер қосымшасы: тапсырыс көліктегі өз ұяшығында → тауарды тексеру → планшетте қолтаңба → Kaspi QR немесе қолма-қол төлем.', 'Courier app: the order sits in its van cell → check the goods → signature on the tablet → pay by Kaspi QR or cash.'), ok: () => ix(myO()) >= 4, go: () => AG('c_order', myO() && myO().id) },
      { app: 'shop', t: L('Бонус и баллы начислены', 'Бонус пен ұпай есептелді', 'Bonus and points credited'), d: L('Профиль → «Рейтинг и бонусы»: бонус с заказа по уровню магазина и баллы для розыгрыша iPhone.', 'Профиль → «Рейтинг және бонус»: дүкен деңгейі бойынша бонус және iPhone ұтысына ұпай.', 'Profile → “Rating & bonuses”: the order bonus by shop level and points for the iPhone draw.'), ok: () => ix(myO()) >= 4 && SM.seenAfter('shop:loyalty', 'deliver'), go: () => SHOP('loyalty') },
      { app: 'admin', t: L('Доход Sauda', 'Sauda табысы', 'Sauda’s income'), d: L('Владелец → «Обзор»: кешбэк завода с заказа пришёл Sauda, часть ушла магазину бонусом. В «Заказах» — машина, ячейка и оплата.', 'Иесі → «Шолу»: тапсырыстан зауыт кешбэгі Sauda-ға түсті, бір бөлігі дүкенге бонус болып кетті.', 'Owner → “Overview”: the factory cashback reached Sauda and part went to the shop as a bonus. “Orders” shows van, cell and payment.'), ok: () => ix(myO()) >= 4 && SM.seenAfter('admin:dash', 'deliver'), go: () => ADM('dash') }
    ] },
  { id: 'agent', ic: 'users', t: L('Агент и магазин', 'Агент және дүкен', 'Agent & shop'),
    d: L('Агент владельца платформы приезжает в магазин по маршруту из Sales Doctor, подключает его по QR, обучает и делает первый заказ. Визит уходит обратно в Sales Doctor.', 'Платформа иесінің агенті Sales Doctor маршрутымен дүкенге келеді, QR арқылы қосады, оқытады, алғашқы тапсырыс жасайды. Сапар Sales Doctor-ға қайтады.', 'The platform owner’s agent visits the shop on a Sales Doctor route, activates it by QR, trains staff and places the first order. The visit syncs back to Sales Doctor.'),
    steps: [
      { app: 'agent', t: L('Начните визит', 'Сапарды бастаңыз', 'Start the visit'), d: L('Приложение агента: маршрут на сегодня пришёл из Sales Doctor. Визит в новый магазин → «Начать визит» (GPS).', 'Агент қосымшасы: бүгінгі маршрут Sales Doctor-дан келді. Жаңа дүкенге сапар → «Сапарды бастау» (GPS).', 'Agent app: today’s route came from Sales Doctor. Visit to a new shop → “Start visit” (GPS).'), ok: () => !!(SM.S.visits[LEAD] && SM.S.visits[LEAD].start), go: () => AG('a_visit', LEAD) },
      { app: 'agent', t: L('Владелец сканирует QR', 'Иесі QR сканерлейді', 'The owner scans the QR'), d: L('Агент показывает QR, владелец магазина сканирует его камерой — магазин активирован.', 'Агент QR көрсетеді, дүкен иесі камерамен сканерлейді — дүкен белсендірілді.', 'The agent shows a QR, the shop owner scans it — the shop is activated.'), ok: () => !!SM.S.onb[(SM.routeOf(LEAD) || {}).shop], go: () => AG('a_visit', LEAD) },
      { app: 'agent', t: L('Обучение и первый заказ', 'Оқыту және алғашқы тапсырыс', 'Training and first order'), d: L('Отметьте пункты обучения и соберите первый заказ — от 280 000 ₸.', 'Оқыту тармақтарын белгілеп, алғашқы тапсырысты жинаңыз — 280 000 ₸-ден.', 'Tick the training items and build the first order — from ₸280,000.'), ok: () => !!agentOrder(), go: () => AG('a_visit', LEAD) },
      { app: 'agent', t: L('Визит закрыт в Sales Doctor', 'Сапар Sales Doctor-да жабылды', 'Visit closed in Sales Doctor'), d: L('«Завершить визит» — итог, заказ и новая точка уходят в Sales Doctor.', '«Сапарды аяқтау» — нәтиже, тапсырыс және жаңа нүкте Sales Doctor-ға кетеді.', '“Finish visit” — the outcome, order and new outlet go to Sales Doctor.'), ok: () => !!(SM.S.visits[LEAD] && SM.S.visits[LEAD].done), go: () => AG('a_visit', LEAD) },
      { app: 'admin', t: L('Владелец видит агентов', 'Иесі агенттерді көреді', 'The owner sees the agents'), d: L('Админка → «Агенты»: подключения, план, обмен с Sales Doctor. Магазин — в «Рейтинге магазинов».', 'Әкімші → «Агенттер»: қосылулар, жоспар, Sales Doctor-мен алмасу.', 'Admin → “Agents”: activations, plan and the Sales Doctor exchange.'), ok: () => SM.seenAfter('admin:agents', 'vdone'), go: () => ADM('agents') }
    ] },
  { id: 'shop', ic: 'phone', t: L('Вход и сканер', 'Кіру және сканер', 'Sign-in & scanner'),
    d: L('Как магазин начинает работать: активация по QR агента, быстрый заказ сканером штрихкодов как на кассе и заказ одной фразой в чате.', 'Дүкен қалай бастайды: агент QR-ымен белсендіру, кассадағыдай штрихкод сканерімен тез тапсырыс және чатта бір сөйлеммен тапсырыс.', 'How a shop starts: activation by the agent’s QR, fast ordering with a barcode scanner like at a till, and one-phrase chat orders.'),
    steps: [
      { app: 'shop', t: L('Активация по QR агента', 'Агент QR-ымен белсендіру', 'Activation by agent QR'), d: L('Экран входа → «Сканировать QR агента» → магазин найден → «Активировать».', 'Кіру экраны → «Агент QR-ын сканерлеу» → дүкен табылды → «Белсендіру».', 'Sign-in → “Scan agent QR” → shop found → “Activate”.'), ok: () => !!F('e:act'), go: () => nav('shop', () => Shop.jump('login')) },
      { app: 'shop', t: L('Сканер штрихкодов', 'Штрихкод сканері', 'Barcode scanner'), d: L('Главная → значок штрихкода в поиске. Камера сама распознаёт товары на полке — «В корзину».', 'Басты бет → іздеудегі штрихкод белгісі. Камера сөредегі тауарларды өзі таниды — «Себетке».', 'Home → the barcode icon in search. The camera reads the shelf by itself — “Add to cart”.'), ok: () => SM.S.cart.some(x => x.src === 'scan') || SM.S.orders.some(o => o.src === 'scan' || o.items.some(i => i.src === 'scan')), go: () => SHOP('scan') },
      { app: 'shop', t: L('Заказ одной фразой', 'Бір сөйлеммен тапсырыс', 'Order in one phrase'), d: L('ИИ-чат разберёт «Колу 30 блоков, воду Элма 40 и молоко 20» и соберёт заказ. Нажмите «Оформить».', 'ЖИ-чат «Кола 30 блок, Элма суы 40 және сүт 20» сөзін талдап, тапсырыс жинайды.', 'The AI chat parses “Cola 30 blocks, Elma water 40 and milk 20” and builds the order. Tap “Order”.'), ok: () => SM.S.orders.some(o => o.src === 'chat'), go: () => nav('shop', () => Shop.demoChat()) },
      { app: 'keeper', t: L('Нет товара — позиция скрыта', 'Тауар жоқ — позиция жасырылды', 'Out of stock — item hidden'), d: L('«Каталог и остатки» → «Скрыты»: остатки обновляются каждые 4 секунды, у покупателей этих позиций нет.', '«Каталог және қалдық» → «Жасырылған»: қалдық әр 4 секунд жаңарады.', '“Catalogue and stock” → “Hidden”: stock refreshes every 4 seconds and buyers don’t see these items.'), ok: () => !!F('v:admin:catalog'), go: () => KEEP('catalog') }
    ] },
  { id: 'bonus', ic: 'crown', t: L('Бонусы и розыгрыши', 'Бонус және ұтыс', 'Bonuses & draws'),
    d: L('Рейтинг магазинов по закупкам за месяц: бронза 1%, серебро 1,5%, золото 3%, платина 5%. Бонус идёт из скидок завода. Баллы — на розыгрыши iPhone и холодильника.', 'Айлық сатып алу бойынша дүкен рейтингі: қола 1%, күміс 1,5%, алтын 3%, платина 5%. Бонус зауыт жеңілдігінен. Ұпай — iPhone мен тоңазытқыш ұтысына.', 'Shop rating by monthly purchases: bronze 1%, silver 1.5%, gold 3%, platinum 5%. Bonuses come from factory discounts. Points go to iPhone and fridge draws.'),
    steps: [
      { app: 'shop', t: L('Рейтинг магазина', 'Дүкен рейтингі', 'Shop rating'), d: L('Профиль → «Рейтинг и бонусы»: уровень, сколько до следующего, бонус-кошелёк.', 'Профиль → «Рейтинг және бонус»: деңгей, келесіге дейін қанша, бонус әмияны.', 'Profile → “Rating & bonuses”: level, how much to the next one, bonus wallet.'), ok: () => !!F('v:shop:loyalty'), go: () => SHOP('loyalty') },
      { app: 'shop', t: L('Билет на iPhone за баллы', 'Ұпайға iPhone билеті', 'An iPhone ticket for points'), d: L('Ниже на том же экране — «Баллы и розыгрыши» → «Купить билет».', 'Сол экранда төменде — «Ұпай және ұтыс» → «Билет алу».', 'Further down the same screen — “Points & draws” → “Get a ticket”.'), ok: () => (SM.S.tickets || []).length > 0, go: () => SHOP('loyalty') },
      { app: 'admin', t: L('Владелец меняет условия', 'Иесі шарттарды өзгертеді', 'The owner changes the terms'), d: L('Админка → «Рейтинг магазинов»: поменяйте порог или % бонуса — магазины сразу видят новые условия.', 'Әкімші → «Дүкендер рейтингі»: шекті не бонус %-ын өзгертіңіз — дүкендер бірден көреді.', 'Admin → “Shop rating”: change a threshold or bonus % — shops see it at once.'), ok: () => !!SM.S.lvlCfg, go: () => ADM('shops') },
      { app: 'admin', t: L('Проведите розыгрыш', 'Ұтысты өткізіңіз', 'Run the draw'), d: L('«Акции и розыгрыши» → «Провести» у iPhone. Если у вас есть билет — вы в числе участников.', '«Акциялар мен ұтыстар» → iPhone-да «Өткізу».', '“Promos and draws” → “Run draw” for the iPhone. Your ticket takes part.'), ok: () => !!F('e:draw'), go: () => ADM('promos') }
    ] },
  { id: 'claim', ic: 'alert', t: L('Претензия', 'Шағым', 'Claim'),
    d: L('Недовоз по доставленному заказу: магазин жалуется в два касания, Sauda сверяет отгрузку и решает — довезти со следующей машиной или отклонить.', 'Жеткізілген тапсырыс бойынша толық әкелмеу: дүкен екі басумен шағымданады, Sauda тексеріп шешеді.', 'A shortfall on a delivered order: the shop complains in two taps, Sauda checks the shipment and decides.'),
    steps: [
      { app: 'shop', t: L('Магазин сообщает о недовозе', 'Дүкен жетпегенін хабарлайды', 'The shop reports a shortfall'), d: L('Доставленный заказ → «Проблема» → «Недовоз» → выбрать товар.', 'Жеткізілген тапсырыс → «Мәселе» → «Толық әкелмеді» → тауарды таңдау.', 'Delivered order → “Problem” → “Shortfall” → pick the item.'), ok: () => !!myClaim(), go: () => SHOP('order', claimOrder()) },
      { app: 'admin', t: L('Sauda решает', 'Sauda шешеді', 'Sauda decides'), d: L('Админка → «Заказы» → «Претензии»: «Довезти» или «Отклонить».', 'Әкімші → «Тапсырыстар» → «Шағымдар»: «Жеткізу» не «Қабылдамау».', 'Admin → “Orders” → “Claims”: “Redeliver” or “Reject”.'), ok: () => !!myClaim() && !['open', 'arbitration'].includes(myClaim().status), go: () => ADM('orders', () => Adm.oTab('claims')) },
      { app: 'shop', t: L('Магазин видит решение', 'Дүкен шешімді көреді', 'The shop sees the decision'), d: L('Пуш с решением, а в заказе — новый статус претензии.', 'Шешіммен пуш, тапсырыста — шағымның жаңа мәртебесі.', 'A push with the decision and the claim’s new status in the order.'), ok: () => SM.seenAfter('shop:order', 'disputeRes'), go: () => SHOP('order', myClaim() && myClaim().order) }
    ] },
  { id: 'factor', ic: 'bank', t: L('Факторинг', 'Факторинг', 'Factoring'),
    d: L('Закупка за счёт банка-партнёра: магазин подключает факторинг за минуту, банк платит Sauda в день доставки, магазин гасит через 30–90 дней.', 'Серіктес банк есебінен сатып алу: дүкен факторингті бір минутта қосады, банк Sauda-ға жеткізу күні төлейді, дүкен 30–90 күнде өтейді.', 'Buying on a partner bank’s money: the shop turns on factoring in a minute, the bank pays Sauda on delivery day, the shop repays in 30–90 days.'),
    steps: [
      { app: 'shop', t: L('Подключите факторинг', 'Факторингті қосыңыз', 'Turn on factoring'), d: L('Аватар на главной → «Факторинг» → «Подписать ЭЦП и отправить». Банк одобрит лимит по истории закупок в Sauda.', 'Басты беттегі аватар → «Факторинг» → «ЭЦҚ-мен қол қойып жіберу». Банк Sauda-дағы сатып алу тарихы бойынша лимит береді.', 'Avatar on Home → “Factoring” → “Sign with e-signature and send”. The bank approves a limit from your Sauda purchase history.'), ok: () => SM.factorOn(), go: () => SHOP('factoring') },
      { app: 'shop', t: L('Оплатите заказ факторингом', 'Тапсырысты факторингпен төлеңіз', 'Pay an order with factoring'), d: L('Корзина собрана: оплата «Факторинг» на 60 дней. Нажмите «Оформить заказ».', 'Себет жиналған: 60 күнге «Факторинг» төлемі. «Тапсырысты рәсімдеу» басыңыз.', 'The cart is ready: “Factoring” for 60 days. Tap “Place order”.'), ok: () => !!fOrder(), go: () => nav('shop', () => Shop.demoFactorCart()) },
      { app: 'keeper', t: L('Склад собирает и выпускает', 'Қойма жинап, шығарады', 'The warehouse picks and dispatches'), d: L('«Сборка и машины» → «Собрать все» → «Распределить по машинам» → «Выпустить».', '«Жинау және көліктер» → «Барлығын жинау» → «Көліктерге бөлу» → «Шығару».', '“Picking and vans” → “Pick all” → “Assign to vans” → “Dispatch”.'), ok: () => ix(fOrder()) >= 3, go: () => KEEP('pick') },
      { app: 'courier', t: L('Доставка — банк платит Sauda', 'Жеткізу — банк Sauda-ға төлейді', 'Delivery — the bank pays Sauda'), d: L('Доставщик отдаёт заказ под подпись, денег с магазина не берёт — в этот момент платит банк.', 'Курьер тапсырысты қолтаңбамен береді, дүкеннен ақша алмайды — осы сәтте банк төлейді.', 'The courier hands over against a signature and takes no money — the bank pays at this moment.'), ok: () => ix(fOrder()) >= 4, go: () => AG('c_order', fOrder() && fOrder().id) },
      { app: 'shop', t: L('Погасите факторинг через Kaspi', 'Факторингті Kaspi арқылы өтеңіз', 'Repay factoring via Kaspi'), d: L('Аватар на главной → «Факторинг» → «Погасить». Лимит сразу освобождается.', 'Басты беттегі аватар → «Факторинг» → «Өтеу». Лимит бірден босайды.', 'Avatar on Home → “Factoring” → “Repay”. The limit frees up at once.'), ok: () => !!(fOrder() && SM.S.fpaid[fOrder().id]), go: () => SHOP('factoring') }
    ] }
];

/* ---------- состояние панели ---------- */
const UI = JSON.parse(localStorage.getItem('sauda.guide') || '{"open":true,"sc":"order"}');
if (window.matchMedia && matchMedia('(max-width:900px)').matches) UI.open = false;
const saveUI = () => localStorage.setItem('sauda.guide', JSON.stringify(UI));
const APP = { shop: () => L('Клиент', 'Клиент', 'Client'), agent: () => L('Агент', 'Агент', 'Agent'), courier: () => L('Доставщик', 'Курьер', 'Courier'), keeper: () => L('Кладовщик', 'Қоймашы', 'Storekeeper'), admin: () => L('Владелец', 'Иесі', 'Owner') };
const APPIC = { shop: 'phone', agent: 'route', courier: 'truck', keeper: 'box', admin: 'shield' };
/* пройденный шаг остаётся отмеченным до «Начать заново», даже если потом в демо сделали что-то ещё */
const state = sc => { UI.done = UI.done || {}; let dirty = false;
  const done = sc.steps.map((x, i) => { const k = sc.id + ':' + i; if (UI.done[k]) return true; const v = !!x.ok(); if (v) { UI.done[k] = 1; dirty = true; } return v; });
  if (dirty) saveUI(); const cur = done.indexOf(false); return { done, cur, n: done.filter(Boolean).length }; };

let el;
let lastN = -1;
function render() {
  const list = SC(); const sc = list.find(x => x.id === UI.sc) || list[0]; const s0 = state(sc); const ping = lastN >= 0 && s0.n > lastN; lastN = s0.n;
  const btn = document.getElementById('guideBtn');
  if (btn) { const tot = list.reduce((t, x) => t + x.steps.length, 0), dn = list.reduce((t, x) => t + state(x).n, 0);
    btn.className = 'gd-btn' + (UI.open ? ' on' : ''); btn.innerHTML = `${ic('route', 15)}<span class="t">${L('Сценарий демо', 'Демо сценарийі', 'Demo script')}</span> <b>${dn}/${tot}</b>`; btn.setAttribute('aria-label', L('Сценарий демо', 'Демо сценарийі', 'Demo script')); }
  if (!el) { el = document.createElement('div'); el.id = 'guideRoot'; document.body.appendChild(el); }
  if (!UI.open) {
    const st = s0.cur >= 0 ? sc.steps[s0.cur] : null;
    el.innerHTML = `<button class="gd-pill${ping ? ' ping' : ''}${st ? '' : ' done'}" onclick="SMGuide.toggle()"><i>${ic('route', 15)}</i><span>${st ? `<small>${esc(sc.t)} · ${L('шаг', 'қадам', 'step')} ${s0.cur + 1}/${sc.steps.length} · ${APP[st.app]()}</small>${esc(st.t)}` : `<small>${esc(sc.t)}</small>${L('Сценарий пройден', 'Сценарий аяқталды', 'Scenario complete')}`}</span>${ic('chev-r', 16)}</button>`;
    return;
  }
  el.innerHTML = `<aside class="gd" role="complementary" aria-label="${L('Сценарий демо', 'Демо сценарийі', 'Demo script')}">
    <div class="gd-h">${ic('route', 18)}<b>${L('Сценарий демо', 'Демо сценарийі', 'Demo script')}</b><button onclick="SMGuide.toggle()" aria-label="${L('Свернуть', 'Жию', 'Collapse')}">${ic('chev-d', 18)}</button></div>
    <div class="gd-tabs">${list.map((x, i) => { const s1 = state(x); return `<button class="${x.id === sc.id ? 'on' : ''} ${s1.n === x.steps.length ? 'ok' : ''}" onclick="SMGuide.sc('${x.id}')">${ic(s1.n === x.steps.length ? 'check-c' : x.ic, 16)}<span>${i + 1}. ${esc(x.t)}</span><span class="xs" style="opacity:.7">${s1.n}/${x.steps.length}</span></button>`; }).join('')}</div>
    <div class="gd-b"><div class="gd-d">${esc(sc.d)}</div>
      ${SM.bar(100 * s0.n / sc.steps.length, 'var(--green)')}
      <div style="margin-top:10px">${sc.steps.map((x, i) => { const dn = s0.done[i], cu = i === s0.cur;
        return `<div class="gd-st ${dn ? 'done' : ''} ${cu ? 'cur' : ''}"><i>${dn ? ic('check', 12, 3) : i + 1}</i><div class="tx"><span class="gd-app ${x.app}">${ic(APPIC[x.app], 11)}${APP[x.app]()}</span><b>${esc(x.t)}</b>${cu || !dn ? `<span class="xs mut">${esc(x.d)}</span>` : ''}${cu ? `<br><button class="gd-go" onclick="SMGuide.go(${i})">${L('Показать', 'Көрсету', 'Show me')} ${ic('arrow-r', 13)}</button>` : ''}</div></div>`; }).join('')}</div>
      ${s0.cur < 0 ? `<div class="gd-done">${ic('check-c', 18)}${L('Сценарий пройден — можно переходить к следующему', 'Сценарий аяқталды — келесісіне өтуге болады', 'Scenario complete — move on to the next one')}</div>` : ''}</div>
    <div class="gd-f"><span>${L('Шаги отмечаются сами', 'Қадамдар өзі белгіленеді', 'Steps tick themselves')}</span><button onclick="document.getElementById('resetBtn').click()">${ic('refresh', 13)}${L('Начать заново', 'Қайта бастау', 'Start over')}</button></div></aside>`;
}
const esc = SM.esc;
window.SMGuide = {
  toggle() { UI.open = !UI.open; saveUI(); render(); },
  sc(id) { UI.sc = id; lastN = -1; saveUI(); render(); },
  go(i) { const sc = SC().find(x => x.id === UI.sc); const st = sc.steps[i]; UI.open = false; saveUI(); render(); if (st && st.go) st.go(); },
  render
};
SM.on('state', render); SM.on('flag', render); SM.on('lang', render);
document.addEventListener('DOMContentLoaded', render);
const rb = document.getElementById('resetBtn'); if (rb) rb.addEventListener('click', () => { UI.sc = 'order'; UI.open = true; UI.done = {}; saveUI(); setTimeout(render, 50); });
setTimeout(render, 0);
})();
