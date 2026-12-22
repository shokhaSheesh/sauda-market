import { Fragment, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { Floating } from './Floating'
import { useQuery } from './useQuery'

export type Column<T> = { id: string; title: string; cell: (r: T) => ReactNode; sort?: (r: T) => string | number; right?: boolean }
const SIZES = [20, 40, 60, 100], KEY = 'sauda.admin.rows'
const savedSize = () => { const n = Number(localStorage.getItem(KEY)); return SIZES.includes(n) ? n : SIZES[0] }

/** `s`: column id, with «-» for descending; '' keeps the order. */
export function sortRows<T>(rows: T[], columns: Column<T>[], s: string): T[] {
  const by = columns.find(c => c.id === s.replace('-', ''))?.sort
  return by ? [...rows].sort((a, b) => {
    const x = by(a), y = by(b)
    return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * (s.startsWith('-') ? -1 : 1)
  }) : rows
}

/** List table: sorting by a click on a column title, 20–100 rows a page, a row opens its page. `below`: an extra table row under it, `mark`: a highlighted row. Sorting and page live in the URL; the row count is one for all lists and the browser remembers it. */
export function Table<T>({ rows, columns, rowKey, to, onRow, below, mark, empty }: { mark?: (r: T) => boolean; below?: (r: T) => ReactNode; rows: T[]; columns: Column<T>[]; rowKey: (r: T) => string; to?: (r: T) => string; onRow?: (r: T) => void; empty: string }) {
  const nav = useNavigate(), { get, set } = useQuery()
  const [size, setSize] = useState(savedSize)
  const s = get('sort'), desc = s.startsWith('-'), sorted = sortRows(rows, columns, s)
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const page = Math.min(pages, Math.max(1, Number(get('page')) || 1)), first = (page - 1) * size
  // a column goes: down → up → default order
  const next = (id: string) => (s === '-' + id ? id : s === id ? '' : '-' + id)
  const arrow = 'grid size-9 place-items-center rounded-lg hover:bg-canvas disabled:cursor-default disabled:opacity-30'

  if (!rows.length) return <div className="rounded-2xl bg-white py-20 text-center text-[14px] text-muted">{empty}</div>
  return (
    <div className="rounded-2xl bg-white">
      <table className="w-full text-left text-[14px]">
        <thead>
          <tr className="border-b border-line text-[13px] text-muted">
            {columns.map(c => {
              const on = s.replace('-', '') === c.id && !!c.sort
              return (
                <th key={c.id} aria-sort={on ? (desc ? 'descending' : 'ascending') : undefined} className={`px-3 py-3 font-normal first:pl-5 last:pr-5 ${c.right ? 'text-right' : ''}`}>
                  {c.sort
                    ? <button type="button" onClick={() => set({ sort: next(c.id) })} className={`inline-flex items-center gap-1 hover:text-ink ${on ? 'text-ink' : ''}`}>
                        {c.title}{on && <Icon name="chev-d" size={13} className={desc ? '' : 'rotate-180'} />}
                      </button>
                    : c.title}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.slice(first, first + size).map(r => (
            <Fragment key={rowKey(r)}><tr onClick={onRow ? () => onRow(r) : to && (() => nav(to(r)))} className={`border-b border-line last:border-b-0 ${mark?.(r) ? 'bg-brand-050' : ''} ${to || onRow ? 'cursor-pointer hover:bg-[#F8F9FB]' : ''}`}>
              {columns.map(c => <td key={c.id} className={`px-3 py-2.5 align-top first:pl-5 last:pr-5 ${c.right ? 'whitespace-nowrap text-right tabular-nums' : ''}`}>{c.cell(r)}</td>)}
            </tr>{below?.(r)}</Fragment>
          ))}
        </tbody>
      </table>
      {rows.length > SIZES[0] && (
        <div className="flex items-center justify-end gap-1 border-t border-line px-4 py-2 text-[13px] text-muted">
          <RowCount value={size} onPick={n => { localStorage.setItem(KEY, String(n)); setSize(n); set({ page: String(Math.floor(first / n) + 1) }) }} />
          <span className="mr-2 tabular-nums">{first + 1}–{Math.min(first + size, rows.length)} {L('из', '/', 'of')} {rows.length}</span>
          <button type="button" className={arrow} disabled={page === 1} onClick={() => set({ page: String(page - 1) })} aria-label={L('Предыдущая страница', 'Алдыңғы бет', 'Previous page')}><Icon name="chev-l" size={17} /></button>
          <button type="button" className={arrow} disabled={page === pages} onClick={() => set({ page: String(page + 1) })} aria-label={L('Следующая страница', 'Келесі бет', 'Next page')}><Icon name="chev-r" size={17} /></button>
        </div>
      )}
    </div>
  )
}

function RowCount({ value, onPick }: { value: number; onPick: (n: number) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  const name = L('Строк на странице', 'Беттегі жолдар', 'Rows per page')
  return (
    <div className="mr-auto flex items-center gap-2 pl-1">
      {name}
      <button ref={ref} type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={`${name}: ${value}`} onClick={() => setOpen(!open)}
        className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 font-medium tabular-nums text-ink ${open ? 'border-brand' : 'border-line hover:border-[#C4C6CC]'}`}>
        {value}<Icon name="chev-d" size={14} className={`text-muted ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <Floating anchor={ref} width={96} onClose={() => setOpen(false)}>
          <div role="listbox" aria-label={name} className="p-1">
            {SIZES.map(n => (
              <button key={n} type="button" role="option" aria-selected={n === value} onClick={() => { onPick(n); setOpen(false) }}
                className={`flex h-9 w-full items-center justify-between rounded-lg px-2.5 text-[14px] tabular-nums hover:bg-canvas ${n === value ? 'font-semibold text-brand' : ''}`}>{n}{n === value && <Icon name="check" size={15} stroke={2.4} />}</button>
            ))}
          </div>
        </Floating>
      )}
    </div>
  )
}
