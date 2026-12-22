import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { ExcelList, excelColumn } from '../ui/Excel'
import { recvDoc } from '../exports'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { allPOs, at, diffOf, diffText, facOf, RECV, recvState, whOfPO, type PO, type RecvState } from '../supply/supplyData'

const STATES: RecvState[] = ['wait', 'work', 'done']

/** /admin/receiving — every sent producer order is a delivery the warehouse waits for. */
export function Receiving() {
  const SM = useSM()
  const { get, set } = useQuery()
  const f = get('producer'), q = get('q').trim().toLowerCase(), from = get('from'), to = get('to'), st = get('status')
  const rank = (p: PO) => ({ work: 0, wait: 1, done: 2 })[recvState(p)]
  const found = allPOs().filter(p => inWh(whOfPO(p)) && (!f || p.f === f) && (!from || (!!p.eta && p.eta >= from && p.eta <= to))
    && (!q || [p.id, SM.nm(facOf(p.f).name), p.truck ?? '', ...p.lines.map(l => SM.pname(l.pid))].some(x => x.toLowerCase().includes(q)))).sort((a, b) => rank(a) - rank(b))
  const rows = st ? found.filter(p => recvState(p) === st) : found
  const none = <span className="text-muted">—</span>
  const columns: Column<PO>[] = [
    { id: 'id', title: L('Поставка', 'Жеткізілім', 'Delivery'), sort: p => p.date, cell: p => <Link to={`/admin/receiving/${p.id}`} onClick={e => e.stopPropagation()} className="whitespace-nowrap font-semibold hover:text-brand">{p.id}</Link> },
    { id: 'producer', title: L('Производитель', 'Өндіруші', 'Producer'), sort: p => SM.nm(facOf(p.f).name), cell: p => SM.nm(facOf(p.f).name) },
    ...whColumn(whOfPO),
    { id: 'truck', title: L('Машина', 'Көлік', 'Truck'), cell: p => p.truck ? <span className="whitespace-nowrap">{p.truck}</span> : none },
    { id: 'eta', title: L('Ожидается', 'Күтіледі', 'Expected'), sort: p => p.eta ?? '', cell: p => p.eta ? <span className="whitespace-nowrap">{at(p.eta)}</span> : none },
    { id: 'lines', title: L('Товаров', 'Тауар', 'Items'), right: true, sort: p => p.lines.length, cell: p => p.lines.length },
    { id: 'diff', title: L('Разница с заказом', 'Тапсырыстан айырмасы', 'Against the order'), cell: p => {
      if (!p.recv?.done) return none
      const d = p.lines.map(l => diffOf(p, l)), minus = d.filter(n => n < 0).reduce((t, n) => t + n, 0), plus = d.filter(n => n > 0).reduce((t, n) => t + n, 0)
      return minus || plus ? <span className="font-medium text-[#D92D20]">{[minus, plus].filter(Boolean).map(diffText).join(', ')}</span> : L('нет', 'жоқ', 'none')
    } },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: p => { const s = RECV[recvState(p)]; return <span className={`whitespace-nowrap font-medium ${s.cls}`}>{s.t()}</span> } },
    excelColumn(recvDoc),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Приёмка', 'Қабылдау', 'Receiving')} actions={<ExcelList name={L('Приёмка', 'Қабылдау', 'Receiving')} rows={rows} columns={columns} cols={[
        [L('Поставка', 'Жеткізілім', 'Delivery'), p => p.id], [L('Производитель', 'Өндіруші', 'Producer'), p => SM.nm(facOf(p.f).name)], ...whCols(whOfPO), [L('Машина', 'Көлік', 'Truck'), p => p.truck], [L('Ожидается', 'Күтіледі', 'Expected'), p => p.eta],
        [L('Товаров', 'Тауар', 'Items'), p => p.lines.length], [L('Не хватает', 'Жетіспейді', 'Short'), p => p.recv?.done ? p.lines.reduce((t, l) => t + Math.max(0, -diffOf(p, l)), 0) : ''],
        [L('Лишних', 'Артық', 'Extra'), p => p.recv?.done ? p.lines.reduce((t, l) => t + Math.max(0, diffOf(p, l)), 0) : ''], [L('Статус', 'Күйі', 'Status'), p => RECV[recvState(p)].t()]]} />} />
      <Tabs value={st} onPick={s => set({ status: s })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...STATES.map(s => ({ id: s, label: RECV[s].t(), n: found.filter(p => recvState(p) === s).length }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер, машина, товар', 'Нөмір, көлік, тауар', 'Number, truck, product')} />
        <PeriodFilter ahead label={L('Ожидается', 'Күтіледі', 'Expected')} from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={f} options={SM.D.factories.map((x: any): [string, string] => [x.id, SM.nm(x.name)])} onPick={v => set({ producer: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'producer']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={p => p.id} to={p => `/admin/receiving/${p.id}`} empty={L('Поставок нет', 'Жеткізілім жоқ', 'No deliveries')} />
    </div>
  )
}
