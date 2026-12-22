import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirOptions } from '../../../sm/directories'
import { canEdit } from '../access'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { ExcelList } from '../ui/Excel'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { inWh, whColumn, WhFilter } from '../ui/Warehouse'
import { areasText, courierName, kgText, VAN, vanCols, vans, vanState, whOfVan, type Van, type VanState } from './loadData'

/** /admin/vehicles — the delivery vans. */
export function Vehicles() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase()
  const rows = vans().filter(v => inWh(whOfVan(v)) && (!q || [v.plate, v.plate.replace(/\s/g, ''), v.model, courierName(v)].some(x => x.toLowerCase().includes(q)))
    && (!get('status') || vanState(v) === get('status')) && (!get('district') || v.areas.includes(get('district'))) && (!get('cool') || v.cool === (get('cool') === 'yes')))
  const columns: Column<Van>[] = [
    { id: 'plate', title: L('Машина', 'Көлік', 'Van'), sort: v => v.plate, cell: v => <><Link to={`/admin/vehicles/${v.id}`} onClick={e => e.stopPropagation()} className="whitespace-nowrap font-semibold hover:text-brand">{v.plate}</Link><span className="block text-[13px] text-muted">{v.model}</span></> },
    { id: 'courier', title: L('Доставщик', 'Курьер', 'Courier'), sort: courierName, cell: v => courierName(v) || <span className="text-muted">—</span> },
    ...whColumn(whOfVan),
    { id: 'areas', title: L('Районы', 'Аудандар', 'Districts'), cell: areasText },
    { id: 'kg', title: L('Грузоподъёмность', 'Жүк көтергіштігі', 'Capacity'), right: true, sort: v => v.kg, cell: v => kgText(v.kg) },
    { id: 'cells', title: L('Ячеек', 'Ұяшық', 'Cells'), right: true, sort: v => v.cells, cell: v => SM.num(v.cells) },
    { id: 'cool', title: L('Холод', 'Салқындатқыш', 'Cooling'), sort: v => Number(v.cool), cell: v => v.cool ? L('есть', 'бар', 'yes') : <span className="text-muted">{L('нет', 'жоқ', 'no')}</span> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: v => { const s = VAN[vanState(v)]; return <span className={`whitespace-nowrap font-medium ${s.cls}`}>{s.t()}</span> } },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Машины', 'Көліктер', 'Vans')} actions={<>
        <ExcelList name={L('Машины', 'Көліктер', 'Vans')} rows={rows} columns={columns} cols={vanCols()} />
        {canEdit('vehicles') && <Btn look="primary" onClick={() => nav('/admin/vehicles/new')}>{L('Добавить машину', 'Көлік қосу', 'Add a van')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер, модель, доставщик', 'Нөмір, модель, курьер', 'Plate, model, courier')} />
        <WhFilter />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={(Object.keys(VAN) as VanState[]).map((s): [string, string] => [s, VAN[s].t()])} onPick={v => set({ status: v })} />
        <FilterSelect label={L('Район', 'Аудан', 'District')} value={get('district')} options={dirOptions('districts')} onPick={v => set({ district: v })} />
        <FilterSelect label={L('Холод', 'Салқындатқыш', 'Cooling')} value={get('cool')} options={[['yes', L('Есть', 'Бар', 'Yes')], ['no', L('Нет', 'Жоқ', 'No')]]} onPick={v => set({ cool: v })} />
        <ClearFilters keys={['q', 'status', 'district', 'cool']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={v => v.id} to={v => `/admin/vehicles/${v.id}`} empty={L('Машин не найдено', 'Көлік табылмады', 'No vans found')} />
    </div>
  )
}
