import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { ProductImg } from '../../ui/ProductImg'
import { ScreenHeader } from './ScreenHeader'
import { TAB_H, addDays, linesWord } from './order'
import type { Open } from './Home'
import { myRating } from './reviewData'

export const myOrders = (SM: any): any[] => SM.orders().filter((o: any) => o.shop === SM.D.me.shop)
export const isDone = (o: any) => o.status === 'delivered' || o.status === 'cancelled'

/** Status pill colours (prototype palette). */
export const STATUS_C: Record<string, [string, string]> = {
  new: ['#EAF1FF', '#1D5BE8'], erp: ['#F1EBFF', '#6E3FD9'], picking: ['#FFF4E0', '#A35A00'],
  shipping: ['#E3F6FB', '#0A7EA0'], delivered: ['#E8F8EE', '#1E9E4A'], cancelled: ['#FFEDEC', '#D92D20'],
}
export function StatusPill({ s }: { s: string }) {
  const SM = useSM(); const [bg, fg] = STATUS_C[s] || STATUS_C.new
  return <span className="shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-none" style={{ background: bg, color: fg }}>{SM.status(s)}</span>
}

/** Day the order was delivered (demo orders from past days have no saved date: two days after the order). */
export function deliveredOn(SM: any, o: any): string {
  const d = addDays(o.date, 2)
  return SM.hist(o.id).delivered || d > SM.TODAY ? SM.TODAY : d
}

/** «18–19 дек»: expected delivery window, 2–3 days after the order date; «сегодня» once the van has left. */
export function etaOf(SM: any, o: any) {
  if (o.status === 'shipping') return L('сегодня', 'бүгін', 'today')
  const a = SM.date(addDays(o.date, 2)), b = SM.date(addDays(o.date, 3))
  const [da, ma] = a.split(' '), [db, mb] = b.split(' ')
  return ma === mb ? `${da}–${db} ${mb}` : `${a} – ${b}`
}

/** /shop/orders — Активные / Завершённые, one card per order. */
export function Orders({ onOpen }: { onOpen: Open }) {
  const SM = useSM()
  const all = myOrders(SM)
  const active = all.filter(o => !isDone(o)), done = all.filter(isDone)
  const [tab, setTab] = useState<'active' | 'done'>(active.length ? 'active' : 'done')
  const list = tab === 'active' ? active : done

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <ScreenHeader title={L('Заказы', 'Тапсырыстар', 'Orders')} />
      <div className="mx-4 mt-2 grid grid-cols-2 gap-1 rounded-[14px] bg-[#E4E6EA] p-1">
        {([['active', L('Активные', 'Белсенді', 'Active'), active.length], ['done', L('Завершённые', 'Аяқталған', 'Completed'), done.length]] as const).map(([k, t, n]) => (
          <button key={k} type="button" onClick={() => setTab(k)} aria-pressed={tab === k}
            className={`h-9 rounded-[10px] text-[13.5px] font-semibold transition-all ${tab === k ? 'bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,.1)]' : 'text-[#5F6268] hover:text-ink'}`}>
            {t}{n > 0 && <span className={`ml-1.5 ${tab === k ? 'text-muted' : 'text-[#8A8D93]'}`}>{n}</span>}
          </button>
        ))}
      </div>

      {list.length ? (
        <div className="flex flex-col gap-3 px-4 pb-6 pt-3">
          {list.map(o => <OrderCard key={o.id} o={o} onClick={() => onOpen('orders/' + o.id)} />)}
        </div>
      ) : (
        <EmptyState bottom={TAB_H} className="bg-white"
          title={tab === 'active' ? L('Активных заказов нет', 'Белсенді тапсырыс жоқ', 'No active orders') : L('Пока нет завершённых заказов', 'Аяқталған тапсырыс әлі жоқ', 'No completed orders yet')}
          text={tab === 'active' ? L('Оформите заказ — здесь можно будет следить за доставкой', 'Тапсырыс беріңіз — мұнда жеткізуді бақылайсыз', 'Place an order to track its delivery here') : undefined}
          actions={tab === 'active' ? <Button onClick={() => onOpen('catalog')}>{L('Перейти в каталог', 'Каталогқа өту', 'Browse the catalogue')}</Button> : undefined} />
      )}
    </div>
  )
}

function OrderCard({ o, onClick }: { o: any; onClick: () => void }) {
  const SM = useSM()
  const items = o.items.filter((i: any) => !i.gift)
  const total = o.total - (o.cb || 0)
  return (
    <button type="button" onClick={onClick} className="rounded-2xl bg-white p-4 text-left transition-shadow hover:shadow-[0_4px_16px_rgba(0,0,0,.06)]">
      <div className="flex items-center gap-2">
        <b className="flex-1 text-[15px] font-semibold">{L('Заказ', 'Тапсырыс', 'Order')} {o.id}</b>
        <StatusPill s={o.status} />
      </div>
      <span className="mt-0.5 block text-[13px] text-muted">
        {SM.date(o.date)}, {o.time}
        {!isDone(o) && <> · {L('доставка', 'жеткізу', 'delivery')} {etaOf(SM, o)}</>}
        {o.status === 'delivered' && items.some((i: any) => !myRating(i.pid)) && <> · <span className="font-medium text-brand">{L('оцените товары', 'бағалаңыз', 'rate products')}</span></>}
      </span>
      <div className="mt-3 flex items-center">
        <span className="flex flex-1">
          {items.slice(0, 4).map((i: any, k: number) => (
            <span key={i.pid} className="relative -ml-2 size-11 overflow-hidden rounded-xl border-2 border-white bg-[#F6F7F9] first:ml-0" style={{ zIndex: 5 - k }}>
              <span className="absolute inset-1"><ProductImg p={SM.prod(i.pid)} className="mix-blend-multiply" /></span>
            </span>
          ))}
          {items.length > 4 && <span className="-ml-2 grid size-11 place-items-center rounded-xl border-2 border-white bg-canvas text-[12px] font-semibold text-muted">+{items.length - 4}</span>}
        </span>
        <span className="text-right">
          <b className="block text-[16px] font-bold">{SM.money(total)}</b>
          <span className="block text-[12px] text-muted">{items.length} {linesWord(items.length)}</span>
        </span>
      </div>
    </button>
  )
}
