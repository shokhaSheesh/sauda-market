import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { unitN } from '../../shop/units'
import { ProductThumb } from '../../../ui/ProductThumb'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { ExcelList } from '../ui/Excel'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { curWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { stock, zones, type Stock as Row } from './stockData'

const small = 'block text-[13px] text-muted'


/** /admin/stock — what lies in the warehouse and for whom. */
export function Stock() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), have = get('have')
  const rows = stock(curWh()).filter(r => (!q || [SM.pname(r.p), r.p.barcode, r.cell].some(x => x.toLowerCase().includes(q)))
    && (!get('zone') || r.cell[0] === get('zone')) && (!get('producer') || r.p.factory === get('producer'))
    && (!have || (have === 'yes' ? r.hand > 0 : have === 'free' ? r.free > 0 : have === 'lack' ? r.free < 0 : r.hand <= 0)))
  const open = (r: Row) => `/admin/stock/${r.p.id}?wh=${r.wh}`
  const columns: Column<Row>[] = [
    { id: 'product', title: L('Товар', 'Тауар', 'Product'), sort: r => SM.pname(r.p), cell: r => (
      <span className="flex items-center gap-3"><ProductThumb p={r.p} /><span><Link to={open(r)} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{SM.pname(r.p)}</Link><span className={small}>{r.p.barcode}</span></span></span>) },
    ...whColumn<Row>(r => r.wh),
    { id: 'cell', title: L('Ячейка', 'Ұяшық', 'Cell'), sort: r => r.cell, cell: r => <span className="whitespace-nowrap">{r.cell || '—'}</span> },
    { id: 'hand', title: L('На складе', 'Қоймада', 'In warehouse'), right: true, sort: r => r.hand, cell: r => r.hand ? <b className="font-semibold">{unitN(r.p.unit, r.hand)}</b> : <span className="text-muted">0</span> },
    { id: 'need', title: L('Для заказов', 'Тапсырыстарға', 'For orders'), right: true, sort: r => r.need, cell: r => r.need ? SM.num(r.need) : <span className="text-muted">0</span> },
    { id: 'free', title: L('Свободно', 'Бос', 'Free'), right: true, sort: r => r.free, cell: r => r.free < 0 ? <span className="font-medium text-[#D92D20]">{L('не хватает', 'жетіспейді', 'short by')} {SM.num(-r.free)}</span> : r.free ? SM.num(r.free) : <span className="text-muted">0</span> },
    { id: 'exp', title: L('Ближайший срок', 'Жақын мерзім', 'Best before'), sort: r => r.exp || '9', cell: r => r.exp ? <span className={`whitespace-nowrap ${r.exp <= SM.addDays(SM.TODAY, 7) ? 'font-medium text-[#D92D20]' : ''}`}>{SM.date(r.exp, true)}</span> : <span className="text-muted">—</span> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Остатки', 'Қалдықтар', 'Stock')} actions={<ExcelList name={L('Остатки', 'Қалдықтар', 'Stock')} rows={rows} columns={columns} cols={[
        [L('Товар', 'Тауар', 'Product'), r => SM.pname(r.p)], [L('Штрихкод', 'Штрихкод', 'Barcode'), r => r.p.barcode], [L('Производитель', 'Өндіруші', 'Producer'), r => SM.nm(SM.fac(r.p.factory).name)],
        ...whCols<Row>(r => r.wh), [L('Ячейка', 'Ұяшық', 'Cell'), r => r.cell], [L('Единица', 'Бірлігі', 'Unit'), r => SM.unit(r.p.unit)], [L('На складе', 'Қоймада', 'In warehouse'), r => r.hand], [L('Для заказов', 'Тапсырыстарға', 'For orders'), r => r.need],
        [L('Свободно', 'Бос', 'Free'), r => Math.max(0, r.free)], [L('Не хватает', 'Жетіспейді', 'Short'), r => Math.max(0, -r.free)], [L('Ближайший срок', 'Жақын мерзім', 'Best before'), r => r.exp]]} />} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Товар, штрихкод, ячейка', 'Тауар, штрихкод, ұяшық', 'Product, barcode, cell')} />
        <WhFilter />
        <FilterSelect label={L('Наличие', 'Бар-жоғы', 'Availability')} value={have} onPick={v => set({ have: v })} options={[
          ['yes', L('Есть на складе', 'Қоймада бар', 'In warehouse')], ['free', L('Есть свободные', 'Бос тауар бар', 'Has free packs')],
          ['lack', L('Не хватает', 'Жетіспейді', 'Short')], ['no', L('Нет на складе', 'Қоймада жоқ', 'Not in warehouse')]]} />
        <FilterSelect label={L('Зона', 'Аймақ', 'Zone')} value={get('zone')} options={zones()} onPick={v => set({ zone: v })} />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={get('producer')} options={SM.D.factories.map((x: any): [string, string] => [x.id, SM.nm(x.name)])} onPick={v => set({ producer: v })} />
        <ClearFilters keys={['q', 'have', 'zone', 'producer']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => `${r.wh}/${r.p.id}`} to={open} empty={L('Товаров не найдено', 'Тауар табылмады', 'No products found')} />
    </div>
  )
}
