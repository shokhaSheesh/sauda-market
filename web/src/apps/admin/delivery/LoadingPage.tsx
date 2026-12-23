import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { whName } from '../../../sm/warehouses'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { orderArea, streetOf, toOf } from '../../shop/orderPoint'
import { canEdit } from '../access'
import { payable, STATUS_CLS } from '../orders/orderData'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { ExcelBtn, listSheet } from '../ui/Excel'
import { savedToast } from '../ui/QtyInput'
import { areasText, cellNo, courierName, delivered, kgIn, kgText, loaded, onRoad, sendVan, setCell, takeOut, VAN, vanById, vanState, whOfVan } from './loadData'
import { vanBack } from '../../agent/courierData'
import { LoadBar } from './Loading'
import { VanDialog } from './VanDialog'

/** /admin/loading/:id — one van: which order lies in which cell; sending the van. */
export function LoadingPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const back = useBack('/admin/loading')
  const [sending, setSending] = useState(false)
  const [moving, setMoving] = useState<any>(null)
  const [cellFor, setCellFor] = useState<any>(null)
  const v = vanById(id)
  if (!v) return <Navigate to="/admin/loading" replace />
  const st = vanState(v), edit = canEdit('loading') && st === 'load', now = loaded(v)
  const list = now.length ? now : [...onRoad(v), ...delivered(v)], kg = kgIn(v)
  const c = SM.couriers().find((x: any) => x.id === v.courier)
  const trip = SM.tripOf(id)
  const send = () => { sendVan(id); setSending(false); toast(L('Машина отправлена', 'Көлік жөнелтілді', 'The van has left')) }
  const link = 'h-9 whitespace-nowrap rounded-lg px-2 text-[13px] font-medium text-brand hover:bg-canvas'
  const th = 'px-2 pb-2 font-normal', td = 'px-2 py-3'
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={v.plate} aside={<span className={`text-[15px] font-semibold ${VAN[st].cls}`}>{VAN[st].t()}</span>} sub={v.model}
        actions={<>
          <ExcelBtn disabled={!list.length} doc={() => ({ name: `${v.plate} ${SM.TODAY}`, sheets: [{
            ...listSheet<any>(L('Заказы', 'Тапсырыстар', 'Orders'), list, [[L('Ячейка', 'Ұяшық', 'Cell'), cellNo], [L('Заказ', 'Тапсырыс', 'Order'), o => o.id], [L('Клиент', 'Клиент', 'Client'), o => SM.nm(SM.shop(o.shop).name)],
              [L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), o => streetOf(toOf(o))], [L('Район', 'Аудан', 'District'), o => dirLabel('districts', orderArea(o))],
              [L('Вес, кг', 'Салмағы, кг', 'Weight, kg'), o => Math.round(SM.kgOfOrder(o))], [L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), payable], [L('Статус', 'Күйі', 'Status'), o => SM.status(o.status)]]),
            info: [[L('Склад', 'Қойма', 'Warehouse'), whName(whOfVan(v))], [L('Машина', 'Көлік', 'Van'), `${v.plate}, ${v.model}`], [L('Доставщик', 'Курьер', 'Courier'), courierName(v)], [L('Статус', 'Күйі', 'Status'), VAN[st].t()]] }] })} />
          {st === 'back' && canEdit('loading') && <Btn look="primary" onClick={() => { vanBack(id); toast(L('Машина на складе', 'Көлік қоймада', 'The van is back')) }}>{L('Машина вернулась', 'Көлік оралды', 'The van is back')}</Btn>}
          {edit && <Btn look="primary" onClick={() => setSending(true)}>{L('Отправить машину', 'Көлікті жөнелту', 'Send the van')}</Btn>}
        </>} />
      <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4">
        <Card title={list.length ? `${L('Заказы', 'Тапсырыстар', 'Orders')} · ${list.length}` : undefined}>
          {!list.length ? <p className="py-12 text-center text-[14px] text-muted">{L('Машина пустая', 'Көлік бос', 'The van is empty')}</p> : (
            <table className="w-full text-[14px]">
              <thead>
                <tr className="border-b border-line text-left text-[13px] text-muted">
                  <th className={`${th} pl-0`}>{L('Ячейка', 'Ұяшық', 'Cell')}</th><th className={th}>{L('Заказ', 'Тапсырыс', 'Order')}</th><th className={th}>{L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address')}</th>
                  <th className={`${th} text-right`}>{L('Вес', 'Салмағы', 'Weight')}</th><th className={`${th} text-right`}>{L('Сумма', 'Сомасы', 'Total')}</th>
                  <th className={th}>{!now.length && L('Статус', 'Күйі', 'Status')}</th>
                </tr>
              </thead>
              <tbody>
                {list.map(o => (
                  <tr key={o.id} className="border-b border-line align-top last:border-b-0">
                    <td className="py-3 pr-2 text-[16px] font-bold tabular-nums">{cellNo(o)}</td>
                    <td className={td}><Link to={`/admin/orders/${o.id}`} className="whitespace-nowrap font-semibold hover:text-brand">{o.id}</Link><span className="block text-[13px] text-muted">{SM.nm(SM.shop(o.shop).name)}</span></td>
                    <td className={td}>{streetOf(toOf(o))}<span className="block text-[13px] text-muted">{dirLabel('districts', orderArea(o))}</span></td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{kgText(SM.kgOfOrder(o))}</td>
                    <td className={`${td} whitespace-nowrap text-right font-semibold tabular-nums`}>{SM.money(payable(o))}</td>
                    <td className={td}>
                      {!now.length ? <span className={`whitespace-nowrap font-medium ${STATUS_CLS[o.status]}`}>{SM.status(o.status)}</span> : edit && (
                        <span className="-mt-2 flex justify-end">
                          <button type="button" className={link} onClick={() => setCellFor(o)}>{L('Ячейка', 'Ұяшық', 'Cell')}</button>
                          <button type="button" className={link} onClick={() => setMoving(o)}>{L('Другая машина', 'Басқа көлік', 'Another van')}</button>
                          <button type="button" className={link} onClick={() => { takeOut(o.id); toast(L('Заказ убран из машины', 'Тапсырыс көліктен алынды', 'Order taken out')) }}>{L('Убрать', 'Алу', 'Take out')}</button>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
        <Card>
          <Info k={L('Склад', 'Қойма', 'Warehouse')}>{whName(whOfVan(v))}</Info>
          <Info k={L('Доставщик', 'Курьер', 'Courier')}>{courierName(v)}</Info>
          <Info k={L('Телефон', 'Телефон', 'Phone')}>{c && <a href={`tel:${c.phone.replace(/[^+\d]/g, '')}`} className="text-brand hover:underline">{c.phone}</a>}</Info>
          <Info k={L('Выехала', 'Шықты', 'Left at')}>{trip?.out}</Info>
          <Info k={L('Вернулась', 'Оралды', 'Came back')}>{trip?.back}</Info>
          <Info k={L('Районы', 'Аудандар', 'Districts')}>{areasText(v)}</Info>
          <Info k={L('Холод', 'Салқындатқыш', 'Cooling')}>{v.cool ? L('есть', 'бар', 'yes') : L('нет', 'жоқ', 'no')}</Info>
          <Info k={L('Ячейки', 'Ұяшықтар', 'Cells')}>{now.length + onRoad(v).length} {L('из', '/', 'of')} {v.cells}</Info>
          <Info k={L('Загрузка', 'Жүктеме', 'Load')}>{kgText(kg)} {L('из', '/', 'of')} {kgText(v.kg)}</Info>
          <div className="pt-1"><LoadBar kg={kg} max={v.kg} /></div>
          {canEdit('vehicles') && <Link to={`/admin/vehicles/${v.id}`} className="mt-3 inline-block text-[14px] font-medium text-brand hover:underline">{L('Изменить машину', 'Көлікті өзгерту', 'Edit the van')}</Link>}
        </Card>
      </div>
      {moving && <VanDialog o={moving} onClose={() => setMoving(null)} />}
      {cellFor && (
        <Dialog title={L('Ячейка в машине', 'Көліктегі ұяшық', 'Cell in the van')} onClose={() => setCellFor(null)}>
          <div className="grid grid-cols-3 gap-2">
            {Array.from({ length: v.cells }, (_, i) => i + 1).map(n => {
              const o = now.find(x => cellNo(x) === n), on = o?.id === cellFor.id
              return (
                <button key={n} type="button" aria-pressed={on} onClick={() => { if (!on) { setCell(cellFor.id, n); savedToast() } setCellFor(null) }}
                  className={`h-14 rounded-[10px] border text-[15px] ${on ? 'border-brand bg-brand-050 font-semibold text-brand' : 'border-line hover:border-[#C4C6CC]'}`}>{n}<span className="block text-[12px] font-normal text-muted">{o ? o.id : L('пусто', 'бос', 'empty')}</span></button>
              )
            })}
          </div>
          <p className="mt-3 text-[13px] text-muted">{L('Если ячейка занята, заказы поменяются местами.', 'Ұяшық бос болмаса, тапсырыстар орын ауыстырады.', 'If the cell is taken, the two orders swap.')}</p>
        </Dialog>
      )}
      {sending && (
        <Dialog title={`${L('Отправить', 'Жөнелту', 'Send')} ${v.plate}?`} onClose={() => setSending(false)}
          footer={<><Btn onClick={() => setSending(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" onClick={send}>{L('Отправить', 'Жөнелту', 'Send')}</Btn></>}>
          <Info k={L('Доставщик', 'Курьер', 'Courier')}>{courierName(v)}</Info>
          <Info k={L('Заказов', 'Тапсырыс', 'Orders')}>{now.length}</Info>
          <Info k={L('Загрузка', 'Жүктеме', 'Load')}>{kgText(kg)}</Info>
          <p className="mt-3 text-[14px] text-muted">{L('Заказы появятся у доставщика, клиенты получат уведомление. Отменить отправку нельзя.', 'Тапсырыстар курьерде пайда болады, клиенттерге хабарлама келеді. Жөнелтуді болдырмау мүмкін емес.', 'The courier will see the orders and the clients will be notified. This can’t be undone.')}</p>
        </Dialog>
      )}
    </div>
  )
}
