import { SM } from '../../sm'
import { dirItem } from '../../sm/directories'
import { measureT, type Card, type Val } from '../../sm/catalog'

export type VariantAxis = {
  id: string; name: string; current: string
  options: { value: string; pid: string; exact: boolean }[]   // exact = same values on the other characteristics
}
export const valText = (v: Val): string => SM.tx(v.m ? measureT(v.m) : v.t)

/** Characteristics of the product's card (sm/catalog.ts). Each variation is its own product; the page switches between those on sale. */
export function variantsOf(pid: string): VariantAxis[] {
  const me = SM.prod(pid), card: Card | undefined = SM.card(me?.gid)
  if (!card) return []
  const live = (SM.D.products as any[]).filter(p => p.gid === card.id && (p.id === pid || SM.inStock(p)))
  return card.axes.map(ax => ({
    id: ax.id, name: SM.tx(dirItem('attrs', ax.id)?.n), current: valText(ax.vals.find(v => v.id === me.vals[ax.id])!),
    options: ax.vals.flatMap(v => {
      const has = live.filter(p => p.vals[ax.id] === v.id)
      const exact = has.find(p => card.axes.every(o => o.id === ax.id || p.vals[o.id] === me.vals[o.id]))
      return has.length ? [{ value: valText(v), pid: (exact ?? has[0]).id, exact: !!exact }] : []
    }),
  }))
}
