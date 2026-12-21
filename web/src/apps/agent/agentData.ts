import { SM } from '../../sm'
import { L } from '../../sm/useSM'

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
