import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { ProductThumb } from '../../../ui/ProductThumb'
import { can } from '../access'
import { ExcelBtn } from '../ui/Excel'
import { AmountFilter, ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { sortRows, Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { brands, cardRows, cats, hiddenText, priceRange, producers, SALE, skuState, type CardRow, type SaleState } from './catalogData'
import { productsDoc } from './importData'
import { variantsN } from './Variants'

const none = <span className="text-muted">—</span>
const FILTERS = ['cat', 'brand', 'producer', 'min', 'max', 'photo']

/** /admin/products — one row for a card; its variations open under it. The filters look at every variation. */
export function Products() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate(), add = can('products', 'create')
  const [flip, setFlip] = useState<Record<string, boolean>>({})
  const q = get('q').trim().toLowerCase(), st = get('status') as SaleState | '', digits = /^\d{3,}$/.test(q)
  const fits = (p: any) => (!get('cat') || p.cat === get('cat')) && (!get('brand') || p.brand === get('brand')) && (!get('producer') || p.factory === get('producer')) && (!get('photo') || !!SM.photosOf(p).length === (get('photo') === 'yes'))
    && (!get('min') || p.offers[0].price >= +get('min')) && (!get('max') || p.offers[0].price <= +get('max'))
  const finds = (r: CardRow, p: any) => !q || (digits ? p.barcode.includes(q) || p.code2.includes(q) : false) || [r.many ? r.n : p.n, p.n].some(n => [n.ru, n.kk, n.en].some((t: string) => t.toLowerCase().includes(q)))
  const found = cardRows().map(r => ({ ...r, all: r.skus.length, skus: r.skus.filter(p => fits(p) && finds(r, p)) }))
  const rows = found.map(r => ({ ...r, skus: r.skus.filter(p => !st || skuState(p) === st) })).filter(r => r.skus.length)
  type R = typeof rows[number]
  const count = (s: SaleState | '') => found.filter(r => r.skus.some(p => !s || skuState(p) === s)).length
  const isOpen = (r: R) => r.many && (flip[r.id] ?? (r.skus.length < r.all))   // opens by itself when only some variations fit
  const packs = (l: any[]) => l.reduce((t, p) => t + (SM.stk(p.id) as number), 0)
  const status = (s: SaleState, sub = '') => <span className={`font-medium ${SALE[s].cls}`}>{SALE[s].t()}{sub && <span className="block text-[13px] font-normal text-muted">{sub}</span>}</span>
  const part = (r: R) => { const n = r.skus.filter(p => skuState(p) !== 'sale').length; return r.many && r.st === 'sale' && !st && n ? L(`${n} не продаётся`, `${n} сатылмайды`, `${n} not on sale`) : r.st === 'hidden' ? hiddenText(r.p) : '' }
  const columns: Column<R>[] = [
    { id: 'name', title: L('Товар', 'Тауар', 'Product'), sort: r => SM.tx(r.n), cell: r => (
      <div className="flex items-center gap-3">
        <ProductThumb p={r.skus[0]} />
        <div className="min-w-0">
          <Link to={`/admin/products/${r.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{SM.tx(r.n)}</Link>
          {r.many
            ? <button type="button" aria-expanded={isOpen(r)} onClick={e => { e.stopPropagation(); setFlip({ ...flip, [r.id]: !isOpen(r) }) }} className="flex items-center gap-1 text-[13px] font-medium text-brand hover:underline">{variantsN(r.all)}<Icon name="chev-d" size={13} className={isOpen(r) ? 'rotate-180' : ''} /></button>
            : <span className="block text-[13px] tabular-nums text-muted">{r.p.barcode}</span>}
        </div>
      </div>) },
    { id: 'cat', title: L('Категория', 'Санат', 'Category'), sort: r => SM.tx(SM.cat(r.p.cat)), cell: r => SM.tx(SM.cat(r.p.cat)) },
    { id: 'brand', title: L('Бренд', 'Бренд', 'Brand'), sort: r => SM.brand(r.p.brand).name, cell: r => <>{SM.brand(r.p.brand).name}<span className="block text-[13px] text-muted">{SM.nm(SM.fac(r.p.factory).name)}</span></> },
    { id: 'price', title: L('Цена за уп.', 'Қаптама бағасы', 'Price per pack'), right: true, sort: r => Math.min(...r.skus.map(p => p.offers[0].price)), cell: r => priceRange(r.skus) },
    { id: 'stock', title: L('Остаток у завода, уп.', 'Зауыттағы қалдық, қап.', 'At the factory, packs'), right: true, sort: r => packs(r.skus), cell: r => SM.num(packs(r.skus)) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: r => status(st || r.st, part(r)) },
  ]
  const names = (l: { id: string; name: string }[]) => l.map((x): [string, string] => [x.id, SM.nm(x.name)])
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Товары', 'Тауарлар', 'Products')} actions={<>
        <ExcelBtn disabled={!rows.length} doc={() => productsDoc(L('Товары', 'Тауарлар', 'Products'), sortRows(rows, columns, get('sort')).flatMap(r => r.skus))} />
        {add && can('products', 'edit') && <Btn onClick={() => nav('/admin/products/import')}><Icon name="upload" size={17} />{L('Загрузить из Excel', 'Excel-ден жүктеу', 'Load from Excel')}</Btn>}
        {add && <Btn look="primary" onClick={() => nav('/admin/products/new')}>{L('Добавить товар', 'Тауар қосу', 'Add a product')}</Btn>}
      </>} />
      <Tabs value={st} onPick={s => set({ status: s })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: count('') }, ...(['sale', 'none', 'hidden'] as const).map(s => ({ id: s, label: SALE[s].t(), n: count(s) }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название или штрихкод', 'Атауы немесе штрихкоды', 'Name or barcode')} />
        <FilterSelect label={L('Категория', 'Санат', 'Category')} value={get('cat')} options={cats().map((c): [string, string] => [c.id, SM.tx(c)])} onPick={v => set({ cat: v })} />
        <FilterSelect label={L('Бренд', 'Бренд', 'Brand')} value={get('brand')} options={names(brands())} onPick={v => set({ brand: v })} />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={get('producer')} options={names(producers())} onPick={v => set({ producer: v })} />
        <AmountFilter name={L('Цена', 'Бағасы', 'Price')} min={get('min')} max={get('max')} onChange={(min, max) => set({ min, max })} />
        <FilterSelect label={L('Фото', 'Фото', 'Photos')} value={get('photo')} options={[['yes', L('Есть фото', 'Фотосы бар', 'Has photos')], ['no', L('Без фото', 'Фотосыз', 'No photos')]]} onPick={v => set({ photo: v })} />
        <ClearFilters keys={['q', ...FILTERS]} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => r.id} to={r => `/admin/products/${r.id}`} empty={L('Товаров не найдено', 'Тауар табылмады', 'No products found')}
        below={r => isOpen(r) && r.skus.map(p => (
          <tr key={p.id} onClick={() => nav(`/admin/products/${r.id}`)} className="cursor-pointer border-b border-line bg-[#FAFBFC] last:border-b-0 hover:bg-[#F4F6F9] [&>td]:px-3 [&>td]:py-2 [&>td]:align-top">
            <td className="!pl-14"><div className="flex items-center gap-3"><ProductThumb p={p} /><div>{SM.pname(p)}<span className="block text-[13px] tabular-nums text-muted">{p.barcode}</span></div></div></td>
            <td /><td className="text-muted">{SM.tx(p.pack)}</td>
            <td className="whitespace-nowrap text-right tabular-nums">{SM.money(p.offers[0].price)}</td><td className="text-right tabular-nums">{SM.num(SM.stk(p.id)) || none}</td>
            <td className="!pr-5">{status(skuState(p), hiddenText(p))}</td>
          </tr>
        ))} />
    </div>
  )
}
