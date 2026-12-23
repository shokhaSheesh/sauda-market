import { SM } from './sm'
import type { T3 } from './catalog'
import { promoFits, promoOn, type Promo } from './promos'
import { raffle, raffleState } from './raffles'

/* Banners of the client's home page (/admin/banners): finished pictures, one for each language. The whole list with its order is kept in SM.S.bannerList once it is changed. */
export type BannerTo = 'promo' | 'raffle' | 'cat' | 'item'
export type Banner = {
  id: string
  /** picture for each language; its texts and buttons are drawn on it */
  img: T3
  /** what a tap opens: one promotion or draw, one or several categories or products */
  kind: BannerTo; to: string[]
  from: string; till: string; off?: boolean
}
export type BannerState = 'on' | 'soon' | 'done' | 'off' | 'gone'
/** Size to ask the designer for: three times the size on the phone. */
export const BANNER_W = 1074, BANNER_H = 468

const img = (name: string): T3 => ({ ru: `/banners/${name}-ru.webp`, kk: `/banners/${name}-kk.webp`, en: `/banners/${name}-en.webp` })
const BANNERS0: Banner[] = [
  { id: 'bn1', img: img('cola'), kind: 'promo', to: ['pr1'], from: '2026-12-16', till: '2026-12-31' },
  { id: 'bn2', img: img('rakhat'), kind: 'promo', to: ['pr4'], from: '2026-12-16', till: '2026-12-31' },
  { id: 'bn3', img: img('hajj'), kind: 'promo', to: ['pr2'], from: '2026-12-01', till: '2027-01-12' },
  { id: 'bn4', img: img('iphone'), kind: 'raffle', to: ['r1'], from: '2026-12-01', till: '2026-12-30' },
]
export const banners = (): Banner[] => SM.S.bannerList ?? BANNERS0

/** Whether something it opens still works. */
const alive = (b: Banner): boolean => b.to.some(id => {
  if (b.kind === 'promo') { const pr = SM.promo(id) as Promo | undefined; return !!pr && promoOn(pr) }
  if (b.kind === 'raffle') { const r = raffle(id); return !!r && raffleState(r) === 'live' }
  return bannerGoods({ ...b, to: [id] }).length > 0
})
export const bannerState = (b: Banner): BannerState => (b.off ? 'off' : b.till < SM.TODAY ? 'done' : b.from > SM.TODAY ? 'soon' : alive(b) ? 'on' : 'gone')
/** What the shop sees now. A promotion's banner is only for the clients of that promotion. */
export const bannersFor = (shop: string = SM.D.me.shop): Banner[] => banners().filter(b => bannerState(b) === 'on' && (b.kind !== 'promo' || promoFits(SM.promo(b.to[0]), shop)))
/** Products on sale behind a banner of categories or products. */
export const bannerGoods = (b: Banner): any[] => SM.D.products.filter((p: any) => b.to.includes(b.kind === 'cat' ? p.cat : p.id) && !SM.hiddenBy(p) && SM.inStock(p))
/** /shop/<path> it opens; several categories or products open as one list. */
export const bannerPath = (b: Banner): string => (b.kind === 'promo' ? `promos/${b.to[0]}` : b.kind === 'raffle' ? `loyalty?raffle=${b.to[0]}` : b.to.length > 1 ? `banner/${b.id}` : `${b.kind === 'cat' ? 'catalog' : 'product'}/${b.to[0]}`)
/** Names of what it opens. Records deleted later are left out. */
export const bannerNames = (b: Banner): string[] => b.to.map(id => {
  if (b.kind === 'raffle') return SM.tx(raffle(id)?.t)
  if (b.kind === 'promo') return SM.tx(SM.promo(id)?.n)
  if (b.kind === 'cat') { const c = SM.cat(id); return c ? SM.tx(c) : '' }
  const p = SM.prod(id)
  return p ? SM.pname(p) : ''
}).filter(Boolean)

/* ---- views and taps, counted in the client app ---- */
export type Stat = { v: number; c: number }
export const bannerStat = (id: string): Stat => SM.S.adStat[id] ?? { v: 0, c: 0 }
export function countBanner(id: string, k: keyof Stat) {
  const s = bannerStat(id)
  SM.S.adStat[id] = { ...s, [k]: s[k] + 1 }
  SM.persist()
}
