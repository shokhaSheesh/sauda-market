import { SM } from '../../sm'

/** Product list filters shared by the category page and search. Price = best price per pack (block / box). */
export type Filters = { min?: number; max?: number; cats: string[]; brands: string[]; dists: string[] }

export const NO_FILTERS: Filters = { cats: [], brands: [], dists: [] }

export const priceOf = (p: any): number => SM.bestOffer(p).price
/** Who supplies it: the factory / distributor (the demo reassigns offers to Sauda, the origin stays in p.factory). */
export const distOf = (p: any): string => p.factory || SM.bestOffer(p).dist

export function applyFilters(list: any[], f: Filters, skip?: keyof Filters): any[] {
  return list.filter(p => {
    const pr = priceOf(p)
    if (skip !== 'min' && f.min != null && pr < f.min) return false
    if (skip !== 'max' && f.max != null && pr > f.max) return false
    if (skip !== 'cats' && f.cats.length && !f.cats.includes(p.cat)) return false
    if (skip !== 'brands' && f.brands.length && !f.brands.includes(p.brand)) return false
    if (skip !== 'dists' && f.dists.length && !f.dists.includes(distOf(p))) return false
    return true
  })
}

/** Number of active filter groups (for the badge on the filter button). */
export const activeCount = (f: Filters) =>
  (f.min != null || f.max != null ? 1 : 0) + (f.cats.length ? 1 : 0) + (f.brands.length ? 1 : 0) + (f.dists.length ? 1 : 0)
