import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { isSystem, PAGES, roles, type Role } from '../../../sm/roles'
import { can, roleName } from '../access'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { changes, peopleOf, rightsSheet, seen } from './roleData'

export const kindText = (id: string) => (isSystem(id) ? L('Системная', 'Жүйелік', 'System') : L('Своя', 'Өз рөлі', 'Custom'))

/** /admin/roles — a role opens its rights. */
export function RoleList() {
  useSM()
  const { get, set } = useQuery(), nav = useNavigate(), q = get('q').trim().toLowerCase(), name = (r: Role) => roleName(r.id)
  const rows = roles().filter(r => (!q || name(r).toLowerCase().includes(q)) && (!get('kind') || isSystem(r.id) === (get('kind') === 'sys')))
  const t = { name: L('Роль', 'Рөл', 'Role'), kind: L('Тип', 'Түрі', 'Type'), people: L('Сотрудников', 'Қызметкер', 'People'), seen: L('Видит разделов', 'Көретін бөлім', 'Sections seen'), changes: L('Работает в разделах', 'Жұмыс істейтін бөлім', 'Sections worked in') }
  const columns: Column<Role>[] = [
    { id: 'name', title: t.name, sort: name, cell: r => <Link to={`/admin/roles/${r.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(r)}</Link> },
    { id: 'kind', title: t.kind, sort: r => kindText(r.id), cell: r => <span className={isSystem(r.id) ? 'text-muted' : ''}>{kindText(r.id)}</span> },
    { id: 'people', title: t.people, right: true, sort: r => peopleOf(r.id).length, cell: r => peopleOf(r.id).length },
    { id: 'seen', title: t.seen, right: true, sort: seen, cell: r => <>{seen(r)} <span className="text-muted">{L('из', '/', 'of')} {PAGES.length}</span></> },
    { id: 'changes', title: t.changes, right: true, sort: changes, cell: changes },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Роли', 'Рөлдер', 'Roles')} actions={<>
        <ExcelList name={L('Роли', 'Рөлдер', 'Roles')} rows={rows} columns={columns} more={rows.length ? [rightsSheet(rows, name)] : []}
          cols={[[t.name, name], [t.kind, r => kindText(r.id)], [t.people, r => peopleOf(r.id).length], [t.seen, seen], [t.changes, changes]]} />
        {can('roles', 'create') && <Btn look="primary" onClick={() => nav('/admin/roles/new')}>{L('Создать роль', 'Рөл жасау', 'New role')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название', 'Атауы', 'Name')} />
        <FilterSelect label={t.kind} value={get('kind')} options={[['sys', kindText('admin')], ['own', kindText('')]]} onPick={v => set({ kind: v })} />
        <ClearFilters keys={['q', 'kind']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => r.id} to={r => `/admin/roles/${r.id}`} empty={L('Ролей не найдено', 'Рөл табылмады', 'No roles found')} />
    </div>
  )
}
