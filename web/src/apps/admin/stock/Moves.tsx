import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { ProductThumb } from '../../../ui/ProductThumb'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { ExcelList } from '../ui/Excel'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { signed } from '../supply/supplyData'
import { KIND, moves, type Move, type MoveKind } from './stockData'

const small = 'block text-[13px] text-muted'

/** Columns of the movement list; the product page shows them without the product. */
export function moveColumns(withProduct: boolean): Column<Move & { key: string }>[] {
  const cols: Column<Move & { key: string }>[] = [
    { id: 'date', title: L('Дата', 'Күні', 'Date'), sort: withProduct ? m => m.date + m.tm : undefined, cell: m => <span className="whitespace-nowrap"><When date={m.date} tm={m.tm} /></span> },
    { id: 'kind', title: L('Операция', 'Операция', 'Operation'), sort: withProduct ? m => KIND[m.kind]() : undefined, cell: m => <>{KIND[m.kind]()}{m.note && <span className={small}>{m.note}</span>}</> },
    { id: 'product', title: L('Товар', 'Тауар', 'Product'), cell: m => <Name pid={m.pid} /> },
    ...(withProduct ? whColumn<Move & { key: string }>(m => m.wh) : []),
    { id: 'qty', title: L('Количество', 'Саны', 'Quantity'), right: true, sort: withProduct ? m => m.qty : undefined, cell: m => m.kind === 'cell' ? '' : <span className={`font-medium ${m.qty > 0 ? 'text-[#16803C]' : ''}`}>{signed(m.qty)}</span> },
    { id: 'ref', title: L('Документ', 'Құжат', 'Document'), cell: m => m.to ? <Link to={m.to} onClick={e => e.stopPropagation()} className="whitespace-nowrap text-brand hover:underline">{m.ref}</Link> : '' },
    { id: 'by', title: L('Кто', 'Кім', 'By'), cell: m => m.by ?? '' },
  ]
  return withProduct ? cols : cols.filter(c => c.id !== 'product')
}
function When({ date, tm }: { date: string; tm: string }) { const SM = useSM(); return <>{SM.date(date)}{tm && `, ${tm}`}</> }
function Name({ pid }: { pid: string }) {
  const SM = useSM(), p = SM.prod(pid)
  return <span className="flex items-center gap-3"><ProductThumb p={p} /><span>{SM.pname(p)}<span className={`${small} tabular-nums`}>{p.barcode}</span></span></span>
}

/** /admin/moves — everything that came, left or changed. */
export function Moves() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to')
  const rows = moves().filter(m => inWh(m.wh) && (!get('kind') || m.kind === get('kind'))
    && (!q || [SM.pname(m.pid), SM.prod(m.pid).barcode, m.ref ?? ''].some(x => x.toLowerCase().includes(q)))
    && (!from || (`${m.date}T${m.tm || '00:00'}` >= from && `${m.date}T${m.tm || '00:00'}` <= to))).map((m, k) => ({ ...m, key: `${k}${m.pid}${m.ref}` }))
  const columns = moveColumns(true)
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Движение товара', 'Тауар қозғалысы', 'Stock movements')} actions={<ExcelList name={L('Движение товара', 'Тауар қозғалысы', 'Stock movements')} rows={rows} columns={columns} cols={[
        [L('Дата', 'Күні', 'Date'), m => m.tm ? `${m.date}T${m.tm}` : m.date], [L('Операция', 'Операция', 'Operation'), m => KIND[m.kind]()], [L('Детали', 'Толығырақ', 'Details'), m => m.note],
        [L('Товар', 'Тауар', 'Product'), m => SM.pname(m.pid)], [L('Штрихкод', 'Штрихкод', 'Barcode'), m => SM.prod(m.pid).barcode],
        ...whCols<Move>(m => m.wh), [L('Количество', 'Саны', 'Quantity'), m => m.kind === 'cell' ? '' : m.qty], [L('Единица', 'Бірлігі', 'Unit'), m => SM.unit(SM.prod(m.pid).unit)], [L('Документ', 'Құжат', 'Document'), m => m.ref], [L('Кто', 'Кім', 'By'), m => m.by]]} />} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Товар, штрихкод, документ', 'Тауар, штрихкод, құжат', 'Product, barcode, document')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Операция', 'Операция', 'Operation')} value={get('kind')} options={(Object.keys(KIND) as MoveKind[]).map((k): [string, string] => [k, KIND[k]()])} onPick={v => set({ kind: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'kind']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={m => m.key} to={m => `/admin/stock/${m.pid}?wh=${m.wh}`} empty={L('Движений нет', 'Қозғалыс жоқ', 'No movements')} />
    </div>
  )
}
