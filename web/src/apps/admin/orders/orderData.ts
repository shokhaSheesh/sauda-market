import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { ownerName } from '../../agent/clientData'
import { adminRole, roleName } from '../access'
import { pickOf } from '../picking/pickState'
import { orderArea, pointsOf, setTo, streetOf } from '../../shop/orderPoint'

/** Status as coloured text. */
export const STATUS_CLS: Record<string, string> = {
  new: 'text-brand', erp: 'text-brand', picking: 'text-[#A35A00]', shipping: 'text-[#0A7EA0]', delivered: 'text-[#16803C]', cancelled: 'text-[#D92D20]',
}
export const STATUSES: string[] = ['new', 'erp', 'picking', 'shipping', 'delivered', 'cancelled']

/** Quantities can change until picking starts; the address and cancelling — until the order leaves the warehouse. */
export const canChange = (o: any): boolean => ['new', 'erp'].includes(o.status)
export const canCancel = (o: any): boolean => ['new', 'erp', 'picking'].includes(o.status)

export const canMove = canCancel

export const goods = (o: any): any[] => o.items.filter((i: any) => !i.gift)
/** What the client pays: goods minus bonuses spent. */
export const payable = (o: any): number => o.total - (o.bonus || 0) - (o.cb || 0)
/** Paid in advance through Kaspi. */
export const prepaid = (o: any): boolean => o.pay === 'kaspi'

export function paidSum(o: any): number {
  if (o.status === 'cancelled') return 0
  if (prepaid(o)) return payable(o)
  const debt = SM.debtOfOrder(o.id)
  if (debt) return debt.amount - SM.debtLeft(debt)
  return o.status === 'delivered' ? SM.settleOf(o.id)?.amount || payable(o) : 0
}
/** Owed back if the order is cancelled now. */
export const refundIfCancelled = (o: any): number => (prepaid(o) ? payable(o) + (SM.S.refunds[o.id] || 0) : 0)
/** Owed back to a client who paid in advance: fewer goods, returns at the door, or a cancelled order (old demo ones are settled). */
export const refundOf = (o: any): number => !prepaid(o) ? 0
  : (SM.S.refunds[o.id] || 0) + (SM.settleOf(o.id)?.retSum || 0) + (o.status === 'cancelled' && SM.hist(o.id).cancelled ? payable(o) : 0)

export const payText = (o: any): string =>
  o.status === 'delivered' && o.pay === 'transfer' && !SM.debtOfOrder(o.id) ? L('Оплачено', 'Төленді', 'Paid') : SM.payState(o).t

/** Van and cell, once the order is assigned. */
export function vanOf(o: any): { plate: string; cell: number } | null {
  const l = SM.loadOf(o.id)
  return l && o.status !== 'cancelled' ? { plate: SM.vehicles().find((v: any) => v.id === l.veh).plate, cell: l.cell } : null
}

/** Total for a set of quantities: {pid: qty}. */
export const sumOf = (o: any, qty: Record<string, number>): number => goods(o).reduce((t, i) => t + (qty[i.pid] ?? i.qty) * i.price, 0)
/** Bonuses can pay for a share of the order only, so a smaller order may give some back. */
const bonusFor = (o: any, total: number): number => Math.min(o.cb || 0, Math.floor((total - (o.bonus || 0)) * SM.CB.cap / 100))
export const payableFor = (o: any, total: number): number => total - (o.bonus || 0) - bonusFor(o, total)

/** Save new quantities (0 removes the line): total, reservation, gifts, bonuses and refund follow. */
export function saveQty(id: string, qty: Record<string, number>) {
  const o = SM.order(id)
  if (o && canChange(o)) applyQty(id, qty)
}
/** `have`: packs really picked; a gift that didn't fit is dropped. */
export function applyQty(id: string, qty: Record<string, number>, have?: Record<string, number>) {
  const o = SM.order(id)
  const before = payable(o), total = sumOf(o, qty), cb = bonusFor(o, total)
  const lines = goods(o).filter(i => qty[i.pid] !== 0).map(i => ({ ...i, qty: qty[i.pid] ?? i.qty }))
  let gifts = o.items.filter((i: any) => i.gift)
  const live = SM.S.orders.find((x: any) => x.id === id)
  const paid = (pid: string): number => lines.find(l => l.pid === pid)?.qty ?? 0
  const cap = () => { if (have) gifts = gifts.map((g: any) => ({ ...g, qty: Math.min(g.qty, have[g.pid] - paid(g.pid)) })).filter((g: any) => g.qty > 0) }
  if (live) {
    // the producer's reservation and the stock
    goods(o).forEach(i => { SM.S.sold[i.pid] = Math.max(0, (SM.S.sold[i.pid] || 0) + (qty[i.pid] ?? i.qty) - i.qty) })
    SM.S.resv = SM.S.resv.filter((r: any) => r.order !== id || qty[r.pid] !== 0)
      .map((r: any) => (r.order === id ? { ...r, qty: qty[r.pid] ?? r.qty } : r))
    // promo progress and N+1 gifts, counted as when the order was placed
    live.promo ||= {}
    for (const pr of SM.promosAll()) {
      if (pr.dist !== o.dist || pr.type === 'discount' || pr.type === 'bonus') continue
      const mine = lines.filter(x => (pr.pids || []).includes(x.pid))
      const n = pr.unit === 'money' ? total : mine.reduce((t, x) => t + x.qty, 0)
      SM.S.promo[pr.id] = (SM.S.promo[pr.id] || 0) + n - (live.promo[pr.id] || 0)
      live.promo[pr.id] = n
      if (pr.type === 'nplus1') {
        const free = Math.floor(n / pr.target)
        gifts = gifts.filter((g: any) => g.gift !== pr.id)
        if (free) gifts.push({ pid: pr.pids.find((p: string) => mine.some(x => x.pid === p)), qty: free, price: 0, gift: pr.id })
      }
    }
    if (live.cb && cb < live.cb) {
      SM.S.cb.unshift({ id: 'cb' + Date.now(), shop: o.shop, amt: live.cb - cb, kind: 'back', ref: id, tm: SM.now() })
      live.cb = cb
    }
    cap()
    Object.assign(live, { items: [...lines, ...gifts], total })
  } else { cap(); SM.S.edits[id] = { items: [...lines, ...gifts], total } }

  const back = before - payable(SM.order(id))
  if (prepaid(o) && back > 0) SM.S.refunds[id] = (SM.S.refunds[id] || 0) + back
  log(id, 'qty')
  if (o.shop === SM.D.me.shop) SM.notify('shop', { ic: 'edit', go: ['order', id],
    t: SM.TL(() => `${L('Количество в заказе изменено', 'Тапсырыстағы саны өзгертілді', 'Order quantities changed')} · ${id}`),
    d: SM.TL(() => `${L('Новая сумма', 'Жаңа сома', 'New total')}: ${SM.money(payable(SM.order(id)))}`) })
  SM.save()
}

const log = (id: string, k: 'qty' | 'to') => { SM.S.editLog[id] = [...(SM.S.editLog[id] || []), { tm: SM.now(), k, by: adminRole() }] }

/** Send the order to another point of the same client. */
export function changePoint(id: string, pointId: string) {
  const o = SM.order(id), p = pointsOf(o.shop).find(x => x.id === pointId && !x.pending)
  if (!p || !canMove(o)) return
  const was = orderArea(o)
  setTo(id, p); log(id, 'to')
  if (orderArea(o) !== was) SM.S.load[id] = null // another district: the van has to be chosen again
  if (o.shop === SM.D.me.shop) SM.notify('shop', { ic: 'map', go: ['order', id],
    t: SM.TL(() => `${L('Адрес доставки изменён', 'Жеткізу мекенжайы өзгертілді', 'Delivery address changed')} · ${id}`),
    d: SM.TL(() => `${SM.tx(p)}, ${streetOf(p)}`) })
  SM.save()
}

export function cancelOrder(id: string, why: string) {
  const o = SM.order(id)
  if (!o || !canCancel(o)) return
  SM.S.cancelWhy[id] = why
  SM.setStatus(id, 'cancelled', 'admin')
}

/** Steps the order went through. Demo orders from past days have no saved times. */
export function history(o: any): { t: string; when: string; who: string }[] {
  const hist = SM.hist(o.id), by = SM.S.histBy[o.id] || {}, client = SM.nm(SM.shop(o.shop).name)
  const who = (s: string): string => s === 'erp' && !by[s] ? L('Автоматически', 'Автоматты түрде', 'Automatically') : ({
    auto: L('Автоматически', 'Автоматты түрде', 'Automatically'),
    shop: client, courier: SM.nm(SM.courierOf(o).name),
  } as Record<string, string>)[by[s]] ?? (by[s] ? roleName(by[s]) : '')
  const at = (tm?: string) => (tm ? `${SM.date(SM.TODAY)}, ${tm}` : '')
  const l = SM.loadOf(o.id), fail = SM.S.fails[o.id]
  const times: Record<string, string> = { shipping: l?.out, delivered: SM.settleOf(o.id)?.tm, ...hist }
  const step = (s: string) => ({ t: SM.status(s) as string, when: at(times[s]), who: who(s) })
  // came back in the van: that trip and its reason stand before the next one
  const failed = !fail ? [] : [
    ...(fail.next === 'again' ? [{ t: SM.status('shipping') as string, when: at(fail.out), who: '' }] : []),
    { t: `${L('Не доставлен', 'Жеткізілмеді', 'Not delivered')}: ${dirLabel('failReasons', fail.why)}`, when: at(fail.tm), who: roleName(fail.by) }]
  const reached: string[] = o.status === 'cancelled' ? SM.FLOW.filter((s: string) => hist[s]) : SM.FLOW.slice(0, SM.stepIx(o.status) + 1)
  const edits = (SM.S.editLog[o.id] || []).map((e: any) => ({
    t: e.k === 'to' ? L('Адрес изменён', 'Мекенжай өзгертілді', 'Address changed') : L('Количество изменено', 'Саны өзгертілді', 'Quantities changed'),
    when: at(e.tm ?? e), who: roleName(e.by ?? 'admin') }))
  const pick = pickOf(o.id)
  return [
    { t: L('Оформлен', 'Рәсімделді', 'Placed'), when: `${SM.date(o.date)}, ${o.time}`, who: (o.src === 'rep' && ownerName(o.shop)) || client },
    ...reached.filter(s => s === 'erp').map(step),
    ...(pick ? [] : edits),
    ...reached.filter(s => s !== 'new' && s !== 'erp').flatMap(s => s !== 'picking' || !pick ? [step(s)] : [
      { t: step(s).t, when: `${SM.date(pick.date)}, ${pick.start}`, who: roleName(pick.by) }, ...edits,
      ...(pick.done ? [{ t: L('Собран', 'Жиналды', 'Picked'), when: `${SM.date(pick.date)}, ${pick.done}`, who: roleName(pick.by) }] : []),
      ...(fail && ['shipping', 'delivered'].includes(o.status) ? failed : [])]),
    ...(fail && !['shipping', 'delivered'].includes(o.status) ? failed : []),
    ...(o.status === 'cancelled' ? [step('cancelled')] : []),
  ]
}
