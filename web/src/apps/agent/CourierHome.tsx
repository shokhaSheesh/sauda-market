import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { toast } from '../../ui/Toast'
import { StaffHeader } from './StaffHeader'
import { vehicle } from './role'
import { cellOf, collects, courierStats, deliveries, payNote, toCollect } from './courierData'

/** /agent/courier: today's numbers, the next delivery, every order in the van by cell. */
export function CourierHome({ onOpen, onAccept, onProfile, onBell }: { onOpen: (id: string) => void; onAccept: (id: string) => void; onProfile: () => void; onBell: () => void }) {
  const SM = useSM()
  const k = courierStats()
  const list = deliveries()
  const v = vehicle()
  const open = list.filter(o => o.status !== 'delivered'), done = list.filter(o => o.status === 'delivered')
  const kpis: [string, string][] = [
    [`${k.done}/${k.total}`, L('доставлено', 'жеткізілді', 'delivered')],
    [SM.moneyK(k.due), L('осталось получить', 'алу керек', 'to collect')],
    [SM.moneyK(k.got), L('получено', 'алынды', 'collected')],
  ]
  return (
    <div className="min-h-full bg-canvas pb-6">
      <StaffHeader role="courier" sub={`${v.plate} · ${v.model}`} kpis={kpis} onProfile={onProfile} onBell={onBell} />

      {k.next ? <NextDelivery o={k.next} onOpen={() => onOpen(k.next.id)} onAccept={() => onAccept(k.next.id)} /> : (
        <div className="mx-4 mt-4 flex items-center gap-3 rounded-2xl bg-white p-4">
          <span className={`grid size-10 shrink-0 place-items-center rounded-full ${list.length ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-canvas text-muted'}`}><Icon name={list.length ? 'check' : 'truck'} size={20} stroke={2.2} /></span>
          <div>
            <b className="block text-[16px] font-semibold">{list.length ? L('Все заказы доставлены', 'Барлық тапсырыс жеткізілді', 'All orders delivered') : L('Машина ещё не загружена', 'Көлік әлі тиелмеген', 'The van isn’t loaded yet')}</b>
            <span className="text-[13px] text-muted">{list.length ? L('Сдайте деньги на складе', 'Ақшаны қоймаға тапсырыңыз', 'Hand in the money at the warehouse') : L('Заказы распределяет склад', 'Тапсырыстарды қойма бөледі', 'The warehouse assigns the orders')}</span>
          </div>
        </div>
      )}

      {open.length > 0 && <List title={L('Доставить сегодня', 'Бүгін жеткізу', 'To deliver today')} list={open} nextId={k.next?.id} onOpen={onOpen} />}
      {done.length > 0 && <List title={L('Доставлено', 'Жеткізілді', 'Delivered')} list={done} onOpen={onOpen} />}
    </div>
  )
}

/** The cell number, as on the shelf in the van. */
export function Cell({ n, done }: { n: number; done?: boolean }) {
  return (
    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${done ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-brand/10 text-brand'}`}>
      {done ? <Icon name="check" size={20} stroke={2.6} /> : <b className="text-[19px] font-bold tabular-nums">{n}</b>}
    </span>
  )
}

function NextDelivery({ o, onOpen, onAccept }: { o: any; onOpen: () => void; onAccept: () => void }) {
  const SM = useSM()
  const sh = SM.shop(o.shop)
  const icon = 'grid size-11 place-items-center rounded-[10px] bg-canvas text-ink hover:bg-line'
  return (
    <div className="mx-4 mt-4 rounded-2xl bg-white p-4">
      <span className="text-[13px] font-semibold text-brand">{L('Следующая доставка', 'Келесі жеткізу', 'Next delivery')} · {L('ячейка', 'ұяшық', 'cell')} {cellOf(o)}</span>
      <button type="button" onClick={onOpen} className="mt-1 block w-full text-left">
        <b className="block truncate text-[18px] font-bold tracking-[-0.2px]">{SM.nm(sh.name)}</b>
        <span className="block truncate text-[13px] text-muted">{SM.nm(sh.district)}</span>
        <span className="mt-1.5 flex items-baseline gap-1.5">
          {collects(o) && <b className="text-[16px] font-semibold">{SM.money(toCollect(o))}</b>}
          <span className="text-[13px] text-muted">{payNote(o)}</span>
        </span>
      </button>
      <div className="mt-3.5 flex gap-2">
        <button type="button" onClick={onAccept} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-[10px] bg-brand text-[15px] font-semibold text-white hover:bg-brand-600">
          <Icon name="box" size={17} />{L('Передать заказ', 'Тапсырысты беру', 'Hand over the order')}
        </button>
        <button type="button" aria-label="2GIS" onClick={() => toast(L('Открываем маршрут в 2ГИС', '2ГИС-те маршрут ашылуда', 'Opening the route in 2GIS'))} className={icon}><Icon name="route" size={19} /></button>
        <a href={`tel:${(sh.phone || '').replace(/[^+\d]/g, '')}`} aria-label={L('Позвонить', 'Қоңырау шалу', 'Call')} className={icon}><Icon name="phone" size={19} /></a>
      </div>
    </div>
  )
}

function List({ title, list, nextId, onOpen }: { title: string; list: any[]; nextId?: string; onOpen: (id: string) => void }) {
  const SM = useSM()
  return (
    <>
      <h2 className="px-4 pb-2.5 pt-5 text-[20px] font-bold tracking-[-0.3px]">{title}</h2>
      <div className="mx-4 overflow-hidden rounded-2xl bg-white">
        {list.map((o, i) => {
          const sh = SM.shop(o.shop), done = o.status === 'delivered'
          const got = (SM.S.settle[o.id] || {}).amount
          return (
            <button key={o.id} type="button" onClick={() => onOpen(o.id)} className={`flex w-full items-center gap-3 pl-4 text-left ${o.id === nextId ? 'bg-brand/[.04]' : 'hover:bg-canvas/60'}`}>
              <Cell n={cellOf(o)} done={done} />
              <span className={`flex min-w-0 flex-1 items-center gap-2 py-3 pr-3 ${i < list.length - 1 ? 'border-b border-line' : ''}`}>
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[15px] font-semibold">{SM.nm(sh.name)}</b>
                  <span className="block truncate text-[13px] text-muted">{SM.nm(sh.district)}</span>
                  <span className="mt-0.5 block truncate text-[13px]">
                    {done ? <span className="text-muted">{got ? `${L('Получено', 'Алынды', 'Collected')} ${SM.money(got)}` : payNote(o)}</span>
                      : <>{collects(o) && <b className="font-semibold">{SM.money(toCollect(o))} · </b>}<span className="text-muted">{payNote(o)}</span></>}
                  </span>
                </span>
                <Icon name="chev-r" size={18} className="shrink-0 text-muted" />
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}
