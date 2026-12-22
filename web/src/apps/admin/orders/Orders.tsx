import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirOptions } from '../../../sm/directories'
import { ownerName, ownerOf } from '../../agent/clientData'
import { linesWord } from '../../shop/order'
import { orderArea, streetOf, toOf, whOf } from '../../shop/orderPoint'
import { ClearFilters, PeriodFilter, FilterSelect, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { ExcelList, excelColumn } from '../ui/Excel'
import { orderDoc } from '../exports'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { goods, payable, STATUS_CLS, STATUSES, vanOf } from './orderData'

const FILTERS = ['q', 'from', 'to', 'district', 'pay', 'producer', 'agent']

/** /admin/orders — every order, newest first. */
export function Orders() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to'), status = get('status')
  const shopOf = (o: any) => SM.shop(o.shop)

  const found: any[] = SM.orders().filter((o: any) => {
    const s = shopOf(o)
    return (!q || [o.id, s.name, SM.nm(s.name), s.bin, s.phone, s.phone.replace(/\D/g, '')].some((x: string) => x.toLowerCase().includes(q)))
      && (!from || (`${o.date}T${o.time}` >= from && `${o.date}T${o.time}` <= to))
      && inWh(whOf(o)) && (!get('district') || orderArea(o) === get('district'))
      && (!get('pay') || o.pay === get('pay'))
      && (!get('producer') || SM.facsOf(o).includes(get('producer')))
      && (!get('agent') || ownerOf(o.shop) === get('agent'))
  }).sort((a: any, b: any) => (b.date + b.time).localeCompare(a.date + a.time))
  const rows = status ? found.filter(o => o.status === status) : found
  const pays = [...new Set<string>(SM.orders().map((o: any) => o.pay))].map((p): [string, string] => [p, SM.tx(SM.D.pays[p])])
  const names = (list: any[]) => list.map((x): [string, string] => [x.id, SM.nm(x.name)])

  const small = 'block text-[13px] text-muted'
  const columns: Column<any>[] = [
    { id: 'date', title: L('Заказ', 'Тапсырыс', 'Order'), sort: o => o.date + o.time, cell: o => (
      <span className="whitespace-nowrap"><Link to={`/admin/orders/${o.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{o.id}</Link><span className={small}>{SM.date(o.date)}, {o.time}</span></span>) },
    { id: 'client', title: L('Клиент', 'Клиент', 'Client'), sort: o => SM.nm(shopOf(o).name), cell: o => SM.nm(shopOf(o).name) },
    { id: 'to', title: L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), sort: o => dirLabel('districts', orderArea(o)), cell: o => <>{streetOf(toOf(o))}<span className={small}>{dirLabel('districts', orderArea(o))}</span></> },
    { id: 'sum', title: L('Сумма', 'Сомасы', 'Total'), right: true, sort: payable, cell: o => <><b className="font-semibold">{SM.money(payable(o))}</b><span className={small}>{goods(o).length} {linesWord(goods(o).length)}</span></> },
    ...whColumn<any>(whOf),
    { id: 'pay', title: L('Оплата', 'Төлем', 'Payment'), cell: o => SM.tx(SM.D.pays[o.pay]) },
    { id: 'src', title: L('Источник', 'Дереккөз', 'Source'), cell: o => SM.tx(SM.D.sources[o.src]) },
    { id: 'van', title: L('Машина', 'Көлік', 'Van'), cell: o => { const v = vanOf(o); return v ? <span className="whitespace-nowrap">{v.plate}<span className={small}>{L('ячейка', 'ұяшық', 'cell')} {v.cell}</span></span> : <span className="text-muted">—</span> } },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: o => <span className={`whitespace-nowrap font-medium ${STATUS_CLS[o.status]}`}>{SM.status(o.status)}</span> },
    excelColumn(orderDoc),
  ]

  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Заказы', 'Тапсырыстар', 'Orders')} actions={<ExcelList name={L('Заказы', 'Тапсырыстар', 'Orders')} rows={rows} columns={columns} cols={[
        [L('Заказ', 'Тапсырыс', 'Order'), o => o.id], [L('Дата', 'Күні', 'Date'), o => `${o.date}T${o.time}`],
        [L('Клиент', 'Клиент', 'Client'), o => SM.nm(shopOf(o).name)], [L('БИН', 'БСН', 'BIN'), o => shopOf(o).bin], [L('Телефон', 'Телефон', 'Phone'), o => shopOf(o).phone],
        [L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), o => streetOf(toOf(o))], [L('Район', 'Аудан', 'District'), o => dirLabel('districts', orderArea(o))],
        [L('Товаров', 'Тауар', 'Items'), o => goods(o).length], [L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), payable], [L('Оплата', 'Төлем', 'Payment'), o => SM.tx(SM.D.pays[o.pay])],
        ...whCols<any>(whOf), [L('Источник', 'Дереккөз', 'Source'), o => SM.tx(SM.D.sources[o.src])], [L('Агент', 'Агент', 'Agent'), o => ownerName(o.shop)],
        [L('Машина', 'Көлік', 'Van'), o => vanOf(o)?.plate], [L('Ячейка', 'Ұяшық', 'Cell'), o => vanOf(o)?.cell], [L('Статус', 'Күйі', 'Status'), o => SM.status(o.status)]]} />} />
      <Tabs value={status} onPick={s => set({ status: s })} items={['', ...STATUSES].map(s => ({ id: s, label: s ? SM.status(s) : L('Все', 'Барлығы', 'All'), n: s ? found.filter(o => o.status === s).length : found.length }))} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер, клиент, БИН, телефон', 'Нөмір, клиент, БСН, телефон', 'Number, client, BIN, phone')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Район', 'Аудан', 'District')} value={get('district')} options={dirOptions('districts')} onPick={v => set({ district: v })} />
        <FilterSelect label={L('Оплата', 'Төлем', 'Payment')} value={get('pay')} options={pays} onPick={v => set({ pay: v })} />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={get('producer')} options={names(SM.D.factories)} onPick={v => set({ producer: v })} />
        <FilterSelect label={L('Агент', 'Агент', 'Agent')} value={get('agent')} options={names(SM.agents())} onPick={v => set({ agent: v })} />
        <ClearFilters keys={FILTERS} />
      </div>
      <Table rows={rows} columns={columns} rowKey={o => o.id} to={o => `/admin/orders/${o.id}`} empty={L('Заказов не найдено', 'Тапсырыс табылмады', 'No orders found')} />
    </div>
  )
}
