import { SM } from '../../sm'
import { L } from '../../sm/useSM'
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

/* ---- sign-in: staff accounts are created by the office, so there is no sign-up — phone + SMS only ---- */
const digits = (phone: string) => phone.replace(/\D/g, '').slice(-10)

const agentByPhone = (d: string) => SM.agents().find((a: any) => !a.off && digits(a.phone) === d)
const courierByPhone = (d: string) => SM.couriers().find((c: any) => !c.off && digits(c.phone) === d)
/** Which role a phone number belongs to (any working agent or courier), or null if there is no such account. */
export const roleByPhone = (d: string): Role | null =>
  agentByPhone(d) ? 'agent' : courierByPhone(d) ? 'courier' : null

/** Demo numbers shown on the phone screen. */
export const demoPhones = (): [Role, string][] => [['agent', digits(SM.agent().phone)], ['courier', digits(courier().phone)]]

export const signedIn = (): boolean => !!SM.S.agAuth
export const signIn = (r: Role, phone = '') => {
  const c = courierByPhone(phone), a = agentByPhone(phone)
  if (r === 'agent' && a) SM.S.agMe = a.id
  if (r === 'courier' && c) SM.S.crMe = c.id
  SM.S.agAuth = true; SM.S.agRole = r; SM.save()
}
/** Demo: another agent or courier holds the phone. */
export const setAgentMe = (id: string) => { SM.S.agMe = id; SM.save() }
export const setCourier = (id: string) => { SM.S.crMe = id; SM.save() }
export const signOut = () => { SM.S.agAuth = false; SM.save() }
