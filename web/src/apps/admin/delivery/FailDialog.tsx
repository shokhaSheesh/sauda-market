import { useState } from 'react'
import { useSM, L } from '../../../sm/useSM'
import { dirOptions } from '../../../sm/directories'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { refundIfCancelled } from '../orders/orderData'
import { Btn } from '../ui/Page'
import { RadioList } from '../ui/RadioList'
import { failOrder, type Next } from './deliveryData'

/** The courier called: the order can't be handed over. */
export function FailDialog({ o, onClose }: { o: any; onClose: () => void }) {
  const SM = useSM()
  const [why, setWhy] = useState(''), [next, setNext] = useState<Next>('again')
  const gone = o.status !== 'shipping', refund = refundIfCancelled(o)
  const save = () => { failOrder(o.id, why, next); onClose(); toast(next === 'again' ? L('Доставка перенесена', 'Жеткізу ауыстырылды', 'Delivery postponed') : L('Заказ отменён', 'Тапсырыс жойылды', 'Order cancelled')) }
  return (
    <Dialog title={`${o.id}: ${L('не доставлен', 'жеткізілмеді', 'not delivered')}`} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Закрыть', 'Жабу', 'Close')}</Btn><Btn look="primary" disabled={!why || gone} onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      {gone ? <p className="text-[15px]">{L('Заказ уже не в пути.', 'Тапсырыс енді жолда емес.', 'The order is no longer on the way.')}</p> : <>
        <b className="text-[14px] font-semibold">{L('Причина', 'Себебі', 'Reason')}</b>
        <RadioList label={L('Причина', 'Себебі', 'Reason')} value={why} onPick={setWhy} items={dirOptions('failReasons').map(([id, title]) => ({ id, title }))} />
        <b className="mt-3 block text-[14px] font-semibold">{L('Что дальше', 'Әрі қарай', 'What next')}</b>
        <RadioList label={L('Что дальше', 'Әрі қарай', 'What next')} value={next} onPick={v => setNext(v as Next)} items={[
          { id: 'again', title: L('Привезти в другой день', 'Басқа күні жеткізу', 'Bring it another day'), sub: L('Вернётся в «Загрузку», когда машина приедет на склад', 'Көлік қоймаға келгенде «Тиеуге» қайтады', 'Goes back to Loading once the van is at the warehouse') },
          { id: 'cancel', title: L('Отменить заказ', 'Тапсырысты жою', 'Cancel the order'), sub: L('Доставщик сдаст товар как возврат', 'Курьер тауарды қайтару ретінде тапсырады', 'The courier hands the goods in as a return') }]} />
        {next === 'cancel' && refund > 0 && <p className="mt-3 text-[14px]">{L('Вернуть клиенту', 'Клиентке қайтару', 'Refund due')}: <b className="font-semibold">{SM.money(refund)}</b></p>}
      </>}
    </Dialog>
  )
}
