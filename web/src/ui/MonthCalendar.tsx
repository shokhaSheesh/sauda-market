import { useState } from 'react'
import { SM } from '../sm'
import { L } from '../sm/useSM'
import { Icon } from './Icon'

const pad = (n: number) => String(n).padStart(2, '0')
const locale = () => L('ru-RU', 'kk-KZ', 'en-GB')
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** «Пт, 18 декабря» */
export const dayTitle = (iso: string) => cap(new Date(iso + 'T12:00:00').toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'long' }))
export const weekday = (iso: string) => cap(new Date(iso + 'T12:00:00').toLocaleDateString(locale(), { weekday: 'short' }))

/** '2026-12' → «Декабрь 2026» */
export const monthTitle = (ym: string) => `${cap(new Date(ym + '-01T12:00:00').toLocaleDateString(locale(), { month: 'long' }))} ${ym.slice(0, 4)}`

/** Month grid, Monday first. `marks` puts a dot under days that have something; days before `min` and after `max` can't be picked.
 *  `range` shows a picked period: both ends filled, the days between tinted. */
export function MonthCalendar({ value, onPick, marks, min, max, range }: { value: string; onPick: (iso: string) => void; marks?: Set<string>; min?: string; max?: string; range?: [string, string?] }) {
  const [ym, setYm] = useState(value.slice(0, 7))
  const [y, m] = ym.split('-').map(Number)
  const shift = (n: number) => { const d = new Date(y, m - 1 + n, 1, 12); setYm(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`) }
  const lead = (new Date(y, m - 1, 1, 12).getDay() + 6) % 7
  const days = new Date(y, m, 0, 12).getDate()
  const canPrev = !min || ym > min.slice(0, 7)
  const canNext = !max || ym < max.slice(0, 7)
  const nav = 'grid size-9 place-items-center rounded-full hover:bg-canvas disabled:opacity-25'
  return (
    <div>
      <div className="flex items-center justify-between pb-1">
        <button type="button" className={nav} disabled={!canPrev} onClick={() => shift(-1)} aria-label={L('Предыдущий месяц', 'Алдыңғы ай', 'Previous month')}><Icon name="chev-l" size={18} /></button>
        <b className="text-[16px] font-semibold">{monthTitle(ym)}</b>
        <button type="button" className={nav} disabled={!canNext} onClick={() => shift(1)} aria-label={L('Следующий месяц', 'Келесі ай', 'Next month')}><Icon name="chev-r" size={18} /></button>
      </div>
      <div className="grid grid-cols-7 text-center">
        {/* 2024-01-01 is a Monday */}
        {[1, 2, 3, 4, 5, 6, 7].map(d => <span key={d} className="py-1 text-[12px] text-muted">{weekday(`2024-01-0${d}`)}</span>)}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${ym}-${pad(i + 1)}`
          const on = range ? range.includes(iso) : iso === value, today = iso === SM.TODAY
          const mid = !!range?.[1] && iso > range[0] && iso < range[1]
          return (
            <button key={iso} type="button" disabled={(!!min && iso < min) || (!!max && iso > max)} aria-pressed={on} aria-label={dayTitle(iso)} onClick={() => onPick(iso)}
              style={i === 0 ? { gridColumnStart: lead + 1 } : undefined}
              className={`group grid h-11 place-items-center disabled:opacity-30 ${mid ? 'bg-brand/10' : ''}`}>
              <span className={`relative grid size-10 place-items-center rounded-full text-[15px] tabular-nums ${on ? 'bg-brand font-semibold text-white' : today ? 'font-bold text-brand group-hover:bg-canvas' : 'group-hover:bg-canvas'}`}>
                {i + 1}
                {marks?.has(iso) && <i className={`absolute bottom-1 size-1 rounded-full ${on ? 'bg-white' : 'bg-brand'}`} />}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
