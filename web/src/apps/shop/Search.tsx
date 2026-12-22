import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { EmptyState } from '../../ui/EmptyState'
import { TAB_H } from './order'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { BackButton } from '../../ui/Button'
import { ProductCard } from './ProductCard'
import { allProducts } from './catalogData'
import { FilterBar, sortList, type Sort } from './FilterBar'
import { applyFilters, NO_FILTERS, priceOf, type Filters } from './filters'
import type { Open } from './Home'

const KEY = 'sm:recent-search'
const loadRecent = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е')

/** Search (step 7): real input, query kept in the URL (?q=), recent searches, hits, filters + sort on results. */
export function Search({ onBack, onOpen }: { onBack: () => void; onOpen: Open }) {
  const SM = useSM()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const setQ = (v: string) => setParams(v ? { q: v } : {}, { replace: true })
  const [recent, setRecent] = useState<string[]>(loadRecent)
  const [sort, setSort] = useState<Sort>('pop')
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)

  const remember = (v = q) => {
    const t = v.trim(); if (!t) return
    const next = [t, ...recent.filter(x => norm(x) !== norm(t))].slice(0, 6)
    setRecent(next); localStorage.setItem(KEY, JSON.stringify(next))
  }
  const clearRecent = () => { setRecent([]); localStorage.removeItem(KEY) }

  const all = allProducts()
  const words = norm(q).trim().split(/\s+/).filter(Boolean)
  const base = words.length ? all.filter(p => {
    const hay = norm([p.n.ru, p.n.kk, p.n.en, SM.brand(p.brand).name, SM.tx(SM.cat(p.cat)), p.barcode, p.code2].join(' '))
    return words.every(w => hay.includes(w))
  }) : []
  const list = sortList(applyFilters(base, filters), sort, priceOf)
  const hits = all.filter(p => p.hit).slice(0, 4)
  const popular = [L('Кола', 'Кола', 'Cola'), 'Ақ Қар', L('Чай', 'Шай', 'Tea'), 'Lay\'s', L('Мука', 'Ұн', 'Flour'), 'Fairy']

  return (
    <div className="min-h-full bg-white pb-6">
      <form onSubmit={e => { e.preventDefault(); remember() }} className="sticky top-0 z-20 bg-white pt-[50px]">
        <div className="flex items-center gap-1 py-1.5 pl-2 pr-4">
          <BackButton onClick={onBack} />
          <div className="flex h-11 flex-1 items-center gap-2 rounded-xl bg-canvas pl-3 pr-1 focus-within:ring-2 focus-within:ring-brand/70">
            <Icon name="search" size={18} className="shrink-0 text-muted" />
            <input autoFocus type="search" enterKeyHint="search" value={q} onChange={e => setQ(e.target.value)}
              placeholder={L('Название, бренд или штрихкод', 'Атауы, бренді немесе штрихкоды', 'Name, brand or barcode')}
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden" />
            {q
              ? <button type="button" onClick={() => setQ('')} aria-label={L('Очистить', 'Тазалау', 'Clear')}
                  className="grid size-9 place-items-center text-muted"><span className="grid size-[18px] place-items-center rounded-full bg-[#B5B7BC] text-white"><Icon name="x" size={11} stroke={3} /></span></button>
              : <button type="button" onClick={() => onOpen('scan')} aria-label={L('Сканер штрихкодов', 'Штрихкод сканері', 'Barcode scanner')}
                  className="grid size-9 place-items-center rounded-lg text-ink hover:bg-white"><Icon name="barcode" size={20} /></button>}
          </div>
        </div>
      </form>

      {!words.length ? (
        <>
          {recent.length > 0 && (
            <section className="pt-3">
              <div className="flex items-center justify-between px-4 pb-1">
                <h3 className="text-[17px] font-semibold">{L('Недавние', 'Соңғылары', 'Recent')}</h3>
                <button type="button" onClick={clearRecent} className="text-[14px] font-medium text-brand">{L('Очистить', 'Тазалау', 'Clear')}</button>
              </div>
              {recent.map(r => (
                <button key={r} type="button" onClick={() => setQ(r)} className="flex h-11 w-full items-center gap-3 px-4 text-left text-[15px] hover:bg-canvas">
                  <Icon name="clock" size={18} className="text-muted" /><span className="flex-1 truncate">{r}</span>
                  <Icon name="arrow-r" size={16} className="-rotate-45 text-[#B5B7BC]" />
                </button>
              ))}
            </section>
          )}
          <section className="px-4 pt-4">
            <h3 className="pb-2.5 text-[17px] font-semibold">{L('Часто ищут', 'Жиі іздейді', 'Popular searches')}</h3>
            <div className="flex flex-wrap gap-2">
              {popular.map(t => <button key={t} type="button" onClick={() => { setQ(t); remember(t) }}
                className="h-9 rounded-full bg-canvas px-3.5 text-[14px] font-medium hover:bg-line">{t}</button>)}
            </div>
          </section>
          <section className="pt-6">
            <h3 className="px-4 pb-3 text-[17px] font-semibold">{L('Хиты недели', 'Апта хиттері', 'Top this week')}</h3>
            <div className="grid grid-cols-2 gap-3 px-4">
              {hits.map(p => <ProductCard key={p.id} p={p} onOpen={() => onOpen('product', p.id)} />)}
            </div>
          </section>
        </>
      ) : base.length ? (
        <>
          <FilterBar base={base} count={list.length} filters={filters} onFilters={setFilters} sort={sort} onSort={setSort} showCats />
          <div className="grid grid-cols-2 gap-3 px-4">
            {list.map(p => <ProductCard key={p.id} p={p} onOpen={() => { remember(); onOpen('product', p.id) }} />)}
          </div>
          {!list.length && <EmptyState title={L('Под фильтры ничего не подходит', 'Сүзгілерге сәйкес тауар жоқ', 'Nothing matches the filters')} text={L('Измените или сбросьте фильтры', 'Сүзгілерді өзгертіңіз немесе тастаңыз', 'Change or reset the filters')} />}
        </>
      ) : (
        <EmptyState bottom={TAB_H}
          title={L('Ничего не нашли', 'Ештеңе табылмады', 'Nothing found')}
          text={L(`По запросу «${q}» товаров нет. ИИ-помощник подберёт замену.`, `«${q}» бойынша тауар жоқ. ЖИ-көмекші балама табады.`, `No products for “${q}”. The AI assistant can suggest a substitute.`)}
          actions={<Button variant="outline" onClick={() => onOpen('ai')}><Icon name="sparkle" size={18} />{L('Спросить ИИ-помощника', 'ЖИ-көмекшіден сұрау', 'Ask the AI assistant')}</Button>} />
      )}
    </div>
  )
}
