import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import type { CbEx, Rate, T3 } from '../../../sm/catalog'
import { allPOs, sumOfLines } from '../supply/supplyData'
import { forget } from './cardForm'

/* Lists and small forms of the catalogue. Changes are kept in SM.S (see sm/catalog.ts). */
export type Cat = T3 & { id: string; ic: string; zone: string; ord?: number; off?: boolean; photo?: string }
export type Brand = { id: string; name: string; dist: string; color: string; off?: boolean }
export type Producer = {
  id: string; name: string; legal: string; bin: string; city: string; plant: string; manager: string; phone: string; cb: number; ex?: CbEx[]; cutoff: string
  rates?: Rate[]; contract?: string; contractDate?: string; off?: boolean
}
export const cats = (): Cat[] => SM.D.cats
export const brands = (): Brand[] => SM.D.brands
export const producers = (): Producer[] => SM.D.factories
const put = (key: string, id: string, r: object) => { SM.S[key][id] = r; SM.save(); return id }

export type SaleState = 'sale' | 'none' | 'hidden'
export const SALE: Record<SaleState, { t: () => string; cls: string }> = {
  sale: { t: () => L('В продаже', 'Сатылымда', 'On sale'), cls: 'text-[#16803C]' },
  none: { t: () => L('Нет в наличии', 'Қолда жоқ', 'Out of stock'), cls: 'text-[#A35A00]' },
  hidden: { t: () => L('Скрыт', 'Жасырын', 'Hidden'), cls: 'text-muted' },
}
export const skuState = (p: any): SaleState => (SM.hiddenBy(p) ? 'hidden' : SM.inStock(p) ? 'sale' : 'none')
export const hiddenText = (p: any): string => ({
  '': '', self: '', cat: L('категория скрыта', 'санаты жасырын', 'the category is hidden'), brand: L('бренд скрыт', 'бренді жасырын', 'the brand is hidden'), fac: L('производитель на паузе', 'өндіруші кідірісте', 'the producer is paused'),
})[SM.hiddenBy(p) as '' | 'self' | 'cat' | 'brand' | 'fac']

/** A list row: a card with its variations, or a single product. */
export type CardRow = { id: string; n: T3; skus: any[]; p: any; many: boolean; st: SaleState }
export function cardRows(): CardRow[] {
  const by = new Map<string, any[]>()
  for (const p of SM.D.products) { const k = p.gid ?? p.id; by.set(k, [...(by.get(k) ?? []), p]) }
  return [...by].map(([id, skus]) => {
    const card = SM.card(id), st = skus.map(skuState)
    if (card) { const at = (p: any) => card.axes.map((a: any) => String(a.vals.findIndex((v: any) => v.id === p.vals[a.id])).padStart(3, '0')).join(); skus = [...skus].sort((a, b) => at(a).localeCompare(at(b))) }
    return { id, n: card?.n ?? skus[0].n, skus, p: skus[0], many: !!card, st: st.includes('sale') ? 'sale' : st.includes('none') ? 'none' : 'hidden' }
  })
}
export const priceRange = (skus: any[]): string => { const p = skus.map(x => x.offers[0].price as number), a = Math.min(...p), b = Math.max(...p); return a === b ? SM.money(a) : `${SM.num(a)} – ${SM.money(b)}` }
export const productsOf = (k: 'cat' | 'brand' | 'factory', id: string): any[] => SM.D.products.filter((p: any) => p[k] === id)

/* ---- categories ---- */
export const saveCat = (c: Omit<Cat, 'id' | 'ic'> & { id?: string }): string => { const id = c.id ?? 'c' + Date.now(); return put('cats', id, { ic: 'box', ord: cats().length, ...SM.cat(id), ...c, id }) }
/** Moves the category one place; the client sees the same order. */
export function moveCat(id: string, step: 1 | -1) {
  const l = [...cats()], i = l.findIndex(c => c.id === id), j = i + step
  if (!l[j]) return
  ;[l[i], l[j]] = [l[j], l[i]]
  l.forEach((c, k) => { SM.S.cats[c.id] = { ...c, ord: k } })
  SM.save()
}
export const deleteCat = (id: string) => { forget('cats', 'cats', id); SM.save() }

/* ---- brands ---- */
export const saveBrand = (b: Omit<Brand, 'id' | 'color'> & { id?: string }): string => { const id = b.id ?? 'b' + Date.now(); return put('brands', id, { color: '#5B6472', ...SM.brand(id), ...b, id }) }
export const deleteBrand = (id: string) => { forget('brands', 'brands', id); SM.save() }

/* ---- producers ---- */
export const tomorrow = (): string => SM.addDays(SM.TODAY, 1)
export const rateNow = (f: Producer): number => SM.cbAt(f, SM.TODAY)
/** The newest rate, also when it starts tomorrow. */
export const rateNext = (f: Producer): number => SM.cbAt(f, tomorrow())
export const exNow = (f: Producer): CbEx[] => SM.rateAt(f, SM.TODAY).ex
export const exNext = (f: Producer): CbEx[] => SM.rateAt(f, tomorrow()).ex
export const exKey = (l: CbEx[]): string => l.map(x => `${x.k}:${x.id}:${x.cb}`).sort().join()
/** Name of a category, a card or a single product. */
export const exName = (x: CbEx): string => { const n = x.k === 'cat' ? SM.D.cats.find((c: Cat) => c.id === x.id) : SM.card(x.id)?.n ?? SM.D.products.find((p: any) => p.id === x.id)?.n; return n ? SM.tx(n) : '' }
/** A new cashback rate starts tomorrow, so the income from past orders doesn't change. */
export function saveProducer(f: Omit<Producer, 'id' | 'rates'> & { id?: string }): string {
  const old: Producer | undefined = f.id ? SM.fac(f.id) : undefined, id = f.id ?? `d${Math.max(0, ...[...producers().map(x => x.id), ...allPOs().map(p => p.f)].map(x => Number(x.slice(1)) || 0)) + 1}`, rates = [...(old?.rates ?? [])]
  if (old && (f.cb !== rateNext(old) || exKey(f.ex ?? []) !== exKey(exNext(old)))) { const at = rates.findIndex(r => r.from === tomorrow()); if (at >= 0) rates.splice(at, 1); rates.push({ from: tomorrow(), cb: f.cb, ex: f.ex ?? [] }) }
  return put('facs', id, { ...old, ...f, id, cb: old ? old.cb : f.cb, ex: old ? old.ex : f.ex, rates })
}
/** Sum of this month's orders sent to the producer. */
export const boughtThisMonth = (id: string): number => allPOs().filter(p => p.f === id && p.date.slice(0, 7) === SM.TODAY.slice(0, 7)).reduce((t, p) => t + sumOfLines(p.lines), 0)
export const producerUsed = (id: string): boolean => SM.isDemo('factories', id) || brands().some(b => b.dist === id) || allPOs().some(p => p.f === id)
export const deleteProducer = (id: string) => { forget('factories', 'facs', id); SM.save() }
export const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()
