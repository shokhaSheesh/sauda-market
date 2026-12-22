import { useRef, useState } from 'react'
import { Floating } from './Floating'

const SLOTS = [...Array.from({ length: 48 }, (_, i) => `${String(i >> 1).padStart(2, '0')}:${i % 2 ? '30' : '00'}`), '23:59']
const valid = (t: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)

/** Time «HH:MM»: typed from the keyboard or picked from a half-hour list. */
export function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (t: string) => void }) {
  const [draft, setDraft] = useState<string | null>(null)   // text while typing; null = not being edited
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const type = (s: string) => {
    const d = s.replace(/\D/g, '').slice(0, 4), t = d.length > 2 ? `${d.slice(0, 2)}:${d.slice(2)}` : d
    setDraft(t)
    if (valid(t)) onChange(t)
  }
  const near = SLOTS.findLast(t => t <= value)
  return (
    <div ref={box} className="flex-1">
      <label className="flex h-10 items-center gap-2 rounded-[10px] border border-line px-3 text-[14px] focus-within:border-brand">
        <span className="text-muted">{label}</span>
        <input inputMode="numeric" value={draft ?? value} onChange={e => type(e.target.value)}
          onFocus={e => { e.target.select(); setOpen(true) }} onClick={() => setOpen(true)} onBlur={() => { setDraft(null); setOpen(false) }}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); setOpen(false) } }}
          className="w-full min-w-0 text-right font-medium tabular-nums outline-none" />
      </label>
      {open && (
        <Floating anchor={box} onClose={() => setOpen(false)}><div className="relative max-h-[200px] overflow-y-auto p-1">
          {SLOTS.map(t => (
            // mousedown keeps the focus in the field, so the list doesn't close before the click
            <button key={t} type="button" tabIndex={-1} onMouseDown={e => e.preventDefault()} onClick={() => { onChange(t); setDraft(null); setOpen(false) }}
              ref={t === near ? el => { if (el?.parentElement) el.parentElement.scrollTop = el.offsetTop - 80 } : undefined}
              className={`block h-9 w-full rounded-lg px-3 text-left text-[14px] tabular-nums hover:bg-canvas ${t === value ? 'font-semibold text-brand' : ''}`}>{t}</button>
          ))}
        </div></Floating>
      )}
    </div>
  )
}
