import { useState } from 'react'
import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirOptions } from '../../../sm/directories'
import { manyWhs, whName } from '../../../sm/warehouses'
import { toast } from '../../../ui/Toast'
import { orderArea, streetOf, toOf, whOf } from '../../shop/orderPoint'
import { canEdit } from '../access'
import { payable } from '../orders/orderData'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { ExcelList, listSheet } from '../ui/Excel'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { curWh, inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { areasText, courierName, distribute, kgIn, kgText, loaded, needsCold, onRoad, VAN, vanCols, vans, vanState, waiting, whOfVan, type Van } from './loadData'
import { VanDialog } from './VanDialog'

/** /admin/loading — vans on top, picked orders without a van below. */
export function Loading() {
  const SM = useSM()
  const { get, set } = useQuery()
  const [moving, setMoving] = useState<any>(null)
  const edit = canEdit('loading'), all = waiting().filter(o => inWh(whOf(o))), cars = vans().filter(v => inWh(whOfVan(v)))
  const q = get('q').trim().toLowerCase(), from = get('from'), to = get('to')
  const name = (o: any): string => SM.nm(SM.shop(o.shop).name)
  const rows = all.filter(o => (!q || [o.id, name(o)].some(x => x.toLowerCase().includes(q))) && (!get('district') || orderArea(o) === get('district'))
    && (!from || (`${o.date}T${o.time}` >= from && `${o.date}T${o.time}` <= to)))
  const auto = () => {
    const { put, left } = distribute(curWh())
    if (!put) toast(L('Нет подходящих машин, выберите вручную', 'Сәйкес көлік жоқ, қолмен таңдаңыз', 'No suitable vans, choose by hand'), 'error')
    else toast(`${L('Распределено', 'Бөлінді', 'Assigned')}: ${put}${left ? ` · ${L('без машины', 'көліксіз', 'without a van')}: ${left}` : ''}`)
  }
  const small = 'block text-[13px] text-muted'
  const columns: Column<any>[] = [
    { id: 'date', title: L('Заказ', 'Тапсырыс', 'Order'), sort: o => o.date + o.time, cell: o => <span className="whitespace-nowrap"><Link to={`/admin/orders/${o.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{o.id}</Link><span className={small}>{SM.date(o.date)}, {o.time}</span></span> },
    { id: 'client', title: L('Клиент', 'Клиент', 'Client'), sort: name, cell: name },
    { id: 'to', title: L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), sort: o => dirLabel('districts', orderArea(o)), cell: o => <>{streetOf(toOf(o))}<span className={small}>{dirLabel('districts', orderArea(o))}</span></> },
    ...whColumn<any>(whOf),
    { id: 'kg', title: L('Вес', 'Салмағы', 'Weight'), right: true, sort: o => SM.kgOfOrder(o), cell: o => <>{kgText(SM.kgOfOrder(o))}{needsCold(o) && <span className="block text-[13px] text-[#0A7EA0]">{L('нужен холод', 'салқын керек', 'keep cold')}</span>}</> },
    { id: 'sum', title: L('Сумма', 'Сомасы', 'Total'), right: true, sort: payable, cell: o => <b className="font-semibold">{SM.money(payable(o))}</b> },
    ...(edit ? [{ id: 'act', title: '', right: true, cell: (o: any) => <button type="button" onClick={e => { e.stopPropagation(); setMoving(o) }} className="h-9 rounded-lg px-3 text-[14px] font-medium text-brand hover:bg-brand-050">{L('Выбрать машину', 'Көлік таңдау', 'Choose a van')}</button> }] : []),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin title={L('Загрузка машин', 'Көліктерді тиеу', 'Loading')}
        actions={<>
          <ExcelList name={L('Без машины', 'Көліксіз', 'Without a van')} rows={rows} columns={columns} more={[listSheet(L('Машины', 'Көліктер', 'Vans'), cars, vanCols())]} cols={[
          [L('Заказ', 'Тапсырыс', 'Order'), o => o.id], [L('Дата', 'Күні', 'Date'), o => `${o.date}T${o.time}`], [L('Клиент', 'Клиент', 'Client'), name],
          [L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), o => streetOf(toOf(o))], [L('Район', 'Аудан', 'District'), o => dirLabel('districts', orderArea(o))], ...whCols<any>(whOf),
          [L('Вес, кг', 'Салмағы, кг', 'Weight, kg'), o => Math.round(SM.kgOfOrder(o))], [L('Нужен холод', 'Салқын керек', 'Keep cold'), o => needsCold(o) ? L('да', 'иә', 'yes') : ''], [L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), payable]]} />
          {edit && all.length > 0 && <Btn look="primary" onClick={auto}>{L('Распределить', 'Бөлу', 'Assign vans')}</Btn>}
        </>} />
      {manyWhs() && <div className="flex"><WhFilter /></div>}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3">{cars.map(v => <VanCard key={v.id} v={v} />)}</div>
      <h2 className="mt-2 text-[18px] font-bold tracking-[-0.2px]">{L('Собраны, без машины', 'Жиналған, көліксіз', 'Picked, without a van')} <span className="font-medium text-muted">{all.length}</span></h2>
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер, клиент', 'Нөмір, клиент', 'Number, client')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <FilterSelect label={L('Район', 'Аудан', 'District')} value={get('district')} options={dirOptions('districts')} onPick={v => set({ district: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'district']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={o => o.id} to={o => `/admin/orders/${o.id}`}
        empty={all.length ? L('Заказов не найдено', 'Тапсырыс табылмады', 'No orders found') : L('Все собранные заказы в машинах', 'Жиналған тапсырыстардың бәрі көліктерде', 'All picked orders are in vans')} />
      {moving && <VanDialog o={moving} onClose={() => setMoving(null)} />}
    </div>
  )
}

function VanCard({ v }: { v: Van }) {
  const st = vanState(v), kg = kgIn(v), n = loaded(v).length + onRoad(v).length
  return (
    <Link to={`/admin/loading/${v.id}`} className="flex flex-col rounded-2xl bg-white p-4 text-[14px] ring-1 ring-transparent hover:ring-[#C4C6CC]">
      <span className="flex items-baseline justify-between gap-2"><b className="text-[16px] font-bold">{v.plate}</b><span className={`whitespace-nowrap font-medium ${VAN[st].cls}`}>{VAN[st].t()}</span></span>
      <span className="mt-1">{courierName(v) || '—'}</span>
      {manyWhs() && <span className="text-[13px]">{whName(whOfVan(v))}</span>}
      <span className="text-[13px] text-muted">{areasText(v)}{v.cool && ` · ${L('с холодом', 'салқындатқышпен', 'cooled')}`}</span>
      <span className="mt-auto pt-3"><LoadBar kg={kg} max={v.kg} /></span>
      <span className="mt-1.5 flex justify-between text-[13px] tabular-nums text-muted"><span>{kgText(kg)} {L('из', '/', 'of')} {kgText(v.kg)}</span><span>{L('ячейки', 'ұяшық', 'cells')} {n}/{v.cells}</span></span>
    </Link>
  )
}
export const LoadBar = ({ kg, max }: { kg: number; max: number }) => (
  <span className="block h-2 overflow-hidden rounded-full bg-canvas"><span className="block h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (100 * kg) / max)}%` }} /></span>
)
