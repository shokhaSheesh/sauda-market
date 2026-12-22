import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import type { Promo } from '../../sm/promos'
import { shortText } from './cart'

/** Shared cart / checkout helpers. One seller (Sauda, dist 'sm'), so one order per checkout. */

export const SELLER = 'sm'
export const TAB_H = 78 // tab bar height in px: the cart's sticky CTA sits right above it

export const addDays = (iso: string, n: number): string => SM.addDays(iso, n)

/** Delivery estimate: 2–3 days after the order (meeting 2026-12-18 [07:16]). e.g. «2–3 дня» · «18–19 дек». */
export function deliverySlot() {
  const a = SM.date(addDays(SM.TODAY, 2)), b = SM.date(addDays(SM.TODAY, 3))
  const [da, ma] = a.split(' '), [db, mb] = b.split(' ')
  return { days: L('2–3 дня', '2–3 күн', '2–3 days'), range: ma === mb ? `${da}–${db} ${mb}` : `${a} – ${b}` }
}

/** Cart lines of the seller with prices, totals and the minimum-order gap. */
export function cartSummary() {
  const g = SM.cart.byDist().find((x: any) => x.dist === SELLER) || { items: [], total: 0 }
  const min = SM.dist(SELLER).minOrder as number
  const units = g.items.reduce((t: number, i: any) => t + i.qty, 0)
  return { items: g.items as any[], total: g.total as number, min, lack: Math.max(0, min - g.total), units, short: g.items.some((i: any) => shortText(i.pid, i.qty)) as boolean }
}

/** N+1 promos that have something in the cart: counted within this one order. */
export type CartPromo = { pr: Promo; inCart: number; free: number; left: number }
export function cartPromos(): CartPromo[] {
  const items = SM.cart.items()
  return SM.n1Of(items).map((x: any) => {
    const inCart = items.filter((i: any) => x.pids.includes(i.pid)).reduce((t: number, i: any) => t + i.qty, 0)
    return { pr: SM.promo(x.id), inCart, free: Math.floor(inCart / x.target) * (x.free ?? 1), left: x.target - (inCart % x.target) }
  })
}

/** «позиция / позиции / позиций» */
export const linesWord = (n: number) => L(
  n % 10 === 1 && n % 100 !== 11 ? 'позиция' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'позиции' : 'позиций',
  'позиция', n === 1 ? 'item' : 'items')
