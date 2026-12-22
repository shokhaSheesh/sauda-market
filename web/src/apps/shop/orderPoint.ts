import { SM } from '../../sm'
import { districtOf } from '../../sm/directories'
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
