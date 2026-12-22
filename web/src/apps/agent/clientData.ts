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

/** One client belongs to one agent: whoever activated it, or whoever is signing it up. Null = on Sauda, agent unknown. */
export function ownerOf(id: string): string | null {
  const moved = SM.S.clients[id]?.agent // another agent, chosen in the admin panel
  if (moved) return moved
  const a = (SM.D.activatedBy || {})[id]
  if (a) return a.agent
  return SM.shop(id).lead ? SM.D.agentMe : null
}
export const ownerName = (id: string): string | null => { const a = ownerOf(id); return a ? SM.nm(SM.agent(a).name) : null }

/** Only this agent's clients. Those needing work come first, the newest at the top. */
export function myClients(): any[] {
  return SM.shops().filter((s: any) => ownerOf(s.id) === SM.D.agentMe)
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
/** Who connected the client by QR; stays the same when the client moves to another agent. */
export const connectedBy = (id: string): string | null => (SM.isLead(id) ? null : SM.nm(SM.agent(SM.D.activatedBy[id]?.agent ?? SM.D.agentMe).name))
export const visitsOf = (id: string): Visit[] => visits().filter(r => r.shop === id)
/** The client's nearest visit that isn't finished. */
export const nextVisitOf = (id: string): Visit | undefined => visitsOf(id).find(r => vState(r) !== 'done')

/** Plan a visit to this client; the goal follows the client's stage. */
export function addVisit(id: string, date: string, time: string) {
  const st = stageOf(id)
  SM.S.routeNew = (SM.S.routeNew || []).concat({ id: 'vr' + Date.now().toString(36), shop: id, date, time, goal: st === 'lead' ? 'onboard' : st === 'train' ? 'train' : 'revisit', st: 'plan', added: 1 })
  SM.sdPush(SM.TL(() => L('визит добавлен', 'сапар қосылды', 'visit added') + ' · ' + SM.nm(SM.shop(id).name)))
  SM.save()
}
