import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Qr } from '../../ui/Brand'
import { Button } from '../../ui/Button'
import { Sheet } from '../../ui/Sheet'
import { ProductThumb } from '../../ui/ProductThumb'
import { toast } from '../../ui/Toast'
import { visitSteps } from '../../sm/directories'
import { conf, courierPay } from '../../sm/settings'
import { ScreenHeader } from '../shop/ScreenHeader'
import { SELLER } from '../shop/order'
import { ContactButtons } from './ContactButtons'
import { QrSheet } from './QrSheet'
import { ScheduleSheet } from './ScheduleSheet'
import { qrSeed } from './activation'
import { GOAL, STARTER, cancelVisit, distanceTo, moveVisit, recOf, useStartVisit, visitById, vState, whenOf, type Visit } from './agentData'

/** One visit: GPS check-in → activation QR → training → first order → finish. Everything here reaches the client app. */
export function VisitScreen({ id, onBack, onFinished }: { id: string; onBack: () => void; onFinished: () => void }) {
  const SM = useSM()
  const r = visitById(id)
  const [menu, setMenu] = useState(false)
  const [moving, setMoving] = useState(false)
  const { checking, start } = useStartVisit()
  if (!r) return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Визит', 'Сапар', 'Visit')} onBack={onBack} />
      <p className="px-8 pt-16 text-center text-sm text-muted">{L('Визит не найден', 'Сапар табылмады', 'Visit not found')}</p>
    </div>
  )
  const v = SM.S.visits[r.id]
  const vs = vState(r)
  const today = r.date === SM.TODAY

  const finish = () => {
    if (!v || !SM.vSteps(r)) { toast(L('Отметьте хотя бы один пункт обучения', 'Кем дегенде бір оқыту тармағын белгілеңіз', 'Tick at least one training item')); return }
    SM.visitEnd(r.id)
    toast(L('Визит завершён', 'Сапар аяқталды', 'Visit finished'))
    onFinished()
  }

  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={`${today ? r.time : `${SM.date(r.date)}, ${r.time}`} · ${GOAL[r.goal]()}`} onBack={onBack}
        right={vs === 'plan' && <button type="button" onClick={() => setMenu(true)} aria-label={L('Действия', 'Әрекеттер', 'Actions')} className="grid size-10 place-items-center rounded-full hover:bg-canvas"><Icon name="more" size={20} /></button>} />
      <div className="flex-1 pb-6">
        <Steps r={r} />
        {vs === 'done' && <Summary r={r} />}
        <ShopCard r={r} />
        {vs === 'work' && <>
          <ActivationQr r={r} />
          <Training r={r} />
          <FirstOrder r={r} />
          <Note r={r} />
        </>}
      </div>

      {vs !== 'done' && (
        <div className="sticky bottom-0 bg-canvas/95 px-4 pb-7 pt-3 backdrop-blur">
          {vs === 'plan' && !today ? <>
            <Button onClick={() => setMoving(true)}><Icon name="calendar" size={18} />{L('Перенести', 'Ауыстыру', 'Move')}</Button>
            <p className="mt-2 text-center text-[12.5px] text-muted">{L('Начать можно в день визита', 'Сапар күні бастауға болады', 'You can start it on the day')} · {SM.date(r.date)}</p>
          </> : vs === 'plan' ? <>
            <button type="button" disabled={checking === r.id} onClick={() => start(r.id)}
              className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] bg-brand text-base font-semibold text-white hover:bg-brand-600 disabled:opacity-70">
              <Icon name="map" size={18} />{checking === r.id ? L('Проверяем GPS…', 'GPS тексеру…', 'Checking GPS…') : L('Начать визит', 'Сапарды бастау', 'Start visit')}
            </button>
            <p className="mt-2 text-center text-[12.5px] text-muted">{L(`Визит засчитается в ${conf().gps} м от точки`, `Сапар нүктеден ${conf().gps} м ішінде есептеледі`, `The visit counts within ${conf().gps} m of the outlet`)}</p>
          </> : (
            <button type="button" onClick={finish}
              className="flex h-[50px] w-full items-center justify-center gap-2 rounded-[10px] bg-brand text-base font-semibold text-white hover:bg-brand-600">
              <Icon name="check-c" size={18} />{L('Завершить визит', 'Сапарды аяқтау', 'Finish visit')}
            </button>
          )}
        </div>
      )}
      {menu && (
        <Sheet title={L('Визит', 'Сапар', 'Visit')} onClose={() => setMenu(false)}>
          <div className="divide-y divide-line pb-3">
            <button type="button" onClick={() => { setMenu(false); setMoving(true) }} className="flex h-[52px] w-full items-center gap-3 text-[16px]"><Icon name="calendar" size={20} />{L('Перенести', 'Ауыстыру', 'Move')}</button>
            {r.added && !r.by && <button type="button" onClick={() => { cancelVisit(r.id); toast(L('Визит отменён', 'Сапар тоқтатылды', 'Visit cancelled')); onBack() }} className="flex h-[52px] w-full items-center gap-3 text-[16px] text-[#FF3B30]"><Icon name="trash" size={20} />{L('Отменить визит', 'Сапардан бас тарту', 'Cancel the visit')}</button>}
          </div>
        </Sheet>
      )}
      {moving && <ScheduleSheet visit={r} onClose={() => setMoving(false)} onSave={(date, time) => {
        moveVisit(r.id, date, time); setMoving(false)
        toast(L('Визит перенесён', 'Сапар ауыстырылды', 'Visit moved') + ` · ${whenOf({ ...r, date, time })}`)
      }} />}
    </div>
  )
}

/** 5-step tracker: done steps get a check, the current one is ringed; on a finished visit, skipped steps get a dash. */
function Steps({ r }: { r: Visit }) {
  const SM = useSM()
  const v = SM.S.visits[r.id]
  const vs = vState(r)
  const done = vs === 'done'
  const seeded = done && !v // finished before today's demo session: the full visit happened
  const n = visitSteps(v).length
  const F: [string, boolean][] = [
    ['GPS', !!(v && v.start) || done],
    ['QR', !!SM.S.onb[r.shop] || !SM.isLead(r.shop)],
    [L('Обучение', 'Оқыту', 'Training'), SM.vSteps(r) >= n || done],
    [L('Заказ', 'Тапсырыс', 'Order'), !!(v && v.order) || seeded],
    [L('Итог', 'Қорытынды', 'Wrap-up'), done],
  ]
  const cur = done ? -1 : F.findIndex(x => !x[1])
  return (
    <div className="flex bg-white px-3 pb-3.5 pt-1">
      {F.map(([label, ok], i) => (
        <div key={label} className="relative flex flex-1 flex-col items-center gap-1">
          {/* connector from the previous circle's edge to this circle's edge */}
          {i > 0 && <i className={`absolute top-[11px] h-0.5 right-[calc(50%+16px)] w-[calc(100%-32px)] rounded-full ${F[i - 1][1] && (ok || i === cur) ? 'bg-brand' : 'bg-line'}`} />}
          <span className={`grid size-6 place-items-center rounded-full text-[11px] font-bold ${ok ? 'bg-brand text-white' : i === cur ? 'text-brand ring-2 ring-inset ring-brand' : 'bg-canvas text-muted'}`}>
            {ok ? <Icon name="check" size={12} stroke={3} /> : done ? '–' : i + 1}
          </span>
          <span className={`text-[11.5px] ${ok || i === cur ? 'font-semibold text-ink' : 'text-muted'}`}>{label}</span>
        </div>
      ))}
    </div>
  )
}

/** Who and where: status + distance (or GPS time) under the name, owner/phone/till, then call and 2GIS side by side. */
function ShopCard({ r }: { r: Visit }) {
  const SM = useSM()
  const sh = SM.shop(r.shop)
  const v = SM.S.visits[r.id]
  const vs = vState(r)
  const lead = SM.isLead(sh.id)
  const where = vs === 'done' ? null : v?.start ? `GPS · ${v.start}` : distanceTo(r)
  const rows: [string, string][] = [
    [L('Владелец', 'Иесі', 'Owner'), SM.nm(sh.owner || '—')],
    [L('Телефон', 'Телефон', 'Phone'), sh.phone || '—'],
    [L('Касса', 'Касса', 'Till'), sh.pos || L('нет', 'жоқ', 'none')],
  ]
  return (
    <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand/10 text-brand"><Icon name={sh.type === 'shop' ? 'store' : 'cup'} size={21} /></span>
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[16px] font-semibold">{SM.nm(sh.name)}</b>
          <span className="block truncate text-[13px] text-muted">{SM.nm(sh.district)}</span>
          <span className="block truncate text-[12.5px]">
            <span className={lead ? 'text-[#D97706]' : 'text-[#16A34A]'}>{lead ? L('не активирован', 'белсендірілмеген', 'not activated') : L('в Sauda', 'Sauda-да', 'on Sauda')}</span>
            {where && <span className="text-muted"> · {where}</span>}
          </span>
        </div>
      </div>
      <div className="mt-3 divide-y divide-line border-t border-line">
        {rows.map(([k, val]) => (
          <div key={k} className="flex justify-between gap-3 py-2 text-[14px]"><span className="text-muted">{k}</span><b className="truncate font-medium">{val}</b></div>
        ))}
      </div>
      <ContactButtons phone={sh.phone} />
    </div>
  )
}

/** Activation QR for a shop not yet on Sauda. Shown big in a sheet; the owner scans it in the Sauda app. */
function ActivationQr({ r }: { r: Visit }) {
  const SM = useSM()
  const [open, setOpen] = useState(false)
  const on = !!SM.S.onb[r.shop]
  if (!SM.isLead(r.shop) && !on) return null
  return (
    <>
      <Title>{L('Активация', 'Белсендіру', 'Activation')}</Title>
      <button type="button" onClick={() => !on && setOpen(true)} className="mx-4 flex w-[calc(100%-32px)] items-center gap-3.5 rounded-2xl bg-white p-4 text-left">
        <span className={`size-[72px] shrink-0 rounded-lg border border-line p-1 ${on ? 'opacity-40' : ''}`}><Qr seed={qrSeed(r.shop)} size={64} /></span>
        <span className="min-w-0 flex-1">
          <b className="block text-[15px] font-semibold">{on ? L('Магазин активирован', 'Дүкен белсендірілді', 'Shop activated') : L('Покажите QR владельцу', 'QR-ды иесіне көрсетіңіз', 'Show the QR to the owner')}</b>
          <span className="mt-0.5 block text-[13px] leading-snug text-muted">
            {on ? L('Компания, БИН и адрес уже в приложении владельца', 'Компания, БСН және мекенжай иесінің қосымшасында', 'Company, BIN and address are in the owner’s app')
              : L('Он сканирует его в приложении Sauda — данные точки подставятся сами', 'Ол Sauda қосымшасында сканерлейді — деректер өзі толады', 'They scan it in the Sauda app and the outlet details fill in')}
          </span>
        </span>
        {on ? <Icon name="check-c" size={22} className="shrink-0 text-[#16A34A]" /> : <Icon name="chev-r" size={18} className="shrink-0 text-muted" />}
      </button>
      {open && <QrSheet shopId={r.shop} onClose={() => setOpen(false)} />}
    </>
  )
}

/** Training checklist (same for every agent). Tap to tick or untick. */
function Training({ r }: { r: Visit }) {
  const SM = useSM()
  const v = SM.S.visits[r.id]
  const steps = visitSteps(v), n = SM.vSteps(r)
  return (
    <>
      <Title right={`${n}/${steps.length}`}>{L('Обучение', 'Оқыту', 'Training')}</Title>
      <div className="mx-4 overflow-hidden rounded-2xl bg-white">
        {steps.map((t, i) => {
          const on = !!v.steps[t.id]
          return (
            <button key={t.id} type="button" onClick={() => SM.visitStep(r.id, t.id)}
              className="flex w-full items-start gap-3 px-4 text-left">
              <span className={`mt-3 grid size-[22px] shrink-0 place-items-center rounded-full ${on ? 'bg-brand text-white' : 'border-[1.5px] border-[#C7CAD1]'}`}>
                {on && <Icon name="check" size={13} stroke={3} />}
              </span>
              <span className={`min-w-0 flex-1 py-2.5 ${i < steps.length - 1 ? 'border-b border-line' : ''}`}>
                <b className={`block text-[15px] font-medium ${on ? 'text-muted line-through decoration-[#C7CAD1]' : ''}`}>{SM.tx(t.n)}</b>
                {t.d && <span className="block text-[13px] leading-snug text-muted">{SM.tx(t.d)}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}

/** First order on the client's behalf: a starter basket by outlet type, the minimum-order check, pay on delivery. */
function FirstOrder({ r }: { r: Visit }) {
  const SM = useSM()
  const sh = SM.shop(r.shop)
  const v = SM.S.visits[r.id]
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(STARTER(sh.type).filter(([pid]) => SM.inStock(pid))))
  const placed = v.order && SM.order(v.order)

  if (placed) return (
    <>
      <Title>{sh.lead ? L('Первый заказ', 'Алғашқы тапсырыс', 'First order') : L('Заказ', 'Тапсырыс', 'Order')}</Title>
      <div className="mx-4 flex items-center gap-3 rounded-2xl bg-white p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#16A34A]/10 text-[#16A34A]"><Icon name="receipt" size={19} /></span>
        <div className="min-w-0 flex-1">
          <b className="block text-[15px] font-semibold">{placed.id} · {SM.money(placed.total)}</b>
          <span className="block text-[13px] text-muted">{L('Клиент видит заказ в приложении · оплата при получении', 'Клиент тапсырысты қосымшада көреді · алғанда төлеу', 'The client sees it in the app · pay on delivery')}</span>
        </div>
      </div>
    </>
  )

  const lines = Object.entries(qty).map(([pid, q]) => { const p = SM.prod(pid); const of = SM.bestOffer(p, r.shop); return { pid, p, of, q } })
  const total = lines.reduce((t, l) => t + l.q * l.of.price, 0)
  const min = SM.dist(SELLER).minOrder as number
  const lack = Math.max(0, min - total)
  const step = (pid: string, d: number) => setQty(o => {
    const m = SM.bestOffer(SM.prod(pid)).minQty || 1
    return { ...o, [pid]: Math.max(0, Math.min(SM.stk(pid), o[pid] + d * m)) }
  })
  const place = () => {
    const items = lines.filter(l => l.q > 0).map(l => ({ pid: l.pid, qty: l.q }))
    const o = SM.agentOrder(r.id, items, courierPay())
    if (o) toast(`${L('Заказ', 'Тапсырыс', 'Order')} ${o.id} ${L('оформлен — клиент получил пуш', 'рәсімделді — клиент пуш алды', 'placed — the client got a push')}`)
  }

  return (
    <>
      <Title>{sh.lead ? L('Первый заказ за клиента', 'Клиент атынан алғашқы тапсырыс', 'First order for the client') : L('Заказ за клиента', 'Клиент атынан тапсырыс', 'Order for the client')}</Title>
      <div className="mx-4 rounded-2xl bg-white px-4 pb-4">
        {lines.map(({ pid, p, of, q }) => (
          <div key={pid} className="flex items-center gap-3 border-b border-line py-3">
            <ProductThumb p={p} />
            <div className="min-w-0 flex-1">
              <b className="line-clamp-2 text-[14px] font-medium leading-snug">{SM.pname(p)}</b>
              <span className="text-[12.5px] text-muted">{of.old && <><s>{SM.money(of.old)}</s> </>}{SM.money(of.price)} / {SM.unit(p.unit)}</span>
            </div>
            <div className="flex h-9 shrink-0 items-center rounded-full bg-canvas">
              <button type="button" aria-label="−" onClick={() => step(pid, -1)} className="grid size-9 place-items-center text-ink"><Icon name="minus" size={16} /></button>
              <b className="min-w-7 text-center text-[14px] tabular-nums">{q}</b>
              <button type="button" aria-label="+" onClick={() => step(pid, 1)} className="grid size-9 place-items-center text-ink"><Icon name="plus" size={16} /></button>
            </div>
          </div>
        ))}
        <div className="flex items-baseline justify-between pt-3">
          <span className="text-[14px] text-muted">{L('Итого', 'Барлығы', 'Total')}</span>
          <b className="text-[18px] font-bold">{SM.money(total)}</b>
        </div>
        {lack > 0 && <p className="mt-0.5 text-right text-[12.5px] text-[#D97706]">{L('До минимального заказа', 'Ең аз тапсырысқа дейін', 'To the minimum order')} {SM.money(lack)}</p>}
        {sh.blocked && <p className="mt-0.5 text-right text-[12.5px] text-[#D92D20]">{L('Заказы приостановлены', 'Тапсырыстар тоқтатылған', 'Orders are paused')}</p>}
        <button type="button" disabled={lack > 0 || !!sh.blocked} onClick={place}
          className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-brand text-[15px] font-semibold text-brand hover:bg-brand/5 disabled:border-line disabled:text-[#A5A7AD] disabled:hover:bg-transparent">
          <Icon name="receipt" size={17} />{L('Оформить за клиента', 'Клиент атынан рәсімдеу', 'Place for the client')}
        </button>
        <p className="mt-2 text-center text-[12.5px] text-muted">{L('Клиент получит пуш · оплата при получении', 'Клиент пуш алады · алғанда төлеу', 'The client gets a push · pay on delivery')}</p>
      </div>
    </>
  )
}

/** Comment for the manager; saved as it is typed. */
function Note({ r }: { r: Visit }) {
  const SM = useSM()
  const v = SM.S.visits[r.id]
  return (
    <>
      <Title>{L('Комментарий', 'Пікір', 'Comment')}</Title>
      <textarea value={v.note ?? ''} rows={3} maxLength={300} onChange={e => { v.note = e.target.value; SM.save() }} aria-label={L('Комментарий', 'Пікір', 'Comment')} placeholder={L('Как прошёл визит (необязательно)', 'Сапар қалай өтті (міндетті емес)', 'How the visit went (optional)')}
        className="mx-4 block w-[calc(100%-32px)] resize-none rounded-2xl border border-transparent bg-white px-4 py-3 text-[15px] outline-none placeholder:text-muted focus:border-brand" />
    </>
  )
}

/** Finished visit: when, training score, order, agent's note. */
function Summary({ r }: { r: Visit }) {
  const SM = useSM()
  const v = recOf(r)
  const n = visitSteps(v).length
  const order = v?.order && SM.order(v.order)
  const rows: [string, string][] = [
    [L('Обучение', 'Оқыту', 'Training'), `${SM.vSteps(r)}/${n}`],
    ...(v?.gps != null ? [['GPS', `${v.gps} ${L('м от точки', 'м нүктеден', 'm from the outlet')}`] as [string, string]] : []),
    ...(v?.start ? [[L('Начат', 'Басталды', 'Started'), v.start] as [string, string]] : []),
    ...(v?.done ? [[L('Завершён', 'Аяқталды', 'Finished'), v.done] as [string, string]] : []),
    ...(order ? [[L('Заказ', 'Тапсырыс', 'Order'), `${order.id} · ${SM.money(order.total)}`] as [string, string]] : []),
  ]
  return (
    <>
      <Title>{L('Итог визита', 'Сапар қорытындысы', 'Visit result')}</Title>
      <div className="mx-4 rounded-2xl bg-white p-4">
        <span className="flex items-center gap-2 text-[15px] font-semibold text-[#16A34A]"><Icon name="check-c" size={19} />{L('Визит завершён', 'Сапар аяқталды', 'Visit finished')}</span>
        <div className="mt-2 divide-y divide-line">
          {rows.map(([k, val]) => <div key={k} className="flex justify-between py-2 text-[14px]"><span className="text-muted">{k}</span><b className="font-medium">{val}</b></div>)}
        </div>
        {v?.note && <p className="mt-1 text-[14px] leading-snug text-ink/80">{v.note}</p>}
      </div>
    </>
  )
}

function Title({ children, right }: { children: string; right?: string }) {
  return (
    <div className="flex items-end justify-between px-4 pb-2 pt-5">
      <h3 className="text-[17px] font-bold tracking-[-0.2px]">{children}</h3>
      {right && <span className="text-[13px] font-semibold text-muted">{right}</span>}
    </div>
  )
}
