import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel, dirOptions } from '../../../sm/directories'
import { Dialog } from '../../../ui/Dialog'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { unitN } from '../../shop/units'
import { deliveredOn, etaOf } from '../../shop/Orders'
import { orderArea, pointsOf, streetOf, toOf, whOf } from '../../shop/orderPoint'
import { whName } from '../../../sm/warehouses'
import { ownerName } from '../../agent/clientData'
import { orderLines, stopOf } from '../../agent/courierData'
import { can, canEdit, canSee, seesIncome } from '../access'
import { ITEM, itemOf } from '../returns/returnData'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { ExcelBtn } from '../ui/Excel'
import { orderDoc } from '../exports'
import { RadioList } from '../ui/RadioList'
import { failOf } from '../delivery/deliveryData'
import { FailDialog } from '../delivery/FailDialog'
import { cancelOrder, canCancel, canChange, canMove, changePoint, goods, history, paidSum, payable, payText, refundIfCancelled, refundOf, STATUS_CLS, vanOf } from './orderData'

/** /admin/orders/:id — items and history on the left; client, delivery and money on the right. */
export function OrderPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const nav = useNavigate(), back = useBack('/admin/orders')
  const [asking, setAsking] = useState(false)
  const [moving, setMoving] = useState(false)
  const [failing, setFailing] = useState(false)
  const o = SM.order(id)
  if (!o) return <div className="px-8 pt-4"><PageHead onBack={back} title={L('Заказ не найден', 'Тапсырыс табылмады', 'Order not found')} /></div>

  const s = SM.shop(o.shop), se = SM.settleOf(o.id), fail = failOf(o.id), van = vanOf(o), to = toOf(o)
  const delivered = o.status === 'delivered', cancelled = o.status === 'cancelled'
  const bonus = (o.bonus || 0) + (o.cb || 0), refund = refundOf(o), paid = paidSum(o)
  const eta = o.status === 'shipping' ? stopOf(o.id)?.eta : undefined
  const edit = canEdit('orders')
  const num = 'whitespace-nowrap py-3 text-right tabular-nums'

  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead onBack={back} title={`${L('Заказ', 'Тапсырыс', 'Order')} ${o.id}`}
        aside={<span className={`text-[15px] font-semibold ${STATUS_CLS[o.status]}`}>{SM.status(o.status)}</span>}
        sub={`${SM.date(o.date)}, ${o.time} · ${SM.tx(SM.D.sources[o.src])}`}
        actions={<>
          <ExcelBtn doc={() => orderDoc(o)} />
          {o.status === 'shipping' && canEdit('deliveries') && <Btn onClick={() => setFailing(true)}>{L('Не доставлен', 'Жеткізілмеді', 'Not delivered')}</Btn>}
          {can('orders', 'delete') && canCancel(o) && <Btn className="text-[#D92D20]" onClick={() => setAsking(true)}>{L('Отменить заказ', 'Тапсырысты жою', 'Cancel order')}</Btn>}
          {edit && canChange(o) && <Btn look="primary" onClick={() => nav(`/admin/orders/${o.id}/edit`)}>{L('Изменить количество', 'Санын өзгерту', 'Change quantities')}</Btn>}
        </>} />

      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={`${L('Товары', 'Тауарлар', 'Items')} · ${goods(o).length}`}>
            <table className="w-full text-[14px]">
              <tbody>
                {orderLines(o).map(({ i, ret }) => {
                  const p = SM.prod(i.pid)
                  return (
                    <tr key={i.pid + (i.gift ? 'g' : '')} className="border-b border-line align-top last:border-b-0">
                      <td className="w-[68px] py-3"><ProductThumb p={p} /></td>
                      <td className="py-3 pr-4">
                        {SM.pname(p)}
                        <span className="block text-[13px] text-muted">{p.barcode}</span>
                        <span className="block text-[13px] text-muted">{SM.nm(SM.fac(p.factory)?.name ?? '')}{SM.cellOf(p.id, whOf(o)) && ` · ${L('ячейка', 'ұяшық', 'cell')} ${SM.cellOf(p.id, whOf(o))}`}</span>
                        {[i.promo, i.bpr, i.gift].filter(Boolean).map((x: string) => SM.promo(x) && <span key={x} className="block text-[13px] text-brand">{L('Акция', 'Акция', 'Promotion')}: {SM.tx(SM.promo(x).n)}</span>)}
                        {ret?.map(r => <span key={r.why} className="block text-[13px] text-[#A35A00]">{L('Возврат', 'Қайтару', 'Returned')} {unitN(p.unit, r.n)}{r.why && ` · ${dirLabel('returnReasons', r.why)}`}<ReturnState o={o.id} pid={i.pid} why={r.why} /></span>)}
                      </td>
                      <td className={`${num} pr-6`}>{unitN(p.unit, i.qty)}</td>
                      <td className={`${num} pr-6 text-muted`}>{!i.gift && <>{i.base && <s className="block text-[13px]">{SM.money(i.base)}</s>}{SM.money(i.price)}</>}</td>
                      <td className={`${num} font-semibold`}>{i.gift ? <span className="font-medium text-[#16803C]">{L('Подарок', 'Сыйлық', 'Gift')}</span> : SM.money(i.qty * i.price)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </Card>
          <Card title={L('История', 'Тарихы', 'History')}>
            <ol className="text-[14px]">
              {history(o).map((h, k) => (
                <li key={k} className="grid grid-cols-[1fr_1fr_auto] gap-4 border-b border-line py-2.5 last:border-b-0">
                  <span className="font-medium">{h.t}</span><span className="text-muted">{h.who}</span><span className="tabular-nums text-muted">{h.when}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          {fail && (o.status === 'picking' || cancelled) && <Card><Info k={L('Не доставлен', 'Жеткізілмеді', 'Not delivered')}>{dirLabel('failReasons', fail.why)}</Info></Card>}
          {cancelled && SM.S.cancelWhy[o.id] && <Card><Info k={L('Причина отмены', 'Жою себебі', 'Cancelled because')}>{dirLabel('cancelReasons', SM.S.cancelWhy[o.id])}</Info></Card>}
          <Card title={canSee('clients') ? <Link to={`/admin/clients/${s.id}`} className="hover:text-brand">{SM.nm(s.name)}</Link> : SM.nm(s.name)}>
            <Info k={L('Контакт', 'Байланыс', 'Contact')}>{SM.nm(s.owner)}</Info>
            <Info k={L('Телефон', 'Телефон', 'Phone')}><a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`} className="text-brand hover:underline">{s.phone}</a></Info>
            <Info k={L('Агент', 'Агент', 'Agent')}>{ownerName(o.shop)}</Info>
          </Card>
          <Card title={L('Доставка', 'Жеткізу', 'Delivery')}>
            <div className="mb-1 flex items-start gap-3 text-[14px]">
              <span className="min-w-0 flex-1">
                <b className="block font-semibold">{SM.nm(SM.tx(to))}</b>
                {streetOf(to)}<span className="block text-[13px] text-muted">{dirLabel('districts', orderArea(o))}</span>
              </span>
              {edit && canMove(o) && pointsOf(o.shop).length > 1 && <button type="button" onClick={() => setMoving(true)} className="font-medium text-brand hover:underline">{L('Изменить', 'Өзгерту', 'Change')}</button>}
            </div>
            <Info k={L('Для курьера', 'Курьерге', 'For the courier')}>{to.note}</Info>
            <Info k={L('Комментарий', 'Түсініктеме', 'Note')}>{o.note}</Info>
            {!cancelled && <>
              {delivered
                ? <Info k={L('Доставлен', 'Жеткізілді', 'Delivered')}>{se ? `${SM.date(SM.TODAY)}, ${se.tm}` : SM.date(deliveredOn(SM, o))}</Info>
                : <Info k={L('План', 'Жоспар', 'Planned')}>{eta ? `${L('сегодня', 'бүгін', 'today')}, ${eta}` : etaOf(SM, o)}</Info>}
              {!cancelled && <Info k={L('Склад', 'Қойма', 'Warehouse')}>{whName(whOf(o))}</Info>}
              {van && <Info k={L('Машина', 'Көлік', 'Van')}>{van.plate}, {L('ячейка', 'ұяшық', 'cell')} {van.cell}</Info>}
              {van && <Info k={L('Доставщик', 'Курьер', 'Courier')}>{SM.nm(SM.courierOf(o).name)}</Info>}
              {se?.sig && <Info k={L('Подпись', 'Қолы', 'Signature')}><img src={se.sig} alt={L('Подпись клиента', 'Клиенттің қолы', 'Client’s signature')} className="h-14" /></Info>}
            </>}
          </Card>
          <Card title={L('Оплата', 'Төлем', 'Payment')}>
            <Info k={L('Способ', 'Тәсілі', 'Method')}>{SM.tx(SM.D.pays[o.pay])}</Info>
            <Info k={L('Товары', 'Тауарлар', 'Goods')}>{bonus > 0 && SM.money(o.total)}</Info>
            <Info k={L('Оплачено кешбеком', 'Кешбэкпен төленді', 'Paid with cashback')}>{bonus > 0 && `−${SM.money(bonus)}`}</Info>
            <Info k={L('К оплате', 'Төлеуге', 'To pay')}><b className="font-semibold">{SM.money(payable(o))}</b></Info>
            <Info k={L('Оплачено', 'Төленді', 'Paid')}>{paid > 0 && SM.money(paid)}</Info>
            <Info k={L('Счёт', 'Шот', 'Invoice')}>{SM.debtOfOrder(o.id) && canSee('invoices') && <Link to={`/admin/invoices/${SM.debtOfOrder(o.id).id}`} className="text-brand hover:underline">{payText(o)}</Link>}</Info>
            <Info k={L('Вернуть клиенту', 'Клиентке қайтару', 'Refund due')}>{refund > 0 && <b className="font-semibold text-[#D92D20]">{SM.money(refund)}</b>}</Info>
            {!cancelled && paid === 0 && !SM.ONDELIV.includes(o.pay) && <p className="py-1.5 text-[13px] text-muted">{payText(o)}</p>}
            {!cancelled && (
              <div className="mt-2 border-t border-line pt-2">
                <Info k={L('Кешбек клиенту', 'Клиентке кешбэк', 'Client’s cashback')}>{SM.money(SM.cbEarnOf(o))}</Info>
                {seesIncome() && <Info k={L('Кешбек от производителей', 'Өндірушілер кешбэгі', 'Producers’ cashback')}>{SM.money(SM.feeOf(o))}</Info>}
              </div>
            )}
          </Card>
        </div>
      </div>
      {failing && <FailDialog o={o} onClose={() => setFailing(false)} />}
      {moving && <PointDialog o={o} onClose={() => setMoving(false)} />}
      {asking && <CancelDialog o={o} onClose={() => setAsking(false)} />}
    </div>
  )
}

/** «· Вернулся на склад»: links to the return for those who can open it. */
function ReturnState({ o, pid, why }: { o: string; pid: string; why: string }) {
  const x = itemOf(o, pid, why)
  if (!x) return null
  const t = ITEM[x.st].t()
  return <> · {canSee('returns') ? <Link to={`/admin/returns/${x.row.key}`} className={`font-medium hover:underline ${ITEM[x.st].cls}`}>{t}</Link> : <span className={`font-medium ${ITEM[x.st].cls}`}>{t}</span>}</>
}

function CancelDialog({ o, onClose }: { o: any; onClose: () => void }) {
  const SM = useSM()
  const [why, setWhy] = useState('')
  const cancel = () => { cancelOrder(o.id, why); onClose(); toast(L('Заказ отменён', 'Тапсырыс жойылды', 'Order cancelled')) }
  const back = refundIfCancelled(o)
  return (
    <Dialog title={`${L('Отменить', 'Жою', 'Cancel')} ${o.id}?`} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Не отменять', 'Жоймау', 'Keep order')}</Btn><Btn look="danger" disabled={!why || !canCancel(o)} onClick={cancel}>{L('Отменить заказ', 'Тапсырысты жою', 'Cancel order')}</Btn></>}>
      <RadioList label={L('Причина', 'Себебі', 'Reason')} value={why} onPick={setWhy} items={dirOptions('cancelReasons').map(([id, title]) => ({ id, title }))} />
      {back > 0 && <p className="mt-3 text-[14px]">{L('Вернуть клиенту', 'Клиентке қайтару', 'Refund due')}: <b className="font-semibold">{SM.money(back)}</b></p>}
    </Dialog>
  )
}

/** Another point of the same client; unchecked points can't be chosen, as in the client app. */
function PointDialog({ o, onClose }: { o: any; onClose: () => void }) {
  const SM = useSM()
  const cur = toOf(o).id
  const [id, setId] = useState(cur)
  const save = () => { changePoint(o.id, id); onClose(); toast(L('Адрес изменён', 'Мекенжай өзгертілді', 'Address changed')) }
  return (
    <Dialog title={L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={id === cur || !canMove(o)} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      <RadioList label={L('Точка доставки', 'Жеткізу нүктесі', 'Delivery point')} value={id} onPick={setId}
        items={pointsOf(o.shop).map(p => ({ id: p.id, title: SM.nm(SM.tx(p)), sub: p.pending ? L('На проверке', 'Тексерілуде', 'Being checked') : streetOf(p), disabled: p.pending }))} />
    </Dialog>
  )
}
