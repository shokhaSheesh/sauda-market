import { useSearchParams } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { EmptyState } from '../../ui/EmptyState'
import { ScreenHeader } from '../shop/ScreenHeader'
import { STAGE, activatedAt, myClients, nextVisitOf, stageOf, type Stage } from './clientData'

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е')

/** /agent/clients: search, stage filter, one row per client. Filter and query live in the URL, so back keeps them. */
export function Clients({ onOpen, onAdd }: { onOpen: (id: string) => void; onAdd: () => void }) {
  const SM = useSM()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const f = (params.get('stage') ?? 'all') as Stage | 'all'
  const set = (k: string, v: string) => setParams(p => { if (v) p.set(k, v); else p.delete(k); return p }, { replace: true })

  const all = myClients()
  const words = norm(q).trim().split(/\s+/).filter(Boolean)
  const list = all.filter(s => {
    if (f !== 'all' && stageOf(s.id) !== f) return false
    const hay = norm([s.name, SM.nm(s.name), s.district, SM.nm(s.district), s.owner, s.bin].join(' '))
    return words.every(w => hay.includes(w))
  })
  const tabs: [Stage | 'all', string, number][] = [
    ['all', L('Все', 'Барлығы', 'All'), all.length],
    ...(['lead', 'train', 'live'] as Stage[]).map(k => [k, STAGE[k].label(), all.filter(s => stageOf(s.id) === k).length] as [Stage, string, number]),
  ]

  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Мои клиенты', 'Менің клиенттерім', 'My clients')}
        right={<button type="button" onClick={onAdd} aria-label={L('Добавить клиента', 'Клиент қосу', 'Add client')} className="grid size-10 place-items-center rounded-full text-brand hover:bg-canvas"><Icon name="plus" size={24} stroke={2.2} /></button>} />
      <div className="bg-white pb-3">
        <div className="mx-4 mt-1 flex h-11 items-center gap-2 rounded-xl bg-canvas pl-3 pr-1 focus-within:ring-2 focus-within:ring-brand/70">
          <Icon name="search" size={18} className="shrink-0 text-muted" />
          <input type="search" value={q} onChange={e => set('q', e.target.value)}
            placeholder={L('Название, адрес или БИН', 'Атауы, мекенжайы немесе БСН', 'Name, address or BIN')}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
          {q && <button type="button" onClick={() => set('q', '')} aria-label={L('Очистить', 'Тазалау', 'Clear')} className="grid size-9 place-items-center text-muted"><Icon name="x" size={16} /></button>}
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
          {tabs.map(([k, label, n]) => (
            <button key={k} type="button" aria-pressed={f === k} onClick={() => set('stage', k === 'all' ? '' : k)}
              className={`h-9 shrink-0 whitespace-nowrap rounded-full px-3.5 text-[14px] font-medium ${f === k ? 'bg-brand text-white' : 'bg-canvas text-ink hover:bg-line'}`}>
              {label}<span className={`ml-1.5 ${f === k ? 'text-white/75' : 'text-muted'}`}>{n}</span>
            </button>
          ))}
        </div>
      </div>

      {list.length ? (
        <div className="mx-4 my-3 overflow-hidden rounded-2xl bg-white">
          {list.map((s, i) => <ClientRow key={s.id} s={s} last={i === list.length - 1} onClick={() => onOpen(s.id)} />)}
        </div>
      ) : (
        <EmptyState title={q ? L('Ничего не найдено', 'Ештеңе табылмады', 'Nothing found') : L('Здесь пока никого', 'Мұнда әзірге ешкім жоқ', 'No one here yet')} />
      )}
    </div>
  )
}

function ClientRow({ s, last, onClick }: { s: any; last: boolean; onClick: () => void }) {
  const SM = useSM()
  const st = stageOf(s.id)
  const visit = nextVisitOf(s.id)
  const since = activatedAt(s.id)
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 pl-4 text-left hover:bg-canvas/60">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"><Icon name={s.type === 'shop' ? 'store' : 'cup'} size={20} /></span>
      <span className={`flex min-w-0 flex-1 items-center gap-2 py-3 pr-4 ${last ? '' : 'border-b border-line'}`}>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline gap-2">
            <b className="min-w-0 flex-1 truncate text-[15px] font-semibold">{SM.nm(s.name)}</b>
            {visit && <span className="shrink-0 text-[12.5px] text-muted">{L('визит', 'сапар', 'visit')} {visit.date === SM.TODAY ? visit.time : SM.date(visit.date)}</span>}
          </span>
          <span className="block truncate text-[13px] text-muted">{SM.nm(s.district)}</span>
          <span className="mt-0.5 block truncate text-[13px] text-muted">
            <span className={STAGE[st].cls}>{STAGE[st].label()}</span>
            {st !== 'lead' && <> · {SM.lvlName(SM.level(s.id))}</>}
            {since && <> · {L(`с ${since}`, `${since} бастап`, `since ${since}`)}</>}
          </span>
        </span>
        <Icon name="chev-r" size={18} className="shrink-0 text-muted" />
      </span>
    </button>
  )
}
