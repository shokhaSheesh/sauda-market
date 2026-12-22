import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { ProductThumb } from '../../../ui/ProductThumb'
import { whyText } from '../../agent/courierData'
import { unitN } from '../../shop/units'
import { courierById, couriers } from '../delivery/deliveryData'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { ITEM, retItems, whOfRet, type ItemState, type RetItem } from './returnData'
import { ReturnTabs } from './Returns'

/** /admin/returns/items — every returned product and where it is now. */
export function ReturnItems() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to')
  const client = (x: RetItem): string => SM.nm(SM.shop(SM.order(x.l.o).shop).name), courier = (x: RetItem): string => SM.nm(courierById(x.row.r.by)?.name ?? '')
  const p = (x: RetItem) => SM.prod(x.l.pid), when = (x: RetItem) => (x.row.r.tm ? `${x.row.r.date}T${x.row.r.tm}` : ''), lack = (x: RetItem) => (x.row.st === 'done' ? x.l.n - x.got : 0)
  const rows = retItems().filter(x => inWh(whOfRet(x.row.r)) && (!get('status') || x.st === get('status')) && (!get('courier') || x.row.r.by === get('courier')) && (!from || (!!when(x) && when(x) >= from && when(x) <= to))
    && (!q || [SM.pname(p(x)), p(x).barcode, x.l.o, client(x), x.row.r.id].some(t => t.toLowerCase().includes(q))))
  const small = 'block text-[13px] text-muted'
  const columns: Column<RetItem>[] = [
    { id: 'product', title: L('Товар', 'Тауар', 'Product'), sort: x => SM.pname(p(x)), cell: x => <span className="flex items-center gap-3"><ProductThumb p={p(x)} /><span>{SM.pname(p(x))}<span className={small}>{p(x).barcode}</span></span></span> },
    { id: 'order', title: L('Заказ', 'Тапсырыс', 'Order'), sort: x => x.l.o, cell: x => <><Link to={`/admin/orders/${x.l.o}`} onClick={e => e.stopPropagation()} className="whitespace-nowrap font-medium hover:text-brand">{x.l.o}</Link><span className={small}>{client(x)}</span></> },
    { id: 'why', title: L('Причина', 'Себебі', 'Reason'), cell: x => whyText(x.l.why) },
    ...whColumn<RetItem>(x => whOfRet(x.row.r)),
    { id: 'n', title: L('Вернули', 'Қайтарылды', 'Returned'), right: true, sort: x => x.l.n, cell: x => unitN(p(x).unit, x.l.n) },
    { id: 'date', title: L('Сдан на склад', 'Қоймаға тапсырылды', 'Handed in'), sort: when, cell: x => <>{x.row.r.tm ? <span className="whitespace-nowrap">{SM.date(x.row.r.date)}, {x.row.r.tm}</span> : <span className="text-muted">—</span>}<span className={small}>{courier(x)}</span></> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: x => x.st, cell: x => <><span className={`whitespace-nowrap font-medium ${ITEM[x.st].cls}`}>{ITEM[x.st].t()}</span>{lack(x) > 0 && x.got > 0 && <span className="block text-[13px] text-[#D92D20]">{L('не хватает', 'жетіспейді', 'short by')} {lack(x)}</span>}</> },
  ]
  const title = L('Возвращённые товары', 'Қайтарылған тауарлар', 'Returned products')
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Возвраты', 'Қайтарулар', 'Returns')} actions={<ExcelList name={title} rows={rows} columns={columns} cols={[
        [L('Товар', 'Тауар', 'Product'), x => SM.pname(p(x))], [L('Штрихкод', 'Штрихкод', 'Barcode'), x => p(x).barcode], [L('Заказ', 'Тапсырыс', 'Order'), x => x.l.o], [L('Клиент', 'Клиент', 'Client'), client], [L('Причина', 'Себебі', 'Reason'), x => whyText(x.l.why)],
        [L('Вернули', 'Қайтарылды', 'Returned'), x => x.l.n], [L('Принято', 'Қабылданды', 'Received'), x => (x.row.st === 'done' ? x.got : '')], [L('Доставщик', 'Курьер', 'Courier'), courier], ...whCols<RetItem>(x => whOfRet(x.row.r)), [L('Возврат', 'Қайтару', 'Return'), x => x.row.r.id],
        [L('Сдан на склад', 'Қоймаға тапсырылды', 'Handed in'), when], [L('Статус', 'Күйі', 'Status'), x => ITEM[x.st].t()]]} />} />
      <ReturnTabs value="items" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Товар, штрихкод, заказ', 'Тауар, штрихкод, тапсырыс', 'Product, barcode, order')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={(Object.keys(ITEM) as ItemState[]).map((s): [string, string] => [s, ITEM[s].t()])} onPick={v => set({ status: v })} />
        <FilterSelect label={L('Доставщик', 'Курьер', 'Courier')} value={get('courier')} options={couriers().map((c): [string, string] => [c.id, SM.nm(c.name)])} onPick={v => set({ courier: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'status', 'courier']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={x => x.key} to={x => `/admin/returns/${x.row.key}`} empty={L('Возвратов нет', 'Қайтару жоқ', 'No returns')} />
    </div>
  )
}
