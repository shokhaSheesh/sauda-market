import { useState, type ReactNode } from 'react'
import { SM } from '../../sm'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { monthTitle } from '../../ui/MonthCalendar'
import { Sheet } from '../../ui/Sheet'
import { ScreenHeader } from '../shop/ScreenHeader'
import { agentStats, bonusOf, paidOf, pastMonths, ranking, ratesOf, thisMonth, type MonthResult, type Rank, type Rates } from './agentData'
import { myClients, stageOf, type Stage } from './clientData'
import { initials } from './role'

/** /agent/plan: this month's bonus and what it is made of, the activation plan, clients that can still bring a bonus, the ranking, past months. */
export function Plan({ onClients, onRating, onHistory }: { onClients: (stage: Stage) => void; onRating: () => void; onHistory: () => void }) {
  useSM()
  const k = agentStats(), rates = ratesOf(thisMonth())
  const left = Math.max(0, k.plan - k.onboarded)
  const [y, m] = SM.TODAY.split('-').map(Number)
  const daysLeft = new Date(y, m, 0, 12).getDate() - Number(SM.TODAY.slice(8))
  const month = monthTitle(SM.TODAY.slice(0, 7)).split(' ')[0]

  const clients = myClients()
  const count = (s: Stage) => clients.filter(c => stageOf(c.id) === s).length
  const lead = count('lead'), train = count('train')
  // same two lines as in the bonus above: a new client brings both, one waiting for a first order brings the second
  const chances = ([
    ['lead', L('Подключить', 'Қосу', 'Activate'), lead, rates.onboard],
    [train ? 'train' : 'lead', L('Первые заказы', 'Алғашқы тапсырыстар', 'First orders'), lead + train, rates.first],
  ] as [Stage, string, number, number][]).filter(c => c[2] > 0)
  const months = pastMonths()

  const all = ranking()
  const top = all.slice(0, 3)
  const mine = all.find(a => a.me)
  const short = mine && mine.place > 3 ? [...top, mine] : top

  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('План и бонус', 'Жоспар және бонус', 'Plan & bonus')} />
      <div className="flex-1 pb-6">
        {/* bonus */}
        <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
          <span className="text-[14px] text-muted">{L('Бонус', 'Бонус', 'Bonus')} · {month}</span>
          <b className="mt-0.5 block text-[32px] font-bold leading-tight tracking-[-0.8px]">{SM.money(k.bonus)}</b>
          <div className="mt-3 border-t border-line"><Breakdown onboarded={k.onboarded} first={k.first} rates={rates} /></div>
        </div>

        {/* plan */}
        <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-[15px] font-semibold">{L('План подключений', 'Қосу жоспары', 'Activation plan')}</span>
            <span className="text-[15px]"><b className="font-bold">{k.onboarded}</b><span className="text-muted"> / {k.plan}</span></span>
          </div>
          <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-canvas"><i className={`block h-full rounded-full ${left ? 'bg-brand' : 'bg-[#16A34A]'}`} style={{ width: `${Math.min(100, k.plan ? k.onboarded / k.plan * 100 : 0)}%` }} /></div>
          <p className={`mt-2 text-[13px] ${left ? 'text-muted' : 'text-[#16A34A]'}`}>
            {left ? L(`Осталось ${left} · ещё ${daysLeft} дн.`, `${left} қалды · тағы ${daysLeft} күн`, `${left} to go · ${daysLeft} days left`)
              : !k.plan ? L('План не задан', 'Жоспар қойылмаған', 'No plan set') : L('План выполнен', 'Жоспар орындалды', 'Plan completed')}
          </p>
        </div>

        {/* what can still be earned */}
        {chances.length > 0 && <>
          <Title>{L('Можно заработать', 'Табуға болады', 'Still to earn')}</Title>
          <div className="mx-4 divide-y divide-line overflow-hidden rounded-2xl bg-white">
            {chances.map(([stage, label, n, each]) => (
              <button key={each} type="button" onClick={() => onClients(stage)} className="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-canvas/60">
                <span className="min-w-0 flex-1"><span className="block text-[15px]">{label}</span><span className="text-[13px] text-muted">{n} × {SM.money(each)}</span></span>
                <b className="text-[15px] font-semibold text-[#16A34A]">+{SM.money(n * each)}</b>
                <Icon name="chev-r" size={18} className="shrink-0 text-muted" />
              </button>
            ))}
          </div>
        </>}

        {/* ranking: top 3 and me; everyone on its own page */}
        <Title right={all.length > 3 && <button type="button" onClick={onRating} className="text-[14px] font-medium text-brand">{L('Все', 'Барлығы', 'All')} · {all.length}</button>}>{L('Рейтинг агентов', 'Агенттер рейтингі', 'Agent ranking')}</Title>
        <RankList list={short} />

        {/* finished months */}
        <Title right={months.length > 3 && <button type="button" onClick={onHistory} className="text-[14px] font-medium text-brand">{L('Все', 'Барлығы', 'All')} · {months.length}</button>}>{L('Прошлые месяцы', 'Өткен айлар', 'Past months')}</Title>
        <MonthList list={months.slice(0, 3)} />
      </div>
    </div>
  )
}

/** /agent/plan/history: every finished month and what they add up to. */
export function PlanHistory({ onBack }: { onBack: () => void }) {
  useSM()
  const months = pastMonths()
  const cells: [string, string][] = [
    [SM.money(months.reduce((t, m) => t + bonusOf(m), 0)), L('бонусы', 'бонустар', 'bonuses')],
    [String(months.reduce((t, m) => t + m.onboarded, 0)), L('подключено', 'қосылды', 'activated')],
    [`${months.filter(m => m.plan > 0 && m.onboarded >= m.plan).length}/${months.length}`, L('план выполнен', 'жоспар орындалды', 'plans met')],
  ]
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Прошлые месяцы', 'Өткен айлар', 'Past months')} onBack={onBack} />
      <div className="flex-1 pb-8 pt-3">
        <div className="mx-4 mb-3 grid grid-cols-3 divide-x divide-line rounded-2xl bg-white py-4">
          {cells.map(([v, label]) => (
            <div key={label} className="px-1.5 text-center">
              <b className="block text-[16px] font-bold leading-tight">{v}</b>
              <span className="mt-0.5 block text-[12px] leading-tight text-muted">{label}</span>
            </div>
          ))}
        </div>
        <MonthList list={months} />
      </div>
    </div>
  )
}

/** Month · activated of plan · bonus. A tap opens the month's breakdown. */
function MonthList({ list }: { list: MonthResult[] }) {
  const [open, setOpen] = useState<MonthResult | null>(null)
  const paid = open && paidOf(open.ym, SM.agentMe())
  const met = (m: MonthResult) => m.plan > 0 && m.onboarded >= m.plan
  return (
    <>
      <div className="mx-4 divide-y divide-line overflow-hidden rounded-2xl bg-white">
        {list.map(m => (
          <button key={m.ym} type="button" onClick={() => setOpen(m)} className="flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-canvas/60">
            <span className="min-w-0 flex-1">
              <span className="block text-[15px]">{monthTitle(m.ym)}</span>
              <span className="text-[13px] text-muted">{L('План', 'Жоспар', 'Plan')} <span className={met(m) ? 'text-[#16A34A]' : ''}>{m.onboarded}/{m.plan}{met(m) && ' ✓'}</span></span>
            </span>
            <b className="text-[15px] font-semibold">{SM.money(bonusOf(m))}</b>
            <Icon name="chev-r" size={18} className="shrink-0 text-muted" />
          </button>
        ))}
      </div>
      {open && (
        <Sheet title={monthTitle(open.ym)} onClose={() => setOpen(null)}>
          <div className="pb-4 text-center">
            <b className="block text-[30px] font-bold tracking-[-0.8px]">{SM.money(bonusOf(open))}</b>
            <span className="text-[14px] text-muted">{L('бонус за месяц', 'айлық бонус', 'bonus for the month')}</span>
          </div>
          <div className="border-t border-line"><Breakdown onboarded={open.onboarded} first={open.first} rates={open.rates} /></div>
          <div className="space-y-2.5 border-t border-line pb-4 pt-3 text-[15px]">
            <div className="flex justify-between"><span className="text-muted">{L('План подключений', 'Қосу жоспары', 'Activation plan')}</span><b className={`font-medium ${met(open) ? 'text-[#16A34A]' : ''}`}>{open.onboarded} / {open.plan}</b></div>
            <div className="flex justify-between"><span className="text-muted">{L('Место в рейтинге', 'Рейтингтегі орын', 'Place in the ranking')}</span><b className="font-medium">{open.place}</b></div>
            <div className="flex justify-between"><span className="text-muted">{L('Выплата', 'Төлем', 'Payout')}</span><b className={`font-medium ${paid ? 'text-[#16A34A]' : ''}`}>{paid ? `${L('Выплачен', 'Төленді', 'Paid')} ${SM.date(paid.date)}` : L('Не выплачен', 'Төленбеген', 'Not paid yet')}</b></div>
          </div>
        </Sheet>
      )}
    </>
  )
}

/** What the bonus is made of: count × rate = sum. */
function Breakdown({ onboarded, first, rates }: { onboarded: number; first: number; rates: Rates }) {
  const parts: [string, number, number][] = [
    [L('Подключения', 'Қосылғандар', 'Activations'), onboarded, rates.onboard],
    [L('Первые заказы', 'Алғашқы тапсырыстар', 'First orders'), first, rates.first],
  ]
  return (
    <div className="divide-y divide-line">
      {parts.map(([label, n, rate]) => (
        <div key={label} className="flex items-center justify-between gap-3 py-3">
          <span><span className="block text-[15px]">{label}</span><span className="text-[13px] text-muted">{n} × {SM.money(rate)}</span></span>
          <b className="text-[15px] font-semibold">{SM.money(n * rate)}</b>
        </div>
      ))}
    </div>
  )
}

/** /agent/plan/rating: all agents. */
export function Rating({ onBack }: { onBack: () => void }) {
  useSM()
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Рейтинг агентов', 'Агенттер рейтингі', 'Agent ranking')} onBack={onBack} />
      <div className="flex-1 pb-8 pt-3">
        <p className="px-4 pb-2.5 text-[13px] text-muted">{L('Подключено магазинов', 'Қосылған дүкендер', 'Shops activated')} · {monthTitle(SM.TODAY.slice(0, 7))}</p>
        <RankList list={ranking()} />
      </div>
    </div>
  )
}

function RankList({ list }: { list: Rank[] }) {
  return (
    <div className="mx-4 divide-y divide-line overflow-hidden rounded-2xl bg-white">
      {list.map(a => (
        <div key={a.id} className={`flex items-center gap-3 px-4 py-3 ${a.me ? 'bg-brand/[.05]' : ''}`}>
          <b className={`w-5 shrink-0 text-center text-[15px] tabular-nums ${a.place <= 3 ? 'text-ink' : 'text-muted'}`}>{a.place}</b>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/10 text-[13px] font-bold text-brand">{initials(a.name)}</span>
          <span className="min-w-0 flex-1">
            <b className="block truncate text-[15px] font-semibold">{a.name}{a.me && <span className="font-medium text-brand"> · {L('вы', 'сіз', 'you')}</span>}</b>
            <span className="block truncate text-[13px] text-muted">{a.zone}</span>
          </span>
          <b className="text-[16px] font-bold tabular-nums">{a.n}</b>
        </div>
      ))}
    </div>
  )
}

function Title({ children, right }: { children: string; right?: ReactNode }) {
  return <div className="flex items-end justify-between px-4 pb-2 pt-5"><h3 className="text-[17px] font-bold tracking-[-0.2px]">{children}</h3>{right}</div>
}
