import { Link } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirOptions, districtOf } from '../../../sm/directories'
import { orderCount, ownerName, ownerOf, STAGE, stageOf, type Stage } from '../../agent/clientData'
import { digits } from '../delivery/deliveryData'
import { ExcelList } from '../ui/Excel'
import { AmountFilter, ClearFilters, FilterSelect, SearchBox } from '../ui/Filters'
import { PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { addrOf, clientPoints, clients, isLead, lastOrder, type Client } from './clientsData'

const STAGES: Stage[] = ['live', 'train', 'lead']
export const blockedText = () => L('Заблокирован', 'Бұғатталған', 'Blocked')

/** /admin/clients — every shop on Sauda; new ones are added by agents in their app. */
export function Clients() {
  const SM = useSM()
  const { get, set } = useQuery()
  const q = get('q').trim().toLowerCase(), st = get('stage'), min = get('min'), max = get('max')
  const name = (c: Client): string => SM.nm(c.name), bought = (c: Client): number => (isLead(c) ? 0 : SM.vol90(c.id)), level = (c: Client): string => (isLead(c) ? '' : SM.lvlName(SM.level(c.id)))
  const pending = (c: Client) => clientPoints(c.id).some(p => p.pending)
  const stage = (c: Client) => STAGE[stageOf(c.id)]
  const found = clients().filter(c => (!get('area') || districtOf(c.id) === get('area')) && (!get('type') || c.type === get('type')) && (!get('level') || (!isLead(c) && SM.level(c.id).id === get('level')))
    && (!get('agent') || ownerOf(c.id) === get('agent')) && (!get('state') || (get('state') === 'blocked' ? !!c.blocked : pending(c)))
    && (!min || bought(c) >= +min) && (!max || bought(c) <= +max)
    && (!q || [name(c), SM.nm(c.legal), SM.nm(c.owner), c.bin, addrOf(c)].some(t => t.toLowerCase().includes(q)) || (/^\d{3,}$/.test(digits(q)) && digits(c.phone).includes(digits(q)))))
  const rows = st ? found.filter(c => stageOf(c.id) === st) : found
  const none = <span className="text-muted">—</span>, small = 'block text-[13px] text-muted'
  const columns: Column<Client>[] = [
    { id: 'name', title: L('Клиент', 'Клиент', 'Client'), sort: name, cell: c => <><Link to={`/admin/clients/${c.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{name(c)}</Link><span className={small}>{dirLabel('outletTypes', c.type)}</span></> },
    { id: 'area', title: L('Адрес', 'Мекенжай', 'Address'), sort: c => dirLabel('districts', districtOf(c.id)), cell: c => <>{addrOf(c)}<span className={small}>{dirLabel('districts', districtOf(c.id))}</span></> },
    { id: 'level', title: L('Уровень', 'Деңгей', 'Tier'), sort: bought, cell: c => level(c) || none },
    { id: 'bought', title: L('Закупки за месяц', 'Айлық сатып алу', 'Bought this month'), right: true, sort: bought, cell: c => (bought(c) ? SM.money(bought(c)) : none) },
    { id: 'last', title: L('Последний заказ', 'Соңғы тапсырыс', 'Last order'), sort: c => lastOrder(c.id), cell: c => (lastOrder(c.id) ? <span className="whitespace-nowrap">{SM.date(lastOrder(c.id))}</span> : none) },
    { id: 'agent', title: L('Агент', 'Агент', 'Agent'), sort: c => ownerName(c.id) ?? '', cell: c => ownerName(c.id) },
    { id: 'stage', title: L('Статус', 'Күйі', 'Status'), sort: c => stage(c).label(), cell: c => <>
      <span className={`whitespace-nowrap font-medium ${c.blocked ? 'text-[#D92D20]' : stage(c).cls}`}>{c.blocked ? blockedText() : stage(c).label()}</span>
      {pending(c) && <span className="block whitespace-nowrap text-[13px] text-[#A35A00]">{L('новая точка', 'жаңа нүкте', 'new point')}</span>}</> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Клиенты', 'Клиенттер', 'Clients')} sub={L('Новых клиентов добавляют агенты в своём приложении', 'Жаңа клиенттерді агенттер өз қосымшасында қосады', 'Agents add new clients in their app')}
        actions={<ExcelList name={L('Клиенты', 'Клиенттер', 'Clients')} rows={rows} columns={columns} cols={[
          [L('Клиент', 'Клиент', 'Client'), name], [L('Тип точки', 'Нүкте түрі', 'Outlet type'), c => dirLabel('outletTypes', c.type)], [L('Юрлицо', 'Заңды тұлға', 'Legal entity'), c => SM.nm(c.legal)], [L('БИН/ИИН', 'БСН/ЖСН', 'BIN/IIN'), c => c.bin],
          [L('Владелец', 'Иесі', 'Owner'), c => SM.nm(c.owner)], [L('Телефон', 'Телефон', 'Phone'), c => c.phone], [L('Адрес', 'Мекенжай', 'Address'), addrOf], [L('Район', 'Аудан', 'District'), c => dirLabel('districts', districtOf(c.id))],
          [L('Уровень', 'Деңгей', 'Tier'), level], [L('Закупки за месяц, ₸', 'Айлық сатып алу, ₸', 'Bought this month, ₸'), bought], [L('Заказов', 'Тапсырыс', 'Orders'), c => orderCount(c.id)], [L('Последний заказ', 'Соңғы тапсырыс', 'Last order'), c => lastOrder(c.id)],
          [L('Долг, ₸', 'Қарыз, ₸', 'Debt, ₸'), c => SM.debtOpen(c.id)], [L('Лимит отсрочки, ₸', 'Кейінге қалдыру лимиті, ₸', 'Deferral limit, ₸'), c => c.limit], [L('Агент', 'Агент', 'Agent'), c => ownerName(c.id)], [L('Подключён', 'Қосылған', 'Connected'), c => (isLead(c) ? '' : c.since)],
          [L('Статус', 'Күйі', 'Status'), c => (c.blocked ? blockedText() : stage(c).label())]]} />} />
      <Tabs value={st} onPick={s => set({ stage: s })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...STAGES.map(s => ({ id: s as string, label: STAGE[s].label(), n: found.filter(c => stageOf(c.id) === s).length }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Название, БИН, телефон', 'Атауы, БСН, телефон', 'Name, BIN, phone')} />
        <FilterSelect label={L('Район', 'Аудан', 'District')} value={get('area')} options={dirOptions('districts')} onPick={v => set({ area: v })} />
        <FilterSelect label={L('Тип точки', 'Нүкте түрі', 'Outlet type')} value={get('type')} options={dirOptions('outletTypes')} onPick={v => set({ type: v })} />
        <FilterSelect label={L('Уровень', 'Деңгей', 'Tier')} value={get('level')} options={SM.LEVELS.map((l: any): [string, string] => [l.id, SM.lvlName(l)])} onPick={v => set({ level: v })} />
        <FilterSelect label={L('Агент', 'Агент', 'Agent')} value={get('agent')} options={SM.D.agents.map((a: any): [string, string] => [a.id, SM.nm(a.name)])} onPick={v => set({ agent: v })} />
        <AmountFilter min={min} max={max} onChange={(a, b) => set({ min: a, max: b })} />
        <FilterSelect label={L('Требует внимания', 'Назар аудару керек', 'Needs attention')} value={get('state')} options={[['pending', L('Новая точка на проверке', 'Жаңа нүкте тексерілуде', 'New point to check')], ['blocked', blockedText()]]} onPick={v => set({ state: v })} />
        <ClearFilters keys={['q', 'area', 'type', 'level', 'agent', 'min', 'max', 'state']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={c => c.id} to={c => `/admin/clients/${c.id}`} empty={L('Клиентов не найдено', 'Клиент табылмады', 'No clients found')} />
    </div>
  )
}
