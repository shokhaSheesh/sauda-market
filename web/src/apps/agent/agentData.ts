import { SM } from '../../sm'
import { useState } from 'react'
import { L } from '../../sm/useSM'
import { toast } from '../../ui/Toast'
import { tickSignup } from './activation'

export type Visit = { id: string; shop: string; date: string; time: string; goal: 'onboard' | 'train' | 'revisit'; st: string; added?: boolean; note?: unknown }
export type VState = 'plan' | 'work' | 'done'

/** Every visit, past and planned, by date and time. A visit without a date is today's; moved ones use their new slot. */
export const visits = (): Visit[] => SM.routeAll()
  // a client moved to another agent takes its planned visits away
  .filter((r: any) => SM.vState(r) === 'done' || (SM.S.clients[r.shop]?.agent ?? SM.D.agentMe) === SM.D.agentMe)
  .map((r: any) => ({ ...r, date: r.date ?? SM.TODAY, ...(SM.S.visitMoves || {})[r.id] }))
  .sort((a: Visit, b: Visit) => (a.date + a.time).localeCompare(b.date + b.time))
export const dayVisits = (date: string): Visit[] => visits().filter(r => r.date === date)
export const visitById = (id: string): Visit | undefined => visits().find(r => r.id === id)
/** Today's route. */
export const route = (): Visit[] => dayVisits(SM.TODAY)

/** Half-hour slots of a day, 09:00–20:00; free = in the future (the demo clock says 9:41) and not taken by another visit. */
export function daySlots(date: string, except?: string): { time: string; free: boolean }[] {
  const taken = new Set(dayVisits(date).filter(r => r.id !== except).map(r => r.time))
  return Array.from({ length: 23 }, (_, i) => `${String(9 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)
    .map(time => ({ time, free: !taken.has(time) && (date > SM.TODAY || time > '09:41') }))
}
/** «сегодня, 11:00» / «18 дек, 11:00» */
export const whenOf = (r: Visit) => `${r.date === SM.TODAY ? L('сегодня', 'бүгін', 'today') : SM.date(r.date)}, ${r.time}`

export function moveVisit(id: string, date: string, time: string) {
  SM.S.visitMoves = { ...(SM.S.visitMoves || {}), [id]: { date, time } }
  SM.save()
}
/** Only visits the agent planned can be cancelled; the manager's can only be moved. */
export function cancelVisit(id: string) {
  SM.S.routeNew = (SM.S.routeNew || []).filter((r: any) => r.id !== id)
  SM.save()
}

export const vState = (r: Visit): VState => SM.vState(r)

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
}

/** Bonus rates: per activated shop and per first order (prototype numbers). */
export const BONUS = { onboard: 5000, first: 3000 }

/** Agent KPIs for today and the month: demo base numbers plus what happened in this demo session. */
export function agentStats() {
  const a = SM.agent()
  const rs = route()
  const visitsDone = rs.filter(r => vState(r) === 'done').length
  const onboarded = a.onboarded + Object.keys(SM.S.onb).length
  // only a newly activated shop's order counts as a first order, once per shop
  const first = a.first + new Set(visits().filter(r => SM.S.visits[r.id]?.order && SM.S.onb[r.shop]).map(r => r.shop)).size
  return { visitsDone, visits: rs.length, onboarded, plan: a.plan as number, first, bonus: onboarded * BONUS.onboard + first * BONUS.first }
}

/** Finished months of this agent, newest first (demo). Rates are stored per month: a later change must not rewrite past pay. */
export type MonthResult = { ym: string; onboarded: number; plan: number; first: number; place: number; rates: typeof BONUS }
export const pastMonths = (): MonthResult[] => ([
  ['2026-11', 41, 40, 36, 1], ['2026-10', 38, 40, 33, 2], ['2026-09', 35, 35, 29, 2],
  ['2026-08', 31, 35, 24, 3], ['2026-07', 24, 30, 19, 4], ['2026-06', 14, 20, 9, 5],
] as [string, number, number, number, number][]).map(([ym, onboarded, plan, first, place]) => ({ ym, onboarded, plan, first, place, rates: BONUS }))
export const bonusOf = (m: { onboarded: number; first: number; rates: typeof BONUS }) => m.onboarded * m.rates.onboard + m.first * m.rates.first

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
