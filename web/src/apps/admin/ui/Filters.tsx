import { useState, type KeyboardEvent } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { MonthCalendar } from '../../../ui/MonthCalendar'
import { Btn } from './Page'
import { TextField } from './TextField'
import { TimeField } from './TimeField'
import { usePopover } from './usePopover'
import { useQuery } from './useQuery'

const box = 'h-10 rounded-[10px] border bg-white text-[14px]'
const panel = 'absolute left-0 top-12 z-30 rounded-2xl bg-white shadow-xl ring-1 ring-black/5'

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label className={`${box} flex w-[280px] items-center gap-2 border-line px-3 focus-within:border-brand`}>
      <Icon name="search" size={17} className="shrink-0 text-muted" />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="min-w-0 flex-1 outline-none placeholder:text-muted" />
      {value && <button type="button" onClick={() => onChange('')} aria-label={L('Очистить', 'Тазалау', 'Clear')} className="text-muted hover:text-ink"><Icon name="x" size={15} /></button>}
    </label>
  )
}

/** Dropdown filter: shows its name until something is chosen. */
export function FilterSelect({ label, value, options, onPick }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void }) {
  const { open, setOpen, ref } = usePopover<HTMLDivElement>()
  const cur = options.find(o => o[0] === value)
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const all = [...e.currentTarget.querySelectorAll<HTMLElement>('[role=option]')]
    all[(all.indexOf(document.activeElement as HTMLElement) + step + all.length) % all.length]?.focus()
  }
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={cur ? `${label}: ${cur[1]}` : label} onClick={() => setOpen(!open)}
        className={`${box} flex max-w-[230px] items-center gap-2 pl-3 pr-2.5 ${cur ? 'border-brand font-medium text-brand' : 'border-line hover:border-[#C4C6CC]'}`}>
        <span className="truncate">{cur ? cur[1] : label}</span><Icon name="chev-d" size={15} className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div role="listbox" aria-label={label} onKeyDown={move} className={`${panel} max-h-[340px] w-max min-w-[200px] max-w-[320px] overflow-y-auto p-1.5`}>
          {[['', L('Все', 'Барлығы', 'All')] as [string, string], ...options].map(([id, t]) => {
            const on = id === value
            return (
              <button key={id} type="button" role="option" aria-selected={on} autoFocus={on} onClick={() => { onPick(id); setOpen(false) }}
                className={`flex min-h-10 w-full items-center gap-4 rounded-[10px] px-3 py-2 text-left text-[14px] outline-none hover:bg-canvas focus-visible:bg-canvas ${on ? 'font-semibold text-brand' : ''}`}>
                <span className="flex-1">{t}</span>{on && <Icon name="check" size={16} stroke={2.4} />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

const DAY0 = '00:00', DAY1 = '23:59'

/** Period filter by date and time. `from` and `to` are «2026-12-16T09:00» (both ends included) or ''. `ahead` = coming days can be chosen too. */
export function PeriodFilter({ label, ahead, from, to, onChange }: { label?: string; ahead?: boolean; from: string; to: string; onChange: (from: string, to: string) => void }) {
  const { open, setOpen, ref } = usePopover<HTMLDivElement>()
  const [[aDay, aTime = DAY0], [bDay = '', bTime = DAY1]] = [from.split('T'), to.split('T')]
  const days = (x: string, y: string) => (x === y ? SM.date(x) : `${SM.date(x)} – ${SM.date(y)}`)
  const text = !from ? label ?? L('Дата и время', 'Күні мен уақыты', 'Date and time')
    : aTime === DAY0 && bTime === DAY1 ? presets(ahead).find(p => p[1] === aDay && p[2] === bDay)?.[0] ?? days(aDay, bDay)
    : aDay === bDay ? `${SM.date(aDay)}, ${aTime} – ${bTime}` : `${SM.date(aDay)}, ${aTime} – ${SM.date(bDay)}, ${bTime}`
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}
        className={`${box} flex items-center gap-2 whitespace-nowrap px-3 ${from ? 'border-brand font-medium text-brand' : 'border-line hover:border-[#C4C6CC]'}`}>
        <Icon name="calendar" size={16} className={from ? '' : 'text-muted'} />{text}
      </button>
      {open && <PeriodPanel ahead={ahead} init={{ a: aDay, b: bDay, ta: aTime, tb: bTime }} onApply={(a, b) => { onChange(a, b); setOpen(false) }} />}
    </div>
  )
}

const presets = (ahead?: boolean): [string, string, string][] => {
  const t: string = SM.TODAY
  return [
    [L('Сегодня', 'Бүгін', 'Today'), t, t],
    [L('Вчера', 'Кеше', 'Yesterday'), SM.addDays(t, -1), SM.addDays(t, -1)],
    ...(ahead ? [[L('Завтра', 'Ертең', 'Tomorrow'), SM.addDays(t, 1), SM.addDays(t, 1)] as [string, string, string]] : []),
    [L('7 дней', '7 күн', '7 days'), SM.addDays(t, -6), t],
    ...(ahead ? [] : [[L('Этот месяц', 'Осы ай', 'This month'), t.slice(0, 8) + '01', t] as [string, string, string]]),
  ]
}

function PeriodPanel({ ahead, init, onApply }: { ahead?: boolean; init: { a: string; b: string; ta: string; tb: string }; onApply: (from: string, to: string) => void }) {
  const [d, setD] = useState(init)
  const { a, b, ta, tb } = d, end = b || a, wrong = !!a && a === end && ta > tb
  // first click starts a period, the second one ends it
  const pick = (x: string) => setD(a && !b ? { ...d, a: x < a ? x : a, b: x < a ? a : x } : { ...d, a: x, b: '' })
  return (
    <div role="dialog" aria-label={L('Дата и время', 'Күні мен уақыты', 'Date and time')} className={`${panel} w-[348px] p-4`}>
      <div className="mb-3 flex gap-1.5">
        {presets(ahead).map(([t, x, y]) => {
          const on = a === x && b === y
          return <button key={t} type="button" aria-pressed={on} onClick={() => setD({ a: x, b: y, ta: DAY0, tb: DAY1 })} className={`h-8 whitespace-nowrap rounded-lg px-2.5 text-[13px] font-medium ${on ? 'bg-brand-050 text-brand' : 'bg-canvas hover:bg-line'}`}>{t}</button>
        })}
      </div>
      <MonthCalendar key={a && b ? a + b : 'pick'} value={end || SM.TODAY} max={ahead ? undefined : SM.TODAY} range={a ? [a, b || undefined] : undefined} onPick={pick} />
      <div className="mt-3 flex gap-2">
        <TimeField label={L('С', 'Бастап', 'From')} value={ta} onChange={t => setD(o => ({ ...o, ta: t }))} />
        <TimeField label={L('До', 'Дейін', 'To')} value={tb} onChange={t => setD(o => ({ ...o, tb: t }))} />
      </div>
      {wrong && <p className="mt-2 text-[13px] text-[#D92D20]">{L('Конец раньше начала', 'Соңы басынан ерте', 'The end is before the start')}</p>}
      <div className="mt-4 flex gap-2">
        <Btn className="flex-1" onClick={() => onApply('', '')}>{L('Сбросить', 'Тазарту', 'Clear')}</Btn>
        <Btn look="primary" className="flex-1" disabled={!a || wrong} onClick={() => onApply(`${a}T${ta}`, `${end}T${tb}`)}>{L('Применить', 'Қолдану', 'Apply')}</Btn>
      </div>
    </div>
  )
}

/** Amount filter in tenge; either end can stay empty. */
export function AmountFilter({ name = L('Сумма', 'Сомасы', 'Amount'), min, max, onChange }: { name?: string; min: string; max: string; onChange: (min: string, max: string) => void }) {
  const { open, setOpen, ref } = usePopover<HTMLDivElement>()
  const text = min && max ? `${SM.num(+min)} – ${SM.money(+max)}` : min ? `${L('от', 'бастап', 'from')} ${SM.money(+min)}` : max ? `${L('до', 'дейін', 'up to')} ${SM.money(+max)}` : name
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}
        className={`${box} flex items-center gap-2 whitespace-nowrap pl-3 pr-2.5 ${min || max ? 'border-brand font-medium text-brand' : 'border-line hover:border-[#C4C6CC]'}`}>
        {text}<Icon name="chev-d" size={15} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <AmountPanel name={name} init={[min, max]} onApply={(a, b) => { onChange(a, b); setOpen(false) }} />}
    </div>
  )
}
function AmountPanel({ name, init, onApply }: { name: string; init: [string, string]; onApply: (min: string, max: string) => void }) {
  const [a, setA] = useState(init[0]), [b, setB] = useState(init[1])
  const wrong = !!a && !!b && +a > +b, apply = () => { if (!wrong) onApply(a, b) }
  return (
    <div role="dialog" aria-label={name} className={`${panel} w-[280px] p-4`}>
      <div className="flex flex-col gap-2">
        <TextField autoFocus numeric label={L('От, ₸', 'Бастап, ₸', 'From, ₸')} value={a} onChange={setA} onEnter={apply} />
        <TextField numeric label={L('До, ₸', 'Дейін, ₸', 'To, ₸')} value={b} onChange={setB} onEnter={apply} />
      </div>
      {wrong && <p className="mt-2 text-[13px] text-[#D92D20]">{L('«От» больше, чем «До»', '«Бастап» мәні «Дейін» мәнінен үлкен', '“From” is more than “To”')}</p>}
      <div className="mt-4 flex gap-2">
        <Btn className="flex-1" onClick={() => onApply('', '')}>{L('Сбросить', 'Тазарту', 'Clear')}</Btn>
        <Btn look="primary" className="flex-1" disabled={wrong} onClick={apply}>{L('Применить', 'Қолдану', 'Apply')}</Btn>
      </div>
    </div>
  )
}

/** Clears the listed filters; shown only when one of them is on. */
export function ClearFilters({ keys }: { keys: string[] }) {
  const { get, set } = useQuery()
  if (!keys.some(k => get(k))) return null
  return <button type="button" onClick={() => set(Object.fromEntries(keys.map(k => [k, ''])))} className="h-10 px-2 text-[14px] font-medium text-brand hover:underline">{L('Сбросить', 'Тазарту', 'Clear')}</button>
}
