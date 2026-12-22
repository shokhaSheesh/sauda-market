import { useRef, useState } from 'react'
import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { MonthCalendar } from '../../../ui/MonthCalendar'
import { Floating } from './Floating'

/** One date, picked in our calendar. `label` is shown inside the field; without it the field is compact, for table rows. */
export function DateField({ label, name, value, onChange, min, max }: { label?: string; name?: string; value: string; onChange: (iso: string) => void; min?: string; max?: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button ref={ref} type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={name ?? label} onClick={() => setOpen(!open)}
        className={`flex h-10 items-center gap-2 rounded-[10px] border bg-white px-3 text-[14px] hover:border-[#C4C6CC] ${label ? 'w-full' : 'whitespace-nowrap'} ${open ? 'border-brand' : 'border-line'}`}>
        {label && <span className="flex-1 text-left text-muted">{label}</span>}
        <span className={value ? 'font-medium tabular-nums' : 'text-muted'}>{value ? SM.date(value, !label) : L('Дата', 'Күні', 'Date')}</span>
        <Icon name="calendar" size={15} className="text-muted" />
      </button>
      {open && (
        <Floating anchor={ref} width={332} onClose={() => setOpen(false)}>
          <div className="p-4"><MonthCalendar value={value || SM.TODAY} min={min} max={max} onPick={d => { onChange(d); setOpen(false) }} /></div>
        </Floating>
      )}
    </>
  )
}
