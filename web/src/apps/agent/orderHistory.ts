import { history } from '../../sm/history'
import { ordersOf } from './clientData'

/** All of the client's orders, newest first. */
export const allOrdersOf = (shopId: string): any[] =>
  ordersOf(shopId).concat(history(shopId)).sort((a, b) => b.date.localeCompare(a.date))
