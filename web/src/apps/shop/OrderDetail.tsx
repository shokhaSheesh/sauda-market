import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { Sheet } from '../../ui/Sheet'
import { ProductImg } from '../../ui/ProductImg'
import { toast } from '../../ui/Toast'
import { ScreenHeader } from './ScreenHeader'
import { Row } from './CartScreen'
import { unitN } from './units'
import { StatusPill, deliveredOn, etaOf } from './Orders'
import { streetOf, toOf } from './orderPoint'
import { STAR, WriteReview } from './ProductReviews'
import { myRating } from './reviewData'

const STEP_IC = ['receipt', 'check-c', 'box', 'truck', 'home']

/** /shop/orders/:id — status + tracker, items, payment and totals.
 *  Bottom: «Повторить заказ»; «Отменить» until picking starts (confirm sheet). */
export function OrderDetail({ id, onBack, onCart, onOpen }: { id: string; onBack: () => void; onCart: () => void; onOpen: (pid: string) => void }) {
  const SM = useSM()
  const o = SM.order(id)
  const [askCancel, setAskCancel] = useState(false)
  const [rate, setRate] = useState<{ pid: string; n: number } | null>(null)
  if (!o) return null

  const flow: string[] = SM.FLOW
  const si = flow.indexOf(o.status)
  const cancelled = o.status === 'cancelled', delivered = o.status === 'delivered'
  const canCancel = ['new', 'erp'].includes(o.status) // until picking starts
  const ps = SM.payState(o)
  const toPay = o.total - (o.cb || 0)
  const cbE = o.cbEarn != null ? o.cbEarn : SM.cbEarnOf(o)
  const label = (s: string) => s === 'new' ? L('Оформлен', 'Рәсімделді', 'Placed') : SM.status(s)

  const head = cancelled ? L('Заказ отменён', 'Тапсырыс жойылды', 'Order cancelled')
    : delivered ? L('Заказ доставлен', 'Тапсырыс жеткізілді', 'Order delivered')
    : o.status === 'shipping' ? L('Курьер в пути', 'Курьер жолда', 'Courier on the way')
    : label(o.status)
  const sub = cancelled ? `${SM.date(o.date)}, ${o.time}`
    : delivered ? `${SM.date(deliveredOn(SM, o))}`
    : `${L('Доставка', 'Жеткізу', 'Delivery')} ${etaOf(SM, o)}`

  const repeat = () => {
    o.items.filter((i: any) => !i.gift).forEach((i: any) => SM.cart.add(i.pid, o.dist, i.qty, 'app'))
    toast(L('Товары из заказа добавлены в корзину', 'Тапсырыс тауарлары себетке қосылды', 'Items added to your cart'))
    onCart()
  }
  const cancel = () => {
    setAskCancel(false)
    if (!canCancel) return
    SM.setStatus(o.id, 'cancelled', 'shop')
    toast(L('Заказ отменён', 'Тапсырыс жойылды', 'Order cancelled'))
  }

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <ScreenHeader title={`${L('Заказ', 'Тапсырыс', 'Order')} ${o.id}`} onBack={onBack} />

      {/* status + tracker */}
      <section className="mx-4 mt-3 rounded-2xl bg-white p-4">
        <div className="flex items-start gap-3">
          <span className="min-w-0 flex-1">
            <b className="block text-[20px] font-bold tracking-[-0.3px]">{head}</b>
            <span className="block text-[14px] text-muted">{sub}</span>
          </span>
          <StatusPill s={o.status} />
        </div>
        {!cancelled && (
          <div className="mt-5 flex items-center">
            {flow.map((s, i) => {
              const done = i < si || delivered, cur = i === si && !delivered
              return (
                <div key={s} className="flex flex-1 items-center last:flex-none">
                  <span role="img" aria-label={label(s)} className={`grid size-9 shrink-0 place-items-center rounded-full transition-colors ${done ? 'bg-[#1E9E4A] text-white' : cur ? 'bg-brand text-white ring-4 ring-brand/15' : 'bg-canvas text-[#A5A7AD]'}`}>
                    <Icon name={STEP_IC[i]} size={17} stroke={2} />
                  </span>
                  {i < flow.length - 1 && <span className={`mx-1 h-[3px] flex-1 rounded-full ${i < si || delivered ? 'bg-[#1E9E4A]' : 'bg-canvas'}`} />}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* reviews are written here, from a delivered order (not from the product page) */}
      {delivered && (
        <section className="mx-4 mt-3 rounded-2xl bg-white px-4">
          <h3 className="pb-1 pt-4 text-[17px] font-semibold">{L('Оцените товары', 'Тауарларды бағалаңыз', 'Rate the products')}</h3>
          {o.items.filter((i: any) => !i.gift).map((i: any) => {
            const p = SM.prod(i.pid); const mine = myRating(p.id)
            return (
              <div key={i.pid} className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
                <span className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-[#F6F7F9]"><span className="absolute inset-1"><ProductImg p={p} className="mix-blend-multiply" /></span></span>
                <span className="min-w-0 flex-1 truncate text-[14px]">{SM.pname(p)}</span>
                <span className="flex shrink-0">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button key={n} type="button" disabled={!!mine} onClick={() => setRate({ pid: p.id, n })} aria-label={`${n}`}
                      className="p-0.5 transition-transform enabled:active:scale-90 disabled:cursor-default">
                      <svg width="22" height="22" viewBox="0 0 24 24"><path d={STAR} fill={n <= mine ? '#FFB800' : '#E2E4E8'} /></svg>
                    </button>
                  ))}
                </span>
              </div>
            )
          })}
        </section>
      )}

      {/* items */}
      <section className="mx-4 mt-3 rounded-2xl bg-white px-4">
        <h3 className="pb-1 pt-4 text-[17px] font-semibold">{L('Товары', 'Тауарлар', 'Items')} · {o.items.filter((i: any) => !i.gift).length}</h3>
        {o.items.map((i: any) => {
          const p = SM.prod(i.pid)
          return (
            <button key={i.pid + (i.gift ? 'g' : '')} type="button" onClick={() => onOpen(p.id)} className="flex w-full items-center gap-3 border-b border-line py-3 text-left last:border-b-0">
              <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-[#F6F7F9]"><span className="absolute inset-1"><ProductImg p={p} className="mix-blend-multiply" /></span></span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-[14px] leading-[19px]">{SM.pname(p)}</span>
                <span className="block text-[12.5px] text-muted">{unitN(p.unit, i.qty)}{i.gift ? '' : ` × ${SM.money(i.price)}`}</span>
              </span>
              {i.gift
                ? <span className="flex items-center gap-1 rounded-full bg-[#E8F8EE] px-2 py-1 text-[12px] font-semibold text-[#1E9E4A]"><Icon name="gift" size={13} />{L('Подарок', 'Сыйлық', 'Gift')}</span>
                : <b className="text-[14px] font-semibold">{SM.money(i.qty * i.price)}</b>}
            </button>
          )
        })}
      </section>

      {/* where it goes */}
      <section className="mx-4 mt-3 rounded-2xl bg-white p-4">
        <span className="block text-[13px] text-muted">{L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address')}</span>
        <b className="block text-[15px] font-semibold">{SM.nm(SM.tx(toOf(o)))}</b>
        <span className="block text-[13px] text-muted">{streetOf(toOf(o))}</span>
      </section>

      {/* payment */}
      <section className="mx-4 mt-3 rounded-2xl bg-white p-4 text-[14px]">
        <Row k={L('Оплата', 'Төлем', 'Payment')} v={SM.tx(SM.D.pays[o.pay]) || o.pay} />
        <Row k={L('Товары', 'Тауарлар', 'Items')} v={SM.money(o.total)} />
        {!cancelled && cbE > 0 && <Row k={delivered && o.cbEarn != null ? L('Кешбек начислен', 'Кешбэк есептелді', 'Cashback credited') : L('Кешбек после доставки', 'Жеткізуден кейін кешбэк', 'Cashback after delivery')} v={<span className="text-[#1E9E4A]">+{SM.money(cbE)}</span>} />}
        {o.cb > 0 && <Row k={L('Оплачено кешбеком', 'Кешбэкпен төленді', 'Paid with cashback')} v={<span className="text-[#1E9E4A]">−{SM.money(o.cb)}</span>} />}
        <Row k={L('Доставка', 'Жеткізу', 'Delivery')} v={<span className="text-[#1E9E4A]">{L('Бесплатно', 'Тегін', 'Free')}</span>} />
        <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
          <b className="text-[16px] font-semibold">{L('Итого', 'Барлығы', 'Total')}</b>
          <b className="text-[18px] font-bold">{SM.money(toPay)}</b>
        </div>
        {!cancelled && (
          <p className={`mt-3 rounded-xl px-3 py-2.5 text-[13px] font-medium ${ps.c === 'green' ? 'bg-[#E8F8EE] text-[#16723A]' : ps.c === 'red' ? 'bg-[#FFEDEC] text-[#B42318]' : ps.c === 'amber' ? 'bg-[#FFF4E0] text-[#8A5A00]' : 'bg-canvas text-ink/70'}`}>{ps.t}</p>
        )}
      </section>
      <div className="h-4" />

      <div className="sticky bottom-0 z-10 mt-auto flex flex-col gap-1 border-t border-line bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
        <Button onClick={repeat}><Icon name="repeat" size={18} />{L('Повторить заказ', 'Тапсырысты қайталау', 'Order again')}</Button>
        {canCancel && (
          <button type="button" onClick={() => setAskCancel(true)} className="h-10 text-[14px] font-semibold text-[#D92D20]">{L('Отменить заказ', 'Тапсырыстан бас тарту', 'Cancel order')}</button>
        )}
      </div>

      {rate && <WriteReview p={SM.prod(rate.pid)} initial={rate.n} onClose={() => setRate(null)} />}

      {askCancel && canCancel && (
        <Sheet title={L('Отменить заказ?', 'Тапсырыстан бас тарту керек пе?', 'Cancel the order?')} onClose={() => setAskCancel(false)}
          footer={<div className="flex gap-2">
            <Button variant="outline" onClick={() => setAskCancel(false)}>{L('Нет', 'Жоқ', 'No')}</Button>
            <Button className="!bg-[#FF3B30] hover:!bg-[#E0352B]" onClick={cancel}>{L('Отменить', 'Бас тарту', 'Cancel')}</Button>
          </div>}>
          <p className="pb-2 text-center text-[14px] leading-5 text-muted">{L(`Заказ ${o.id} на ${SM.money(toPay)} будет отменён, бронь снимется.`, `${SM.money(toPay)} сомасындағы ${o.id} тапсырысы жойылады, бронь алынады.`, `Order ${o.id} for ${SM.money(toPay)} will be cancelled and the reservation released.`)}{o.pay === 'kaspi' && ` ${L('Оплату вернём.', 'Төлемді қайтарамыз.', 'Your payment will be refunded.')}`}</p>
        </Sheet>
      )}
    </div>
  )
}
