import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { staff, type RoleId } from '../../../sm/staff'
import { whName } from '../../../sm/warehouses'
import { Icon } from '../../../ui/Icon'
import { GROUPS, ROLES, roleName, rolesText } from '../access'
import { accountText } from '../delivery/Couriers'
import { couriers, digits } from '../delivery/deliveryData'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'

type Person = { id: string; name: string; phone: string; roles: string[]; role: string; wh: string; since: string; off?: boolean; to: string }

function StaffTabs({ value }: { value: 'list' | 'roles' }) {
  const nav = useNavigate()
  return <Tabs value={value} onPick={id => nav(id === 'list' ? '/admin/staff' : '/admin/staff/roles', { replace: true })}
    items={[{ id: 'list', label: L('Сотрудники', 'Қызметкерлер', 'Staff') }, { id: 'roles', label: L('Роли и доступ', 'Рөлдер мен қолжетімділік', 'Roles and access') }]} />
}

/** /admin/staff — everyone who has an account: the panel, agents and couriers (their own pages). */
export function StaffList() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate(), q = get('q').trim().toLowerCase()
  const agent = L('Агент', 'Агент', 'Agent'), courier = L('Доставщик', 'Курьер', 'Courier')
  const all: Person[] = [
    ...staff().map(s => ({ ...s, name: SM.nm(s.name) as string, role: rolesText(s), wh: s.wh ? whName(s.wh) : '', to: `/admin/staff/${s.id}` })),
    ...SM.agents().map((a: any) => ({ ...a, name: SM.nm(a.name), roles: ['agent'], role: agent, wh: '', to: `/admin/agents/${a.id}` })),
    ...couriers().map(c => ({ ...c, name: SM.nm(c.name) as string, roles: ['courier'], role: courier, wh: '', to: `/admin/couriers/${c.id}` })),
  ]
  const rows = all.filter(p => (!get('role') || p.roles.includes(get('role'))) && (!get('status') || !!p.off === (get('status') === 'off'))
    && (!q || p.name.toLowerCase().includes(q) || p.phone.includes(q) || (/^\+?[\d ]{3,}$/.test(q) && digits(p.phone).includes(q.replace(/\D/g, '')))))
  const columns: Column<Person>[] = [
    { id: 'name', title: L('Имя', 'Аты-жөні', 'Name'), sort: p => p.name, cell: p => <Link to={p.to} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{p.name}</Link> },
    { id: 'phone', title: L('Телефон', 'Телефон', 'Phone'), cell: p => <span className="whitespace-nowrap tabular-nums">{p.phone}</span> },
    { id: 'role', title: L('Роль', 'Рөлі', 'Role'), sort: p => p.role, cell: p => <>{p.role}{p.wh && <span className="block text-[13px] text-muted">{p.wh}</span>}</> },
    { id: 'since', title: L('Работает с', 'Жұмыс бастады', 'Since'), sort: p => p.since, cell: p => <span className="whitespace-nowrap">{SM.date(p.since, true)}</span> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: p => Number(!!p.off), cell: p => <span className={`font-medium ${p.off ? 'text-muted' : 'text-[#16803C]'}`}>{accountText(p.off)}</span> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Сотрудники', 'Қызметкерлер', 'Staff')} actions={<>
        <ExcelList name={L('Сотрудники', 'Қызметкерлер', 'Staff')} rows={rows} columns={columns} cols={[
          [L('Имя', 'Аты-жөні', 'Name'), p => p.name], [L('Телефон', 'Телефон', 'Phone'), p => p.phone], [L('Роль', 'Рөлі', 'Role'), p => p.role], [L('Склад', 'Қойма', 'Warehouse'), p => p.wh],
          [L('Работает с', 'Жұмыс бастады', 'Since'), p => p.since], [L('Статус', 'Күйі', 'Status'), p => accountText(p.off)]]} />
        <Btn look="primary" onClick={() => nav('/admin/staff/new')}>{L('Добавить сотрудника', 'Қызметкер қосу', 'Add a person')}</Btn>
      </>} />
      <StaffTabs value="list" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Имя, телефон', 'Аты, телефон', 'Name, phone')} />
        <FilterSelect label={L('Роль', 'Рөлі', 'Role')} value={get('role')} options={[...ROLES.map((r): [string, string] => [r, roleName(r)]), ['agent', agent], ['courier', courier]]} onPick={v => set({ role: v })} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['on', accountText()], ['off', accountText(true)]]} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'role', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={p => p.to} to={p => p.to} empty={L('Сотрудников не найдено', 'Қызметкер табылмады', 'Nobody found')} />
    </div>
  )
}

/** /admin/staff/roles — what each role can do. Read from the same table that the sidebar and the pages use. */
export function Roles() {
  useSM()
  const rows = GROUPS.flatMap(g => g.pages.map(p => ({ ...p, group: g.label() })))
  type Row = (typeof rows)[number]
  const text = (r: Row, role: RoleId) => ({ edit: L('Работает', 'Жұмыс істейді', 'Works'), view: L('Смотрит', 'Қарайды', 'Views'), '': '' })[r.access[role] ?? '']
  const columns: Column<Row>[] = [
    { id: 'page', title: L('Раздел', 'Бөлім', 'Section'), cell: r => <span className="flex items-center gap-2.5"><Icon name={r.icon} size={18} className="shrink-0 text-muted" /><span><b className="font-semibold">{r.label()}</b><span className="block text-[13px] text-muted">{r.group}</span></span></span> },
    ...ROLES.map((role): Column<Row> => ({ id: role, title: roleName(role), cell: r => <span className={r.access[role] === 'edit' ? 'font-medium text-[#16803C]' : r.access[role] ? '' : 'text-muted'}>{text(r, role) || '—'}</span> })),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Сотрудники', 'Қызметкерлер', 'Staff')} actions={
        <ExcelList name={L('Роли и доступ', 'Рөлдер мен қолжетімділік', 'Roles and access')} rows={rows} columns={columns} cols={[[L('Раздел', 'Бөлім', 'Section'), r => r.label()], ...ROLES.map((role): [string, (r: Row) => string] => [roleName(role), r => text(r, role)])]} />} />
      <StaffTabs value="roles" />
      <p className="text-[14px] text-muted">{L('Если ролей несколько, действует самый широкий доступ. Доход Sauda видят админ и кассир.', 'Рөл бірнешеу болса, ең кең қолжетімділік әрекет етеді. Sauda табысын әкімші мен кассир көреді.', 'With several roles, the widest access counts. Sauda’s income is visible to the admin and the cashier.')}</p>
      <Table rows={rows} columns={columns} rowKey={r => r.id} empty="" />
    </div>
  )
}
