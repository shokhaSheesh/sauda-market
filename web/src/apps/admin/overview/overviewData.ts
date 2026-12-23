import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { raffles, raffleState } from '../../../sm/raffles'
import { whOf } from '../../shop/orderPoint'
import { allReviews } from '../../shop/reviewData'
import { canSee, type PageId } from '../access'
import { cashRows } from '../cash/cashData'
import { clientPoints, clients, invState } from '../clients/clientsData'
import { waiting } from '../delivery/loadData'
import { allInvoices } from '../finance/invoiceData'
import { allDelivered, dayOf, settles, settleState } from '../finance/settleData'
import { PICK, pickState, type PickState } from '../picking/pickData'
import { retRows, whOfRet } from '../returns/returnData'
import { stock } from '../stock/stockData'
import { allPOs, cutoffLeft, drafts, poState, whOfPO } from '../supply/supplyData'
import { curWh, inWh } from '../ui/Warehouse'
import { barsOf, type Period, type Span, type Unit } from './period'

/* The first page. Every number is counted from the same records as the page it opens. */
export type Totals = { sum: number; orders: number; avg: number; shops: number; income: number }
const totals = (l: any[]): Totals => {
  const sum = l.reduce((t, o) => t + o.total, 0)
  return { sum, orders: l.length, avg: l.length ? Math.round(sum / l.length) : 0, shops: new Set(l.map(o => o.shop)).size, income: l.reduce((t, o) => t + SM.feeOf(o), 0) }
}
export type Bar = { key: string; t: Totals }
/** The day of the first delivery: nothing to choose before it. */
export const firstDay = (): string => allDelivered().reduce((m, o) => { const d = dayOf(o); return d < m ? d : m }, SM.TODAY)
/** `now`: the chosen period; `prev`: the one it is compared with; `bars`: the chart. By the day of delivery. */
export function sales(p: Period, first: string): { now: Totals; prev: Totals | null; unit: Unit; bars: Bar[] } {
  const all = allDelivered().map(o => ({ o, d: dayOf(o) })), within = (s: Span) => all.filter(x => x.d >= s.from && x.d <= s.to), { unit, keys } = barsOf(p, first)
  // a chosen day is shown among its neighbours, other bars never go beyond the period
  const shown = p.by === 'day' ? all : within(p)
  return { now: totals(within(p).map(x => x.o)), prev: p.prev && totals(within(p.prev).map(x => x.o)), unit, bars: keys.map(key => ({ key, t: totals(shown.filter(x => x.d.startsWith(key)).map(x => x.o)) })) }
}

export type Step = { id: string; t: string; n: number; page: PageId; to: string }
/** Orders by step, from the new one to the client's door. */
export function steps(): Step[] {
  const orders = SM.orders().filter((o: any) => inWh(whOf(o))), pos = allPOs(), pick = orders.map((o: any) => pickState(o, pos)), n = (st: string) => orders.filter((o: any) => o.status === st).length
  return [
    { id: 'new', t: L('Новые', 'Жаңа', 'New'), n: n('new'), page: 'orders', to: 'orders?status=new' },
    ...(['wait', 'ready', 'work', 'done'] as PickState[]).map((s): Step => ({ id: s, t: PICK[s].t(), n: pick.filter((x: PickState | null) => x === s).length, page: 'picking', to: `picking?status=${s}` })),
    { id: 'way', t: SM.status('shipping'), n: n('shipping'), page: 'orders', to: 'orders?status=shipping' },
    { id: 'today', t: L('Доставлены сегодня', 'Бүгін жеткізілді', 'Delivered today'), n: orders.filter((o: any) => o.status === 'delivered' && SM.settleOf(o.id)).length, page: 'deliveries', to: 'deliveries' },
  ]
}

export type Task = { t: string; n: number; page: PageId; to: string; red?: boolean }
/** What someone has to do now. Only the pages the person can open; nothing to do = no line. */
export function tasks(): Task[] {
  const day = drafts().filter(d => inWh(d.wh) && cutoffLeft(d).late).length, inv = allInvoices(), set = settles()
  const list: Task[] = [
    { t: L('Заказы на завод не отправлены до отсечки', 'Зауыт тапсырыстары уақытында жіберілмеді', 'Factory orders missed the cutoff'), n: day, page: 'supply', to: 'supply?status=draft', red: true },
    { t: L('Завод не подтвердил заказ', 'Зауыт тапсырысты растамады', 'Factory hasn’t confirmed the order'), n: allPOs().filter(p => inWh(whOfPO(p)) && poState(p) === 'sent').length, page: 'supply', to: 'supply?status=sent' },
    { t: L('Товаров не хватает для заказов', 'Тапсырыстарға тауар жетпейді', 'Products short for orders'), n: stock(curWh()).filter(s => s.free < 0).length, page: 'stock', to: 'stock?have=lack', red: true },
    { t: L('Собранные заказы без машины', 'Көліксіз жиналған тапсырыстар', 'Picked orders without a van'), n: waiting().filter(o => inWh(whOf(o))).length, page: 'loading', to: 'loading' },
    { t: L('Возвраты ждут проверки', 'Қайтарулар тексеруді күтуде', 'Returns to check'), n: retRows().filter(r => r.st === 'wait' && inWh(whOfRet(r.r))).length, page: 'returns', to: 'returns?status=wait' },
    { t: L('Доставщики сдают деньги', 'Курьерлер ақша тапсыруда', 'Couriers handing in cash'), n: cashRows().filter(r => r.st === 'wait').length, page: 'cash', to: 'cash?status=wait' },
    { t: L('Просроченные счета клиентов', 'Клиенттердің мерзімі өткен шоттары', 'Overdue client invoices'), n: inv.filter(d => invState(d) === 'late').length, page: 'invoices', to: 'invoices?status=late', red: true },
    { t: L('Заводы не оплатили кешбек', 'Зауыттар кешбэкті төлемеді', 'Factories owe cashback'), n: set.filter(s => ['open', 'part'].includes(settleState(s))).length, page: 'settlements', to: 'settlements' },
    { t: L('Новые точки доставки на проверке', 'Тексерудегі жаңа жеткізу нүктелері', 'New delivery points to check'), n: clients().filter(c => clientPoints(c.id).some(p => p.pending)).length, page: 'clients', to: 'clients?state=pending' },
    { t: L('Отзывы на проверке', 'Тексерудегі пікірлер', 'Reviews to check'), n: allReviews().filter(r => r.st === 'wait').length, page: 'reviews', to: 'reviews?status=wait' },
    { t: L('Пора провести розыгрыш', 'Ұтыс өткізу уақыты келді', 'Prize draw is due'), n: raffles().filter(r => raffleState(r) === 'wait').length, page: 'raffles', to: 'raffles?status=wait' },
  ]
  return list.filter(x => x.n && canSee(x.page))
}
