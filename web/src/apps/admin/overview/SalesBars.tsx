import { useState } from 'react'
import { useSM, L } from '../../../sm/useSM'
import { monthTitle } from '../../../ui/MonthCalendar'
import type { Bar } from './overviewData'
import { barTitle, type Unit } from './period'

/** A round top for the axis: 1, 2, 2.5, 5 or 10 × a power of ten. */
const niceTop = (v: number): number => { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(x => x >= v)! }

/** Turnover by day, month or year. Hover or focus on a bar shows its numbers. `focus` = the chosen day among its neighbours. */
export function SalesBars({ bars, unit, focus }: { bars: Bar[]; unit: Unit; focus?: string }) {
  const SM = useSM()
  const [on, setOn] = useState(-1)
  const max = Math.max(0, ...bars.map(b => b.t.sum)), top = niceTop(max || 1e6), last = bars.length - 1
  // one bar carries its number: the chosen or current one, among many days the biggest
  const mark = bars.length > 12 ? bars.findIndex(b => b.t.sum === max) : last
  const every = Math.ceil(bars.length / 12)
  const short = (v: number): string => (v >= 1e6 ? `${SM.num(v / 1e6, v % 1e6 ? 1 : 0)} ${L('млн', 'млн', 'M')}` : v ? `${SM.num(Math.round(v / 1e3))} ${L('тыс.', 'мың', 'K')}` : '0')
  const name = (key: string) => (unit === 'day' ? (bars.length > 12 ? String(+key.slice(8)) : SM.date(key)) : unit === 'month' ? monthTitle(key).split(' ')[0].slice(0, bars.length > 8 ? 3 : 20) : key)
  return (
    <div className="flex gap-3 pt-6">
      <div className="relative h-[200px] w-14 shrink-0 text-right text-[12px] tabular-nums text-muted">
        {[1, .5, 0].map(k => <span key={k} className="absolute right-0 translate-y-1/2 whitespace-nowrap" style={{ bottom: `${k * 100}%` }}>{short(top * k)}</span>)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="relative h-[200px]">
          {[1, .5, 0].map(k => <span key={k} className="absolute inset-x-0 h-px bg-line" style={{ bottom: `${k * 100}%` }} />)}
          <div className="absolute inset-0 flex">
            {bars.map((b, i) => (
              <button key={b.key} type="button" onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(-1)} onFocus={() => setOn(i)} onBlur={() => setOn(-1)}
                aria-label={`${barTitle(unit, b.key)}: ${SM.money(b.t.sum)}, ${L('заказов', 'тапсырыс', 'orders')} ${b.t.orders}`} className="relative flex h-full min-w-0 flex-1 cursor-default items-end justify-center outline-none">
                <span className={`w-[70%] max-w-6 rounded-t-[4px] ${on === i ? 'bg-brand-600' : focus && b.key !== focus ? 'bg-brand/30' : 'bg-brand'}`} style={{ height: `${(100 * b.t.sum) / top}%` }} />
                {i === mark && on < 0 && b.t.sum > 0 && <span className="absolute whitespace-nowrap bg-white px-1 text-[13px] font-semibold" style={{ bottom: `calc(${(100 * b.t.sum) / top}% + 4px)` }}>{short(b.t.sum)}</span>}
                {on === i && (
                  <span className={`pointer-events-none absolute z-10 whitespace-nowrap rounded-xl bg-white px-3 py-2 text-left text-[13px] shadow-xl ring-1 ring-black/5 ${i > last * .8 ? 'right-0' : i < last * .2 ? 'left-0' : 'left-1/2 -translate-x-1/2'}`} style={{ bottom: `calc(${Math.min(62, (100 * b.t.sum) / top)}% + 8px)` }}>
                    <b className="block text-[15px] font-semibold">{SM.money(b.t.sum)}</b>
                    <span className="block text-muted">{barTitle(unit, b.key)}</span>
                    <span className="block text-muted">{L('Заказов', 'Тапсырыс', 'Orders')}: {SM.num(b.t.orders)}</span>
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="flex pt-2 text-[13px] text-muted">{bars.map((b, i) => <span key={b.key} className={`min-w-0 flex-1 whitespace-nowrap text-center ${i === on || b.key === focus ? 'text-ink' : ''}`}>{i % every ? '' : name(b.key)}</span>)}</div>
      </div>
    </div>
  )
}
