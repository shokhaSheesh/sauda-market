// @ts-nocheck — logic ported verbatim from prototype/js/data.js; typed progressively.
import { SM } from './sm';

/* Sauda Market — демо-данные. Все компании и люди вымышлены; бренды товаров — для правдоподобия каталога.
   Сегодня в прототипе: 16.12.2026. Курс для пересчёта: 1 $ = 515 ₸. */

SM.TODAY = '2026-12-16';
SM.USD = 515;

SM.D = {};

/* ---------- Единицы ---------- */
SM.D.units = {
  case: { ru: 'блок', kk: 'блок', en: 'case' },
  box:  { ru: 'кор.', kk: 'қорап', en: 'box' },
  pcs:  { ru: 'шт', kk: 'дана', en: 'pcs' },
  bag:  { ru: 'мешок', kk: 'қап', en: 'bag' },
  kg:   { ru: 'кг', kk: 'кг', en: 'kg' }
};

/* ---------- Категории ---------- */
SM.D.cats = [
  { id: 'drinks', ic: 'bottle', ru: 'Напитки',          kk: 'Сусындар',          en: 'Soft drinks' },
  { id: 'water',  ic: 'drop',   ru: 'Вода и соки',      kk: 'Су және шырындар',  en: 'Water & juice' },
  { id: 'dairy',  ic: 'milk',   ru: 'Молочка',          kk: 'Сүт өнімдері',      en: 'Dairy' },
  { id: 'snacks', ic: 'candy',  ru: 'Снеки и сладости', kk: 'Тіскебасар, тәтті', en: 'Snacks & sweets' },
  { id: 'tea',    ic: 'cup',    ru: 'Чай и кофе',       kk: 'Шай және кофе',     en: 'Tea & coffee' },
  { id: 'grocery',ic: 'wheat',  ru: 'Бакалея',          kk: 'Бакалея',           en: 'Grocery' },
  { id: 'chem',   ic: 'spray',  ru: 'Бытовая химия',    kk: 'Тұрмыстық химия',   en: 'Household' },
  { id: 'frozen', ic: 'snow',   ru: 'Заморозка HoReCa', kk: 'Мұздатылған HoReCa',en: 'Frozen HoReCa' }
];

/* ---------- Дистрибьюторы (у каждого может быть несколько брендов) ---------- */
SM.D.dists = [
  { id: 'd1', name: 'Элма', legal: 'ТОО «Элма Продакшн»', bin: '180540012345', city: 'Алматы',
    color: '#0B8BB0', init: 'ЭД', brands: ['b_elma', 'b_akkar'], rating: 4.8, reviews: 412,
    minOrder: 30000, delivery: 1, cutoff: '16:00', erp: '1С:Управление торговлей 11.5', erpKind: '1c',
    plan: 'pro', commission: 1.5, since: '2026-03-02', manager: 'Айдос Кенжебаев', phone: '+7 701 555 12 40',
    regions: ['Алматы', 'Алматинская обл.'], skus: 286, agents: 6, onTime: 97, fill: 98.4 },
  { id: 'd2', name: 'Нур Трейд', legal: 'ТОО «Нур Трейд Казахстан»', bin: '150940023456', city: 'Алматы',
    color: '#E31B23', init: 'НТ', brands: ['b_cola', 'b_fanta', 'b_bonaqua'], rating: 4.7, reviews: 1038,
    minOrder: 35000, delivery: 2, cutoff: '14:00', erp: '1С:Комплексная автоматизация 2', erpKind: '1c',
    plan: 'business', commission: 1.0, since: '2026-02-11', manager: 'Марат Утепов', phone: '+7 707 300 44 11',
    regions: ['Алматы', 'Астана', 'Шымкент'], skus: 148, agents: 14, onTime: 95, fill: 96.9 },
  { id: 'd3', name: 'Дала Фудс', legal: 'ТОО «Дала Фудс»', bin: '200140034567', city: 'Астана',
    color: '#7A4B2A', init: 'ДФ', brands: ['b_rakhat', 'b_lays'], rating: 4.5, reviews: 287,
    minOrder: 25000, delivery: 1, cutoff: '17:00', erp: 'МойСклад', erpKind: 'ms',
    plan: 'pro', commission: 1.5, since: '2026-05-19', manager: 'Гульнара Сеитова', phone: '+7 702 118 90 03',
    regions: ['Астана', 'Алматы', 'Караганда'], skus: 412, agents: 9, onTime: 92, fill: 95.1 },
  { id: 'd4', name: 'Шанырак Трейд', legal: 'ТОО «Шанырак Трейд»', bin: '170640045678', city: 'Алматы',
    color: '#2E7D32', init: 'ШТ', brands: ['b_ariel', 'b_fairy'], rating: 4.4, reviews: 164,
    minOrder: 40000, delivery: 2, cutoff: '15:00', erp: 'Агентская система SalesWorks', erpKind: 'agent',
    plan: 'start', commission: 3.0, since: '2026-08-07', manager: 'Ерлан Жумабаев', phone: '+7 705 640 21 77',
    regions: ['Алматы', 'Талдыкорган'], skus: 190, agents: 5, onTime: 90, fill: 94.0 },
  { id: 'd5', name: 'Тамақ HoReCa Сервис', legal: 'ТОО «Тамақ HoReCa Сервис»', bin: '190340056789', city: 'Алматы',
    color: '#6D3FC0', init: 'ТХ', brands: ['b_piala', 'b_nescafe', 'b_altyn', 'b_frost'], rating: 4.6, reviews: 221,
    minOrder: 60000, delivery: 1, cutoff: '18:00', erp: '1С:Бухгалтерия для Казахстана 3.0', erpKind: '1c',
    plan: 'pro', commission: 1.5, since: '2026-04-28', manager: 'Динара Абенова', phone: '+7 777 210 65 08',
    regions: ['Алматы', 'Астана'], skus: 534, agents: 8, onTime: 96, fill: 97.2 }
];

/* ---------- Бренды ---------- */
SM.D.brands = [
  { id: 'b_elma',    dist: 'd1', name: 'Elma',      color: '#0B8BB0', rating: 4.8, reviews: 236, share: 11.2, growth: 18 },
  { id: 'b_akkar',   dist: 'd1', name: 'Ақ Қар',    color: '#3BA3D9', rating: 4.9, reviews: 176, share: 8.4,  growth: 24 },
  { id: 'b_cola',    dist: 'd2', name: 'Coca-Cola', color: '#E31B23', rating: 4.9, reviews: 612, share: 21.7, growth: 9 },
  { id: 'b_fanta',   dist: 'd2', name: 'Fanta',     color: '#FF8A00', rating: 4.6, reviews: 241, share: 6.1,  growth: 4 },
  { id: 'b_bonaqua', dist: 'd2', name: 'BonAqua',   color: '#1F6FD1', rating: 4.5, reviews: 185, share: 5.3,  growth: 7 },
  { id: 'b_rakhat',  dist: 'd3', name: 'Рахат',     color: '#7A4B2A', rating: 4.7, reviews: 198, share: 7.9,  growth: 12 },
  { id: 'b_lays',    dist: 'd3', name: "Lay's",     color: '#F4C20D', rating: 4.4, reviews: 89,  share: 4.6,  growth: -3 },
  { id: 'b_ariel',   dist: 'd4', name: 'Ariel',     color: '#1B5E20', rating: 4.5, reviews: 102, share: 3.8,  growth: 2 },
  { id: 'b_fairy',   dist: 'd4', name: 'Fairy',     color: '#43A047', rating: 4.3, reviews: 62,  share: 2.2,  growth: 6 },
  { id: 'b_piala',   dist: 'd5', name: 'Пиала',     color: '#B71C1C', rating: 4.8, reviews: 144, share: 6.8,  growth: 15 },
  { id: 'b_nescafe', dist: 'd5', name: 'Nescafé',   color: '#5D4037', rating: 4.6, reviews: 77,  share: 4.1,  growth: 5 },
  { id: 'b_altyn',   dist: 'd5', name: 'Алтын Дән', color: '#C99A2E', rating: 4.7, reviews: 51,  share: 3.3,  growth: 21 },
  { id: 'b_frost',   dist: 'd5', name: 'Frost Fries', color: '#0277BD', rating: 4.5, reviews: 38, share: 2.6, growth: 33 }
];

/* ---------- Единая база товаров ----------
   Один товар = одна карточка; предложения (offers) от разных дистрибьюторов.
   price — цена за единицу продажи (unit), per — штук в единице. */
const P = (id, brand, cat, ru, kk, en, pack, unit, per, offers, extra) =>
  Object.assign({ id, brand, cat, n: { ru, kk, en }, pack, unit, per, offers }, extra || {});
const O = (dist, price, stock, minQty, old) => ({ dist, price, stock, minQty: minQty || 1, old: old || null });

SM.D.products = [
  P('p01','b_cola','drinks','Coca-Cola 0,5 л','Coca-Cola 0,5 л','Coca-Cola 0.5 L', {ru:'12 × 0,5 л',kk:'12 × 0,5 л',en:'12 × 0.5 L'},'case',12,
    [O('d2',3960,1840,2), O('d3',4080,320,1)], { barcode:'5449000000439', hit:true }),
  P('p02','b_cola','drinks','Coca-Cola 1,5 л','Coca-Cola 1,5 л','Coca-Cola 1.5 L', {ru:'6 × 1,5 л',kk:'6 × 1,5 л',en:'6 × 1.5 L'},'case',6,
    [O('d2',3720,1210,2)], { barcode:'5449000006059', hit:true }),
  P('p03','b_cola','drinks','Coca-Cola Zero 0,5 л','Coca-Cola Zero 0,5 л','Coca-Cola Zero 0.5 L', {ru:'12 × 0,5 л',kk:'12 × 0,5 л',en:'12 × 0.5 L'},'case',12,
    [O('d2',3960,640,1)], { barcode:'5449000131805' }),
  P('p04','b_fanta','drinks','Fanta Апельсин 1 л','Fanta Апельсин 1 л','Fanta Orange 1 L', {ru:'12 × 1 л',kk:'12 × 1 л',en:'12 × 1 L'},'case',12,
    [O('d2',5640,520,1)], { barcode:'5449000011527' }),
  P('p05','b_bonaqua','water','BonAqua негаз. 1 л','BonAqua газсыз 1 л','BonAqua still 1 L', {ru:'12 × 1 л',kk:'12 × 1 л',en:'12 × 1 L'},'case',12,
    [O('d2',2880,900,2), O('d1',2940,410,1)], { barcode:'5449000214614' }),
  P('p06','b_elma','water','Elma вода негаз. 0,5 л','Elma су газсыз 0,5 л','Elma still water 0.5 L', {ru:'12 × 0,5 л',kk:'12 × 0,5 л',en:'12 × 0.5 L'},'case',12,
    [O('d1',1680,2400,3)], { barcode:'4870001200015', hit:true }),
  P('p07','b_elma','water','Elma вода газ. 1,5 л','Elma газдалған су 1,5 л','Elma sparkling 1.5 L', {ru:'6 × 1,5 л',kk:'6 × 1,5 л',en:'6 × 1.5 L'},'case',6,
    [O('d1',1620,1300,2)], { barcode:'4870001200022' }),
  P('p08','b_elma','water','Elma сок яблочный 1 л','Elma алма шырыны 1 л','Elma apple juice 1 L', {ru:'12 × 1 л',kk:'12 × 1 л',en:'12 × 1 L'},'case',12,
    [O('d1',6960,380,1, 7440)], { barcode:'4870001200039' }),
  P('p09','b_akkar','dairy','Ақ Қар молоко 3,2% 1 л','Ақ Қар сүт 3,2% 1 л','Ak Kar milk 3.2% 1 L', {ru:'12 × 1 л',kk:'12 × 1 л',en:'12 × 1 L'},'case',12,
    [O('d1',5880,760,2)], { barcode:'4870002300011', hit:true, chill:true }),
  P('p10','b_akkar','dairy','Ақ Қар кефир 2,5% 0,9 л','Ақ Қар айран 2,5% 0,9 л','Ak Kar kefir 2.5% 0.9 L', {ru:'10 × 0,9 л',kk:'10 × 0,9 л',en:'10 × 0.9 L'},'case',10,
    [O('d1',4500,520,1)], { barcode:'4870002300028', chill:true }),
  P('p11','b_akkar','dairy','Ақ Қар сметана 20% 400 г','Ақ Қар қаймақ 20% 400 г','Ak Kar sour cream 20% 400 g', {ru:'8 × 400 г',kk:'8 × 400 г',en:'8 × 400 g'},'case',8,
    [O('d1',5120,300,1)], { barcode:'4870002300035', chill:true }),
  P('p12','b_akkar','dairy','Ақ Қар пломбир в стаканчике','Ақ Қар пломбир стақанда','Ak Kar ice cream cup', {ru:'24 × 80 г',kk:'24 × 80 г',en:'24 × 80 g'},'box',24,
    [O('d1',6720,220,1, 7200)], { barcode:'4870002300042', chill:true }),
  P('p13','b_rakhat','snacks','Шоколад «Казахстанский» 100 г','«Қазақстан» шоколады 100 г','“Kazakhstan” chocolate 100 g', {ru:'20 × 100 г',kk:'20 × 100 г',en:'20 × 100 g'},'box',20,
    [O('d3',11400,410,1)], { barcode:'4870004500018', hit:true }),
  P('p14','b_rakhat','snacks','Конфеты «Ассорти» 1 кг','«Ассорти» кәмпиттері 1 кг','“Assorti” candies 1 kg', {ru:'6 × 1 кг',kk:'6 × 1 кг',en:'6 × 1 kg'},'box',6,
    [O('d3',21600,140,1, 23400)], { barcode:'4870004500025' }),
  P('p15','b_rakhat','snacks','Новогодний набор Рахат 500 г','Рахат жаңажылдық жиынтығы 500 г','Rakhat New Year gift box 500 g', {ru:'10 × 500 г',kk:'10 × 500 г',en:'10 × 500 g'},'box',10,
    [O('d3',27900,90,1, 30000)], { barcode:'4870004500032', season:true }),
  P('p16','b_lays','snacks',"Lay's Сметана и зелень 90 г","Lay's Қаймақ пен шөп 90 г","Lay's Sour cream & herbs 90 g", {ru:'20 × 90 г',kk:'20 × 90 г',en:'20 × 90 g'},'box',20,
    [O('d3',9800,600,1), O('d2',10200,180,1)], { barcode:'4690388100012' }),
  P('p17','b_lays','snacks',"Lay's Краб 140 г","Lay's Краб 140 г","Lay's Crab 140 g", {ru:'14 × 140 г',kk:'14 × 140 г',en:'14 × 140 g'},'box',14,
    [O('d3',11060,350,1)], { barcode:'4690388100029' }),
  P('p18','b_piala','tea','Чай Пиала гранулированный 250 г','Пиала түйіршікті шай 250 г','Piala granulated tea 250 g', {ru:'24 × 250 г',kk:'24 × 250 г',en:'24 × 250 g'},'box',24,
    [O('d5',26400,260,1), O('d3',27100,120,1)], { barcode:'4870006100013', hit:true }),
  P('p19','b_piala','tea','Чай Пиала 100 пакетиков','Пиала шайы 100 пакет','Piala tea 100 bags', {ru:'12 × 100 пак.',kk:'12 × 100 пак.',en:'12 × 100 bags'},'box',12,
    [O('d5',19800,180,1)], { barcode:'4870006100020' }),
  P('p20','b_nescafe','tea','Nescafé Gold 190 г','Nescafé Gold 190 г','Nescafé Gold 190 g', {ru:'6 × 190 г',kk:'6 × 190 г',en:'6 × 190 g'},'box',6,
    [O('d5',23700,140,1), O('d3',24300,60,1)], { barcode:'7613035585523' }),
  P('p21','b_nescafe','tea','Nescafé 3в1 Classic','Nescafé 3-і 1-де Classic','Nescafé 3in1 Classic', {ru:'20 × 20 стиков',kk:'20 × 20 стик',en:'20 × 20 sticks'},'box',20,
    [O('d5',30400,95,1)], { barcode:'7613036294035' }),
  P('p22','b_altyn','grocery','Мука Алтын Дән высший сорт 2 кг','Алтын Дән ұны жоғары сұрып 2 кг','Altyn Dan flour premium 2 kg', {ru:'10 × 2 кг',kk:'10 × 2 кг',en:'10 × 2 kg'},'bag',10,
    [O('d5',8900,700,2)], { barcode:'4870007200014' }),
  P('p23','b_altyn','grocery','Мука Алтын Дән 25 кг (HoReCa)','Алтын Дән ұны 25 кг (HoReCa)','Altyn Dan flour 25 kg (HoReCa)', {ru:'мешок 25 кг',kk:'қап 25 кг',en:'bag 25 kg'},'bag',1,
    [O('d5',9600,420,1)], { barcode:'4870007200021', horeca:true }),
  P('p24','b_altyn','grocery','Масло подсолнечное Алтын Дән 5 л','Алтын Дән күнбағыс майы 5 л','Altyn Dan sunflower oil 5 L', {ru:'4 × 5 л',kk:'4 × 5 л',en:'4 × 5 L'},'case',4,
    [O('d5',15200,300,1)], { barcode:'4870007200038', horeca:true }),
  P('p25','b_altyn','grocery','Рис девзира 5 кг','Девзира күріші 5 кг','Devzira rice 5 kg', {ru:'4 × 5 кг',kk:'4 × 5 кг',en:'4 × 5 kg'},'bag',4,
    [O('d5',22400,160,1)], { barcode:'4870007200045' }),
  P('p26','b_frost','frozen','Картофель фри 9 мм 2,5 кг','Фри картобы 9 мм 2,5 кг','French fries 9 mm 2.5 kg', {ru:'4 × 2,5 кг',kk:'4 × 2,5 кг',en:'4 × 2.5 kg'},'box',4,
    [O('d5',14800,240,1)], { barcode:'4870008300017', horeca:true, frozen:true }),
  P('p27','b_frost','frozen','Наггетсы куриные 1 кг','Тауық наггетстері 1 кг','Chicken nuggets 1 kg', {ru:'6 × 1 кг',kk:'6 × 1 кг',en:'6 × 1 kg'},'box',6,
    [O('d5',19200,110,1)], { barcode:'4870008300024', horeca:true, frozen:true }),
  P('p28','b_ariel','chem','Ariel Автомат 3 кг','Ariel Автомат 3 кг','Ariel Automatic 3 kg', {ru:'4 × 3 кг',kk:'4 × 3 кг',en:'4 × 3 kg'},'box',4,
    [O('d4',18400,210,1, 19600)], { barcode:'8001090791641' }),
  P('p29','b_ariel','chem','Ariel гель Color 1,95 л','Ariel гель Color 1,95 л','Ariel gel Color 1.95 L', {ru:'6 × 1,95 л',kk:'6 × 1,95 л',en:'6 × 1.95 L'},'box',6,
    [O('d4',22800,130,1)], { barcode:'8001090791658' }),
  P('p30','b_fairy','chem','Fairy Лимон 450 мл','Fairy Лимон 450 мл','Fairy Lemon 450 ml', {ru:'21 × 450 мл',kk:'21 × 450 мл',en:'21 × 450 ml'},'box',21,
    [O('d4',15960,340,1), O('d5',16380,90,1)], { barcode:'8001090621443' })
];

/* ---------- Клиенты: магазины и HoReCa (юрлица) ---------- */
SM.D.shops = [
  { id:'s1', name:'Супермаркет «Береке»', legal:'ИП Ахметов Ерлан К.', bin:'850412300123', type:'shop', city:'Алматы', district:'Ауэзовский р-н, мкр. Жетысу-2, 14',
    owner:'Ерлан Ахметов', phone:'+7 701 234 56 78', pos:'Webkassa', since:'2026-03-10', limit:1500000, gmv:4820000, orders:38, last:0, channel:'app', score:86, points:2 },
  { id:'s2', name:'Кофейня «Coffee Day Абая»', legal:'ТОО «Кофе Дэй»', bin:'210540067812', type:'cafe', city:'Алматы', district:'пр. Абая, 52',
    owner:'Айгерим Нурланова', phone:'+7 707 811 20 33', pos:'iiko', since:'2026-04-02', limit:600000, gmv:1240000, orders:22, last:1, channel:'app', score:78, points:1 },
  { id:'s3', name:'Ресторан «Дастархан»', legal:'ТОО «Дастархан Групп»', bin:'190240071234', type:'rest', city:'Алматы', district:'ул. Толе би, 101',
    owner:'Бауыржан Сеитов', phone:'+7 701 902 14 55', pos:'R-Keeper', since:'2026-03-28', limit:2000000, gmv:3910000, orders:27, last:2, channel:'agent', score:91, points:1 },
  { id:'s4', name:'Отель «Достар Алматы»', legal:'ТОО «Достар Хоспиталити»', bin:'160740082345', type:'hotel', city:'Алматы', district:'ул. Желтоксан, 18',
    owner:'Мадина Касымова', phone:'+7 727 355 00 10', pos:'iiko', since:'2026-05-14', limit:3000000, gmv:2760000, orders:14, last:3, channel:'app', score:88, points:1 },
  { id:'s5', name:'Минимаркет «Айгерим»', legal:'ИП Садыкова Айгерим', bin:'920318400456', type:'shop', city:'Алматы', district:'мкр. Самал-2, 33',
    owner:'Айгерим Садыкова', phone:'+7 747 120 88 01', pos:'ReKassa', since:'2026-06-01', limit:500000, gmv:980000, orders:19, last:1, channel:'agent', score:72, points:1 },
  { id:'s6', name:'Магазин «Нұр»', legal:'ИП Омаров Нурлан', bin:'880902300789', type:'shop', city:'Астана', district:'ул. Кенесары, 40',
    owner:'Нурлан Омаров', phone:'+7 702 455 32 19', pos:'Kaspi POS', since:'2026-06-20', limit:700000, gmv:1460000, orders:21, last:4, channel:'app', score:80, points:1 },
  { id:'s7', name:'Магазин «Жұлдыз»', legal:'ИП Бекова Жулдыз', bin:'950611401234', type:'shop', city:'Алматы', district:'мкр. Орбита-3, 7',
    owner:'Жулдыз Бекова', phone:'+7 776 300 41 62', pos:null, since:'2026-07-03', limit:300000, gmv:540000, orders:11, last:12, channel:'agent', score:61, points:1 },
  { id:'s8', name:'Кафе «Бауырсақ»', legal:'ТОО «Бауырсақ Фуд»', bin:'220140093456', type:'cafe', city:'Шымкент', district:'пр. Тауке хана, 9',
    owner:'Даурен Абдуллаев', phone:'+7 705 777 19 20', pos:'iiko', since:'2026-08-15', limit:400000, gmv:870000, orders:16, last:2, channel:'app', score:76, points:1 },
  { id:'s9', name:'Минимаркет «Самал 24»', legal:'ИП Ким Виктор', bin:'870120300567', type:'shop', city:'Алматы', district:'ул. Фурманова, 240',
    owner:'Виктор Ким', phone:'+7 701 610 70 70', pos:'Webkassa', since:'2026-04-22', limit:800000, gmv:1930000, orders:29, last:0, channel:'app', score:84, points:2 },
  { id:'s10', name:'Супермаркет «Арман»', legal:'ТОО «Арман Ритейл»', bin:'200840014567', type:'shop', city:'Шымкент', district:'ул. Байтурсынова, 21',
    owner:'Арман Тулегенов', phone:'+7 701 220 30 40', pos:'1С:Розница', since:'2026-09-09', limit:1200000, gmv:2210000, orders:17, last:5, channel:'app', score:79, points:3 },
  { id:'s11', name:'Ресторан «Тау Самал»', legal:'ТОО «Тау Самал»', bin:'180440025678', type:'rest', city:'Алматы', district:'Медеуский р-н, ул. Горная, 3',
    owner:'Санжар Ибраев', phone:'+7 777 400 50 60', pos:'R-Keeper', since:'2026-10-01', limit:1500000, gmv:1680000, orders:9, last:6, channel:'agent', score:83, points:1 },
  { id:'s12', name:'Отель «Алатау Резорт»', legal:'ТОО «Алатау Резорт»', bin:'150640036789', type:'hotel', city:'Алматы', district:'пос. Алатау, ул. Курортная, 1',
    owner:'Елена Ли', phone:'+7 727 390 12 12', pos:'iiko', since:'2026-10-18', limit:2500000, gmv:1340000, orders:7, last:9, channel:'app', score:87, points:1 },
  { id:'s13', name:'Магазин «Ақбота»', legal:'ИП Жакупова Акбота', bin:'970505400678', type:'shop', city:'Караганда', district:'ул. Ерубаева, 50',
    owner:'Акбота Жакупова', phone:'+7 700 515 61 61', pos:null, since:'2026-11-04', limit:250000, gmv:310000, orders:5, last:21, channel:'agent', score:58, points:1 },
  { id:'s14', name:'Кофейня «Brew Lab»', legal:'ТОО «Брю Лаб»', bin:'230240047890', type:'cafe', city:'Астана', district:'пр. Мангилик Ел, 55/2',
    owner:'Алихан Муратов', phone:'+7 708 909 30 31', pos:'Poster', since:'2026-11-20', limit:350000, gmv:420000, orders:6, last:3, channel:'app', score:74, points:1 }
];
SM.D.shopTypes = {
  shop:  { ru:'Магазин',   kk:'Дүкен',        en:'Store' },
  cafe:  { ru:'Кафе',      kk:'Кафе',         en:'Café' },
  rest:  { ru:'Ресторан',  kk:'Мейрамхана',   en:'Restaurant' },
  hotel: { ru:'Гостиница', kk:'Қонақ үй',     en:'Hotel' }
};

/* Текущий пользователь мобильного приложения */
SM.D.me = { shop: 's1', user: 'Ерлан', role: { ru:'Владелец', kk:'Иесі', en:'Owner' },
  points: [
    { id:'pt1', ru:'Береке — Жетысу-2', kk:'Береке — Жетісу-2', en:'Bereke — Zhetysu-2', addr:'мкр. Жетысу-2, 14' },
    { id:'pt2', ru:'Береке — Аксай-4',  kk:'Береке — Ақсай-4',  en:'Bereke — Aksai-4',  addr:'мкр. Аксай-4, 81' }
  ],
  staff: [
    { name:'Ерлан Ахметов', role:{ru:'Владелец',kk:'Иесі',en:'Owner'}, phone:'+7 701 234 56 78' },
    { name:'Сауле Ахметова', role:{ru:'Закупщик',kk:'Сатып алушы',en:'Buyer'}, phone:'+7 701 234 56 79' },
    { name:'Бекзат Ермеков', role:{ru:'Кассир (только просмотр)',kk:'Кассир (тек қарау)',en:'Cashier (view only)'}, phone:'+7 747 880 10 02' }
  ]
};

/* Остатки магазина s1 из POS (Webkassa) — основа ИИ-дозаказа.
   onHand и perDay — в единицах продажи (блоках/коробках). */
SM.D.stock = [
  { pid:'p01', onHand:18, perDay:10 },   // «продаёшь 10 блоков колы в день, привоз через 2 дня»
  { pid:'p02', onHand:9,  perDay:3.5 },
  { pid:'p06', onHand:14, perDay:6 },
  { pid:'p09', onHand:4,  perDay:3 },
  { pid:'p10', onHand:6,  perDay:2 },
  { pid:'p13', onHand:2,  perDay:0.6 },
  { pid:'p16', onHand:3,  perDay:0.8 },
  { pid:'p18', onHand:5,  perDay:0.4 },
  { pid:'p05', onHand:12, perDay:2 },
  { pid:'p04', onHand:7,  perDay:1.2 },
  { pid:'p30', onHand:1,  perDay:0.3 },
  { pid:'p28', onHand:3,  perDay:0.25 }
];

/* ---------- Акции и накопительные бонусы ---------- */
SM.D.promos = [
  { id:'pr1', dist:'d2', brand:'b_cola', type:'nplus1', pids:['p01','p02','p03'], target:10, progress:7, unit:'case',
    t:{ ru:'10 блоков в одном заказе — 11-й в подарок', kk:'Бір тапсырыста 10 блок — 11-сі сыйлыққа', en:'10 cases in one order, the 11th is free' },
    d:{ ru:'Любые блоки Coca-Cola в одном заказе. Подарочный блок привезём вместе с заказом.', kk:'Бір тапсырыстағы кез келген Coca-Cola блоктары. Сыйлық блокты тапсырыспен бірге жеткіземіз.', en:'Any Coca-Cola cases in a single order. The free case arrives with the order.' },
    ends:'2026-12-31', joined:1284, orders:3410, color:'#E31B23' },
  { id:'pr2', dist:'d1', brand:'b_elma', type:'cumulative', pids:['p06','p07','p08'], target:100, progress:64, unit:'case',
    t:{ ru:'100 блоков Elma за год — путёвка в хадж', kk:'Бір жылда 100 блок Elma — қажылыққа жолдама', en:'100 Elma cases a year — a Hajj trip' },
    d:{ ru:'Накопительная акция 2026–2027. Каждый блок воды и сока Elma засчитывается автоматически.', kk:'2026–2027 жинақтау акциясы. Elma суы мен шырынының әр блогы автоматты түрде есептеледі.', en:'Cumulative 2026–2027 programme. Every Elma water or juice case counts automatically.' },
    ends:'2027-03-01', joined:412, orders:2210, color:'#0B8BB0', gift:'hajj' },
  { id:'pr3', dist:'d2', brand:'b_cola', type:'threshold', pids:[], target:10000000, progress:6240000, unit:'money',
    t:{ ru:'Холодильник Coca-Cola при закупке от 10 млн ₸', kk:'10 млн ₸-ден сатып алсаңыз — Coca-Cola тоңазытқышы', en:'A Coca-Cola fridge for purchases over ₸10M' },
    d:{ ru:'Сумма закупок у «Нур Трейд» за 12 месяцев. Холодильник ставим бесплатно и обслуживаем.', kk:'«Нур Трейд»-тен 12 айдағы сатып алу сомасы. Тоңазытқышты тегін орнатамыз және қызмет көрсетеміз.', en:'Total purchases from Nur Trade over 12 months. We install and service the fridge for free.' },
    ends:'2027-06-30', joined:236, orders:1980, color:'#E31B23', gift:'fridge' },
  { id:'pr4', dist:'d3', brand:'b_rakhat', type:'discount', pids:['p14','p15'], pct:7, unit:'pct',
    t:{ ru:'−7% на новогодние наборы Рахат', kk:'Рахат жаңажылдық жиынтықтарына −7%', en:'−7% on Rakhat New Year boxes' },
    d:{ ru:'До 31 декабря. Скидка уже в цене.', kk:'31 желтоқсанға дейін. Жеңілдік бағада бар.', en:'Until 31 December. The discount is already in the price.' },
    ends:'2026-12-31', joined:610, orders:1120, color:'#7A4B2A' },
  { id:'pr5', dist:'d1', brand:'b_akkar', type:'bonus', pids:['p09','p10','p11','p12'], pct:2, unit:'pct',
    t:{ ru:'Ақ Қар: 2% бонусами с каждого заказа', kk:'Ақ Қар: әр тапсырыстан 2% бонус', en:'Ak Kar: 2% back in bonuses' },
    d:{ ru:'Бонусы списываются в любом заказе Sauda. 1 бонус = 1 ₸.', kk:'Бонустар Sauda-дағы кез келген тапсырыста қолданылады. 1 бонус = 1 ₸.', en:'Spend bonuses on any Sauda order. 1 bonus = ₸1.' },
    ends:'2027-12-31', joined:890, orders:4020, color:'#3BA3D9' },
  { id:'pr6', dist:'d4', brand:'b_fairy', type:'nplus1', pids:['p30'], target:3, progress:1, unit:'box',
    t:{ ru:'Fairy: 3 коробки + 1 в подарок', kk:'Fairy: 3 қорап + 1 сыйлық', en:'Fairy: 3 boxes + 1 free' },
    d:{ ru:'Действует на Fairy Лимон 450 мл.', kk:'Fairy Лимон 450 мл-ге жарамды.', en:'Valid for Fairy Lemon 450 ml.' },
    ends:'2027-01-15', joined:140, orders:310, color:'#43A047' }
];

/* Бонусный кошелёк магазина s1 по дистрибьюторам (₸) */
SM.D.bonus = { d1: 18420, d2: 6300, d3: 2150, d5: 0, d4: 940 };

/* ---------- Отсрочка и долги магазина s1 ---------- */
SM.D.debts = [
  { id:'db1', shop:'s1', dist:'d2', order:'SM-24791', amount:412000, issued:'2026-12-04', due:'2026-12-18', terms:14 },
  { id:'db2', shop:'s1', dist:'d1', order:'SM-24802', amount:184500, issued:'2026-12-06', due:'2026-12-20', terms:14 },
  { id:'db3', shop:'s1', dist:'d4', order:'SM-24688', amount:96000,  issued:'2026-11-13', due:'2026-12-13', terms:30 },
  { id:'db4', shop:'s1', dist:'d3', order:'SM-24798', amount:57000,  issued:'2026-12-09', due:'2027-01-08', terms:30 }
];

/* ---------- Тарифы платформы ---------- */
SM.D.plans = [
  { id:'start', name:'Start', usd:0, commission:3.0, ai:0,
    f:{ ru:['Витрина в каталоге','Приём заказов','Выгрузка в 1С','Комиссия 3% с заказа'], kk:['Каталогтағы витрина','Тапсырыс қабылдау','1С-ке жүктеу','Тапсырыстан 3% комиссия'], en:['Catalogue storefront','Order intake','1C export','3% commission per order'] } },
  { id:'pro', name:'Pro', usd:100, commission:1.5, ai:1000,
    f:{ ru:['Всё из Start','Акции и бонусы','ИИ-агент: 1 000 диалогов/мес','Аналитика по брендам','Комиссия 1,5%'], kk:['Start-тағының бәрі','Акциялар мен бонустар','ЖИ-агент: айына 1 000 диалог','Брендтер аналитикасы','Комиссия 1,5%'], en:['Everything in Start','Promotions & bonuses','AI agent: 1,000 chats/mo','Brand analytics','1.5% commission'] } },
  { id:'business', name:'Business', usd:300, commission:1.0, ai:-1,
    f:{ ru:['Всё из Pro','ИИ-агент без лимита','API и вебхуки','Персональный менеджер','Комиссия 1%'], kk:['Pro-дағының бәрі','Шектеусіз ЖИ-агент','API және вебхуктар','Жеке менеджер','Комиссия 1%'], en:['Everything in Pro','Unlimited AI agent','API & webhooks','Dedicated manager','1% commission'] } }
];

/* ---------- Реклама ---------- */
SM.D.adSlots = [
  { id:'home',   ru:'Баннер на главной',     kk:'Басты беттегі баннер',    en:'Home banner',        price:150000, per:'week', ctr:3.8, cap:4 },
  { id:'cat',    ru:'Топ в категории',       kk:'Санаттағы топ',            en:'Top of category',    price:40000,  per:'week', ctr:5.1, cap:3 },
  { id:'search', ru:'Продвижение в поиске',  kk:'Іздеудегі жылжыту',        en:'Sponsored search',   price:25,     per:'click', ctr:7.4, cap:0 },
  { id:'push',   ru:'Push-рассылка',          kk:'Push-хабарлама',           en:'Push campaign',      price:12,     per:'shop', ctr:11.2, cap:0 }
];
SM.D.ads = [
  { id:'ad1', dist:'d2', brand:'b_cola',   slot:'home',   t:{ru:'Новогодняя Coca-Cola',kk:'Жаңажылдық Coca-Cola',en:'Coca-Cola holidays'}, from:'2026-12-01', to:'2026-12-31', budget:600000, spent:342000, views:48200, clicks:1830, orders:212, status:'live', img:'bn_cola' },
  { id:'ad2', dist:'d1', brand:'b_akkar',  slot:'cat',    t:{ru:'Ақ Қар в «Молочке»',kk:'«Сүт өнімдерінде» Ақ Қар',en:'Ak Kar in Dairy'}, from:'2026-12-08', to:'2026-12-22', budget:80000, spent:52000, views:11900, clicks:610, orders:94, status:'live', img:'bn_dairy' },
  { id:'ad3', dist:'d3', brand:'b_rakhat', slot:'home',   t:{ru:'Рахат: подарки к Новому году',kk:'Рахат: Жаңа жылға сыйлықтар',en:'Rakhat: New Year gifts'}, from:'2026-12-10', to:'2026-12-31', budget:450000, spent:118000, views:21400, clicks:880, orders:76, status:'live', img:'bn_rakhat' },
  { id:'ad4', dist:'d5', brand:'b_frost',  slot:'search', t:{ru:'Фри для HoReCa',kk:'HoReCa-ға арналған фри',en:'Fries for HoReCa'}, from:'2026-12-01', to:'2027-01-31', budget:120000, spent:31400, views:6100, clicks:1256, orders:48, status:'live', img:'bn_horeca' },
  { id:'ad5', dist:'d4', brand:'b_ariel',  slot:'push',   t:{ru:'Ariel −6%',kk:'Ariel −6%',en:'Ariel −6%'}, from:'2026-11-15', to:'2026-11-30', budget:60000, spent:60000, views:5000, clicks:560, orders:41, status:'done', img:'bn_chem' },
  { id:'ad6', dist:'d1', brand:'b_elma',   slot:'home',   t:{ru:'Elma: путёвка в хадж',kk:'Elma: қажылыққа жолдама',en:'Elma: Hajj trip'}, from:'2026-12-23', to:'2027-01-12', budget:450000, spent:0, views:0, clicks:0, orders:0, status:'review', img:'bn_hajj' }
];

/* ---------- ИИ-агент дистрибьютора (вместо торговых агентов) ---------- */
SM.D.agentChats = [
  { id:'c1', shop:'s5', ch:'whatsapp', status:'ordered', amount:146400, time:'09:12',
    msgs:[
      { from:'ai', ru:'Айгерим, добрый день! По продажам из кассы молоко Ақ Қар у вас закончится завтра к обеду, а привоз — через день. Оформить 6 блоков, как в прошлый раз?', kk:'Айгерім, қайырлы күн! Кассадағы сатылым бойынша Ақ Қар сүті ертең түске қарай бітеді, ал жеткізу — бір күннен кейін. Өткен жолғыдай 6 блок рәсімдейін бе?', en:'Hi Aigerim! Based on your till data, Ak Kar milk runs out tomorrow around noon, and delivery takes a day. Shall I place 6 cases like last time?' },
      { from:'shop', ru:'Да, и кефира 4 добавь', kk:'Иә, айраннан 4 қос', en:'Yes, and add 4 kefir' },
      { from:'ai', ru:'Готово: молоко 3,2% — 6 блоков, кефир 2,5% — 4 блока. Итого 53 280 ₸, отсрочка 14 дней. Заказ SM-24826 ушёл в 1С, привезём завтра до 12:00.', kk:'Дайын: сүт 3,2% — 6 блок, айран 2,5% — 4 блок. Барлығы 53 280 ₸, 14 күн кейінге қалдыру. SM-24826 тапсырысы 1С-ке жіберілді, ертең 12:00-ге дейін жеткіземіз.', en:'Done: milk 3.2% — 6 cases, kefir 2.5% — 4 cases. Total ₸53,280, 14-day deferral. Order SM-24826 is in 1C, delivery tomorrow before 12:00.' }
    ] },
  { id:'c2', shop:'s3', ch:'telegram', status:'ordered', amount:312000, time:'08:40',
    msgs:[
      { from:'ai', ru:'Бауыржан, на выходные у вас банкеты: по прошлому году расход сметаны растёт вдвое. Предлагаю 12 блоков сметаны и 10 блоков молока. Пломбир со скидкой −7% до пятницы.', kk:'Бауыржан, демалыста банкеттеріңіз бар: өткен жылы қаймақ шығыны екі есе өсті. 12 блок қаймақ пен 10 блок сүт ұсынамын. Пломбир жұмаға дейін −7%.', en:'Bauyrzhan, you have banquets this weekend: last year sour cream use doubled. I suggest 12 cases of sour cream and 10 of milk. Ice cream is −7% until Friday.' },
      { from:'shop', ru:'Ок, пломбир 3 коробки тоже', kk:'Жарайды, пломбирден де 3 қорап', en:'OK, 3 boxes of ice cream too' },
      { from:'ai', ru:'Принято. Заказ SM-24829 на 312 000 ₸ в 1С, доставка в четверг 10:00–12:00.', kk:'Қабылданды. SM-24829 тапсырысы 312 000 ₸, 1С-те, жеткізу бейсенбі 10:00–12:00.', en:'Got it. Order SM-24829 for ₸312,000 is in 1C, delivery Thursday 10:00–12:00.' }
    ] },
  { id:'c3', shop:'s7', ch:'whatsapp', status:'waiting', amount:0, time:'10:05',
    msgs:[
      { from:'ai', ru:'Жулдыз, вы не заказывали 12 дней. Вода Elma 0,5 л у соседних магазинов уходит по 4 блока в день. Привезти 8 блоков и 2 блока сока со скидкой?', kk:'Жұлдыз, 12 күн тапсырыс бермедіңіз. Көрші дүкендерде Elma 0,5 л суы күніне 4 блоктан кетеді. 8 блок су және жеңілдікпен 2 блок шырын әкелейін бе?', en:'Zhuldyz, it has been 12 days since your last order. Nearby stores sell 4 cases of Elma 0.5 L a day. Shall I bring 8 cases plus 2 cases of juice on discount?' }
    ] },
  { id:'c4', shop:'s11', ch:'whatsapp', status:'handoff', amount:0, time:'Вчера',
    msgs:[
      { from:'ai', ru:'Санжар, добрый вечер! Напоминаю: по договору отсрочка 30 дней, долг 280 000 ₸ до 20.12. Новый заказ оформить?', kk:'Санжар, қайырлы кеш! Еске саламын: шарт бойынша 30 күн кейінге қалдыру, 280 000 ₸ қарыз 20.12 дейін. Жаңа тапсырыс рәсімдейін бе?', en:'Good evening Sanzhar! A reminder: your terms are 30 days, ₸280,000 is due by 20 Dec. Shall I place a new order?' },
      { from:'shop', ru:'Хочу обсудить цену на сметану для банкетов, нужна спеццена', kk:'Банкеттерге арналған қаймақ бағасын талқылағым келеді, арнайы баға керек', en:'I want to discuss a special price on sour cream for banquets' },
      { from:'ai', ru:'Передаю вопрос менеджеру Айдосу — он ответит в течение часа.', kk:'Сұрақты менеджер Айдосқа беремін — бір сағат ішінде жауап береді.', en:'Passing this to your manager Aidos — he will reply within an hour.' }
    ] },
  { id:'c5', shop:'s9', ch:'app', status:'ordered', amount:88200, time:'07:55',
    msgs:[
      { from:'ai', ru:'Виктор, остаток воды Elma — на 1,5 дня. Добавил 12 блоков в корзину, подтвердите?', kk:'Виктор, Elma суының қалдығы — 1,5 күнге. Себетке 12 блок қостым, растайсыз ба?', en:'Victor, your Elma water lasts 1.5 more days. I added 12 cases to your cart, confirm?' },
      { from:'shop', ru:'Подтверждаю', kk:'Растаймын', en:'Confirmed' }
    ] }
];
SM.D.agentStats = { chats:1240, orders:412, conv:33.2, gmv:38600000, avgReply:'4 сек', handoff:6.1, saved:2400, agentsReplaced:6 };

/* ---------- Интеграции ---------- */
SM.D.integrations = [
  { id:'1c',      name:'1С:Управление торговлей', kind:'erp',  status:'ok',   last:'2 мин назад', ops:18420 },
  { id:'1cka',    name:'1С:Комплексная автоматизация', kind:'erp', status:'ok', last:'5 мин назад', ops:9210 },
  { id:'ms',      name:'МойСклад', kind:'erp', status:'ok', last:'1 мин назад', ops:6120 },
  { id:'sw',      name:'SalesWorks (агентская)', kind:'agent', status:'warn', last:'38 мин назад', ops:2100 },
  { id:'webkassa',name:'Webkassa', kind:'pos', status:'ok', last:'сейчас', ops:84200 },
  { id:'iiko',    name:'iiko', kind:'pos', status:'ok', last:'сейчас', ops:41300 },
  { id:'rkeeper', name:'R-Keeper', kind:'pos', status:'ok', last:'3 мин назад', ops:12800 },
  { id:'kaspi',   name:'Kaspi Pay', kind:'pay', status:'ok', last:'сейчас', ops:5210 },
  { id:'wa',      name:'WhatsApp Business API', kind:'msg', status:'ok', last:'сейчас', ops:31900 },
  { id:'tg',      name:'Telegram Bot API', kind:'msg', status:'ok', last:'сейчас', ops:8800 },
  { id:'esf',     name:'ИС ЭСФ (электронные счёт-фактуры)', kind:'gov', status:'ok', last:'12 мин назад', ops:3900 }
];

/* ---------- Статусы заказов ---------- */
SM.D.statuses = {
  new:       { ru:'Новый',          kk:'Жаңа',            en:'New',        c:'blue' },
  erp:       { ru:'Подтверждён',    kk:'Расталды',        en:'Confirmed',  c:'violet' },
  picking:   { ru:'Собирается',     kk:'Жиналуда',        en:'Picking',    c:'amber' },
  shipping:  { ru:'В пути',         kk:'Жолда',           en:'On the way', c:'cyan' },
  delivered: { ru:'Доставлен',      kk:'Жеткізілді',      en:'Delivered',  c:'green' },
  cancelled: { ru:'Отменён',        kk:'Бас тартылды',    en:'Cancelled',  c:'red' }
};
SM.D.sources = {
  app:     { ru:'Приложение', kk:'Қосымша',     en:'App' },
  chat:    { ru:'ИИ-чат',     kk:'ЖИ-чат',      en:'AI chat' },
  reorder: { ru:'ИИ-дозаказ', kk:'ЖИ-тапсырыс', en:'AI reorder' },
  photo:   { ru:'Фото',       kk:'Фото',        en:'Photo' },
  agent:   { ru:'ИИ-агент',   kk:'ЖИ-агент',    en:'AI agent' }
};
SM.D.pays = {
  now:     { ru:'При доставке',     kk:'Жеткізгенде',        en:'On delivery' },
  kaspi:   { ru:'Kaspi Pay',        kk:'Kaspi Pay',          en:'Kaspi Pay' },
  delay14: { ru:'Отсрочка 14 дней', kk:'14 күн кейінге',     en:'14-day deferral' },
  delay30: { ru:'Отсрочка 30 дней', kk:'30 күн кейінге',     en:'30-day deferral' },
  consign: { ru:'На реализацию',    kk:'Өткізуге',           en:'Consignment' },
  factor:  { ru:'Факторинг',        kk:'Факторинг',          en:'Factoring' }
};

/* ---------- Генерация заказов (детерминированно) ---------- */
(function () {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = a => a[Math.floor(rnd() * a.length)];
  const orders = [];
  const shopIds = SM.D.shops.map(s => s.id);
  const stList = ['delivered','delivered','delivered','delivered','shipping','picking','erp','new','delivered','cancelled'];
  const srcList = ['app','app','app','reorder','reorder','chat','agent','agent','photo','app'];
  const payList = ['now','delay14','delay14','kaspi','delay30','now','consign'];
  let num = 24840;
  for (let i = 0; i < 46; i++) {
    const dist = SM.D.dists[Math.floor(rnd() * SM.D.dists.length)];
    const prods = SM.D.products.filter(p => p.offers.some(o => o.dist === dist.id));
    const n = 1 + Math.floor(rnd() * 4);
    const items = [];
    for (let k = 0; k < n; k++) {
      const p = pick(prods); if (items.some(x => x.pid === p.id)) continue;
      const of = p.offers.find(o => o.dist === dist.id);
      items.push({ pid: p.id, qty: 1 + Math.floor(rnd() * 8), price: of.price });
    }
    const total = items.reduce((s, x) => s + x.qty * x.price, 0);
    const daysAgo = Math.floor(i / 3);
    const d = new Date('2026-12-16T12:00:00Z'); d.setUTCDate(d.getUTCDate() - daysAgo);
    const hh = 8 + Math.floor(rnd() * 10), mm = Math.floor(rnd() * 60);
    let status = daysAgo === 0 ? pick(['new','erp','picking','new']) : daysAgo === 1 ? pick(['shipping','picking','delivered']) : pick(stList.filter(s => s !== 'new'));
    const shop = i < 6 && i % 2 === 0 ? 's1' : pick(shopIds);
    orders.push({ id: 'SM-' + (num - i), shop, dist: dist.id, items, total, status,
      src: pick(srcList), pay: pick(payList), date: d.toISOString().slice(0, 10), time: String(hh).padStart(2,'0') + ':' + String(mm).padStart(2,'0'),
      erpNo: status === 'new' ? 'ЗК-' + (108000 + ((num - i) % 1000)) : ('ЗК-' + (100200 + Math.floor(rnd() * 8000))) });
  }
  SM.D.orders = orders;
})();

/* ---------- Платформа: агрегаты для админки ---------- */
SM.D.platform = {
  gmvMonth: 1840000000, gmvPrev: 1512000000, ordersMonth: 18420, shopsActive: 3184, shopsTotal: 4210,
  distsActive: 38, distsPending: 3, skus: 12840, aiShare: 41, mau: 5620,
  revenue: { commission: 27600000, subs: 2730000, ads: 4120000 },
  gmvByMonth: [  // млн ₸
    { m:'Июл', v:690 }, { m:'Авг', v:880 }, { m:'Сен', v:1040 }, { m:'Окт', v:1260 }, { m:'Ноя', v:1512 }, { m:'Дек', v:1840 } ],
  ordersBySource: { app:38, reorder:24, chat:11, agent:21, photo:6 },
  cities: [ { c:'Алматы', shops:1680, gmv:980 }, { c:'Астана', shops:740, gmv:430 }, { c:'Шымкент', shops:410, gmv:210 }, { c:'Караганда', shops:214, gmv:120 }, { c:'Актобе', shops:140, gmv:100 } ]
};

/* Дополнительные дистрибьюторы (только в админке, без каталога в демо) */
SM.D.distsExtra = [
  { name:'Арай Дистрибуция', city:'Шымкент', plan:'pro', status:'active', gmv:84000000, shops:310, rating:4.6 },
  { name:'Kazakh Beverage Group', city:'Алматы', plan:'business', status:'active', gmv:162000000, shops:640, rating:4.7 },
  { name:'Сарыарқа Трейд', city:'Караганда', plan:'start', status:'active', gmv:21000000, shops:118, rating:4.2 },
  { name:'Батыс Фуд', city:'Актобе', plan:'pro', status:'active', gmv:39000000, shops:144, rating:4.4 },
  { name:'Жетісу Сүт', city:'Талдыкорган', plan:'start', status:'pending', gmv:0, shops:0, rating:0 },
  { name:'Астана Мит Сервис', city:'Астана', plan:'pro', status:'pending', gmv:0, shops:0, rating:0 },
  { name:'Coffee Import KZ', city:'Алматы', plan:'start', status:'pending', gmv:0, shops:0, rating:0 }
];

/* ================= МОДЕЛЬ 7.0 =================
   Дистрибьюторов нет. Продавец для покупателя — Sauda Market (id 'sm').
   Товар отгружают заводы-производители (SM.D.factories, id d1–d5); покупатель их не видит, видит только админка.
   Магазины подключают и обучают агенты Sauda в поле — маршруты и визиты синхронизируются с Sales Doctor. */
(function () {
  const FAC = {
    d1: { name: 'Комбинат «Элма»', legal: 'ТОО «Элма Фуд Индастри»', init: 'ЭЛ', erp: '1С:ERP Управление предприятием 2', manager: 'Айдос Кенжебаев', plant: 'Алматинская обл., Талгар' },
    d2: { name: 'Алматинский завод напитков', legal: 'ТОО «Алматинский завод напитков»', init: 'АЗ', erp: '1С:Комплексная автоматизация 2', manager: 'Марат Утепов', plant: 'Алматы, Илийский тракт' },
    d3: { name: 'Фабрика «Дала»', legal: 'ТОО «Дала Конфекшн»', init: 'ДФ', erp: 'МойСклад', manager: 'Гульнара Сеитова', plant: 'Астана, ИП «Астана — новый город»' },
    d4: { name: 'Завод «Шанырак Химия»', legal: 'ТОО «Шанырак Химия»', init: 'ШХ', erp: '1С:ERP Управление предприятием 2', erpKind: '1c', manager: 'Ерлан Жумабаев', plant: 'Шымкент, ИЗ «Оңтүстік»' },
    d5: { name: 'Комбинат «Тамақ»', legal: 'ТОО «Тамақ Продукт»', init: 'ТК', erp: '1С:Бухгалтерия для Казахстана 3.0', manager: 'Динара Абенова', plant: 'Алматы, Турксибский р-н' }
  };
  SM.D.factories = SM.D.dists.map(d => Object.assign({}, d, FAC[d.id], { kind: 'factory' }));
  SM.D.dists = [{ id: 'sm', name: 'Sauda Market', legal: 'ТОО «Sauda Market»', bin: '240640099001', city: 'Алматы', color: '#1D5BE8', init: 'S',
    brands: SM.D.brands.map(b => b.id), rating: 4.8, reviews: 3120, minOrder: 30000, delivery: 1, cutoff: '16:00',
    erp: '1С:Управление торговлей 11.5', erpKind: '1c', plan: 'business', commission: 0, since: '2026-02-01',
    manager: 'Служба поддержки Sauda', phone: '+7 727 355 00 00', regions: ['Алматы', 'Астана', 'Шымкент'], onTime: 96, fill: 97.5 }];
  /* одна карточка — одна цена Sauda; завод-производитель хранится в карточке */
  SM.D.products.forEach(p => { const own = (SM.D.brands.find(b => b.id === p.brand) || {}).dist;
    const of = p.offers.find(o => o.dist === own) || p.offers.slice().sort((a, b) => a.price - b.price)[0];
    p.factory = own || of.dist; p.offers = [Object.assign({}, of, { dist: 'sm' })]; });
  SM.D.promos.forEach(pr => { pr.factory = pr.dist; pr.dist = 'sm'; if (/^#E31B23$/i.test(pr.color || '')) pr.color = '#1D5BE8'; });
  const pr3 = SM.D.promos.find(x => x.id === 'pr3'); if (pr3) pr3.d = { ru: 'Сумма закупок в Sauda за 12 месяцев. Холодильник ставим бесплатно и обслуживаем.', kk: 'Sauda-дағы 12 айдағы сатып алу сомасы. Тоңазытқышты тегін орнатамыз және қызмет көрсетеміз.', en: 'Your Sauda purchases over 12 months. We install and service the fridge for free.' };
  const pr5 = SM.D.promos.find(x => x.id === 'pr5'); if (pr5) pr5.d = { ru: 'Бонусы списываются в любом заказе в Sauda. 1 бонус = 1 ₸.', kk: 'Бонустар Sauda-дағы кез келген тапсырыста қолданылады. 1 бонус = 1 ₸.', en: 'Spend bonuses on any Sauda order. 1 bonus = ₸1.' };
  SM.D.bonus = { sm: 27810 };
  SM.D.debts.forEach(d => { d.factory = d.dist; d.dist = 'sm'; });
  SM.D.orders.forEach(o => { o.factory = o.dist; o.dist = 'sm'; });
  const FX = ['Шымкентский завод соков', 'Kazakh Beverage Plant', 'Сарыарқа Мелькомбинат', 'Батыс Фуд', 'Жетісу Сүт', 'Астанинский мясокомбинат', 'Кофейная фабрика «Алтын»'];
  SM.D.distsExtra.forEach((d, i) => { if (FX[i]) d.name = FX[i]; });
  SM.D.factoriesExtra = SM.D.distsExtra;
  SM.D.integrations = SM.D.integrations.map(x => x.id === 'sw' ? { id: 'sd', name: 'Sales Doctor (агенты в поле)', kind: 'agent', status: 'ok', last: '1 мин назад', ops: 4860 } : x);
  SM.D.sources.rep = { ru: 'Агент Sauda', kk: 'Sauda агенті', en: 'Sauda agent' };
  SM.D.platform.ordersBySource = { app: 36, reorder: 23, chat: 11, agent: 14, rep: 10, photo: 6 };

  /* ---------- Агенты Sauda (подключают и обучают магазины), данные из Sales Doctor ---------- */
  SM.D.agents = [
    { id: 'a1', name: 'Нурлан Абдиев', zone: 'Алмалинский и Бостандыкский р-н', city: 'Алматы', phone: '+7 701 744 20 15', plan: 40, onboarded: 27, trained: 31, first: 22, visits: 6, done: 1, active: 24, since: '2026-06-01' },
    { id: 'a2', name: 'Айгуль Серикова', zone: 'Медеуский р-н', city: 'Алматы', phone: '+7 702 310 88 41', plan: 40, onboarded: 33, trained: 36, first: 29, visits: 7, done: 4, active: 30, since: '2026-05-12' },
    { id: 'a3', name: 'Тимур Ахметов', zone: 'Ауэзовский р-н', city: 'Алматы', phone: '+7 705 118 64 02', plan: 40, onboarded: 21, trained: 25, first: 16, visits: 8, done: 3, active: 18, since: '2026-08-04' },
    { id: 'a4', name: 'Мадина Жунусова', zone: 'Есильский р-н', city: 'Астана', phone: '+7 707 552 19 30', plan: 35, onboarded: 29, trained: 30, first: 24, visits: 6, done: 2, active: 26, since: '2026-06-20' },
    { id: 'a5', name: 'Ерасыл Нуржанов', zone: 'Сарыаркинский р-н', city: 'Астана', phone: '+7 708 901 23 77', plan: 35, onboarded: 18, trained: 22, first: 13, visits: 5, done: 1, active: 15, since: '2026-09-15' },
    { id: 'a6', name: 'Бекзат Оспанов', zone: 'Аль-Фарабийский р-н', city: 'Шымкент', phone: '+7 775 440 61 09', plan: 35, onboarded: 24, trained: 27, first: 19, visits: 7, done: 3, active: 21, since: '2026-07-01' }
  ];
  SM.D.agentMe = 'a1';
  /* новые точки на маршруте агента: ещё не клиенты Sauda */
  SM.D.shops.push(
    { id:'s15', name:'Минимаркет «Самал»', legal:'ИП Касымова Айжан Б.', bin:'880412401255', type:'shop', city:'Алматы', district:'Алмалинский р-н, ул. Жибек Жолы, 112',
      owner:'Айжан Касымова', phone:'+7 777 120 45 18', pos:null, since:null, limit:500000, gmv:0, orders:0, last:null, channel:'rep', score:0, points:1, lead:true },
    { id:'s16', name:'Кофейня «Бариста»', legal:'ТОО «Бариста Групп»', bin:'220340018806', type:'cafe', city:'Алматы', district:'Бостандыкский р-н, пр. Абая, 48',
      owner:'Данияр Ким', phone:'+7 701 902 33 61', pos:'iiko', since:null, limit:700000, gmv:0, orders:0, last:null, channel:'rep', score:0, points:1, lead:true }
  );
  /* маршрут на сегодня, пришёл из Sales Doctor в 08:30 */
  SM.D.route = [
    { id: 'v1', shop: 's9',  time: '09:30', goal: 'train', st: 'done', note: { ru: 'Обучили ИИ-заказу голосом, первый заказ на 84 000 ₸', kk: 'Дауыспен ЖИ-тапсырысқа үйреттік, алғашқы тапсырыс 84 000 ₸', en: 'Trained on voice AI ordering, first order ₸84,000' } },
    { id: 'v2', shop: 's15', time: '11:00', goal: 'onboard', st: 'plan' },
    { id: 'v3', shop: 's1',  time: '12:30', goal: 'train', st: 'plan' },
    { id: 'v4', shop: 's16', time: '14:00', goal: 'onboard', st: 'plan' },
    { id: 'v5', shop: 's2',  time: '15:30', goal: 'revisit', st: 'plan' },
    { id: 'v6', shop: 's5',  time: '17:00', goal: 'revisit', st: 'plan' }
  ];
  /* визиты других дней: без date — сегодня */
  const inv = n => ({ ru: 'Помогли с заказом на ' + n + ' ₸', kk: n + ' ₸ тапсырысқа көмектестік', en: 'Helped with an order for ₸' + n });
  SM.D.route.push(
    { id: 'p1', shop: 's2', date: '2026-12-14', time: '11:30', goal: 'revisit', st: 'done', note: inv('312 000') },
    { id: 'p2', shop: 's5', date: '2026-12-15', time: '10:00', goal: 'revisit', st: 'done', note: inv('296 000') },
    { id: 'p3', shop: 's1', date: '2026-12-15', time: '14:30', goal: 'revisit', st: 'done', note: inv('540 000') },
    { id: 'f1', shop: 's9', date: '2026-12-17', time: '10:00', goal: 'revisit', st: 'plan' },
    { id: 'f2', shop: 's5', date: '2026-12-17', time: '15:00', goal: 'train', st: 'plan' },
    { id: 'f3', shop: 's1', date: '2026-12-18', time: '11:00', goal: 'revisit', st: 'plan' },
    { id: 'f4', shop: 's2', date: '2026-12-21', time: '12:00', goal: 'revisit', st: 'plan' }
  );
  /* чек-лист обучения магазина — одинаковый для всех агентов */
  SM.D.trainSteps = [
    { id: 'install', ic: 'phone',   t: { ru: 'Установить приложение Sauda', kk: 'Sauda қосымшасын орнату', en: 'Install the Sauda app' }, d: { ru: 'Ссылка в WhatsApp или QR-код', kk: 'WhatsApp сілтемесі не QR-код', en: 'WhatsApp link or QR code' } },
    { id: 'login',   ic: 'shield',  t: { ru: 'Вход по номеру и БИН', kk: 'Нөмір және БСН арқылы кіру', en: 'Sign in with phone and BIN' }, d: { ru: 'Проверка юрлица в госреестре', kk: 'Заңды тұлғаны мемтізілімде тексеру', en: 'Entity checked in the state registry' } },
    { id: 'pos',     ic: 'barcode', t: { ru: 'Подключить кассу', kk: 'Кассаны қосу', en: 'Connect the till' }, d: { ru: 'Webkassa / iiko — для ИИ-дозаказа по остаткам', kk: 'Webkassa / iiko — қалдық бойынша ЖИ-тапсырыс үшін', en: 'Webkassa / iiko — for AI reorder by stock' } },
    { id: 'ai',      ic: 'sparkle', t: { ru: 'Показать ИИ-заказ', kk: 'ЖИ-тапсырысты көрсету', en: 'Show AI ordering' }, d: { ru: 'Голосом или в чате: «колу 10 и молоко 4»', kk: 'Дауыспен не чатта: «кола 10 және сүт 4»', en: 'By voice or chat: “cola 10 and milk 4”' } },
    { id: 'photo',   ic: 'camera',  t: { ru: 'Заказ по фото полки', kk: 'Сөре фотосы бойынша тапсырыс', en: 'Order from a shelf photo' }, d: { ru: 'ИИ находит пустые места на полке', kk: 'ЖИ сөредегі бос орындарды табады', en: 'AI spots empty facings' } },
    { id: 'pay',     ic: 'wallet',  t: { ru: 'Отсрочка, Kaspi и факторинг', kk: 'Кейінге қалдыру, Kaspi және факторинг', en: 'Deferral, Kaspi and factoring' }, d: { ru: 'Как платить и где смотреть долги', kk: 'Қалай төлеу және қарызды қайдан көру', en: 'How to pay and where debts are' } },
    { id: 'order',   ic: 'receipt', t: { ru: 'Первый заказ вместе', kk: 'Алғашқы тапсырыс бірге', en: 'First order together' }, d: { ru: 'Агент оформляет заказ за клиента — клиент подтверждает в приложении', kk: 'Агент клиент атынан тапсырыс береді — клиент қосымшада растайды', en: 'The agent orders on the client’s behalf; the client confirms in the app' } }
  ];
  /* журнал обмена с Sales Doctor (для админки) */
  SM.D.sdLog = [
    { tm: '08:30', t: { ru: 'GET /routes · 6 агентов, 39 визитов на сегодня', kk: 'GET /routes · 6 агент, бүгінге 39 сапар', en: 'GET /routes · 6 agents, 39 visits today' } },
    { tm: '09:58', t: { ru: 'POST /visits · Нурлан Абдиев → «Береке Маркет» (обучение, 7/7)', kk: 'POST /visits · Нұрлан Әбдиев → обучение 7/7', en: 'POST /visits · Nurlan Abdiev → training 7/7' } },
    { tm: '10:12', t: { ru: 'POST /orders · заказ агента SM-24838 → 1С', kk: 'POST /orders · агент тапсырысы SM-24838 → 1С', en: 'POST /orders · agent order SM-24838 → 1C' } },
    { tm: '10:40', t: { ru: 'POST /outlets · новая точка «Дәмді Нан» (Медеуский р-н)', kk: 'POST /outlets · жаңа нүкте «Дәмді Нан»', en: 'POST /outlets · new outlet “Dәmdi Nan”' } }
  ];
})();

/* ================= МОДЕЛЬ 7.1 — MVP по ТЗ клиента (18.12.2026) =================
   Производитель → магазин напрямую: Sauda продаёт по цене завода и зарабатывает на кешбэке от завода.
   Магазин: активация по QR агента, мин. заказ ≈ $550, оплата при доставке, бонусы по рейтингу, баллы и розыгрыши.
   Одно приложение для агента и доставщика. Склад (бронь, сводный заказ, ночная приёмка, ячейки, машины) — роли в админке.
   Кабинета для заводов нет. Пилот — Алматы. */
(function () {
  const D = SM.D;
  const sm = D.dists[0]; Object.assign(sm, { minOrder: 280000, delivery: 1, window: '9:00–13:00', cutoff: '16:00' });
  D.KZT_USD = 510;
  D.sources.scan = { ru: 'Сканер', kk: 'Сканер', en: 'Scanner' };
  Object.assign(D.pays, {
    now:      { ru: 'Наличными', kk: 'Қолма-қол', en: 'Cash' },
    card:     { ru: 'Картой курьеру', kk: 'Курьерге картамен', en: 'Card to courier' },
    qr:       { ru: 'Kaspi QR', kk: 'Kaspi QR', en: 'Kaspi QR' },
    transfer: { ru: 'Перевод по счёту', kk: 'Шот бойынша аударым', en: 'Bank transfer' },
    kaspi:    { ru: 'Удалённая оплата Kaspi', kk: 'Kaspi қашықтан төлеу', en: 'Kaspi remote payment' },
    factor:   { ru: 'Факторинг', kk: 'Факторинг', en: 'Factoring' }
  });
  /* заводы: кешбэк заводу → доход Sauda, время сводного заказа, якорные партнёры */
  const FX = {
    d1: { cb: 6, cutoff: '17:00', sku: 180, years: 18, anchor: true },
    d2: { cb: 5, cutoff: '18:00', sku: 120, years: 22 },
    d3: { cb: 7, cutoff: '17:00', sku: 140, years: 9 },
    d4: { cb: 8, cutoff: '18:00', sku: 90, years: 7 },
    d5: { cb: 6, cutoff: '17:00', sku: 500, years: 30, anchor: true }
  };
  D.factories.forEach(f => Object.assign(f, FX[f.id], { commission: FX[f.id].cb }));
  /* пилот — Алматы: все точки в городе, у каждой своя машина по району */
  const AL = { s6: 'ул. Кабанбай батыра, 40', s8: 'мкр. Шугыла, 9', s10: 'ул. Рыскулова, 21', s13: 'мкр. Айнабулак-3, 50', s14: 'пр. Аль-Фараби, 55/2' };
  D.shops.forEach(s => { if (AL[s.id]) { s.city = 'Алматы'; s.district = AL[s.id]; } });
  D.vehOf = { s1: 'v2', s2: 'v1', s3: 'v1', s4: 'v1', s5: 'v3', s6: 'v3', s7: 'v1', s8: 'v2', s9: 'v1', s10: 'v4', s11: 'v3', s12: 'v4', s13: 'v4', s14: 'v1', s15: 'v1', s16: 'v1' };
  D.activatedBy = { s1: { agent: 'a1', date: '2026-09-12' }, s5: { agent: 'a1', date: '2026-10-03' }, s9: { agent: 'a1', date: '2026-12-15' }, s2: { agent: 'a1', date: '2026-10-21' }, s7: { agent: 'a2', date: '2026-11-21' } };
  /* старые заказы — под новые способы оплаты и минимальный заказ */
  const PMAP = { delay14: 'transfer', delay30: 'card', consign: 'qr', now: 'now', kaspi: 'kaspi' };
  D.orders.forEach(o => {
    o.pay = PMAP[o.pay] || o.pay;
    if (o.total < sm.minOrder) { const k = Math.ceil(sm.minOrder / o.total); o.items.forEach(i => { i.qty *= k; }); o.total = o.items.reduce((t, i) => t + i.qty * i.price, 0); }
  });
  /* цифры платформы для пилота */
  Object.assign(D.platform, {
    gmvMonth: 412000000, gmvPrev: 318000000, ordersMonth: 1480, shopsActive: 386, shopsTotal: 520, factoriesN: 5, skus: 1230, aiShare: 38,
    agentsN: 6, couriersN: 4, vehiclesN: 4,
    revenue: { factory: 24700000, bonus: 7400000, ads: 1200000 },
    gmvByMonth: [{ m: 'Июл', v: 64 }, { m: 'Авг', v: 118 }, { m: 'Сен', v: 176 }, { m: 'Окт', v: 241 }, { m: 'Ноя', v: 318 }, { m: 'Дек', v: 412 }],
    cities: [{ c: 'Алматы', shops: 298, gmv: 326 }, { c: 'Алматинская обл.', shops: 88, gmv: 86 }]
  });
  /* баллы и розыгрыши: 1 балл за каждые 1 000 ₸ доставленных закупок */
  D.pts0 = { s1: 2340 };
  D.raffles = [
    { id: 'r1', img: 'rf_iphone', ic: 'phone', cost: 500, date: '2026-12-31', tickets: 1284, t: { ru: 'iPhone 17 Pro 256 ГБ', kk: 'iPhone 17 Pro 256 ГБ', en: 'iPhone 17 Pro 256 GB' }, d: { ru: 'Главный приз новогоднего розыгрыша · 3 телефона', kk: 'Жаңа жылдық ұтыстың басты жүлдесі · 3 телефон', en: 'New Year draw main prize · 3 phones' } },
    { id: 'r2', img: 'gift_fridge', ic: 'fridge', cost: 300, date: '2027-01-15', tickets: 612, t: { ru: 'Холодильник-витрина для магазина', kk: 'Дүкенге арналған витрина-тоңазытқыш', en: 'Display fridge for your shop' }, d: { ru: '5 холодильников с доставкой и установкой', kk: 'Жеткізу мен орнатуы бар 5 тоңазытқыш', en: '5 fridges, delivered and installed' } },
    { id: 'r3', ic: 'gift', cost: 150, date: '2026-12-25', tickets: 2210, t: { ru: 'Сертификат 100 000 ₸ на закуп', kk: 'Сатып алуға 100 000 ₸ сертификат', en: '₸100,000 purchase voucher' }, d: { ru: '20 сертификатов каждую неделю', kk: 'Апта сайын 20 сертификат', en: '20 vouchers every week' } }
  ];
  /* склад: адресное хранение по зонам */
  D.wh = { name: { ru: 'Склад Sauda · Алматы, Илийский тракт, 7', kk: 'Sauda қоймасы · Алматы, Іле тас жолы, 7', en: 'Sauda warehouse · Almaty, Ili highway 7' },
    racks: 6, shelves: 3,   /* стеллажей в зоне и полок на стеллаже */
    zones: [
      { id: 'A', c: '#1D5BE8', t: { ru: 'Напитки и вода', kk: 'Сусындар мен су', en: 'Drinks and water' } },
      { id: 'B', c: '#0EA5E9', t: { ru: 'Холодная зона +2…+6 °C', kk: 'Салқын аймақ +2…+6 °C', en: 'Cold zone +2…+6 °C' } },
      { id: 'C', c: '#F59E0B', t: { ru: 'Бакалея, чай, снеки', kk: 'Бакалея, шай, снектер', en: 'Grocery, tea, snacks' } },
      { id: 'D', c: '#8B5CF6', t: { ru: 'Бытовая химия', kk: 'Тұрмыстық химия', en: 'Household chemicals' } }] };
  const ZONE = { drinks: 'A', water: 'A', dairy: 'B', frozen: 'B', snacks: 'C', tea: 'C', grocery: 'C', chem: 'D' }; const zc = {};
  D.products.forEach(p => { const z = ZONE[p.cat] || 'C'; zc[z] = (zc[z] || 0) + 1; const n = zc[z]; p.cell = `${z}-${String(Math.ceil(n / 3)).padStart(2, '0')}-${(n - 1) % 3 + 1}`; });
  /* остатки: «Ассорти» почти закончилось — в демо уйдёт в ноль и скроется у покупателей */
  D.products.find(p => p.id === 'p14').offers[0].stock = 12;
  /* машины и доставщики */
  D.couriers = [
    { id: 'c1', name: 'Бауыржан Сейтказы', phone: '+7 701 552 14 08', since: '2026-05-18' },
    { id: 'c2', name: 'Арман Жумабеков', phone: '+7 705 318 77 21', since: '2026-06-01' },
    { id: 'c3', name: 'Данияр Оспанов', phone: '+7 747 640 12 95', since: '2026-08-10' },
    { id: 'c4', name: 'Ерболат Кенжебеков', phone: '+7 776 204 63 50', since: '2026-09-07' }];
  D.courierMe = 'c2';
  /* агенты — пилот в Алматы */
  const AZ = { a4: 'Жетысуский р-н', a5: 'Наурызбайский р-н', a6: 'Турксибский р-н' }; D.agents.forEach(a => { if (AZ[a.id]) a.zone = AZ[a.id]; });
  const tp = D.trainSteps.find(t => t.id === 'pay');
  tp.t = { ru: 'Оплата при получении и бонусы', kk: 'Алғанда төлеу және бонустар', en: 'Pay on delivery and bonuses' };
  tp.d = { ru: 'Наличные, карта, Kaspi QR, перевод; рейтинг и баллы', kk: 'Қолма-қол, карта, Kaspi QR, аударым; рейтинг және ұпай', en: 'Cash, card, Kaspi QR, transfer; rating and points' };
  /* примерные координаты (широта, долгота) склада и точек маршрута нашего доставщика — для порядка доставок */
  D.geo = { wh: [43.245, 76.790], s1: [43.222, 76.845], s2: [43.240, 76.915], s5: [43.234, 76.955], s8: [43.200, 76.770], s10: [43.275, 76.900], s13: [43.315, 76.915] };
  D.vehicles = [
    { id: 'v1', plate: '512 KZA 02', model: 'Isuzu NQR', cells: 10, kg: 3500, courier: 'c1', cool: true, areas: ['almaly', 'bostandyk'] },
    { id: 'v2', plate: '318 ARM 02', model: 'Hyundai HD-78', cells: 10, kg: 4500, courier: 'c2', cool: true, areas: ['auezov', 'nauryzbay'] },
    { id: 'v3', plate: '640 DNS 02', model: 'ГАЗель NEXT', cells: 8, kg: 1500, courier: 'c3', cool: false, areas: ['medeu', 'turksib'] },
    { id: 'v4', plate: '204 ERB 02', model: 'Isuzu NQR', cells: 10, kg: 3500, courier: 'c4', cool: true, areas: ['zhetysu', 'suburb'] }];
  /* сборка: заказы прошлых дней в машинах (ячейки) */
  ['SM-24803', 'SM-24836'].forEach(id => { const o = D.orders.find(x => x.id === id); if (o) o.status = 'shipping'; });
  D.load0 = {};
  const cellN = {}; D.orders.filter(o => o.status === 'shipping').forEach(o => { const v = D.vehOf[o.shop] || 'v1'; cellN[v] = (cellN[v] || 0) + 1; D.load0[o.id] = { veh: v, cell: cellN[v] }; });
  /* утренняя загрузка машины нашего доставщика: ещё 4 заказа на сегодня */
  [['SM-24841', 's5', 'now', [['p01', 40], ['p09', 24]]],
   ['SM-24842', 's10', 'card', [['p06', 30], ['p13', 6], ['p01', 12], ['p02', 10], ['p03', 10], ['p05', 8], ['p08', 6], ['p09', 6], ['p12', 5], ['p20', 2], ['p26', 2], ['p28', 2]]],
   ['SM-24843', 's13', 'kaspi', [['p01', 50], ['p20', 6], ['p06', 30]]],
   ['SM-24844', 's2', 'now', [['p09', 36], ['p20', 8], ['p26', 6]]]
  ].forEach(([id, shop, pay, its], i) => {
    const items = its.map(([pid, qty]) => ({ pid, qty, price: D.products.find(p => p.id === pid).offers[0].price }));
    D.orders.unshift({ id, shop, dist: 'sm', items, total: items.reduce((t, x) => t + x.qty * x.price, 0), status: 'shipping', src: 'app', pay, date: '2026-12-15', time: '1' + (i + 1) + ':20', erpNo: 'ЗК-10' + (8840 + i) });
    D.load0[id] = { veh: 'v2', cell: cellN.v2 + 1 + i };
  });
  /* заказы подтверждаются автоматически, поэтому старые «новые» уже подтверждены */
  D.orders.forEach(o => { if (o.status === 'new') o.status = 'erp'; });
  /* район магазина (справочник districts) — совпадает с районами машин */
  D.areaOf = { s1: 'auezov', s2: 'almaly', s3: 'almaly', s4: 'almaly', s5: 'medeu', s6: 'medeu', s7: 'bostandyk', s8: 'nauryzbay', s9: 'bostandyk', s10: 'zhetysu', s11: 'medeu', s12: 'suburb', s13: 'zhetysu', s14: 'bostandyk', s15: 'almaly', s16: 'bostandyk' };
  /* источники, которые реально бывают: приложение, ИИ-заказ (чат, голос, фото, файл) и агент за клиента */
  D.sources = {
    app:  { ru: 'Приложение', kk: 'Қосымша', en: 'App' },
    chat: { ru: 'ИИ-заказ', kk: 'ЖИ-тапсырыс', en: 'AI order' },
    rep:  { ru: 'Агент', kk: 'Агент', en: 'Agent' } };
  D.orders.forEach(o => { if (!D.sources[o.src]) o.src = ['reorder', 'photo'].includes(o.src) ? 'chat' : 'app'; });
  /* магазин подключается только по QR агента, поэтому агент есть у каждого */
  Object.assign(D.activatedBy, {
    s3: { agent: 'a2', date: '2026-05-28' }, s4: { agent: 'a2', date: '2026-06-09' }, s6: { agent: 'a2', date: '2026-06-20' }, s8: { agent: 'a5', date: '2026-09-22' },
    s10: { agent: 'a4', date: '2026-09-09' }, s11: { agent: 'a2', date: '2026-10-01' }, s12: { agent: 'a4', date: '2026-10-18' }, s13: { agent: 'a4', date: '2026-11-04' }, s14: { agent: 'a2', date: '2026-11-20' } });
  /* одна дата подключения во всех приложениях */
  D.activatedBy.s9.date = '2026-10-28';
  D.shops.forEach(x => { if (D.activatedBy[x.id]) x.since = D.activatedBy[x.id].date; });
  /* точки доставки: у остальных магазинов одна точка — их адрес */
  D.me.points[0].area = 'auezov'; D.me.points[1].area = 'auezov';
  const pt = (id, n, addr, area) => ({ id, ru: n, kk: n, en: n, addr, area });
  D.points = {
    s9: [pt('s9', 'Самал 24 — Фурманова', 'ул. Фурманова, 240', 'bostandyk'), pt('s9b', 'Самал 24 — Самал-1', 'мкр. Самал-1, 12', 'medeu')],
    s10: [pt('s10', 'Арман — Рыскулова', 'ул. Рыскулова, 21', 'zhetysu'), pt('s10b', 'Арман — Кабдолова', 'ул. Кабдолова, 4', 'auezov'), pt('s10c', 'Арман — Айнабулак', 'мкр. Айнабулак-2, 17', 'zhetysu')] };
  D.geo.pt1 = D.geo.s1; D.geo.pt2 = [43.226, 76.830];
  /* Даты демо-заказов — по реальному пути товара: сегодняшние ждут отсечки, вчерашние заказаны у производителей и едут на склад,
     позавчерашние приняты, их собирают и везут; всё, что раньше, доставлено или отменено. Номера идут по времени. */
  (function () {
    const two = n => String(n).padStart(2, '0'), hm = m => two(Math.floor(m / 60)) + ':' + two(m % 60);
    const van = ['SM-24841', 'SM-24842', 'SM-24843', 'SM-24844'];   // загрузка нашего доставщика: номера не меняем
    const gen = D.orders.filter(o => !van.includes(o.id)).sort((a, b) => a.id.localeCompare(b.id));
    const today = gen.filter(o => o.date === SM.TODAY); today.forEach(o => { o.status = 'erp'; });
    const rest = gen.filter(o => !today.includes(o));
    const old = rest.filter(o => ['delivered', 'cancelled'].includes(o.status)), out = rest.filter(o => ['picking', 'shipping'].includes(o.status)), sent = rest.filter(o => o.status === 'erp');
    const put = (o, n, date, time) => { const id = 'SM-' + n; if (D.load0[o.id]) { const l = D.load0[o.id]; delete D.load0[o.id]; moved.push([id, l]); } Object.assign(o, { id, date, time }); };
    const moved = [];
    const day = n => SM.TODAY.slice(0, 8) + two(+SM.TODAY.slice(8) - n);
    const first = 24841 - out.length - old.length;
    old.forEach((o, k) => { const n = old.length - 1 - k; put(o, first + k, day(3 + Math.floor(n / 2)), hm(n % 2 ? 560 + k * 7 : 830 + k * 9)); });
    out.forEach((o, k) => put(o, 24841 - out.length + k, day(2), hm(485 + k * 14)));
    van.forEach(id => { D.orders.find(o => o.id === id).date = day(2); });
    sent.forEach((o, k) => put(o, 24845 + k, day(1), hm(610 + k * 47)));
    today.sort((a, b) => a.time.localeCompare(b.time)).forEach((o, k) => put(o, 24845 + sent.length + k, SM.TODAY, o.time));
    moved.forEach(([id, l]) => { D.load0[id] = l; });
    D.orders.sort((a, b) => b.id.localeCompare(a.id));
    /* три машины уже вернулись: их заказы доставлены сегодня; в пути только машина нашего доставщика */
    D.orders.forEach(o => { if (o.status === 'shipping' && D.load0[o.id].veh !== 'v2') { o.status = 'delivered';
      if (o.pay === 'transfer') D.debts.push({ id: 'db-' + o.id, shop: o.shop, dist: 'sm', order: o.id, amount: o.total, issued: SM.TODAY, due: '2026-12-19', terms: 3 }); } });
  })();
  /* вес одной упаковки, кг (брутто) */
  const KG = { p01: 6.3, p02: 9.4, p03: 6.3, p04: 12.5, p05: 12.4, p06: 6.3, p07: 9.3, p08: 12.8, p09: 12.6, p10: 9.4, p11: 3.5, p12: 2.4, p13: 2.3, p14: 6.4, p15: 5.6, p16: 2.5, p17: 2.6, p18: 6.6, p19: 2.8, p20: 2.9,
    p21: 6.8, p22: 20.3, p23: 25.2, p24: 19, p25: 20.2, p26: 10.6, p27: 6.4, p28: 12.7, p29: 12.6, p30: 10.4 };
  D.products.forEach(p => { p.kg = KG[p.id]; });
  /* рейсы машин сегодня: выезд и возвращение на склад */
  D.trips0 = { v1: { out: '08:10', back: '10:20' }, v2: { out: '09:45' }, v3: { out: '08:30' }, v4: { out: '08:20', back: '09:50' } };
  Object.values(D.load0).forEach(l => { l.courier = D.vehicles.find(v => v.id === l.veh).courier; l.out = D.trips0[l.veh].out; });
  /* расчёты по заказам, которые уже доставлены сегодня; один — с возвратом */
  D.settle0 = {}; let backLine;
  [['SM-24834', '08:55'], ['SM-24833', '09:40'], ['SM-24835', '09:25'], ['SM-24840', '09:10']].forEach(([id, tm]) => {
    const o = D.orders.find(x => x.id === id), i = id === 'SM-24833' && o.items.find(x => x.pid === 'p16'), n = i ? 2 : 0, rs = i ? n * i.price : 0;
    if (i) backLine = { o: id, pid: i.pid, n, why: 'expiry' };
    D.settle0[id] = { how: o.pay, amount: ['now', 'card', 'qr'].includes(o.pay) ? o.total - rs : 0, ret: i ? { p16: n } : {}, back: i ? { p16: [{ n, why: 'expiry' }] } : {}, retSum: rs, tm, sign: true, by: D.load0[id].courier };
  });
  /* первый доставщик уже сдал возврат кладовщику и деньги кассиру: оба ждут проверки */
  D.retIn0 = { 'RT-1216-1': { by: 'c1', veh: 'v1', date: '2026-12-16', tm: '10:25', lines: [backLine] } };
  D.cashIn0 = { 'CS-1216-1': { by: 'c1', date: '2026-12-16', tm: '10:30', sum: D.settle0['SM-24833'].amount } };
})();

/* ================= АГЕНТЫ, ВИЗИТЫ, ПЛАНЫ: всё считается из клиентов и их заказов (apps/agent/agentData.ts) ================= */
(function () {
  const D = SM.D;
  const AREAS = { a1: ['almaly', 'bostandyk'], a2: ['medeu'], a3: ['auezov'], a4: ['zhetysu'], a5: ['nauryzbay'], a6: ['turksib'] };
  D.agents = D.agents.map(a => ({ id: a.id, name: a.name, phone: a.phone, since: a.since, areas: AREAS[a.id] }));
  D.shops.forEach(s => { if (s.lead) s.agent = 'a1'; });
  /* магазины, подключённые осенью и в декабре */
  [['s31', 'a1', '2026-11-12', 4, 'Магазин «Арай»', 'ИП Тулегенова Сауле', '860215400912', 'shop', 'ул. Шевченко, 162', 'almaly', 'Сауле Тулегенова', '+7 701 228 40 17', 'Kaspi POS', 823700],
   ['s32', 'a1', '2026-12-03', 2, 'Минимаркет «Керемет»', 'ИП Исаев Марат', '790811300245', 'shop', 'ул. Айманова, 197', 'bostandyk', 'Марат Исаев', '+7 777 604 18 33', 'ReKassa', 883980],
   ['s33', 'a1', '2026-12-08', 1, 'Кофейня «Зерно»', 'ТОО «Зерно Кофе»', '230940031172', 'cafe', 'ул. Богенбай батыра, 134', 'almaly', 'Алина Югай', '+7 702 915 60 08', 'iiko', 536400],
   ['s34', 'a1', '2026-12-15', 0, 'Магазин «Ақ Жол»', 'ИП Рахимов Даулет', '910604301128', 'shop', 'ул. Розыбакиева, 74', 'almaly', 'Даулет Рахимов', '+7 747 330 25 91', null, 0],
   ['s35', 'a2', '2026-12-02', 2, 'Кафе «Дала»', 'ТОО «Дала Фуд»', '220540019983', 'cafe', 'пр. Достык, 89', 'medeu', 'Камила Есенова', '+7 705 442 70 16', 'R-Keeper', 818180],
   ['s36', 'a2', '2026-12-11', 0, 'Минимаркет «Достық»', 'ИП Ли Сергей', '830927300671', 'shop', 'ул. Кармысова, 41', 'medeu', 'Сергей Ли', '+7 701 870 11 64', null, 0],
   ['s37', 'a3', '2026-10-14', 5, 'Магазин «Шапағат»', 'ИП Калиева Дина', '890322400538', 'shop', 'мкр. Аксай-2, 31', 'auezov', 'Дина Калиева', '+7 708 516 39 20', 'Webkassa', 942960],
   ['s38', 'a3', '2026-12-05', 1, 'Супермаркет «Мерей»', 'ТОО «Мерей Маркет»', '210340024417', 'shop', 'мкр. Мамыр-4, 12', 'auezov', 'Олжас Байжанов', '+7 775 208 93 47', '1С:Розница', 431760],
   ['s39', 'a4', '2026-12-09', 1, 'Магазин «Береке Плюс»', 'ИП Нургалиева Мария', '940118400826', 'shop', 'пр. Райымбека, 212', 'zhetysu', 'Мария Нургалиева', '+7 702 671 54 02', 'ReKassa', 475280],
   ['s40', 'a5', '2026-11-17', 3, 'Кафе «Тандыр»', 'ТОО «Тандыр Наурызбай»', '230240056609', 'cafe', 'мкр. Калкаман-2, 18', 'nauryzbay', 'Рустам Алиев', '+7 707 395 82 11', 'Poster', 855980],
   ['s41', 'a6', '2026-09-24', 6, 'Магазин «Алма»', 'ИП Садуакасов Кайрат', '810506300394', 'shop', 'ул. Майлина, 57', 'turksib', 'Кайрат Садуакасов', '+7 701 419 06 75', 'Webkassa', 533040],
   ['s28', 'a6', '2026-12-01', 2, 'Минимаркет «Жетіген»', 'ИП Ахметжанова Лаура', '950730400117', 'shop', 'ул. Шолохова, 20', 'turksib', 'Лаура Ахметжанова', '+7 778 124 67 80', null, 913200],
   ['s29', 'a6', '2026-12-10', 1, 'Ресторан «Самса Хаус»', 'ТОО «Самса Хаус»', '240140037705', 'rest', 'ул. Сейфуллина, 288', 'turksib', 'Тимур Хасанов', '+7 747 902 48 36', 'iiko', 420880]
  ].forEach(([id, agent, since, orders, name, legal, bin, type, district, area, owner, phone, pos, month]) => {
    D.shops.push({ id, name, legal, bin, type, city: 'Алматы', district, owner, phone, pos, since, limit: 400000, gmv: 0, vol: month, orders, last: null, channel: 'rep', score: 0, points: 1 });
    D.activatedBy[id] = { agent, date: since }; D.areaOf[id] = area;
  });
  /* завершённые визиты: отметка GPS, начало, конец, комментарий агента */
  const add = (tm, n) => { const m = +tm.slice(0, 2) * 60 + +tm.slice(3) + n; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const done = (r, agent, gps, min, note) => { delete r.note; r.st = 'done'; r.rec = { agent, gps, start: add(r.time, 2), done: add(r.time, min), note }; return r; };
  const R = id => D.route.find(r => r.id === id);
  R('v1').time = '09:00';
  done(R('v1'), 'a1', 14, 36, 'Показали заказ голосом, владелец попробовал сам');
  done(R('p1'), 'a1', 22, 28, 'Помогли собрать заказ на неделю');
  done(R('p2'), 'a1', 9, 25, 'Рассказали про уровни и кешбек');
  done(R('p3'), 'a1', 31, 34, 'Добавили сотрудника, показали возврат');
  [['s31', 'a1', '2026-11-12', '11:00', 'onboard'], ['s32', 'a1', '2026-12-03', '10:30', 'onboard'], ['s33', 'a1', '2026-12-08', '15:00', 'onboard'], ['s34', 'a1', '2026-12-15', '12:00', 'onboard'],
   ['s35', 'a2', '2026-12-02', '11:30', 'onboard'], ['s36', 'a2', '2026-12-11', '14:00', 'onboard'], ['s14', 'a2', '2026-12-15', '10:30', 'revisit'], ['s38', 'a3', '2026-12-05', '12:00', 'onboard'], ['s37', 'a3', '2026-12-15', '11:00', 'revisit'],
   ['s39', 'a4', '2026-12-09', '10:00', 'onboard'], ['s13', 'a4', '2026-12-14', '13:00', 'revisit'], ['s40', 'a5', '2026-12-14', '15:30', 'revisit'], ['s28', 'a6', '2026-12-01', '11:00', 'onboard'], ['s29', 'a6', '2026-12-10', '16:00', 'onboard']
  ].forEach(([shop, agent, date, time, goal], i) => D.route.push(done({ id: 'h' + (i + 1), shop, date, time, goal }, agent, 8 + (i * 7) % 40, 30 + (i * 5) % 20)));
  /* планы остальных агентов: сегодня и дальше */
  [['s34', '2026-12-17', '12:00', 'train'], ['s36', '2026-12-16', '11:00', 'train'], ['s35', '2026-12-16', '14:30', 'revisit'], ['s7', '2026-12-17', '10:30', 'revisit'], ['s38', '2026-12-16', '10:30', 'revisit'], ['s37', '2026-12-18', '12:00', 'revisit'],
   ['s39', '2026-12-16', '12:00', 'revisit'], ['s10', '2026-12-17', '11:00', 'revisit'], ['s8', '2026-12-16', '13:00', 'revisit'], ['s40', '2026-12-18', '15:00', 'revisit'], ['s29', '2026-12-16', '11:30', 'revisit'], ['s28', '2026-12-16', '15:00', 'revisit'], ['s41', '2026-12-17', '16:00', 'revisit']
  ].forEach(([shop, date, time, goal], i) => D.route.push({ id: 'g' + (i + 1), shop, date, time, goal, st: 'plan' }));
  /* план подключений на месяц, ставки бонуса (с какого месяца действуют), выплаченные бонусы */
  const all = n => Object.fromEntries(D.agents.map(a => [a.id, n]));
  D.plans = { '2026-09': all(1), '2026-10': all(2), '2026-11': all(2), '2026-12': all(5) };
  D.bonusRates = [{ from: '2026-09', onboard: 5000, first: 3000 }];
  D.bonusPaid = {};
  [['2026-09', '2026-10-05'], ['2026-10', '2026-11-05']].forEach(([ym, date]) => D.agents.forEach(a => { D.bonusPaid[ym + ':' + a.id] = { date }; }));
})();
