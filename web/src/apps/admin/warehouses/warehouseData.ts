import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { whById, whs, type Warehouse } from '../../../sm/warehouses'
import { staff } from '../../../sm/staff'
import { whOf } from '../../shop/orderPoint'
import { vans, whOfVan } from '../delivery/loadData'
import { stock, giveCells, homeZone, zones } from '../stock/stockData'
import { allPOs, whOfPO } from '../supply/supplyData'

export const areaNames = (w: Warehouse): string => w.areas.map(a => dirLabel('districts', a)).join(', ')
export const cellCount = (w: { racks: number; shelves: number }): number => zones().length * w.racks * w.shelves
export const vansOf = (id: string): number => vans().filter(v => whOfVan(v) === id).length
export const goodsIn = (id: string): number => stock(id).filter(r => r.hand > 0).length

/** Smallest layout that still holds every product: [racks, shelves] in use, or the number of cells a new warehouse needs in a zone. */
export function usedLayout(id: string): [number, number] {
  const cells = SM.D.products.map((p: any) => SM.cellOf(p.id, id)).filter(Boolean) as string[]
  return [Math.max(0, ...cells.map(c => +c.split('-')[1])), Math.max(0, ...cells.map(c => +c.split('-')[2]))]
}
export const biggestZone = (): number => Math.max(...zones().map(([z]) => SM.D.products.filter((p: any) => homeZone(p) === z).length))

/** Why the warehouse can't be closed, or ''. */
export function whyOpen(id: string): string {
  if (whById(id).areas.length) return L('Сначала передайте районы другому складу', 'Алдымен аудандарды басқа қоймаға беріңіз', 'Give its districts to another warehouse first')
  if (SM.orders().some((o: any) => ['new', 'erp', 'picking', 'shipping'].includes(o.status) && whOf(o) === id) || allPOs().some(p => whOfPO(p) === id && !p.recv?.done))
    return L('Есть незавершённые заказы или поставки', 'Аяқталмаған тапсырыстар немесе жеткізілімдер бар', 'There are unfinished orders or deliveries')
  if (goodsIn(id)) return L('На складе ещё есть товар', 'Қоймада тауар бар', 'There are still goods in it')
  if (staff().some(s => !s.off && s.wh === id)) return L('К складу привязаны сотрудники', 'Қоймаға қызметкерлер бекітілген', 'Staff are still assigned to it')
  return vansOf(id) ? L('К складу привязаны машины', 'Қоймаға көліктер бекітілген', 'Vans are still assigned to it') : ''
}

/** A district has one warehouse: choosing it here takes it from the other. A new warehouse gets a cell for every product. */
export function saveWh(w: Omit<Warehouse, 'id'> & { id?: string }): string {
  const id = w.id ?? 'w' + (Math.max(...whs().map(x => +x.id.slice(1))) + 1)
  for (const x of whs()) if (x.id !== id && x.areas.some(a => w.areas.includes(a))) SM.S.whs[x.id] = { ...x, areas: x.areas.filter(a => !w.areas.includes(a)) }
  SM.S.whs[id] = { ...w, id }
  if (!w.id) giveCells({ ...w, id }, SM.D.products)
  SM.save()
  return id
}
