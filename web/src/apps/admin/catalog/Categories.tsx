import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { can, canEdit, canSee } from '../access'
import { zones } from '../stock/stockData'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { brands, cats, moveCat, producers, productsOf, type Brand, type Cat } from './catalogData'
import { BrandDialog, CatDialog } from './dialogs'

const seen = (off?: boolean) => (off ? L('Скрыт', 'Жасырын', 'Hidden') : L('Виден клиентам', 'Клиенттерге көрінеді', 'Visible to clients'))
const State = ({ off }: { off?: boolean }) => <span className={`font-medium ${off ? 'text-muted' : 'text-[#16803C]'}`}>{seen(off)}</span>
const Count = ({ n, to }: { n: number; to: string }) => (n ? <Link to={to} onClick={e => e.stopPropagation()} className="text-brand hover:underline">{n}</Link> : <span className="text-muted">0</span>)
const statusOptions = (): [string, string][] => [['on', seen()], ['off', seen(true)]]

function CatTabs({ value }: { value: 'cats' | 'brands' }) {
  const nav = useNavigate()
  return <Tabs value={value} onPick={id => nav(id === 'cats' ? '/admin/categories' : '/admin/categories/brands', { replace: true })}
    items={[{ id: 'cats', label: L('Категории', 'Санаттар', 'Categories'), n: cats().length }, { id: 'brands', label: L('Бренды', 'Брендтер', 'Brands'), n: brands().length }]} />
}

/** /admin/categories — in the order the client sees them. */
export function Categories() {
  const SM = useSM()
  const { get, set } = useQuery(), edit = canEdit('categories'), [open, setOpen] = useState<Cat | 'new' | null>(null)
  const q = get('q').trim().toLowerCase(), all = cats(), zone = (c: Cat) => zones().find(z => z[0] === c.zone)?.[1] ?? ''
  const rows = all.filter(c => (!q || [c.ru, c.kk, c.en].some(t => t.toLowerCase().includes(q))) && (!get('status') || !!c.off === (get('status') === 'off')))
  const whole = rows.length === all.length && !get('sort'), arrow = 'grid size-8 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink disabled:opacity-30'
  const step = (c: Cat, by: 1 | -1) => { moveCat(c.id, by); savedToast() }
  const columns: Column<Cat>[] = [
    { id: 'name', title: L('Категория', 'Санат', 'Category'), sort: c => SM.tx(c), cell: c => {
      const src = SM.photo(c.photo) ?? productsOf('cat', c.id).map(p => SM.photosOf(p)[0]).find(Boolean)
      return <div className="flex items-center gap-3"><span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#F6F7F9] text-muted">{src ? <img src={src} alt="" className="size-9 object-contain mix-blend-multiply" /> : <Icon name={c.ic} size={20} />}</span><span className="font-semibold">{SM.tx(c)}</span></div>
    } },
    { id: 'products', title: L('Товары', 'Тауарлар', 'Products'), sort: c => productsOf('cat', c.id).length, cell: c => <Count n={productsOf('cat', c.id).length} to={`/admin/products?cat=${c.id}`} /> },
    { id: 'zone', title: L('Зона склада', 'Қойма аймағы', 'Warehouse zone'), sort: zone, cell: zone },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: c => Number(!!c.off), cell: c => <State off={c.off} /> },
    ...(edit && whole ? [{ id: 'order', title: L('Порядок', 'Реті', 'Order'), right: true, cell: (c: Cat) => (
      <span className="inline-flex" onClick={e => e.stopPropagation()}>
        <button type="button" className={arrow} disabled={all[0].id === c.id} onClick={() => step(c, -1)} aria-label={`${L('Выше', 'Жоғары', 'Up')}: ${SM.tx(c)}`}><Icon name="chev-u" size={17} /></button>
        <button type="button" className={arrow} disabled={all.at(-1)!.id === c.id} onClick={() => step(c, 1)} aria-label={`${L('Ниже', 'Төмен', 'Down')}: ${SM.tx(c)}`}><Icon name="chev-d" size={17} /></button>
      </span>) }] : []),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Категории и бренды', 'Санаттар мен брендтер', 'Categories and brands')} actions={<>
        <ExcelList name={L('Категории', 'Санаттар', 'Categories')} rows={rows} columns={columns} cols={[[L('Категория', 'Санат', 'Category'), c => SM.tx(c)], [L('Товары', 'Тауарлар', 'Products'), c => productsOf('cat', c.id).length], [L('Зона склада', 'Қойма аймағы', 'Warehouse zone'), zone], [L('Статус', 'Күйі', 'Status'), c => seen(c.off)]]} />
        {can('categories', 'create') && <Btn look="primary" onClick={() => setOpen('new')}>{L('Добавить категорию', 'Санат қосу', 'Add a category')}</Btn>}
      </>} />
      <CatTabs value="cats" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название', 'Атауы', 'Name')} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={statusOptions()} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={c => c.id} onRow={edit || can('categories', 'delete') ? setOpen : undefined} empty={L('Категорий не найдено', 'Санат табылмады', 'No categories found')} />
      {open && <CatDialog c={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
    </div>
  )
}

/** /admin/categories/brands — a brand belongs to one producer: its products are ordered there. */
export function Brands() {
  const SM = useSM()
  const { get, set } = useQuery(), edit = canEdit('categories'), [open, setOpen] = useState<Brand | 'new' | null>(null)
  const q = get('q').trim().toLowerCase(), fac = (b: Brand): string => SM.nm(SM.fac(b.dist).name)
  const rows = brands().filter(b => (!q || b.name.toLowerCase().includes(q)) && (!get('producer') || b.dist === get('producer')) && (!get('status') || !!b.off === (get('status') === 'off')))
  const columns: Column<Brand>[] = [
    { id: 'name', title: L('Бренд', 'Бренд', 'Brand'), sort: b => b.name, cell: b => <span className="font-semibold">{b.name}</span> },
    { id: 'producer', title: L('Производитель', 'Өндіруші', 'Producer'), sort: fac, cell: b => (canSee('producers') ? <Link to={`/admin/producers/${b.dist}`} onClick={e => e.stopPropagation()} className="hover:text-brand">{fac(b)}</Link> : fac(b)) },
    { id: 'products', title: L('Товары', 'Тауарлар', 'Products'), sort: b => productsOf('brand', b.id).length, cell: b => <Count n={productsOf('brand', b.id).length} to={`/admin/products?brand=${b.id}`} /> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: b => Number(!!b.off), cell: b => <State off={b.off} /> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Категории и бренды', 'Санаттар мен брендтер', 'Categories and brands')} actions={<>
        <ExcelList name={L('Бренды', 'Брендтер', 'Brands')} rows={rows} columns={columns} cols={[[L('Бренд', 'Бренд', 'Brand'), b => b.name], [L('Производитель', 'Өндіруші', 'Producer'), fac], [L('Товары', 'Тауарлар', 'Products'), b => productsOf('brand', b.id).length], [L('Статус', 'Күйі', 'Status'), b => seen(b.off)]]} />
        {can('categories', 'create') && <Btn look="primary" onClick={() => setOpen('new')}>{L('Добавить бренд', 'Бренд қосу', 'Add a brand')}</Btn>}
      </>} />
      <CatTabs value="brands" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название', 'Атауы', 'Name')} />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={get('producer')} options={producers().map((f): [string, string] => [f.id, SM.nm(f.name)])} onPick={v => set({ producer: v })} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={statusOptions()} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'producer', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={b => b.id} onRow={edit || can('categories', 'delete') ? setOpen : undefined} empty={L('Брендов не найдено', 'Бренд табылмады', 'No brands found')} />
      {open && <BrandDialog b={open === 'new' ? undefined : open} onClose={() => setOpen(null)} />}
    </div>
  )
}
