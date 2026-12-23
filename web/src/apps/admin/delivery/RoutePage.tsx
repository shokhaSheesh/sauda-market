import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { whName } from '../../../sm/warehouses'
import { orderArea, streetOf, toOf, whOf } from '../../shop/orderPoint'
import { cashShift, collects, payNote, toCollect } from '../../agent/courierData'
import { canEdit, canSee } from '../access'
import { routeDoc } from '../exports'
import { STATUS_CLS } from '../orders/orderData'
import { ExcelBtn } from '../ui/Excel'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { courierById, RUN, runOf } from './deliveryData'
import { FailDialog } from './FailDialog'

/** /admin/deliveries/:id — one courier's route today. */
export function RoutePage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const back = useBack('/admin/deliveries')
  const [failing, setFailing] = useState('')
  const c = courierById(id), r = c && runOf(c)
  if (!r || !r.total) return <Navigate to="/admin/deliveries" replace />
  const edit = canEdit('deliveries'), cash = cashShift(id), trip = r.van && SM.tripOf(r.van.id)
  const th = 'px-2 pb-2 font-normal', td = 'px-2 py-3', small = 'block text-[13px] text-muted'
  const who = (o: any) => <td className={td}><Link to={`/admin/orders/${o.id}`} className="whitespace-nowrap font-semibold hover:text-brand">{o.id}</Link><span className={small}>{SM.nm(SM.shop(o.shop).name)}</span></td>
  const where = (o: any) => <td className={td}>{streetOf(toOf(o))}<span className={small}>{dirLabel('districts', orderArea(o))}</span></td>
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={SM.nm(r.c.name)} aside={<span className={`text-[15px] font-semibold ${RUN[r.st].cls}`}>{RUN[r.st].t()}</span>} sub={r.van && `${r.van.plate} · ${r.van.model}`}
        actions={<><ExcelBtn doc={() => routeDoc(r)} /><Btn onClick={() => { window.location.href = `tel:${r.c.phone.replace(/[^+\d]/g, '')}` }}>{L('Позвонить', 'Қоңырау шалу', 'Call')}</Btn></>} />
      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-4">
        <Card title={L('Маршрут', 'Маршрут', 'Route')}>
          <table className="w-full text-[14px]">
            <thead>
              <tr className="border-b border-line text-left text-[13px] text-muted">
                <th className={`${th} pl-0`}>№</th><th className={th}>{L('Заказ', 'Тапсырыс', 'Order')}</th><th className={th}>{L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address')}</th>
                <th className={th}>{L('План', 'Жоспар', 'Planned')}</th><th className={th}>{L('Факт', 'Нақты', 'Actual')}</th><th className={`${th} text-right`}>{L('Оплата', 'Төлем', 'Payment')}</th><th className={th}>{L('Статус', 'Күйі', 'Status')}</th>
              </tr>
            </thead>
            <tbody>
              {r.list.map(({ o, n, eta }) => {
                const se = SM.settleOf(o.id), done = o.status === 'delivered'
                return (
                  <tr key={o.id} className="border-b border-line align-top last:border-b-0">
                    <td className="py-3 pr-2 font-bold tabular-nums">{n}</td>{who(o)}{where(o)}
                    <td className={`${td} tabular-nums`}>{eta}</td><td className={`${td} tabular-nums`}>{done ? se?.tm : <span className="text-muted">—</span>}</td>
                    <td className={`${td} text-right`}>
                      {done ? se?.amount > 0 && <b className="whitespace-nowrap font-semibold">{SM.money(se.amount)}</b> : collects(o) && <span className="whitespace-nowrap">{SM.money(toCollect(o))}</span>}
                      <span className={small}>{done && se?.amount ? SM.tx(SM.D.pays[se.how]) : payNote(o)}</span>
                      {se?.retSum > 0 && <span className="block text-[13px] text-[#A35A00]">{L('возврат', 'қайтару', 'returned')} {SM.money(se.retSum)}</span>}
                    </td>
                    <td className={td}>
                      <span className={`whitespace-nowrap font-medium ${STATUS_CLS[o.status]}`}>{SM.status(o.status)}</span>
                      {!done && edit && <button type="button" onClick={() => setFailing(o.id)} className="block whitespace-nowrap text-[13px] font-medium text-brand hover:underline">{L('Не доставлен', 'Жеткізілмеді', 'Not delivered')}</button>}
                    </td>
                  </tr>
                )
              })}
              {r.failed.map(({ o, f }) => (
                <tr key={o.id} className="border-b border-line align-top last:border-b-0">
                  <td className="py-3 pr-2 text-muted">—</td>{who(o)}{where(o)}
                  <td className={`${td} text-muted`}>—</td><td className={`${td} tabular-nums`}>{f.tm}</td><td className={td} />
                  <td className={td}><span className="whitespace-nowrap font-medium text-[#D92D20]">{L('Не доставлен', 'Жеткізілмеді', 'Not delivered')}</span><span className={small}>{dirLabel('failReasons', f.why)}</span><span className={small}>{f.next === 'again' ? L('в другой день', 'басқа күні', 'another day') : L('заказ отменён', 'тапсырыс жойылды', 'order cancelled')}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        <Card>
          <Info k={L('Склад', 'Қойма', 'Warehouse')}>{whName(whOf([...r.list, ...r.failed][0].o))}</Info>
          <Info k={L('Телефон', 'Телефон', 'Phone')}>{r.c.phone}</Info>
          <Info k={L('Выехал', 'Шықты', 'Left at')}>{trip?.out}</Info>
          <Info k={L('Вернулся', 'Оралды', 'Came back')}>{trip?.back}</Info>
          <Info k={L('Доставлено', 'Жеткізілді', 'Delivered')}>{r.done} {L('из', '/', 'of')} {r.total}</Info>
          <Info k={L('Осталось получить', 'Алу керек', 'To collect')}>{r.due > 0 && SM.money(r.due)}</Info>
          <Info k={L('Получено', 'Алынды', 'Collected')}>{r.got > 0 && SM.money(r.got)}</Info>
          <Info k={L('Наличные на руках', 'Қолдағы қолма-қол ақша', 'Cash on hand')}>{cash.hand > 0 && (canSee('cash') ? <Link to={`/admin/cash/${id}`} className="text-brand hover:underline">{SM.money(cash.hand)}</Link> : SM.money(cash.hand))}</Info>
          <Info k={L('Возврат, уп.', 'Қайтару, қап.', 'Returns, packs')}>{r.returns > 0 && <Link to={`/admin/returns?courier=${id}`} className="text-brand hover:underline">{r.returns}</Link>}</Info>
        </Card>
      </div>
      {failing && <FailDialog o={SM.order(failing)} onClose={() => setFailing('')} />}
    </div>
  )
}
