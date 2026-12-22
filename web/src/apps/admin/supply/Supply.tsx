import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { linesWord } from '../../shop/order'
import { AmountFilter, ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { ExcelList, excelColumn } from '../ui/Excel'
import { supplyDoc } from '../exports'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { inWh, whCols, whColumn, WhFilter } from '../ui/Warehouse'
import { allPOs, byName, cutoffLeft, DRAFT, drafts, facOf, poState, poStatus, reserves, sumOfLines, whOfPO, type Draft, type Line, type PO, type PoState } from './supplyData'

type Row = { wh: string; st: PoState; key: string; to: string; f: string; date: string; lines: Line[]; draft?: Draft; po?: PO; status: { t: string; cls: string } }

export function SupplyTabs({ value }: { value: 'orders' | 'reserved' }) {
  const nav = useNavigate()
  return <Tabs value={value} onPick={id => nav(id === 'orders' ? '/admin/supply' : '/admin/supply/reserved', { replace: true })}
    items={[{ id: 'orders', label: L('Сводные заказы', 'Жиынтық тапсырыстар', 'Producer orders') }, { id: 'reserved', label: L('Бронь', 'Бронь', 'Reserved'), n: reserves().filter(r => inWh(r.wh)).length }]} />
}

/** /admin/supply — one order per producer per day: first those still being collected, then the sent ones. */
export function Supply() {
  const SM = useSM()
  const { get, set } = useQuery()
  const f = get('producer'), q = get('q').trim().toLowerCase(), from = get('from'), to = get('to'), min = get('min'), max = get('max'), small = 'block text-[13px] text-muted'
  const all: Row[] = [
    ...drafts().map(d => ({ wh: d.wh, st: 'draft' as PoState, key: `new-${d.f}-${d.wh}`, to: `/admin/supply/new/${d.f}?wh=${d.wh}`, f: d.f, date: d.date, lines: d.lines, draft: d, status: DRAFT() })),
    ...allPOs().map(p => ({ wh: whOfPO(p), st: poState(p), key: p.id, to: `/admin/supply/${p.id}`, f: p.f, date: p.date, lines: p.lines, po: p, status: poStatus(p) })),
  ]
  const rows = all.filter(r => inWh(r.wh) && (!f || r.f === f) && (!get('status') || r.st === get('status'))
    && (!q || [r.po?.id ?? '', SM.nm(facOf(r.f).name)].some(x => x.toLowerCase().includes(q)))
    // an order that isn't sent yet has only a date
    && (!from || (r.po ? `${r.date}T${r.po.tm}` >= from && `${r.date}T${r.po.tm}` <= to : r.date >= from.slice(0, 10) && r.date <= to.slice(0, 10)))
    && (!min || sumOfLines(r.lines) >= +min) && (!max || sumOfLines(r.lines) <= +max))

  const columns: Column<Row>[] = [
    { id: 'producer', title: L('Производитель', 'Өндіруші', 'Producer'), sort: r => SM.nm(facOf(r.f).name), cell: r => <Link to={r.to} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{SM.nm(facOf(r.f).name)}</Link> },
    { id: 'date', title: L('Заказ', 'Тапсырыс', 'Order'), sort: r => r.date, cell: r => <span className="whitespace-nowrap">{L('на', '', 'for')} {SM.date(r.date)}<span className={small}>{r.po?.id}</span></span> },
    ...whColumn<Row>(r => r.wh),
    { id: 'sum', title: L('Сумма', 'Сомасы', 'Total'), right: true, sort: r => sumOfLines(r.lines), cell: r => <><b className="font-semibold">{SM.money(sumOfLines(r.lines))}</b><span className={small}>{r.lines.length} {linesWord(r.lines.length)}</span></> },
    { id: 'sent', title: L('Отправка', 'Жіберу', 'Sending'), cell: r => {
      if (r.po) return <span className="whitespace-nowrap">{SM.date(r.po.date)}, {r.po.tm}<span className={small}>{byName(r.po.by)}</span></span>
      const c = cutoffLeft(r.draft!)
      return <span className={`whitespace-nowrap ${c.late ? 'text-[#D92D20]' : ''}`}>{c.t}</span>
    } },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), cell: r => <span className={`whitespace-nowrap font-medium ${r.status.cls}`}>{r.status.t}</span> },
    excelColumn(r => supplyDoc(r.f, r.wh, r.date, r.lines, r.status.t, r.po)),
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Заказы на завод', 'Зауыт тапсырысы', 'Factory orders')} sub={L('Собираются из заказов клиентов', 'Клиент тапсырыстарынан жиналады', 'Made up from clients’ orders')}
        actions={<ExcelList name={L('Заказы на завод', 'Зауыт тапсырысы', 'Factory orders')} rows={rows} columns={columns} cols={[
          [L('Производитель', 'Өндіруші', 'Producer'), r => SM.nm(facOf(r.f).name)], [L('Заказ', 'Тапсырыс', 'Order'), r => r.po?.id], [L('На дату', 'Күні', 'For'), r => r.date], ...whCols<Row>(r => r.wh),
          [L('Товаров', 'Тауар', 'Items'), r => r.lines.length], [L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), r => sumOfLines(r.lines)],
          [L('Отправлен', 'Жіберілді', 'Sent'), r => r.po && `${r.po.date}T${r.po.tm}`], [L('Отправил', 'Жіберген', 'Sent by'), r => r.po && byName(r.po.by)], [L('Статус', 'Күйі', 'Status'), r => r.status.t]]} />} />
      <SupplyTabs value="orders" />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Номер, производитель', 'Нөмір, өндіруші', 'Number, producer')} />
        <PeriodFilter from={from} to={to} onChange={(a, b) => set({ from: a, to: b })} />
        <WhFilter />
        <FilterSelect label={L('Статус', 'Күйі', 'Status')} value={get('status')} onPick={v => set({ status: v })} options={[
          ['draft', DRAFT().t], ['sent', L('Отправлен', 'Жіберілді', 'Sent')], ['ok', L('Подтверждён', 'Расталды', 'Confirmed')], ['done', L('Принят на склад', 'Қоймаға қабылданды', 'Received')]]} />
        <FilterSelect label={L('Производитель', 'Өндіруші', 'Producer')} value={f} options={SM.D.factories.map((x: any): [string, string] => [x.id, SM.nm(x.name)])} onPick={v => set({ producer: v })} />
        <AmountFilter min={min} max={max} onChange={(a, b) => set({ min: a, max: b })} />
        <ClearFilters keys={['q', 'from', 'to', 'status', 'producer', 'min', 'max']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => r.key} to={r => r.to} empty={L('Заказов нет', 'Тапсырыс жоқ', 'No orders')} />
    </div>
  )
}
