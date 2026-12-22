import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { orderArea } from '../../shop/orderPoint'
import { adminRole } from '../access'
import { pickState } from '../picking/pickData'
import type { Cols } from '../ui/Excel'

export type Van = { id: string; plate: string; model: string; kg: number; cells: number; cool: boolean; areas: string[]; courier: string; repair?: boolean }
export const vans = (): Van[] => SM.vehicles()
export const vanById = (id: string): Van | undefined => vans().find(v => v.id === id)
export const courierName = (v: Van): string => { const c = SM.D.couriers.find((x: any) => x.id === v.courier); return c ? SM.nm(c.name) : '' }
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

/** Free = it has a courier and nothing left to deliver. Where the van stands isn't known: no app reports it. */
export type VanState = 'free' | 'load' | 'out' | 'none' | 'repair'
export const vanState = (v: Van): VanState => (onRoad(v).length ? 'out' : v.repair ? 'repair' : !v.courier ? 'none' : loaded(v).length ? 'load' : 'free')
export const VAN: Record<VanState, { t: () => string; cls: string }> = {
  free: { t: () => L('Свободна', 'Бос', 'Free'), cls: 'text-brand' },
  load: { t: () => L('Загружается', 'Тиелуде', 'Loading'), cls: 'text-[#A35A00]' },
  out: { t: () => L('В пути', 'Жолда', 'On the way'), cls: 'text-[#0A7EA0]' },
  none: { t: () => L('Нет доставщика', 'Курьер жоқ', 'No courier'), cls: 'text-[#D92D20]' },
  repair: { t: () => L('В ремонте', 'Жөндеуде', 'In repair'), cls: 'text-muted' },
}

/** Vans in Excel. */
export const vanCols = (): Cols<Van> => [
  [L('Машина', 'Көлік', 'Van'), v => v.plate], [L('Модель', 'Моделі', 'Model'), v => v.model], [L('Доставщик', 'Курьер', 'Courier'), courierName], [L('Районы', 'Аудандар', 'Districts'), areasText],
  [L('Холод', 'Салқындатқыш', 'Cooling'), v => v.cool ? L('есть', 'бар', 'yes') : L('нет', 'жоқ', 'no')], [L('Грузоподъёмность, кг', 'Жүк көтергіштігі, кг', 'Capacity, kg'), v => v.kg], [L('Загрузка, кг', 'Жүктеме, кг', 'Load, kg'), v => Math.round(kgIn(v))],
  [L('Ячеек', 'Ұяшық', 'Cells'), v => v.cells], [L('Занято ячеек', 'Бос емес ұяшық', 'Cells used'), v => loaded(v).length + onRoad(v).length], [L('Статус', 'Күйі', 'Status'), v => VAN[vanState(v)].t()]]

/* ---- loading ---- */
/** Picked orders that have no van yet, the oldest first. */
export const waiting = (): any[] => SM.orders().filter((o: any) => o.status === 'picking' && pickState(o) === 'done' && !SM.loadOf(o.id))
  .sort((a: any, b: any) => (a.date + a.time).localeCompare(b.date + b.time))
/** Milk, ice cream and frozen food travel in a cooled van. */
export const needsCold = (o: any): boolean => o.items.some((i: any) => { const p = SM.prod(i.pid); return p.chill || p.frozen })

const freeCell = (v: Van): number => {
  const used = [...loaded(v), ...onRoad(v)].map(cellNo)
  return Array.from({ length: v.cells }, (_, i) => i + 1).find(c => !used.includes(c)) ?? 0
}
/** Why the order can't go into the van, or ''. */
export function whyNot(v: Van, o: any): string {
  const st = vanState(v)
  if (st !== 'free' && st !== 'load') return VAN[st].t()
  if (!freeCell(v)) return L('Нет свободных ячеек', 'Бос ұяшық жоқ', 'No free cells')
  const over = kgIn(v) + SM.kgOfOrder(o) - v.kg
  return over > 0 ? `${L('Перегруз', 'Артық жүк', 'Overloaded by')} ${kgText(Math.ceil(over))}` : ''
}
const place = (o: any, v: Van) => { SM.S.load[o.id] = { veh: v.id, cell: freeCell(v), tm: SM.now() } }
const loadable = (o: any) => o?.status === 'picking' && pickState(o) === 'done'
/** Into a van, or from one van to another. */
export function putIn(id: string, vanId: string): boolean {
  const o = SM.order(id), v = vanById(vanId)
  if (!v || !loadable(o) || SM.loadOf(id)?.veh === vanId || whyNot(v, o)) return false
  place(o, v); SM.save()
  return true
}
export const takeOut = (id: string) => { if (loadable(SM.order(id))) { delete SM.S.load[id]; SM.save() } }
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
export function distribute(): { put: number; left: number } {
  const list = waiting().sort((a, b) => Number(needsCold(b)) - Number(needsCold(a)) || SM.kgOfOrder(b) - SM.kgOfOrder(a))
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
  if (v && vanState(v) === 'load') loaded(v).forEach(o => SM.setStatus(o.id, 'shipping', adminRole()))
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
export const canDelete = (v: Van): boolean => !SM.D.vehicles.some((x: any) => x.id === v.id) && !Object.values(SM.S.load as Record<string, { veh: string }>).some(l => l.veh === v.id)
export const deleteVan = (id: string) => { delete SM.S.vans[id]; SM.save() }
