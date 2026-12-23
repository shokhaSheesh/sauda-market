import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { MAIN, whById, whName } from '../../../sm/warehouses'
import { Dialog } from '../../../ui/Dialog'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { unitN } from '../../shop/units'
import { can, canEdit, canSee } from '../access'
import { DateField } from '../ui/DateField'
import { ExcelBtn } from '../ui/Excel'
import { supplyDoc } from '../exports'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { TextField } from '../ui/TextField'
import { TimeField } from '../ui/TimeField'
import { useQuery } from '../ui/useQuery'
import { at, byName, confirmPO, cutoffLeft, DRAFT, draftOf, facOf, poById, plate, poStatus, qtyOf, sendPO, sumOfLines, whOfPO, type Line, type PO } from './supplyData'

/** /admin/supply/new/:f?wh= — the order being collected: grows with every client order until it is sent. */
export function DraftPage() {
  const SM = useSM()
  const { f = '' } = useParams()
  const nav = useNavigate(), back = useBack('/admin/supply')
  const [asking, setAsking] = useState(false)
  const wh = whById(useQuery().get('wh') || MAIN).id
  if (!facOf(f)) return <Navigate to="/admin/supply" replace />
  const d = draftOf(f, wh), left = cutoffLeft(d), today = d.date === SM.TODAY
  const send = () => {
    const id = sendPO(f, wh)
    setAsking(false)
    if (id) { toast(L('Заказ отправлен', 'Тапсырыс жіберілді', 'Order sent')); nav(`/admin/supply/${id}`, { replace: true }) }
  }
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead onBack={back} title={SM.nm(facOf(f).name)} aside={<Status {...DRAFT()} />} sub={`${L('Заказ на', 'Тапсырыс күні:', 'Order for')} ${SM.date(d.date)}`}
        actions={d.lines.length > 0 && <>
          <ExcelBtn doc={() => supplyDoc(f, wh, d.date, d.lines, DRAFT().t)} />
          {can('supply', 'create') && today && <Btn look="primary" onClick={() => setAsking(true)}>{L('Отправить сейчас', 'Қазір жіберу', 'Send now')}</Btn>}
        </>} />
      {d.lines.length ? (
        <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
          <Lines lines={d.lines} />
          <div className="flex flex-col gap-4">
            <Card>
              <Info k={L('Отсечка', 'Қабылдау уақыты', 'Cutoff')}>{facOf(f).cutoff}</Info>
              <Info k={L('Отправка', 'Жіберу', 'Sending')}><span className={left.late ? 'text-[#D92D20]' : ''}>{left.t}</span></Info>
              <Info k={L('Заказов клиентов', 'Клиент тапсырыстары', 'Client orders')}><Link to={`/admin/supply/reserved?producer=${f}`} className="text-brand hover:underline">{d.orders}</Link></Info>
            </Card>
            <Card title={L('Куда привезти', 'Қайда жеткізу', 'Bring to')}><Place wh={wh} /></Card>
            <Producer f={f} />
          </div>
        </div>
      ) : <Card><p className="py-10 text-center text-[14px] text-muted">{L('Новых заказов от клиентов пока нет', 'Клиенттерден жаңа тапсырыс жоқ', 'No new client orders yet')}</p></Card>}
      {asking && (
        <Dialog title={L('Отправить заказ?', 'Тапсырысты жіберу керек пе?', 'Send the order?')} onClose={() => setAsking(false)}
          footer={<><Btn onClick={() => setAsking(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" onClick={send}>{L('Отправить', 'Жіберу', 'Send')}</Btn></>}>
          <p className="text-[15px]">{SM.nm(facOf(f).name)}, {SM.money(sumOfLines(d.lines))}</p>
          <p className="mt-2 text-[14px] text-muted">{left.late ? L('Время отсечки прошло, предупредите производителя.', 'Қабылдау уақыты өтті, өндірушіге ескертіңіз.', 'The cutoff has passed, let the producer know.')
            : L('Новые заказы клиентов попадут уже в завтрашний.', 'Клиенттердің жаңа тапсырыстары ертеңгіге түседі.', 'New client orders will go into tomorrow’s.')}</p>
        </Dialog>
      )}
    </div>
  )
}

/** /admin/supply/:id — a sent order: the producer's confirmation and a link to receiving. */
export function SupplyPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const nav = useNavigate(), back = useBack('/admin/supply')
  const [confirming, setConfirming] = useState(false)
  const p = poById(id)
  if (!p) return <Navigate to="/admin/supply" replace />
  const edit = canEdit('supply') && !p.recv
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead onBack={back} title={SM.nm(facOf(p.f).name)} aside={<Status {...poStatus(p)} />} sub={p.id}
        actions={<>
          <ExcelBtn doc={() => supplyDoc(p.f, whOfPO(p), p.date, p.lines, poStatus(p).t, p)} />
          {canSee('receiving') && <Btn onClick={() => nav(`/admin/receiving/${p.id}`)}>{L('Открыть приёмку', 'Қабылдауды ашу', 'Open receiving')}</Btn>}
          {edit && !p.truck && <Btn look="primary" onClick={() => setConfirming(true)}>{L('Производитель подтвердил', 'Өндіруші растады', 'Producer confirmed')}</Btn>}
        </>} />
      <div className="grid grid-cols-[minmax(0,1fr)_360px] items-start gap-4">
        <Lines lines={p.lines} />
        <div className="flex flex-col gap-4">
          <Card>
            <Info k={L('Отправлен', 'Жіберілді', 'Sent')}>{SM.date(p.date)}, {p.tm}</Info>
            <Info k={L('Отправил', 'Жіберген', 'Sent by')}>{byName(p.by)}</Info>
            <Info k={L('Заказов клиентов', 'Клиент тапсырыстары', 'Client orders')}>{Object.keys(p.alloc).length}</Info>
          </Card>
          {p.truck && (
            <Card title={L('Доставка на склад', 'Қоймаға жеткізу', 'Delivery to the warehouse')}>
              <Place wh={whOfPO(p)} />
              <Info k={L('Машина', 'Көлік', 'Truck')}>{p.truck}</Info>
              <Info k={L('Ожидается', 'Күтіледі', 'Expected')}>{p.eta && at(p.eta)}</Info>
              {p.recv?.done && <Info k={L('Принят', 'Қабылданды', 'Received')}>{SM.date(p.recvDate)}, {p.recv.done}</Info>}
              {edit && <button type="button" onClick={() => setConfirming(true)} className="mt-1 text-[14px] font-medium text-brand hover:underline">{L('Изменить', 'Өзгерту', 'Change')}</button>}
            </Card>
          )}
          {!p.truck && <Card title={L('Куда привезти', 'Қайда жеткізу', 'Bring to')}><Place wh={whOfPO(p)} /></Card>}
          <Producer f={p.f} />
        </div>
      </div>
      {confirming && <ConfirmDialog p={p} onClose={() => setConfirming(false)} />}
    </div>
  )
}

/** The producer's answer: which truck comes and when. */
function ConfirmDialog({ p, onClose }: { p: PO; onClose: () => void }) {
  const SM = useSM()
  const [truck, setTruck] = useState(p.truck ?? '')
  const [day, setDay] = useState<string>(p.eta?.slice(0, 10) ?? SM.addDays(p.date, 1))
  const [time, setTime] = useState(p.eta?.slice(11) ?? '02:00')
  const ok = truck.trim().length > 4
  const save = () => { if (!ok) return; confirmPO(p.id, truck.trim(), `${day}T${time}`); onClose(); toast(L('Сохранено', 'Сақталды', 'Saved')) }
  return (
    <Dialog title={L('Доставка на склад', 'Қоймаға жеткізу', 'Delivery to the warehouse')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!ok} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      <div className="flex flex-col gap-2">
        <TextField autoFocus label={L('Номер машины', 'Көлік нөмірі', 'Truck plate')} value={truck} onChange={v => setTruck(plate(v))} onEnter={save} placeholder="000 AAA 02" />
        <DateField label={L('День', 'Күні', 'Day')} value={day} min={p.date} onChange={setDay} />
        <TimeField label={L('Время', 'Уақыты', 'Time')} value={time} onChange={setTime} />
      </div>
    </Dialog>
  )
}

const Place = ({ wh }: { wh: string }) => <><Info k={L('Склад', 'Қойма', 'Warehouse')}>{whName(wh)}</Info><Info k={L('Адрес', 'Мекенжай', 'Address')}>{whById(wh).addr}</Info></>
const Status = ({ t, cls }: { t: string; cls: string }) => <span className={`text-[15px] font-semibold ${cls}`}>{t}</span>

function Producer({ f }: { f: string }) {
  const SM = useSM()
  const x = facOf(f)
  return (
    <Card title={L('Производитель', 'Өндіруші', 'Producer')}>
      <Info k={L('Юрлицо', 'Заңды тұлға', 'Legal entity')}>{SM.nm(x.legal)}</Info>
      <Info k={L('Контакт', 'Байланыс', 'Contact')}>{SM.nm(x.manager)}</Info>
      <Info k={L('Телефон', 'Телефон', 'Phone')}><a href={`tel:${x.phone.replace(/[^+\d]/g, '')}`} className="text-brand hover:underline">{x.phone}</a></Info>
    </Card>
  )
}

/** Totals per product, as the producer gets them. */
function Lines({ lines }: { lines: Line[] }) {
  const SM = useSM()
  const num = 'whitespace-nowrap py-3 text-right tabular-nums'
  return (
    <Card title={`${L('Товары', 'Тауарлар', 'Items')} · ${lines.length}`}>
      <table className="w-full text-[14px]">
        <tbody>
          {lines.map(l => {
            const p = SM.prod(l.pid)
            return (
              <tr key={l.pid} className="border-b border-line align-top">
                <td className="w-[68px] py-3"><ProductThumb p={p} /></td>
                <td className="py-3 pr-4">{SM.pname(p)}<span className="block text-[13px] text-muted">{p.barcode}</span></td>
                <td className={`${num} pr-6`}>{unitN(p.unit, qtyOf(l))}{l.gift > 0 && <span className="block text-[13px] text-[#16803C]">{L('в подарок', 'сыйлыққа', 'as gifts')} {l.gift}</span>}</td>
                <td className={`${num} pr-6 text-muted`}>{SM.money(l.price)}</td>
                <td className={`${num} font-semibold`}>{SM.money(l.paid * l.price)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex justify-between pt-4 text-[15px]"><span>{L('Итого', 'Барлығы', 'Total')}</span><b className="font-bold">{SM.money(sumOfLines(lines))}</b></div>
    </Card>
  )
}
