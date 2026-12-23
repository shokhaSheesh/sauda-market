import { useState } from 'react'
import { useSM, L } from '../../../sm/useSM'
import { monthTitle } from '../../../ui/MonthCalendar'
import type { Month } from './overviewData'

/** A round top for the axis: 1, 2, 2.5, 5 or 10 × a power of ten. */
const niceTop = (v: number): number => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(x => x >= v)! }

/** Turnover by month. Hover or focus on a month shows its numbers. */
export function MonthBars({ months }: { months: Month[] }) {
  const SM = useSM()
  const [on, setOn] = useState(-1)
  const top = niceTop(Math.max(...months.map(m => m.t.sum))), last = months.length - 1
  const short = (v: number): string => (v >= 1e6 ? `${SM.num(v / 1e6, v % 1e6 ? 1 : 0)} ${L('млн', 'млн', 'M')}` : v ? `${SM.num(v / 1e3)} ${L('тыс.', 'мың', 'K')}` : '0')
  const name = (i: number) => monthTitle(months[i].ym).split(' ')[0]
  return (
    <div className="flex gap-3 pt-6">
      <div className="relative h-[200px] w-14 shrink-0 text-right text-[12px] tabular-nums text-muted">
        {[1, .5, 0].map(k => <span key={k} className="absolute right-0 translate-y-1/2 whitespace-nowrap" style={{ bottom: `${k * 100}%` }}>{short(top * k)}</span>)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-[200px]">
          {[1, .5, 0].map(k => <span key={k} className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${k * 100}%` }} />)}
          <div className="absolute inset-0 flex">
            {months.map((m, i) => (
              <button key={m.ym} type="button" onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(-1)} onFocus={() => setOn(i)} onBlur={() => setOn(-1)}
                aria-label={`${monthTitle(m.ym)}: ${SM.money(m.t.sum)}, ${L('заказов', 'тапсырыс', 'orders')} ${m.t.orders}`} className="relative flex h-full flex-1 cursor-default items-end justify-center outline-none">
                <span className={`w-6 rounded-t-[4px] ${on === i ? 'bg-brand-600' : 'bg-brand'}`} style={{ height: `${(100 * m.t.sum) / top}%` }} />
                {i === last && on < 0 && <span className="absolute whitespace-nowrap text-[13px] font-semibold" style={{ bottom: `calc(${(100 * m.t.sum) / top}% + 6px)` }}>{short(m.t.sum)}</span>}
                {on === i && (
                  <span className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-xl bg-white px-3 py-2 text-left text-[13px] shadow-xl ring-1 ring-black/5 ${i === last ? 'right-0' : i ? 'left-1/2 -translate-x-1/2' : 'left-0'}`} style={{ bottom: `calc(${Math.min(62, (100 * m.t.sum) / top)}% + 8px)` }}>
                    <b className="block text-[15px] font-semibold">{SM.money(m.t.sum)}</b>
                    <span className="block text-muted">{monthTitle(m.ym)}{i === last && ` · ${L('до', '', 'until')} ${SM.date(SM.TODAY)}`}</span>
                    <span className="block text-muted">{L('Заказов', 'Тапсырыс', 'Orders')}: {SM.num(m.t.orders)}</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="flex pt-2 text-[13px] text-muted">{months.map((m, i) => <span key={m.ym} className={`flex-1 text-center ${i === on ? 'text-ink' : ''}`}>{name(i)}</span>)}</div>
      </div>
    </div>
  )
}
