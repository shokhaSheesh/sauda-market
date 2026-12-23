import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { ACTS, actsOf, roles, type Act, type Extra, type PageId, type Rights, type Role } from '../../../sm/roles'
import { canLead, staff, type Staff, type Team } from '../../../sm/staff'
import { GROUPS } from '../access'
import { teamOf } from '../staff/staffData'
import type { Sheet } from '../ui/xlsx'

export const actName = (a: Act): string => ({ view: L('Просмотр', 'Қарау', 'View'), create: L('Создание', 'Қосу', 'Create'), edit: L('Изменение', 'Өзгерту', 'Edit'), delete: L('Удаление', 'Жою', 'Delete') })[a]
export const extraName = (x: Extra): string => ({ sales: L('Видит оборот в «Обзоре»', '«Шолудағы» айналымды көреді', 'Sees the turnover in Overview'), income: L('Видит кешбек для Sauda', 'Sauda кешбэгін көреді', 'Sees the cashback for Sauda') })[x]
export const groupName = (g: (typeof GROUPS)[number]): string => g.label() || L('Главное', 'Басты', 'Main')

/** What an action means on a page where the general name doesn't say it. */
export const actNote = (p: PageId, a: Act): string => {
  const pay = L('Оплата', 'Төлем', 'Payments'), cancel = L('Отмена', 'Тоқтату', 'Cancelling')
  const notes: Partial<Record<`${PageId}.${Act}`, string>> = {
    'orders.edit': L('Состав и адрес', 'Құрамы мен мекенжайы', 'Products, address'), 'orders.delete': cancel,
    'reviews.edit': L('Публикация', 'Жариялау', 'Publishing'),
    'raffles.edit': L('И проведение', 'Өткізу де', 'And running it'), 'raffles.delete': L('И отмена', 'Тоқтату да', 'And cancelling'),
    'visits.edit': L('Перенос', 'Ауыстыру', 'Moving'), 'visits.delete': cancel,
    'plans.edit': L('Планы и выплаты', 'Жоспар мен төлем', 'Plans, payouts'),
    'supply.create': L('Отправка', 'Жіберу', 'Sending'), 'supply.edit': L('Подтверждение', 'Растау', 'Confirming'),
    'stock.edit': L('Ячейки, списание', 'Ұяшық, есептен шығару', 'Cells, write-offs'),
    'inventory.edit': L('Подсчёт', 'Санау', 'Counting'),
    'returns.edit': L('Приём', 'Қабылдау', 'Accepting'), 'cash.edit': L('Приём денег', 'Ақша қабылдау', 'Accepting cash'),
    'deliveries.edit': L('«Не доставлен»', '«Жеткізілмеді»', '“Not delivered”'),
    'invoices.create': L('Оплата, напоминание', 'Төлем, еске салу', 'Payments, reminders'), 'invoices.delete': pay,
    'settlements.create': pay, 'settlements.delete': pay,
  }
  return notes[`${p}.${a}`] ?? ''
}

/** Any action needs viewing; without viewing there is nothing left. */
export function setAct(r: Rights, p: PageId, a: Act, on: boolean): Rights {
  const was = r[p] ?? [], next = on ? ACTS.filter(x => x === a || x === 'view' || was.includes(x)) : a === 'view' ? [] : was.filter(x => x !== a)
  const { [p]: _, ...rest } = r
  return next.length ? { ...rest, [p]: next } : rest
}
export const seen = (r: Role): number => Object.keys(r.pages).length
export const changes = (r: Role): number => Object.values(r.pages).filter(a => a!.length > 1).length
export const peopleOf = (id: string): Staff[] => staff().filter(s => s.roles.includes(id))

/** People who lead agents or couriers now and couldn't with the new rights. */
export function leadersLost(next: Role): Staff[] {
  const list = roles().map(r => (r.id === next.id ? next : r))
  return peopleOf(next.id).filter(s => { const t = teamOf(s.id); return (['agents', 'logist'] as Team[]).some(k => t[k].length > 0 && canLead(s, k) && !canLead(s, k, list)) })
}
export function saveRole(r: Omit<Role, 'id'> & { id?: string }): string {
  const id = r.id ?? 'r' + Date.now()
  SM.S.roles[id] = { ...r, id }
  SM.save()
  return id
}
export function deleteRole(id: string) { delete SM.S.roles[id]; SM.save() }

/** Excel sheet: pages down, roles across. */
export const rightsSheet = (list: Role[], name: (r: Role) => string): Sheet => ({
  name: L('Доступ', 'Қолжетімділік', 'Access'), head: [L('Раздел', 'Бөлім', 'Section'), ...list.map(name)],
  rows: GROUPS.flatMap(g => g.pages.map(p => [p.label(), ...list.map(r => actsOf(p.id).filter(a => r.pages[p.id]?.includes(a)).map(actName).join(', '))])),
})
