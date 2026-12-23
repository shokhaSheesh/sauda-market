import { SM } from './sm'
import { history } from './history'

/* Invoices of the clients (/admin/invoices, «Долги» in the client app). An order paid by bank transfer gets one when it is delivered:
 * those delivered in the demo are added by SM.setStatus, the earlier ones are made here from the delivered orders.
 * Payments: paid by the client through Kaspi (SM.S.paid) or recorded in the panel (SM.S.invPays). What is left is always counted. */
export type Invoice = { id: string; shop: string; dist: string; order: string; amount: number; issued: string; due: string; terms: number }
/** `cb`: the part covered with cashback, on top of `sum`. `own`: recorded in the panel, so it can be removed there. */
export type Payment = { id: string; sum: number; date: string; tm?: string; how?: string; by?: string; cb?: number; own?: boolean }
type Saved = { id: string; debt: string; sum: number; date: string; tm: string; how: string; by: string }

/** Demo: invoices not paid yet, with what came in so far. The other old ones are paid in full. */
const OPEN: Record<string, number> = { 'SM-24819': 0, 'SM-24820': 150000, 'SM-23889': 0, 'SM-23828': 0, 'SM-23865': 0 }
const TERM: number = SM.DEFER.transfer
let old: { list: Invoice[]; pays: Record<string, Payment[]> } | null = null
function demo() {
  if (old) return old
  const list: Invoice[] = [], pays: Record<string, Payment[]> = {}
  const orders: any[] = SM.D.orders.concat(SM.D.shops.flatMap((s: any) => history(s.id)))
  for (const o of orders.filter(o => o.pay === 'transfer' && o.status === 'delivered')) {
    const day: string = SM.addDays(o.date, 2), issued = day > SM.TODAY ? SM.TODAY : day, due: string = SM.addDays(issued, TERM), id = 'db-' + o.id
    const amount = o.total - (SM.D.settle0[o.id]?.retSum || 0), sum = OPEN[o.id] ?? amount
    list.push({ id, shop: o.shop, dist: 'sm', order: o.id, amount, issued, due, terms: TERM })
    const paid: string = SM.addDays(issued, Number(o.id.slice(3)) % (TERM + 1))
    pays[id] = sum ? [{ id: 'p-' + id, sum, date: paid > SM.TODAY ? SM.TODAY : paid, how: 'transfer' }] : []
  }
  return (old = { list, pays })
}
Object.defineProperty(SM.D, 'debts', { get: () => demo().list })

/** Money received for an invoice, the newest first. */
export function paysOf(d: Invoice): Payment[] {
  const p = SM.S.paid[d.id]
  return [
    ...(p ? [{ id: 'kaspi', sum: p.amt - (p.cb || 0), cb: p.cb || 0, date: p.date ?? SM.TODAY, tm: p.tm, how: p.how }] : []),
    ...(SM.S.invPays as Saved[]).filter(x => x.debt === d.id).map(x => ({ ...x, own: true })),
    ...(demo().pays[d.id] ?? []),
  ].sort((a, b) => (b.date + (b.tm ?? '')).localeCompare(a.date + (a.tm ?? '')))
}
export const paidOf = (d: Invoice): number => paysOf(d).reduce((t, p) => t + p.sum + (p.cb ?? 0), 0)
SM.debtLeft = (d: Invoice): number => Math.max(0, d.amount - (SM.S.credit[d.id] || 0) - paidOf(d))
/** «16 дек», the day the last payment closed the invoice. */
export const paidOn = (d: Invoice): string => paysOf(d)[0]?.date ?? ''
