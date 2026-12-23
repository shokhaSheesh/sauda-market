import { useRef, useState, type ReactNode } from 'react'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { Floating } from './Floating'

/** `some`: only a part of what it stands for is chosen. */
export const Tick = ({ on, some }: { on: boolean; some?: boolean }) => (
  <span className={`grid size-5 shrink-0 place-items-center rounded-md border-2 ${on ? 'border-brand bg-brand text-white' : some ? 'border-brand text-brand' : 'border-[#C4C6CC]'}`}>{on ? <Icon name="check" size={13} stroke={3} /> : some && <Icon name="minus" size={13} stroke={3} />}</span>
)

export type PickItem = { id: string; title: string; sub?: string; img?: ReactNode }

/** Dropdown for many options: search, «select all» and checkboxes. The look of SelectField; changes apply at once.
 *  The chosen ones are listed under the field; `bare` leaves that out when the page shows them itself. */
export function PickList({ title, items, value, onChange, bad, bare, onOpen }: { title: string; items: PickItem[]; value: string[]; onChange: (ids: string[]) => void; bad?: boolean; bare?: boolean; onOpen?: (open: boolean) => void }) {
  const [open, setOpen] = useState(false), [q, setQ] = useState('')
  const ref = useRef<HTMLButtonElement>(null)
  const toggle = (o: boolean) => { setOpen(o); setQ(''); onOpen?.(o) }
  const chosen = items.filter(i => value.includes(i.id)), every = items.length > 0 && chosen.length === items.length
  const find = q.trim().toLowerCase(), shown = items.filter(i => `${i.title} ${i.sub ?? ''}`.toLowerCase().includes(find)), all = shown.length > 0 && shown.every(i => value.includes(i.id))
  const flip = (ids: string[], add: boolean) => onChange(add ? [...value, ...ids.filter(x => !value.includes(x))] : value.filter(x => !ids.includes(x)))
  const text = !chosen.length ? L('Не выбрано', 'Таңдалмаған', 'None chosen') : every ? `${L('Все', 'Барлығы', 'All')} · ${chosen.length}` : chosen.length === 1 ? chosen[0].title : `${L('Выбрано', 'Таңдалды', 'Chosen')}: ${chosen.length}`
  const row = 'flex w-full items-center gap-3 rounded-lg px-2.5 text-left text-[14px] hover:bg-canvas'
  const drop = (i: PickItem) => <button type="button" onClick={() => flip([i.id], false)} aria-label={`${L('Убрать', 'Алып тастау', 'Remove')}: ${i.title}`} className="grid size-9 shrink-0 place-items-center text-muted hover:text-[#D92D20]"><Icon name="x" size={14} /></button>
  return (
    <div>
      <button ref={ref} type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={`${title}: ${text}`} onClick={() => toggle(!open)}
        className={`flex h-10 w-full items-center gap-3 rounded-[10px] border bg-white px-3 text-[14px] ${open ? 'border-brand' : bad ? 'border-[#D92D20]' : 'border-line hover:border-[#C4C6CC]'}`}>
        <span className="whitespace-nowrap text-muted">{title}</span><span className={`min-w-0 flex-1 truncate text-right ${chosen.length ? 'font-medium' : 'text-muted'}`}>{text}</span>
        <Icon name="chev-d" size={15} className={`shrink-0 text-muted ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <Floating anchor={ref} onClose={() => toggle(false)}>
          <div role="dialog" aria-label={title}>
            {items.length > 10 && <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder={L('Найти', 'Іздеу', 'Find')} aria-label={L('Найти', 'Іздеу', 'Find')} className="h-11 w-full border-b border-line bg-transparent px-3.5 text-[14px] outline-none placeholder:text-muted" />}
            {shown.length > 0 && <div className="border-b border-line p-1"><button type="button" role="checkbox" aria-checked={all} onClick={() => flip(shown.map(i => i.id), !all)} className={`${row} h-10 font-semibold`}><Tick on={all} />{find ? L('Выбрать найденные', 'Табылғандарды таңдау', 'Select the found ones') : L('Выбрать все', 'Барлығын таңдау', 'Select all')}</button></div>}
            <div className="max-h-[340px] overflow-y-auto p-1">
              {shown.map(i => { const on = value.includes(i.id); return (
                <button key={i.id} type="button" role="checkbox" aria-checked={on} onClick={() => flip([i.id], !on)} className={`${row} min-h-10 py-1.5`}>
                  <Tick on={on} />{i.img}<span className="min-w-0">{i.title}{i.sub && <span className="block text-[13px] tabular-nums text-muted">{i.sub}</span>}</span>
                </button>
              ) })}
              {!shown.length && <p className="px-2.5 py-2 text-[14px] text-muted">{L('Не найдено', 'Табылмады', 'Nothing found')}</p>}
            </div>
          </div>
        </Floating>
      )}
      {!bare && !every && chosen.length > 0 && (chosen[0].img ? (
        <div className="mt-2 max-h-[360px] overflow-y-auto">{chosen.map(i => (
          <div key={i.id} className="flex items-center gap-3 border-b border-line py-2 text-[14px] last:border-b-0">{i.img}<span className="min-w-0 flex-1">{i.title}{i.sub && <span className="block text-[13px] tabular-nums text-muted">{i.sub}</span>}</span>{drop(i)}</div>
        ))}</div>
      ) : chosen.length > 1 && (
        <div className="mt-2 flex flex-wrap gap-2">{chosen.map(i => <span key={i.id} className="flex h-9 items-center rounded-[10px] bg-canvas pl-3 text-[14px] font-medium">{i.title}{drop(i)}</span>)}</div>
      ))}
    </div>
  )
}
