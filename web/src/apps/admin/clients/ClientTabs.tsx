import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { Dialog } from '../../../ui/Dialog'
import { ProductThumb } from '../../../ui/ProductThumb'
import { allVisits, GOAL, recOf, vState, type Visit } from '../../agent/agentData'
import { allOrdersOf } from '../../agent/orderHistory'
import { cbMoves, type CbMove } from '../../shop/cbMoves'
import { unitN } from '../../shop/units'
import { agentName } from '../agents/agentsData'
import { stateCls, stateText } from '../agents/Visits'
import { canSee } from '../access'
import { STATUS_CLS, STATUSES } from '../orders/orderData'
import { ExcelList } from '../ui/Excel'
import { AmountFilter, ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { Card, Info } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { INV, invoices, invState, type Client, type Invoice, type InvState } from './clientsData'

const none = <span className="text-muted">—</span>
/** Orders from before this demo have only what the agent app shows, so they open in a dialog. */
export function ClientOrders({ c }: { c: Client }) {
  const SM = useSM()
  const nav = useNavigate(), { get, set } = useQuery()
  const [old, setOld] = useState<any>(null)
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to'), min = get('min'), max = get('max')
  const at = (o: any): string => `${o.date}T${o.time ?? '00:00'}`
  const rows: any[] = allOrdersOf(c.id).filter(o => (!q || o.id.toLowerCase().includes(q)) && (!get('status') || o.status === get('status')) && (!from || (at(o) >= from && at(o) <= to)) && (!min || o.total >= +min) && (!max || o.total <= +max))
  const columns: Column<any>[] = [
    { id: 'id', title: L('Заказ', 'Тапсырыс', 'Order'), sort: o => o.id, cell: o => <b className="font-semibold">{o.id}</b> },
    { id: 'date', title: L('Оформлен', 'Рәсімделді', 'Placed'), sort: at, cell: o => `${SM.date(o.date, true)}${o.time ? `, ${o.time}` : ''}` },
    { id: 'n', title: L('Товаров', 'Тауар', 'Products'), right: true, sort: o => o.items.length, cell: o => o.items.length },
    { id: 'pay', title: L('Оплата', 'Төлем', 'Payment'), cell: o => SM.tx(SM.D.pays[o.pay]) },
    { id: 'total', title: L('Сумма', 'Сомасы', 'Total'), right: true, sort: o => o.total, cell: o => <b className="font-semibold">{SM.money(o.total)}</b> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: o => STATUSES.indexOf(o.status), cell: o => <span className={`whitespace-nowrap font-medium ${STATUS_CLS[o.status]}`}>{SM.status(o.status)}</span> },
  ]
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер заказа', 'Тапсырыс нөмірі', 'Order number')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={STATUSES.map((s): [string, string] => [s, SM.status(s)])} onPick={v => set({ status: v })} />
        <AmountFilter min={min} max={max} onChange={(a, b) => set({ min: a, max: b })} />
        <ClearFilters keys={['q', 'from', 'to', 'status', 'min', 'max']} />
        <span className="ml-auto"><ExcelList name={`${L('Заказы', 'Тапсырыстар', 'Orders')} ${SM.nm(c.name)}`} rows={rows} columns={columns} cols={[
          [L('Заказ', 'Тапсырыс', 'Order'), o => o.id], [L('Оформлен', 'Рәсімделді', 'Placed'), o => (o.time ? at(o) : o.date)], [L('Товаров', 'Тауар', 'Products'), o => o.items.length], [L('Оплата', 'Төлем', 'Payment'), o => SM.tx(SM.D.pays[o.pay])], [L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), o => o.total], [L('Статус', 'Күйі', 'Status'), o => SM.status(o.status)]]} /></span>
      </div>
      <Table rows={rows} columns={columns} rowKey={o => o.id} onRow={o => (SM.order(o.id) ? nav(`/admin/orders/${o.id}`) : setOld(o))} empty={L('Заказов нет', 'Тапсырыс жоқ', 'No orders')} />
      {old && (
        <Dialog title={old.id} onClose={() => setOld(null)}>
          <Info k={L('Оформлен', 'Рәсімделді', 'Placed')}>{SM.date(old.date, true)}</Info>
          <Info k={L('Оплата', 'Төлем', 'Payment')}>{SM.tx(SM.D.pays[old.pay])}</Info>
          <Info k={L('Сумма', 'Сомасы', 'Total')}><b className="font-semibold">{SM.money(old.total)}</b></Info>
          {old.items.map((i: any) => (
            <div key={i.pid} className="flex items-center gap-3 border-t border-line py-3 text-[14px]">
              <ProductThumb p={SM.prod(i.pid)} /><span className="min-w-0 flex-1">{SM.pname(i.pid)}<span className="block text-[13px] text-muted">{SM.prod(i.pid).barcode}</span></span><span className="whitespace-nowrap">{unitN(SM.prod(i.pid).unit, i.qty)}</span>
            </div>
          ))}
        </Dialog>
      )}
    </>
  )
}

export function ClientBonuses({ c }: { c: Client }) {
  const SM = useSM()
  const lv = SM.level(c.id), nx = SM.nextLevel(c.id), vol: number = SM.vol90(c.id), rows = cbMoves(c.id)
  const columns: Column<CbMove>[] = [
    { id: 'date', title: L('Дата', 'Күні', 'Date'), sort: m => m.date + (m.tm ?? ''), cell: m => `${SM.date(m.date)}${m.tm ? `, ${m.tm}` : ''}` },
    { id: 'k', title: L('Операция', 'Операция', 'Operation'), cell: m => m.k },
    { id: 'ref', title: L('Основание', 'Негіздеме', 'For'), cell: m => (SM.order(m.ref) ? <Link to={`/admin/orders/${m.ref}`} className="font-medium hover:text-brand">{m.ref}</Link> : m.ref) },
    { id: 'amt', title: L('Сумма', 'Сомасы', 'Amount'), right: true, sort: m => m.amt, cell: m => <b className={`font-semibold ${m.amt > 0 ? 'text-[#16803C]' : ''}`}>{m.amt > 0 ? '+' : '−'}{SM.money(Math.abs(m.amt))}</b> },
  ]
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
      <div className="flex flex-col gap-4">
        <div className="flex justify-end"><ExcelList name={`${L('Кешбек', 'Кешбэк', 'Cashback')} ${SM.nm(c.name)}`} rows={rows} columns={columns} cols={[
          [L('Дата', 'Күні', 'Date'), m => (m.tm ? `${m.date}T${m.tm}` : m.date)], [L('Операция', 'Операция', 'Operation'), m => m.k], [L('Основание', 'Негіздеме', 'For'), m => m.ref], [L('Сумма, ₸', 'Сомасы, ₸', 'Amount, ₸'), m => m.amt]]} /></div>
        <Table rows={rows} columns={columns} rowKey={m => m.date + (m.tm ?? '') + m.k + m.ref + m.amt} empty={L('Операций ещё не было', 'Операция әлі болған жоқ', 'No operations yet')} />
      </div>
      <Card>
        <Info k={L('Кешбек', 'Кешбэк', 'Cashback')}><b className="font-semibold">{SM.money(SM.cbBal(c.id))}</b></Info>
        <Info k={L('Начислим после доставки', 'Жеткізуден кейін қосылады', 'After delivery')}>{SM.cbPending(c.id) > 0 && SM.money(SM.cbPending(c.id))}</Info>
        <Info k={L('Баллы', 'Ұпайлар', 'Points')}>{SM.num(SM.pts(c.id))}</Info>
        <Info k={L('Уровень', 'Деңгей', 'Tier')}>{SM.lvlName(lv)} · {SM.pct(lv.earn)}</Info>
        <Info k={L('Закупки за месяц', 'Айлық сатып алу', 'Bought this month')}>{SM.money(vol)}</Info>
        {nx && <Info k={`${L('До уровня', 'Келесі деңгей', 'Next tier')} «${SM.lvlName(nx)}»`}>{SM.money(nx.from - vol)}</Info>}
      </Card>
    </div>
  )
}

export function ClientInvoices({ c }: { c: Client }) {
  const SM = useSM()
  const { get, set } = useQuery()
  const all = invoices(c.id), rows = all.filter(d => !get('inv') || invState(d) === get('inv')), left = (d: Invoice): number => SM.debtLeft(d)
  const late = all.filter(d => invState(d) === 'late').reduce((t, d) => t + left(d), 0), used: number = SM.limitUsed(c.id)
  const columns: Column<Invoice>[] = [
    { id: 'order', title: L('Заказ', 'Тапсырыс', 'Order'), sort: d => d.order, cell: d => (SM.order(d.order) ? <Link to={`/admin/orders/${d.order}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{d.order}</Link> : <b className="font-semibold">{d.order}</b>) },
    { id: 'issued', title: L('Выставлен', 'Шығарылды', 'Issued'), sort: d => d.issued, cell: d => SM.date(d.issued) },
    { id: 'due', title: L('Оплатить до', 'Төлеу мерзімі', 'Due'), sort: d => d.due, cell: d => SM.date(d.due) },
    { id: 'amount', title: L('Сумма', 'Сомасы', 'Amount'), right: true, sort: d => d.amount, cell: d => SM.money(d.amount) },
    { id: 'left', title: L('Осталось', 'Қалды', 'Left'), right: true, sort: left, cell: d => (left(d) ? <b className="font-semibold">{SM.money(left(d))}</b> : none) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: d => invState(d), cell: d => <span className={`font-medium ${INV[invState(d)].cls}`}>{INV[invState(d)].t()}</span> },
  ]
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('inv')} options={(Object.keys(INV) as InvState[]).map((s): [string, string] => [s, INV[s].t()])} onPick={v => set({ inv: v })} />
          <span className="ml-auto"><ExcelList name={`${L('Счета', 'Шоттар', 'Invoices')} ${SM.nm(c.name)}`} rows={rows} columns={columns} cols={[
            [L('Заказ', 'Тапсырыс', 'Order'), d => d.order], [L('Выставлен', 'Шығарылды', 'Issued'), d => d.issued], [L('Оплатить до', 'Төлеу мерзімі', 'Due'), d => d.due], [L('Сумма, ₸', 'Сомасы, ₸', 'Amount, ₸'), d => d.amount], [L('Осталось, ₸', 'Қалды, ₸', 'Left, ₸'), left], [L('Статус', 'Күйі', 'Status'), d => INV[invState(d)].t()]]} /></span>
        </div>
        <Table rows={rows} columns={columns} rowKey={d => d.id} to={canSee('invoices') ? d => `/admin/invoices/${d.id}` : undefined} empty={L('Счетов нет', 'Шот жоқ', 'No invoices')} />
      </div>
      <Card>
        <Info k={L('К оплате', 'Төлеуге', 'To pay')}><b className="font-semibold">{SM.money(SM.debtOpen(c.id))}</b></Info>
        <Info k={L('Просрочено', 'Мерзімі өтті', 'Overdue')}>{late > 0 && <span className="font-medium text-[#D92D20]">{SM.money(late)}</span>}</Info>
        <Info k={L('Лимит отсрочки', 'Кейінге қалдыру лимиті', 'Deferral limit')}>{SM.money(c.limit)}</Info>
        <Info k={L('Свободно', 'Бос', 'Free')}>{SM.money(Math.max(0, c.limit - used))}</Info>
      </Card>
    </div>
  )
}

export function ClientVisits({ c }: { c: Client }) {
  const SM = useSM()
  const rows = allVisits().filter(v => v.shop === c.id).reverse(), order = (v: Visit): string => recOf(v)?.order ?? ''
  const columns: Column<Visit>[] = [
    { id: 'date', title: L('Дата', 'Күні', 'Date'), sort: v => v.date + v.time, cell: v => `${SM.date(v.date)}, ${v.time}` },
    { id: 'goal', title: L('Цель', 'Мақсаты', 'Goal'), cell: v => GOAL[v.goal]() },
    { id: 'agent', title: L('Агент', 'Агент', 'Agent'), cell: v => agentName(v.agent) },
    { id: 'order', title: L('Заказ', 'Тапсырыс', 'Order'), cell: v => (order(v) ? <Link to={`/admin/orders/${order(v)}`} onClick={e => e.stopPropagation()} className="font-medium hover:text-brand">{order(v)}</Link> : none) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: v => <span className={`font-medium ${stateCls(vState(v))}`}>{stateText(vState(v))}</span> },
  ]
  return (
    <>
      <div className="flex justify-end"><ExcelList name={`${L('Визиты', 'Сапарлар', 'Visits')} ${SM.nm(c.name)}`} rows={rows} columns={columns} cols={[
        [L('Дата', 'Күні', 'Date'), v => `${v.date}T${v.time}`], [L('Цель', 'Мақсаты', 'Goal'), v => GOAL[v.goal]()], [L('Агент', 'Агент', 'Agent'), v => agentName(v.agent)], [L('Заказ', 'Тапсырыс', 'Order'), order], [L('Статус', 'Күйі', 'Status'), v => stateText(vState(v))]]} /></div>
      <Table rows={rows} columns={columns} rowKey={v => v.id} to={canSee('visits') ? v => `/admin/visits/${v.id}` : undefined} empty={L('Визитов нет', 'Сапар жоқ', 'No visits')} />
    </>
  )
}
