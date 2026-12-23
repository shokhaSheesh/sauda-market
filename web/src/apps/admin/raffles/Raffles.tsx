import { Link, useNavigate } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { raffleState, ticketsOf, type Raffle, type RaffleState } from '../../../sm/raffles'
import { Icon } from '../../../ui/Icon'
import { can } from '../access'
import { ExcelList, type Cols } from '../ui/Excel'
import { ClearFilters, PeriodFilter, SearchBox } from '../ui/Filters'
import { Btn, PageHead } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { Tabs } from '../ui/Tabs'
import { useQuery } from '../ui/useQuery'
import { RAFFLE_STATE, shopsIn, sorted } from './raffleData'

/** /admin/raffles */
export function Raffles() {
  const SM = useSM()
  const { get, set } = useQuery(), nav = useNavigate()
  const q = get('q').trim().toLowerCase(), day = (k: string) => get(k).slice(0, 10)
  const found = sorted().filter(r => (!q || [r.t.ru, r.t.kk, r.t.en].some(t => t.toLowerCase().includes(q))) && (!get('from') || (r.date >= day('from') && r.date <= day('to'))))
  const rows = found.filter(r => !get('status') || raffleState(r) === get('status'))
  const sold = (r: Raffle) => ticketsOf(r.id).length, clients = (r: Raffle) => shopsIn(ticketsOf(r.id)).length, given = (r: Raffle) => r.draw?.wins.filter(w => w.given).length ?? 0
  const columns: Column<Raffle>[] = [
    { id: 'name', title: L('Приз', 'Жүлде', 'Prize'), sort: r => SM.tx(r.t), cell: r => (
      <div className="flex items-center gap-3">
        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#F6F7F9] text-muted">{SM.photo(r.img) ? <img src={SM.photo(r.img)} alt="" className="size-12 object-contain mix-blend-multiply" /> : <Icon name="gift" size={24} />}</span>
        <Link to={`/admin/raffles/${r.id}`} onClick={e => e.stopPropagation()} className="font-semibold hover:text-brand">{SM.tx(r.t)}</Link>
      </div>) },
    { id: 'date', title: L('Дата розыгрыша', 'Ұтыс күні', 'Draw date'), sort: r => r.date, cell: r => SM.date(r.date, true) },
    { id: 'cost', title: L('Билет, баллов', 'Билет, ұпай', 'Ticket, points'), right: true, sort: r => r.cost, cell: r => SM.num(r.cost) },
    { id: 'sold', title: L('Продано билетов', 'Сатылған билет', 'Tickets sold'), right: true, sort: sold, cell: r => SM.num(sold(r)) },
    { id: 'clients', title: L('Клиенты', 'Клиенттер', 'Clients'), right: true, sort: clients, cell: clients },
    { id: 'prizes', title: L('Призов', 'Жүлде саны', 'Prizes'), right: true, sort: r => r.prizes, cell: r => <>{r.prizes}{r.draw && <span className="block text-[13px] text-muted">{L('вручено', 'берілді', 'handed over')} {given(r)}</span>}</> },
    { id: 'status', title: L('Статус', 'Күйі', 'Status'), sort: raffleState, cell: r => <span className={`whitespace-nowrap font-medium ${RAFFLE_STATE[raffleState(r)].cls}`}>{RAFFLE_STATE[raffleState(r)].t()}</span> },
  ]
  const cols: Cols<Raffle> = [[L('Приз', 'Жүлде', 'Prize'), r => SM.tx(r.t)], [L('Дата розыгрыша', 'Ұтыс күні', 'Draw date'), r => r.date], [L('Билет, баллов', 'Билет, ұпай', 'Ticket, points'), r => r.cost], [L('Продано билетов', 'Сатылған билет', 'Tickets sold'), sold], [L('Клиенты', 'Клиенттер', 'Clients'), clients],
    [L('Призов', 'Жүлде саны', 'Prizes'), r => r.prizes], [L('Вручено', 'Берілді', 'Handed over'), given], [L('Статус', 'Күйі', 'Status'), r => RAFFLE_STATE[raffleState(r)].t()]]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead title={L('Розыгрыши', 'Ұтыстар', 'Prize draws')} actions={<>
        <ExcelList name={L('Розыгрыши', 'Ұтыстар', 'Prize draws')} rows={rows} columns={columns} cols={cols} />
        {can('raffles', 'create') && <Btn look="primary" onClick={() => nav('/admin/raffles/new')}>{L('Создать розыгрыш', 'Ұтыс жасау', 'New draw')}</Btn>}
      </>} />
      <Tabs value={get('status')} onPick={status => set({ status })} items={[{ id: '', label: L('Все', 'Барлығы', 'All'), n: found.length }, ...(Object.keys(RAFFLE_STATE) as RaffleState[]).map(s => ({ id: s, label: RAFFLE_STATE[s].t(), n: found.filter(r => raffleState(r) === s).length }))]} />
      <div className="flex flex-wrap items-center gap-2">
        <SearchBox value={get('q')} onChange={v => set({ q: v })} placeholder={L('Приз', 'Жүлде', 'Prize')} />
        <PeriodFilter ahead label={L('Дата розыгрыша', 'Ұтыс күні', 'Draw date')} from={get('from')} to={get('to')} onChange={(from, to) => set({ from, to })} />
        <ClearFilters keys={['q', 'from', 'to']} />
      </div>
      <Table rows={rows} columns={columns} rowKey={r => r.id} to={r => `/admin/raffles/${r.id}`} empty={L('Розыгрышей не найдено', 'Ұтыс табылмады', 'No draws found')} />
    </div>
  )
}
