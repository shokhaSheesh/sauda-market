import { useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { toast } from '../../ui/Toast'
import { ScreenHeader } from '../shop/ScreenHeader'
import { ContactButtons } from './ContactButtons'
import { OrderRow, OrderSheet } from './ClientOrders'
import { allOrdersOf } from './orderHistory'
import { QrSheet } from './QrSheet'
import { ScheduleSheet } from './ScheduleSheet'
import { GOAL, VSTATE, vState } from './agentData'
import { STAGE, activatedAt, addVisit, orderCount, stageOf, visitsOf } from './clientData'

/** /agent/clients/:id: contacts, purchases and tier, recent orders, today's visits, details. */
export function ClientCard({ id, onBack, onVisit, onOrders }: { id: string; onBack: () => void; onOrders: () => void; onVisit: (visitId: string) => void }) {
  const SM = useSM()
  const [adding, setAdding] = useState(false)
  const [order, setOrder] = useState<any>(null)
  // ?qr=1 opens the owner's QR right away (after adding a client)
  const [params, setParams] = useSearchParams()
  const showQr = (on: boolean) => setParams(on ? { qr: '1' } : {}, { replace: true })
  const s = SM.shop(id)
  if (!s) return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Клиент', 'Клиент', 'Client')} onBack={onBack} />
      <p className="px-8 pt-16 text-center text-sm text-muted">{L('Клиент не найден', 'Клиент табылмады', 'Client not found')}</p>
    </div>
  )
  const st = stageOf(id)
  const lead = st === 'lead'
  const orders = allOrdersOf(id)
  // planned first (nearest on top), then the last finished ones
  const all = visitsOf(id)
  const visits = [...all.filter(r => vState(r) !== 'done'), ...all.filter(r => vState(r) === 'done').reverse().slice(0, 3)]
  const details: [string, string][] = [
    [L('Владелец', 'Иесі', 'Owner'), SM.nm(s.owner || '—')],
    [L('Телефон', 'Телефон', 'Phone'), s.phone || '—'],
    [L('Юрлицо', 'Заңды тұлға', 'Legal entity'), SM.nm(s.legal || '—')],
    [L('БИН/ИИН', 'БСН/ЖСН', 'BIN/IIN'), s.bin || '—'],
    [L('Касса', 'Касса', 'Till'), s.pos || L('нет', 'жоқ', 'none')],
    ...(lead ? [] : [[L('Активирован', 'Белсендірілді', 'Activated'), activatedAt(id, true) || '—'] as [string, string]]),
  ]

  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Клиент', 'Клиент', 'Client')} onBack={onBack} />
      <div className="flex-1 pb-6">
        <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"><Icon name={s.type === 'shop' ? 'store' : 'cup'} size={21} /></span>
            <div className="min-w-0 flex-1">
              <b className="block text-[17px] font-semibold leading-snug">{SM.nm(s.name)}</b>
              <span className="block text-[13px] leading-snug text-muted">{SM.nm(s.district)}</span>
              <span className={`mt-0.5 block text-[13px] ${STAGE[st].cls}`}>{STAGE[st].label()}</span>
              {s.blocked && <span className="mt-0.5 block text-[13px] text-[#D92D20]">{L('Заказы приостановлены', 'Тапсырыстар тоқтатылған', 'Orders are paused')}</span>}
            </div>
          </div>
          <div className="mt-3"><ContactButtons phone={s.phone} /></div>
        </div>

        {!lead && <Purchases id={id} />}

        {orders.length > 0 && <>
          <Title right={orders.length > 3 && <button type="button" onClick={onOrders} className="text-[14px] font-medium text-brand">{L('Все', 'Барлығы', 'All')} · {orders.length}</button>}>{L('Последние заказы', 'Соңғы тапсырыстар', 'Recent orders')}</Title>
          <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
            {orders.slice(0, 3).map(o => <OrderRow key={o.id} o={o} onClick={() => setOrder(o)} />)}
          </div>
        </>}

        {visits.length > 0 && <>
          <Title>{L('Визиты', 'Сапарлар', 'Visits')}</Title>
          <div className="mx-4 divide-y divide-line overflow-hidden rounded-2xl bg-white">
            {visits.map(r => {
              const v = VSTATE[vState(r)]
              return (
                <button key={r.id} type="button" onClick={() => onVisit(r.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-canvas/60">
                  <span className="w-[68px] shrink-0"><b className="block text-[15px] font-semibold">{r.date === SM.TODAY ? L('Сегодня', 'Бүгін', 'Today') : SM.date(r.date)}</b><span className="text-[13px] tabular-nums text-muted">{r.time}</span></span>
                  <span className="min-w-0 flex-1 text-[15px]">{GOAL[r.goal]()}<span className={`block text-[13px] ${v.cls}`}>{v.label()}</span></span>
                  <Icon name="chev-r" size={18} className="shrink-0 text-muted" />
                </button>
              )
            })}
          </div>
        </>}

        <Title>{L('Данные', 'Деректер', 'Details')}</Title>
        <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4 py-1">
          {details.map(([k, val]) => (
            <div key={k} className="flex justify-between gap-4 py-2.5 text-[14px]"><span className="shrink-0 text-muted">{k}</span><b className="text-right font-medium">{val}</b></div>
          ))}
        </div>
      </div>

      <div className="sticky bottom-0 space-y-2 bg-canvas/95 px-4 pb-7 pt-3 backdrop-blur">
        {lead && <Button onClick={() => showQr(true)}><Icon name="qr" size={18} />{L('Показать QR владельцу', 'QR-ды иесіне көрсету', 'Show the QR to the owner')}</Button>}
        <Button variant={lead ? 'outline' : 'primary'} onClick={() => setAdding(true)}><Icon name="calendar" size={18} />{L('Запланировать визит', 'Сапар жоспарлау', 'Schedule a visit')}</Button>
      </div>
      {params.get('qr') && <QrSheet shopId={id} onClose={() => showQr(false)} />}
      {order && <OrderSheet o={order} onClose={() => setOrder(null)} />}
      {adding && <ScheduleSheet onClose={() => setAdding(false)} onSave={(date, time) => {
        addVisit(id, date, time); setAdding(false)
        toast(L('Визит запланирован', 'Сапар жоспарланды', 'Visit scheduled') + ` · ${date === SM.TODAY ? L('сегодня', 'бүгін', 'today') : SM.date(date)}, ${time}`)
      }} />}
    </div>
  )
}

/** Month's purchases, order count, tier and what is left to the next one. */
function Purchases({ id }: { id: string }) {
  const SM = useSM()
  const vol: number = SM.vol90(id)
  const lv = SM.level(id), nx = SM.nextLevel(id)
  const cells: [string, string][] = [
    [SM.moneyK(vol), L('закупки за месяц', 'айлық сатып алу', 'bought this month')],
    [String(orderCount(id)), L('заказов', 'тапсырыс', 'orders')],
    [SM.lvlName(lv), L('уровень', 'деңгей', 'tier')],
  ]
  return (
    <div className="mx-4 mt-3 rounded-2xl bg-white py-4">
      <div className="grid grid-cols-3 divide-x divide-line">
        {cells.map(([v, label]) => (
          <div key={label} className="px-2 text-center">
            <b className="block truncate text-[17px] font-bold leading-tight">{v}</b>
            <span className="mt-0.5 block text-[12px] leading-tight text-muted">{label}</span>
          </div>
        ))}
      </div>
      {nx && (
        <div className="mx-4 mt-3.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-canvas"><i className="block h-full rounded-full bg-brand" style={{ width: `${Math.min(100, Math.max(3, (vol - lv.from) / (nx.from - lv.from) * 100))}%` }} /></div>
          <p className="mt-1.5 text-[13px] text-muted">{L(`До уровня «${SM.lvlName(nx)}» ещё ${SM.money(nx.from - vol)}`, `«${SM.lvlName(nx)}» деңгейіне дейін ${SM.money(nx.from - vol)}`, `${SM.money(nx.from - vol)} to ${SM.lvlName(nx)}`)}</p>
        </div>
      )}
    </div>
  )
}

function Title({ children, right }: { children: string; right?: ReactNode }) {
  return <div className="flex items-end justify-between px-4 pb-2 pt-5"><h3 className="text-[17px] font-bold tracking-[-0.2px]">{children}</h3>{right}</div>
}
