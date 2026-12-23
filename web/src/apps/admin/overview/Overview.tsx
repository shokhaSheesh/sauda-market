import { Link, useLocation } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { Icon } from '../../../ui/Icon'
import { canSee, seesIncome, seesSales } from '../access'
import { ExcelBtn } from '../ui/Excel'
import { Card, PageHead } from '../ui/Page'
import { WhFilter } from '../ui/Warehouse'
import { useQuery } from '../ui/useQuery'
import { firstDay, sales, steps, tasks, type Totals } from './overviewData'
import { PeriodPicker } from './PeriodPicker'
import { barTitle, periodOf, spanText } from './period'
import { SalesBars } from './SalesBars'

/** /admin/overview — sales for the chosen period, orders by step now, what needs attention. A dispatcher doesn't see the money. */
export function Overview() {
  const SM = useSM()
  const money = seesSales()
  const { get } = useQuery(), { search } = useLocation()
  const first = firstDay(), p = periodOf(get, first), { now, prev, unit, bars } = sales(p, first), flow = steps().filter(s => canSee(s.page)), todo = tasks()
  const before = p.prev ? spanText(p.prev) : ''
  const tiles: { k: keyof Totals; t: string; v: string }[] = [
    { k: 'sum', t: L('Оборот', 'Айналым', 'Turnover'), v: SM.money(now.sum) },
    { k: 'orders', t: L('Заказы', 'Тапсырыстар', 'Orders'), v: SM.num(now.orders) },
    { k: 'avg', t: L('Средний заказ', 'Орташа тапсырыс', 'Average order'), v: SM.money(now.avg) },
    { k: 'shops', t: L('Покупали', 'Сатып алғандар', 'Active clients'), v: SM.num(now.shops) },
    ...(seesIncome() ? [{ k: 'income' as const, t: L('Кешбек для Sauda', 'Sauda кешбэгі', 'Cashback for Sauda'), v: SM.money(now.income) }] : []),
  ]
  const change = (k: keyof Totals): number | null => (prev?.[k] ? Math.round((100 * (now[k] - prev[k])) / prev[k]) : null)
  const chart = { day: L('Оборот по дням', 'Күндік айналым', 'Turnover by day'), month: L('Оборот по месяцам', 'Айлық айналым', 'Turnover by month'), year: L('Оборот по годам', 'Жылдық айналым', 'Turnover by year') }[unit]
  const doc = () => ({ name: `${L('Обзор', 'Шолу', 'Overview')} ${money ? p.title : SM.TODAY}`, sheets: [
    ...(money ? [
      { name: L('Показатели', 'Көрсеткіштер', 'Numbers'), head: [L('Показатель', 'Көрсеткіш', 'Number'), p.title, ...(prev ? [before] : [])], rows: tiles.map(x => [x.t, now[x.k], ...(prev ? [prev[x.k]] : [])]) },
      { name: chart, head: [{ day: L('День', 'Күн', 'Day'), month: L('Месяц', 'Ай', 'Month'), year: L('Год', 'Жыл', 'Year') }[unit], L('Оборот, ₸', 'Айналым, ₸', 'Turnover, ₸'), L('Заказы', 'Тапсырыстар', 'Orders'), L('Покупали', 'Сатып алғандар', 'Active clients'), ...(seesIncome() ? [L('Кешбек для Sauda, ₸', 'Sauda кешбэгі, ₸', 'Cashback for Sauda, ₸')] : [])], rows: bars.map(m => [unit === 'day' ? SM.date(m.key, true) : barTitle(unit, m.key), m.t.sum, m.t.orders, m.t.shops, ...(seesIncome() ? [m.t.income] : [])]) }] : []),
    { name: L('Заказы сейчас', 'Қазіргі тапсырыстар', 'Orders now'), head: [L('Этап', 'Кезең', 'Step'), L('Заказов', 'Тапсырыс', 'Orders')], rows: flow.map(s => [s.t, s.n]) },
    { name: L('Требует внимания', 'Назар аудару керек', 'Needs attention'), head: [L('Что', 'Не', 'What'), L('Сколько', 'Саны', 'Count')], rows: todo.map(x => [x.t, x.n]) }] })
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Обзор', 'Шолу', 'Overview')} sub={money ? `${p.title}, ${L('доставленные заказы', 'жеткізілген тапсырыстар', 'delivered orders')}` : SM.date(SM.TODAY, true)} actions={<ExcelBtn doc={doc} />} />
      {money && <PeriodPicker p={p} first={first} />}
      {money && (
        <div className="flex gap-4">
          {tiles.map(x => { const c = change(x.k); return (
            <section key={x.k} className="min-w-0 flex-1 rounded-2xl bg-white p-5">
              <span className="block text-[13px] text-muted">{x.t}</span>
              <b className="mt-1 block whitespace-nowrap text-[21px] font-bold tracking-[-0.4px]">{x.v}</b>
              {c != null && <span className="mt-1 block whitespace-nowrap text-[13px] text-muted"><span className={`font-medium ${c > 0 ? 'text-[#16803C]' : c < 0 ? 'text-[#D92D20]' : ''}`}>{c > 0 ? '+' : c < 0 ? '−' : ''}{SM.num(Math.abs(c))}%</span> {L('к', '', 'vs')} {before}</span>}
            </section>) })}
        </div>
      )}
      <Card>
        <div className="mb-3 flex items-center justify-between"><h2 className="text-[16px] font-bold tracking-[-0.2px]">{L('Заказы сейчас', 'Қазіргі тапсырыстар', 'Orders now')}</h2><WhFilter /></div>
        <div className="flex items-stretch">
          {flow.map((s, i) => (
            <Link key={s.id} to={`/admin/${s.to}`} className={`flex-1 rounded-xl px-3 py-2 hover:bg-canvas ${i ? 'ml-1' : ''}`}>
              <b className={`block text-[24px] font-bold tracking-[-0.4px] ${s.n ? '' : 'text-[#C4C6CC]'}`}>{s.n}</b><span className="block text-[13px] leading-[17px] text-muted">{s.t}</span>
            </Link>
          ))}
        </div>
      </Card>
      <div className={money ? 'grid grid-cols-[minmax(0,1fr)_420px] items-start gap-4' : ''}>
        {money && <Card title={<span className="flex items-center justify-between">{chart}{canSee('analytics') && <Link to={`/admin/analytics${search}`} className="text-[14px] font-medium tracking-normal text-brand hover:underline">{L('Аналитика', 'Аналитика', 'Analytics')}</Link>}</span>}><SalesBars bars={bars} unit={unit} focus={p.by === 'day' ? p.at : undefined} /></Card>}
        <Card title={L('Требует внимания', 'Назар аудару керек', 'Needs attention')}>
          {!todo.length && <p className="py-6 text-[14px] text-muted">{L('Всё сделано', 'Бәрі орындалды', 'All done')}</p>}
          {todo.map(x => (
            <Link key={x.t} to={`/admin/${x.to}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 text-[14px] hover:bg-canvas">
              <span className="min-w-0 flex-1">{x.t}</span><b className={`font-semibold tabular-nums ${x.red ? 'text-[#D92D20]' : ''}`}>{x.n}</b><Icon name="chev-r" size={15} className="shrink-0 text-muted" />
            </Link>
          ))}
        </Card>
      </div>
    </div>
  )
}
