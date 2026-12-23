import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { history } from '../../../sm/history'
import type { Payment } from '../../../sm/invoices'
import { deliveredOn } from '../../shop/Orders'
import { meId } from '../access'

/* What producers owe Sauda: their cashback on delivered goods, by the month of delivery. The same percent and sum as on the order page (SM.feeOf). */
export const allDelivered = (): any[] => [...SM.orders(), ...SM.shops().flatMap((s: any) => history(s.id))].filter(o => o.status === 'delivered')
/** The day the order was delivered, the same as on its page. */
export const dayOf = (o: any): string => deliveredOn(SM, o)
export const thisYm = (): string => SM.TODAY.slice(0, 7)
/** `n` months after the month (or before it). */
export const addYm = (ym: string, n: number): string => { const k = +ym.slice(0, 4) * 12 + +ym.slice(5) - 1 + n; return `${Math.floor(k / 12)}-${String((k % 12) + 1).padStart(2, '0')}` }

export type SettleLine = { pid: string; qty: number; sum: number; fee: number }
export type Settle = { id: string; f: string; ym: string; lines: SettleLine[]; sum: number; fee: number }
export type SettleState = 'run' | 'open' | 'part' | 'paid'
export const SETTLE: Record<SettleState, { t: () => string; cls: string }> = {
  run: { t: () => L('Месяц идёт', 'Ай жүріп жатыр', 'Month in progress'), cls: 'text-muted' },
  open: { t: () => L('К оплате', 'Төлеуге', 'To pay'), cls: 'text-[#A35A00]' },
  part: { t: () => L('Оплачен частично', 'Ішінара төленді', 'Partly paid'), cls: 'text-brand' },
  paid: { t: () => L('Оплачен', 'Төленді', 'Paid'), cls: 'text-[#16803C]' },
}

/** One row for each producer and month with deliveries, the newest first. */
export function settles(): Settle[] {
  const res: Record<string, Settle> = {}
  for (const o of allDelivered()) for (const i of o.items) {
    if (i.gift) continue
    const f: string = SM.prod(i.pid).factory, ym = dayOf(o).slice(0, 7), id = `${f}_${ym}`
    const s = (res[id] ||= { id, f, ym, lines: [], sum: 0, fee: 0 }), sum = i.qty * i.price, fee: number = SM.feeOfLine(o, i)
    let l = s.lines.find(x => x.pid === i.pid)
    if (!l) s.lines.push(l = { pid: i.pid, qty: 0, sum: 0, fee: 0 })
    l.qty += i.qty; l.sum += sum; l.fee += fee; s.sum += sum; s.fee += fee
  }
  for (const s of Object.values(res)) s.lines.sort((a, b) => b.sum - a.sum)
  return Object.values(res).sort((a, b) => b.ym.localeCompare(a.ym) || b.fee - a.fee)
}

/** Demo: everything before last month is paid; of last month two producers paid in full and one paid a half. */
function demoPays(s: Settle): Payment[] {
  const next = addYm(s.ym, 1), last = next === thisYm()
  if (!s.fee || s.ym >= thisYm() || !SM.isDemo('factories', s.f) || (last && !['d1', 'd2', 'd5'].includes(s.f))) return []
  return [{ id: 'fp-' + s.id, sum: last && s.f === 'd5' ? Math.round(s.fee / 2000) * 1000 : s.fee, date: `${next}-${last && s.f === 'd5' ? '10' : '08'}`, how: 'transfer' }]
}
type Saved = { id: string; f: string; ym: string; sum: number; date: string; tm: string; by: string }
export const facPaysOf = (s: Settle): Payment[] => [...(SM.S.facPays as Saved[]).filter(x => x.f === s.f && x.ym === s.ym).map(x => ({ ...x, how: 'transfer', own: true })), ...demoPays(s)].sort((a, b) => (b.date + (b.tm ?? '')).localeCompare(a.date + (a.tm ?? '')))
export const facPaid = (s: Settle): number => facPaysOf(s).reduce((t, p) => t + p.sum, 0)
export const facLeft = (s: Settle): number => Math.max(0, s.fee - facPaid(s))
export const settleState = (s: Settle): SettleState => (s.ym === thisYm() ? 'run' : !facLeft(s) ? 'paid' : facPaid(s) ? 'part' : 'open')
export function addFacPay(s: Settle, sum: number, date: string) {
  if (sum <= 0 || sum > facLeft(s)) return
  SM.S.facPays.unshift({ id: 'fp' + Date.now(), f: s.f, ym: s.ym, sum, date, tm: SM.now(), by: meId() }); SM.save()
}
export const dropFacPay = (id: string) => { SM.S.facPays = SM.S.facPays.filter((x: Saved) => x.id !== id); SM.save() }
/** Average percent of the month: exceptions by product and category change it. */
export const pctOf = (sum: number, fee: number): number => (sum ? Math.round((1000 * fee) / sum) / 10 : 0)
