import { useSearchParams, Navigate } from 'react-router'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { Coin } from './CartScreen'
import { deliverySlot } from './order'

/** /shop/checkout/done?o=SM-… — confirmation with a live status timeline
 *  (1C document appears after ~2.5 s, then the stock is reserved). CTAs at the bottom. */
export function OrderPlaced({ onTrack, onShop }: { onTrack: (id: string) => void; onShop: () => void }) {
  const SM = useSM()
  const [qs] = useSearchParams()
  const made = (qs.get('o') || '').split(',').map((id: string) => SM.order(id)).filter(Boolean)
  if (!made.length) return <Navigate to="/shop/orders" replace />
  const slot = deliverySlot()

  return (
    <div className="flex min-h-full flex-col bg-white pt-[50px]">
      <div className="flex flex-col items-center px-8 pt-10 text-center">
        <span className="grid size-[76px] animate-[pop_.4s_ease-out] place-items-center rounded-full bg-[#34C759] text-white shadow-[0_8px_24px_rgba(52,199,89,.35)]"><Icon name="check" size={40} stroke={3} /></span>
        <h1 className="mt-5 text-[24px] font-bold tracking-[-0.3px]">{L('Заказ оформлен!', 'Тапсырыс рәсімделді!', 'Order placed!')}</h1>
        <p className="mt-1.5 text-[15px] leading-5 text-muted">{L(`Привезём за ${slot.days}: ${slot.range}`, `${slot.days} ішінде жеткіземіз: ${slot.range}`, `Delivery in ${slot.days}: ${slot.range}`)}</p>
      </div>

      {made.map((o: any) => {
        const ok = SM.stepIx(o.status) >= 1
        const gifts = o.items.filter((i: any) => i.gift)
        const steps = [
          { done: true, t: L('Заказ отправлен', 'Тапсырыс жіберілді', 'Order sent'), s: `${o.time} · ${SM.tx(SM.D.pays[o.pay])}` },
          { done: !!o.erpNo, t: o.erpNo ? L('Создан в 1С Sauda', 'Sauda 1С-інде жасалды', 'Created in Sauda 1C') : L('Передаём в 1С…', '1С-ке беріп жатырмыз…', 'Sending to 1C…'), s: o.erpNo ? `${L('Документ', 'Құжат', 'Document')} ${o.erpNo}` : L('несколько секунд', 'бірнеше секунд', 'a few seconds') },
          { done: ok, t: ok ? L('Товар забронирован', 'Тауар брондалды', 'Stock reserved') : L('Бронируем у производителя', 'Өндірушіде брондаймыз', 'Reserving at the producer'), s: L('обычно до 15 минут', 'әдетте 15 минутқа дейін', 'usually within 15 minutes') },
          { done: false, t: `${L('Доставка', 'Жеткізу', 'Delivery')} ${slot.range}`, s: SM.payState(o).t },
        ]
        const cur = steps.findIndex(s => !s.done)
        return (
          <section key={o.id} className="mx-4 mt-7 rounded-2xl border border-line p-4">
            <div className="flex items-baseline justify-between">
              <b className="text-[15px] font-semibold">{L('Заказ', 'Тапсырыс', 'Order')} {o.id}</b>
              <b className="text-[15px] font-bold">{SM.money(o.total - (o.cb || 0))}</b>
            </div>
            <ol className="mt-4">
              {steps.map((s, i) => (
                <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < steps.length - 1 && <span className={`absolute left-[9px] top-5 h-[calc(100%-12px)] w-0.5 ${s.done ? 'bg-[#34C759]' : 'bg-line'}`} />}
                  <span className={`relative mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${s.done ? 'bg-[#34C759] text-white' : i === cur ? 'border-2 border-brand bg-white' : 'border-2 border-line bg-white'}`}>
                    {s.done ? <Icon name="check" size={12} stroke={3} /> : i === cur ? <span className="size-2 animate-pulse rounded-full bg-brand" /> : null}
                  </span>
                  <span className="min-w-0">
                    <b className={`block text-[14px] font-semibold leading-5 ${!s.done && i !== cur ? 'text-muted' : ''}`}>{s.t}</b>
                    <span className="block text-[12.5px] text-muted">{s.s}</span>
                  </span>
                </li>
              ))}
            </ol>
            {gifts.length > 0 && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#E8F8EE] px-3 py-2 text-[13px] text-[#16723A]">
                <Icon name="gift" size={16} />{L('Подарок едет в этом заказе', 'Сыйлық осы тапсырыспен келеді', 'A gift ships with this order')}: {gifts.map((i: any) => `${i.qty} × ${SM.pname(SM.prod(i.pid))}`).join(', ')}
              </div>
            )}
            <p className="mt-3 flex items-center gap-1.5 border-t border-line pt-3 text-[13px] text-[#B7791F]"><Coin />+{SM.money(SM.cbEarnOf(o))} {L('кешбеком после доставки', 'жеткізуден кейін кешбэк', 'cashback after delivery')}{o.cb ? ` · ${L('списано', 'жұмсалды', 'used')} ${SM.money(o.cb)}` : ''}</p>
          </section>
        )
      })}

      <div className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-white px-4 pb-7 pt-6">
        <Button onClick={() => onTrack(made[0].id)}>{L('Следить за заказом', 'Тапсырысты бақылау', 'Track the order')}</Button>
        <Button variant="outline" onClick={onShop}>{L('Продолжить покупки', 'Сатып алуды жалғастыру', 'Continue shopping')}</Button>
      </div>
    </div>
  )
}
