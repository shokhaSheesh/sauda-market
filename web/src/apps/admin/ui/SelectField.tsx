import { useRef, useState } from 'react'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { Floating } from './Floating'

/** Form dropdown with its name inside, the same look as TextField. Long lists get a search. `add`: the last line, creates a new option. */
export function SelectField({ label, value, options, onPick, add, bad }: { label: string; value: string; options: [string, string][]; onPick: (v: string) => void; add?: { text: string; onClick: () => void }; bad?: boolean }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const cur = options.find(o => o[0] === value)?.[1], find = q.trim().toLowerCase(), shown = options.filter(o => o[1].toLowerCase().includes(find))
  const close = () => { setOpen(false); setQ('') }
  return (
    <>
      <button ref={ref} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={cur ? `${label}: ${cur}` : label} onClick={() => (open ? close() : setOpen(true))}
        className={`flex h-10 w-full items-center gap-3 rounded-[10px] border bg-white px-3 text-[14px] ${open ? 'border-brand' : bad ? 'border-[#D92D20]' : 'border-line hover:border-[#C4C6CC]'}`}>
        <span className="whitespace-nowrap text-muted">{label}</span><span className="min-w-0 flex-1 truncate text-right font-medium">{cur}</span>
        <Icon name="chev-d" size={15} className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <Floating anchor={ref} onClose={close}>
          {options.length > 10 && <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder={L('Найти', 'Іздеу', 'Find')} aria-label={L('Найти', 'Іздеу', 'Find')} className="h-11 w-full border-b border-line bg-transparent px-3.5 text-[14px] outline-none placeholder:text-muted" />}
          <div role="listbox" aria-label={label} className="max-h-[320px] overflow-y-auto p-1">
            {shown.map(([id, t]) => (
              <button key={id} type="button" role="option" aria-selected={id === value} onClick={() => { onPick(id); close() }}
                className={`flex h-10 w-full items-center justify-between rounded-lg px-2.5 text-left text-[14px] hover:bg-canvas ${id === value ? 'font-semibold text-brand' : ''}`}>{t}{id === value && <Icon name="check" size={15} stroke={2.4} />}</button>
            ))}
            {!shown.length && <p className="px-2.5 py-2 text-[14px] text-muted">{L('Не найдено', 'Табылмады', 'Nothing found')}</p>}
          </div>
          {add && <button type="button" onClick={() => { close(); add.onClick() }} className="flex h-11 w-full items-center gap-2 border-t border-line px-3.5 text-left text-[14px] font-medium text-brand hover:bg-canvas"><Icon name="plus" size={16} />{add.text}</button>}
        </Floating>
      )}
    </>
  )
}
