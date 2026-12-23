import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { toast } from '../../ui/Toast'
import { unitN } from './units'

/** «Доступно 12 блоков» / «Нет в наличии» when the cart asks for more than there is, else ''. */
export function shortText(pid: string, qty: number): string {
  const p = SM.prod(pid)
  if (!SM.inStock(p)) return L('Нет в наличии', 'Қолда жоқ', 'Out of stock')
  return qty > SM.stk(pid) ? `${L('Доступно', 'Қолда бар', 'Available')} ${unitN(p.unit, SM.stk(pid))}` : ''
}

/** Change cart quantity by d, from the product's minimum up to what is available. */
export function changeQty(pid: string, dist: string, d: number, src?: string) {
  const p = SM.prod(pid), o = SM.offer(p, dist), c = SM.cart.qty(pid, dist), max = SM.inStock(p) ? SM.stk(pid) : 0
  let n = c + d
  if (d > 0 && c === 0) n = Math.max(d, o.minQty)
  if (d < 0 && n < o.minQty) n = 0
  if (d > 0 && n > max) { toast(shortText(pid, n), 'error'); n = Math.max(c, max) }
  if (d < 0 && n > max) n = max   // the producer has less now: one tap brings the line down to what is left
  if (n === c) return
  SM.cart.set(pid, dist, n, src)
  if (d > 0 && c === 0) toast(L('Добавлено в корзину', 'Себетке қосылды', 'Added to cart'))
}
