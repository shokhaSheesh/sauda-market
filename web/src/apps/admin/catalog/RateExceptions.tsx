import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import type { CbEx } from '../../../sm/catalog'
import { Icon } from '../../../ui/Icon'
import { Info } from '../ui/Page'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'
import { decimal, toNum } from './cardForm'
import { cardRows, cats, exName, productsOf, type Producer } from './catalogData'
import { Problem } from './SkuFields'

export type ExRow = { k: CbEx['k']; id: string; cb: string }
export const toEx = (rows: ExRow[]): CbEx[] => rows.map(r => ({ k: r.k, id: r.id, cb: toNum(r.cb) }))

/** Another percent for a category or a product of the producer. A product's percent is stronger than its category's. */
export function RateExceptions({ f, rows, edit, tried, onChange }: { f?: Producer; rows: ExRow[]; edit: boolean; tried: boolean; onChange: (r: ExRow[]) => void }) {
  if (!edit) return <>{rows.map(r => <Info key={r.k + r.id} k={exName({ ...r, cb: 0 })}>{r.cb} %</Info>)}</>
  const mine = f ? productsOf('factory', f.id) : []
  if (!mine.length && !rows.length) return null   // nothing to choose from yet
  const options = (r: ExRow): [string, string][] => {
    const all: [string, string][] = r.k === 'cat' ? cats().filter(c => mine.some(p => p.cat === c.id)).map(c => [c.id, SM.tx(c)]) : cardRows().filter(x => x.p.factory === f?.id).map(x => [x.id, SM.tx(x.n)])
    // a chosen one stays in the list even if its goods are gone
    const list = r.id && !all.some(o => o[0] === r.id) ? [...all, [r.id, exName({ ...r, cb: 0 })] as [string, string]] : all
    return list.filter(([id]) => id === r.id || !rows.some(x => x.k === r.k && x.id === id))
  }
  const put = (k: number, p: Partial<ExRow>) => onChange(rows.map((r, i) => (i === k ? { ...r, ...p } : r)))
  const add = (k: CbEx['k'], t: string) => <button type="button" onClick={() => onChange([...rows, { k, id: '', cb: '' }])} className="flex h-9 items-center gap-1.5 text-[14px] font-medium text-brand hover:underline"><Icon name="plus" size={15} />{t}</button>
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-canvas p-3">
      <b className="text-[14px] font-semibold">{L('Другой процент', 'Басқа пайыз', 'A different percent')}</b>
      {rows.map((r, k) => (
        <div key={k}>
          <div className="grid grid-cols-[minmax(0,1fr)_92px_36px] gap-2">
            <SelectField label={r.k === 'cat' ? L('Категория', 'Санат', 'Category') : L('Товар', 'Тауар', 'Product')} value={r.id} options={options(r)} onPick={id => put(k, { id })} bad={tried && !r.id} />
            <TextField label="%" value={r.cb} onChange={v => put(k, { cb: decimal(v) })} />
            <button type="button" onClick={() => onChange(rows.filter((_, i) => i !== k))} aria-label={L('Убрать', 'Алып тастау', 'Remove')} className="grid h-10 place-items-center rounded-lg text-muted hover:text-[#D92D20]"><Icon name="x" size={16} /></button>
          </div>
          <Problem>{tried && (!r.id || !r.cb ? L('Выберите и укажите процент', 'Таңдап, пайызын көрсетіңіз', 'Choose one and enter a percent') : toNum(r.cb) > 50 ? L('Не больше 50 %', '50 %-дан аспауы керек', 'Up to 50%') : '')}</Problem>
        </div>
      ))}
      <div className="flex gap-5">{add('cat', L('Категория', 'Санат', 'Category'))}{add('item', L('Товар', 'Тауар', 'Product'))}</div>
    </div>
  )
}
