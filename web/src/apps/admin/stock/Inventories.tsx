import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { canEdit, roleName } from '../access'
import { inventoryDoc } from '../exports'
import { diffText } from '../supply/supplyData'
import { ExcelList, excelColumn } from '../ui/Excel'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { INV, invs, totals, whatText, type Inv } from './inventoryData'

/** «не хватает 3, лишних 2» */
export function DiffText({ d: [minus, plus] }: { d: [number, number] }) {
  return minus || plus ? <span className="font-medium text-[#D92D20]">{[minus, plus].filter(Boolean).map(diffText).join(', ')}</span> : <>{L('нет', 'жоқ', 'none')}</>
}

/** /admin/inventory — every count of the stock. */
export function Inventories() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to')
  const rows = invs().filter(i => inWh(i.wh) && (!get('status') || !!i.done === (get('status') === 'done')) && (!from || (`${i.date}T${i.tm}` >= from && `${i.date}T${i.tm}` <= to))
    && (!q || [i.id, whatText(i), ...i.pids.flatMap(p => (SM.prod(p) ? [SM.pname(p), SM.prod(p).barcode] : []))].some(x => x.toLowerCase().includes(q))))
  const small = 'block text-[13px] text-muted', n = (i: Inv) => Object.keys(i.lines).length
  const columns: Column<Inv>[] = [
    { id: 'date', title: L('Инвентаризация', 'Түгендеу', 'Inventory'), sort: i => i.date + i.tm, cell: i => <span className="whitespace-nowrap"><Link to={`/admin/inventory/${i.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{i.id}</Link><span className={small}>{SM.date(i.date)}, {i.tm}</span></span> },
    ...whColumn<Inv>(i => i.wh),
    { id: 'what', title: L('Что считают', 'Не саналады', 'What is counted'), cell: whatText },
    { id: 'n', title: L('Посчитано товаров', 'Саналған тауар', 'Products counted'), right: true, sort: n, cell: i => `${n(i)} ${L('из', '/', 'of')} ${i.pids.length}` },
    { id: 'diff', title: L('Разница', 'Айырма', 'Difference'), cell: i => n(i) ? <DiffText d={totals(i)} /> : <span className="text-muted">—</span> },
    { id: 'by', title: L('Кто', 'Кім', 'By'), cell: i => roleName(i.done?.by ?? i.by) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: i => <span className={`whitespace-nowrap font-medium ${INV(i).cls}`}>{INV(i).t}</span> },
    excelColumn(inventoryDoc),
  ]
  const title = L('Инвентаризация', 'Түгендеу', 'Inventory')
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={title} sub={L('Сверка остатков в системе с тем, что лежит в ячейках', 'Жүйедегі қалдықты ұяшықтағымен салыстыру', 'Checking the stock in the system against what lies in the cells')} actions={<>
        <ExcelList name={title} rows={rows} columns={columns} cols={[
          [title, i => i.id], [L('Начата', 'Басталды', 'Started'), i => `${i.date}T${i.tm}`], [L('Завершена', 'Аяқталды', 'Finished'), i => i.done && `${i.done.date}T${i.done.tm}`], ...whCols<Inv>(i => i.wh), [L('Что считают', 'Не саналады', 'What is counted'), whatText],
          [L('Товаров', 'Тауар', 'Products'), i => i.pids.length], [L('Посчитано', 'Саналды', 'Counted'), n], [L('Не хватает', 'Жетіспейді', 'Short'), i => -totals(i)[0]], [L('Лишних', 'Артық', 'Extra'), i => totals(i)[1]],
          [L('Кто', 'Кім', 'By'), i => roleName(i.done?.by ?? i.by)], [L('Статус', 'Күйі', 'Status'), i => INV(i).t]]} />
        {canEdit('inventory') && <Btn look="primary" onClick={() => nav('/admin/inventory/new')}>{L('Новая инвентаризация', 'Жаңа түгендеу', 'New inventory')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер, товар, штрихкод', 'Нөмір, тауар, штрихкод', 'Number, product, barcode')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['work', L('Идёт подсчёт', 'Саналуда', 'Counting')], ['done', L('Завершена', 'Аяқталды', 'Finished')]]} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={i => i.id} to={i => `/admin/inventory/${i.id}`} empty={L('Инвентаризаций пока нет', 'Түгендеу әлі жоқ', 'No inventories yet')} />
    </div>
  )
}
