import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { roleName, adminRole, type AdminRole } from '../access'
import { allVisits, moveOf, nextMonth, thisMonth, vState, type Rates, type Visit } from '../../agent/agentData'
import { clientsOf } from '../../agent/clientData'

export type Agent = { id: string; name: string; phone: string; since: string; areas: string[]; off?: boolean }
export const agents = (): Agent[] => SM.agents()
export const agentById = (id: string): Agent | undefined => agents().find(a => a.id === id)
export const agentName = (id: string): string => { const a = agentById(id); return a ? SM.nm(a.name) : '' }
/** Agents who can get clients and visits. */
export const working = (): Agent[] => agents().filter(a => !a.off)

export function saveAgent(a: Omit<Agent, 'id'> & { id?: string }): string {
  const id = a.id ?? 'a' + Date.now()
  SM.S.agents[id] = { ...a, id }
  SM.save()
  return id
}
const unfinished = (id: string) => allVisits().some(v => v.agent === id && vState(v) === 'work')
/** Why the account can't be turned off, or ''. */
export function whyKeepAgent(id: string): string {
  const n = clientsOf(id).length
  if (n) return L(`сначала передайте клиентов (${n})`, `алдымен клиенттерді беріңіз (${n})`, `move the clients first (${n})`)
  return unfinished(id) ? L('идёт визит', 'сапар жүруде', 'a visit is in progress') : ''
}
/** All clients go to another agent, with their planned visits. */
export function moveClients(from: string, to: string) {
  for (const c of clientsOf(from)) SM.S.clients[c.id] = { ...SM.S.clients[c.id], agent: to }
  SM.save()
}

/* ---- visits ---- */
export const visitOf = (id: string): Visit | undefined => allVisits().find(v => v.id === id)
const who = (by?: string) => roleName((by ?? 'agents') as AdminRole)
/** Who planned the visit: the agent or the office. */
export const addedBy = (v: Visit): string => (v.from ? agentName(v.from) : who(v.by))
export const movedBy = (v: Visit): string => { const m = moveOf(v); return m ? `${m.by ? who(m.by) : agentName(v.agent)}, ${m.tm ?? ''}` : '' }
/** Two planned visits of one agent at the same time: it happens after clients are moved to another agent. */
export const clashes = (list: Visit[]): Set<string> => {
  const seen = new Map<string, string>(), out = new Set<string>()
  for (const v of list) {
    if (vState(v) === 'off') continue
    const k = `${v.agent} ${v.date} ${v.time}`, was = seen.get(k)
    if (was) { out.add(v.id); out.add(was) } else seen.set(k, v.id)
  }
  return out
}

/* ---- plans and bonuses ---- */
export const canPlan = (ym: string): boolean => ym >= thisMonth()
export function setPlan(ym: string, agent: string, n: number) {
  SM.S.plans[ym] = { ...SM.S.plans[ym], [agent]: n }
  SM.save()
}
/** New rates start next month; this month and the past keep theirs. */
export function setRates(onboard: number, first: number) {
  const from = nextMonth()
  SM.S.bonusRates = [...SM.S.bonusRates.filter((r: Rates) => r.from !== from), { from, onboard, first }]
  SM.save()
}
export function setPaid(ym: string, agent: string) {
  SM.S.bonusPaid[`${ym}:${agent}`] = { date: SM.TODAY, by: adminRole() }
  SM.save()
}
