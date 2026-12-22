import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { unitN } from '../../shop/units'
import { FilterSelect, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { ExcelList } from '../ui/Excel'
import { Table, type Column } from '../ui/Table'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { SupplyTabs } from './Supply'
import { at, facOf, reserves, type Reserve } from './supplyData'

/** /admin/supply/reserved — goods reserved by client orders that go into the next producer orders. */
export function Reserved() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), f = get('producer')
  const rows = reserves().filter(r => inWh(r.wh) && (!f || r.f === f)
    && (!q || [r.order, SM.nm(SM.shop(r.shop).name), SM.pname(r.pid), SM.prod(r.pid).barcode].some(x => String(x).toLowerCase().includes(q))))
  const small = 'block text-[13px] text-muted'
  const columns: Column<Reserve>[] = [
    { id: 'order', title: L('Заказ', 'Тапсырыс', 'Order'), sort: r => r.at, cell: r => <span className="whitespace-nowrap"><Link to={`/admin/orders/${r.order}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{r.order}</Link><span className={small}>{at(r.at)}</span></span> },
    { id: 'client', title: L('Клиент', 'Клиент', 'Client'), sort: r => SM.nm(SM.shop(r.shop).name), cell: r => SM.nm(SM.shop(r.shop).name) },
    ...whColumn<Reserve>(r => r.wh),
    { id: 'product', title: L('Товар', 'Тауар', 'Product'), sort: r => SM.pname(r.pid), cell: r => <>{SM.pname(r.pid)}<span className={small}>{SM.prod(r.pid).barcode}</span></> },
    { id: 'producer', title: L('Производитель', 'Өндіруші', 'Producer'), sort: r => SM.nm(facOf(r.f).name), cell: r => SM.nm(facOf(r.f).name) },
    { id: 'qty', title: L('Количество', 'Саны', 'Quantity'), right: true, sort: r => r.qty, cell: r => <>{unitN(SM.prod(r.pid).unit, r.qty)}{r.gift && <span className="block text-[13px] text-[#16803C]">{L('подарок', 'сыйлық', 'gift')}</span>}</> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Заказы на завод', 'Зауыт тапсырысы', 'Factory orders')} sub={L('Собираются из заказов клиентов', 'Клиент тапсырыстарынан жиналады', 'Made up from clients’ orders')}
        actions={<ExcelList name={L('Бронь', 'Бронь', 'Reserved')} rows={rows} columns={columns} cols={[
          [L('Заказ', 'Тапсырыс', 'Order'), r => r.order], [L('Дата', 'Күні', 'Date'), r => r.at], [L('Клиент', 'Клиент', 'Client'), r => SM.nm(SM.shop(r.shop).name)], ...whCols<Reserve>(r => r.wh),
          [L('Товар', 'Тауар', 'Product'), r => SM.pname(r.pid)], [L('Штрихкод', 'Штрихкод', 'Barcode'), r => SM.prod(r.pid).barcode], [L('Производитель', 'Өндіруші', 'Producer'), r => SM.nm(facOf(r.f).name)],
          [L('Количество', 'Саны', 'Quantity'), r => r.qty], [L('Единица', 'Бірлігі', 'Unit'), r => SM.unit(SM.prod(r.pid).unit)], [L('Подарок', 'Сыйлық', 'Gift'), r => r.gift ? L('да', 'иә', 'yes') : '']]} />} />
      <SupplyTabs value="reserved" />
      <div className="flex gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Заказ, клиент, товар', 'Тапсырыс, клиент, тауар', 'Order, client, product')} />
        <WhFilter />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={f} options={SM.D.factories.map((x: any): [string, string] => [x.id, SM.nm(x.name)])} onPick={v => set({ producer: v })} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => `${r.order}/${r.pid}/${r.gift}`} to={r => `/admin/orders/${r.order}`} empty={L('Брони нет: всё отправлено производителям', 'Бронь жоқ: бәрі өндірушілерге жіберілді', 'Nothing reserved: everything is sent to producers')} />
    </div>
  )
}
