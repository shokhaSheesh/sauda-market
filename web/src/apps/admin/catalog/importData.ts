import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirItem, dirList } from '../../../sm/directories'
import { MEASURES, measureT, parseMeasure, type T3, type Val as AxisVal } from '../../../sm/catalog'
import type { Doc } from '../ui/Excel'
import type { Val } from '../ui/xlsx'
import { addAxis, addVals, autoName, axisName, check, clean, formOf, nameOf, newForm, newVal, saveForm, usedAxes, valT, type Form, type Row, type RowField } from './cardForm'
import { brands, cats } from './catalogData'
import { fieldName } from './SkuFields'

/* Products in Excel: one line = one barcode. The list's «Excel» button and the import use the same columns, so an exported file can be
 * edited and loaded back. A line is matched by its barcode; an empty cell changes nothing. New lines with the same «Карточка» become variations of one card. */
const t = (ru: string, kk: string, en: string): T3 => ({ ru, kk, en })
const HEAD = {
  card: t('Карточка', 'Карточка', 'Card'), nRu: t('Название', 'Атауы', 'Name'), nKk: t('Название (каз.)', 'Атауы (қаз.)', 'Name (Kazakh)'), nEn: t('Название (англ.)', 'Атауы (ағыл.)', 'Name (English)'),
  cat: t('Категория', 'Санат', 'Category'), brand: t('Бренд', 'Бренд', 'Brand'), barcode: t('Штрихкод', 'Штрихкод', 'Barcode'), code2: t('Штрихкод упаковки', 'Қаптама штрихкоды', 'Pack barcode'),
  price: t('Цена, ₸', 'Бағасы, ₸', 'Price, ₸'), per: t('Штук в упаковке', 'Қаптамадағы дана', 'Pieces per pack'), size: t('В одной штуке', 'Бір данада', 'In one piece'),
  kg: t('Вес упаковки, кг', 'Қаптама салмағы, кг', 'Pack weight, kg'), minQty: t('Мин. заказ', 'Ең аз тапсырыс', 'Min. order'), stock: t('Остаток у завода', 'Зауыттағы қалдық', 'At the factory'),
  unit: t('Продаётся', 'Сатылады', 'Sold by'), store: t('Хранение', 'Сақтау', 'Storage'), shelf: t('Срок годности, дней', 'Жарамдылық мерзімі, күн', 'Shelf life, days'),
  on: t('В продаже', 'Сатылымда', 'On sale'), hit: t('Хит', 'Хит', 'Hit'),
}
type Key = keyof typeof HEAD
const STORES = { dry: t('обычное', 'қалыпты', 'normal'), cold: t('холод', 'салқын', 'chilled'), frozen: t('заморозка', 'мұздатылған', 'frozen') }
const YES = t('да', 'иә', 'yes'), NO = t('нет', 'жоқ', 'no')
const attrs = () => dirList('attrs').map(a => a.id)
const FIRST: Key[] = ['card', 'nRu', 'nKk', 'nEn', 'cat', 'brand'], REST: Key[] = ['barcode', 'code2', 'price', 'per', 'size', 'kg', 'minQty', 'stock', 'unit', 'store', 'shelf', 'on', 'hit']
const headOf = (ax: string[]) => [...FIRST.map(k => SM.tx(HEAD[k])), ...ax.map(axisName), ...REST.map(k => SM.tx(HEAD[k]))]

/** Products as lines of the file. */
export function productsDoc(name: string, skus: any[]): Doc {
  const ax = attrs().filter(a => skus.some(p => p.vals?.[a]))
  const rows = skus.map((p): Val[] => {
    const c = SM.card(p.gid), o = p.offers[0], val = (a: string) => { const v = c?.axes.find((x: any) => x.id === a)?.vals.find((x: any) => x.id === p.vals?.[a]); return v ? SM.tx(valT(v)) as string : '' }
    const one: Record<Key, Val> = {
      card: c ? c.n.ru : '', nRu: p.n.ru, nKk: p.n.kk, nEn: p.n.en, cat: SM.tx(SM.cat(p.cat)), brand: SM.brand(p.brand).name, barcode: p.barcode, code2: p.code2, price: o.price, per: p.per,
      size: p.size ? SM.tx(measureT(p.size)) : '', kg: p.kg, minQty: o.minQty, stock: SM.stk(p.id), unit: SM.unit(p.unit), store: SM.tx(STORES[p.store as keyof typeof STORES]), shelf: p.shelf, on: SM.tx(p.off ? NO : YES), hit: SM.tx(p.hit ? YES : NO),
    }
    return [...FIRST.map(k => one[k]), ...ax.map(val), ...REST.map(k => one[k])]
  })
  return { name: `${name} ${SM.TODAY}`, sheets: [{ name, head: headOf(ax), rows }] }
}
/** An empty file with the columns, plus a sheet with the names that can be written in it. */
export function templateDoc(): Doc {
  const lists = [cats().map(c => SM.tx(c)), brands().map(b => b.name), Object.keys(SM.D.units).map(u => SM.unit(u)), Object.values(STORES).map(s => SM.tx(s))] as string[][]
  return { name: L('Шаблон для товаров', 'Тауарларға арналған үлгі', 'Products template'), sheets: [
    { name: L('Товары', 'Тауарлар', 'Products'), head: headOf(attrs()), rows: [] },
    { name: L('Что можно писать', 'Не жазуға болады', 'Allowed values'), head: (['cat', 'brand', 'unit', 'store'] as Key[]).map(k => SM.tx(HEAD[k])), rows: Array.from({ length: Math.max(...lists.map(l => l.length)) }, (_, k) => lists.map(l => l[k] ?? '')) }] }
}

/* ---- reading ---- */
export type LineState = 'new' | 'changed' | 'same' | 'error'
/** One line of the file and what will happen with it. `notes`: the errors, or what changes. */
export type Line = { n: number; st: LineState; name: string; barcode: string; price: string; notes: string[] }
export type Plan = { lines: Line[]; forms: Form[]; problem: string }

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[\s ]+/g, ' ').replace(/,? ?₸/g, '').trim()
const hits = (n: T3, s: string) => [n.ru, n.kk, n.en].some(x => x && norm(x) === norm(s))
type In = { n: number; c: Record<string, string>; errs: string[]; form?: Form; key?: string; was?: Row }

export function planImport(cells: string[][]): Plan {
  const bad = (problem: string): Plan => ({ lines: [], forms: [], problem })
  const cols = (r: string[]) => r.map(h => (h && ((Object.keys(HEAD) as Key[]).find(k => hits(HEAD[k], h)) ?? attrs().find(a => hits(dirItem('attrs', a)!.n, h)))) || '')
  const at = cells.slice(0, 20).findIndex(r => cols(r).includes('barcode'))
  if (at < 0) return bad(L('В файле нет столбца «Штрихкод». Возьмите наш шаблон', 'Файлда «Штрихкод» бағаны жоқ. Біздің үлгіні алыңыз', 'The file has no “Barcode” column. Use our template'))
  const head = cols(cells[at])
  const rows: In[] = cells.slice(at + 1).map((r, k) => ({ n: at + k + 2, c: Object.fromEntries(head.flatMap((h, x) => (h && r[x] ? [[h, r[x]]] : []))), errs: [] as string[] })).filter(r => Object.keys(r.c).length)
  if (!rows.length) return bad(L('В файле нет товаров', 'Файлда тауар жоқ', 'There are no products in the file'))

  const need = (r: In, k: Key) => { if (!r.c[k]) r.errs.push(`${L('Не заполнено', 'Толтырылмаған', 'Missing')}: ${SM.tx(HEAD[k])}`) }
  const seen = new Set<string>()
  for (const r of rows) {
    r.c.barcode = clean('barcode', r.c.barcode ?? '')
    if (!r.c.barcode) { need(r, 'barcode'); continue }
    if (seen.has(r.c.barcode)) r.errs.push(L('Штрихкод уже есть в файле выше', 'Бұл штрихкод файлда жоғарыда бар', 'This barcode is already in the file above'))
    seen.add(r.c.barcode)
  }
  const good = () => rows.filter(r => !r.errs.length)

  // which card every line belongs to
  const forms = new Map<string, Form>(), was = new Map<Form, Form>()
  const open = (id: string): Form => { let f = forms.get(id); if (!f) { f = formOf(id)!; forms.set(id, f); was.set(f, structuredClone(f)) } return f }
  const groups = new Map<string, In[]>(), swap = (id: string, f: Form) => { const old = forms.get(id); if (old && was.has(old)) was.set(f, was.get(old)!); forms.set(id, f) }
  const idOf = new Map<In, string>()
  for (const r of good()) {
    const p = SM.D.products.find((x: any) => x.barcode === r.c.barcode)
    if (p) {
      const id: string = p.gid ?? p.id, f = open(id), row = f.rows.find(x => x.pid === p.id)!, card = SM.card(p.gid)
      const other = attrs().some(a => r.c[a] && !sameVal(a, r.c[a], card?.axes.find((x: any) => x.id === a)?.vals.find((v: any) => v.id === p.vals?.[a]))) || (r.c.card && !(card ? hits(card.n, r.c.card) : hits(p.n, r.c.card)))
      if (other) { r.errs.push(L('Карточку и параметры варианта меняют на странице товара', 'Карточка мен нұсқа параметрлері тауардың өз бетінде өзгертіледі', 'The card and its parameters are changed on the product’s page')); continue }
      r.key = row.key; r.was = { ...row }; idOf.set(r, id)
      continue
    }
    for (const k of ['cat', 'brand', 'price', 'per', 'kg'] as Key[]) need(r, k)
    const many = attrs().some(a => r.c[a])
    if (!many) need(r, r.c.card ? 'card' : 'nRu')
    else need(r, 'card')
    if (r.errs.length) continue
    const b = brands().find(x => norm(x.name) === norm(r.c.brand)), card = many && SM.D.cards.find((c: any) => hits(c.n, r.c.card) && SM.D.products.some((x: any) => x.gid === c.id && x.brand === b?.id))
    const id: string = card ? card.id : many ? `+${norm(r.c.card)}|${norm(r.c.brand)}` : `+${r.c.barcode}`
    if (card) open(id)
    else if (!forms.has(id)) forms.set(id, newForm())
    groups.set(id, [...(groups.get(id) ?? []), r]); idOf.set(r, id)
  }

  // characteristics of the new lines
  for (const [id, list] of groups) {
    let f = forms.get(id)!
    const old = !!f.id, given = attrs().filter(a => list.some(r => r.c[a])), axes = old ? usedAxes(f).map(a => a.id) : given
    if (!axes.length) { list[0].key = f.rows[0].key; f.n = names(list[0], 'nRu' in list[0].c ? list[0].c.nRu : list[0].c.card); continue }
    const got = new Map<In, Record<string, string>>()
    for (const r of list) {
      const extra = attrs().find(a => r.c[a] && !axes.includes(a)), none = axes.find(a => !r.c[a])
      if (extra) { r.errs.push(`${L('В этой карточке нет параметра', 'Бұл карточкада мұндай параметр жоқ', 'This card has no such parameter')}: ${axisName(extra)}`); continue }
      if (none) { r.errs.push(`${L('Не заполнено', 'Толтырылмаған', 'Missing')}: ${axisName(none)}`); continue }
      const vals: Record<string, string> = {}
      for (const a of axes) {
        const v = toVal(a, r.c[a])
        if (!v) { r.errs.push(`${axisName(a)}: ${L('нужно число с единицей, например 0,5 л', 'бірлігі бар сан керек, мысалы 0,5 л', 'needs a number with a unit, for example 0.5 L')}`); break }
        const find = () => f.axes.find(x => x.id === a)?.vals.find(x => sameVal(a, r.c[a], x))
        if (!find()) { const [next, why] = addVals(addAxis(f, a), a, [v]); if (why || !next.axes.some(x => x.id === a)) { r.errs.push(why || L('Не больше трёх параметров в карточке', 'Карточкада үштен артық параметр болмайды', 'Up to three parameters in a card')); break } f = next }
        vals[a] = find()!.id
      }
      if (!r.errs.length) got.set(r, vals)
    }
    if (!old) f.n = names(list[0], list[0].c.card, false)
    for (const [r, vals] of got) {
      const row = f.rows.find(x => axes.every(a => x.vals[a] === vals[a]))
      if (!row) r.errs.push(L('Не удалось создать вариант', 'Нұсқа жасалмады', 'Couldn’t make the variant'))
      else if (row.pid || list.some(x => x.key === row.key)) r.errs.push(L('Такой вариант уже есть, с другим штрихкодом', 'Мұндай нұсқа бар, штрихкоды басқа', 'There is already such a variant with another barcode'))
      else r.key = row.key
    }
    // combinations that aren't in the file aren't made
    f = { ...f, rows: f.rows.map(x => (x.pid || list.some(r => r.key === x.key && !r.errs.length) ? { ...x, out: x.pid ? x.out : false } : { ...x, out: true })) }
    swap(id, f)
  }

  // the values themselves
  const shared = new Map<string, string>()
  for (const r of good()) {
    const id = idOf.get(r)!, f = forms.get(id)!, row = f.rows.find(x => x.key === r.key)!, fresh = !r.was, next: Row = { ...row, out: false }, top: Partial<Form> = {}
    const wrong = (k: Key, why = L('не удалось прочитать', 'оқылмады', 'couldn’t be read')) => r.errs.push(`${SM.tx(HEAD[k])}: ${why}`)
    for (const k of ['code2', 'price', 'per', 'kg', 'minQty', 'stock'] as const) if (r.c[k]) { const v = clean(k, r.c[k]); if (v === '' || (/[^\d\s .,₸]/.test(r.c[k]))) wrong(k); else next[k] = v }
    next.barcode = r.c.barcode
    if (r.c.size) { const m = parseMeasure(r.c.size); if (m) { next.size = String(m.n).replace('.', ','); next.sizeU = m.u } else wrong('size', L('нужно число с единицей, например 0,5 л', 'бірлігі бар сан керек, мысалы 0,5 л', 'needs a number with a unit, for example 0.5 L')) }
    for (const k of ['on', 'hit'] as const) if (r.c[k]) { const y = hits(YES, r.c[k]) || r.c[k] === '1', n = hits(NO, r.c[k]) || r.c[k] === '0'; if (!y && !n) wrong(k, L('напишите «да» или «нет»', '«иә» не «жоқ» деп жазыңыз', 'write “yes” or “no”')); else if (k === 'on') next.off = n; else next.hit = y }
    if (r.c.cat) { const c = cats().find(x => hits(x, r.c.cat)); if (c) top.cat = c.id; else wrong('cat', L('нет в каталоге', 'каталогта жоқ', 'isn’t in the catalogue')) }
    if (r.c.brand) { const b = brands().find(x => norm(x.name) === norm(r.c.brand)); if (b) top.brand = b.id; else wrong('brand', L('нет в каталоге', 'каталогта жоқ', 'isn’t in the catalogue')) }
    if (r.c.unit) { const u = Object.keys(SM.D.units).find(x => hits(SM.D.units[x], r.c.unit)); if (u) top.unit = u; else wrong('unit') }
    if (r.c.store) { const s = (Object.keys(STORES) as (keyof typeof STORES)[]).find(x => hits(STORES[x], r.c.store)); if (s) top.store = s; else wrong('store') }
    if (r.c.shelf) { const v = clean('shelf', r.c.shelf); if (v) top.shelf = v; else wrong('shelf') }
    for (const [k, v] of Object.entries(top)) if ((shared.get(id + k) ?? v) !== v) wrong(k as Key, L('у вариантов одной карточки должно быть одинаково', 'бір карточка нұсқаларында бірдей болуы керек', 'must be the same for all variants of a card'))
    if (r.errs.length) continue
    for (const [k, v] of Object.entries(top)) shared.set(id + k, v as string)
    Object.assign(f, top)
    if (usedAxes(f).length || !fresh) {
      const cur = fresh ? autoName(f, next) : nameOf(f, next), n = names(r, r.c.nRu || cur.ru, false, cur), auto = autoName(f, next)
      if (usedAxes(f).length) next.name = n.ru === auto.ru && n.kk === auto.kk && n.en === auto.en ? null : n
      else f.n = n
    }
    f.rows = f.rows.map(x => (x.key === r.key ? next : x))
  }

  // the same checks as in the form; a wrong line is left out, the rest of the card is loaded
  const undo = (f: Form, r: In) => { f.rows = f.rows.map(x => (x.key === r.key ? r.was ?? { ...x, out: true } : x)) }
  for (const r of rows) if (r.errs.length && r.key) { const f = forms.get(idOf.get(r)!); if (f) undo(f, r) }
  const codes = new Map<string, In>()
  for (const [id, f] of forms) {
    const mine = rows.filter(r => idOf.get(r) === id && !r.errs.length)
    for (const r of mine) {
      const row = f.rows.find(x => x.key === r.key)!
      for (const c of new Set([row.barcode, row.code2])) if (c) { if (codes.has(c)) r.errs.push(`${L('Штрихкод повторяется в файле', 'Штрихкод файлда қайталанады', 'The barcode is repeated in the file')}: ${c}`); else codes.set(c, r) }
      if (r.errs.length) undo(f, r)
    }
    if (!f.rows.some(x => !x.out)) continue
    const e = check(f), top = Object.values(e.form)
    for (const r of mine.filter(x => !x.errs.length)) {
      const own = Object.entries(e.rows[r.key!] ?? {}) as [RowField, string][]
      r.errs.push(...own.map(([k, m]) => `${fieldName(k)}: ${m.charAt(0).toLowerCase()}${m.slice(1)}`), ...top)
      if (r.errs.length) undo(f, r)
    }
  }

  const moved = (r: In, f: Form) => (r.was ? diff(was.get(f)!, f, r.was, f.rows.find(x => x.key === r.key)!) : [])
  // only cards with a new or changed line are written; a card whose lines are all wrong isn't touched
  const out = [...forms].filter(([id, f]) => rows.some(r => idOf.get(r) === id && !r.errs.length && (!r.was || moved(r, f).length))).map(x => x[1])
  const lines = rows.map((r): Line => {
    const f = forms.get(idOf.get(r) ?? ''), row = f?.rows.find(x => x.key === r.key)
    const price = row && !r.errs.length ? row.price : clean('price', r.c.price ?? ''), name = row && f && !r.errs.length ? SM.tx(nameOf(f, row)) : r.c.nRu || [r.c.card, ...attrs().map(a => r.c[a])].filter(Boolean).join(' ')
    if (r.errs.length) return { n: r.n, st: 'error', name, barcode: r.c.barcode, price, notes: [...new Set(r.errs)] }
    if (!r.was) return { n: r.n, st: 'new', name, barcode: r.c.barcode, price, notes: [] }
    const notes = moved(r, f!)
    return { n: r.n, st: notes.length ? 'changed' : 'same', name, barcode: r.c.barcode, price, notes }
  })
  return { lines, forms: out, problem: '' }
}

const names = (r: In, ru: string, own = true, cur: T3 = { ru: '', kk: '', en: '' }): T3 => ({ ru, kk: (own || r.c.nRu || cur.ru ? r.c.nKk : '') || cur.kk, en: (own || r.c.nRu || cur.ru ? r.c.nEn : '') || cur.en })
/** A value written in the file: an amount, or a text; a text known from other cards comes with its translations. */
function toVal(axis: string, s: string): AxisVal | null {
  const group = dirItem('attrs', axis)?.measure
  if (group) { const m = parseMeasure(s); return m && MEASURES[m.u].group === group ? newVal({ m }) : null }
  const same = (SM.D.cards as any[]).flatMap(c => c.axes.filter((a: any) => a.id === axis).flatMap((a: any) => a.vals)).find((v: any) => v.t && hits(v.t, s))
  return newVal({ t: same?.t ?? { ru: s.trim(), kk: '', en: '' } })
}
function sameVal(axis: string, s: string, v?: AxisVal): boolean {
  if (!v) return false
  if (v.t) return hits(v.t, s)
  const m = parseMeasure(s)
  return !!m && !!dirItem('attrs', axis)?.measure && MEASURES[m.u].group === MEASURES[v.m!.u].group && m.n * MEASURES[m.u].k === v.m!.n * MEASURES[v.m!.u].k
}

function diff(a: Form, b: Form, x: Row, y: Row): string[] {
  const out: string[] = [], say = (k: Key, p: string, q: string) => { if (p !== q) out.push(`${SM.tx(HEAD[k])}: ${p || '—'} → ${q || '—'}`) }
  const num = (s: string) => (/^\d{4,}$/.test(s) ? SM.num(Number(s)) as string : s), cat = (f: Form) => SM.tx(SM.cat(f.cat)) as string
  say('nRu', nameOf(a, x).ru, nameOf(b, y).ru); say('nKk', nameOf(a, x).kk, nameOf(b, y).kk); say('nEn', nameOf(a, x).en, nameOf(b, y).en)
  say('cat', cat(a), cat(b)); say('brand', SM.brand(a.brand).name, SM.brand(b.brand).name)
  say('code2', x.code2, y.code2)
  for (const k of ['price', 'per', 'kg', 'minQty', 'stock'] as const) say(k, num(x[k]), num(y[k]))
  if (!usedAxes(b).some(v => dirItem('attrs', v.id)?.measure)) say('size', x.size && `${x.size} ${SM.tx(MEASURES[x.sizeU].n)}`, y.size && `${y.size} ${SM.tx(MEASURES[y.sizeU].n)}`)
  say('unit', SM.unit(a.unit), SM.unit(b.unit)); say('store', SM.tx(STORES[a.store]), SM.tx(STORES[b.store])); say('shelf', a.shelf, b.shelf)
  say('on', SM.tx(x.off ? NO : YES), SM.tx(y.off ? NO : YES)); say('hit', SM.tx(x.hit ? YES : NO), SM.tx(y.hit ? YES : NO))
  return out
}

/** Writes everything without errors and returns how many products were added and changed. */
export function runImport(cells: string[][]): { added: number; changed: number } {
  const { lines, forms } = planImport(cells)
  forms.forEach(f => saveForm(f, true))
  SM.save()
  return { added: lines.filter(l => l.st === 'new').length, changed: lines.filter(l => l.st === 'changed').length }
}
