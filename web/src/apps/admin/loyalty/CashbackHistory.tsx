import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { cbMoves, type CbMove } from '../../shop/cbMoves'
import { ExcelList } from '../ui/Excel'
import { AmountFilter, ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { LoyaltyTabs } from './Levels'

const KINDS: CbMove['kind'][] = ['order', 'spend', 'back', 'mission']

/** /admin/loyalty/history — cashback of all clients: credited and spent. */
export function CashbackHistory() {
  const SM = useSM()
  const { get, set } = useQuery()
  const at = (m: CbMove) => `${m.date}T${m.tm ?? '00:00'}`, name = (m: CbMove): string => SM.nm(SM.shop(m.shop).name)
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to'), min = get('min'), max = get('max')
  const rows = (SM.shops().flatMap((s: any) => cbMoves(s.id)) as CbMove[]).sort((a, b) => at(b).localeCompare(at(a)))
    .filter(m => (!q || `${name(m)} ${m.ref}`.toLowerCase().includes(q)) && (!get('kind') || m.kind === get('kind')) && (!from || (at(m) >= from && at(m) <= to)) && (!min || Math.abs(m.amt) >= +min) && (!max || Math.abs(m.amt) <= +max))
  const plus = rows.reduce((t, m) => t + Math.max(0, m.amt), 0), minus = rows.reduce((t, m) => t + Math.max(0, -m.amt), 0)
  const columns: Column<CbMove>[] = [
    { id: 'date', title: L('Дата', 'Күні', 'Date'), sort: at, cell: m => <span className="whitespace-nowrap">{SM.date(m.date)}{m.tm ? `, ${m.tm}` : ''}</span> },
    { id: 'client', title: L('Клиент', 'Клиент', 'Client'), sort: name, cell: m => <Link to={`/admin/clients/${m.shop}?tab=bonuses`} className="font-semibold hover:text-brand">{name(m)}</Link> },
    { id: 'k', title: L('Операция', 'Операция', 'Operation'), sort: m => m.k, cell: m => m.k },
    { id: 'ref', title: L('Основание', 'Негіздеме', 'For'), cell: m => (SM.order(m.ref) ? <Link to={`/admin/orders/${m.ref}`} className="font-medium hover:text-brand">{m.ref}</Link> : m.ref) },
    { id: 'amt', title: L('Сумма', 'Сомасы', 'Amount'), right: true, sort: m => m.amt, cell: m => <b className={`font-semibold ${m.amt > 0 ? 'text-[#16803C]' : ''}`}>{m.amt > 0 ? '+' : '−'}{SM.money(Math.abs(m.amt))}</b> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Уровни и кешбек', 'Деңгейлер мен кешбэк', 'Tiers and cashback')} actions={<ExcelList name={L('История кешбека', 'Кешбэк тарихы', 'Cashback history')} rows={rows} columns={columns} cols={[
        [L('Дата', 'Күні', 'Date'), m => (m.tm ? at(m) : m.date)], [L('Клиент', 'Клиент', 'Client'), name], [L('Операция', 'Операция', 'Operation'), m => m.k], [L('Основание', 'Негіздеме', 'For'), m => m.ref], [L('Сумма, ₸', 'Сомасы, ₸', 'Amount, ₸'), m => m.amt]]} />} />
      <LoyaltyTabs value="history" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Клиент, номер заказа', 'Клиент, тапсырыс нөмірі', 'Client, order number')} />
        <PeriodFilter label={L('Дата', 'Күні', 'Date')} from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <FilterSelect label={L('Операция', 'Операция', 'Operation')} value={get('kind')} options={KINDS.map((k): [string, string] => [k, SM.cbKind({ kind: k })])} onPick={v => set({ kind: v })} />
        <AmountFilter min={min} max={max} onChange={(a, b) => set({ min: a, max: b })} />
        <ClearFilters keys={['q', 'from', 'to', 'kind', 'min', 'max']} />
      </div>
      <p className="text-[14px] text-muted">{L('Начислено', 'Есептелді', 'Credited')} <b className="font-semibold text-ink">{SM.money(plus)}</b> · {L('потрачено', 'жұмсалды', 'spent')} <b className="font-semibold text-ink">{SM.money(minus)}</b></p>
      <Table rows={rows} columns={columns} rowKey={m => m.id} empty={L('Операций не найдено', 'Операция табылмады', 'No operations found')} />
    </div>
  )
}
