import { SM } from '../../sm'

type T3 = { ru: string; kk: string; en: string }
type Axis = { id: string; name: T3 }
/** A family of products that are variations of one item. Each variation is its own product
 *  (own price, stock, barcode); the page switches between them. Values are per axis. */
type Family = { axes: Axis[]; items: Record<string, Record<string, T3 | string>> }

const t = (ru: string, kk = ru, en = ru): T3 => ({ ru, kk, en })
const VOL: Axis = { id: 'vol', name: t('Объём', 'Көлемі', 'Size') }
const TASTE: Axis = { id: 'taste', name: t('Вкус', 'Дәмі', 'Flavour') }
const KIND: Axis = { id: 'kind', name: t('Вид', 'Түрі', 'Type') }
const WEIGHT: Axis = { id: 'w', name: t('Вес', 'Салмағы', 'Weight') }
const FORM: Axis = { id: 'form', name: t('Форма', 'Түрі', 'Form') }

const FAMILIES: Family[] = [
  { axes: [TASTE, VOL], items: {
    p01: { taste: t('Original', 'Original', 'Original'), vol: '0,5 л' },
    p02: { taste: t('Original', 'Original', 'Original'), vol: '1,5 л' },
    p03: { taste: t('Zero', 'Zero', 'Zero'), vol: '0,5 л' } } },
  { axes: [KIND, VOL], items: {
    p06: { kind: t('Негазированная', 'Газсыз', 'Still'), vol: '0,5 л' },
    p07: { kind: t('Газированная', 'Газдалған', 'Sparkling'), vol: '1,5 л' } } },
  { axes: [TASTE], items: {
    p16: { taste: t('Сметана и зелень', 'Қаймақ пен шөп', 'Sour cream & herbs') },
    p17: { taste: t('Краб', 'Краб', 'Crab') } } },
  { axes: [KIND], items: {
    p18: { kind: t('Гранулированный', 'Түйіршікті', 'Granulated') },
    p19: { kind: t('В пакетиках', 'Пакеттегі', 'Tea bags') } } },
  { axes: [KIND], items: {
    p20: { kind: t('Gold, банка', 'Gold, банка', 'Gold, jar') },
    p21: { kind: t('3в1, стики', '3-і 1-де, стик', '3in1 sticks') } } },
  { axes: [WEIGHT], items: { p22: { w: t('2 кг', '2 кг', '2 kg') }, p23: { w: t('25 кг', '25 кг', '25 kg') } } },
  { axes: [FORM], items: {
    p28: { form: t('Порошок', 'Ұнтақ', 'Powder') },
    p29: { form: t('Гель', 'Гель', 'Gel') } } },
]

const txt = (v: T3 | string) => (typeof v === 'string' ? v : SM.tx(v))

export type VariantAxis = {
  id: string; name: string; current: string
  options: { value: string; pid: string; exact: boolean }[]   // exact = same values on the other axes
}

/** Axes of the product's family with options; each option points to the best matching product. */
export function variantsOf(pid: string): VariantAxis[] {
  const fam = FAMILIES.find(f => f.items[pid])
  if (!fam) return []
  const live = Object.keys(fam.items).filter(id => SM.prod(id))
  const me = fam.items[pid]
  return fam.axes.map(ax => {
    const values = [...new Set(live.map(id => txt(fam.items[id][ax.id])))]
    const options = values.map(value => {
      const withValue = live.filter(id => txt(fam.items[id][ax.id]) === value)
      const exact = withValue.find(id => fam.axes.every(o => o.id === ax.id || txt(fam.items[id][o.id]) === txt(me[o.id])))
      return { value, pid: exact || withValue[0], exact: !!exact }
    })
    return { id: ax.id, name: SM.tx(ax.name), current: txt(me[ax.id]), options }
  })
}
