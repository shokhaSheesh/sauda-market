import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { whName } from '../../../sm/warehouses'
import { bossOf } from '../../../sm/staff'
import { can } from '../access'
import { ExcelList } from '../ui/Excel'
import { ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { curWh, WhFilter } from '../ui/Warehouse'
import { couriers, digits, runOf, type Courier } from './deliveryData'
import { vanOfCourier, whOfVan } from './loadData'

export const accountText = (off?: boolean) => (off ? L('Отключён', 'Өшірілген', 'Turned off') : L('Работает', 'Жұмыс істейді', 'Active'))

/** /admin/couriers — courier accounts of the phone app. */
export function Couriers() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase(), name = (c: Courier): string => SM.nm(c.name), plate = (c: Courier) => vanOfCourier(c.id)?.plate ?? ''
  // a courier works from the warehouse of their van
  const wh = (c: Courier): string => { const v = vanOfCourier(c.id); return v ? whOfVan(v) : '' }, whText = (c: Courier) => (wh(c) ? whName(wh(c)) : '')
  const rows = couriers().filter(c => (!curWh() || wh(c) === curWh()) && (!get('status') || !!c.off === (get('status') === 'off')) && (!get('van') || !!plate(c) === (get('van') === 'yes'))
    && (!q || [name(c), c.phone, plate(c)].some(t => t.toLowerCase().includes(q)) || (/^\d{3,}$/.test(q) && digits(c.phone).includes(q))))
  const today = (c: Courier) => { const r = runOf(c); return r.total ? `${r.done} ${L('из', '/', 'of')} ${r.total}` : '' }
  const none = <span className="text-muted">—</span>
  const columns: Column<Courier>[] = [
    { id: 'name', title: L('Имя', 'Аты-жөні', 'Name'), sort: name, cell: c => <Link to={`/admin/couriers/${c.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(c)}</Link> },
    { id: 'phone', title: L('Телефон', 'Телефон', 'Phone'), cell: c => <span className="whitespace-nowrap tabular-nums">{c.phone}</span> },
    { id: 'van', title: L('Машина', 'Көлік', 'Van'), sort: plate, cell: c => { const v = vanOfCourier(c.id); return v ? <>{v.plate}<span className="block text-[13px] text-muted">{v.model}</span></> : none } },
    { id: 'wh', title: L('Склад', 'Қойма', 'Warehouse'), sort: whText, cell: c => whText(c) || none },
    { id: 'today', title: L('Доставлено сегодня', 'Бүгін жеткізілді', 'Delivered today'), cell: c => today(c) || none },
    { id: 'since', title: L('Работает с', 'Жұмыс бастады', 'Since'), sort: c => c.since, cell: c => <span className="whitespace-nowrap">{SM.date(c.since, true)}</span> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: c => Number(!!c.off), cell: c => <span className={`font-medium ${c.off ? 'text-muted' : 'text-[#16803C]'}`}>{accountText(c.off)}</span> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Доставщики', 'Курьерлер', 'Couriers')} actions={<>
        <ExcelList name={L('Доставщики', 'Курьерлер', 'Couriers')} rows={rows} columns={columns} cols={[
          [L('Имя', 'Аты-жөні', 'Name'), name], [L('Телефон', 'Телефон', 'Phone'), c => c.phone], [L('Машина', 'Көлік', 'Van'), plate], [L('Склад', 'Қойма', 'Warehouse'), whText], [L('Доставлено сегодня', 'Бүгін жеткізілді', 'Delivered today'), today],
          [L('Руководитель', 'Басшы', 'Manager'), c => SM.nm(bossOf(c, 'logist')?.name ?? '')], [L('Работает с', 'Жұмыс бастады', 'Since'), c => c.since], [L('Статус', 'Күйі', 'Status'), c => accountText(c.off)]]} />
        {can('couriers', 'create') && <Btn look="primary" onClick={() => nav('/admin/couriers/new')}>{L('Добавить доставщика', 'Курьер қосу', 'Add a courier')}</Btn>}
      </>} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Имя, телефон, машина', 'Аты, телефон, көлік', 'Name, phone, van')} />
        <WhFilter />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} options={[['on', accountText()], ['off', accountText(true)]]} onPick={v => set({ status: v })} />
        <FilterSelect label={L('Машина', 'Көлік', 'Van')} value={get('van')} options={[['yes', L('Есть машина', 'Көлігі бар', 'Has a van')], ['no', L('Без машины', 'Көліксіз', 'No van')]]} onPick={v => set({ van: v })} />
        <ClearFilters keys={['q', 'status', 'van']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={c => c.id} to={c => `/admin/couriers/${c.id}`} empty={L('Доставщиков не найдено', 'Курьер табылмады', 'No couriers found')} />
    </div>
  )
}
