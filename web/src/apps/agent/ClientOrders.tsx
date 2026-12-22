import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { EmptyState } from '../../ui/EmptyState'
import { ProductImg } from '../../ui/ProductImg'
import { Sheet } from '../../ui/Sheet'
import { monthTitle } from '../../ui/MonthCalendar'
import { ScreenHeader } from '../shop/ScreenHeader'
import { STATUS_C, isDone } from '../shop/Orders'
import { unitN } from '../shop/units'
import { allOrdersOf } from './orderHistory'

const PAGE = 20

/** /agent/clients/:id/orders: every order of the client by month, with search and a filter; 20 at a time. */
export function ClientOrders({ id, onBack }: { id: string; onBack: () => void }) {
  const SM = useSM()
  const [params, setParams] = useSearchParams()
  const [shown, setShown] = useState(PAGE)
  const [open, setOpen] = useState<any>(null)
  const q = params.get('q') ?? '', f = params.get('f') ?? 'all'
  const set = (k: string, v: string) => { setShown(PAGE); setParams(p => { if (v) p.set(k, v); else p.delete(k); return p }, { replace: true }) }

  const all = SM.shop(id) ? allOrdersOf(id) : []
  const active = all.filter(o => !isDone(o)), done = all.filter(isDone)
  const digits = q.replace(/\D/g, '')
  const list = (f === 'active' ? active : f === 'done' ? done : all).filter(o => !q.trim() || (digits && o.id.includes(digits)))
  const page = list.slice(0, shown)
  const months = [...new Set(page.map(o => o.date.slice(0, 7)))]
  const tabs: [string, string, number][] = [
    ['all', L('Все', 'Барлығы', 'All'), all.length],
    ['active', L('Активные', 'Белсенді', 'Active'), active.length],
    ['done', L('Завершённые', 'Аяқталған', 'Completed'), done.length],
  ]

  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Заказы клиента', 'Клиент тапсырыстары', 'Client’s orders')} onBack={onBack} />
      <div className="bg-white pb-3">
        <div className="mx-4 mt-1 flex h-11 items-center gap-2 rounded-xl bg-canvas pl-3 pr-1 focus-within:ring-2 focus-within:ring-brand/70">
          <Icon name="search" size={18} className="shrink-0 text-muted" />
          <input type="search" inputMode="numeric" value={q} onChange={e => set('q', e.target.value)} placeholder={L('Номер заказа', 'Тапсырыс нөмірі', 'Order number')}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
          {q && <button type="button" onClick={() => set('q', '')} aria-label={L('Очистить', 'Тазалау', 'Clear')} className="grid size-9 place-items-center text-muted"><Icon name="x" size={16} /></button>}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
          {tabs.map(([k, t, n]) => (
            <button key={k} type="button" aria-pressed={f === k} onClick={() => set('f', k === 'all' ? '' : k)}
              className={`h-9 shrink-0 whitespace-nowrap rounded-full px-3.5 text-[14px] font-medium ${f === k ? 'bg-brand text-white' : 'bg-canvas text-ink hover:bg-line'}`}>
              {t}<span className={`ml-1.5 ${f === k ? 'text-white/75' : 'text-muted'}`}>{n}</span>
            </button>
          ))}
        </div>
      </div>

      {page.length ? (
        <div className="pb-8">
          {months.map(m => (
            <section key={m}>
              <h3 className="px-4 pb-2 pt-4 text-[14px] font-semibold text-muted">{monthTitle(m)}</h3>
              <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
                {page.filter(o => o.date.startsWith(m)).map(o => <OrderRow key={o.id} o={o} onClick={() => setOpen(o)} />)}
              </div>
            </section>
          ))}
          {list.length > shown && (
            <button type="button" onClick={() => setShown(n => n + PAGE)} className="mx-4 mt-3 h-11 w-[calc(100%-32px)] rounded-[10px] bg-white text-[15px] font-semibold text-brand hover:bg-line">
              {L('Показать ещё', 'Тағы көрсету', 'Show more')} · {list.length - shown}
            </button>
          )}
        </div>
      ) : <EmptyState title={q ? L('Ничего не найдено', 'Ештеңе табылмады', 'Nothing found') : L('Заказов нет', 'Тапсырыс жоқ', 'No orders')} />}
      {open && <OrderSheet o={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/** Number, date, sum, status (client card and the full list). */
export function OrderRow({ o, onClick }: { o: any; onClick: () => void }) {
  const SM = useSM()
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center justify-between gap-3 py-3 text-left">
      <span className="min-w-0">
        <b className="block text-[15px] font-medium">{o.id}</b>
        <span className="text-[13px] text-muted">{SM.date(o.date)}</span>
      </span>
      <span className="text-right">
        <b className="block text-[15px] font-semibold">{SM.money(o.total)}</b>
        <span className="text-[13px]" style={{ color: (STATUS_C[o.status] || STATUS_C.new)[1] }}>{SM.status(o.status)}</span>
      </span>
    </button>
  )
}

/** What was in the order. */
export function OrderSheet({ o, onClose }: { o: any; onClose: () => void }) {
  const SM = useSM()
  return (
    <Sheet title={o.id} onClose={onClose}>
      <p className="text-center text-[14px] text-muted">{SM.date(o.date, true)} · <span style={{ color: (STATUS_C[o.status] || STATUS_C.new)[1] }}>{SM.status(o.status)}</span></p>
      <div className="mt-2 divide-y divide-line">
        {o.items.map((i: any) => {
          const p = SM.prod(i.pid)
          return (
            <div key={i.pid + (i.gift ? 'g' : '')} className="flex items-center gap-3 py-3">
              <ProductImg p={p} className="size-12 shrink-0 rounded-lg" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[14px] leading-snug">{SM.pname(p)}</span>
                <span className="block text-[13px] text-muted">{unitN(p.unit, i.qty)}{i.gift ? '' : ` × ${SM.money(i.price)}`}</span>
              </span>
              <b className="text-[14px] font-semibold">{i.gift ? L('Подарок', 'Сыйлық', 'Gift') : SM.money(i.qty * i.price)}</b>
            </div>
          )
        })}
      </div>
      <div className="space-y-2 border-t border-line pb-4 pt-3 text-[14px]">
        <div className="flex justify-between"><span className="text-muted">{L('Оплата', 'Төлем', 'Payment')}</span><span>{SM.tx(SM.D.pays[o.pay]) || o.pay}</span></div>
        <div className="flex items-baseline justify-between"><span className="text-muted">{L('Итого', 'Барлығы', 'Total')}</span><b className="text-[18px] font-bold">{SM.money(o.total)}</b></div>
      </div>
    </Sheet>
  )
}
