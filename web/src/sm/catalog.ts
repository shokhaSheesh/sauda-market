import { SM } from './sm'
import { PHOTOS } from './photos'
import { GALLERY } from './gallery'
import { DEMO_DESC } from './demoDesc'

/* Products, categories, brands and producers: the demo data plus what the admin changed.
 *
 * Every variation (taste, size…) is a product of its own: own barcode, price, stock and cell. That is what orders, the warehouse
 * and the scanner work with. A card (`SM.D.cards`) joins the variations: its name, its characteristics and their values.
 *
 * The admin's changes are kept in SM.S (goods, cards, cats, brands, facs: {id: record, or null when deleted}).
 * `syncCatalog` puts them into SM.D, so all three apps read one catalogue. */
export type T3 = { ru: string; kk: string; en: string }
/** Amount with a unit: 0.5 л, 90 г. */
export type Measure = { n: number; u: string }
/** Value of a variation parameter: a text or an amount. */
export type Val = { id: string; t?: T3; m?: Measure }
export type Axis = { id: string; vals: Val[] }
/** A characteristic of the whole product: a name from the `specs` directory and a text. */
export type Spec = { id: string; v: T3 }
export type Card = { id: string; n: T3; axes: Axis[]; photos: string[] }
export type Store = 'dry' | 'cold' | 'frozen'

const t = (ru: string, kk = ru, en = ru): T3 => ({ ru, kk, en })

export const MEASURES: Record<string, { n: T3; group: string; k: number }> = {
  l: { n: t('л', 'л', 'L'), group: 'vol', k: 1000 }, ml: { n: t('мл', 'мл', 'ml'), group: 'vol', k: 1 },
  kg: { n: t('кг', 'кг', 'kg'), group: 'weight', k: 1000 }, g: { n: t('г', 'г', 'g'), group: 'weight', k: 1 },
  pcs: { n: t('шт', 'дана', 'pcs'), group: 'count', k: 1 }, bags: { n: t('пак.', 'пак.', 'bags'), group: 'count', k: 1 }, sticks: { n: t('стиков', 'стик', 'sticks'), group: 'count', k: 1 },
}
const LANGS = ['ru', 'kk', 'en'] as const
const each = (f: (l: 'ru' | 'kk' | 'en') => string): T3 => ({ ru: f('ru'), kk: f('kk'), en: f('en') })
const numIn = (n: number, l: string) => (l === 'en' ? String(n) : String(n).replace('.', ','))
export const measureT = (m: Measure): T3 => each(l => `${numIn(m.n, l)} ${MEASURES[m.u].n[l]}`)
/** «0,5 л», «500 мл», «90» with a default unit → an amount, or null. */
export function parseMeasure(s: string, unit = ''): Measure | null {
  const m = s.trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*([^\d\s]*)$/)
  if (!m) return null
  const u = m[2] ? Object.keys(MEASURES).find(k => LANGS.some(l => MEASURES[k].n[l].toLowerCase().replace('.', '') === m[2].replace('.', ''))) : unit
  const n = Number(m[1].replace(',', '.'))
  return u && n > 0 ? { n, u } : null
}
/** «12 × 0,5 л»; one piece in a pack: «мешок 25 кг». */
export const packOf = (per: number, unit: string, size: Measure | null): T3 => each(l => {
  const s = size && measureT(size)[l], u = SM.unitT(unit)[l] || SM.unitT(unit).ru
  return per > 1 ? `${numIn(per, l)} × ${s ?? MEASURES.pcs.n[l]}` : s ? `${u} ${s}` : `1 ${MEASURES.pcs.n[l]}`
})

/* ---- the demo catalogue in the same shape as the admin saves ---- */
const SHELF: Record<string, number> = { drinks: 180, water: 270, dairy: 14, snacks: 240, tea: 540, grocery: 360, frozen: 180, chem: 720 }
const ZONE: Record<string, string> = { drinks: 'A', water: 'A', chem: 'D' }
const vol = (n: number): Val => ({ id: 'v' + String(n).replace('.', '_'), m: { n, u: 'l' } })
const kg = (n: number): Val => ({ id: 'w' + n, m: { n, u: 'kg' } })
const txt = (id: string, ru: string, kk = ru, en = ru): Val => ({ id, t: t(ru, kk, en) })
type Fam = Card & { of: Record<string, Record<string, string>> }
const FAMILIES: Fam[] = [
  { id: 'g1', n: t('Coca-Cola'), photos: [], axes: [{ id: 'taste', vals: [txt('orig', 'Original'), txt('zero', 'Zero')] }, { id: 'vol', vals: [vol(0.5), vol(1.5)] }],
    of: { p01: { taste: 'orig', vol: 'v0_5' }, p02: { taste: 'orig', vol: 'v1_5' }, p03: { taste: 'zero', vol: 'v0_5' } } },
  { id: 'g2', n: t('Elma вода', 'Elma су', 'Elma water'), photos: [], axes: [{ id: 'kind', vals: [txt('still', 'Негазированная', 'Газсыз', 'Still'), txt('spark', 'Газированная', 'Газдалған', 'Sparkling')] }, { id: 'vol', vals: [vol(0.5), vol(1.5)] }],
    of: { p06: { kind: 'still', vol: 'v0_5' }, p07: { kind: 'spark', vol: 'v1_5' } } },
  { id: 'g3', n: t("Lay's"), photos: [], axes: [{ id: 'taste', vals: [txt('sour', 'Сметана и зелень', 'Қаймақ пен шөп', 'Sour cream & herbs'), txt('crab', 'Краб', 'Краб', 'Crab')] }],
    of: { p16: { taste: 'sour' }, p17: { taste: 'crab' } } },
  { id: 'g4', n: t('Чай Пиала', 'Пиала шайы', 'Piala tea'), photos: [], axes: [{ id: 'kind', vals: [txt('gran', 'Гранулированный', 'Түйіршікті', 'Granulated'), txt('bags', 'В пакетиках', 'Пакеттегі', 'Tea bags')] }],
    of: { p18: { kind: 'gran' }, p19: { kind: 'bags' } } },
  { id: 'g5', n: t('Nescafé'), photos: [], axes: [{ id: 'kind', vals: [txt('gold', 'Gold, банка', 'Gold, банка', 'Gold, jar'), txt('stick', '3в1, стики', '3-і 1-де, стик', '3in1 sticks')] }],
    of: { p20: { kind: 'gold' }, p21: { kind: 'stick' } } },
  { id: 'g6', n: t('Мука Алтын Дән', 'Алтын Дән ұны', 'Altyn Dan flour'), photos: [], axes: [{ id: 'weight', vals: [kg(2), kg(25)] }], of: { p22: { weight: 'w2' }, p23: { weight: 'w25' } } },
  { id: 'g7', n: t('Ariel'), photos: [], axes: [{ id: 'form', vals: [txt('powder', 'Порошок', 'Ұнтақ', 'Powder'), txt('gel', 'Гель', 'Гель', 'Gel')] }], of: { p28: { form: 'powder' }, p29: { form: 'gel' } } },
]

const D = SM.D
D.wh.racks = 12
D.cats.forEach((c: any) => { c.zone = ZONE[c.id] ?? 'C' })
D.products.forEach((p: any) => {
  const fam = FAMILIES.find(f => f.of[p.id])
  p.offers.forEach((o: any) => { delete o.old }) // discounts come from promotions only (sm/promos.ts)
  const fat = p.cat === 'dairy' && p.n.ru.match(/\d+(?:,\d+)?%/)?.[0]
  Object.assign(p, {
    specs: fat ? [{ id: 'fat', v: t(fat, fat, fat.replace(',', '.')) }] : [],
    size: parseMeasure(p.pack.ru.split('×').pop().replace(/^мешок /, '')), store: p.frozen ? 'frozen' : p.chill ? 'cold' : 'dry', shelf: SHELF[p.cat],
    desc: DEMO_DESC[p.cat](D.brands.find((b: any) => b.id === p.brand).name), photos: [p.id, ...(GALLERY[p.id] ?? [])], code2: '',
    ...(fam ? { gid: fam.id, vals: fam.of[p.id] } : {}),
  })
})
const BASE: Record<string, any[]> = {
  products: D.products, cards: FAMILIES.map(({ id, n, axes, photos }) => ({ id, n, axes, photos })), cats: D.cats, brands: D.brands, factories: D.factories, promos: D.promos,
}
const SAVED: Record<string, string> = { products: 'goods', cards: 'cards', cats: 'cats', brands: 'brands', factories: 'facs', promos: 'promos' }

function syncCatalog() {
  for (const [list, key] of Object.entries(SAVED)) {
    const over: Record<string, any> = SM.S[key], base = BASE[list]
    D[list] = base.map(x => (x.id in over ? over[x.id] : x)).concat(Object.keys(over).filter(id => !base.some(x => x.id === id)).map(id => over[id])).filter(Boolean)
  }
  D.cats = [...D.cats].sort((a: any, b: any) => (a.ord ?? BASE.cats.indexOf(a)) - (b.ord ?? BASE.cats.indexOf(b)))
  // the producer always comes from the brand
  D.products = D.products.map((p: any) => { const f = SM.brand(p.brand).dist; return p.factory === f ? p : { ...p, factory: f } })
}
D.promos0 = D.promos
SM.on('state', syncCatalog)   // registered before useSM, so screens already see the new catalogue
syncCatalog()

/** The demo record before any change: demo history must not move when a price or a cutoff is edited. */
SM.prod0 = (id: string) => BASE.products.find(p => p.id === id) ?? SM.prod(id)
SM.fac0 = (id: string) => BASE.factories.find(f => f.id === id) ?? SM.fac(id)
SM.isDemo = (list: string, id: string): boolean => BASE[list].some(x => x.id === id)
SM.card = (id?: string): Card | undefined => (D.cards as Card[]).find(c => c.id === id)

/** Product by a scanned code: the code of a piece or of the whole pack. */
SM.byCode = (code: string) => (code ? D.products.find((p: any) => p.barcode === code || p.code2 === code) : undefined)

/** Why nobody can buy it, whatever the stock is: hidden itself, or its category, brand or producer is off. */
SM.hiddenBy = (p: any): '' | 'self' | 'cat' | 'brand' | 'fac' =>
  p.off ? 'self' : SM.cat(p.cat).off ? 'cat' : SM.brand(p.brand).off ? 'brand' : SM.fac(p.factory).off ? 'fac' : ''

/** Sauda's cashback from the producer on a date: a new rate doesn't change past orders. */
export type CbEx = { k: 'cat' | 'item'; id: string; cb: number }
export type Rate = { from: string; cb: number; ex?: CbEx[] }
SM.rateAt = (f: any, date: string): { cb: number; ex: CbEx[] } => {
  const r = [...(f.rates ?? [])].sort((a: any, b: any) => b.from.localeCompare(a.from)).find((x: any) => x.from <= date)
  return r ? { cb: r.cb, ex: r.ex ?? [] } : { cb: SM.fac0(f.id).cb ?? f.cb, ex: SM.fac0(f.id).ex ?? f.ex ?? [] }
}
/** Percent for one product: its own exception, then its category's, then the usual one. */
SM.cbAt = (f: any, date: string, p?: any): number => {
  const { cb, ex } = SM.rateAt(f, date), of = (k: string, ...ids: string[]) => p && ex.find((x: CbEx) => x.k === k && ids.includes(x.id))
  return (of('item', p?.id) ?? of('item', p?.gid) ?? of('cat', p?.cat))?.cb ?? cb
}

/* ---- photos uploaded in the admin: kept apart from SM.S, so that saving the state stays fast ---- */
const PH = 'sauda.ph:'
const cache: Record<string, string> = {}
SM.photo = (key?: string): string | null => {
  if (!key) return null
  if (key.startsWith('/')) return key
  if (!key.startsWith('ph:')) return PHOTOS[key] ?? null
  return (cache[key] ??= localStorage.getItem(PH + key.slice(3)) ?? '') || null
}
let seq = 0
/** Returns the photo's key, or '' when the browser has no room left. */
SM.addPhoto = (data: string): string => {
  const id = `${Date.now()}-${++seq}`
  try { localStorage.setItem(PH + id, data) } catch { return '' }
  cache['ph:' + id] = data
  return 'ph:' + id
}
/** Photos of a product, or of its card when it has none. */
SM.photosOf = (p: any): string[] => ((p.photos?.length ? p.photos : SM.card(p.gid)?.photos) ?? []).map((k: string) => SM.photo(k)).filter(Boolean)

/** Photos that no product uses any more (an abandoned form, for example). A day is left for forms that are still open. */
export function cleanPhotos(all = false) {
  const used = all ? '' : JSON.stringify([SM.S.goods, SM.S.cards, SM.S.cats, SM.S.bannerList, SM.S.raffles])
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i)
    if (k?.startsWith(PH) && (all || (!used.includes(k.slice(PH.length)) && Date.now() - Number(k.slice(PH.length).split('-')[0]) > 864e5))) localStorage.removeItem(k)
  }
}
cleanPhotos()
const reset = SM.reset
SM.reset = () => {
  cleanPhotos(true)
  Object.keys(sessionStorage).filter(k => k.startsWith('sauda.draft.')).forEach(k => sessionStorage.removeItem(k)) // unfinished product forms
  reset()
}
