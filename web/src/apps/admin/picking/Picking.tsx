import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirOptions } from '../../../sm/directories'
import { linesWord } from '../../shop/order'
import { orderArea, streetOf, toOf, whOf } from '../../shop/orderPoint'
import { roleName } from '../access'
import { payable, vanOf } from '../orders/orderData'
import { allPOs } from '../supply/supplyData'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { ExcelList, excelColumn } from '../ui/Excel'
import { pickDoc } from '../exports'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { PICK, pickState, type PickState } from './pickData'
import { needOf, pickOf } from './pickState'

type Row = { o: any; st: PickState }
const STATES: PickState[] = ['ready', 'work', 'done', 'wait']
const total = (r: Record<string, number> = {}) => Object.values(r).reduce((t, n) => t + n, 0)

/** /admin/picking — confirmed orders until they leave the warehouse. */
export function Picking() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to'), tab = get('status')
  const name = (o: any): string => SM.nm(SM.shop(o.shop).name), rank: Record<PickState, number> = { work: 0, ready: 1, done: 2, wait: 3 }
  const pos = allPOs()
  const found = SM.orders().flatMap((o: any): Row[] => { const st = pickState(o, pos); return st ? [{ o, st }] : [] })
    .filter(({ o }: Row) => inWh(whOf(o)) && (!q || [o.id, name(o)].some((x: string) => x.toLowerCase().includes(q))) && (!get('district') || orderArea(o) === get('district'))
      && (!from || (`${o.date}T${o.time}` >= from && `${o.date}T${o.time}` <= to)))
    .sort((a: Row, b: Row) => rank[a.st] - rank[b.st] || (a.o.date + a.o.time).localeCompare(b.o.date + b.o.time)) as Row[]
  const small = 'block text-[13px] text-muted'
  const columns: Column<Row>[] = [
    { id: 'date', title: L('Заказ', 'Тапсырыс', 'Order'), sort: r => r.o.date + r.o.time, cell: ({ o }) => <span className="whitespace-nowrap"><Link to={`/admin/picking/${o.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{o.id}</Link><span className={small}>{SM.date(o.date)}, {o.time}</span></span> },
    { id: 'client', title: L('Клиент', 'Клиент', 'Client'), sort: r => name(r.o), cell: r => name(r.o) },
    { id: 'to', title: L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), sort: r => dirLabel('districts', orderArea(r.o)), cell: ({ o }) => <>{streetOf(toOf(o))}<span className={small}>{dirLabel('districts', orderArea(o))}</span></> },
    ...whColumn<Row>(r => whOf(r.o)),
    { id: 'sum', title: L('Сумма', 'Сомасы', 'Total'), right: true, sort: r => payable(r.o), cell: ({ o }) => { const n = Object.keys(needOf(o)).length; return <><b className="font-semibold">{SM.money(payable(o))}</b><span className={small}>{n} {linesWord(n)}</span></> } },
    { id: 'got', title: L('Собрано', 'Жиналды', 'Picked'), right: true, cell: ({ o, st }) => `${st === 'work' || st === 'done' ? SM.num(total(pickOf(o.id)?.got)) : 0} ${L('из', '/', 'of')} ${SM.num(total(needOf(o)))}` },
    { id: 'by', title: L('Сборщик', 'Жинаушы', 'Picker'), cell: ({ o, st }) => { const p = st === 'work' || st === 'done' ? pickOf(o.id) : undefined; return p ? <span className="whitespace-nowrap">{roleName(p.by)}<span className={small}>{SM.date(p.date)}, {p.done ?? p.start}</span></span> : <span className="text-muted">—</span> } },
    { id: 'van', title: L('Машина', 'Көлік', 'Van'), cell: ({ o }) => { const v = vanOf(o); return v ? <span className="whitespace-nowrap">{v.plate}<span className={small}>{L('ячейка', 'ұяшық', 'cell')} {v.cell}</span></span> : <span className="text-muted">—</span> } },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: r => <span className={`whitespace-nowrap font-medium ${PICK[r.st].cls}`}>{PICK[r.st].t()}</span> },
    excelColumn(r => pickDoc(r.o)),
  ]
  const rows = tab ? found.filter(r => r.st === tab) : found, picked = (r: Row) => (r.st === 'work' || r.st === 'done' ? pickOf(r.o.id) : undefined)
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Сборка', 'Жинау', 'Picking')} actions={<ExcelList name={L('Сборка', 'Жинау', 'Picking')} rows={rows} columns={columns} cols={[
        [L('Заказ', 'Тапсырыс', 'Order'), r => r.o.id], [L('Дата', 'Күні', 'Date'), r => `${r.o.date}T${r.o.time}`], [L('Клиент', 'Клиент', 'Client'), r => name(r.o)],
        [L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), r => streetOf(toOf(r.o))], [L('Район', 'Аудан', 'District'), r => dirLabel('districts', orderArea(r.o))], ...whCols<Row>(r => whOf(r.o)), [L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), r => payable(r.o)],
        [L('Нужно', 'Керек', 'Needed'), r => total(needOf(r.o))], [L('Собрано', 'Жиналды', 'Picked'), r => total(picked(r)?.got)],
        [L('Сборщик', 'Жинаушы', 'Picker'), r => { const p = picked(r); return p && roleName(p.by) }], [L('Машина', 'Көлік', 'Van'), r => vanOf(r.o)?.plate], [L('Ячейка', 'Ұяшық', 'Cell'), r => vanOf(r.o)?.cell], [L('Статус', 'Күйі', 'Status'), r => PICK[r.st].t()]]} />} />
      <Tabs value={tab} onPick={s => set({ status: s })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...STATES.map(s => ({ id: s as string, label: PICK[s].t(), n: found.filter(r => r.st === s).length }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер, клиент', 'Нөмір, клиент', 'Number, client')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Район', 'Аудан', 'District')} value={get('district')} options={dirOptions('districts')} onPick={v => set({ district: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'district']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => r.o.id} to={r => `/admin/picking/${r.o.id}`} empty={L('Заказов нет', 'Тапсырыс жоқ', 'No orders')} />
    </div>
  )
}
