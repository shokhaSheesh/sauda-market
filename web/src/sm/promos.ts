import { SM } from './sm'
import type { T3 } from './catalog'

/* Promotions (akcii). The admin creates them in /admin/promos; the changes are kept in SM.S.promos like the rest of the catalogue.
 * All three apps take prices from SM.offer / SM.bestOffer, so a discount is the same everywhere.
 * An order keeps what it was placed with: line.base (price before the discount), line.promo, line.bp (extra cashback, %), line.bpr, and order.n1. */
export type PromoType = 'discount' | 'bonus' | 'nplus1' | 'volume'
export type Promo = {
  id: string; type: PromoType; n: T3; d: T3
  /** discount and bonus */
  pct?: number
  /** nplus1: packs in one order; volume: packs or tenge over the whole period */
  target?: number
  /** nplus1: packs given for every `target` bought, 1 when missing */
  free?: number
  unit?: 'pack' | 'money'; gift?: T3
  what: 'all' | 'cat' | 'brand' | 'item'; of: string[]
  who: 'all' | 'agent' | 'shop'; to: string[]
  from: string; till: string; off?: boolean
}
type LineIn = { pid: string; qty: number }
type N1 = { id: string; target: number; free?: number; pids: string[] }

const D = SM.D, ME = (): string => D.me.shop
const prodOf = (p: any) => (typeof p === 'string' ? SM.prod(p) : p)

/** One client belongs to one agent: the one chosen in the admin panel, else whoever activated it or is signing it up. */
SM.ownerOf = (id: string): string | null =>
  SM.S.clients[id]?.agent ?? SM.S.onbBy[id] ?? D.activatedBy[id]?.agent ?? SM.shop(id)?.agent ?? (SM.shop(id)?.lead ? D.agentMe : null)

export const promoHas = (pr: Promo, p: any): boolean => !!p && (pr.what === 'all' || pr.of.includes(pr.what === 'cat' ? p.cat : pr.what === 'brand' ? p.brand : p.id))
export const promoOn = (pr: Promo, date: string = SM.TODAY): boolean => !pr.off && pr.from <= date && date <= pr.till
export const promoFits = (pr: Promo, shop: string, agent: string | null = SM.ownerOf(shop)): boolean => pr.who === 'all' || pr.to.includes(pr.who === 'shop' ? shop : agent ?? '')
/** What the shop can use on that day. */
export const promosFor = (shop: string = ME(), date: string = SM.TODAY): Promo[] => { const a = SM.ownerOf(shop); return (D.promos as Promo[]).filter(pr => promoOn(pr, date) && promoFits(pr, shop, a)) }

/** Discounts don't add up: the largest one works. The same for bonuses. */
const best = (list: Promo[], type: PromoType, p: any): Promo | undefined => list.filter(x => x.type === type && promoHas(x, p)).sort((a, b) => b.pct! - a.pct!)[0]
const cut = (price: number, pct: number) => Math.round(price * (100 - pct) / 100)

/** Price for this shop: `old` and `promo` are there only while a discount works. */
SM.offer = (p0: any, dist: string, shop: string = ME()) => {
  const p = prodOf(p0), o = p.offers.find((x: any) => x.dist === dist), pr = o && best(promosFor(shop), 'discount', p)
  return o && (pr ? { ...o, price: cut(o.price, pr.pct!), old: o.price, promo: pr.id } : { ...o, old: null })
}
SM.bestOffer = (p0: any, shop?: string) => { const p = prodOf(p0); return SM.offer(p, p.offers[0].dist, shop) }
/** Extra cashback for the product, on top of the tier's percent. */
export const bonusFor = (p: any, shop: string = ME()): Promo | undefined => best(promosFor(shop), 'bonus', p)

const linesBy = (list: Promo[], items: LineIn[]) => items.map(({ pid, qty }) => {
  const p = SM.prod(pid), base: number = p.offers[0].price, off = best(list, 'discount', p), bon = best(list, 'bonus', p)
  return { pid, qty, price: off ? cut(base, off.pct!) : base, ...(off ? { base, promo: off.id } : {}), ...(bon ? { bp: bon.pct, bpr: bon.id } : {}) }
})
/** Every product counts in one «N+1» promotion only, the one that is reached first. */
const n1By = (list: Promo[], items: LineIn[]): N1[] => {
  const left = new Set(items.map(i => i.pid)), res: N1[] = []
  for (const pr of list.filter(x => x.type === 'nplus1').sort((a, b) => a.target! - b.target!)) {
    const pids = [...left].filter(id => promoHas(pr, SM.prod(id)))
    if (pids.length) { res.push({ id: pr.id, target: pr.target!, free: pr.free ?? 1, pids }); pids.forEach(x => left.delete(x)) }
  }
  return res
}
SM.priceLines = (items: LineIn[], shop: string) => linesBy(promosFor(shop), items)
SM.n1Of = (items: LineIn[], shop: string = ME()): N1[] => n1By(promosFor(shop), items)
/** Free packs of an order: the cheapest of the products that count. */
SM.giftsOf = (lines: any[], n1: N1[]) => n1.flatMap(x => {
  const mine = lines.filter(l => !l.gift && l.qty > 0 && x.pids.includes(l.pid)), free = Math.floor(mine.reduce((t, l) => t + l.qty, 0) / x.target) * (x.free ?? 1)
  return free ? [{ pid: mine.sort((a, b) => a.price - b.price)[0].pid, qty: free, price: 0, gift: x.id }] : []
})
/** Cashback from «bonus» promotions, for order or cart lines. */
SM.promoBonus = (lines: any[]): number => lines.reduce((t, i) => t + (i.gift ? 0 : Math.round(i.qty * i.price * (i.bp || 0) / 100)), 0)
/** Cashback the cart will bring: the tier's percent and the promotions. */
SM.cartEarn = (items: LineIn[], shop: string = ME()): number => {
  const l = SM.priceLines(items, shop)
  return Math.round(l.reduce((t: number, i: any) => t + i.qty * i.price, 0) * SM.level(shop).earn / 100) + SM.promoBonus(l)
}

const inPromo = (o: any, pr: Promo) => o.status !== 'cancelled' && o.date >= pr.from && o.date <= pr.till
const countIn = (o: any, pr: Promo): number => o.items.reduce((t: number, i: any) => t + (i.gift || !promoHas(pr, SM.prod(i.pid)) ? 0 : pr.unit === 'money' ? i.qty * i.price : i.qty), 0)
/** «Gift for volume»: what the shop has bought during the promotion. */
export const promoProgress = (pr: Promo, shop: string = ME()): number => SM.orders().filter((o: any) => o.shop === shop && inPromo(o, pr)).reduce((t: number, o: any) => t + countIn(o, pr), 0)

export type PromoResult = { orders: number; shops: number; given: number }
/** Counted from real orders. `given`: tenge of discount or bonus, free packs, or shops that reached the goal. */
export function promoResult(pr: Promo): PromoResult {
  const volume = pr.type === 'volume', shops = new Map<string, number>()
  let orders = 0, given = 0
  for (const o of SM.orders()) {
    if (o.status === 'cancelled') continue
    const mine = volume ? [] : o.items.filter((i: any) => (pr.type === 'discount' ? i.promo : pr.type === 'bonus' ? i.bpr : i.gift) === pr.id), n = volume && inPromo(o, pr) && promoFits(pr, o.shop) ? countIn(o, pr) : 0
    if (!mine.length && !n) continue
    orders++; shops.set(o.shop, (shops.get(o.shop) ?? 0) + n)
    given += pr.type === 'discount' ? mine.reduce((t: number, i: any) => t + (i.base - i.price) * i.qty, 0) : pr.type === 'bonus' ? SM.promoBonus(mine) : mine.reduce((t: number, i: any) => t + i.qty, 0)
  }
  if (volume) given = [...shops.values()].filter(n => n >= pr.target!).length
  return { orders, shops: shops.size, given }
}

/* Today's demo orders were placed with the demo promotions, like the ones made in the app. */
for (const o of D.orders) if (o.date === SM.TODAY) {
  const list = (D.promos0 as Promo[]).filter(pr => promoOn(pr) && promoFits(pr, o.shop, D.activatedBy[o.shop]?.agent ?? null)), items = linesBy(list, o.items), n1 = n1By(list, items)
  Object.assign(o, { items: [...items, ...SM.giftsOf(items, n1)], n1, total: items.reduce((t, i) => t + i.qty * i.price, 0) })
}
