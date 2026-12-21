import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { toast } from '../../ui/Toast'
import { me, initials } from './role'
import { route, vState, GOAL, VSTATE, agentStats, syncedAt, syncRoute, type Visit } from './agentData'

/** Agent home: who + today's numbers, drawn route map, visit timeline. Tapping a visit opens it. */
export function RouteHome({ onVisit, onProfile }: { onVisit: (id: string) => void; onProfile: () => void }) {
  const SM = useSM()
  const p = me('agent')
  const k = agentStats()
  const rs = route()
  const next = rs.find(r => vState(r) !== 'done')

  const kpis: [string, string][] = [
    [`${k.visitsDone}/${k.visits}`, L('визиты сегодня', 'бүгінгі сапар', 'visits today')],
    [`${k.onboarded}/${k.plan}`, L('подключено', 'қосылды', 'activated')],
    [SM.moneyK(k.bonus), L('бонус за месяц', 'айлық бонус', 'bonus this month')],
  ]

  return (
    <div className="min-h-full bg-canvas pb-6">
      {/* who + notifications + today's numbers */}
      <div className="rounded-b-[22px] bg-white pb-4 pt-[54px]">
        <div className="flex items-center gap-3 px-4 pt-2">
          <button type="button" onClick={onProfile} aria-label={L('Профиль', 'Профиль', 'Profile')}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/10 text-[14px] font-bold text-brand">{initials(p.name)}</button>
          <div className="min-w-0 flex-1">
            <b className="block truncate text-[17px] font-semibold">{p.name}</b>
            <span className="block truncate text-[13px] text-muted">{SM.nm(SM.agent().zone)}</span>
          </div>
          <button type="button" aria-label={L('Уведомления', 'Хабарламалар', 'Notifications')}
            onClick={() => toast(L('2 новых: руководитель добавил визит, склад загрузил машину', '2 жаңа: басшы сапар қосты, қойма көлікті тиеді', '2 new: your manager added a visit, the warehouse loaded the van'))}
            className="relative grid size-10 place-items-center rounded-full hover:bg-canvas">
            <Icon name="bell" size={22} />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-[#FF3B30] ring-2 ring-white" />
          </button>
        </div>
        <div className="mx-4 mt-4 grid grid-cols-3 divide-x divide-line rounded-2xl bg-canvas py-3">
          {kpis.map(([v, label]) => (
            <div key={label} className="px-3 text-center">
              <b className="block text-[19px] font-bold leading-tight tracking-[-0.3px]">{v}</b>
              <span className="mt-0.5 block text-[12px] leading-tight text-muted">{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* section title + sync */}
      <div className="flex items-end justify-between px-4 pb-2.5 pt-5">
        <h2 className="text-[20px] font-bold tracking-[-0.3px]">{L('Маршрут на сегодня', 'Бүгінгі маршрут', 'Today’s route')}</h2>
        <button type="button" onClick={() => { syncRoute(); toast(L('Маршрут и клиенты обновлены', 'Маршрут пен клиенттер жаңартылды', 'Route and clients updated')) }}
          className="flex items-center gap-1 pb-0.5 text-[13px] text-muted hover:text-ink">
          <Icon name="refresh" size={14} />{L('обновлено', 'жаңартылды', 'updated')} {syncedAt()}
        </button>
      </div>

      <RouteMap rs={rs} nextId={next?.id} onPick={onVisit} />

      {/* timeline */}
      <div className="mx-4 mt-2 overflow-hidden rounded-2xl bg-white">
        {rs.map((r, i) => <VisitRow key={r.id} r={r} n={i + 1} last={i === rs.length - 1} isNext={r.id === next?.id} onClick={() => onVisit(r.id)} />)}
      </div>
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

/** Drawn city map (no tiles): streets, a dashed route through the visits, numbered pins coloured by state. */
function RouteMap({ rs, nextId, onPick }: { rs: Visit[]; nextId?: string; onPick: (id: string) => void }) {
  const P = [[36, 112], [104, 58], [168, 118], [226, 64], [290, 116], [326, 50], [76, 140], [258, 26]]
  const at = (i: number) => P[i % P.length]
  return (
    <div className="mx-4 overflow-hidden rounded-2xl bg-white">
      <svg viewBox="0 0 358 160" className="block w-full" role="img" aria-label={L('Карта маршрута', 'Маршрут картасы', 'Route map')}>
        <rect width="358" height="160" fill="#EEF2F8" />
        <path d="M0 0h358v160H0z" fill="url(#blocks)" opacity=".6" />
        <defs>
          <pattern id="blocks" width="44" height="44" patternUnits="userSpaceOnUse"><rect x="4" y="4" width="36" height="36" rx="4" fill="#E3E9F3" /></pattern>
        </defs>
        <g stroke="#fff" strokeLinecap="round">
          <path d="M0 88H358M0 30H358" strokeWidth="10" />
          <path d="M132 0V160M262 0V160" strokeWidth="10" />
          <path d="M0 140C90 130 150 150 358 128" strokeWidth="6" fill="none" />
        </g>
        <path d="M300 0c-10 40 30 60 58 70v-70z" fill="#D7EBD9" />
        <polyline points={rs.map((_, i) => at(i).join(',')).join(' ')} fill="none" stroke="#1D5BE8" strokeWidth="2.5" strokeDasharray="5 6" strokeLinecap="round" />
        {rs.map((r, i) => {
          const [x, y] = at(i)
          const vs = vState(r)
          const isNext = r.id === nextId
          return (
            <g key={r.id} transform={`translate(${x} ${y})`} onClick={() => onPick(r.id)} className="cursor-pointer">
              {isNext && <circle r="17" fill="#1D5BE8" opacity=".18" />}
              <circle r="11" fill={VSTATE[vs].dot} stroke="#fff" strokeWidth="3" />
              <text y="4" textAnchor="middle" fontSize="10" fontWeight="800" fill="#fff">{i + 1}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
