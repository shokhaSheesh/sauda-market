import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { STAFF0, staff, staffById, type RoleId, type Staff } from '../../sm/staff'

/* Who sees what in the panel (docs/admin-structure.md, section 2). Only finished pages are listed here:
 * the sidebar, the routes and the redirects all read this table. */
export type AdminRole = RoleId
export const ROLES: AdminRole[] = ['admin', 'agents', 'logist', 'store', 'cashier']
export const roleName = (r: AdminRole): string => ({
  admin: L('Админ', 'Әкімші', 'Admin'),
  agents: L('Менеджер агентов', 'Агенттер менеджері', 'Agents’ manager'),
  logist: L('Логист', 'Логист', 'Dispatcher'),
  store: L('Кладовщик', 'Қоймашы', 'Storekeeper'),
  cashier: L('Кассир', 'Кассир', 'Cashier'),
})[r]

/** edit = works in it, view = only looks. A role that isn't listed doesn't see the page. */
type Access = Partial<Record<AdminRole, 'edit' | 'view'>>
export type PageId = 'overview' | 'reviews' | 'invoices' | 'settlements' | 'orders' | 'clients' | 'agents' | 'visits' | 'plans' | 'supply' | 'receiving' | 'stock' | 'moves' | 'inventory' | 'corrections' | 'warehouses' | 'picking' | 'returns' | 'loading' | 'deliveries' | 'couriers' | 'vehicles' | 'cash' | 'products' | 'categories' | 'producers' | 'promos' | 'loyalty' | 'banners' | 'raffles' | 'staff' | 'directories' | 'settings'
type Page = { id: PageId; icon: string; label: () => string; access: Access }

export const GROUPS: { label: () => string; pages: Page[] }[] = [
  { label: () => '', pages: [
    { id: 'overview', icon: 'chart', label: () => L('Обзор', 'Шолу', 'Overview'), access: { admin: 'view', agents: 'view', logist: 'view', cashier: 'view' } },
  ] },
  { label: () => L('Продажи', 'Сатылым', 'Sales'), pages: [
    { id: 'orders', icon: 'receipt', label: () => L('Заказы', 'Тапсырыстар', 'Orders'), access: { admin: 'edit', agents: 'view', logist: 'view', store: 'view', cashier: 'view' } },
    { id: 'clients', icon: 'store', label: () => L('Клиенты', 'Клиенттер', 'Clients'), access: { admin: 'edit', agents: 'edit', logist: 'view', cashier: 'view' } },
    { id: 'reviews', icon: 'chat', label: () => L('Отзывы', 'Пікірлер', 'Reviews'), access: { admin: 'edit' } },
  ] },
  { label: () => L('Каталог', 'Каталог', 'Catalogue'), pages: [
    { id: 'products', icon: 'tag', label: () => L('Товары', 'Тауарлар', 'Products'), access: { admin: 'edit', store: 'view' } },
    { id: 'categories', icon: 'grid', label: () => L('Категории', 'Санаттар', 'Categories'), access: { admin: 'edit', store: 'view' } },
    { id: 'producers', icon: 'layers', label: () => L('Производители', 'Өндірушілер', 'Producers'), access: { admin: 'edit', store: 'view' } },
  ] },
  { label: () => L('Маркетинг', 'Маркетинг', 'Marketing'), pages: [
    { id: 'loyalty', icon: 'award', label: () => L('Уровни и кешбек', 'Деңгей мен кешбэк', 'Tiers and cashback'), access: { admin: 'edit' } },
    { id: 'promos', icon: 'percent', label: () => L('Акции', 'Акциялар', 'Promotions'), access: { admin: 'edit', agents: 'view' } },
    { id: 'banners', icon: 'megaphone', label: () => L('Баннеры', 'Баннерлер', 'Banners'), access: { admin: 'edit' } },
    { id: 'raffles', icon: 'ticket', label: () => L('Розыгрыши', 'Ұтыстар', 'Prize draws'), access: { admin: 'edit' } },
  ] },
  { label: () => L('Работа с агентами', 'Агенттермен жұмыс', 'Field team'), pages: [
    { id: 'agents', icon: 'user', label: () => L('Агенты', 'Агенттер', 'Agents'), access: { admin: 'edit', agents: 'edit' } },
    { id: 'visits', icon: 'calendar', label: () => L('Визиты', 'Сапарлар', 'Visits'), access: { admin: 'edit', agents: 'edit' } },
    { id: 'plans', icon: 'star', label: () => L('Планы и бонусы', 'Жоспар мен бонус', 'Plans and bonuses'), access: { admin: 'edit', agents: 'edit' } },
  ] },
  { label: () => L('Склад', 'Қойма', 'Warehouse'), pages: [
    { id: 'supply', icon: 'building', label: () => L('Заказы на завод', 'Зауыт тапсырысы', 'Factory orders'), access: { admin: 'edit', store: 'edit', logist: 'view' } },
    { id: 'receiving', icon: 'barcode', label: () => L('Приёмка', 'Қабылдау', 'Receiving'), access: { admin: 'edit', store: 'edit', logist: 'view' } },
    { id: 'stock', icon: 'box', label: () => L('Остатки', 'Қалдықтар', 'Stock'), access: { admin: 'edit', store: 'edit', logist: 'view' } },
    { id: 'moves', icon: 'repeat', label: () => L('Движение', 'Қозғалыс', 'Movements'), access: { admin: 'edit', store: 'edit', logist: 'view' } },
    { id: 'inventory', icon: 'list', label: () => L('Инвентаризация', 'Түгендеу', 'Inventory'), access: { admin: 'edit', store: 'edit', logist: 'view' } },
    { id: 'corrections', icon: 'edit', label: () => L('Корректировка', 'Түзету', 'Corrections'), access: { admin: 'edit', store: 'edit', logist: 'view' } },
    { id: 'picking', icon: 'check-c', label: () => L('Сборка', 'Жинау', 'Picking'), access: { admin: 'edit', store: 'edit', logist: 'view' } },
    { id: 'returns', icon: 'refresh', label: () => L('Возвраты', 'Қайтарулар', 'Returns'), access: { admin: 'edit', store: 'edit', logist: 'view' } },
    { id: 'warehouses', icon: 'warehouse', label: () => L('Склады', 'Қоймалар', 'Warehouses'), access: { admin: 'edit', store: 'view', logist: 'view' } },
  ] },
  { label: () => L('Доставка', 'Жеткізу', 'Delivery'), pages: [
    { id: 'loading', icon: 'cells', label: () => L('Загрузка', 'Тиеу', 'Loading'), access: { admin: 'edit', logist: 'edit', store: 'edit' } },
    { id: 'deliveries', icon: 'route', label: () => L('Доставки', 'Жеткізу', 'Deliveries'), access: { admin: 'edit', logist: 'edit' } },
    { id: 'couriers', icon: 'users', label: () => L('Доставщики', 'Курьерлер', 'Couriers'), access: { admin: 'edit', logist: 'edit' } },
    { id: 'vehicles', icon: 'truck', label: () => L('Машины', 'Көліктер', 'Vans'), access: { admin: 'edit', logist: 'edit' } },
  ] },
  { label: () => L('Финансы', 'Қаржы', 'Finance'), pages: [
    { id: 'invoices', icon: 'file', label: () => L('Счета клиентов', 'Клиент шоттары', 'Client invoices'), access: { admin: 'edit', cashier: 'edit' } },
    { id: 'settlements', icon: 'coins', label: () => L('Расчёты с заводами', 'Зауыттармен есеп', 'Factory settlements'), access: { admin: 'edit', cashier: 'edit' } },
    { id: 'cash', icon: 'cash', label: () => L('Касса доставщиков', 'Курьерлер кассасы', 'Couriers’ cash'), access: { admin: 'edit', cashier: 'edit' } },
  ] },
  { label: () => L('Настройки', 'Баптаулар', 'Settings'), pages: [
    { id: 'staff', icon: 'shield', label: () => L('Сотрудники', 'Қызметкерлер', 'Staff'), access: { admin: 'edit' } },
    { id: 'directories', icon: 'database', label: () => L('Справочники', 'Анықтамалықтар', 'Directories'), access: { admin: 'edit' } },
    { id: 'settings', icon: 'settings', label: () => L('Общие настройки', 'Жалпы баптаулар', 'General'), access: { admin: 'edit' } },
  ] },
]

/** Who works in the panel. There is no sign-in yet: the demo switches the person above the page. */
export const me = (): Staff => staff().find(s => s.id === SM.S.adMe && !s.off) ?? staff().find(s => !s.off && s.roles.includes('admin'))!
export const meId = (): string => me().id
export const setMe = (id: string) => { SM.S.adMe = id; SM.save() }
const has = (r: AdminRole): boolean => me().roles.includes(r)
/** Name of the person who did something. Demo records keep a role: that is the demo person of the role. */
export const who = (by?: string): string => { const s = staffById(by) ?? staffById(STAFF0.find(x => x.roles[0] === by)?.id); return s ? SM.nm(s.name) : '' }
export const rolesText = (s: { roles: AdminRole[] }): string => ROLES.filter(r => s.roles.includes(r)).map(roleName).join(', ')
/** The warehouse the person is tied to, or ''. */
export const myWh = (): string => (has('admin') ? '' : me().wh ?? '')

const pages = () => GROUPS.flatMap(g => g.pages)
/** With several roles the widest access counts. */
const can = (id: PageId, need: ('edit' | 'view')[]): boolean => { const a = pages().find(p => p.id === id)?.access ?? {}; return me().roles.some(r => need.includes(a[r]!)) }
export const canSee = (id: PageId): boolean => can(id, ['edit', 'view'])
export const canEdit = (id: PageId): boolean => can(id, ['edit'])
/** Sauda's own income: only for those who work with money. */
export const seesIncome = (): boolean => has('admin') || has('cashier')
/** The first page the person can open. */
export const homePath = (): string => `/admin/${pages().find(p => canSee(p.id))!.id}`
