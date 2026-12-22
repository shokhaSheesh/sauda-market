import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { promoFits, promoHas, promoOn, promoResult, type Promo, type PromoType } from '../../../sm/promos'
import { promoItems, promoTerms } from '../../../sm/promoText'
import { forget } from '../catalog/cardForm'

export type PromoState = 'on' | 'soon' | 'done' | 'off'
export const PROMO_STATE: Record<PromoState, { t: () => string; cls: string }> = {
  on: { t: () => L('Идёт', 'Жүріп жатыр', 'Running'), cls: 'text-[#16803C]' },
  soon: { t: () => L('Запланирована', 'Жоспарланған', 'Planned'), cls: 'text-brand' },
  done: { t: () => L('Завершена', 'Аяқталды', 'Ended'), cls: 'text-muted' },
  off: { t: () => L('Выключена', 'Өшірулі', 'Switched off'), cls: 'text-muted' },
}
export const stateOf = (pr: Promo): PromoState => (pr.off ? 'off' : pr.till < SM.TODAY ? 'done' : pr.from > SM.TODAY ? 'soon' : 'on')
export const TYPES: PromoType[] = ['discount', 'bonus', 'nplus1', 'volume']
export const typeName = (t: PromoType): string => ({
  discount: L('Скидка', 'Жеңілдік', 'Discount'), bonus: L('Больше кешбека', 'Көбірек кешбэк', 'More cashback'),
  nplus1: L('Упаковки в подарок', 'Қаптама сыйлыққа', 'Free packs'), volume: L('Подарок за объём', 'Көлем үшін сыйлық', 'Gift for volume'),
})[t]
export const typeHint = (t: PromoType): string => ({
  discount: L('Цена ниже на процент', 'Баға пайызға төмен', 'A percent off the price'), bonus: L('Процент сверх уровня клиента', 'Клиент деңгейіне қосымша пайыз', 'A percent on top of the client’s tier'),
  nplus1: L('Например, 10 + 1 или 100 + 5 в одном заказе', 'Мысалы, бір тапсырыста 10 + 1 немесе 100 + 5', 'For example, 10 + 1 or 100 + 5 in one order'), volume: L('Подарок за закупки за весь срок акции', 'Акция мерзіміндегі сатып алу үшін сыйлық', 'A gift for purchases over the whole period'),
})[t]

export const allPromos = (): Promo[] => SM.D.promos
const RANK: Record<PromoState, number> = { on: 0, soon: 1, off: 2, done: 3 }
export const sorted = (): Promo[] => [...allPromos()].sort((a, b) => RANK[stateOf(a)] - RANK[stateOf(b)] || b.from.localeCompare(a.from))

const few = (l: string[]): string => (l.length > 2 ? `${l.slice(0, 2).join(', ')} +${l.length - 2}` : l.join(', '))
/** Goods and clients in words: «Coca-Cola», «Клиенты агента: Нурлан Абдиев». Records deleted later are left out. */
export const whatText = (pr: Promo, all = false): string => {
  if (pr.what === 'all') return L('Все товары', 'Барлық тауар', 'All products')
  const list: any[] = pr.what === 'cat' ? SM.D.cats : pr.what === 'brand' ? SM.D.brands : SM.D.products
  const l = list.filter(x => pr.of.includes(x.id)).map(x => (pr.what === 'cat' ? SM.tx(x) : pr.what === 'brand' ? x.name : SM.pname(x)) as string)
  return all ? l.join(', ') : few(l)
}
export const whoText = (pr: Promo, all = false): string => {
  if (pr.who === 'all') return L('Все клиенты', 'Барлық клиент', 'All clients')
  const l: string[] = pr.who === 'agent' ? SM.agents().filter((a: any) => pr.to.includes(a.id)).map((a: any) => SM.nm(a.name)) : SM.shops().filter((s: any) => pr.to.includes(s.id)).map((s: any) => SM.nm(s.name))
  return `${pr.who === 'agent' ? `${L('Клиенты агента', 'Агент клиенттері', 'Clients of')}: ` : ''}${all ? l.join(', ') : few(l)}`
}
export const factoriesOf = (pr: Promo): string[] => [...new Set(promoItems(pr).map(p => p.factory as string))]
export const givenText = (pr: Promo): string => {
  const { given } = promoResult(pr)
  return !given ? '' : pr.type === 'nplus1' ? `${SM.num(given)} ${L('уп.', 'қапт.', 'packs')}` : pr.type === 'volume' ? `${SM.num(given)} ${L('клиентам', 'клиентке', 'clients')}` : SM.money(given)
}
export const givenName = (t: PromoType): string => ({ discount: L('Сумма скидок', 'Жеңілдік сомасы', 'Discounts given'), bonus: L('Кешбек по акции', 'Акция кешбэгі', 'Cashback given'), nplus1: L('Подарков', 'Сыйлықтар', 'Free packs'), volume: L('Набрали на подарок', 'Сыйлыққа жеткендер', 'Reached the gift') })[t]

/** Other promotions of the same type for the same goods, clients and days. The largest percent wins; a pack counts in one «N+1» only. */
export const overlaps = (pr: Promo): Promo[] => pr.type === 'volume' || pr.off ? [] : allPromos().filter(x => x.id !== pr.id && x.type === pr.type && !x.off && x.from <= pr.till && pr.from <= x.till
  && promoItems(pr).some(p => promoHas(x, p)) && SM.shops().some((s: any) => promoFits(pr, s.id) && promoFits(x, s.id)))

export const blank = (): Promo => ({ id: '', type: 'discount', n: { ru: '', kk: '', en: '' }, d: { ru: '', kk: '', en: '' }, what: 'item', of: [], who: 'all', to: [], from: SM.TODAY, till: '' })
/** Orders already placed keep the prices and gifts they had. */
export function savePromo(pr: Promo): string {
  const me: string = SM.D.me.shop, seen = (x?: Promo) => !!x && promoOn(x) && promoFits(x, me), was = SM.promo(pr.id) as Promo | undefined
  const id = pr.id || 'pr' + Date.now().toString(36), rec: Promo = { ...pr, id }
  SM.S.promos[id] = rec
  if (seen(rec) && !seen(was)) SM.notify('shop', { ic: 'percent', go: ['promos', id], t: SM.TL(() => `${L('Новая акция', 'Жаңа акция', 'New promotion')}: ${SM.tx(rec.n)}`), d: SM.TL(() => promoTerms(rec)) })
  SM.save()
  return id
}
/** A promotion that worked in orders stays for the history; it can be switched off. */
export const canDrop = (pr: Promo): boolean => !!pr.id && !SM.orders().some((o: any) => o.items.some((i: any) => [i.promo, i.bpr, i.gift].includes(pr.id))) && !(pr.type === 'volume' && promoResult(pr).orders)
export const dropPromo = (id: string) => { forget('promos', 'promos', id); SM.save() }
