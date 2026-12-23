import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { monthTitle } from '../../../ui/MonthCalendar'
import { settleDoc } from '../exports'
import { ExcelList, excelColumn } from '../ui/Excel'
import { AmountFilter, ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { facLeft, facPaid, pctOf, SETTLE, settles, settleState, type Settle, type SettleState } from './settleData'

/** /admin/settlements — the producers' cashback by month: due, paid, left. */
export function Settlements() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), min = get('min'), max = get('max'), all = settles(), name = (s: Settle): string => SM.nm(SM.fac(s.f).name)
  const found = all.filter(s => (!q || [name(s), SM.fac(s.f).bin ?? ''].some(x => x.toLowerCase().includes(q))) && (!get('ym') || s.ym === get('ym')) && (!get('producer') || s.f === get('producer')) && (!min || s.fee >= +min) && (!max || s.fee <= +max))
  const rows = found.filter(s => !get('status') || settleState(s) === get('status')), due = found.filter(s => settleState(s) !== 'run').reduce((t, s) => t + facLeft(s), 0), none = <span className="text-muted">—</span>
  const columns: Column<Settle>[] = [
    { id: 'f', title: L('Производитель', 'Өндіруші', 'Producer'), sort: name, cell: s => <Link to={`/admin/settlements/${s.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(s)}</Link> },
    { id: 'ym', title: L('Месяц', 'Ай', 'Month'), sort: s => s.ym, cell: s => <span className="whitespace-nowrap">{monthTitle(s.ym)}</span> },
    { id: 'sum', title: L('Доставлено на', 'Жеткізілді', 'Delivered'), right: true, sort: s => s.sum, cell: s => SM.money(s.sum) },
    { id: 'pct', title: '%', right: true, sort: s => pctOf(s.sum, s.fee), cell: s => SM.pct(pctOf(s.sum, s.fee), 1) },
    { id: 'fee', title: L('Кешбек', 'Кешбэк', 'Cashback'), right: true, sort: s => s.fee, cell: s => <b className="font-semibold">{SM.money(s.fee)}</b> },
    { id: 'paid', title: L('Оплачено', 'Төленді', 'Paid'), right: true, sort: facPaid, cell: s => (facPaid(s) ? SM.money(facPaid(s)) : none) },
    { id: 'left', title: L('Осталось', 'Қалды', 'Left'), right: true, sort: facLeft, cell: s => (facLeft(s) ? SM.money(facLeft(s)) : none) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: settleState, cell: s => <span className={`whitespace-nowrap font-medium ${SETTLE[settleState(s)].cls}`}>{SETTLE[settleState(s)].t()}</span> },
    excelColumn(settleDoc),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Расчёты с заводами', 'Зауыттармен есеп', 'Factory settlements')} sub={`${L('Кешбек для Sauda с доставленных товаров · к получению', 'Жеткізілген тауарлардан Sauda кешбэгі · алуға', 'Sauda’s cashback on delivered goods · to receive')} ${SM.money(due)}`}
        actions={<ExcelList name={L('Расчёты с заводами', 'Зауыттармен есеп', 'Factory settlements')} rows={rows} columns={columns} cols={[
          [L('Производитель', 'Өндіруші', 'Producer'), name], [L('БИН', 'БСН', 'BIN'), s => SM.fac(s.f).bin], [L('Месяц', 'Ай', 'Month'), s => monthTitle(s.ym)], [L('Доставлено, ₸', 'Жеткізілді, ₸', 'Delivered, ₸'), s => s.sum], ['%', s => pctOf(s.sum, s.fee)],
          [L('Кешбек, ₸', 'Кешбэк, ₸', 'Cashback, ₸'), s => s.fee], [L('Оплачено, ₸', 'Төленді, ₸', 'Paid, ₸'), facPaid], [L('Осталось, ₸', 'Қалды, ₸', 'Left, ₸'), facLeft], [L('Статус', 'Күйі', 'Status'), s => SETTLE[settleState(s)].t()]]} />} />
      <Tabs value={get('status')} onPick={status => set({ status })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...(Object.keys(SETTLE) as SettleState[]).map(s => ({ id: s, label: SETTLE[s].t(), n: found.filter(x => settleState(x) === s).length }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Производитель, БИН', 'Өндіруші, БСН', 'Producer, BIN')} />
        <FilterSelect label={L('Месяц', 'Ай', 'Month')} value={get('ym')} options={[...new Set(all.map(s => s.ym))].map((m): [string, string] => [m, monthTitle(m)])} onPick={v => set({ ym: v })} />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={get('producer')} options={SM.D.factories.map((f: any): [string, string] => [f.id, SM.nm(f.name)])} onPick={v => set({ producer: v })} />
        <AmountFilter name={L('Кешбек', 'Кешбэк', 'Cashback')} min={min} max={max} onChange={(a, b) => set({ min: a, max: b })} />
        <ClearFilters keys={['q', 'ym', 'producer', 'min', 'max']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={s => s.id} to={s => `/admin/settlements/${s.id}`} empty={L('Расчётов не найдено', 'Есеп табылмады', 'Nothing found')} />
    </div>
  )
}
