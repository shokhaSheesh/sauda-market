import { useSM, L } from '../../../sm/useSM'
import { dirList } from '../../../sm/directories'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { DIRS } from './dirData'

type Row = (typeof DIRS)[number]
/** /admin/directories — every option list used in the apps. */
export function Directories() {
  const SM = useSM(), { get, set } = useQuery(), q = get('q').trim().toLowerCase()
  const on = (r: Row) => dirList(r.key).filter(x => !x.off).length
  const names = (r: Row) => dirList(r.key).filter(x => !x.off).map(x => SM.tx(x.n)).join(', ')
  const rows = DIRS.filter(r => !q || `${r.t()} ${r.where()} ${names(r)}`.toLowerCase().includes(q))
  const columns: Column<Row>[] = [
    { id: 'name', title: L('Справочник', 'Анықтамалық', 'Directory'), sort: r => r.t(), cell: r => <><b className="font-semibold">{r.t()}</b><span className="block max-w-[460px] truncate text-[13px] text-muted">{names(r)}</span></> },
    { id: 'where', title: L('Где выбирают', 'Қайда таңдалады', 'Where it is chosen'), cell: r => r.where() },
    { id: 'n', title: L('Значений', 'Мәндер', 'Options'), sort: on, right: true, cell: on },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Справочники', 'Анықтамалықтар', 'Directories')} actions={
        <ExcelList name={L('Справочники', 'Анықтамалықтар', 'Directories')} rows={rows} columns={columns} cols={[[L('Справочник', 'Анықтамалық', 'Directory'), r => r.t()], [L('Где выбирают', 'Қайда таңдалады', 'Where it is chosen'), r => r.where()], [L('Значений', 'Мәндер', 'Options'), on], [L('Значения', 'Мәндері', 'Values'), names]]} />} />
      <div className="flex items-center gap-2"><SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Справочник или значение', 'Анықтамалық не мән', 'Directory or option')} /><ClearFilters keys={['q']} /></div>
      <Table rows={rows} columns={columns} rowKey={r => r.key} to={r => `/admin/directories/${r.key}`} empty={L('Ничего не найдено', 'Ештеңе табылмады', 'Nothing found')} />
    </div>
  )
}
