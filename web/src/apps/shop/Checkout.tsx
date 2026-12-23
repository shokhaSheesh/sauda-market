import { useState } from 'react'
import { Navigate } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { ProductImg } from '../../ui/ProductImg'
import { ScreenHeader } from './ScreenHeader'
import { Row } from './CartScreen'
import { SELLER, cartPromos, cartSummary, deliverySlot, linesWord } from './order'
import { allPoints, curPoint } from './storePoint'
import { setTo } from './orderPoint'
import { courierPay, PAYS, payOn } from '../../sm/settings'
import { PointSheet } from './StorePoints'

type Pay = 'now' | 'card' | 'qr' | 'kaspi' | 'transfer' | 'factor'

/** Payment methods, grouped the way a shop owner thinks about them: pay the courier / pay now / pay later.
 *  Shown as a 3-way switch, then only that group's methods. */
type When = 'deliv' | 'now' | 'later'
/** Methods switched off in the admin panel aren't shown. */
const GROUPS = (): { id: When; t: string; keys: Pay[] }[] => ([
  { id: 'deliv', t: L('Курьеру', 'Курьерге', 'Courier'), keys: [...PAYS.deliv] },
  { id: 'now', t: L('Сейчас', 'Қазір', 'Now'), keys: [...PAYS.now] },
  { id: 'later', t: L('Позже', 'Кейін', 'Later'), keys: [...PAYS.later] },
] as { id: When; t: string; keys: Pay[] }[]).map(g => ({ ...g, keys: g.keys.filter(payOn) })).filter(g => g.keys.length)
const groupOf = (k: Pay): When | undefined => GROUPS().find(g => g.keys.includes(k))?.id
const ICON: Record<Pay, string> = { now: 'cash', card: 'card', qr: 'qr', kaspi: 'wallet', transfer: 'file', factor: 'bank' }

/** /shop/checkout — address, delivery slot, payment, cashback, comment, totals. «Оформить заказ» pinned at the bottom. */
export function Checkout({ onBack, onDone, onAddPoint }: { onBack: () => void; onDone: (ids: string[]) => void; onAddPoint: () => void }) {
  const SM = useSM()
  const c = cartSummary()
  const [pay, setPay] = useState<Pay>(courierPay() as Pay)
  const [when, setWhen] = useState<When>('deliv')
  const [term, setTerm] = useState(30)
  const [useCb, setUseCb] = useState(true)
  const [point, setPoint] = useState(curPoint().id)
  const [pickPoint, setPickPoint] = useState(false)
  const [note, setNote] = useState('')

  if (!c.items.length || c.lack > 0) return <Navigate to="/shop/cart" replace />

  const slot = deliverySlot()
  const pt = allPoints().find(x => x.id === point)!
  const cbAvail = SM.cbBal()
  const cbUse = pay === 'kaspi' && useCb ? SM.cbMax(c.total) : 0
  const toPay = c.total - cbUse
  const earn = SM.cartEarn(c.items)
  const gifts = cartPromos().filter(x => x.free > 0)

  /** why a method can't be used right now (null = available) */
  const blocked = (k: Pay): string | null => {
    if (k === 'transfer' && SM.limitLeft('s1') < c.total) return L(`Лимит отсрочки ${SM.money(Math.max(0, SM.limitLeft('s1')))} — погасите долг`, `Кейінге қалдыру лимиті ${SM.money(Math.max(0, SM.limitLeft('s1')))}`, `Deferral limit ${SM.money(Math.max(0, SM.limitLeft('s1')))}, pay off a debt`)
    if (k === 'factor' && !SM.factorOn()) return L('Не подключён · подключите в профиле', 'Қосылмаған · профильде қосыңыз', 'Not enabled · turn it on in Profile')
    if (k === 'factor' && SM.factorLeft('s1') < c.total) return L('Не хватает лимита факторинга', 'Факторинг лимиті жетпейді', 'Not enough factoring limit')
    return null
  }

  const place = () => {
    const made = SM.placeOrder(c.items, { pay, src: c.items.some((i: any) => i.src === 'chat') ? 'chat' : 'app', scan: c.items.some((i: any) => i.src === 'scan'), cb: { [SELLER]: cbUse }, fTerm: { [SELLER]: term } })
    made.forEach((o: any) => { setTo(o.id, pt); if (note.trim()) o.note = note.trim() })
    SM.S.cart = SM.S.cart.filter((x: any) => x.dist !== SELLER); SM.save()
    onDone(made.map((o: any) => o.id))
  }

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <ScreenHeader title={L('Оформление заказа', 'Тапсырысты рәсімдеу', 'Checkout')} onBack={onBack} />

      {/* where + when */}
      <section className="mx-4 mt-3 rounded-2xl bg-white">
        <button type="button" onClick={() => setPickPoint(true)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas"><Icon name="store" size={20} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] text-muted">{L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address')}</span>
            <b className="block truncate text-[15px] font-semibold">{SM.tx(pt)}</b>
            <span className="block truncate text-[13px] text-muted">{SM.nm(pt.addr)}</span>
          </span>
          <Icon name="chev-r" size={18} className="text-muted" />
        </button>
        <div className="mx-4 border-t border-line" />
        <div className="flex items-center gap-3 px-4 py-3.5">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas"><Icon name="truck" size={20} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-[12px] text-muted">{L('Доставка', 'Жеткізу', 'Delivery')} · {L('бесплатно', 'тегін', 'free')}</span>
            <b className="block text-[15px] font-semibold">{slot.days} · {slot.range}</b>
          </span>
        </div>
      </section>

      {/* payment: 3-way switch, then the methods of that group */}
      <h3 className="px-5 pb-2 pt-5 text-[17px] font-semibold">{L('Оплата', 'Төлем', 'Payment')}</h3>
      <div className="mx-4 grid auto-cols-fr grid-flow-col gap-1 rounded-[14px] bg-[#E4E6EA] p-1">
        {GROUPS().map(g => (
          <button key={g.id} type="button" aria-pressed={when === g.id}
            onClick={() => { setWhen(g.id); const k = g.keys.find(x => !blocked(x)); if (k && groupOf(pay) !== g.id) setPay(k) }}
            className={`h-9 rounded-[10px] text-[13.5px] font-semibold transition-all ${when === g.id ? 'bg-white text-ink shadow-[0_1px_4px_rgba(0,0,0,.1)]' : 'text-[#5F6268] hover:text-ink'}`}>{g.t}</button>
        ))}
      </div>
      {GROUPS().filter(g => g.id === when).map(g => (
        <section key={g.id} className="mx-4 mt-2 rounded-2xl bg-white py-1">
          {g.keys.map(k => {
            const why = blocked(k); const on = pay === k
            return (
              <div key={k} className="border-b border-line last:border-b-0">
                <button type="button" disabled={!!why} onClick={() => setPay(k)} aria-pressed={on}
                  className="flex w-full items-center gap-3 px-4 py-3 text-left disabled:cursor-default">
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${on ? 'bg-brand-050 text-brand' : 'bg-canvas text-ink'} ${why ? 'opacity-40' : ''}`}>
                    {k === 'kaspi' || k === 'qr' ? <span className="text-[10.5px] font-extrabold tracking-[-.2px] text-[#F14635]">Kaspi</span> : <Icon name={ICON[k]} size={20} />}
                  </span>
                  <span className={`min-w-0 flex-1 ${why ? 'opacity-50' : ''}`}>
                    <b className="block text-[15px] font-medium leading-5">{SM.tx(SM.D.pays[k])}</b>
                    {why && <span className="block truncate text-[12.5px] leading-[17px] text-muted">{why}</span>}
                  </span>
                  <span className={`grid size-[22px] shrink-0 place-items-center rounded-full border-2 transition-colors ${on ? 'border-brand' : 'border-[#D0D2D6]'}`}>
                    {on && <span className="size-2.5 rounded-full bg-brand" />}
                  </span>
                </button>
                {on && k === 'factor' && (
                  <div className="flex gap-2 px-4 pb-3 pl-[68px]">
                    {SM.FACT.terms.map((t: number) => (
                      <button key={t} type="button" onClick={() => setTerm(t)}
                        className={`h-8 rounded-full px-3 text-[13px] font-medium ${term === t ? 'bg-ink text-white' : 'bg-canvas'}`}>{t} {L('дней', 'күн', 'days')}</button>
                    ))}
                    <span className="ml-auto self-center text-[12.5px] text-muted">{SM.pct(SM.FACT.fee * term / 30)}</span>
                  </div>
                )}
              </div>
            )
          })}
        </section>
      ))}

      {/* cashback: only with «Сейчас» (Kaspi remote payment) */}
      {pay === 'kaspi' && cbAvail > 0 && (
        <section className="mx-4 mt-3 flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5">
          <span className="min-w-0 flex-1">
            <b className="block text-[15px] font-medium">{L('Списать кешбек', 'Кешбэкті жұмсау', 'Use cashback')}</b>
            <span className="block text-[12.5px] text-muted">{L('доступно', 'қолжетімді', 'available')} {SM.money(cbAvail)}</span>
          </span>
          <b className="text-[15px] font-semibold text-[#1E9E4A]">−{SM.money(SM.cbMax(c.total))}</b>
          <Toggle on={useCb} onChange={setUseCb} />
        </section>
      )}

      {/* comment */}
      <h3 className="px-5 pb-2 pt-5 text-[17px] font-semibold">{L('Комментарий', 'Түсініктеме', 'Comment')}</h3>
      <section className="mx-4 rounded-2xl bg-white p-1">
        <textarea value={note} onChange={e => setNote(e.target.value.slice(0, 200))} rows={2}
          placeholder={L('Например: заезд со двора, позвонить за 30 минут', 'Мысалы: ауладан кіру, 30 минут бұрын қоңырау шалу', 'E.g. use the back entrance, call 30 min ahead')}
          className="block w-full resize-none rounded-xl px-3 py-2.5 text-[15px] outline-none placeholder:text-[#A5A7AD]" />
      </section>

      {/* order summary */}
      <h3 className="px-5 pb-2 pt-5 text-[17px] font-semibold">{L('Ваш заказ', 'Тапсырысыңыз', 'Your order')}</h3>
      <section className="mx-4 rounded-2xl bg-white p-4 text-[14px]">
        <button type="button" onClick={onBack} className="flex w-full items-center gap-2 pb-3">
          <span className="flex">
            {c.items.slice(0, 5).map((i, k) => (
              <span key={i.pid} className="relative -ml-2 size-11 overflow-hidden rounded-xl border-2 border-white bg-[#F6F7F9] first:ml-0" style={{ zIndex: 5 - k }}>
                <span className="absolute inset-1"><ProductImg p={SM.prod(i.pid)} className="mix-blend-multiply" /></span>
              </span>
            ))}
          </span>
          <span className="flex-1 text-left text-[13px] text-muted">{c.items.length} {linesWord(c.items.length)}{c.items.length > 5 ? ` · +${c.items.length - 5}` : ''}</span>
          <Icon name="chev-r" size={16} className="text-muted" />
        </button>
        {gifts.map(({ pr, free }) => (
          <div key={pr.id} className="mb-2 flex items-center gap-2 rounded-xl bg-[#E8F8EE] px-3 py-2 text-[13px] text-[#16723A]">
            <Icon name="gift" size={16} />{L(`Подарок по акции: ${free} уп., приедет с заказом`, `Акция сыйлығы: ${free} қаптама, тапсырыспен келеді`, `${free} free ${free === 1 ? 'pack' : 'packs'} with this order`)}
          </div>
        ))}
        <Row k={`${L('Товары', 'Тауарлар', 'Items')} · ${c.items.length}`} v={SM.money(c.total)} />
        <Row k={L('Кешбек после доставки', 'Жеткізуден кейін кешбэк', 'Cashback after delivery')} v={<span className="text-[#1E9E4A]">+{SM.money(earn)}</span>} />
        {cbUse > 0 && <Row k={L('Оплата кешбеком', 'Кешбэкпен төлем', 'Paid with cashback')} v={<span className="text-[#1E9E4A]">−{SM.money(cbUse)}</span>} />}
        <Row k={L('Доставка', 'Жеткізу', 'Delivery')} v={<span className="text-[#1E9E4A]">{L('Бесплатно', 'Тегін', 'Free')}</span>} />
        <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
          <b className="text-[16px] font-semibold">{L('К оплате', 'Төлеуге', 'To pay')}</b>
          <b className="text-[18px] font-bold">{SM.money(toPay)}</b>
        </div>
      </section>
      <p className="px-6 pb-4 pt-3 text-center text-[12px] leading-4 text-muted">{L('Товар забронируем у производителя сразу после оформления', 'Тауарды рәсімдегеннен кейін өндірушіде бірден брондаймыз', 'Stock is reserved at the producer right after you place the order')}</p>

      <div className="sticky bottom-0 z-10 mt-auto border-t border-line bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
        {SM.shop(SM.D.me.shop).blocked && <p className="pb-2 text-center text-[13px] text-[#D92D20]">{L('Заказы приостановлены. Свяжитесь с вашим агентом.', 'Тапсырыстар тоқтатылған. Агентіңізге хабарласыңыз.', 'Orders are paused. Please contact your agent.')}</p>}
        <Button onClick={place} disabled={!!SM.shop(SM.D.me.shop).blocked || c.short || !payOn(pay)}>{L('Оформить заказ', 'Тапсырыс беру', 'Place order')}<span className="font-normal opacity-80">·</span>{SM.money(toPay)}</Button>
      </div>

      {pickPoint && <PointSheet value={point} onPick={setPoint} onClose={() => setPickPoint(false)} onAdd={onAddPoint} />}
    </div>
  )
}

function Toggle({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} disabled={disabled} onClick={e => { e.preventDefault(); onChange(!on) }}
      className={`relative h-[28px] w-[46px] shrink-0 rounded-full transition-colors disabled:opacity-40 ${on ? 'bg-[#34C759]' : 'bg-line'}`}>
      <span className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-[left] ${on ? 'left-[20px]' : 'left-0.5'}`} />
    </button>
  )
}
