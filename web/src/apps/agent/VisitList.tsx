import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { GOAL, VSTATE, vState, type Visit } from './agentData'

/** A day's visits as a timeline (route page and calendar). */
export function VisitList({ list, nextId, onVisit }: { list: Visit[]; nextId?: string; onVisit: (id: string) => void }) {
  if (!list.length) return <p className="mx-4 rounded-2xl bg-white px-4 py-7 text-center text-[14px] text-muted">{L('Визитов нет', 'Сапар жоқ', 'No visits')}</p>
  return (
    <div className="mx-4 overflow-hidden rounded-2xl bg-white">
      {list.map((r, i) => <VisitRow key={r.id} r={r} n={i + 1} last={i === list.length - 1} isNext={r.id === nextId} onClick={() => onVisit(r.id)} />)}
    </div>
  )
}

function VisitRow({ r, n, last, isNext, onClick }: { r: Visit; n: number; last: boolean; isNext: boolean; onClick: () => void }) {
  const SM = useSM()
  const sh = SM.shop(r.shop)
  const vs = vState(r)
  const st = VSTATE[vs]
  return (
    <button type="button" onClick={onClick} className={`flex w-full gap-3 px-4 text-left ${isNext ? 'bg-brand/[.04]' : ''}`}>
      <span className={`w-11 shrink-0 pt-3.5 text-[14px] font-semibold tabular-nums ${vs === 'done' ? 'text-muted' : ''}`}>{r.time}</span>
      {/* number on a vertical line */}
      <span className="relative flex w-6 shrink-0 justify-center pt-3">
        {!last && <i className="absolute bottom-0 top-3 w-px bg-line" />}
        {n > 1 && <i className="absolute top-0 h-3 w-px bg-line" />}
        <span className="relative grid size-6 place-items-center rounded-full text-[12px] font-bold text-white" style={{ background: st.dot }}>
          {vs === 'done' ? <Icon name="check" size={13} stroke={3} /> : n}
        </span>
      </span>
      <span className={`min-w-0 flex-1 py-3 ${last ? '' : 'border-b border-line'}`}>
        <b className="block truncate text-[15px] font-semibold">{SM.nm(sh.name)}</b>
        <span className="block truncate text-[13px] text-muted">{SM.nm(sh.district)}</span>
        <span className="mt-1 block text-[13px]">
          <span className="text-ink">{GOAL[r.goal]()}</span>
          <span className="text-muted"> · </span>
          <span className={st.cls}>{isNext && vs === 'plan' ? L('следующий', 'келесі', 'next') : st.label()}</span>
          {r.added && <span className="text-brand"> · {L('новый', 'жаңа', 'new')}</span>}
        </span>
      </span>
      <Icon name="chev-r" size={18} className="mt-4 shrink-0 text-muted" />
    </button>
  )
}
