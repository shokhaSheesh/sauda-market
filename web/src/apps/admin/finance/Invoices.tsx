import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { paidOf, type Invoice } from '../../../sm/invoices'
import { ownerName, ownerOf } from '../../agent/clientData'
import { INV, invState, type InvState } from '../clients/clientsData'
import { invoiceDoc } from '../exports'
import { ExcelList, excelColumn } from '../ui/Excel'
import { AmountFilter, ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { allInvoices, invoiceState, lateDays, leftOf } from './invoiceData'

/** /admin/invoices — orders paid by bank transfer after the delivery. Overdue ones first. */
export function Invoices() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), day = (k: string) => get(k).slice(0, 10), min = get('min'), max = get('max'), rank: Record<InvState, number> = { late: 0, open: 1, paid: 2 }
  const name = (d: Invoice): string => SM.nm(SM.shop(d.shop).name)
  const found = allInvoices().filter(d => (!q || [d.order, name(d), SM.shop(d.shop).bin].some(x => x.toLowerCase().includes(q))) && (!get('agent') || ownerOf(d.shop) === get('agent'))
    && (!get('from') || (d.due >= day('from') && d.due <= day('to'))) && (!min || d.amount >= +min) && (!max || d.amount <= +max))
    .sort((a, b) => rank[invState(a)] - rank[invState(b)] || (invState(a) === 'paid' ? b.issued.localeCompare(a.issued) : a.due.localeCompare(b.due)))
  const rows = found.filter(d => !get('status') || invState(d) === get('status')), sum = (l: Invoice[]) => SM.money(l.reduce((t, d) => t + leftOf(d), 0)), late = found.filter(d => invState(d) === 'late')
  const none = <span className="text-muted">—</span>
  const columns: Column<Invoice>[] = [
    { id: 'order', title: L('Заказ', 'Тапсырыс', 'Order'), sort: d => d.order, cell: d => <Link to={`/admin/invoices/${d.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{d.order}</Link> },
    { id: 'client', title: L('Клиент', 'Клиент', 'Client'), sort: name, cell: d => <>{name(d)}<span className="block text-[13px] text-muted">{L('БИН', 'БСН', 'BIN')} {SM.shop(d.shop).bin}</span></> },
    { id: 'issued', title: L('Выставлен', 'Шығарылды', 'Issued'), sort: d => d.issued, cell: d => <span className="whitespace-nowrap">{SM.date(d.issued)}</span> },
    { id: 'due', title: L('Оплатить до', 'Төлеу мерзімі', 'Due'), sort: d => d.due, cell: d => <span className="whitespace-nowrap">{SM.date(d.due)}</span> },
    { id: 'amount', title: L('Сумма', 'Сомасы', 'Amount'), right: true, sort: d => d.amount, cell: d => SM.money(d.amount) },
    { id: 'paid', title: L('Оплачено', 'Төленді', 'Paid'), right: true, sort: paidOf, cell: d => (paidOf(d) ? SM.money(paidOf(d)) : none) },
    { id: 'left', title: L('Осталось', 'Қалды', 'Left'), right: true, sort: leftOf, cell: d => (leftOf(d) ? <b className="font-semibold">{SM.money(leftOf(d))}</b> : none) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: d => rank[invState(d)], cell: d => <span className={`whitespace-nowrap font-medium ${invoiceState(d).cls}`}>{invoiceState(d).t}</span> },
    excelColumn(invoiceDoc),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Счета клиентов', 'Клиент шоттары', 'Client invoices')} sub={<>{L('К оплате', 'Төлеуге', 'To pay')} {sum(found)}{late.length > 0 && <span className="text-[#D92D20]"> · {L('просрочено', 'мерзімі өтті', 'overdue')} {sum(late)}</span>}</>}
        actions={<ExcelList name={L('Счета клиентов', 'Клиент шоттары', 'Client invoices')} rows={rows} columns={columns} cols={[
          [L('Заказ', 'Тапсырыс', 'Order'), d => d.order], [L('Клиент', 'Клиент', 'Client'), name], [L('БИН', 'БСН', 'BIN'), d => SM.shop(d.shop).bin], [L('Агент', 'Агент', 'Agent'), d => ownerName(d.shop)], [L('Выставлен', 'Шығарылды', 'Issued'), d => d.issued], [L('Оплатить до', 'Төлеу мерзімі', 'Due'), d => d.due],
          [L('Сумма, ₸', 'Сомасы, ₸', 'Amount, ₸'), d => d.amount], [L('Оплачено, ₸', 'Төленді, ₸', 'Paid, ₸'), paidOf], [L('Осталось, ₸', 'Қалды, ₸', 'Left, ₸'), leftOf], [L('Просрочен, дней', 'Кешіктірілді, күн', 'Days overdue'), d => lateDays(d) || ''], [L('Статус', 'Күйі', 'Status'), d => INV[invState(d)].t()]]} />} />
      <Tabs value={get('status')} onPick={status => set({ status })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...(Object.keys(INV) as InvState[]).map(s => ({ id: s, label: INV[s].t(), n: found.filter(d => invState(d) === s).length }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Заказ, клиент, БИН', 'Тапсырыс, клиент, БСН', 'Order, client, BIN')} />
        <PeriodFilter ahead label={L('Срок оплаты', 'Төлем мерзімі', 'Due date')} from={get('from')} to={get('to')} onChange={(from, to) => set({ from, to })} />
        <AmountFilter min={min} max={max} onChange={(a, b) => set({ min: a, max: b })} />
        <FilterSelect label={L('Агент', 'Агент', 'Agent')} value={get('agent')} options={SM.agents().map((a: any): [string, string] => [a.id, SM.nm(a.name)])} onPick={v => set({ agent: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'min', 'max', 'agent']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={d => d.id} to={d => `/admin/invoices/${d.id}`} empty={L('Счетов не найдено', 'Шот табылмады', 'No invoices found')} />
    </div>
  )
}
