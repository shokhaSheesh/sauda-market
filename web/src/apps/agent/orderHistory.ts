import { SM } from '../../sm'
import { ordersOf } from './clientData'

const cache: Record<string, any[]> = {}
const PIDS = ['p01', 'p06', 'p09', 'p13', 'p20', 'p26']

/** Demo history: fills the shop's earlier delivered orders so the list matches its order count. Same result every time. */
function history(shopId: string): any[] {
  if (cache[shopId]) return cache[shopId]
  const s = SM.shop(shopId)
  const known = (SM.D.orders as any[]).filter(o => o.shop === shopId)
  const n = Math.max(0, (s.orders || 0) - known.length)
  if (!n || !s.since) return (cache[shopId] = [])
  const num = Number(shopId.slice(1))
  const last = SM.addDays(known.map(o => o.date).sort()[0] ?? SM.TODAY, -3)
  const span = Math.max(n, SM.daysBetween(s.since, last))
  return (cache[shopId] = Array.from({ length: n }, (_, i) => {
    const items = [0, 1, 2].map(k => {
      const p = SM.prod0(PIDS[(i + num + k * 2) % PIDS.length])
      return { pid: p.id, price: p.offers[0].price, qty: 0 }
    })
    // share a target sum of 285–525 thousand between three products
    const target = 285000 + ((i * 37 + num * 53) % 25) * 10000
    items.forEach(x => { x.qty = Math.ceil(target / 3 / x.price) })
    return { id: `SM-${23900 - i * 41 - num}`, shop: shopId, date: SM.addDays(last, -Math.floor(i * span / n)), status: 'delivered', pay: ['now', 'qr', 'transfer'][(i + num) % 3], items, total: items.reduce((t, x) => t + x.qty * x.price, 0) }
  }))
}

/** All of the client's orders, newest first. */
export const allOrdersOf = (shopId: string): any[] =>
  ordersOf(shopId).concat(history(shopId)).sort((a, b) => b.date.localeCompare(a.date))
