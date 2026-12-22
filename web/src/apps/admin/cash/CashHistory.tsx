import { useSM, L } from '../../../sm/useSM'
import { couriers } from '../delivery/deliveryData'
import { ExcelList } from '../ui/Excel'
import { AmountFilter, ClearFilters, FilterSelect, PeriodFilter } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { CashTabs } from './Cash'
import { past, type PastRow } from './cashData'

/** /admin/cash/history — finished days, the same numbers the courier sees in the app. */
export function CashHistory() {
  const SM = useSM()
  const { get, set } = useQuery()
  const from = get('from'), to = get('to'), min = get('min'), max = get('max'), name = (d: PastRow): string => SM.nm(d.c.name), total = (d: PastRow) => d.now + d.card + d.qr
  const rows = past().filter(d => (!get('courier') || d.c.id === get('courier')) && (!from || (`${d.date}T${d.ok}` >= from && `${d.date}T${d.ok}` <= to)) && (!min || total(d) >= +min) && (!max || total(d) <= +max))
  const columns: Column<PastRow>[] = [
    { id: 'date', title: L('Дата', 'Күні', 'Date'), sort: d => d.date, cell: d => <span className="whitespace-nowrap font-semibold">{SM.date(d.date)}</span> },
    { id: 'courier', title: L('Доставщик', 'Курьер', 'Courier'), sort: name, cell: name },
    { id: 'n', title: L('Доставлено', 'Жеткізілді', 'Delivered'), right: true, sort: d => d.n, cell: d => d.n },
    { id: 'now', title: SM.tx(SM.D.pays.now), right: true, sort: d => d.now, cell: d => SM.money(d.now) },
    { id: 'card', title: SM.tx(SM.D.pays.card), right: true, sort: d => d.card, cell: d => SM.money(d.card) },
    { id: 'qr', title: SM.tx(SM.D.pays.qr), right: true, sort: d => d.qr, cell: d => SM.money(d.qr) },
    { id: 'total', title: L('Всего', 'Барлығы', 'Total'), right: true, sort: total, cell: d => <b className="font-semibold">{SM.money(total(d))}</b> },
    { id: 'ok', title: L('Кассир принял', 'Кассир қабылдады', 'Accepted at'), right: true, cell: d => d.ok },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Касса доставщиков', 'Курьерлер кассасы', 'Couriers’ cash')} actions={<ExcelList name={L('Касса, прошлые дни', 'Касса, өткен күндер', 'Cash, past days')} rows={rows} columns={columns} cols={[
        [L('Дата', 'Күні', 'Date'), d => d.date], [L('Доставщик', 'Курьер', 'Courier'), name], [L('Доставлено', 'Жеткізілді', 'Delivered'), d => d.n], [`${SM.tx(SM.D.pays.now)}, ₸`, d => d.now], [`${SM.tx(SM.D.pays.card)}, ₸`, d => d.card], [`${SM.tx(SM.D.pays.qr)}, ₸`, d => d.qr],
        [L('Всего, ₸', 'Барлығы, ₸', 'Total, ₸'), total], [L('Кассир принял', 'Кассир қабылдады', 'Accepted at'), d => `${d.date}T${d.ok}`]]} />} />
      <CashTabs value="past" />
      <div className="flex flex-wrap items-center gap-2">
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <FilterSelect label={L('Доставщик', 'Курьер', 'Courier')} value={get('courier')} options={couriers().map((c): [string, string] => [c.id, SM.nm(c.name)])} onPick={v => set({ courier: v })} />
        <AmountFilter min={min} max={max} onChange={(a, b) => set({ min: a, max: b })} />
        <ClearFilters keys={['from', 'to', 'courier', 'min', 'max']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={d => d.c.id + d.date} to={d => `/admin/cash/${d.c.id}`} empty={L('За эти дни доставок нет', 'Бұл күндері жеткізу болмаған', 'No deliveries on these days')} />
    </div>
  )
}
