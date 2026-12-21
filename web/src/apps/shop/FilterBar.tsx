import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { FilterSheet, plural } from './FilterSheet'
import { activeCount, NO_FILTERS, type Filters } from './filters'

export type Sort = 'pop' | 'cheap' | 'dear'
export const SORTS = (): [Sort, string][] => [
  ['pop', L('Популярные', 'Танымал', 'Popular')],
  ['cheap', L('Сначала дешевле', 'Алдымен арзаны', 'Price: low to high')],
  ['dear', L('Сначала дороже', 'Алдымен қымбаты', 'Price: high to low')],
]

/** One line above a product grid: item count on the left, «Фильтры» on the right (sort lives inside the sheet), then removable chips. */
export function FilterBar({ base, count, filters, onFilters, sort, onSort, showCats }: {
  base: any[]; count: number; filters: Filters; onFilters: (f: Filters) => void
  sort: Sort; onSort: (s: Sort) => void; showCats?: boolean
}) {
  const SM = useSM()
  const [open, setOpen] = useState(false)
  const n = activeCount(filters) + (sort !== 'pop' ? 1 : 0)

  const tags: { k: string; t: string; drop: () => void }[] = []
  if (sort !== 'pop') tags.push({ k: 'sort', t: SORTS().find(x => x[0] === sort)![1], drop: () => onSort('pop') })
  if (filters.min != null || filters.max != null)
    tags.push({ k: 'price', t: filters.min == null ? `${L('до', 'дейін', 'to')} ${SM.num(filters.max)} ₸` : filters.max == null ? `${L('от', 'бастап', 'from')} ${SM.num(filters.min)} ₸` : `${SM.num(filters.min)}–${SM.num(filters.max)} ₸`,
      drop: () => onFilters({ ...filters, min: undefined, max: undefined }) })
  filters.cats.forEach(id => tags.push({ k: 'c' + id, t: SM.tx(SM.cat(id)), drop: () => onFilters({ ...filters, cats: filters.cats.filter(x => x !== id) }) }))
  filters.brands.forEach(id => tags.push({ k: 'b' + id, t: SM.brand(id).name, drop: () => onFilters({ ...filters, brands: filters.brands.filter(x => x !== id) }) }))

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-2">
        <span className="whitespace-nowrap text-[14px] text-muted">{count} {plural(count)}</span>
        <button type="button" onClick={() => setOpen(true)}
          className={`flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full pl-3 pr-3.5 text-[14px] font-medium transition-colors ${n ? 'bg-brand-050 text-brand' : 'bg-canvas text-ink hover:bg-line'}`}>
          <Icon name="filter" size={16} />{L('Фильтры', 'Сүзгілер', 'Filters')}
          {n > 0 && <span className="grid size-[18px] place-items-center rounded-full bg-brand text-[11px] font-bold text-white">{n}</span>}
        </button>
      </div>

      {tags.length > 0 && (
        <div className="-mt-1 flex gap-1.5 overflow-x-auto px-4 pb-3 [scrollbar-width:none]">
          {tags.map(x => (
            <button key={x.k} type="button" onClick={x.drop}
              className="flex h-7 shrink-0 items-center gap-1 rounded-full bg-brand-050 pl-2.5 pr-1.5 text-[12.5px] font-medium text-brand">
              {x.t}<Icon name="x" size={13} stroke={2.4} />
            </button>
          ))}
          <button type="button" onClick={() => { onFilters(NO_FILTERS); onSort('pop') }} className="h-7 shrink-0 px-2 text-[12.5px] font-medium text-muted">
            {L('Сбросить все', 'Барлығын тазалау', 'Clear all')}
          </button>
        </div>
      )}

      {open && <FilterSheet base={base} value={filters} sort={sort} showCats={showCats} onClose={() => setOpen(false)}
        onApply={(f, s) => { onFilters(f); onSort(s); setOpen(false) }} />}
    </>
  )
}

/** Sort a product list (popular = hits first, then as listed). */
export function sortList(list: any[], sort: Sort, price: (p: any) => number) {
  if (sort === 'cheap') return list.slice().sort((a, b) => price(a) - price(b))
  if (sort === 'dear') return list.slice().sort((a, b) => price(b) - price(a))
  return list.slice().sort((a, b) => (b.hit ? 1 : 0) - (a.hit ? 1 : 0))
}
