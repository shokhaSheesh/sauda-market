import { SM } from '../../sm'
import { districtOf } from '../../sm/directories'
import { MAIN, whOfArea } from '../../sm/warehouses'
import { allPoints, areaOf, type StorePoint } from './storePoint'

/* Where an order goes. The point is copied into the order (SM.S.to), so editing or deleting it later doesn't change past orders.
 * Checkout writes it, the admin can change it, the courier and the admin read it. */

/** Delivery points of any shop: our demo shop manages its own, others have the ones in the demo data or just their address. */
export function pointsOf(shopId: string): StorePoint[] {
  if (shopId === SM.D.me.shop) return allPoints()
  const s = SM.shop(shopId)
  return SM.D.points[shopId] ?? [{ id: shopId, ru: s.name, kk: s.name, en: s.name, addr: s.district, area: districtOf(shopId) }]
}

/** The order's delivery point; orders without a chosen one go to the shop's first point. */
export function toOf(o: any): StorePoint {
  return SM.S.to[o.id] ?? (o.point && pointsOf(o.shop).find(p => p.id === o.point))
    ?? (o.shop === SM.D.me.shop ? SM.D.me.points[0] : pointsOf(o.shop)[0])
}
export const setTo = (orderId: string, p: StorePoint) => { SM.S.to[orderId] = { ...p, area: areaOf(p) } }

/** Street address without the district, which is shown on its own. */
export const streetOf = (p: StorePoint): string => SM.nm(p.addr.replace(/^[^,]+ р-н,\s*/, ''))
export const orderArea = (o: any): string => areaOf(toOf(o))

/** Demo orders of past days were handled before there was a second warehouse. */
const PAST = new Set<string>((SM.D.orders as any[]).filter(o => o.date < SM.TODAY || !['new', 'erp'].includes(o.status)).map(o => o.id))
/** The warehouse that handles the order: by its district, and fixed once its goods are ordered from a factory. */
export const whOf = (o: any): string => SM.S.orderWh[o.id] ?? (PAST.has(o.id) ? MAIN : whOfArea(orderArea(o)))
