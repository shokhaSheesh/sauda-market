import { SM } from '../../sm'
import { useState } from 'react'
import { L } from '../../sm/useSM'
import { toast } from '../../ui/Toast'

export type Visit = { id: string; shop: string; time: string; goal: 'onboard' | 'train' | 'revisit'; st: string; added?: boolean; note?: unknown }
export type VState = 'plan' | 'work' | 'done'

export const route = (): Visit[] => SM.routeAll()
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
  const first = a.first + Object.values(SM.S.visits as Record<string, { order?: string }>).filter(v => v.order).length
  return { visitsDone, visits: rs.length, onboarded, plan: a.plan as number, first, bonus: onboarded * BONUS.onboard + first * BONUS.first }
}

/** Last route sync time (demo). */
export const syncedAt = (): string => (SM.S.sd[0] || {}).tm || '09:58'

export const syncRoute = () => {
  SM.sdPush(SM.TL(() => L('маршрут обновлён', 'маршрут жаңартылды', 'route refreshed')))
  SM.save()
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

/** Owner scanned the activation QR: install + sign-in ticked, the shop is activated in the client app. */
export function qrScanned(id: string) {
  const r = SM.routeOf(id); const v = SM.S.visits[id]; if (!r || !v) return
  v.steps.install = v.steps.install || SM.now(); v.steps.login = v.steps.login || SM.now()
  SM.S.onb[r.shop] = SM.now(); SM.S.flags['e:onboard'] = Date.now()
  SM.sdPush(SM.TL(() => L('магазин активирован по QR', 'дүкен QR арқылы белсендірілді', 'shop activated by QR') + ' · ' + SM.nm(SM.shop(r.shop).name)))
  SM.log(SM.agent().name, SM.TL(() => L('активировал магазин по QR', 'дүкенді QR арқылы белсендірді', 'activated a shop by QR') + ' · ' + SM.nm(SM.shop(r.shop).name)), 'qr')
  SM.save()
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
      toast(L('Визит начат · GPS: 18 м от точки', 'Сапар басталды · GPS: нүктеден 18 м', 'Visit started · GPS: 18 m from the outlet'))
      then?.()
    }, 900)
  }
  return { checking, start }
}
