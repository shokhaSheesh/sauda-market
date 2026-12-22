import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { MAIN, whName } from '../../../sm/warehouses'
import { orderArea, whOf } from '../../shop/orderPoint'
import { adminRole } from '../access'
import { pickState } from '../picking/pickData'
import { stillInVan } from '../picking/pickState'
import type { Cols } from '../ui/Excel'

export type Van = { wh?: string; id: string; plate: string; model: string; kg: number; cells: number; cool: boolean; areas: string[]; courier: string; repair?: boolean }
export const vans = (): Van[] => SM.vehicles()
/** The warehouse the van loads at. */
export const whOfVan = (v: Van): string => v.wh ?? MAIN
export const vanById = (id: string): Van | undefined => vans().find(v => v.id === id)
export const courierName = (v: Van): string => { const c = SM.couriers().find((x: any) => x.id === v.courier); return c ? SM.nm(c.name) : '' }
export const areasText = (v: Van): string => v.areas.map(a => dirLabel('districts', a)).join(', ')

/* ---- what is in a van ---- */
const inVan = (v: Van): any[] => SM.vehOrders(v.id)
export const cellNo = (o: any): number => SM.loadOf(o.id).cell
const byCell = (a: any, b: any) => cellNo(a) - cellNo(b)
/** Put in the van but not sent yet. */
export const loaded = (v: Van): any[] => inVan(v).filter(o => o.status === 'picking').sort(byCell)
export const onRoad = (v: Van): any[] => inVan(v).filter(o => o.status === 'shipping').sort(byCell)
export const delivered = (v: Van): any[] => inVan(v).filter(o => o.status === 'delivered').sort(byCell)
export const kgIn = (v: Van): number => [...loaded(v), ...onRoad(v)].reduce((t, o) => t + SM.kgOfOrder(o), 0)
export const kgText = (n: number): string => `${SM.num(Math.round(n))} ${L('кг', 'кг', 'kg')}`

/** A van that left is «Возвращается» until the courier (or the warehouse) confirms that it is back. */
export type VanState = 'free' | 'load' | 'out' | 'back' | 'none' | 'repair'
export const vanState = (v: Van): VanState => {
  const t = SM.tripOf(v.id)
  return onRoad(v).length ? 'out' : t && !t.back ? 'back' : v.repair ? 'repair' : !v.courier ? 'none' : loaded(v).length ? 'load' : 'free'
}
/** Not at the warehouse: its courier and condition can't be changed. */
export const away = (v: Van): boolean => ['out', 'back'].includes(vanState(v))
export const VAN: Record<VanState, { t: () => string; cls: string }> = {
  free: { t: () => L('На складе', 'Қоймада', 'At the warehouse'), cls: 'text-brand' },
  load: { t: () => L('Загружается', 'Тиелуде', 'Loading'), cls: 'text-[#A35A00]' },
  out: { t: () => L('В пути', 'Жолда', 'On the way'), cls: 'text-[#0A7EA0]' },
  back: { t: () => L('Возвращается', 'Қайтып келеді', 'Coming back'), cls: 'text-[#0A7EA0]' },
  none: { t: () => L('Нет доставщика', 'Курьер жоқ', 'No courier'), cls: 'text-[#D92D20]' },
  repair: { t: () => L('В ремонте', 'Жөндеуде', 'In repair'), cls: 'text-muted' },
}

/** Vans in Excel. */
export const vanCols = (): Cols<Van> => [
  [L('Машина', 'Көлік', 'Van'), v => v.plate], [L('Модель', 'Моделі', 'Model'), v => v.model], [L('Склад', 'Қойма', 'Warehouse'), v => whName(whOfVan(v))], [L('Доставщик', 'Курьер', 'Courier'), courierName], [L('Районы', 'Аудандар', 'Districts'), areasText],
  [L('Холод', 'Салқындатқыш', 'Cooling'), v => v.cool ? L('есть', 'бар', 'yes') : L('нет', 'жоқ', 'no')], [L('Грузоподъёмность, кг', 'Жүк көтергіштігі, кг', 'Capacity, kg'), v => v.kg], [L('Загрузка, кг', 'Жүктеме, кг', 'Load, kg'), v => Math.round(kgIn(v))],
  [L('Ячеек', 'Ұяшық', 'Cells'), v => v.cells], [L('Занято ячеек', 'Бос емес ұяшық', 'Cells used'), v => loaded(v).length + onRoad(v).length], [L('Статус', 'Күйі', 'Status'), v => VAN[vanState(v)].t()]]

/* ---- loading ---- */
/** Picked orders that have no van yet, the oldest first. */
export const waiting = (): any[] => SM.orders().filter((o: any) => o.status === 'picking' && pickState(o) === 'done' && !SM.loadOf(o.id) && !stillInVan(o))
  .sort((a: any, b: any) => (a.date + a.time).localeCompare(b.date + b.time))
/** Milk, ice cream and frozen food travel in a cooled van. */
export const needsCold = (o: any): boolean => o.items.some((i: any) => { const p = SM.prod(i.pid); return p.store !== 'dry' })

const freeCell = (v: Van): number => {
  const used = [...loaded(v), ...onRoad(v)].map(cellNo)
  return Array.from({ length: v.cells }, (_, i) => i + 1).find(c => !used.includes(c)) ?? 0
}
/** Why the order can't go into the van, or ''. */
export function whyNot(v: Van, o: any): string {
  const st = vanState(v)
  if (st !== 'free' && st !== 'load') return VAN[st].t()
  if (whOfVan(v) !== whOf(o)) return `${L('Другой склад', 'Басқа қойма', 'Another warehouse')}: ${whName(whOfVan(v))}`
  if (!freeCell(v)) return L('Нет свободных ячеек', 'Бос ұяшық жоқ', 'No free cells')
  const over = kgIn(v) + SM.kgOfOrder(o) - v.kg
  return over > 0 ? `${L('Перегруз', 'Артық жүк', 'Overloaded by')} ${kgText(Math.ceil(over))}` : ''
}
const place = (o: any, v: Van) => { SM.S.load[o.id] = { veh: v.id, cell: freeCell(v), tm: SM.now() } }
const loadable = (o: any) => o?.status === 'picking' && pickState(o) === 'done' && !stillInVan(o)
/** Into a van, or from one van to another. */
export function putIn(id: string, vanId: string): boolean {
  const o = SM.order(id), v = vanById(vanId)
  if (!v || !loadable(o) || SM.loadOf(id)?.veh === vanId || whyNot(v, o)) return false
  place(o, v); SM.save()
  return true
}
export const takeOut = (id: string) => { if (loadable(SM.order(id))) { SM.S.load[id] = null; SM.save() } }
/** Another cell of the same van; if it is taken, the two orders swap. */
export function setCell(id: string, cell: number) {
  const l = SM.S.load[id], v = l && vanById(l.veh)
  if (!v || !loadable(SM.order(id)) || cell < 1 || cell > v.cells) return
  const other = loaded(v).find(o => o.id !== id && cellNo(o) === cell)
  if (other) SM.S.load[other.id] = { ...SM.S.load[other.id], cell: l.cell }
  SM.S.load[id] = { ...l, cell }
  SM.save()
}
/** Every waiting order goes to a van of its district that has room; cold goods only to a cooled one. The least loaded van first. */
export function distribute(wh = ''): { put: number; left: number } {
  const list = waiting().filter(o => !wh || whOf(o) === wh).sort((a, b) => Number(needsCold(b)) - Number(needsCold(a)) || SM.kgOfOrder(b) - SM.kgOfOrder(a))
  let put = 0
  for (const o of list) {
    const v = vans().filter(x => x.areas.includes(orderArea(o)) && (x.cool || !needsCold(o)) && !whyNot(x, o)).sort((a, b) => kgIn(a) / a.kg - kgIn(b) / b.kg)[0]
    if (v) { place(o, v); put++ }
  }
  SM.save()
  return { put, left: list.length - put }
}
/** The van leaves: its orders become «В пути», the courier sees them and the clients are notified. */
export function sendVan(id: string) {
  const v = vanById(id)
  if (!v || vanState(v) !== 'load') return
  const out: string = SM.now(), list = loaded(v)
  SM.S.trips[id] = { out }
  // the order remembers its courier: the van may get another one later
  for (const o of list) SM.S.load[o.id] = { ...SM.S.load[o.id], courier: v.courier, out }
  list.forEach(o => SM.setStatus(o.id, 'shipping', adminRole()))
}

/* ---- the list of vans ---- */
const plain = (p: string) => p.replace(/\s/g, '').toUpperCase()
export const plateTaken = (plate: string, id?: string): boolean => vans().some(v => v.id !== id && plain(v.plate) === plain(plate))
/** The van a courier drives now. */
export const vanOfCourier = (c: string): Van | undefined => vans().find(v => v.courier === c)
export function saveVan(v: Omit<Van, 'id'> & { id?: string }): string {
  const id = v.id ?? 'v' + Date.now()
  const old = v.courier ? vanOfCourier(v.courier) : undefined
  if (old && old.id !== id) SM.S.vans[old.id] = { ...old, courier: '' } // one courier drives one van
  SM.S.vans[id] = { ...v, id }
  SM.save()
  return id
}
/** Only a van added by mistake: it never carried an order. */
export const canDelete = (v: Van): boolean => !SM.D.vehicles.some((x: any) => x.id === v.id) && !Object.values(SM.S.load as Record<string, { veh: string } | null>).some(l => l?.veh === v.id)
export const deleteVan = (id: string) => { delete SM.S.vans[id]; SM.save() }
