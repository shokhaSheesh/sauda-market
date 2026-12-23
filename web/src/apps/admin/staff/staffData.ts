import { SM } from '../../../sm'
import { bossOf, canLead, staff, staffById, type Staff, type Team } from '../../../sm/staff'
import { meId } from '../access'
import type { Agent } from '../agents/agentsData'
import { couriers, type Courier } from '../delivery/deliveryData'

/** Active agents and couriers whose manager is this person. */
export const teamOf = (id: string): { agents: Agent[]; logist: Courier[] } => ({
  agents: (SM.agents() as Agent[]).filter(a => !a.off && bossOf(a, 'agents')?.id === id),
  logist: couriers().filter(c => !c.off && bossOf(c, 'logist')?.id === id),
})
/** Teams the person leads now and couldn't lead after the change. */
export function lostTeams(id: string, next: Staff): Team[] {
  const t = teamOf(id)
  return (['agents', 'logist'] as Team[]).filter(k => t[k].length > 0 && !canLead(next, k))
}
/** Who can take over these teams. */
export const heirs = (id: string, teams: Team[]): Staff[] => staff().filter(s => s.id !== id && teams.every(t => canLead(s, t)))

const otherAdmin = (id: string) => staff().some(s => s.id !== id && !s.off && s.roles.includes('admin'))
/** Somebody must be able to get into this section: neither yourself nor the last admin. */
export const keepsAdmin = (id: string): boolean => !!staffById(id)?.roles.includes('admin') && (id === meId() || !otherAdmin(id))

export function saveStaff(s: Omit<Staff, 'id'> & { id?: string }, teams: Team[] = [], heir = ''): string {
  const id = s.id ?? 'u' + Date.now(), t = s.id ? teamOf(id) : null
  if (t && heir) {
    if (teams.includes('agents')) for (const a of t.agents) SM.S.agents[a.id] = { ...a, boss: heir }
    if (teams.includes('logist')) for (const c of t.logist) SM.S.couriers[c.id] = { ...c, boss: heir }
  }
  SM.S.staff[id] = { ...s, id }
  SM.save()
  return id
}
