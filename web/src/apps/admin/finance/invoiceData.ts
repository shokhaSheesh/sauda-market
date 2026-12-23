import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import type { Invoice } from '../../../sm/invoices'
import { allOrdersOf } from '../../agent/orderHistory'
import { meId } from '../access'
import { INV, invState } from '../clients/clientsData'

export const allInvoices = (): Invoice[] => [...SM.debtsAll()].sort((a: Invoice, b: Invoice) => b.issued.localeCompare(a.issued) || b.order.localeCompare(a.order))
export const invoiceById = (id: string): Invoice | undefined => SM.debtsAll().find((d: Invoice) => d.id === id)
export const leftOf = (d: Invoice): number => SM.debtLeft(d)
export const lateDays = (d: Invoice): number => (invState(d) === 'late' ? SM.daysBetween(d.due, SM.TODAY) : 0)
export const invoiceOrder = (d: Invoice): any => SM.order(d.order) ?? allOrdersOf(d.shop).find(o => o.id === d.order)
export const invoiceState = (d: Invoice): { t: string; cls: string } => { const s = invState(d), n = lateDays(d); return { cls: INV[s].cls, t: n ? `${INV[s].t()} · ${n} ${L('дн.', 'күн', 'd')}` : INV[s].t() } }
/** How the money of an invoice can come. */
export const PAY_WAYS = ['transfer', 'kaspi', 'now']

export function addInvoicePay(d: Invoice, sum: number, date: string, how: string) {
  if (sum <= 0 || sum > leftOf(d)) return
  SM.S.invPays.unshift({ id: 'ip' + Date.now(), debt: d.id, sum, date, how, tm: SM.now(), by: meId() })
  if (d.shop === SM.D.me.shop) SM.notify('shop', { ic: 'card', go: ['debts'],
    t: SM.TL(() => `${L('Оплата получена', 'Төлем қабылданды', 'Payment received')}: ${SM.money(sum)}`),
    d: SM.TL(() => `${L('Заказ', 'Тапсырыс', 'Order')} ${d.order}`) })
  SM.save()
}
export const dropInvoicePay = (id: string) => { SM.S.invPays = SM.S.invPays.filter((x: { id: string }) => x.id !== id); SM.save() }

export type Remind = { date: string; tm: string; by: string }
export const remindOf = (d: Invoice): Remind | undefined => SM.S.reminds[d.id]
/** The client gets a notification that opens «Долги». Once a day at most. */
export function remind(d: Invoice) {
  if (!leftOf(d) || remindOf(d)?.date === SM.TODAY) return
  SM.S.reminds[d.id] = { date: SM.TODAY, tm: SM.now(), by: meId() }
  const left = leftOf(d)
  if (d.shop === SM.D.me.shop) SM.notify('shop', { ic: 'clock', go: ['debts'],
    t: SM.TL(() => (d.due < SM.TODAY ? L('Счёт просрочен', 'Шот мерзімі өтті', 'Invoice overdue') : L('Счёт к оплате', 'Төлеуге шот', 'Invoice to pay'))),
    d: SM.TL(() => `${L('Заказ', 'Тапсырыс', 'Order')} ${d.order} · ${SM.money(left)}`) })
  SM.save()
}
