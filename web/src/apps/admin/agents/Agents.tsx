import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirNames } from '../../../sm/directories'
import { agentStats, zoneOf } from '../../agent/agentData'
import { clientsOf } from '../../agent/clientData'
import { bossOf } from '../../../sm/staff'
import { can } from '../access'
import { accountText } from '../delivery/Couriers'
import { digits } from '../delivery/deliveryData'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { agents, type Agent } from './agentsData'

type Row = Agent & { clients: number; k: ReturnType<typeof agentStats> }

/** /admin/agents — agents and their month. */
export function Agents() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase(), name = (a: Agent): string => SM.nm(a.name)
  const rows: Row[] = agents().filter(a => (!get('status') || !!a.off === (get('status') === 'off')) && (!get('area') || a.areas.includes(get('area')))
    && (!q || name(a).toLowerCase().includes(q) || (/^\d{3,}$/.test(digits(q)) && digits(a.phone).includes(digits(q)))))
    .map(a => ({ ...a, clients: clientsOf(a.id).length, k: agentStats(a.id) }))
  const none = <span className="text-muted">—</span>
  const columns: Column<Row>[] = [
    { id: 'name', title: L('Агент', 'Агент', 'Agent'), sort: name, cell: a => <><Link to={`/admin/agents/${a.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(a)}</Link><span className="block whitespace-nowrap text-[13px] tabular-nums text-muted">{a.phone}</span></> },
    { id: 'zone', title: L('Районы', 'Аудандар', 'Districts'), sort: zoneOf, cell: zoneOf },
    { id: 'clients', title: L('Клиентов', 'Клиент', 'Clients'), right: true, sort: a => a.clients, cell: a => a.clients || none },
    { id: 'done', title: L('Подключено / план', 'Қосылды / жоспар', 'Connected / plan'), right: true, sort: a => a.k.onboarded, cell: a => <span className={a.k.plan && a.k.onboarded >= a.k.plan ? 'font-medium text-[#16803C]' : ''}>{a.k.onboarded} / {a.k.plan}</span> },
    { id: 'first', title: L('Первые заказы', 'Алғашқы тапсырыс', 'First orders'), right: true, sort: a => a.k.first, cell: a => a.k.first || none },
    { id: 'visits', title: L('Визиты сегодня', 'Бүгінгі сапар', 'Visits today'), right: true, sort: a => a.k.visits, cell: a => (a.k.visits ? `${a.k.visitsDone} ${L('из', '/', 'of')} ${a.k.visits}` : none) },
    { id: 'bonus', title: L('Бонус за месяц', 'Айлық бонус', 'Bonus this month'), right: true, sort: a => a.k.bonus, cell: a => (a.k.bonus ? SM.money(a.k.bonus) : none) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: a => Number(!!a.off), cell: a => <span className={`font-medium ${a.off ? 'text-muted' : 'text-[#16803C]'}`}>{accountText(a.off)}</span> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Агенты', 'Агенттер', 'Agents')} actions={<>
        <ExcelList name={L('Агенты', 'Агенттер', 'Agents')} rows={rows} columns={columns} cols={[
          [L('Агент', 'Агент', 'Agent'), name], [L('Телефон', 'Телефон', 'Phone'), a => a.phone], [L('Районы', 'Аудандар', 'Districts'), zoneOf], [L('Клиентов', 'Клиент', 'Clients'), a => a.clients],
          [L('Подключено', 'Қосылды', 'Connected'), a => a.k.onboarded], [L('План', 'Жоспар', 'Plan'), a => a.k.plan], [L('Первые заказы', 'Алғашқы тапсырыс', 'First orders'), a => a.k.first],
          [L('Визиты сегодня', 'Бүгінгі сапар', 'Visits today'), a => a.k.visits], [L('Из них завершено', 'Аяқталғаны', 'Of them done'), a => a.k.visitsDone], [L('Бонус за месяц, ₸', 'Айлық бонус, ₸', 'Bonus this month, ₸'), a => a.k.bonus],
          [L('Руководитель', 'Басшы', 'Manager'), a => SM.nm(bossOf(a, 'agents')?.name ?? '')], [L('Работает с', 'Жұмыс бастады', 'Since'), a => a.since], [L('Статус', 'Күйі', 'Status'), a => accountText(a.off)]]} />
        {can('agents', 'create') && <Btn look="primary" onClick={() => nav('/admin/agents/new')}>{L('Добавить агента', 'Агент қосу', 'Add an agent')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Имя, телефон', 'Аты, телефон', 'Name, phone')} />
        <FilterSelect label={L('Район', 'Аудан', 'District')} value={get('area')} options={dirNames('districts')} onPick={v => set({ area: v })} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['on', accountText()], ['off', accountText(true)]]} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'area', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={a => a.id} to={a => `/admin/agents/${a.id}`} empty={L('Агентов не найдено', 'Агент табылмады', 'No agents found')} />
    </div>
  )
}
