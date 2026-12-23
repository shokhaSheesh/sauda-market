import { SM } from '../../sm'
import { useState } from 'react'
import { L } from '../../sm/useSM'
import { toast } from '../../ui/Toast'
import { dirLabel } from '../../sm/directories'
import { tickSignup } from './activation'
import { connectedById, ownerOf } from './clientData'
import { allOrdersOf } from './orderHistory'

/** What the agent's phone recorded: GPS check, start and finish, comment. */
export type VisitRec = { agent?: string; gps?: number; start?: string; done?: string; note?: string; order?: string; steps?: Record<string, string>; /** the training steps there were when it started */ list?: string[] }
/** `by` = office role that planned it, `from` = agent who planned it; neither = the seeded route from the manager. */
export type Visit = { id: string; shop: string; agent: string; date: string; time: string; goal: 'onboard' | 'train' | 'revisit'; st: string; added?: boolean; by?: string; from?: string; tm?: string; rec?: VisitRec }
export type VState = 'plan' | 'work' | 'done' | 'off'
type Mark = { by?: string; tm?: string }

export const recOf = (r: { id: string; rec?: VisitRec }): VisitRec | undefined => SM.S.visits[r.id] ?? r.rec
export const vState = (r: Visit): VState => (SM.S.visitOff[r.id] ? 'off' : SM.vState(r))
export const offOf = (r: Visit): Mark | undefined => SM.S.visitOff[r.id]
export const moveOf = (r: Visit): Mark | undefined => SM.S.visitMoves[r.id]

/** Every agent's visits, cancelled ones too, by date and time. A visit without a date is today's; a planned one belongs to the client's present agent. */
export const allVisits = (): Visit[] => SM.routeAll()
  .map((r: any) => ({ ...r, date: r.date ?? SM.TODAY, ...(({ date, time }) => (date ? { date, time } : {}))(SM.S.visitMoves[r.id] ?? {}), agent: recOf(r)?.agent ?? ownerOf(r.shop) ?? SM.D.agentMe }))
  .sort((a: Visit, b: Visit) => (a.date + a.time).localeCompare(b.date + b.time))
/** One agent's visits, without the cancelled ones. */
export const visits = (agent: string = SM.agentMe()): Visit[] => allVisits().filter(r => r.agent === agent && vState(r) !== 'off')
export const dayVisits = (date: string, agent?: string): Visit[] => visits(agent).filter(r => r.date === date)
export const visitById = (id: string): Visit | undefined => visits().find(r => r.id === id)
/** Today's route. */
export const route = (): Visit[] => dayVisits(SM.TODAY)

/** Half-hour slots of a day, 09:00–20:00; free = in the future (the demo clock says 9:41) and not taken by another visit of this agent. */
export function daySlots(date: string, except?: string, agent?: string): { time: string; free: boolean }[] {
  const taken = new Set(dayVisits(date, agent).filter(r => r.id !== except).map(r => r.time))
  return Array.from({ length: 23 }, (_, i) => `${String(9 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)
    .map(time => ({ time, free: !taken.has(time) && (date > SM.TODAY || time > '09:41') }))
}
/** «сегодня, 11:00» / «18 дек, 11:00» */
export const whenOf = (r: Visit) => `${r.date === SM.TODAY ? L('сегодня', 'бүгін', 'today') : SM.date(r.date)}, ${r.time}`

/** `by` = the office role; without it, the agent did it. */
export function moveVisit(id: string, date: string, time: string, by?: string) {
  SM.S.visitMoves[id] = { date, time, by, tm: SM.now() }
  SM.save()
}
/** An agent cancels only what they planned themselves; the manager can cancel any planned visit. */
export function cancelVisit(id: string, by?: string) {
  SM.S.visitOff[id] = { by, tm: SM.now() }
  SM.save()
}

export const GOAL: Record<Visit['goal'], () => string> = {
  onboard: () => L('Подключение', 'Қосу', 'Onboarding'),
  train: () => L('Обучение', 'Оқыту', 'Training'),
  revisit: () => L('Повторный визит', 'Қайта сапар', 'Follow-up'),
}

/** Visit state as a coloured line of text (no pills). */
export const VSTATE: Record<VState, { label: () => string; cls: string; dot: string }> = {
  plan: { label: () => L('по плану', 'жоспар бойынша', 'planned'), cls: 'text-muted', dot: '#1D5BE8' },
  work: { label: () => L('идёт визит', 'сапар жүруде', 'in progress'), cls: 'text-[#D97706]', dot: '#F59E0B' },
  done: { label: () => L('завершён', 'аяқталды', 'done'), cls: 'text-[#16A34A]', dot: '#16A34A' },
  off: { label: () => L('отменён', 'тоқтатылды', 'cancelled'), cls: 'text-muted', dot: '#A5A7AD' },
}

/* ---- plan and bonus: counted from clients (connection date, first order) ---- */
export type Rates = { from: string; onboard: number; first: number }
export const allRates = (): Rates[] => [...SM.D.bonusRates.filter((r: Rates) => !SM.S.bonusRates.some((x: Rates) => x.from === r.from)), ...SM.S.bonusRates].sort((a, b) => a.from.localeCompare(b.from))
/** Rates of a month. New rates only start from a coming month, so past pay never changes. */
export const ratesOf = (ym: string): Rates => allRates().findLast(r => r.from <= ym) ?? allRates()[0]
export const thisMonth = (): string => SM.TODAY.slice(0, 7)
export const nextMonth = (ym: string = thisMonth()): string => { const [y, m] = ym.split('-').map(Number); return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, '0')}` }
/** Months with plans, oldest first, the coming one included. */
export function planMonths(): string[] {
  const out = [Object.keys(SM.D.plans).sort()[0]]
  while (out.at(-1)! < nextMonth()) out.push(nextMonth(out.at(-1)))
  return out
}
/** The plan stays the same until another one is set. */
export function planOf(ym: string, agent: string): number {
  for (const m of planMonths().reverse()) { const n = m <= ym ? SM.S.plans[m]?.[agent] ?? SM.D.plans[m]?.[agent] : null; if (n != null) return n }
  return 0
}
export const firstOrderOf = (shop: string): string => allOrdersOf(shop).filter(o => o.status !== 'cancelled').at(-1)?.date ?? ''
export type Rank = { id: string; name: string; zone: string; n: number; first: number; place: number; me: boolean }
/** Agents by shops connected in the month, then by first orders; equal results share a place. */
export function ranking(ym: string = thisMonth()): Rank[] {
  const n: Record<string, number> = {}, first: Record<string, number> = {}
  for (const s of SM.shops()) {
    const a = connectedById(s.id)
    if (!a) continue
    if (s.since?.startsWith(ym)) n[a] = (n[a] ?? 0) + 1
    if (firstOrderOf(s.id).startsWith(ym)) first[a] = (first[a] ?? 0) + 1
  }
  const rows = (SM.agents() as any[]).filter(a => a.since.slice(0, 7) <= ym && (!a.off || n[a.id] || first[a.id]))
    .map(a => ({ id: a.id, name: SM.nm(a.name) as string, zone: zoneOf(a), n: n[a.id] ?? 0, first: first[a.id] ?? 0, me: a.id === SM.agentMe(), place: 0 }))
  const better = (a: Rank, b: Rank) => a.n > b.n || (a.n === b.n && a.first > b.first)
  return rows.map(r => ({ ...r, place: 1 + rows.filter(x => better(x, r)).length })).sort((a, b) => a.place - b.place || a.name.localeCompare(b.name))
}
/** «Алмалинский, Бостандыкский» */
export const zoneOf = (a: { areas: string[] }): string => a.areas.map(x => dirLabel('districts', x)).join(', ')

export type MonthResult = { ym: string; onboarded: number; plan: number; first: number; place: number; rates: Rates }
export function monthOf(ym: string, agent: string = SM.agentMe()): MonthResult {
  const r = ranking(ym).find(x => x.id === agent)
  return { ym, onboarded: r?.n ?? 0, first: r?.first ?? 0, place: r?.place ?? 0, plan: planOf(ym, agent), rates: ratesOf(ym) }
}
/** Finished months of an agent, newest first. */
export const pastMonths = (agent: string = SM.agentMe()): MonthResult[] =>
  planMonths().filter(m => m < thisMonth() && m >= SM.agent(agent).since.slice(0, 7)).reverse().map(m => monthOf(m, agent))
export const bonusOf = (m: { onboarded: number; first: number; rates: Rates }) => m.onboarded * m.rates.onboard + m.first * m.rates.first
export const paidOf = (ym: string, agent: string): { date: string; by?: string } | undefined => SM.S.bonusPaid[`${ym}:${agent}`] ?? SM.D.bonusPaid[`${ym}:${agent}`]

/** An agent's numbers for today and this month. */
export function agentStats(agent: string = SM.agentMe()) {
  const rs = dayVisits(SM.TODAY, agent), m = monthOf(thisMonth(), agent)
  return { visitsDone: rs.filter(r => vState(r) === 'done').length, visits: rs.length, onboarded: m.onboarded, plan: m.plan, first: m.first, place: m.place, bonus: bonusOf(m) }
}

/** The visit to do now: the one in progress, else the first not finished. */
export const nextVisit = (): Visit | undefined => {
  const rs = route()
  return rs.find(r => vState(r) === 'work') || rs.find(r => vState(r) !== 'done')
}

/** Demo distance from the agent to the outlet, stable per shop: «1,4 км · 7 мин». */
export function distanceTo(r: Visit): string {
  const h = [...r.shop].reduce((t, c) => t + c.charCodeAt(0) * 7, 0)
  const km = 0.6 + (h % 34) / 10
  const min = Math.max(3, Math.round(km * 5))
  return `${km.toFixed(1).replace('.', L(',', ',', '.'))} ${L('км', 'км', 'km')} · ${min} ${L('мин', 'мин', 'min')}`
}

/** Starter basket for the first order, by outlet type: [product id, packs]. */
export const STARTER = (type: string): [string, number][] =>
  ['cafe', 'rest', 'hotel'].includes(type) ? [['p09', 20], ['p20', 4], ['p13', 5], ['p26', 6]] : [['p01', 30], ['p06', 40], ['p09', 20], ['p13', 5]]

/** «Начать визит» with a short GPS check before the visit opens. */
export function useStartVisit() {
  const [checking, setChecking] = useState<string | null>(null)
  const start = (id: string, then?: () => void) => {
    if (checking) return
    setChecking(id)
    setTimeout(() => {
      SM.visitStart(id); setChecking(null)
      const r = SM.routeOf(id)
      if (r && SM.S.onb[r.shop]) { tickSignup(SM.S.visits[id]); SM.save() } // activated before the visit
      toast(L('Визит начат · GPS: 18 м от точки', 'Сапар басталды · GPS: нүктеден 18 м', 'Visit started · GPS: 18 m from the outlet'))
      then?.()
    }, 900)
  }
  return { checking, start }
}
