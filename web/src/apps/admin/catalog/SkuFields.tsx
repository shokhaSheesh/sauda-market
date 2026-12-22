import type { ReactNode } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { MEASURES, type T3 } from '../../../sm/catalog'
import { SelectField } from '../ui/SelectField'
import { Switch } from '../ui/Switch'
import { TextField } from '../ui/TextField'
import { clean, sizeAxis, toNum, type Form, type Row, type RowField } from './cardForm'

export type Put = (p: Partial<Row>) => void
export const Problem = ({ children }: { children?: ReactNode }) => (children ? <p role="alert" className="mt-1 px-1 text-[13px] text-[#D92D20]">{children}</p> : null)
export const fieldName = (k: RowField): string => ({
  name: L('Название', 'Атауы', 'Name'), barcode: L('Штрихкод', 'Штрихкод', 'Barcode'), code2: L('Штрихкод упаковки', 'Қаптама штрихкоды', 'Pack barcode'), price: L('Цена', 'Бағасы', 'Price'),
  per: L('Штук в упаковке', 'Қаптамадағы дана', 'Pieces per pack'), kg: L('Вес упаковки', 'Қаптама салмағы', 'Pack weight'), minQty: L('Мин. заказ', 'Ең аз тапсырыс', 'Min. order'), size: L('В одной штуке', 'Бір данада', 'In one piece'),
})[k]
export const measureOptions = (group?: string): [string, string][] => Object.entries(MEASURES).filter(([, m]) => !group || m.group === group).map(([id, m]) => [id, SM.tx(m.n)])

/** Name in three languages. Russian is required; the rest falls back to it. */
export function NameFields({ label, value, onChange, error, autoFocus }: { label: string; value: T3; onChange: (v: T3) => void; error?: string; autoFocus?: boolean }) {
  return (
    <>
      {(['ru', 'kk', 'en'] as const).map(l => (
        <div key={l}>
          <TextField autoFocus={autoFocus && l === 'ru'} label={l === 'ru' ? label : `${label} (${l === 'kk' ? L('каз.', 'қаз.', 'Kazakh') : L('англ.', 'ағыл.', 'English')})`} value={value[l]} placeholder={l === 'ru' ? '' : value.ru} onChange={v => onChange({ ...value, [l]: v })} />
          {l === 'ru' && <Problem>{error}</Problem>}
        </div>
      ))}
    </>
  )
}

/** Everything that belongs to one barcode. Used for a product without variations and in the variation's dialog. */
export function SkuFields({ f, r, put, err = {} }: { f: Form; r: Row; put: Put; err?: Partial<Record<RowField, string>> }) {
  const box = (k: RowField, el: ReactNode) => <div>{el}<Problem>{err[k]}</Problem></div>
  const field = (k: 'barcode' | 'code2' | 'price' | 'per' | 'kg' | 'minQty', label: string, more?: { numeric?: boolean; placeholder?: string }) =>
    box(k, <TextField label={label} value={r[k]} onChange={v => put({ [k]: clean(k, v) })} {...more} />)
  const piece = toNum(r.price) && toNum(r.per) > 1 ? Math.round(toNum(r.price) / toNum(r.per)) : 0
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
      {field('barcode', L('Штрихкод штуки', 'Дананың штрихкоды', 'Barcode of a piece'))}
      {field('code2', L('Штрихкод упаковки', 'Қаптама штрихкоды', 'Barcode of a pack'), { placeholder: L('если отличается', 'бөлек болса', 'if different') })}
      <div>
        <TextField numeric label={L('Цена за упаковку, ₸', 'Қаптама бағасы, ₸', 'Price per pack, ₸')} value={r.price} onChange={v => put({ price: v })} />
        <Problem>{err.price}</Problem>
        {piece > 0 && !err.price && <p className="mt-1 px-1 text-[13px] text-muted">{SM.money(piece)} {L('за штуку', 'данасы', 'per piece')}</p>}
      </div>
      {field('per', L('Штук в упаковке', 'Қаптамадағы дана', 'Pieces per pack'), { numeric: true })}
      {!sizeAxis(f) && box('size', (
        <div className="grid grid-cols-[minmax(0,1fr)_104px] gap-2">
          <TextField label={L('В одной штуке', 'Бір данада', 'In one piece')} value={r.size} onChange={v => put({ size: clean('size', v) })} placeholder="0,5" />
          <SelectField label="" value={r.sizeU} options={measureOptions()} onPick={v => put({ sizeU: v })} />
        </div>
      ))}
      {field('kg', L('Вес упаковки, кг', 'Қаптама салмағы, кг', 'Pack weight, kg'))}
      {field('minQty', L('Мин. заказ, упаковок', 'Ең аз тапсырыс, қаптама', 'Min. order, packs'), { numeric: true })}
      <TextField numeric label={L('Остаток у завода, упаковок', 'Зауыттағы қалдық, қаптама', 'In stock at the factory, packs')} value={r.stock} onChange={v => put({ stock: v })} placeholder="0" />
      <Switch label={L('В продаже', 'Сатылымда', 'On sale')} on={!r.off} onChange={on => put({ off: !on })} />
      <Switch label={L('Метка «Хит»', '«Хит» белгісі', '“Hit” badge')} on={r.hit} onChange={hit => put({ hit })} />
    </div>
  )
}
