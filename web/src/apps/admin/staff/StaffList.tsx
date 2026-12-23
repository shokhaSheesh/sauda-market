import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { loginOf } from '../../../sm/accounts'
import { roles } from '../../../sm/roles'
import { staff } from '../../../sm/staff'
import { whName } from '../../../sm/warehouses'
import { can, roleName, rolesText } from '../access'
import { accountText } from '../delivery/Couriers'
import { couriers, digits } from '../delivery/deliveryData'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'

type Person = { id: string; name: string; phone: string; roles: string[]; role: string; wh: string; since: string; off?: boolean; to: string }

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
    && (!q || p.name.toLowerCase().includes(q) || loginOf(p.id).includes(q) || p.phone.includes(q) || (/^\+?[\d ]{3,}$/.test(q) && digits(p.phone).includes(q.replace(/\D/g, '')))))
  const columns: Column<Person>[] = [
    { id: 'name', title: L('Имя', 'Аты-жөні', 'Name'), sort: p => p.name, cell: p => <Link to={p.to} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{p.name}</Link> },
    { id: 'phone', title: L('Телефон', 'Телефон', 'Phone'), cell: p => <span className="whitespace-nowrap tabular-nums">{p.phone}</span> },
    { id: 'login', title: L('Логин', 'Логин', 'Login'), sort: p => loginOf(p.id), cell: p => loginOf(p.id) || '—' },
    { id: 'role', title: L('Роль', 'Рөлі', 'Role'), sort: p => p.role, cell: p => <>{p.role}{p.wh && <span className="block text-[13px] text-muted">{p.wh}</span>}</> },
    { id: 'since', title: L('Работает с', 'Жұмыс бастады', 'Since'), sort: p => p.since, cell: p => <span className="whitespace-nowrap">{SM.date(p.since, true)}</span> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: p => Number(!!p.off), cell: p => <span className={`font-medium ${p.off ? 'text-muted' : 'text-[#16803C]'}`}>{accountText(p.off)}</span> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Сотрудники', 'Қызметкерлер', 'Staff')} actions={<>
        <ExcelList name={L('Сотрудники', 'Қызметкерлер', 'Staff')} rows={rows} columns={columns} cols={[
          [L('Имя', 'Аты-жөні', 'Name'), p => p.name], [L('Телефон', 'Телефон', 'Phone'), p => p.phone], [L('Логин', 'Логин', 'Login'), p => loginOf(p.id)], [L('Роль', 'Рөлі', 'Role'), p => p.role], [L('Склад', 'Қойма', 'Warehouse'), p => p.wh],
          [L('Работает с', 'Жұмыс бастады', 'Since'), p => p.since], [L('Статус', 'Күйі', 'Status'), p => accountText(p.off)]]} />
        {can('staff', 'create') && <Btn look="primary" onClick={() => nav('/admin/staff/new')}>{L('Добавить сотрудника', 'Қызметкер қосу', 'Add a person')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Имя, телефон, логин', 'Аты, телефон, логин', 'Name, phone, login')} />
        <FilterSelect label={L('Роль', 'Рөлі', 'Role')} value={get('role')} options={[...roles().map((r): [string, string] => [r.id, roleName(r.id)]), ['agent', agent], ['courier', courier]]} onPick={v => set({ role: v })} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['on', accountText()], ['off', accountText(true)]]} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'role', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={p => p.to} to={p => p.to} empty={L('Сотрудников не найдено', 'Қызметкер табылмады', 'Nobody found')} />
    </div>
  )
}
