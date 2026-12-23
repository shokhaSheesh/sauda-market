import { useState } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { MonthCalendar, monthTitle } from '../../../ui/MonthCalendar'
import { usePopover } from '../ui/usePopover'
import { useQuery } from '../ui/useQuery'
import { BYS, monthsOf, stepAt, type By, type Period } from './period'

const arrow = 'grid size-10 place-items-center rounded-[10px] border border-line bg-white hover:bg-canvas disabled:opacity-35 disabled:hover:bg-white'
const cell = (on: boolean, now: boolean) => `h-10 rounded-[10px] text-[14px] disabled:opacity-30 ${on ? 'bg-brand font-semibold text-white' : now ? 'font-bold text-brand hover:bg-canvas' : 'hover:bg-canvas'}`

/** Day / month / year / all time / dates, then which one exactly. Switching to another unit always starts from the current day, month or year. */
export function PeriodPicker({ p, first }: { p: Period; first: string }) {
  const { set } = useQuery()
  const { open, setOpen, ref } = usePopover<HTMLDivElement>()
  const unit = (by: By) => { if (by !== p.by) set({ by: by === 'month' ? '' : by, at: '', from: '', to: '' }); setOpen(by === 'custom') }
  const pick = (at: string) => { set({ at }); setOpen(false) }
  const prev = stepAt(p, -1, first), next = stepAt(p, 1, first), stepper = p.by !== 'all' && p.by !== 'custom'
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div role="group" aria-label={L('Показать за', 'Кезең', 'Show for')} className="flex h-10 rounded-[10px] border border-line bg-white p-[3px]">
        {BYS.map(b => <button key={b.id} type="button" aria-pressed={p.by === b.id} onClick={() => unit(b.id)} className={`whitespace-nowrap rounded-[7px] px-3.5 text-[14px] font-medium ${p.by === b.id ? 'bg-brand-050 text-brand' : 'text-ink/70 hover:text-ink'}`}>{b.t()}</button>)}
      </div>
      {p.by !== 'all' && (
        <div className="flex gap-1.5">
          {stepper && <button type="button" className={arrow} disabled={!prev} onClick={() => pick(prev)} aria-label={L('Раньше', 'Ертерек', 'Earlier')}><Icon name="chev-l" size={17} /></button>}
          <div ref={ref} className="relative">
            <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)} className={`flex h-10 min-w-[170px] items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border bg-white px-3 text-[14px] font-medium ${open ? 'border-brand' : 'border-line hover:border-[#C4C6CC]'}`}>
              <Icon name="calendar" size={16} className="text-muted" />{p.title}
            </button>
            {open && (
              <div role="dialog" aria-label={L('Выбор даты', 'Күнді таңдау', 'Choose a date')} className="absolute left-0 top-12 z-30 w-[332px] rounded-2xl bg-white p-4 shadow-xl ring-1 ring-black/5">
                {p.by === 'day' && <MonthCalendar value={p.at} min={first} max={SM.TODAY} onPick={pick} />}
                {p.by === 'month' && <Months value={p.at} first={first} onPick={pick} />}
                {p.by === 'year' && <Years value={p.at} first={first} onPick={pick} />}
                {p.by === 'custom' && <Dates p={p} first={first} onPick={(from, to) => { set({ from, to }); setOpen(false) }} />}
              </div>
            )}
          </div>
          {stepper && <button type="button" className={arrow} disabled={!next} onClick={() => pick(next)} aria-label={L('Позже', 'Кейінірек', 'Later')}><Icon name="chev-r" size={17} /></button>}
        </div>
      )}
    </div>
  )
}

function Months({ value, first, onPick }: { value: string; first: string; onPick: (ym: string) => void }) {
  const [year, setYear] = useState(value.slice(0, 4))
  const now: string = SM.TODAY.slice(0, 7), nav = 'grid size-9 place-items-center rounded-full hover:bg-canvas disabled:opacity-25'
  return (
    <>
      <div className="flex items-center justify-between pb-2">
        <button type="button" className={nav} disabled={year <= first.slice(0, 4)} onClick={() => setYear(String(+year - 1))} aria-label={L('Предыдущий год', 'Алдыңғы жыл', 'Previous year')}><Icon name="chev-l" size={18} /></button>
        <b className="text-[16px] font-semibold">{year}</b>
        <button type="button" className={nav} disabled={year >= now.slice(0, 4)} onClick={() => setYear(String(+year + 1))} aria-label={L('Следующий год', 'Келесі жыл', 'Next year')}><Icon name="chev-r" size={18} /></button>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {monthsOf(year).map(ym => <button key={ym} type="button" aria-pressed={ym === value} disabled={ym < first.slice(0, 7) || ym > now} onClick={() => onPick(ym)} className={cell(ym === value, ym === now)}>{monthTitle(ym).split(' ')[0]}</button>)}
      </div>
    </>
  )
}

function Years({ value, first, onPick }: { value: string; first: string; onPick: (y: string) => void }) {
  const now = +SM.TODAY.slice(0, 4), from = +first.slice(0, 4)
  return (
    <div className="grid max-h-[280px] grid-cols-3 gap-1 overflow-y-auto">
      {Array.from({ length: now - from + 1 }, (_, i) => String(now - i)).map(y => <button key={y} type="button" aria-pressed={y === value} onClick={() => onPick(y)} className={cell(y === value, +y === now)}>{y}</button>)}
    </div>
  )
}

/** The first click starts the period, the second one ends it. */
function Dates({ p, first, onPick }: { p: Period; first: string; onPick: (from: string, to: string) => void }) {
  const [a, setA] = useState('')
  return (
    <>
      <MonthCalendar value={p.to} min={first} max={SM.TODAY} range={a ? [a] : [p.from, p.to]} onPick={d => { if (!a) setA(d); else if (d < a) onPick(d, a); else onPick(a, d) }} />
      <p className="pt-2 text-center text-[13px] text-muted">{a ? L('Выберите конец периода', 'Кезең соңын таңдаңыз', 'Choose the last day') : L('Выберите начало периода', 'Кезең басын таңдаңыз', 'Choose the first day')}</p>
    </>
  )
}
