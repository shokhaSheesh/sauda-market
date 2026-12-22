import { SM } from '../../sm'
import { L } from '../../sm/useSM'

/* Who sees what in the panel (docs/admin-structure.md, section 2). Only finished pages are listed here:
 * the sidebar, the routes and the redirects all read this table. */
export type AdminRole = 'admin' | 'agents' | 'logist' | 'store' | 'cashier'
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
export type PageId = 'orders' | 'clients' | 'agents' | 'visits' | 'plans' | 'supply' | 'receiving' | 'stock' | 'moves' | 'inventory' | 'corrections' | 'warehouses' | 'picking' | 'returns' | 'loading' | 'deliveries' | 'couriers' | 'vehicles' | 'cash' | 'products' | 'categories' | 'producers' | 'promos'
type Page = { id: PageId; icon: string; label: () => string; access: Access }

export const GROUPS: { label: () => string; pages: Page[] }[] = [
  { label: () => L('Продажи', 'Сатылым', 'Sales'), pages: [
    { id: 'orders', icon: 'receipt', label: () => L('Заказы', 'Тапсырыстар', 'Orders'), access: { admin: 'edit', agents: 'view', logist: 'view', store: 'view', cashier: 'view' } },
    { id: 'clients', icon: 'store', label: () => L('Клиенты', 'Клиенттер', 'Clients'), access: { admin: 'edit', agents: 'edit', logist: 'view', cashier: 'view' } },
    { id: 'promos', icon: 'percent', label: () => L('Акции', 'Акциялар', 'Promotions'), access: { admin: 'edit', agents: 'view' } },
  ] },
  { label: () => L('Каталог', 'Каталог', 'Catalogue'), pages: [
    { id: 'products', icon: 'tag', label: () => L('Товары', 'Тауарлар', 'Products'), access: { admin: 'edit', store: 'view' } },
    { id: 'categories', icon: 'grid', label: () => L('Категории', 'Санаттар', 'Categories'), access: { admin: 'edit', store: 'view' } },
    { id: 'producers', icon: 'layers', label: () => L('Производители', 'Өндірушілер', 'Producers'), access: { admin: 'edit', store: 'view' } },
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
    { id: 'cash', icon: 'cash', label: () => L('Касса доставщиков', 'Курьерлер кассасы', 'Couriers’ cash'), access: { admin: 'edit', cashier: 'edit' } },
  ] },
]

export const adminRole = (): AdminRole => (ROLES.includes(SM.S.adRole) ? SM.S.adRole : 'admin')
export const setAdminRole = (r: AdminRole) => { SM.S.adRole = r; SM.save() }

const pages = () => GROUPS.flatMap(g => g.pages)
export const canSee = (id: PageId): boolean => !!pages().find(p => p.id === id)?.access[adminRole()]
export const canEdit = (id: PageId): boolean => pages().find(p => p.id === id)?.access[adminRole()] === 'edit'
/** Sauda's own income: only for those who work with money. */
export const seesIncome = (): boolean => ['admin', 'cashier'].includes(adminRole())
/** The first page the role can open. */
export const homePath = (): string => `/admin/${pages().find(p => canSee(p.id))!.id}`
