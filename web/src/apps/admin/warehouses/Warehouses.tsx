import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirOptions } from '../../../sm/directories'
import { whs, type Warehouse } from '../../../sm/warehouses'
import { canEdit } from '../access'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { areaNames, cellCount, goodsIn, vansOf } from './warehouseData'

export const whStatus = (w: { off?: boolean }) => (w.off ? { t: L('Закрыт', 'Жабық', 'Closed'), cls: 'text-muted' } : { t: L('Работает', 'Жұмыс істейді', 'Open'), cls: 'text-[#16803C]' })

/** /admin/warehouses — the warehouses and the districts they deliver to. */
export function Warehouses() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase()
  const rows = whs().filter(w => (!q || [w.name, w.addr].some(x => x.toLowerCase().includes(q))) && (!get('district') || w.areas.includes(get('district'))) && (!get('status') || !!w.off === (get('status') === 'off')))
  const columns: Column<Warehouse>[] = [
    { id: 'name', title: L('Склад', 'Қойма', 'Warehouse'), sort: w => w.name, cell: w => <><Link to={`/admin/warehouses/${w.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{SM.nm(w.name)}</Link><span className="block text-[13px] text-muted">{SM.nm(w.addr)}</span></> },
    { id: 'areas', title: L('Районы доставки', 'Жеткізу аудандары', 'Delivery districts'), cell: w => areaNames(w) || <span className="text-muted">—</span> },
    { id: 'goods', title: L('Товаров в наличии', 'Бар тауарлар', 'Products in stock'), right: true, sort: w => goodsIn(w.id), cell: w => SM.num(goodsIn(w.id)) },
    { id: 'cells', title: L('Ячеек', 'Ұяшық', 'Cells'), right: true, sort: cellCount, cell: w => SM.num(cellCount(w)) },
    { id: 'vans', title: L('Машин', 'Көлік', 'Vans'), right: true, sort: w => vansOf(w.id), cell: w => vansOf(w.id) },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: w => { const s = whStatus(w); return <span className={`font-medium ${s.cls}`}>{s.t}</span> } },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Склады', 'Қоймалар', 'Warehouses')} actions={<>
        <ExcelList name={L('Склады', 'Қоймалар', 'Warehouses')} rows={rows} columns={columns} cols={[
          [L('Склад', 'Қойма', 'Warehouse'), w => SM.nm(w.name)], [L('Адрес', 'Мекенжай', 'Address'), w => SM.nm(w.addr)], [L('Районы доставки', 'Жеткізу аудандары', 'Delivery districts'), areaNames],
          [L('Товаров в наличии', 'Бар тауарлар', 'Products in stock'), w => goodsIn(w.id)], [L('Ячеек', 'Ұяшық', 'Cells'), cellCount], [L('Машин', 'Көлік', 'Vans'), w => vansOf(w.id)], [L('Статус', 'Күйі', 'Status'), w => whStatus(w).t]]} />
        {canEdit('warehouses') && <Btn look="primary" onClick={() => nav('/admin/warehouses/new')}>{L('Добавить склад', 'Қойма қосу', 'Add a warehouse')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название, адрес', 'Атауы, мекенжайы', 'Name, address')} />
        <FilterSelect label={L('Район', 'Аудан', 'District')} value={get('district')} options={dirOptions('districts')} onPick={v => set({ district: v })} />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['on', whStatus({}).t], ['off', whStatus({ off: true }).t]]} onPick={v => set({ status: v })} />
        <ClearFilters keys={['q', 'district', 'status']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={w => w.id} to={w => `/admin/warehouses/${w.id}`} empty={L('Складов не найдено', 'Қойма табылмады', 'No warehouses found')} />
    </div>
  )
}
