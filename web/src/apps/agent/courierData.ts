import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { vehicle } from './role'

/** Today's orders in this courier's van, by cell (the loading order is the route order). */
export const deliveries = (): any[] => SM.vehOrders(vehicle().id).slice().sort((a: any, b: any) => cellOf(a) - cellOf(b))
export const cellOf = (o: any): number => (SM.loadOf(o.id) || {}).cell ?? 0
export const isMine = (o: any): boolean => (SM.loadOf(o.id) || {}).veh === vehicle().id

/** Cash, card and Kaspi QR are taken at the door; transfers and remote Kaspi payments are not. */
export const collects = (o: any): boolean => SM.ONDELIV.includes(o.pay)
/** What the courier has to take from the client. */
export const toCollect = (o: any): number => (collects(o) ? SM.toPay(o) : 0)
/** How it is paid, in the courier's words. */
export const payNote = (o: any): string => collects(o) ? SM.tx(SM.D.pays[o.pay])
  : o.pay === 'kaspi' ? L('Уже оплачено', 'Төленген', 'Already paid')
    : L('Оплата по счёту', 'Шот бойынша төлем', 'Paid by invoice')

export function courierStats() {
  const all = deliveries()
  const left = all.filter(o => o.status === 'shipping')
  return {
    total: all.length, done: all.filter(o => o.status === 'delivered').length, next: left[0],
    due: left.reduce((t, o) => t + toCollect(o), 0),
    got: (Object.values(SM.cashOf(SM.D.courierMe)) as number[]).reduce((t, n) => t + n, 0),
  }
}
