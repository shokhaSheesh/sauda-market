import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { whOf } from '../../shop/orderPoint'
import { routeDoc } from '../exports'
import { ExcelList, excelColumn } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { RUN, runs, type Run, type RunState } from './deliveryData'

/** /admin/deliveries — today, courier by courier. */
export function Deliveries() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), name = (r: Run): string => SM.nm(r.c.name)
  // a run belongs to the warehouse its orders left from
  const wh = (r: Run) => whOf([...r.list, ...r.failed][0].o)
  const rows = runs().filter(r => inWh(wh(r)) && (!get('status') || r.st === get('status'))
    && (!q || [name(r), r.c.phone, r.van?.plate ?? '', ...[...r.list, ...r.failed].flatMap(s => [s.o.id, SM.nm(SM.shop(s.o.shop).name)])].some(t => t.toLowerCase().includes(q))))
  const none = <span className="text-muted">—</span>, small = 'block text-[13px] text-muted', money = (n: number) => (n ? SM.money(n) : none)
  const columns: Column<Run>[] = [
    { id: 'courier', title: L('Доставщик', 'Курьер', 'Courier'), sort: name, cell: r => <><Link to={`/admin/deliveries/${r.c.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(r)}</Link><span className={small}>{r.van?.plate}</span></> },
    ...whColumn<Run>(wh),
    { id: 'done', title: L('Доставлено', 'Жеткізілді', 'Delivered'), sort: r => r.done / r.total, cell: r => <><span className="tabular-nums">{r.done} {L('из', '/', 'of')} {r.total}</span>{r.failed.length > 0 && <span className="block text-[13px] text-[#D92D20]">{L('не доставлено', 'жеткізілмеді', 'not delivered')} {r.failed.length}</span>}</> },
    { id: 'next', title: L('Следующая остановка', 'Келесі аялдама', 'Next stop'), sort: r => r.next?.eta ?? '99', cell: r => r.next ? <>{SM.nm(SM.shop(r.next.o.shop).name)}<span className={small}>{L('план', 'жоспар', 'planned')} {r.next.eta}</span></> : none },
    { id: 'due', title: L('Осталось получить', 'Алу керек', 'To collect'), right: true, sort: r => r.due, cell: r => money(r.due) },
    { id: 'got', title: L('Получено', 'Алынды', 'Collected'), right: true, sort: r => r.got, cell: r => money(r.got) },
    { id: 'ret', title: L('Возврат, уп.', 'Қайтару, қап.', 'Returns, packs'), right: true, sort: r => r.returns, cell: r => r.returns || none },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: r => <span className={`whitespace-nowrap font-medium ${RUN[r.st].cls}`}>{RUN[r.st].t()}</span> },
    excelColumn(routeDoc),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Доставки сегодня', 'Бүгінгі жеткізу', 'Deliveries today')} actions={<ExcelList name={L('Доставки', 'Жеткізу', 'Deliveries')} rows={rows} columns={columns} cols={[
        [L('Доставщик', 'Курьер', 'Courier'), name], [L('Телефон', 'Телефон', 'Phone'), r => r.c.phone], [L('Машина', 'Көлік', 'Van'), r => r.van?.plate], ...whCols<Run>(wh), [L('Доставлено', 'Жеткізілді', 'Delivered'), r => r.done], [L('Всего заказов', 'Барлық тапсырыс', 'Orders'), r => r.total],
        [L('Не доставлено', 'Жеткізілмеді', 'Not delivered'), r => r.failed.length], [L('Следующая остановка', 'Келесі аялдама', 'Next stop'), r => r.next && SM.nm(SM.shop(r.next.o.shop).name)], [L('План', 'Жоспар', 'Planned'), r => r.next?.eta],
        [L('Осталось получить, ₸', 'Алу керек, ₸', 'To collect, ₸'), r => r.due], [L('Получено, ₸', 'Алынды, ₸', 'Collected, ₸'), r => r.got], [L('Возврат, уп.', 'Қайтару, қап.', 'Returns, packs'), r => r.returns], [L('Статус', 'Күйі', 'Status'), r => RUN[r.st].t()]]} />} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Доставщик, машина, заказ', 'Курьер, көлік, тапсырыс', 'Courier, van, order')} />
        <WhFilter />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={(Object.keys(RUN) as RunState[]).map((s): [string, string] => [s, RUN[s].t()])} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => r.c.id} to={r => `/admin/deliveries/${r.c.id}`} empty={L('Доставок не найдено', 'Жеткізу табылмады', 'No deliveries found')} />
    </div>
  )
}
