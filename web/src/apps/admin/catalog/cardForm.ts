import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirItem, dirLabel } from '../../../sm/directories'
import { MEASURES, measureT, packOf, parseMeasure, type Axis, type Card, type Measure, type Spec, type Store, type T3, type Val } from '../../../sm/catalog'
import { MAIN, whs } from '../../../sm/warehouses'
import { freeCell, giveCells, homeZone } from '../stock/stockData'
import { allPOs } from '../supply/supplyData'

/* The product form: one card with its variations. Only plain data and functions here, no screens; the Excel import uses the same ones.
 * A row = one variation = one product with its own barcode. A card without variations has exactly one row. */

/** Numbers are kept as typed. `out`: this combination isn't made, so no product is created for it. */
export type Row = {
  key: string; pid?: string; vals: Record<string, string>
  /** Own name; null = built from the card's name and the values. */
  name: T3 | null
  barcode: string; code2: string; price: string; per: string; size: string; sizeU: string; kg: string; stock: string; stockWas: string; minQty: string
  hit: boolean; off: boolean; photos: string[]; out?: boolean
}
export type Form = {
  id?: string; n: T3; cat: string; brand: string; unit: string; store: Store; shelf: string; desc: T3; specs: Spec[]; photos: string[]
  axes: Axis[]; rows: Row[]
  /** Saved products that leave the card: deleted, or kept as separate products. */
  drop: string[]; free: string[]
}
export const MAX_AXES = 3, MAX_ROWS = 100
const LANGS = ['ru', 'kk', 'en'] as const
const none = (): T3 => ({ ru: '', kk: '', en: '' })
export const toNum = (s: string): number => Number(s.replace(/\s/g, '').replace(',', '.')) || 0
const show = (n?: number | null): string => (n ? String(n).replace('.', ',') : '')

let seq = 0
const empty = (vals: Record<string, string> = {}): Row => ({
  key: `n${++seq}-${Date.now()}`, vals, name: null, barcode: '', code2: '', price: '', per: '', size: '', sizeU: 'l', kg: '', stock: '', stockWas: '', minQty: '1', hit: false, off: false, photos: [],
})
export const newForm = (): Form => ({ n: none(), cat: '', brand: '', unit: 'case', store: 'dry', shelf: '', desc: none(), specs: [], photos: [], axes: [], rows: [empty()], drop: [], free: [] })

/* ---- texts ---- */
export const valT = (v?: Val): T3 => (!v ? none() : v.m ? measureT(v.m) : v.t!)
export const axisName = (id: string): string => SM.tx(dirItem('attrs', id)?.n)
export const usedAxes = (f: Form): Axis[] => f.axes.filter(a => a.vals.length)
const valOf = (r: Row, a: Axis): Val | undefined => a.vals.find(v => v.id === r.vals[a.id])
/** «Zero · 1,5 л» */
export const rowTitle = (f: Form, r: Row): string => usedAxes(f).map(a => SM.tx(valT(valOf(r, a)))).join(' · ')
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim()
/** The card's name with the variation's values: «Coca-Cola Zero 1,5 л». */
export const autoName = (f: Form, r: Row): T3 => {
  const one = (l: typeof LANGS[number]) => tidy([f.n[l] || f.n.ru, ...usedAxes(f).map(a => { const t = valT(valOf(r, a)); return t[l] || t.ru })].join(' '))
  const ru = one('ru')
  // an untranslated name stays empty: the app then shows the Russian one
  return usedAxes(f).length ? { ru, kk: one('kk'), en: one('en') } : { ru: tidy(f.n.ru), kk: tidy(f.n.kk), en: tidy(f.n.en) }
}
export const nameOf = (f: Form, r: Row): T3 => r.name ?? autoName(f, r)

/** The parameter that already says how much is in one piece (volume, weight, count). */
export const sizeAxis = (f: Form): Axis | undefined => usedAxes(f).find(a => dirItem('attrs', a.id)?.measure)
export const sizeOf = (f: Form, r: Row): Measure | null => { const a = sizeAxis(f); return a ? valOf(r, a)?.m ?? null : parseMeasure(r.size, r.sizeU) }

/* ---- a saved card → form ---- */
const rowOf = (p: any): Row => {
  const o = p.offers[0], stock = String(SM.stk(p.id))
  return { key: p.id, pid: p.id, vals: { ...p.vals }, name: null, barcode: p.barcode, code2: p.code2, price: show(o.price), per: show(p.per), size: show(p.size?.n), sizeU: p.size?.u ?? 'l', kg: show(p.kg), stock, stockWas: stock, minQty: show(o.minQty), hit: !!p.hit, off: !!p.off, photos: p.photos }
}
export const skusOf = (gid: string): any[] => SM.D.products.filter((p: any) => p.gid === gid)
/** `id`: a card with variations, or a single product. */
export function formOf(id: string): Form | null {
  const c: Card | undefined = SM.card(id), list = c ? skusOf(id) : [SM.prod(id)].filter(p => p && !p.gid), p = list[0]
  if (!p) return null
  const f: Form = { id, n: { ...(c?.n ?? p.n) }, cat: p.cat, brand: p.brand, unit: p.unit, store: p.store, shelf: show(p.shelf), desc: { ...p.desc }, specs: structuredClone(p.specs ?? []), photos: c?.photos ?? [], axes: structuredClone(c?.axes ?? []), rows: list.map(rowOf), drop: [], free: [] }
  for (const r of f.rows) { const n = SM.prod(r.pid).n, a = autoName(f, r); r.name = LANGS.every(l => n[l] === a[l]) ? null : { ...n } }
  const have = new Set(f.rows.map(r => r.key)), full = build(f)
  return { ...full, rows: full.rows.map(r => (have.has(r.key) ? r : { ...r, out: true })) }
}

/* ---- parameters and values → rows ---- */
const combos = (axes: Axis[]): Record<string, string>[] => axes.reduce<Record<string, string>[]>((all, a) => all.flatMap(c => a.vals.map(v => ({ ...c, [a.id]: v.id }))), [{}])
/** One row for every combination. Existing rows keep their data; a new one takes the packing and price from a similar row. */
function build(f: Form): Form {
  const axes = usedAxes(f)
  const rows = combos(axes).map(vals => {
    const old = f.rows.find(r => axes.every(a => r.vals[a.id] === vals[a.id]))
    return old ? { ...old, vals } : like(f, vals)
  })
  return { ...f, rows }
}
function like(f: Form, vals: Record<string, string>): Row {
  const r = empty(vals), sz = sizeAxis(f), old = f.rows.filter(x => !x.out)
  const same = (x: Row) => Object.keys(vals).filter(k => x.vals[k] === vals[k]).length
  const near = [...old].filter(x => !sz || x.vals[sz.id] === vals[sz.id]).sort((a, b) => same(b) - same(a))[0]
  // another volume has another price and pack, so only a row of the same volume is copied
  return near ? { ...r, price: near.price, per: near.per, kg: near.kg, minQty: near.minQty, size: near.size, sizeU: near.sizeU } : r
}
const keyOf = (v: Val): string => (v.m ? `${MEASURES[v.m.u].group}${v.m.n * MEASURES[v.m.u].k}` : tidy(v.t!.ru).toLowerCase())
const amount = (v: Val): number => (v.m ? v.m.n * MEASURES[v.m.u].k : 0)
let vseq = 0
export const newVal = (x: { t?: T3; m?: Measure }): Val => ({ id: `x${Date.now().toString(36)}${++vseq}`, ...x })

export const addAxis = (f: Form, id: string): Form => (f.axes.length < MAX_AXES && !f.axes.some(a => a.id === id) ? { ...f, axes: [...f.axes, { id, vals: [] }] } : f)

/** Returns the form and why something couldn't be done, or ''. */
export type Done = [Form, string]
export function addVals(f: Form, axis: string, list: Val[]): Done {
  const a = f.axes.find(x => x.id === axis)!, seen = new Set(a.vals.map(keyOf))
  const fresh = list.filter(v => !seen.has(keyOf(v)) && !!seen.add(keyOf(v)))
  if (!fresh.length) return [f, list.length ? L('Такое значение уже есть', 'Мұндай мән бар', 'This value is already there') : '']
  const vals = [...a.vals, ...fresh]
  if (vals[0].m) vals.sort((x, y) => amount(x) - amount(y))
  const first = !a.vals.length, wasSingle = !usedAxes(f).length
  const next: Form = { ...f, axes: f.axes.map(x => (x.id === axis ? { ...x, vals } : x)) }
  if (usedAxes(next).reduce((t, x) => t * x.vals.length, 1) > MAX_ROWS) return [f, L(`Не больше ${MAX_ROWS} вариантов в карточке`, `Карточкада ${MAX_ROWS} нұсқадан аспауы керек`, `Up to ${MAX_ROWS} variants in a card`)]
  if (first) {
    // the rows that were there become the first value; a value already written in the card's name moves out of it
    const v = fresh[0], t = valT(v), cut = { ...next.n }
    if (wasSingle) for (const l of LANGS) if (t[l] && ` ${cut[l]} `.toLowerCase().includes(` ${t[l].toLowerCase()} `)) { const at = ` ${cut[l]} `.toLowerCase().indexOf(` ${t[l].toLowerCase()} `); cut[l] = tidy(cut[l].slice(0, at) + ' ' + cut[l].slice(at + t[l].length)) }
    const before = f.n
    next.n = cut
    next.rows = f.rows.map(r => {
      const x = { ...r, vals: { ...r.vals, [axis]: v.id } }
      // a product that is already on sale keeps its name
      return wasSingle && r.pid && !r.name && autoName(next, x).ru !== tidy(before.ru) ? { ...x, name: before } : x
    })
  }
  return [build(next), '']
}
/** New spelling or translation; the products stay the same. */
export function editVal(f: Form, axis: string, v: Val): Done {
  const a = f.axes.find(x => x.id === axis)!
  if (a.vals.some(x => x.id !== v.id && keyOf(x) === keyOf(v))) return [f, L('Такое значение уже есть', 'Мұндай мән бар', 'This value is already there')]
  const vals = a.vals.map(x => (x.id === v.id ? v : x))
  if (v.m) vals.sort((x, y) => amount(x) - amount(y))
  return [build({ ...f, axes: f.axes.map(x => (x.id === axis ? { ...x, vals } : x)) }), '']
}

/** The product was ordered or handled in the warehouse, so it can be hidden but not deleted. */
export const isUsed = (pid: string): boolean => SM.isDemo('products', pid) || SM.orders().some((o: any) => o.items.some((i: any) => i.pid === pid))
  || SM.S.moves.some((m: any) => m.pid === pid) || Object.values(SM.S.invs).some((i: any) => i.pids.includes(pid)) || allPOs().some(p => p.lines.some(l => l.pid === pid))
const USED = () => L('У варианта уже есть заказы. Его можно скрыть, но не удалить', 'Нұсқа бойынша тапсырыстар бар. Оны жасыруға болады, жоюға болмайды', 'This variant has orders. It can be hidden, not deleted')
const dropRows = (f: Form, rows: Row[]): string[] => [...f.drop, ...rows.flatMap(r => (r.pid ? [r.pid] : []))]

export function removeVal(f: Form, axis: string, id: string): Done {
  const a = f.axes.find(x => x.id === axis)!
  if (a.vals.length === 1) return [build({ ...f, axes: f.axes.map(x => (x.id === axis ? { ...x, vals: [] } : x)) }), '']
  const gone = f.rows.filter(r => r.vals[axis] === id)
  if (gone.some(r => r.pid && isUsed(r.pid))) return [f, USED()]
  return [build({ ...f, drop: dropRows(f, gone), rows: f.rows.filter(r => !gone.includes(r)), axes: f.axes.map(x => (x.id === axis ? { ...x, vals: x.vals.filter(v => v.id !== id) } : x)) }), '']
}
export function removeAxis(f: Form, axis: string): Done {
  const axes = f.axes.filter(a => a.id !== axis), rest = usedAxes({ ...f, axes }), keep: Row[] = []
  for (const c of combos(rest)) {
    const same = f.rows.filter(r => rest.every(a => r.vals[a.id] === c[a.id])), saved = same.filter(r => r.pid)
    if (saved.length > 1) return [f, L('Без этого параметра варианты станут одинаковыми. Сначала уберите лишние значения', 'Бұл параметрсіз нұсқалар бірдей болып қалады. Алдымен артық мәндерді алып тастаңыз', 'Without it some variants would be the same. Remove the extra values first')]
    const one = saved[0] ?? same.find(r => !r.out) ?? same[0]
    if (one) keep.push(one)
  }
  return [build({ ...f, axes, rows: keep }), '']
}
/** Marks a combination as not made, or brings it back. */
export function setOut(f: Form, key: string, out: boolean): Done {
  const r = f.rows.find(x => x.key === key)!
  if (out && r.pid && isUsed(r.pid)) return [f, USED()]
  if (out && f.rows.filter(x => !x.out).length < 2) return [f, L('Нужен хотя бы один вариант', 'Кемінде бір нұсқа керек', 'At least one variant is needed')]
  return [{ ...f, rows: f.rows.map(x => (x.key === key ? { ...x, out } : x)) }, '']
}

/* ---- joining and splitting saved products ---- */
/** Separate products of the same brand that can become variations of this card. */
export const joinable = (f: Form): any[] => SM.D.products.filter((p: any) => p.brand === f.brand && (!p.gid || f.free.includes(p.id)) && !f.drop.includes(p.id) && !f.rows.some(r => r.pid === p.id))
export function join(f: Form, pid: string, vals: Record<string, string>): Done {
  const at = f.rows.find(r => usedAxes(f).every(a => r.vals[a.id] === vals[a.id]))
  if (!at || at.pid) return [f, L('Такой вариант уже есть', 'Мұндай нұсқа бар', 'There is already such a variant')]
  const p = SM.prod(pid), r: Row = { ...rowOf(p), vals }, a = autoName(f, r)
  r.name = p.n.ru === a.ru ? null : { ...p.n }
  return [{ ...f, free: f.free.filter(x => x !== pid), rows: f.rows.map(x => (x === at ? r : x)) }, '']
}
export function split(f: Form, key: string): Done {
  const r = f.rows.find(x => x.key === key)!
  if (!r.pid || f.rows.filter(x => !x.out).length < 2) return [f, L('Нужен хотя бы один вариант', 'Кемінде бір нұсқа керек', 'At least one variant is needed')]
  return [{ ...f, free: [...f.free, r.pid], rows: f.rows.map(x => (x === r ? { ...empty(r.vals), out: true } : x)) }, '']
}

/* ---- filling many rows at once ---- */
/** '' = all rows, «taste:zero» = the rows with this value. */
export const inScope = (r: Row, scope: string): boolean => { const [a, v] = scope.split(':'); return !r.out && (!scope || r.vals[a] === v) }
export function fill(f: Form, scope: string, p: Partial<Row>): [Form, number] {
  let n = 0
  return [{ ...f, rows: f.rows.map(r => (inScope(r, scope) && ++n ? { ...r, ...p } : r)) }, n]
}
/** A column copied from Excel: the lines go to this row and the ones below. */
export function pasteColumn(f: Form, key: string, field: 'barcode' | 'price' | 'per' | 'kg' | 'stock', text: string): [Form, number] {
  const cells = text.replace(/\r/g, '').replace(/\n+$/, '').split('\n').map(s => s.split('\t')[0].trim())
  const live = f.rows.filter(r => !r.out), at = live.findIndex(r => r.key === key), put = new Map<string, string>()
  cells.forEach((c, k) => { if (c && live[at + k]) put.set(live[at + k].key, clean(field, c)) })
  return [{ ...f, rows: f.rows.map(r => (put.has(r.key) ? { ...r, [field]: put.get(r.key)! } : r)) }, put.size]
}
export const decimal = (s: string): string => { const [a, ...b] = s.replace(/[^\d.,]/g, '').replace('.', ',').split(','); return b.length ? `${a.slice(0, 5)},${b.join('').slice(0, 3)}` : a.slice(0, 5) }
export const clean = (field: string, s: string): string =>
  field === 'barcode' || field === 'code2' ? s.replace(/\D/g, '').slice(0, 14) : field === 'kg' || field === 'size' ? decimal(s.replace(/\s/g, '')) : (d => d && String(Number(d)))(s.replace(/[.,]\d{1,2}$/, '').replace(/\D/g, '').slice(0, 9))

/* ---- checks ---- */
export type RowField = 'name' | 'barcode' | 'code2' | 'price' | 'per' | 'kg' | 'minQty' | 'size'
export type Errors = { form: Partial<Record<'n' | 'cat' | 'brand' | 'specs' | 'axes', string>>; rows: Record<string, Partial<Record<RowField, string>>> }
export function check(f: Form): Errors {
  const need = L('Заполните поле', 'Өрісті толтырыңыз', 'Fill this in'), e: Errors = { form: {}, rows: {} }
  if (tidy(f.n.ru).length < 2) e.form.n = need
  if (!f.cat) e.form.cat = L('Выберите категорию', 'Санатты таңдаңыз', 'Choose a category')
  if (!f.brand) e.form.brand = L('Выберите бренд', 'Брендті таңдаңыз', 'Choose a brand')
  const blank = f.specs.find(s => !s.v.ru.trim())
  if (blank) e.form.specs = `${L('Заполните или уберите', 'Толтырыңыз немесе алып тастаңыз', 'Fill in or remove')}: ${dirLabel('specs', blank.id)}`
  const bare = f.axes.find(a => !a.vals.length)
  if (bare) e.form.axes = `${L('Добавьте значения или уберите параметр', 'Мән қосыңыз немесе параметрді алып тастаңыз', 'Add values or remove the parameter')}: ${axisName(bare.id)}`
  const live = f.rows.filter(r => !r.out), mine = new Set([...f.rows.flatMap(r => r.pid ?? []), ...f.drop]), codes: Record<string, number> = {}
  for (const r of live) for (const c of new Set([r.barcode, r.code2])) if (c) codes[c] = (codes[c] ?? 0) + 1
  const code = (c: string): string => {
    if (![8, 12, 13, 14].includes(c.length)) return L('Нужно 8, 12, 13 или 14 цифр', '8, 12, 13 немесе 14 сан керек', '8, 12, 13 or 14 digits needed')
    if (codes[c] > 1) return L('Повторяется в другом варианте', 'Басқа нұсқада қайталанады', 'The same as another variant')
    const p = SM.D.products.find((x: any) => !mine.has(x.id) && (x.barcode === c || x.code2 === c))
    return p ? `${L('Уже у товара', 'Мына тауарда бар', 'Already used by')} «${SM.pname(p)}»` : ''
  }
  for (const r of live) {
    const x: Partial<Record<RowField, string>> = {}
    if (r.name && tidy(r.name.ru).length < 2) x.name = need
    const c1 = r.barcode ? code(r.barcode) : need, c2 = r.code2 ? (r.code2 === r.barcode ? L('Такой же, как у штуки', 'Данасымен бірдей', 'The same as the piece') : code(r.code2)) : ''
    if (c1) x.barcode = c1
    if (c2) x.code2 = c2
    if (!toNum(r.price)) x.price = need
    if (!toNum(r.per)) x.per = need
    if (!toNum(r.kg)) x.kg = need
    if (!toNum(r.minQty)) x.minQty = need
    if (!sizeAxis(f) && r.size && !sizeOf(f, r)) x.size = need
    if (Object.keys(x).length) e.rows[r.key] = x
  }
  return e
}
export const hasErrors = (e: Errors): boolean => Object.keys(e.form).length + Object.keys(e.rows).length > 0

/* ---- saving ---- */
/** Writes the products and the card; returns the id of the card's page. `later`: the caller saves the state itself (import). */
export function saveForm(f: Form, later = false): string {
  const G = SM.S.goods, s = `${Date.now().toString(36)}${++seq}`, live = f.rows.filter(r => !r.out), axes = usedAxes(f), many = axes.length > 0, wasCard = f.id && SM.card(f.id) ? f.id : ''
  const gid = many ? wasCard || `g${s}` : '', taken: string[] = Object.values(G).flatMap((p: any) => p?.cell ?? [])
  const ids = live.map((r, k) => {
    const old = r.pid && SM.prod(r.pid), id: string = old ? old.id : `p${s}-${k}`, size = sizeOf(f, r)
    const stock = r.stock === r.stockWas && old ? old.offers[0].stock : toNum(r.stock) + (SM.S.sold[id] || 0) // the field shows what is left after the orders
    const p: any = {
      ...(old || {}), id, brand: f.brand, cat: f.cat, n: nameOf(f, r), unit: f.unit, per: toNum(r.per), size, pack: packOf(toNum(r.per), f.unit, size),
      offers: [{ dist: 'sm', price: toNum(r.price), stock, minQty: toNum(r.minQty) }],
      barcode: r.barcode, code2: r.code2, kg: toNum(r.kg), store: f.store, shelf: toNum(f.shelf) || undefined, desc: f.desc, specs: f.specs.map(s => ({ id: s.id, v: { ru: tidy(s.v.ru), kk: tidy(s.v.kk), en: tidy(s.v.en) } })), hit: r.hit, off: r.off,
      // a card with one product has one set of photos
      photos: many ? r.photos : [...f.photos, ...r.photos], gid: gid || undefined, vals: many ? r.vals : undefined, factory: SM.brand(f.brand).dist,
    }
    if (!old) { p.cell = freeCell(homeZone(p), taken); taken.push(p.cell); for (const w of whs()) if (w.id !== MAIN) giveCells(w, [p]) }
    G[id] = p
    return id
  })
  const drop = [...f.drop, ...f.rows.flatMap(r => (r.out && r.pid ? [r.pid] : []))]
  for (const id of drop) remove(id)
  for (const id of f.free) G[id] = { ...SM.prod(id), photos: SM.prod(id).photos.length ? SM.prod(id).photos : f.photos, gid: undefined, vals: undefined }
  if (many) SM.S.cards[gid] = { id: gid, n: f.n, axes, photos: f.photos }
  else if (wasCard) forget('cards', 'cards', wasCard)
  if (!later) SM.save()
  return many ? gid : ids[0]
}
/** Demo records are marked as deleted, the ones added here just go. */
export function forget(list: string, key: string, id: string) { if (SM.isDemo(list, id)) SM.S[key][id] = null; else delete SM.S[key][id] }
function remove(id: string) {
  forget('products', 'goods', id)
  SM.S.cart = SM.S.cart.filter((x: any) => x.pid !== id)
  if (SM.S.fav) delete SM.S.fav[id]
  for (const k of Object.keys(SM.S.cells)) if (k === id || k.endsWith('/' + id)) delete SM.S.cells[k]
}
export const canDelete = (f: Form): boolean => !!f.id && !f.rows.some(r => r.pid && isUsed(r.pid))
export function deleteCard(f: Form) {
  for (const r of f.rows) if (r.pid) remove(r.pid)
  if (SM.card(f.id)) forget('cards', 'cards', f.id!)
  SM.save()
}
