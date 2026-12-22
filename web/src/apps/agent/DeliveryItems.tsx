import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { ProductThumb } from '../../ui/ProductThumb'
import { ScreenHeader } from '../shop/ScreenHeader'
import { dirOptions } from '../../sm/directories'
import { unitN } from '../shop/units'
import { orderLines, type Line, type Ret } from './courierData'

/** Items shown on the order page; longer orders open the full list. */
export const SHORT = 5
/** From this many items a list gets a search field. */
export const SEARCH_FROM = 8

/** What is returned from a product, one line per reason, in a box under its row.
 *  With onEdit the lines are buttons; onAdd adds a return with another reason. */
export function ReturnBox({ i, ret, onEdit, onAdd }: { i: any; ret: Ret[]; onEdit?: (at: number) => void; onAdd?: () => void }) {
  const SM = useSM()
  const names = Object.fromEntries(dirOptions('returnReasons')), unit = SM.prod(i.pid).unit
  const line = 'flex w-full items-center gap-3 py-2.5 text-left'
  return (
    <div className="pb-3">
      <div className="divide-y divide-line rounded-xl bg-canvas px-3">
        {ret.map((r, at) => {
          const body = (
            <>
              <span className="min-w-0 flex-1">
                <b className="block text-[14px] font-semibold text-[#DC2626]">{L('Возврат', 'Қайтару', 'Return')} {unitN(unit, r.n)}</b>
                {names[r.why] && <span className="block truncate text-[13px] text-muted">{names[r.why]}</span>}
              </span>
              <b className="shrink-0 text-[14px] font-semibold text-[#DC2626]">−{SM.money(r.n * i.price)}</b>
              {onEdit && <Icon name="chev-r" size={16} className="shrink-0 text-muted" />}
            </>
          )
          return onEdit ? <button key={at} type="button" onClick={() => onEdit(at)} className={line}>{body}</button> : <div key={at} className={line}>{body}</div>
        })}
        {onAdd && (
          <button type="button" onClick={onAdd} className="flex h-11 w-full items-center gap-1.5 text-[14px] font-medium text-brand">
            <Icon name="plus" size={16} />{L('Другая причина', 'Басқа себеп', 'Another reason')}
          </button>
        )}
      </div>
    </div>
  )
}

export function ItemRow({ i, ret }: Line) {
  return ret ? <div><Row i={i} /><ReturnBox i={i} ret={ret} /></div> : <Row i={i} />
}

function Row({ i }: { i: any }) {
  const SM = useSM()
  const p = SM.prod(i.pid)
  return (
    <div className="flex items-center gap-3 py-3">
      <ProductThumb p={p} />
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 text-[14px] leading-[19px]">{SM.pname(p)}</span>
        <span className="mt-0.5 block text-[13px] text-muted">{i.qty ? <><b className="text-[14px] font-semibold text-ink">{unitN(p.unit, i.qty)}</b>{!i.gift && ` × ${SM.money(i.price)}`}</> : L('Не принято', 'Қабылданбады', 'Not accepted')}</span>
      </span>
      {i.gift ? <span className="shrink-0 text-[13px] text-[#16A34A]">{L('Подарок', 'Сыйлық', 'Gift')}</span>
        : i.qty > 0 && <b className="shrink-0 text-[14px] font-semibold">{SM.money(i.qty * i.price)}</b>}
    </div>
  )
}

export function ItemSearch({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="mx-4 mt-3 flex h-11 items-center gap-2 rounded-xl bg-white px-3.5 text-muted">
      <Icon name="search" size={18} />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={L('Найти товар', 'Тауарды іздеу', 'Find a product')}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted" />
      {value && <button type="button" onClick={() => onChange('')} aria-label={L('Очистить', 'Тазалау', 'Clear')}><Icon name="x" size={16} /></button>}
    </label>
  )
}

/** Items whose name matches the search. */
export function useItemSearch(items: Line[]) {
  const SM = useSM()
  const [q, setQ] = useState('')
  const s = q.trim().toLowerCase()
  return { q, setQ, found: s ? items.filter(({ i }) => String(SM.pname(SM.prod(i.pid))).toLowerCase().includes(s)) : items }
}

export const NotFound = () => <p className="px-8 pt-10 text-center text-sm text-muted">{L('Ничего не найдено', 'Ештеңе табылмады', 'Nothing found')}</p>

/** /agent/courier/:id/items: every product of the order, with search. */
export function DeliveryItems({ id, onBack }: { id: string; onBack: () => void }) {
  const SM = useSM()
  const o = SM.order(id)
  const items = o ? orderLines(o) : []
  const { q, setQ, found } = useItemSearch(items)
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={`${L('Товары', 'Тауарлар', 'Items')} · ${items.length}`} onBack={onBack} />
      <div className="flex-1 pb-8">
        <ItemSearch value={q} onChange={setQ} />
        {found.length ? <div className="mx-4 mt-3 divide-y divide-line rounded-2xl bg-white px-4">{found.map(l => <ItemRow key={l.i.pid + (l.i.gift ? 'g' : '')} {...l} />)}</div> : <NotFound />}
      </div>
    </div>
  )
}
