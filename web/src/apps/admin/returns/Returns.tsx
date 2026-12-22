import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { linesWord } from '../../shop/order'
import { whyText } from '../../agent/courierData'
import { returnDoc } from '../exports'
import { courierById, couriers } from '../delivery/deliveryData'
import { vanById } from '../delivery/loadData'
import { ExcelList, excelColumn } from '../ui/Excel'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { packs, packsGot, RET, retRows, whOfRet, type RetRow, type RetState } from './returnData'

const STATES: RetState[] = ['wait', 'van', 'done']

export function ReturnTabs({ value }: { value: 'docs' | 'items' }) {
  const nav = useNavigate()
  return <Tabs value={value} onPick={id => nav(id === 'docs' ? '/admin/returns' : '/admin/returns/items', { replace: true })}
    items={[{ id: 'docs', label: L('Сдачи на склад', 'Қоймаға тапсыру', 'Hand-ins') }, { id: 'items', label: L('Товары', 'Тауарлар', 'Products') }]} />
}

/** /admin/returns — goods clients gave back: still with the courier, handed in, accepted. */
export function Returns() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to'), st = get('status')
  const name = (x: RetRow): string => SM.nm(courierById(x.r.by)?.name ?? ''), plate = (x: RetRow): string => vanById(x.r.veh)?.plate ?? ''
  const when = (x: RetRow) => (x.r.tm ? `${x.r.date}T${x.r.tm}` : '')
  const lack = (x: RetRow) => (x.st === 'done' ? packs(x.r) - packsGot(x.r) : 0)
  const rows = retRows().filter(x => inWh(whOfRet(x.r)) && (!st || x.st === st) && (!get('courier') || x.r.by === get('courier')) && (!from || (!!when(x) && when(x) >= from && when(x) <= to))
    && (!q || [x.r.id, name(x), plate(x), ...x.r.lines.flatMap(l => [l.o, SM.pname(l.pid), SM.prod(l.pid).barcode])].some(t => t.toLowerCase().includes(q))))
  const none = <span className="text-muted">—</span>, small = 'block text-[13px] text-muted'
  const columns: Column<RetRow>[] = [
    { id: 'date', title: L('Сдан', 'Тапсырылды', 'Handed in'), sort: when, cell: x => x.r.tm ? <span className="whitespace-nowrap"><Link to={`/admin/returns/${x.key}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{x.r.id}</Link><span className={small}>{SM.date(x.r.date)}, {x.r.tm}</span></span> : none },
    { id: 'courier', title: L('Доставщик', 'Курьер', 'Courier'), sort: name, cell: x => <>{name(x)}<span className={small}>{plate(x)}</span></> },
    ...whColumn<RetRow>(x => whOfRet(x.r)),
    { id: 'why', title: L('Причины', 'Себептері', 'Reasons'), cell: x => [...new Set(x.r.lines.map(l => whyText(l.why)))].join(', ') },
    { id: 'n', title: L('Упаковок', 'Қаптама', 'Packs'), right: true, sort: x => packs(x.r), cell: x => <><b className="font-semibold">{SM.num(packs(x.r))}</b><span className={small}>{x.r.lines.length} {linesWord(x.r.lines.length)}</span></> },
    { id: 'diff', title: L('Разница', 'Айырма', 'Difference'), cell: x => x.st !== 'done' ? none : lack(x) ? <span className="font-medium text-[#D92D20]">{L('не хватает', 'жетіспейді', 'short by')} {lack(x)}</span> : L('нет', 'жоқ', 'none') },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: x => <span className={`whitespace-nowrap font-medium ${RET[x.st].cls}`}>{RET[x.st].t()}</span> },
    excelColumn(returnDoc),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Возвраты', 'Қайтарулар', 'Returns')} actions={<ExcelList name={L('Возвраты', 'Қайтарулар', 'Returns')} rows={rows} columns={columns} cols={[
        [L('Возврат', 'Қайтару', 'Return'), x => x.r.id], [L('Сдан', 'Тапсырылды', 'Handed in'), when], [L('Доставщик', 'Курьер', 'Courier'), name], [L('Машина', 'Көлік', 'Van'), plate], ...whCols<RetRow>(x => whOfRet(x.r)),
        [L('Причины', 'Себептері', 'Reasons'), x => [...new Set(x.r.lines.map(l => whyText(l.why)))].join(', ')], [L('Упаковок', 'Қаптама', 'Packs'), x => packs(x.r)],
        [L('Принято', 'Қабылданды', 'Received'), x => x.st === 'done' ? packsGot(x.r) : ''], [L('Не хватает', 'Жетіспейді', 'Short'), x => x.st === 'done' ? lack(x) : ''], [L('Статус', 'Күйі', 'Status'), x => RET[x.st].t()]]} />} />
      <ReturnTabs value="docs" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Заказ, товар, штрихкод', 'Тапсырыс, тауар, штрихкод', 'Order, product, barcode')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={st} options={STATES.map((s): [string, string] => [s, RET[s].t()])} onPick={v => set({ status: v })} />
        <FilterSelect label={L('Доставщик', 'Курьер', 'Courier')} value={get('courier')} options={couriers().map((c): [string, string] => [c.id, SM.nm(c.name)])} onPick={v => set({ courier: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'status', 'courier']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={x => x.key} to={x => `/admin/returns/${x.key}`} empty={L('Возвратов нет', 'Қайтару жоқ', 'No returns')} />
    </div>
  )
}
