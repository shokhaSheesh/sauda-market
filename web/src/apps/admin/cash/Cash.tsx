import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { conf } from '../../../sm/settings'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { vanOfCourier } from '../delivery/loadData'
import { CASH, cashRows, type CashRow, type CashState } from './cashData'

export function CashTabs({ value }: { value: 'today' | 'past' }) {
  const nav = useNavigate()
  return <Tabs value={value} onPick={id => nav(id === 'today' ? '/admin/cash' : '/admin/cash/history', { replace: true })}
    items={[{ id: 'today', label: L('Сегодня', 'Бүгін', 'Today') }, { id: 'past', label: L('Прошлые дни', 'Өткен күндер', 'Past days') }]} />
}

/** /admin/cash — the money couriers took today and the cash they still hold. */
export function Cash() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), name = (r: CashRow): string => SM.nm(r.c.name), plate = (r: CashRow) => vanOfCourier(r.c.id)?.plate ?? ''
  const rows = cashRows().filter(r => (!get('status') || r.st === get('status')) && (!q || [name(r), plate(r)].some(t => t.toLowerCase().includes(q))))
  const none = <span className="text-muted">—</span>, small = 'block text-[13px] text-muted', money = (n = 0) => (n ? SM.money(n) : none)
  const columns: Column<CashRow>[] = [
    { id: 'courier', title: L('Доставщик', 'Курьер', 'Courier'), sort: name, cell: r => <><Link to={`/admin/cash/${r.c.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(r)}</Link><span className={small}>{plate(r)}</span></> },
    { id: 'hand', title: L('Наличные на руках', 'Қолдағы ақша', 'Cash on hand'), right: true, sort: r => r.k.hand, cell: r => r.k.hand > 0 ? <><b className="font-semibold">{SM.money(r.k.hand)}</b>{r.k.since && <span className={small}>{L('с', '', 'since')} {r.k.since}</span>}{conf().cashLimit > 0 && r.k.hand >= conf().cashLimit && <span className="block text-[13px] text-[#D92D20]">{L('больше лимита', 'лимиттен асты', 'over the limit')}</span>}</> : none },
    { id: 'wait', title: L('Сдаёт кассиру', 'Кассирге тапсыруда', 'Being handed in'), right: true, sort: r => r.k.waiting?.sum ?? 0, cell: r => r.k.waiting ? <><b className="font-semibold">{SM.money(r.k.waiting.sum)}</b><span className={small}>{r.k.waiting.tm}</span></> : none },
    { id: 'card', title: SM.tx(SM.D.pays.card), right: true, sort: r => r.k.by.card ?? 0, cell: r => money(r.k.by.card) },
    { id: 'qr', title: SM.tx(SM.D.pays.qr), right: true, sort: r => r.k.by.qr ?? 0, cell: r => money(r.k.by.qr) },
    { id: 'total', title: L('Всего сегодня', 'Бүгін барлығы', 'Total today'), right: true, sort: r => r.k.total, cell: r => money(r.k.total) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: r => <span className={`whitespace-nowrap font-medium ${CASH[r.st].cls}`}>{CASH[r.st].t()}</span> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Касса доставщиков', 'Курьерлер кассасы', 'Couriers’ cash')} actions={<ExcelList name={L('Касса доставщиков', 'Курьерлер кассасы', 'Couriers’ cash')} rows={rows} columns={columns} cols={[
        [L('Доставщик', 'Курьер', 'Courier'), name], [L('Машина', 'Көлік', 'Van'), plate], [L('Наличные на руках, ₸', 'Қолдағы ақша, ₸', 'Cash on hand, ₸'), r => r.k.hand], [L('Сдаёт кассиру, ₸', 'Кассирге тапсыруда, ₸', 'Being handed in, ₸'), r => r.k.waiting?.sum ?? 0],
        [`${SM.tx(SM.D.pays.now)}, ₸`, r => r.k.by.now ?? 0], [`${SM.tx(SM.D.pays.card)}, ₸`, r => r.k.by.card ?? 0], [`${SM.tx(SM.D.pays.qr)}, ₸`, r => r.k.by.qr ?? 0], [L('Всего сегодня, ₸', 'Бүгін барлығы, ₸', 'Total today, ₸'), r => r.k.total], [L('Статус', 'Күйі', 'Status'), r => CASH[r.st].t()]]} />} />
      <CashTabs value="today" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Доставщик, машина', 'Курьер, көлік', 'Courier, van')} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={(Object.keys(CASH) as CashState[]).map((s): [string, string] => [s, CASH[s].t()])} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => r.c.id} to={r => `/admin/cash/${r.c.id}`} empty={L('Доставщиков не найдено', 'Курьер табылмады', 'No couriers found')} />
    </div>
  )
}
