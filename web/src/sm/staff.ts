import { SM } from './sm'
import { anyCan, roles, type Role } from './roles'

/* People who work in the admin panel. Agents and couriers have their own accounts for the phone app (SM.agents, SM.couriers). */
/** Role ids are in sm/roles.ts: the system ones and those created in the panel. */
export type RoleId = string
/** `wh`: works in one warehouse only; empty = all of them. */
export type Staff = { id: string; name: string; phone: string; roles: RoleId[]; since: string; wh?: string; off?: boolean }

/** Demo accounts, one for each role. */
export const STAFF0: Staff[] = [
  { id: 'u1', name: 'Динара Сулейменова', phone: '+7 701 330 45 10', roles: ['admin'], since: '2026-05-04' },
  { id: 'u2', name: 'Асхат Тлеубаев', phone: '+7 701 330 45 60', roles: ['agents'], since: '2026-05-04' },
  { id: 'u3', name: 'Руслан Ибраев', phone: '+7 701 330 45 21', roles: ['logist'], since: '2026-05-11' },
  { id: 'u4', name: 'Серик Байжанов', phone: '+7 701 330 45 34', roles: ['store'], since: '2026-05-11' },
  { id: 'u5', name: 'Гульмира Омарова', phone: '+7 701 330 45 47', roles: ['cashier'], since: '2026-06-01' },
]
export const staff = (): Staff[] => [...STAFF0.map(s => SM.S.staff[s.id] ?? s), ...(Object.values(SM.S.staff) as Staff[]).filter(s => !STAFF0.some(x => x.id === s.id))]
export const staffById = (id?: string): Staff | undefined => staff().find(s => s.id === id)

/** Who an agent or a courier calls. Until it is chosen: the demo manager of that team. */
export type Team = 'agents' | 'logist'
export const bossOf = (p: { boss?: string }, team: Team): Staff | undefined => staffById(p.boss || STAFF0.find(s => s.roles[0] === team)!.id)
/** A manager is whoever can change agents (or couriers). */
export const canLead = (s: Staff, team: Team, list: Role[] = roles()): boolean => !s.off && anyCan(s.roles, team === 'agents' ? 'agents' : 'couriers', 'edit', list)
SM.staff = staff
