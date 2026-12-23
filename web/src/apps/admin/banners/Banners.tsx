import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { banners, bannerStat, bannerState, type Banner, type BannerState, type BannerTo } from '../../../sm/banners'
import { Icon } from '../../../ui/Icon'
import { can } from '../access'
import { ExcelList, type Cols } from '../ui/Excel'
import { ClearFilters, FilterSelect, PeriodFilter, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { savedToast } from '../ui/QtyInput'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { BANNER_STATE, ctr, goneText, kindName, KINDS, moveBanner, targetList } from './bannerData'

/** /admin/banners — in the order the client scrolls them. */
export function Banners() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase(), day = (k: string) => get(k).slice(0, 10), all = banners(), name = (b: Banner) => targetList(b).join(', ')
  const found = all.filter(b => (!q || name(b).toLowerCase().includes(q)) && (!get('kind') || b.kind === get('kind')) && (!get('from') || (b.from <= day('to') && b.till >= day('from'))))
  const rows = found.filter(b => !get('status') || bannerState(b) === get('status')), whole = rows.length === all.length && !get('sort')
  const step = (b: Banner, by: 1 | -1) => { moveBanner(b.id, by); savedToast() }
  const arrow = 'grid size-8 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink disabled:opacity-30'
  const stat = (k: 'v' | 'c') => (b: Banner) => bannerStat(b.id)[k]
  const columns: Column<Banner>[] = [
    { id: 'img', title: L('Баннер', 'Баннер', 'Banner'), cell: b => <Link to={`/admin/banners/${b.id}`} onClick={e => e.stopPropagation()} aria-label={name(b)} className="block w-[172px]"><img src={SM.photo(SM.tx(b.img)) ?? ''} alt="" className="h-[75px] w-full rounded-[9px] bg-canvas object-cover" /></Link> },
    { id: 'to', title: L('Открывает', 'Ашады', 'Opens'), sort: b => b.kind, cell: b => { const l = targetList(b); return <><span className="block text-[13px] text-muted">{kindName(b.kind)}</span>{l.slice(0, 2).map(t => <span key={t} className="block font-medium">{t}</span>)}{l.length > 2 && <span className="text-[13px] text-muted">{L('и ещё', 'және тағы', 'and')} {l.length - 2}{L('', '', ' more')}</span>}</> } },
    { id: 'from', title: L('Срок', 'Мерзімі', 'Dates'), sort: b => b.from, cell: b => <span className="whitespace-nowrap">{SM.date(b.from)} – {SM.date(b.till)}</span> },
    { id: 'v', title: L('Показы', 'Көрсетілім', 'Views'), right: true, sort: stat('v'), cell: b => SM.num(stat('v')(b)) },
    { id: 'c', title: L('Нажатия', 'Басу', 'Taps'), right: true, sort: stat('c'), cell: b => <>{SM.num(stat('c')(b))}{ctr(b) && <span className="block text-[13px] text-muted">{ctr(b)}</span>}</> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: bannerState, cell: b => { const s = bannerState(b); return <span className={`font-medium ${BANNER_STATE[s].cls}`}>{BANNER_STATE[s].t()}{s === 'gone' && <span className="block text-[13px] font-normal text-muted">{goneText(b.kind)}</span>}</span> } },
    ...(whole && can('banners', 'edit') ? [{ id: 'order', title: L('Порядок', 'Реті', 'Order'), right: true, cell: (b: Banner) => (
      <span className="inline-flex" onClick={e => e.stopPropagation()}>
        <button type="button" className={arrow} disabled={all[0].id === b.id} onClick={() => step(b, -1)} aria-label={`${L('Выше', 'Жоғары', 'Up')}: ${name(b)}`}><Icon name="chev-u" size={17} /></button>
        <button type="button" className={arrow} disabled={all.at(-1)!.id === b.id} onClick={() => step(b, 1)} aria-label={`${L('Ниже', 'Төмен', 'Down')}: ${name(b)}`}><Icon name="chev-d" size={17} /></button>
      </span>) }] : []),
  ]
  const cols: Cols<Banner> = [[L('Открывает', 'Ашады', 'Opens'), b => kindName(b.kind)], [L('Что именно', 'Нақты не', 'Which one'), name], [L('Начало', 'Басталуы', 'Start'), b => b.from], [L('Конец', 'Аяқталуы', 'End'), b => b.till],
    [L('Показы', 'Көрсетілім', 'Views'), stat('v')], [L('Нажатия', 'Басу', 'Taps'), stat('c')], [L('Статус', 'Күйі', 'Status'), b => BANNER_STATE[bannerState(b)].t()]]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Баннеры', 'Баннерлер', 'Banners')} sub={L('На главной странице клиента', 'Клиенттің басты бетінде', 'On the client’s home page')} actions={<>
        <ExcelList name={L('Баннеры', 'Баннерлер', 'Banners')} rows={rows} columns={columns} cols={cols} />
        {can('banners', 'create') && <Btn look="primary" onClick={() => nav('/admin/banners/new')}>{L('Создать баннер', 'Баннер жасау', 'New banner')}</Btn>}
      </>} />
      <Tabs value={get('status')} onPick={status => set({ status })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...(Object.keys(BANNER_STATE) as BannerState[]).map(s => ({ id: s, label: BANNER_STATE[s].t(), n: found.filter(b => bannerState(b) === s).length }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Акция, категория, товар', 'Акция, санат, тауар', 'Promotion, category, product')} />
        <PeriodFilter ahead label={L('Срок', 'Мерзімі', 'Dates')} from={get('from')} to={get('to')} onChange={(from, to) => set({ from, to })} />
        <FilterSelect label={L('Открывает', 'Ашады', 'Opens')} value={get('kind')} options={KINDS.map((k): [BannerTo, string] => [k, kindName(k)])} onPick={v => set({ kind: v })} />
        <ClearFilters keys={['q', 'from', 'to', 'kind']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={b => b.id} to={b => `/admin/banners/${b.id}`} empty={L('Баннеров не найдено', 'Баннер табылмады', 'No banners found')} />
    </div>
  )
}
