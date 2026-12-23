import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { checkAccount } from '../../sm/accounts'
import { conf } from '../../sm/settings'
import { bossOf } from '../../sm/staff'
import { zoneOf } from './agentData'

/** One app for agents and couriers: the role decides the workspace (tab bar + home). In the demo it is switched in Profile. */
export type Role = 'agent' | 'courier'

export const role = (): Role => (SM.S.agRole === 'courier' ? 'courier' : 'agent')
export const setRole = (r: Role) => { SM.S.agRole = r; SM.save() }

/** Home of each role. */
export const HOME: Record<Role, string> = { agent: '/agent', courier: '/agent/courier' }

export const courier = () => SM.couriers().find((c: { id: string }) => c.id === SM.courierMe())
/** The van this courier drives (set in the admin panel); an empty one if there is none. */
export const vehicle = () => SM.vehicles().find((v: { courier: string }) => v.courier === SM.courierMe()) ?? { wh: undefined, id: '', plate: '', model: '', kg: 0, cells: 0 }
/** «318 ARM 02 · Hyundai HD-78» */
export const vanText = (): string => { const v = vehicle(); return v.id ? `${v.plate} · ${v.model}` : L('Машина не назначена', 'Көлік тағайындалмаған', 'No van assigned') }

/** The signed-in person for a role: name, one-line subtitle, phone. */
export function me(r: Role = role()) {
  if (r === 'agent') {
    const a = SM.agent()
    return { name: SM.nm(a.name) as string, sub: `${L('Агент Sauda', 'Sauda агенті', 'Sauda agent')} · ${zoneOf(a)}`, phone: a.phone as string }
  }
  const c = courier()
  return { name: SM.nm(c.name) as string, sub: `${L('Доставщик', 'Курьер', 'Courier')} · ${vanText()}`, phone: c.phone as string }
}

/** Who staff call: their manager (set on the agent's or courier's page) and Sauda's support (general settings). */
export const manager = () => (role() === 'agent' ? bossOf(SM.agent(), 'agents') : bossOf(courier(), 'logist'))
export const support = (): string => conf().support

export const initials = (name: string) => name.split(' ').map(x => x[0]).join('').slice(0, 2)

/* ---- sign-in: the office creates the account, so there is no sign-up — login and password only ---- */
const worker = (r: Role) => (r === 'courier' ? SM.couriers().find((c: any) => c.id === (SM.S.crMe ?? SM.D.courierMe)) : SM.agents().find((a: any) => a.id === (SM.S.agMe ?? SM.D.agentMe)))
/** A person who is turned off in the panel is signed out at once. */
export const signedIn = (): boolean => !!SM.S.agAuth && !!worker(role()) && !worker(role()).off
/** The account decides the role. */
export function signIn(login: string, pass: string): Role | 'wrong' | 'off' {
  const p = checkAccount([...SM.agents(), ...SM.couriers()] as { id: string; off?: boolean }[], login, pass)
  if (typeof p === 'string') return p
  const r: Role = SM.agents().some((a: any) => a.id === p.id) ? 'agent' : 'courier'
  if (r === 'agent') SM.S.agMe = p.id; else SM.S.crMe = p.id
  SM.S.agAuth = true; SM.S.agRole = r; SM.save()
  return r
}
/** Demo: straight in as the person chosen above the phone. */
export const skipSignIn = () => { SM.S.agMe = SM.agentMe(); SM.S.crMe = SM.courierMe(); SM.S.agAuth = true; SM.save() }
export const demoAccounts = (): { id: string; text: string }[] => [
  { id: SM.agentMe(), text: L('Агент', 'Агент', 'Agent') }, { id: SM.courierMe(), text: L('Доставщик', 'Курьер', 'Courier') }]
/** Demo: another agent or courier holds the phone. */
export const setAgentMe = (id: string) => { SM.S.agMe = id; SM.save() }
export const setCourier = (id: string) => { SM.S.crMe = id; SM.save() }
export const signOut = () => { SM.S.agAuth = false; SM.save() }
