import { useState } from 'react'
import { L } from '../sm/useSM'
import { Icon } from './Icon'
import { Sheet } from './Sheet'

/** Dropdown field: label + chosen value + chevron; the options open in a bottom sheet. Same look as the text fields. */
export function Select({ label, value, options, onPick }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  const cur = options.find(o => o[0] === value)
  return (
    <>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(true)}
        className="flex h-[58px] w-full items-center gap-2 rounded-xl border border-line px-3.5 text-left hover:bg-canvas/50">
        <span className="min-w-0 flex-1">
          <small className="block text-xs leading-none text-muted">{label}</small>
          <span className={`mt-1 block truncate text-[16px] font-medium ${cur ? '' : 'text-[#C4C6CC]'}`}>{cur ? cur[1] : L('Выберите', 'Таңдаңыз', 'Select')}</span>
        </span>
        <Icon name="chev-d" size={18} className="shrink-0 text-muted" />
      </button>
      {open && (
        <Sheet title={label} onClose={() => setOpen(false)}>
          <div role="listbox" aria-label={label} className="divide-y divide-line pb-3">
            {options.map(([id, t]) => (
              <button key={id} type="button" role="option" aria-selected={id === value} onClick={() => { onPick(id); setOpen(false) }}
                className={`flex h-[52px] w-full items-center text-left text-[16px] ${id === value ? 'font-semibold text-brand' : ''}`}>
                <span className="flex-1">{t}</span>
                {id === value && <Icon name="check" size={19} stroke={2.4} />}
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  )
}
