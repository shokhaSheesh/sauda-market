import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { SM } from '../../sm'
import { useSM, L } from '../../sm/useSM'
import { Button } from '../../ui/Button'
import { EmptyState } from '../../ui/EmptyState'
import { Icon } from '../../ui/Icon'
import { MonthCalendar, monthTitle } from '../../ui/MonthCalendar'
import { Sheet } from '../../ui/Sheet'
import { ScreenHeader } from '../shop/ScreenHeader'
import { pastDays, type CashDay } from './courierData'

/** Past days of the courier's cash; a tap opens the day's breakdown. */
export function DayList({ list }: { list: CashDay[] }) {
  const SM = useSM()
  const [open, setOpen] = useState<CashDay | null>(null)
  const rows = (d: CashDay): [string, string][] => [
    [L('Доставлено заказов', 'Жеткізілген тапсырыс', 'Orders delivered'), String(d.n)],
    ...(['now', 'card', 'qr'] as const).map((how): [string, string] => [SM.tx(SM.D.pays[how]), SM.money(d[how])]),
    [L('Всего', 'Барлығы', 'Total'), SM.money(d.now + d.card + d.qr)],
    [L('Наличные принял кассир', 'Қолма-қолды кассир қабылдады', 'Cash accepted by the cashier'), d.ok],
  ]
  return (
    <>
      <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
        {list.map(d => (
          <button key={d.date} type="button" onClick={() => setOpen(d)} className="flex w-full items-center gap-3 py-3 text-left">
            <span className="min-w-0 flex-1">
              <b className="block text-[15px] font-semibold">{SM.date(d.date)}</b>
              <span className="block truncate text-[13px] text-muted">{L('Сдано наличными', 'Қолма-қол тапсырылды', 'Cash handed in')} {SM.money(d.now)}</span>
            </span>
            <b className="shrink-0 text-[14px] font-semibold">{SM.money(d.now + d.card + d.qr)}</b>
            <Icon name="chev-r" size={16} className="shrink-0 text-muted" />
          </button>
        ))}
      </div>
      {open && (
        <Sheet title={SM.date(open.date)} onClose={() => setOpen(null)}>
          <div className="divide-y divide-line pb-4">
            {rows(open).map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-3 text-[14px]"><span className="text-muted">{k}</span><b className="font-medium">{v}</b></div>)}
          </div>
        </Sheet>
      )}
    </>
  )
}

const PAGE = 20
type Period = 'all' | 'week' | 'month' | 'prev' | 'range'

/** First and last day of a period; '' means no limit. */
function limits(p: Period, from: string, to: string): [string, string] {
  const today: string = SM.TODAY, month = today.slice(0, 7)
  if (p === 'week') return [SM.addDays(today, -((new Date(today + 'T12:00:00').getDay() + 6) % 7)), today]
  if (p === 'month') return [`${month}-01`, today]
  if (p === 'prev') { const last: string = SM.addDays(`${month}-01`, -1); return [`${last.slice(0, 7)}-01`, last] }
  return p === 'range' ? [from, to] : ['', '']
}

/** /agent/courier/cash/history (?p=week|month|prev|range&from=&to=): past days by month, with a period filter and its totals. */
export function CashHistory({ onBack }: { onBack: () => void }) {
  useSM()
  const [params, setParams] = useSearchParams()
  const [shown, setShown] = useState(PAGE)
  const [pick, setPick] = useState(false)
  const from = params.get('from') ?? '', to = params.get('to') ?? ''
  const p = (params.get('p') ?? 'all') as Period
  const set = (next: Record<string, string>) => { setShown(PAGE); setParams(next, { replace: true }) }

  const all = pastDays()
  const [a, b] = limits(p, from, to)
  const list = all.filter(d => (!a || d.date >= a) && (!b || d.date <= b))
  const page = list.slice(0, shown)
  const sum = (f: (d: CashDay) => number) => list.reduce((t, d) => t + f(d), 0)
  const cells: [string, string][] = [
    [SM.money(sum(d => d.now + d.card + d.qr)), L('всего', 'барлығы', 'total')],
    [SM.money(sum(d => d.now)), L('наличными', 'қолма-қол', 'in cash')],
    [String(sum(d => d.n)), L('доставлено', 'жеткізілді', 'delivered')],
  ]
  const chips: [Period, string][] = [
    ['all', L('Все', 'Барлығы', 'All')],
    ['week', L('Эта неделя', 'Осы апта', 'This week')],
    ['month', L('Этот месяц', 'Осы ай', 'This month')],
    ['prev', L('Прошлый месяц', 'Өткен ай', 'Last month')],
  ]
  const chip = (on: boolean) => `flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[14px] font-medium ${on ? 'bg-brand text-white' : 'bg-canvas text-ink hover:bg-line'}`
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Прошлые дни', 'Өткен күндер', 'Past days')} onBack={onBack} />
      <div className="flex gap-2 overflow-x-auto bg-white px-4 pb-3 pt-1 [scrollbar-width:none]">
        <button type="button" aria-pressed={p === 'range'} onClick={() => setPick(true)} className={chip(p === 'range')}>
          <Icon name="calendar" size={16} />{p === 'range' ? rangeText(from, to) : L('Даты', 'Күндер', 'Dates')}
        </button>
        {chips.map(([k, t]) => <button key={k} type="button" aria-pressed={p === k} onClick={() => set(k === 'all' ? {} : { p: k })} className={chip(p === k)}>{t}</button>)}
      </div>

      {list.length ? (
        <div className="flex-1 pb-8">
          <div className="mx-4 mt-3 grid grid-cols-3 divide-x divide-line rounded-2xl bg-white py-4">
            {cells.map(([v, label]) => (
              <div key={label} className="px-1.5 text-center">
                <b className="block text-[15px] font-bold leading-tight">{v}</b>
                <span className="mt-0.5 block text-[12px] leading-tight text-muted">{label}</span>
              </div>
            ))}
          </div>
          {[...new Set(page.map(d => d.date.slice(0, 7)))].map(m => (
            <section key={m}>
              <h3 className="px-4 pb-2 pt-4 text-[14px] font-semibold text-muted">{monthTitle(m)}</h3>
              <DayList list={page.filter(d => d.date.startsWith(m))} />
            </section>
          ))}
          {list.length > shown && (
            <button type="button" onClick={() => setShown(n => n + PAGE)} className="mx-4 mt-3 h-11 w-[calc(100%-32px)] rounded-[10px] bg-white text-[15px] font-semibold text-brand hover:bg-line">
              {L('Показать ещё', 'Тағы көрсету', 'Show more')} · {list.length - shown}
            </button>
          )}
        </div>
      ) : <EmptyState title={L('За эти дни доставок нет', 'Бұл күндері жеткізу болмаған', 'No deliveries on these days')} />}
      {pick && <PeriodSheet from={from} to={to} onClose={() => setPick(false)} onApply={(f, t) => { set({ p: 'range', from: f, to: t }); setPick(false) }} />}
    </div>
  )
}

const rangeText = (from: string, to: string) => (from === to ? SM.date(from) : `${SM.date(from)} – ${SM.date(to)}`)

/** First tap picks the start, second the end; one tap alone is a single day. */
function PeriodSheet({ from, to, onClose, onApply }: { from: string; to: string; onClose: () => void; onApply: (from: string, to: string) => void }) {
  const max: string = SM.addDays(SM.TODAY, -1)
  const [r, setR] = useState<[string, string?]>([from, to || undefined])
  const tap = (d: string) => setR(([a, b]) => (!a || b ? [d] : d < a ? [d, a] : [a, d]))
  return (
    <Sheet title={L('Выберите даты', 'Күндерді таңдаңыз', 'Choose dates')} onClose={onClose}
      footer={<Button disabled={!r[0]} onClick={() => onApply(r[0], r[1] ?? r[0])}>{r[0] ? `${L('Показать', 'Көрсету', 'Show')} ${rangeText(r[0], r[1] ?? r[0])}` : L('Показать', 'Көрсету', 'Show')}</Button>}>
      <MonthCalendar value={to || max} range={r} max={max} onPick={tap} />
    </Sheet>
  )
}
