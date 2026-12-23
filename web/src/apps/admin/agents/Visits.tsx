import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { allVisits, GOAL, recOf, VSTATE, vState, type Visit, type VState } from '../../agent/agentData'
import { can } from '../access'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { addedBy, agentName, agents, clashes } from './agentsData'
import { VisitDialog } from './VisitDialog'

export const STATES: VState[] = ['plan', 'work', 'done', 'off']
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
export const stateText = (v: VState): string => (v === 'plan' ? L('Запланирован', 'Жоспарланған', 'Planned') : cap(VSTATE[v].label()))
export const stateCls = (v: VState): string => (v === 'plan' ? 'text-brand' : VSTATE[v].cls)

/** Title row shared by the list and the week. */
export function VisitsHead({ value, excel }: { value: 'list' | 'week'; excel?: ReactNode }) {
  const nav = useNavigate(), [add, setAdd] = useState(false)
  return (
    <>
      <PageHead title={L('Визиты', 'Сапарлар', 'Visits')} actions={<>{excel}{can('visits', 'create') && <Btn look="primary" onClick={() => setAdd(true)}>{L('Добавить визит', 'Сапар қосу', 'Add a visit')}</Btn>}</>} />
      <Tabs value={value} onPick={v => nav(v === 'week' ? '/admin/visits/week' : '/admin/visits')} items={[{ id: 'list', label: L('Список', 'Тізім', 'List') }, { id: 'week', label: L('Неделя', 'Апта', 'Week') }]} />
      {add && <VisitDialog onClose={() => setAdd(false)} />}
    </>
  )
}

/** /admin/visits — every agent's visits. */
export function Visits() {
  useSM()
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <VisitTable of={allVisits()} name={L('Визиты', 'Сапарлар', 'Visits')} head={excel => <VisitsHead value="list" excel={excel} />} />
    </div>
  )
}

/** Filters, Excel and the table; also a tab of the agent's page. */
export function VisitTable({ of, name, hideAgent, head }: { of: Visit[]; name: string; hideAgent?: boolean; head?: (excel: ReactNode) => ReactNode }) {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to'), at = (v: Visit) => `${v.date}T${v.time}`, shop = (v: Visit): string => SM.nm(SM.shop(v.shop).name)
  // today and later first (nearest on top), then the past ones, newest first
  const ahead = (v: Visit) => v.date >= SM.TODAY
  const rows = of.filter(v => (!q || shop(v).toLowerCase().includes(q)) && (!from || (at(v) >= from && at(v) <= to)) && (!get('agent') || v.agent === get('agent')) && (!get('goal') || v.goal === get('goal')) && (!get('vs') || vState(v) === get('vs')))
    .sort((a, b) => (ahead(a) !== ahead(b) ? (ahead(a) ? -1 : 1) : ahead(a) ? at(a).localeCompare(at(b)) : at(b).localeCompare(at(a))))
  const twice = clashes(of), order = (v: Visit) => recOf(v)?.order ?? ''
  const columns: Column<Visit>[] = [
    { id: 'date', title: L('Дата', 'Күні', 'Date'), sort: at, cell: v => <span className="whitespace-nowrap"><Link to={`/admin/visits/${v.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{v.date === SM.TODAY ? L('Сегодня', 'Бүгін', 'Today') : SM.date(v.date)}, {v.time}</Link>
      {twice.has(v.id) && <span className="block text-[13px] text-[#A35A00]">{L('два визита в одно время', 'бір уақытта екі сапар', 'two visits at one time')}</span>}</span> },
    { id: 'shop', title: L('Клиент', 'Клиент', 'Client'), sort: shop, cell: v => <Link to={`/admin/clients/${v.shop}`} onClick={e => e.stopPropagation()} className="hover:text-brand">{shop(v)}</Link> },
    ...(hideAgent ? [] : [{ id: 'agent', title: L('Агент', 'Агент', 'Agent'), sort: (v: Visit) => agentName(v.agent), cell: (v: Visit) => agentName(v.agent) }]),
    { id: 'goal', title: L('Цель', 'Мақсаты', 'Goal'), sort: v => GOAL[v.goal](), cell: v => GOAL[v.goal]() },
    { id: 'by', title: L('Добавил', 'Қосқан', 'Added by'), sort: addedBy, cell: addedBy },
    { id: 'vs', title: L('Статус', 'Күйі', 'Status'), sort: v => STATES.indexOf(vState(v)), cell: v => <span className={`whitespace-nowrap font-medium ${stateCls(vState(v))}`}>{stateText(vState(v))}</span> },
  ]
  const excel = <ExcelList name={name} rows={rows} columns={columns} cols={[
          [L('Дата', 'Күні', 'Date'), at], [L('Клиент', 'Клиент', 'Client'), shop], [L('Агент', 'Агент', 'Agent'), v => agentName(v.agent)], [L('Цель', 'Мақсаты', 'Goal'), v => GOAL[v.goal]()], [L('Добавил', 'Қосқан', 'Added by'), addedBy],
          [L('Начат', 'Басталды', 'Started'), v => recOf(v)?.start ?? ''], [L('Завершён', 'Аяқталды', 'Finished'), v => recOf(v)?.done ?? ''], [L('Заказ', 'Тапсырыс', 'Order'), order], [L('Комментарий', 'Пікір', 'Comment'), v => recOf(v)?.note ?? ''],
          [L('Статус', 'Күйі', 'Status'), v => stateText(vState(v))]]} />
  return (
    <>
      {head?.(excel)}
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название клиента', 'Клиент атауы', 'Client name')} />
        <PeriodFilter ahead from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        {!hideAgent && <FilterSelect label={L('Агент', 'Агент', 'Agent')} value={get('agent')} options={agents().map((a): [string, string] => [a.id, SM.nm(a.name)])} onPick={v => set({ agent: v })} />}
        <FilterSelect label={L('Цель', 'Мақсаты', 'Goal')} value={get('goal')} options={(Object.keys(GOAL) as Visit['goal'][]).map((g): [string, string] => [g, GOAL[g]()])} onPick={v => set({ goal: v })} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('vs')} options={STATES.map((s): [string, string] => [s, stateText(s)])} onPick={v => set({ vs: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'agent', 'goal', 'vs']} />
        {!head && <span className="ml-auto">{excel}</span>}
      </div>
      <Table rows={rows} columns={columns} rowKey={v => v.id} to={v => `/admin/visits/${v.id}`} empty={L('Визитов не найдено', 'Сапар табылмады', 'No visits found')} />
    </>
  )
}
