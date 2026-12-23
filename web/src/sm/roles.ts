import { SM } from './sm'

/* Roles of the admin panel: which pages a role opens and what it can do there. Edited in /admin/roles.
 * Names of the pages and of the system roles are in apps/admin/access.ts. */
export type Act = 'view' | 'create' | 'edit' | 'delete'
export const ACTS: Act[] = ['view', 'create', 'edit', 'delete']

/** What can be done on each page at all. An action that a page doesn't have gets no checkbox. */
const PAGE_ACTS = {
  overview: 'v', analytics: 'v', orders: 'ved', clients: 've', reviews: 've',
  products: 'vced', categories: 'vced', producers: 'vced',
  loyalty: 've', promos: 'vced', banners: 'vced', raffles: 'vced',
  agents: 'vce', visits: 'vced', plans: 've',
  supply: 'vce', receiving: 've', stock: 've', moves: 'v', inventory: 'vced', corrections: 'vc', picking: 've', returns: 've', warehouses: 'vce',
  loading: 've', deliveries: 've', couriers: 'vce', vehicles: 'vced',
  invoices: 'vcd', settlements: 'vcd', cash: 've',
  staff: 'vce', roles: 'vced', directories: 'vced', settings: 've',
}
export type PageId = keyof typeof PAGE_ACTS
export const PAGES = Object.keys(PAGE_ACTS) as PageId[]
export const actsOf = (p: PageId): Act[] => ACTS.filter(a => PAGE_ACTS[p].includes(a[0]))

/** Money that isn't a page of its own: `sales` = turnover in «Обзор», `income` = the cashback Sauda earns. */
export type Extra = 'sales' | 'income'
export const EXTRAS: Extra[] = ['sales', 'income']
export type Rights = Partial<Record<PageId, Act[]>>
/** System roles have no `name`: it is translated in access.ts. */
export type Role = { id: string; name?: string; pages: Rights; extra: Extra[] }

const rights = (full: PageId[], look: PageId[]): Rights => Object.fromEntries([...full.map(p => [p, actsOf(p)]), ...look.map(p => [p, ['view']])])
const GOODS: PageId[] = ['supply', 'receiving', 'stock', 'moves', 'inventory', 'corrections', 'picking', 'returns']
/** The roles every company starts with: they can't be deleted. The admin can always do everything. */
export const ROLES0: Role[] = [
  { id: 'admin', pages: rights(PAGES, []), extra: EXTRAS },
  { id: 'agents', pages: rights(['clients', 'agents', 'visits', 'plans'], ['overview', 'analytics', 'orders', 'promos']), extra: ['sales'] },
  { id: 'logist', pages: rights(['loading', 'deliveries', 'couriers', 'vehicles'], ['overview', 'orders', 'clients', ...GOODS, 'warehouses']), extra: [] },
  { id: 'store', pages: rights([...GOODS, 'loading'], ['orders', 'products', 'categories', 'producers', 'warehouses']), extra: [] },
  { id: 'cashier', pages: rights(['invoices', 'settlements', 'cash'], ['overview', 'analytics', 'orders', 'clients']), extra: EXTRAS },
]
export const isSystem = (id: string): boolean => ROLES0.some(r => r.id === id)
export const roles = (): Role[] => [...ROLES0.map(r => (r.id !== 'admin' && SM.S.roles[r.id]) || r), ...(Object.values(SM.S.roles) as Role[]).filter(r => !isSystem(r.id))]
export const roleById = (id?: string): Role | undefined => roles().find(r => r.id === id)

export const roleCan = (r: Role | undefined, p: PageId, a: Act): boolean => !!r?.pages[p]?.includes(a)
/** With several roles the widest access counts. */
export const anyCan = (ids: string[], p: PageId, a: Act, list: Role[] = roles()): boolean => list.some(r => ids.includes(r.id) && roleCan(r, p, a))
export const anyExtra = (ids: string[], x: Extra): boolean => roles().some(r => ids.includes(r.id) && r.extra.includes(x))

/** Pages that work with goods: only such roles are tied to a warehouse. */
const WH_PAGES: PageId[] = [...GOODS, 'loading', 'deliveries', 'couriers', 'vehicles']
export const worksInWh = (ids: string[]): boolean => !ids.includes('admin') && WH_PAGES.some(p => anyCan(ids, p, 'view'))
