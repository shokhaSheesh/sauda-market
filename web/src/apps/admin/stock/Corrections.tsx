import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirOptions } from '../../../sm/directories'
import { linesWord } from '../../shop/order'
import { canEdit, roleName } from '../access'
import { correctionDoc } from '../exports'
import { signed } from '../supply/supplyData'
import { ExcelList, excelColumn } from '../ui/Excel'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { corTotals, cors, type Cor } from './correctionData'

/** /admin/corrections — quantities set by hand. */
export function Corrections() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to')
  const rows = cors().filter(c => inWh(c.wh) && (!get('why') || c.why === get('why')) && (!from || (`${c.date}T${c.tm}` >= from && `${c.date}T${c.tm}` <= to))
    && (!q || [c.id, c.note, ...c.lines.flatMap(l => [SM.pname(l.pid), SM.prod(l.pid).barcode])].some(x => x.toLowerCase().includes(q))))
  const small = 'block text-[13px] text-muted'
  const columns: Column<Cor>[] = [
    { id: 'date', title: L('Корректировка', 'Түзету', 'Correction'), sort: c => c.date + c.tm, cell: c => <span className="whitespace-nowrap"><Link to={`/admin/corrections/${c.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{c.id}</Link><span className={small}>{SM.date(c.date)}, {c.tm}</span></span> },
    ...whColumn<Cor>(c => c.wh),
    { id: 'product', title: L('Товар', 'Тауар', 'Product'), cell: c => <>{SM.pname(c.lines[0].pid)}<span className={small}>{c.lines.length > 1 ? `${L('всего', 'барлығы', 'in total')} ${c.lines.length} ${linesWord(c.lines.length)}` : SM.prod(c.lines[0].pid).barcode}</span></> },
    { id: 'diff', title: L('Изменение', 'Өзгеріс', 'Change'), right: true, cell: c => corTotals(c).filter(Boolean).map(signed).join(' / ') },
    { id: 'why', title: L('Причина', 'Себебі', 'Reason'), sort: c => dirLabel('correctReasons', c.why), cell: c => <>{dirLabel('correctReasons', c.why)}{c.note && <span className={small}>{c.note}</span>}</> },
    { id: 'by', title: L('Кто', 'Кім', 'By'), cell: c => roleName(c.by) },
    excelColumn(correctionDoc),
  ]
  const title = L('Корректировка', 'Түзету', 'Corrections')
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={title} sub={L('Исправление количества в системе', 'Жүйедегі санды түзету', 'Fixing quantities in the system')} actions={<>
        <ExcelList name={title} rows={rows} columns={columns} cols={[
          [title, c => c.id], [L('Дата', 'Күні', 'Date'), c => `${c.date}T${c.tm}`], ...whCols<Cor>(c => c.wh), [L('Товаров', 'Тауар', 'Products'), c => c.lines.length], [L('Убавлено', 'Азайтылды', 'Taken off'), c => -corTotals(c)[0]], [L('Добавлено', 'Қосылды', 'Added'), c => corTotals(c)[1]],
          [L('Причина', 'Себебі', 'Reason'), c => dirLabel('correctReasons', c.why)], [L('Комментарий', 'Түсініктеме', 'Note'), c => c.note], [L('Кто', 'Кім', 'By'), c => roleName(c.by)]]} />
        {canEdit('corrections') && <Btn look="primary" onClick={() => nav('/admin/corrections/new')}>{L('Новая корректировка', 'Жаңа түзету', 'New correction')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер, товар, штрихкод', 'Нөмір, тауар, штрихкод', 'Number, product, barcode')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Причина', 'Себебі', 'Reason')} value={get('why')} options={dirOptions('correctReasons')} onPick={v => set({ why: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'why']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={c => c.id} to={c => `/admin/corrections/${c.id}`} empty={L('Корректировок пока нет', 'Түзету әлі жоқ', 'No corrections yet')} />
    </div>
  )
}
