import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { toast } from '../../ui/Toast'

/** Change cart quantity by d, respecting the offer's minimum (ported from Shop.q). */
export function changeQty(pid: string, dist: string, d: number) {
  const o = SM.offer(SM.prod(pid), dist); const c = SM.cart.qty(pid, dist)
  let n = c + d
  if (d > 0 && c === 0) n = Math.max(d, o.minQty)
  if (d < 0 && n < o.minQty) n = 0
  SM.cart.set(pid, dist, n)
  if (d > 0 && c === 0) toast(L('Добавлено в корзину', 'Себетке қосылды', 'Added to cart'))
}
