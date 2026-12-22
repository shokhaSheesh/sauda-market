import { SM } from '.'
import { L } from './useSM'
import { bonusFor, promoHas, promosFor, type Promo } from './promos'

/** Texts and lists of promotions shared by the client app and the admin panel. */
const pc = (n: number) => `${String(n).replace('.', L(',', ',', '.'))}%`
const packs = (n: number): string => `${SM.num(n)} ${L(n % 10 === 1 && n % 100 !== 11 ? 'упаковка' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'упаковки' : 'упаковок', 'қаптама', n === 1 ? 'pack' : 'packs')}`
export const goalText = (pr: Promo, n: number): string => (pr.unit === 'money' ? SM.money(n) : packs(n))
/** «−7%», «+2% кешбеком», «10 + 1 в подарок», «100 упаковок → Путёвка в хадж» */
export const promoTerms = (pr: Promo): string => ({
  discount: () => `−${pc(pr.pct!)}`,
  bonus: () => `+${pc(pr.pct!)} ${L('кешбеком', 'кешбэк', 'cashback')}`,
  nplus1: () => `${pr.target} + ${pr.free ?? 1} ${L('в подарок', 'сыйлыққа', 'free')}`,
  volume: () => `${goalText(pr, pr.target!)} → ${SM.tx(pr.gift)}`,
})[pr.type]()
export const PROMO_ICON: Record<Promo['type'], string> = { discount: 'percent', bonus: 'coins', nplus1: 'gift', volume: 'award' }
export const promoItems = (pr: Promo): any[] => SM.D.products.filter((p: any) => promoHas(pr, p))

/** Promotions that work for this product now: of two discounts or bonuses only the larger one counts. */
export function promosOf(p: any): Promo[] {
  const off = SM.bestOffer(p).promo, bon = bonusFor(p)?.id, n1: string | undefined = SM.n1Of([{ pid: p.id, qty: 1 }])[0]?.id
  return promosFor().filter(pr => promoHas(pr, p) && (pr.type === 'volume' || [off, bon, n1].includes(pr.id)))
}
