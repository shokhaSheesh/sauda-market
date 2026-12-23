import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { anyCan, anyExtra, EXTRAS, isSystem, PAGES, roleById, roles, type Act, type PageId, type Role } from '../../sm/roles'
import { STAFF0, staff, staffById, type Staff } from '../../sm/staff'

/* Pages of the panel and what the signed-in person can do on them. The rights themselves are in sm/roles.ts:
 * the sidebar, the routes and the buttons all ask `can`. */
export type { PageId }
/** Name of a role: system ones are translated, the rest are named by the office. */
export const roleName = (id: string): string => (isSystem(id) ? ({
  admin: L('Админ', 'Әкімші', 'Admin'),
  agents: L('Менеджер агентов', 'Агенттер менеджері', 'Agents’ manager'),
  logist: L('Логист', 'Логист', 'Dispatcher'),
  store: L('Кладовщик', 'Қоймашы', 'Storekeeper'),
  cashier: L('Кассир', 'Кассир', 'Cashier'),
} as Record<string, string>)[id] : roleById(id)?.name ?? '')

type Page = { id: PageId; icon: string; label: () => string }

export const GROUPS: { label: () => string; pages: Page[] }[] = [
  { label: () => '', pages: [
    { id: 'overview', icon: 'chart', label: () => L('Обзор', 'Шолу', 'Overview') },
    { id: 'analytics', icon: 'trend-up', label: () => L('Аналитика', 'Аналитика', 'Analytics') },
  ] },
  { label: () => L('Продажи', 'Сатылым', 'Sales'), pages: [
    { id: 'orders', icon: 'receipt', label: () => L('Заказы', 'Тапсырыстар', 'Orders') },
    { id: 'clients', icon: 'store', label: () => L('Клиенты', 'Клиенттер', 'Clients') },
    { id: 'reviews', icon: 'chat', label: () => L('Отзывы', 'Пікірлер', 'Reviews') },
  ] },
  { label: () => L('Каталог', 'Каталог', 'Catalogue'), pages: [
    { id: 'products', icon: 'tag', label: () => L('Товары', 'Тауарлар', 'Products') },
    { id: 'categories', icon: 'grid', label: () => L('Категории', 'Санаттар', 'Categories') },
    { id: 'producers', icon: 'layers', label: () => L('Производители', 'Өндірушілер', 'Producers') },
  ] },
  { label: () => L('Маркетинг', 'Маркетинг', 'Marketing'), pages: [
    { id: 'loyalty', icon: 'award', label: () => L('Уровни и кешбек', 'Деңгей мен кешбэк', 'Tiers and cashback') },
    { id: 'promos', icon: 'percent', label: () => L('Акции', 'Акциялар', 'Promotions') },
    { id: 'banners', icon: 'megaphone', label: () => L('Баннеры', 'Баннерлер', 'Banners') },
    { id: 'raffles', icon: 'ticket', label: () => L('Розыгрыши', 'Ұтыстар', 'Prize draws') },
  ] },
  { label: () => L('Работа с агентами', 'Агенттермен жұмыс', 'Field team'), pages: [
    { id: 'agents', icon: 'user', label: () => L('Агенты', 'Агенттер', 'Agents') },
    { id: 'visits', icon: 'calendar', label: () => L('Визиты', 'Сапарлар', 'Visits') },
    { id: 'plans', icon: 'star', label: () => L('Планы и бонусы', 'Жоспар мен бонус', 'Plans and bonuses') },
  ] },
  { label: () => L('Склад', 'Қойма', 'Warehouse'), pages: [
    { id: 'supply', icon: 'building', label: () => L('Заказы на завод', 'Зауыт тапсырысы', 'Factory orders') },
    { id: 'receiving', icon: 'barcode', label: () => L('Приёмка', 'Қабылдау', 'Receiving') },
    { id: 'stock', icon: 'box', label: () => L('Остатки', 'Қалдықтар', 'Stock') },
    { id: 'moves', icon: 'repeat', label: () => L('Движение', 'Қозғалыс', 'Movements') },
    { id: 'inventory', icon: 'list', label: () => L('Инвентаризация', 'Түгендеу', 'Inventory') },
    { id: 'corrections', icon: 'edit', label: () => L('Корректировка', 'Түзету', 'Corrections') },
    { id: 'picking', icon: 'check-c', label: () => L('Сборка', 'Жинау', 'Picking') },
    { id: 'returns', icon: 'refresh', label: () => L('Возвраты', 'Қайтарулар', 'Returns') },
    { id: 'warehouses', icon: 'warehouse', label: () => L('Склады', 'Қоймалар', 'Warehouses') },
  ] },
  { label: () => L('Доставка', 'Жеткізу', 'Delivery'), pages: [
    { id: 'loading', icon: 'cells', label: () => L('Загрузка', 'Тиеу', 'Loading') },
    { id: 'deliveries', icon: 'route', label: () => L('Доставки', 'Жеткізу', 'Deliveries') },
    { id: 'couriers', icon: 'users', label: () => L('Доставщики', 'Курьерлер', 'Couriers') },
    { id: 'vehicles', icon: 'truck', label: () => L('Машины', 'Көліктер', 'Vans') },
  ] },
  { label: () => L('Финансы', 'Қаржы', 'Finance'), pages: [
    { id: 'invoices', icon: 'file', label: () => L('Счета клиентов', 'Клиент шоттары', 'Client invoices') },
    { id: 'settlements', icon: 'coins', label: () => L('Расчёты с заводами', 'Зауыттармен есеп', 'Factory settlements') },
    { id: 'cash', icon: 'cash', label: () => L('Касса доставщиков', 'Курьерлер кассасы', 'Couriers’ cash') },
  ] },
  { label: () => L('Настройки', 'Баптаулар', 'Settings'), pages: [
    { id: 'staff', icon: 'shield', label: () => L('Сотрудники', 'Қызметкерлер', 'Staff') },
    { id: 'roles', icon: 'key', label: () => L('Роли', 'Рөлдер', 'Roles') },
    { id: 'directories', icon: 'database', label: () => L('Справочники', 'Анықтамалықтар', 'Directories') },
    { id: 'settings', icon: 'settings', label: () => L('Общие настройки', 'Жалпы баптаулар', 'General') },
  ] },
]

/** Who works in the panel. */
export const me = (): Staff => staff().find(s => s.id === SM.S.adMe && !s.off) ?? staff().find(s => !s.off && s.roles.includes('admin'))!
export const meId = (): string => me().id
/** A person who is turned off is signed out at once. */
export const signedIn = (): boolean => !!SM.S.adAuth && !!staffById(SM.S.adMe) && !staffById(SM.S.adMe)!.off
export const signIn = (id: string) => { SM.S.adMe = id; SM.S.adAuth = true; SM.save() }
export const signOut = () => { SM.S.adAuth = false; SM.save() }
const isAdmin = (): boolean => me().roles.includes('admin')
/** Name of the person who did something. Demo records keep a role: that is the demo person of the role. */
export const who = (by?: string): string => { const s = staffById(by) ?? staffById(STAFF0.find(x => x.roles[0] === by)?.id); return s ? SM.nm(s.name) : '' }
export const rolesText = (s: { roles: string[] }): string => roles().filter(r => s.roles.includes(r.id)).map(r => roleName(r.id)).join(', ')
/** The warehouse the person is tied to, or ''. */
export const myWh = (): string => (isAdmin() ? '' : me().wh ?? '')

/** What the signed-in person can do on a page. */
export const can = (p: PageId, a: Act): boolean => anyCan(me().roles, p, a)
export const canSee = (p: PageId): boolean => can(p, 'view')
export const canEdit = (p: PageId): boolean => can(p, 'edit')
/** Sauda's own income: only for those who work with money. */
export const seesIncome = (): boolean => anyExtra(me().roles, 'income')
export const seesSales = (): boolean => seesIncome() || anyExtra(me().roles, 'sales')
/** Nobody hands out more than they have: without the admin role, only what is within their own rights. */
export const mayGive = (r: Role): boolean => isAdmin() || (r.id !== 'admin' && PAGES.every(p => (r.pages[p] ?? []).every(a => can(p, a))) && EXTRAS.every(x => !r.extra.includes(x) || anyExtra(me().roles, x)))
/** The first page the person can open. */
export const homePath = (): string => `/admin/${GROUPS.flatMap(g => g.pages).find(p => canSee(p.id))?.id ?? ''}`
