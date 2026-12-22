import { useSM, L } from '../../sm/useSM'
import { streetOf, toOf } from '../shop/orderPoint'
import { Icon } from '../../ui/Icon'
import { toast } from '../../ui/Toast'
import { StaffHeader } from './StaffHeader'
import { Button } from '../../ui/Button'
import { vanText, vehicle } from './role'
import { cashShift, cellOf, collects, courierStats, kmText, mustReturn, payNote, returnsState, stops, toCollect, vanBack, type Stop } from './courierData'

/** /agent/courier: today's numbers, the next delivery, then the route: stops in driving order with arrival times. */
export function CourierHome({ onOpen, onAccept, onCash, onVan, onProfile, onBell }: { onCash: () => void; onVan: () => void; onOpen: (id: string) => void; onAccept: (id: string) => void; onProfile: () => void; onBell: () => void }) {
  const SM = useSM()
  const k = courierStats()
  const list = stops()
  const open = list.filter(s => s.o.status !== 'delivered'), done = list.filter(s => s.o.status === 'delivered')
  const kpis: [string, string][] = [
    [`${k.done}/${k.total}`, L('доставлено', 'жеткізілді', 'delivered')],
    [SM.moneyK(k.due), L('осталось получить', 'алу керек', 'to collect')],
    [SM.moneyK(k.got), L('получено', 'алынды', 'collected')],
  ]
  return (
    <div className="min-h-full bg-canvas pb-6">
      <StaffHeader role="courier" sub={vanText()} kpis={kpis} onProfile={onProfile} onBell={onBell} />

      {k.next ? <NextDelivery s={k.next} onOpen={() => onOpen(k.next!.o.id)} onAccept={() => onAccept(k.next!.o.id)} /> : mustReturn() ? <ComeBack /> : list.length ? <AllDone onCash={onCash} onVan={onVan} /> : (
        <Notice icon="truck" title={L('Машина ещё не загружена', 'Көлік әлі тиелмеген', 'The van isn’t loaded yet')} text={L('Заказы распределяет склад', 'Тапсырыстарды қойма бөледі', 'The warehouse assigns the orders')} />
      )}

      {open.length > 0 && <List title={L('Маршрут', 'Маршрут', 'Route')} list={open} nextId={k.next?.o.id} onOpen={onOpen} />}
      {done.length > 0 && <List title={L('Доставлено', 'Жеткізілді', 'Delivered')} list={done} onOpen={onOpen} />}
    </div>
  )
}

/** Everything is delivered: the courier says when the van is back, and the warehouse can load it again. */
function ComeBack() {
  return (
    <>
      <Notice icon="truck" title={L('Все заказы доставлены', 'Барлық тапсырыс жеткізілді', 'All orders delivered')} text={L('Возвращайтесь на склад', 'Қоймаға қайтыңыз', 'Drive back to the warehouse')} />
      <div className="px-4 pt-3"><Button onClick={() => { vanBack(vehicle().id); toast(L('Отмечено: вы на складе', 'Белгіленді: сіз қоймадасыз', 'Marked: you are at the warehouse')) }}>{L('Вернулся на склад', 'Қоймаға оралдым', 'Back at the warehouse')}</Button></div>
    </>
  )
}

/** End of the route: what is left to do is to hand in the cash and the returns. */
function AllDone({ onCash, onVan }: { onCash: () => void; onVan: () => void }) {
  const SM = useSM()
  const { hand, waiting } = cashShift()
  const returns = !waiting && hand <= 0 && returnsState().inVan.length > 0 // cash first, then the goods
  return (
    <button type="button" onClick={returns ? onVan : onCash} className="block w-full text-left">
      <Notice done icon="check" title={L('Все заказы доставлены', 'Барлық тапсырыс жеткізілді', 'All orders delivered')}
        text={waiting ? L('Кассир пересчитывает деньги', 'Кассир ақшаны санап жатыр', 'The cashier is counting the money')
          : hand > 0 ? `${L('Сдайте наличные', 'Қолма-қол ақшаны тапсырыңыз', 'Hand in the cash')}: ${SM.money(hand)}`
            : returns ? L('Сдайте возвраты на склад', 'Қайтаруларды қоймаға тапсырыңыз', 'Hand in the returns at the warehouse')
              : L('Наличных на руках нет', 'Қолда қолма-қол ақша жоқ', 'No cash on hand')} />
    </button>
  )
}

function Notice({ icon, title, text, done }: { icon: string; title: string; text: string; done?: boolean }) {
  return (
    <span className="mx-4 mt-4 flex items-center gap-3 rounded-2xl bg-white p-4">
      <span className={`grid size-10 shrink-0 place-items-center rounded-full ${done ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-canvas text-muted'}`}><Icon name={icon} size={20} stroke={2.2} /></span>
      <span className="min-w-0 flex-1"><b className="block text-[16px] font-semibold">{title}</b><span className="block text-[13px] text-muted">{text}</span></span>
      {done && <Icon name="chev-r" size={18} className="shrink-0 text-muted" />}
    </span>
  )
}

/** The stop's number on the route; a check once delivered. */
export function StopNo({ n, done }: { n: number; done?: boolean }) {
  return (
    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${done ? 'bg-[#16A34A]/10 text-[#16A34A]' : 'bg-brand/10 text-brand'}`}>
      {done ? <Icon name="check" size={20} stroke={2.6} /> : <b className="text-[19px] font-bold tabular-nums">{n}</b>}
    </span>
  )
}

function NextDelivery({ s, onOpen, onAccept }: { s: Stop; onOpen: () => void; onAccept: () => void }) {
  const SM = useSM()
  const o = s.o, sh = SM.shop(o.shop)
  const icon = 'grid size-11 place-items-center rounded-[10px] bg-canvas text-ink hover:bg-line'
  return (
    <div className="mx-4 mt-4 rounded-2xl bg-white p-4">
      <span className="text-[13px] font-semibold text-brand">{L('Следующая доставка', 'Келесі жеткізу', 'Next delivery')} · {s.eta}</span>
      <button type="button" onClick={onOpen} className="mt-1 block w-full text-left">
        <b className="block truncate text-[18px] font-bold tracking-[-0.2px]">{SM.nm(sh.name)}</b>
        <span className="block truncate text-[13px] text-muted">{streetOf(toOf(o))}</span>
        <span className="block text-[13px] text-muted">{kmText(s.km)} · {s.min} {L('мин', 'мин', 'min')} · {L('ячейка', 'ұяшық', 'cell')} {cellOf(o)}</span>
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

function List({ title, list, nextId, onOpen }: { title: string; list: Stop[]; nextId?: string; onOpen: (id: string) => void }) {
  const SM = useSM()
  return (
    <>
      <h2 className="px-4 pb-2.5 pt-5 text-[20px] font-bold tracking-[-0.3px]">{title}</h2>
      <div className="mx-4 overflow-hidden rounded-2xl bg-white">
        {list.map((s, i) => {
          const o = s.o, sh = SM.shop(o.shop), done = o.status === 'delivered'
          const { amount: got, tm } = SM.settleOf(o.id) || {}
          return (
            <button key={o.id} type="button" onClick={() => onOpen(o.id)} className={`flex w-full items-center gap-3 pl-4 text-left ${o.id === nextId ? 'bg-brand/[.04]' : 'hover:bg-canvas/60'}`}>
              <StopNo n={s.n} done={done} />
              <span className={`flex min-w-0 flex-1 items-center gap-2 py-3 pr-4 ${i < list.length - 1 ? 'border-b border-line' : ''}`}>
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[15px] font-semibold">{SM.nm(sh.name)}</b>
                  <span className="block truncate text-[13px] text-muted">{streetOf(toOf(o))}</span>
                  <span className="mt-0.5 block truncate text-[13px]">
                    {done ? <span className="text-muted">{got ? `${L('Получено', 'Алынды', 'Collected')} ${SM.money(got)}` : payNote(o)}</span>
                      : <>{collects(o) && <b className="font-semibold">{SM.money(toCollect(o))} · </b>}<span className="text-muted">{payNote(o)}</span></>}
                  </span>
                </span>
                <span className="shrink-0 self-start text-right">
                  <b className="block text-[15px] font-semibold tabular-nums">{done ? tm : s.eta}</b>
                  {!done && <span className="block text-[13px] text-muted">{kmText(s.km)}</span>}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}
