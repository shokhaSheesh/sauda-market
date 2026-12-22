import { useRef, useState } from 'react'
import { Icon } from '../../../ui/Icon'
import { Floating } from './Floating'

/** Our own dropdown for a table row: always has a value. */
export function Choice<T extends string>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const cur = options.find(o => o[0] === value)?.[1]
  return (
    <>
      <button ref={ref} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`${label}: ${cur}`} onClick={() => setOpen(!open)}
        className={`flex h-10 w-[168px] items-center justify-between gap-2 rounded-[10px] border bg-white px-3 text-[14px] ${open ? 'border-brand' : 'border-line hover:border-[#C4C6CC]'}`}>
        <span className="truncate">{cur}</span><Icon name="chev-d" size={15} className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <Floating anchor={ref} width={200} onClose={() => setOpen(false)}>
          <div role="listbox" aria-label={label} className="p-1">
            {options.map(([id, t]) => (
              <button key={id} type="button" role="option" aria-selected={id === value} onClick={() => { onPick(id); setOpen(false) }}
                className={`flex h-10 w-full items-center justify-between rounded-lg px-2.5 text-left text-[14px] hover:bg-canvas ${id === value ? 'font-semibold text-brand' : ''}`}>{t}{id === value && <Icon name="check" size={15} stroke={2.4} />}</button>
            ))}
          </div>
        </Floating>
      )}
    </>
  )
}
