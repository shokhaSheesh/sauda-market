import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { toast } from '../../ui/Toast'
import { me, initials } from './role'
import { route, vState, nextVisit, distanceTo, useStartVisit, GOAL, VSTATE, agentStats, syncedAt, syncRoute, type Visit } from './agentData'

/** Agent home: who + today's numbers, the next visit to go to, the day's timeline. Tapping a visit opens it. */
export function RouteHome({ onVisit, onProfile }: { onVisit: (id: string) => void; onProfile: () => void }) {
  const SM = useSM()
  const p = me('agent')
  const k = agentStats()
  const rs = route()
  const next = nextVisit()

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

      <NextCard r={next} onOpen={onVisit} />

      {/* section title + sync */}
      <div className="flex items-end justify-between px-4 pb-2.5 pt-5">
        <h2 className="text-[20px] font-bold tracking-[-0.3px]">{L('Маршрут на сегодня', 'Бүгінгі маршрут', 'Today’s route')}</h2>
        <button type="button" onClick={() => { syncRoute(); toast(L('Маршрут и клиенты обновлены', 'Маршрут пен клиенттер жаңартылды', 'Route and clients updated')) }}
          className="flex items-center gap-1 pb-0.5 text-[13px] text-muted hover:text-ink">
          <Icon name="refresh" size={14} />{L('обновлено', 'жаңартылды', 'updated')} {syncedAt()}
        </button>
      </div>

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

/** The visit to go to now: where, why, how far. Start (GPS check), call the owner, open 2GIS. */
function NextCard({ r, onOpen }: { r?: Visit; onOpen: (id: string) => void }) {
  const SM = useSM()
  const { checking, start } = useStartVisit()
  if (!r) return (
    <div className="mx-4 mt-4 flex items-center gap-3 rounded-2xl bg-white p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#16A34A]/10 text-[#16A34A]"><Icon name="check" size={20} stroke={2.4} /></span>
      <div>
        <b className="block text-[16px] font-semibold">{L('Маршрут пройден', 'Маршрут аяқталды', 'Route complete')}</b>
        <span className="text-[13px] text-muted">{L('Все визиты на сегодня завершены', 'Бүгінгі барлық сапар аяқталды', 'All of today’s visits are done')}</span>
      </div>
    </div>
  )
  const sh = SM.shop(r.shop)
  const working = vState(r) === 'work'
  const v = SM.S.visits[r.id]
  const busy = checking === r.id
  return (
    <div className="mx-4 mt-4 rounded-2xl bg-white p-4">
      <span className={`text-[13px] font-semibold ${working ? 'text-[#D97706]' : 'text-brand'}`}>
        {working ? `${L('Идёт визит', 'Сапар жүруде', 'Visit in progress')} · ${L('с', 'бастап', 'since')} ${v.start}` : `${L('Следующий визит', 'Келесі сапар', 'Next visit')} · ${r.time}`}
      </span>
      <button type="button" onClick={() => onOpen(r.id)} className="mt-1 block w-full text-left">
        <b className="block truncate text-[18px] font-bold tracking-[-0.2px]">{SM.nm(sh.name)}</b>
        <span className="block truncate text-[13px] text-muted">{SM.nm(sh.district)}</span>
        <span className="mt-1 block text-[13px]">{GOAL[r.goal]()}<span className="text-muted"> · {distanceTo(r)}</span></span>
      </button>
      <div className="mt-3.5 flex gap-2">
        <button type="button" disabled={busy}
          onClick={() => (working ? onOpen(r.id) : start(r.id, () => onOpen(r.id)))}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-brand text-[15px] font-semibold text-white hover:bg-brand-600 disabled:opacity-70">
          <Icon name={working ? 'arrow-r' : 'map'} size={17} />
          {busy ? L('Проверяем GPS…', 'GPS тексеру…', 'Checking GPS…') : working ? L('Продолжить визит', 'Сапарды жалғастыру', 'Continue visit') : L('Начать визит', 'Сапарды бастау', 'Start visit')}
        </button>
        <button type="button" aria-label="2GIS" onClick={() => toast(L('Открываем маршрут в 2ГИС', '2ГИС-те маршрут ашылуда', 'Opening the route in 2GIS'))}
          className="grid size-11 place-items-center rounded-[10px] bg-canvas text-ink hover:bg-line"><Icon name="route" size={19} /></button>
        <a href={`tel:${(sh.phone || '').replace(/[^+\d]/g, '')}`} aria-label={L('Позвонить', 'Қоңырау шалу', 'Call')}
          className="grid size-11 place-items-center rounded-[10px] bg-canvas text-ink hover:bg-line"><Icon name="phone" size={19} /></a>
      </div>
    </div>
  )
}
