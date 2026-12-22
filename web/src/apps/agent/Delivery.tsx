import { useSM, L } from '../../sm/useSM'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { ScreenHeader } from '../shop/ScreenHeader'
import { streetOf, toOf } from '../shop/orderPoint'
import { STATUS_C } from '../shop/Orders'
import { ContactButtons } from './ContactButtons'
import { StopNo } from './CourierHome'
import { ItemRow, SHORT } from './DeliveryItems'
import { cellOf, collects, isMine, orderLines, payNote, stopOf, toCollect } from './courierData'

/** /agent/courier/:id: where it goes, what to take, what is in it. The hand-over starts from the pinned button;
 *  once delivered: the result, returns, signature; «Готово» goes back to the list. */
export function Delivery({ id, onBack, onItems, onAccept, onClose }: { id: string; onBack: () => void; onItems: () => void; onAccept: () => void; onClose: () => void }) {
  const SM = useSM()
  const o = SM.order(id)
  if (!o || !isMine(o)) return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Доставка', 'Жеткізу', 'Delivery')} onBack={onBack} />
      <p className="px-8 pt-16 text-center text-sm text-muted">{L('Заказа нет в вашей машине', 'Тапсырыс сіздің көлікте жоқ', 'This order isn’t in your van')}</p>
    </div>
  )
  const sh = SM.shop(o.shop), to = toOf(o)
  const notes = [to.note, o.note].filter(Boolean)
  const done = o.status === 'delivered'
  const se = SM.settleOf(id)
  const lines = orderLines(o)
  const stop = stopOf(id)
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
            <StopNo n={stop?.n ?? 0} done={done} />
            <div className="min-w-0 flex-1">
              <b className="block text-[17px] font-semibold leading-snug">{SM.nm(sh.name)}</b>
              <span className="block text-[13px] leading-snug text-muted">{streetOf(to)}</span>
              <span className="mt-0.5 block text-[13px]" style={{ color: (STATUS_C[o.status] || STATUS_C.new)[1] }}>{SM.status(o.status)}{!done && stop && ` · ${stop.eta} · ${L('ячейка', 'ұяшық', 'cell')} ${cellOf(o)}`}</span>
            </div>
          </div>
          <div className="mt-3 flex justify-between gap-3 border-t border-line pt-3 text-[14px]"><span className="text-muted">{L('Владелец', 'Иесі', 'Owner')}</span><b className="font-medium">{SM.nm(sh.owner || '—')}</b></div>
          {notes.map(t => <p key={t} className="mt-2 rounded-xl bg-canvas px-3 py-2 text-[14px]">{t}</p>)}
          <div className="mt-1"><ContactButtons phone={sh.phone} /></div>
        </div>

        {rows.length > 0 ? (
          <div className="mx-4 mt-3 divide-y divide-line rounded-2xl bg-white px-4 py-1">
            {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 py-2.5 text-[14px]"><span className="text-muted">{k}</span><b className="font-medium">{v}</b></div>)}
            {se.sig && <div className="flex items-center justify-between gap-3 py-2.5 text-[14px]"><span className="text-muted">{L('Подпись', 'Қолы', 'Signature')}</span><img src={se.sig} alt="" className="h-14" /></div>}
          </div>
        ) : (
          <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-2xl bg-white p-4">
            <span><span className="block text-[14px] text-muted">{L('Получить от клиента', 'Клиенттен алу', 'Collect from the client')}</span>
              <span className="text-[14px]">{payNote(o)}</span></span>
            <b className="text-[22px] font-bold tracking-[-0.4px]">{collects(o) ? SM.money(toCollect(o)) : SM.money(0)}</b>
          </div>
        )}

        <h3 className="px-4 pb-2 pt-5 text-[17px] font-bold tracking-[-0.2px]">{L('Товары', 'Тауарлар', 'Items')} · {lines.length}</h3>
        <div className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
          {lines.slice(0, SHORT).map(l => <ItemRow key={l.i.pid + (l.i.gift ? 'g' : '')} {...l} />)}
          {lines.length > SHORT && (
            <button type="button" onClick={onItems} className="flex h-[50px] w-full items-center justify-between text-[15px] font-medium text-brand">
              {L('Все товары', 'Барлық тауар', 'All items')} · {lines.length}<Icon name="chev-r" size={18} />
            </button>
          )}
          <div className="flex justify-between py-3.5 text-[15px]"><span className="text-muted">{se?.retSum ? L('Принято на сумму', 'Қабылданған сома', 'Accepted total') : L('Сумма заказа', 'Тапсырыс сомасы', 'Order total')}</span><b className="font-semibold">{SM.money(o.total)}</b></div>
        </div>
      </div>
      {done && (
        <div className="sticky bottom-0 bg-canvas/95 px-4 pb-7 pt-3 backdrop-blur">
          <Button onClick={onClose}>{L('Готово', 'Дайын', 'Done')}</Button>
        </div>
      )}
      {o.status === 'shipping' && (
        <div className="sticky bottom-0 bg-canvas/95 px-4 pb-7 pt-3 backdrop-blur">
          <Button onClick={onAccept}>{L('Передать заказ', 'Тапсырысты беру', 'Hand over the order')}</Button>
        </div>
      )}
    </div>
  )
}
