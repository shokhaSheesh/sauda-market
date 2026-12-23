import type { ReactNode } from 'react'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirNames } from '../../../sm/directories'
import { ProductThumb } from '../../../ui/ProductThumb'
import { canSee, seesIncome } from '../access'
import { agentName } from '../agents/agentsData'
import { firstDay } from '../overview/overviewData'
import { barTitle, periodOf, spanText } from '../overview/period'
import { PeriodPicker } from '../overview/PeriodPicker'
import { SalesBars } from '../overview/SalesBars'
import { ExcelList, type Cols } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Card, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { agentRows, allLines, avgOf, BUYER, chartOf, clientRows, growth, rowsBy, sumsOf, within, type AgentRow, type Buyer, type ClientRow, type Row } from './analyticsData'

type Tab = 'sales' | 'products' | 'clients' | 'agents' | 'areas'
type Group = 'time' | 'cat' | 'brand' | 'factory'
type Filter = 'cat' | 'brand' | 'factory' | 'agent' | 'area'
/** Only the filters shown on the tab are applied. */
const FILTERS: Record<Tab, Filter[]> = { sales: ['cat', 'brand', 'factory', 'agent', 'area'], products: ['cat', 'brand', 'factory', 'agent', 'area'], clients: ['agent', 'area'], agents: ['cat', 'brand', 'factory', 'area'], areas: ['cat', 'brand', 'factory', 'agent'] }

/** /admin/analytics — ?tab=, ?group= on «Продажи», the period as in «Обзор». */
export function Analytics() {
  const SM = useSM()
  const { get, set } = useQuery()
  const tab = (Object.keys(FILTERS) as Tab[]).find(t => t === get('tab')) ?? 'sales'
  const group = (['cat', 'brand', 'factory'] as Group[]).find(g => g === get('group')) ?? 'time'
  const first = firstDay(), p = periodOf(get, first), all = allLines(), money = seesIncome()
  const names: Record<Filter, { t: string; o: [string, string][] }> = {
    cat: { t: L('Категория', 'Санат', 'Category'), o: SM.D.cats.map((c: any) => [c.id, SM.tx(c)]) },
    brand: { t: L('Бренд', 'Бренд', 'Brand'), o: SM.D.brands.map((b: any) => [b.id, b.name]) },
    factory: { t: L('Производитель', 'Өндіруші', 'Producer'), o: SM.D.factories.map((f: any) => [f.id, SM.nm(f.name)]) },
    agent: { t: L('Агент', 'Агент', 'Agent'), o: SM.agents().map((a: any) => [a.id, SM.nm(a.name)]) },
    area: { t: L('Район', 'Аудан', 'District'), o: dirNames('districts') },
  }
  const on = (f: Filter) => (FILTERS[tab].includes(f) ? get(f) : '')
  const fits = (x: { agent: string; area: string }) => (!on('agent') || x.agent === on('agent')) && (!on('area') || x.area === on('area'))
  // a client is filtered as a whole, by its own agent and district; elsewhere the lines are
  const lines = tab === 'clients' ? all : all.filter(l => fits(l) && (['cat', 'brand', 'factory'] as const).every(k => !on(k) || l.p[k] === on(k)))
  const total = sumsOf(within(lines, p)), chart = chartOf(lines, p, first)
  const q = tab === 'products' || tab === 'clients' ? get('q').trim().toLowerCase() : ''

  /* ---- columns shared by the tables ---- */
  const share = (r: Row): number => (total.sum ? Math.round((1000 * r.sum) / total.sum) / 10 : 0)
  const num = <T extends Row>(id: string, title: string, v: (r: T) => number): Column<T> => ({ id, title, right: true, sort: v, cell: r => (v(r) ? SM.num(v(r)) : '—') })
  const sum = <T extends Row>(id: string, title: string, v: (r: T) => number, bold = false): Column<T> => ({ id, title, right: true, sort: v, cell: r => (v(r) ? <span className={bold ? 'font-semibold' : ''}>{SM.money(v(r))}</span> : '—') })
  const turnover = <T extends Row>(): Column<T>[] => [
    sum<T>('sum', L('Оборот', 'Айналым', 'Turnover'), r => r.sum, true),
    ...(p.prev ? [{ id: 'grow', title: `${L('К', '', 'Vs')} ${spanText(p.prev)}`.trim(), right: true, sort: (r: T) => growth(r) ?? (r.sum ? 1e9 : -1e9), cell: (r: T) => <Growth n={growth(r)} /> }] : []),
  ]
  const shareCol = <T extends Row>(): Column<T> => ({ id: 'share', title: L('Доля', 'Үлесі', 'Share'), sort: r => r.sum, cell: r => (
    <span className="flex w-[150px] items-center gap-2"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-canvas"><span className="block h-full rounded-full bg-brand" style={{ width: `${share(r)}%` }} /></span><span className="w-11 text-right tabular-nums">{SM.num(share(r), share(r) % 1 ? 1 : 0)}%</span></span>) })
  const income = <T extends Row>(): Column<T>[] => (money ? [sum<T>('fee', L('Кешбек для Sauda', 'Sauda кешбэгі', 'Cashback for Sauda'), r => r.fee)] : [])
  const T = { orders: L('Заказы', 'Тапсырыстар', 'Orders'), shops: L('Покупали', 'Сатып алғандар', 'Active clients'), packs: L('Упаковок', 'Қаптама', 'Packs'), avg: L('Средний заказ', 'Орташа тапсырыс', 'Average order'), sum: L('Оборот, ₸', 'Айналым, ₸', 'Turnover, ₸'), clients: L('Клиенты', 'Клиенттер', 'Clients') }
  const xSum = <T extends Row>(): Cols<T> => [[T.sum, r => r.sum], ...(p.prev ? [[`${spanText(p.prev)}, ₸`, (r: T) => r.prev ?? 0]] as Cols<T> : [])]
  const xIncome = <T extends Row>(): Cols<T> => (money ? [[L('Кешбек для Sauda, ₸', 'Sauda кешбэгі, ₸', 'Cashback for Sauda, ₸'), r => r.fee]] : [])

  const title = L('Аналитика', 'Аналитика', 'Analytics')
  const tabs: Record<Tab, string> = { sales: L('Продажи', 'Сатылым', 'Sales'), products: L('Товары', 'Тауарлар', 'Products'), clients: T.clients, agents: L('Агенты', 'Агенттер', 'Agents'), areas: L('Районы', 'Аудандар', 'Districts') }
  const page = (excel: ReactNode, body: ReactNode, extra?: ReactNode) => (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={title} sub={`${p.title}, ${L('доставленные заказы', 'жеткізілген тапсырыстар', 'delivered orders')}`} actions={excel} />
      <PeriodPicker p={p} first={first} />
      <Tabs value={tab} onPick={t => set({ tab: t === 'sales' ? '' : t, sort: '', state: '', q: '' })} items={(Object.keys(tabs) as Tab[]).map(id => ({ id, label: tabs[id] }))} />
      <div className="flex flex-wrap items-center gap-2">
        {extra}
        {FILTERS[tab].map(f => <FilterSelect key={f} label={names[f].t} value={get(f)} options={names[f].o} onPick={v => set({ [f]: v })} />)}
        <ClearFilters keys={['q', 'state', ...FILTERS[tab]]} />
      </div>
      {body}
    </div>
  )
  /** A tab that is one table. */
  const list = <R extends Row>(name: string, rows: R[], columns: Column<R>[], cols: Cols<R>, to?: (r: R) => string, extra?: ReactNode, top?: ReactNode) =>
    page(<ExcelList name={`${title}, ${name}, ${p.title},`} rows={rows} columns={columns} cols={cols} />,
      <>{top}<Table rows={rows} columns={columns} rowKey={r => r.id} to={to} empty={L('За этот период продаж нет', 'Бұл кезеңде сатылым жоқ', 'No sales in this period')} /></>, extra)

  if (tab === 'products') {
    const sold = get('state'), rows = rowsBy(lines, p, l => l.p.id, SM.D.products.filter((x: any) => !SM.hiddenBy(x) && (['cat', 'brand', 'factory'] as const).every(k => !on(k) || x[k] === on(k))).map((x: any) => x.id))
      .filter(r => { const x = SM.prod(r.id); return (!q || SM.pname(x).toLowerCase().includes(q) || x.barcode.includes(q)) && (!sold || (sold === 'yes') === r.sum > 0) })
    const cat = (r: Row): string => names.cat.o.find(c => c[0] === SM.prod(r.id).cat)?.[1] ?? ''
    return list(tabs.products, rows, [
      { id: 'p', title: L('Товар', 'Тауар', 'Product'), sort: r => SM.pname(r.id), cell: r => { const x = SM.prod(r.id); return <span className="flex w-[280px] gap-3"><ProductThumb p={x} /><span className="min-w-0"><b className="block font-semibold">{SM.pname(x)}</b><span className="text-[13px] text-muted">{x.barcode}</span></span></span> } },
      { id: 'cat', title: names.cat.t, sort: cat, cell: cat },
      num('packs', T.packs, r => r.packs), num('orders', T.orders, r => r.orders), num('shops', T.shops, r => r.shops), ...turnover<Row>(), shareCol(), ...income<Row>(),
    ], [[L('Товар', 'Тауар', 'Product'), r => SM.pname(r.id)], [L('Штрихкод', 'Штрихкод', 'Barcode'), r => SM.prod(r.id).barcode], [names.cat.t, cat], [names.brand.t, r => SM.brand(SM.prod(r.id).brand)?.name ?? ''], [T.packs, r => r.packs], [T.orders, r => r.orders], [T.shops, r => r.shops], ...xSum<Row>(), [`${L('Доля', 'Үлесі', 'Share')}, %`, share], ...xIncome<Row>()],
    canSee('products') ? r => `/admin/products/${r.id}` : undefined, <>
      <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Товар, штрихкод', 'Тауар, штрихкод', 'Product, barcode')} />
      <FilterSelect label={tabs.sales} value={sold} options={[['yes', L('Продавались', 'Сатылды', 'Sold')], ['no', L('Без продаж', 'Сатылмады', 'No sales')]]} onPick={v => set({ state: v })} />
    </>)
  }

  if (tab === 'clients') {
    const found = clientRows(all, p).filter(r => { const s = SM.shop(r.id); return fits(r) && (!q || [SM.nm(s.name), s.bin, s.phone].some(x => String(x ?? '').toLowerCase().includes(q))) })
    const st = (Object.keys(BUYER) as Buyer[]).find(s => s === get('state')), rows = found.filter(r => !st || r.st === st), area = (r: ClientRow) => dirLabel('districts', r.area)
    return list(tabs.clients, rows, [
      { id: 'c', title: L('Клиент', 'Клиент', 'Client'), sort: r => SM.nm(SM.shop(r.id).name), cell: r => <b className="font-semibold">{SM.nm(SM.shop(r.id).name)}</b> },
      { id: 'st', title: L('Покупки', 'Сатып алу', 'Purchases'), sort: r => r.st, cell: r => <span className={`font-medium ${BUYER[r.st].cls}`}>{BUYER[r.st].t()}</span> },
      { id: 'agent', title: names.agent.t, sort: r => agentName(r.agent), cell: r => agentName(r.agent) || '—' },
      { id: 'area', title: names.area.t, sort: area, cell: r => area(r) || '—' },
      { id: 'last', title: L('Последняя доставка', 'Соңғы жеткізу', 'Last delivery'), sort: r => r.last, cell: r => (r.last ? SM.date(r.last, true) : '—') },
      num('orders', T.orders, r => r.orders), sum('avg', T.avg, avgOf), ...turnover<ClientRow>(),
    ], [[L('Клиент', 'Клиент', 'Client'), r => SM.nm(SM.shop(r.id).name)], [L('БИН', 'БСН', 'BIN'), r => SM.shop(r.id).bin ?? ''], [L('Покупки', 'Сатып алу', 'Purchases'), r => BUYER[r.st].t()], [names.agent.t, r => agentName(r.agent)], [names.area.t, area], [L('Последняя доставка', 'Соңғы жеткізу', 'Last delivery'), r => r.last], [T.orders, r => r.orders], [T.avg + ', ₸', avgOf], ...xSum<ClientRow>()],
    r => `/admin/clients/${r.id}`,
    <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Клиент, БИН, телефон', 'Клиент, БСН, телефон', 'Client, BIN, phone')} />,
    <div className="flex gap-3">
      {(Object.keys(BUYER) as Buyer[]).map(s => (
        <button key={s} type="button" aria-pressed={st === s} onClick={() => set({ state: st === s ? '' : s })} className={`flex-1 rounded-2xl bg-white px-5 py-4 text-left ring-1 ${st === s ? 'ring-brand' : 'ring-transparent hover:ring-line'}`}>
          <b className="block text-[24px] font-bold tracking-[-0.4px]">{found.filter(r => r.st === s).length}</b><span className="block text-[13px] text-muted">{BUYER[s].t()}</span>
        </button>))}
    </div>)
  }

  if (tab === 'agents') return list(tabs.agents, agentRows(lines, p, all), [
    { id: 'a', title: names.agent.t, sort: r => agentName(r.id), cell: r => <b className="font-semibold">{agentName(r.id) || L('Без агента', 'Агентсіз', 'No agent')}</b> },
    num<AgentRow>('clients', T.clients, r => r.clients), num('shops', T.shops, r => r.shops), num('fresh', L('Новые', 'Жаңа', 'New'), r => r.fresh), num('visits', L('Визиты', 'Сапарлар', 'Visits'), r => r.visits),
    num('orders', T.orders, r => r.orders), sum('avg', T.avg, avgOf), ...turnover<AgentRow>(), shareCol(),
  ], [[names.agent.t, r => agentName(r.id)], [T.clients, r => r.clients], [T.shops, r => r.shops], [L('Новые', 'Жаңа', 'New'), r => r.fresh], [L('Визиты', 'Сапарлар', 'Visits'), r => r.visits], [T.orders, r => r.orders], [T.avg + ', ₸', avgOf], ...xSum<AgentRow>(), [`${L('Доля', 'Үлесі', 'Share')}, %`, share]], canSee('agents') ? r => `/admin/agents/${r.id}` : undefined)

  const plain = (name: string, rows: Row[], label: (r: Row) => string, extra?: ReactNode, top?: ReactNode, time = false) => list(name, rows, [
    { id: 'n', title: tab === 'areas' ? names.area.t : group === 'time' ? { day: L('День', 'Күн', 'Day'), month: L('Месяц', 'Ай', 'Month'), year: L('Год', 'Жыл', 'Year') }[chart.unit] : names[group].t, sort: time ? r => r.id : label, cell: r => <b className="font-semibold">{label(r) || '—'}</b> },
    num('packs', T.packs, r => r.packs), num('orders', T.orders, r => r.orders), num('shops', T.shops, r => r.shops), sum('avg', T.avg, avgOf), ...(time ? [sum<Row>('sum', L('Оборот', 'Айналым', 'Turnover'), r => r.sum, true)] : [...turnover<Row>(), shareCol<Row>()]), ...income<Row>(),
  ], [[name, label], [T.packs, r => r.packs], [T.orders, r => r.orders], [T.shops, r => r.shops], [T.avg + ', ₸', avgOf], ...(time ? [[T.sum, (r: Row) => r.sum]] as Cols<Row> : [...xSum<Row>(), [`${L('Доля', 'Үлесі', 'Share')}, %`, share]] as Cols<Row>), ...xIncome<Row>()], undefined, extra, top)

  if (tab === 'areas') return plain(tabs.areas, rowsBy(lines, p, l => l.area), r => dirLabel('districts', r.id))

  const groups: [Group, string][] = [['time', L('По датам', 'Күні бойынша', 'By date')], ['cat', L('По категориям', 'Санат бойынша', 'By category')], ['brand', L('По брендам', 'Бренд бойынша', 'By brand')], ['factory', L('По производителям', 'Өндіруші бойынша', 'By producer')]]
  const top = (
    <>
      <Card title={L('Оборот', 'Айналым', 'Turnover')}><SalesBars bars={chart.bars} unit={chart.unit} focus={p.by === 'day' ? p.at : undefined} /></Card>
      <div role="group" aria-label={L('Показать', 'Көрсету', 'Show')} className="flex h-10 w-max rounded-[10px] border border-line bg-white p-[3px]">
        {groups.map(([id, t]) => <button key={id} type="button" aria-pressed={group === id} onClick={() => set({ group: id === 'time' ? '' : id, sort: '' })} className={`whitespace-nowrap rounded-[7px] px-3.5 text-[14px] font-medium ${group === id ? 'bg-brand-050 text-brand' : 'text-ink/70 hover:text-ink'}`}>{t}</button>)}
      </div>
    </>)
  if (group === 'time') return plain(groups[0][1], chart.rows.filter(r => p.by !== 'day' || r.id === p.at).reverse(), r => barTitle(chart.unit, r.id), undefined, top, true)
  return plain(groups.find(g => g[0] === group)![1], rowsBy(lines, p, l => l.p[group]), r => names[group].o.find(x => x[0] === r.id)?.[1] ?? '', undefined, top)
}

/** «+12%», green or red; «—» when there is nothing to compare with. */
function Growth({ n }: { n: number | null }) {
  const SM = useSM()
  if (n == null) return <span className="text-muted">—</span>
  return <span className={`font-medium ${n > 0 ? 'text-[#16803C]' : n < 0 ? 'text-[#D92D20]' : 'text-muted'}`}>{n > 0 ? '+' : n < 0 ? '−' : ''}{SM.num(Math.abs(n))}%</span>
}
