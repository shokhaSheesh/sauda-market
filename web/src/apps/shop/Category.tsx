import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { EmptyState } from '../../ui/EmptyState'
import { ProductCard } from './ProductCard'
import { ScreenHeader } from './ScreenHeader'
import { allProducts } from './catalogData'
import { FilterBar, sortList, type Sort } from './FilterBar'
import { applyFilters, NO_FILTERS, priceOf, type Filters } from './filters'
import type { Open } from './Home'

const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е')

/** Category products: search inside the category, count + filters (sort inside), 2-column product grid. */
export function Category({ catId, onBack, onOpen }: { catId: string; onBack: () => void; onOpen: Open }) {
  const SM = useSM()
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<Sort>('pop')
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)

  const catName = SM.tx(SM.cat(catId))
  const words = norm(q).trim().split(/\s+/).filter(Boolean)
  const base = allProducts().filter(p => p.cat === catId).filter(p => {
    if (!words.length) return true
    const hay = norm([p.n.ru, p.n.kk, p.n.en, SM.brand(p.brand).name, p.barcode, p.code2].join(' '))
    return words.every(w => hay.includes(w))
  })
  const list = sortList(applyFilters(base, filters), sort, priceOf)

  return (
    <div className="min-h-full bg-white pb-6">
      <ScreenHeader title={catName} onBack={onBack} />
      <div className="px-4 pb-1 pt-1">
        <div className="flex h-11 items-center gap-2 rounded-xl bg-canvas pl-3 pr-1 focus-within:ring-2 focus-within:ring-brand/70">
          <Icon name="search" size={18} className="shrink-0 text-muted" />
          <input type="search" value={q} onChange={e => setQ(e.target.value)}
            placeholder={L(`Поиск в «${catName}»`, `«${catName}» ішінен іздеу`, `Search in ${catName}`)}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
          {q
            ? <button type="button" onClick={() => setQ('')} aria-label={L('Очистить', 'Тазалау', 'Clear')} className="grid size-9 place-items-center">
                <span className="grid size-[18px] place-items-center rounded-full bg-[#B5B7BC] text-white"><Icon name="x" size={11} stroke={3} /></span></button>
            : <button type="button" onClick={() => onOpen('scan')} aria-label={L('Сканер штрихкодов', 'Штрихкод сканері', 'Barcode scanner')}
                className="grid size-9 place-items-center rounded-lg text-ink hover:bg-white"><Icon name="barcode" size={20} /></button>}
        </div>
      </div>
      <FilterBar base={base} count={list.length} filters={filters} onFilters={setFilters} sort={sort} onSort={setSort} />
      <div className="grid grid-cols-2 gap-3 px-4">
        {list.map(p => <ProductCard key={p.id} p={p} onOpen={() => onOpen('product', p.id)} />)}
      </div>
      {list.length === 0 && (q
        ? <EmptyState title={L('Ничего не нашли', 'Ештеңе табылмады', 'Nothing found')} text={L(`В этой категории нет «${q}». Попробуйте поиск по всему каталогу.`, `Бұл санатта «${q}» жоқ. Бүкіл каталогтан іздеп көріңіз.`, `No “${q}” in this category. Try searching the whole catalogue.`)} />
        : base.length ? <EmptyState title={L('Под фильтры ничего не подходит', 'Сүзгілерге сәйкес тауар жоқ', 'Nothing matches the filters')} text={L('Измените или сбросьте фильтры', 'Сүзгілерді өзгертіңіз немесе тастаңыз', 'Change or reset the filters')} />
        : <EmptyState title={L('Нет товаров в наличии', 'Қолда тауар жоқ', 'Nothing in stock')} text={L('Скоро завезём — загляните позже', 'Жақында әкелеміз', 'Coming soon, check back later')} />)}
    </div>
  )
}
