import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { visits, vState, type Visit } from './agentData'

export type Stage = 'lead' | 'train' | 'live'

/** Where the client is: not activated → learning (no orders yet) → orders on their own. */
export const STAGE: Record<Stage, { label: () => string; cls: string }> = {
  lead: { label: () => L('Не подключён', 'Қосылмаған', 'Not activated'), cls: 'text-[#D97706]' },
  train: { label: () => L('Обучение', 'Оқыту', 'Training'), cls: 'text-brand' },
  live: { label: () => L('Заказывает', 'Тапсырыс береді', 'Ordering'), cls: 'text-[#16A34A]' },
}
const RANK: Record<Stage, number> = { lead: 0, train: 1, live: 2 }

export const ordersOf = (id: string): any[] => SM.orders().filter((o: any) => o.shop === id)

export const stageOf = (id: string): Stage =>
  SM.isLead(id) ? 'lead' : (SM.shop(id).orders || 0) > 0 || ordersOf(id).some(o => o.status !== 'cancelled') ? 'live' : 'train'

/** One client belongs to one agent: the one chosen in the admin panel, else whoever activated it or is signing it up. */
export const ownerOf = (id: string): string | null =>
  SM.S.clients[id]?.agent ?? SM.S.onbBy[id] ?? SM.D.activatedBy[id]?.agent ?? SM.shop(id)?.agent ?? (SM.shop(id)?.lead ? SM.D.agentMe : null)
/** Who connected the client by QR; stays the same when the client moves to another agent. */
export const connectedById = (id: string): string | null => (SM.isLead(id) ? null : SM.S.onbBy[id] ?? SM.D.activatedBy[id]?.agent ?? SM.D.agentMe)
export const clientsOf = (agent: string): any[] => SM.shops().filter((s: any) => ownerOf(s.id) === agent)
export const ownerName = (id: string): string | null => { const a = ownerOf(id); return a ? SM.nm(SM.agent(a).name) : null }

/** Only this agent's clients. Those needing work come first, the newest at the top. */
export function myClients(): any[] {
  return clientsOf(SM.agentMe())
    .sort((a: any, b: any) => RANK[stageOf(a.id)] - RANK[stageOf(b.id)])
}

/** Orders so far: the shop's history plus what was ordered in this demo session. */
export function orderCount(id: string): number {
  const session = new Set((SM.S.orders as any[]).map(o => o.id))
  return (SM.shop(id).orders || 0) + ordersOf(id).filter(o => session.has(o.id) && o.status !== 'cancelled').length
}

/** When the shop was activated: «сегодня 11:04» or «12 сен»; null while it isn't. */
export function activatedAt(id: string, withYear = false): string | null {
  if (SM.S.onb[id]) return `${L('сегодня', 'бүгін', 'today')} ${SM.S.onb[id]}`
  const a = (SM.D.activatedBy || {})[id]
  return a ? SM.date(a.date, withYear) : null
}
export const connectedBy = (id: string): string | null => { const a = connectedById(id); return a ? SM.nm(SM.agent(a).name) : null }
export const visitsOf = (id: string): Visit[] => visits().filter(r => r.shop === id)
/** The client's nearest visit that isn't finished. */
export const nextVisitOf = (id: string): Visit | undefined => visitsOf(id).find(r => vState(r) !== 'done')

/** Why to go: it follows the client's stage. */
export const goalFor = (id: string): Visit['goal'] => ({ lead: 'onboard', train: 'train', live: 'revisit' } as const)[stageOf(id)]
/** Plan a visit to this client. `by` = the office role that planned it; without it, the agent did. */
export function addVisit(id: string, date: string, time: string, by?: string) {
  SM.S.routeNew = (SM.S.routeNew || []).concat({ id: 'vr' + Date.now().toString(36), shop: id, date, time, goal: goalFor(id), st: 'plan', added: 1, tm: SM.now(), ...(by ? { by } : { from: SM.agentMe() }) })
  SM.sdPush(SM.TL(() => L('визит добавлен', 'сапар қосылды', 'visit added') + ' · ' + SM.nm(SM.shop(id).name)))
  SM.save()
}
