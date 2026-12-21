import { SM } from '../../sm'

/** Shop staff. Demo staff (SM.D.me.staff) is copied into SM.S.team on first use so it can be edited.
 *  A new member gets an SMS invite and stays `invited` until they sign in. */
export type Role = 'owner' | 'buyer' | 'accountant' | 'viewer'
export type Member = { id: string; name: string; phone: string; role: Role; invited?: boolean }

const ROLE_OF: Record<string, Role> = { 'Владелец': 'owner', 'Закупщик': 'buyer' }

const list = (): Member[] =>
  (SM.S.team ||= SM.D.me.staff.map((u: any, i: number) => ({
    id: 'u' + i, name: u.name, phone: u.phone, role: ROLE_OF[u.role.ru] ?? 'viewer',
  })))

export const team = (): Member[] => list()
export const memberById = (id: string) => list().find(m => m.id === id)

export const addMember = (name: string, phone: string, role: Role) => {
  list().push({ id: 'u' + Date.now(), name, phone, role, invited: true }); SM.save()
}
export const editMember = (id: string, name: string, phone: string, role: Role) => {
  const m = memberById(id); if (m) { Object.assign(m, { name, phone, role }); SM.save() }
}
export const removeMember = (id: string) => { SM.S.team = list().filter(m => m.id !== id); SM.save() }
