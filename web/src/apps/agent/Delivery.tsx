import { useSM, L } from '../../sm/useSM'
import { Button } from '../../ui/Button'
import { ProductImg } from '../../ui/ProductImg'
import { ScreenHeader } from '../shop/ScreenHeader'
import { STATUS_C } from '../shop/Orders'
import { unitN } from '../shop/units'
import { ContactButtons } from './ContactButtons'
import { Cell } from './CourierHome'
import { cellOf, collects, isMine, payNote, toCollect } from './courierData'

/** /agent/courier/:id: where it goes, what to take, what is in it. The hand-over starts from the pinned button. */
export function Delivery({ id, onBack, onAccept }: { id: string; onBack: () => void; onAccept: () => void }) {
  const SM = useSM()
  const o = SM.order(id)
  if (!o || !isMine(o)) return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Доставка', 'Жеткізу', 'Delivery')} onBack={onBack} />
      <p className="px-8 pt-16 text-center text-sm text-muted">{L('Заказа нет в вашей машине', 'Тапсырыс сіздің көлікте жоқ', 'This order isn’t in your van')}</p>
    </div>
  )
  const sh = SM.shop(o.shop)
  const done = o.status === 'delivered'
  const se = SM.S.settle[id]
  const rows: [string, string][] = done && se ? [
    [L('Время', 'Уақыты', 'Time'), se.tm],
    ...(se.amount ? [[L('Получено', 'Алынды', 'Collected'), `${SM.money(se.amount)} · ${SM.tx(SM.D.pays[se.how])}`] as [string, string]] : [[L('Оплата', 'Төлем', 'Payment'), payNote(o)] as [string, string]]),
    ...(se.retSum ? [[L('Возврат', 'Қайтару', 'Return'), SM.money(se.retSum)] as [string, string]] : []),
  ] : []
  return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={o.id} onBack={onBack} />
      <div className="flex-1 pb-6">
        <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
          <div className="flex items-center gap-3">
            <Cell n={cellOf(o)} done={done} />
            <div className="min-w-0 flex-1">
              <b className="block text-[17px] font-semibold leading-snug">{SM.nm(sh.name)}</b>
              <span className="block text-[13px] leading-snug text-muted">{SM.nm(sh.district)}</span>
              <span className="mt-0.5 block text-[13px]" style={{ color: (STATUS_C[o.status] || STATUS_C.new)[1] }}>{SM.status(o.status)}{!done && ` · ${L('ячейка', 'ұяшық', 'cell')} ${cellOf(o)}`}</span>
            </div>
          </div>
          <div className="mt-3 flex justify-between gap-3 border-t border-line pt-3 text-[14px]"><span className="text-muted">{L('Владелец', 'Иесі', 'Owner')}</span><b className="font-medium">{SM.nm(sh.owner || '—')}</b></div>
          <div className="mt-1"><ContactButtons phone={sh.phone} /></div>
        </div>

        {rows.length > 0 ? (
          <div className="mx-4 mt-3 divide-y divide-line rounded-2xl bg-white px-4 py-1">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2.5 text-[14px]"><span className="text-muted">{k}</span><b className="font-medium">{v}</b></div>)}
          </div>
        ) : (
          <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-2xl bg-white p-4">
            <span><span className="block text-[14px] text-muted">{L('Получить от клиента', 'Клиенттен алу', 'Collect from the client')}</span>
              <span className="text-[14px]">{payNote(o)}</span></span>
            <b className="text-[22px] font-bold tracking-[-0.4px]">{collects(o) ? SM.money(toCollect(o)) : SM.money(0)}</b>
          </div>
        )}

        <h3 className="px-4 pb-2 pt-5 text-[17px] font-bold tracking-[-0.2px]">{L('Товары', 'Тауарлар', 'Items')} · {o.items.length}</h3>
        <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
          {o.items.map((i: any) => {
            const p = SM.prod(i.pid)
            return (
              <div key={i.pid + (i.gift ? 'g' : '')} className="flex items-center gap-3 py-3">
                <ProductImg p={p} className="size-12 shrink-0 rounded-lg" />
                <span className="line-clamp-2 min-w-0 flex-1 text-[14px] leading-snug">{SM.pname(p)}{i.gift && <span className="text-[#16A34A]"> · {L('подарок', 'сыйлық', 'gift')}</span>}</span>
                <b className="shrink-0 text-[15px] font-semibold">{unitN(p.unit, i.qty)}</b>
              </div>
            )
          })}
        </div>
      </div>
      {o.status === 'shipping' && (
        <div className="sticky bottom-0 bg-canvas/95 px-4 pb-7 pt-3 backdrop-blur">
          <Button onClick={onAccept}>{L('Передать заказ', 'Тапсырысты беру', 'Hand over the order')}</Button>
        </div>
      )}
    </div>
  )
}
