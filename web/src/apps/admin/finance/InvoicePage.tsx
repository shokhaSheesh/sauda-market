import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { paidOf, paysOf } from '../../../sm/invoices'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { unitN } from '../../shop/units'
import { can, canSee, who } from '../access'
import { invoiceDoc } from '../exports'
import { ExcelBtn } from '../ui/Excel'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { addInvoicePay, dropInvoicePay, invoiceById, invoiceOrder, invoiceState, leftOf, PAY_WAYS, remind, remindOf } from './invoiceData'
import { PayDialog, PaymentsCard } from './Payments'

/** /admin/invoices/:id — one invoice: what for, payments, a reminder. */
export function InvoicePage() {
  const SM = useSM()
  const { id = '' } = useParams(), d = invoiceById(id), back = useBack('/admin/invoices')
  const [paying, setPaying] = useState(false)
  if (!d) return <Navigate to="/admin/invoices" replace />
  const s = SM.shop(d.shop), o = invoiceOrder(d), st = invoiceState(d), left = leftOf(d), pay = can('invoices', 'create'), r = remindOf(d), name: string = SM.nm(s.name), credit: number = SM.S.credit[d.id] || 0
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={`${L('Счёт', 'Шот', 'Invoice')} ${d.order}`} aside={<span className={`whitespace-nowrap text-[15px] font-semibold ${st.cls}`}>{st.t}</span>} sub={name}
        actions={<>
          <ExcelBtn doc={() => invoiceDoc(d)} />
          {pay && left > 0 && <>
            <Btn disabled={r?.date === SM.TODAY} className="disabled:opacity-40" onClick={() => { remind(d); toast(L('Напоминание отправлено', 'Еске салу жіберілді', 'Reminder sent')) }}>{L('Напомнить', 'Еске салу', 'Remind')}</Btn>
            <Btn look="primary" onClick={() => setPaying(true)}>{L('Записать оплату', 'Төлемді жазу', 'Record a payment')}</Btn>
          </>}
        </>} />
      <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-4">
        <div className="flex flex-col gap-4">
          <PaymentsCard list={paysOf(d)} onDrop={can('invoices', 'delete') ? dropInvoicePay : undefined} />
          {o && <Card title={L('Товары', 'Тауарлар', 'Products')}>
            {o.items.map((i: any, k: number) => { const p = SM.prod(i.pid); return (
              <div key={k} className="flex items-center gap-3 border-b border-line py-2.5 text-[14px] last:border-b-0">
                <ProductThumb p={p} />
                <span className="min-w-0 flex-1"><b className="block font-medium">{SM.pname(p)}</b><span className="text-[13px] text-muted">{p.barcode}</span></span>
                <span className="whitespace-nowrap text-muted">{unitN(p.unit, i.qty)}</span>
                <b className="w-[110px] text-right font-semibold tabular-nums">{i.gift ? L('подарок', 'сыйлық', 'gift') : SM.money(i.qty * i.price)}</b>
              </div>) })}
          </Card>}
        </div>
        <div className="flex flex-col gap-4">
          <Card>
            <Info k={L('Сумма', 'Сомасы', 'Amount')}>{SM.money(d.amount)}</Info>
            <Info k={L('Списано по претензии', 'Шағым бойынша шегерілді', 'Credited by a claim')}>{credit > 0 && SM.money(credit)}</Info>
            <Info k={L('Оплачено', 'Төленді', 'Paid')}>{SM.money(paidOf(d))}</Info>
            <Info k={L('Осталось', 'Қалды', 'Left')}><b className="font-semibold">{SM.money(left)}</b></Info>
            <Info k={L('Выставлен', 'Шығарылды', 'Issued')}>{SM.date(d.issued, true)}</Info>
            <Info k={L('Оплатить до', 'Төлеу мерзімі', 'Due')}>{SM.date(d.due, true)}</Info>
            <Info k={L('Напоминание', 'Еске салу', 'Reminder')}>{r && <>{SM.date(r.date)}, {r.tm}<span className="block text-[13px] text-muted">{who(r.by)}</span></>}</Info>
          </Card>
          <Card title={L('Клиент', 'Клиент', 'Client')}>
            <Info k={L('Название', 'Атауы', 'Name')}>{canSee('clients') ? <Link to={`/admin/clients/${d.shop}?tab=invoices`} className="text-brand hover:underline">{name}</Link> : name}</Info>
            <Info k={L('Юрлицо', 'Заңды тұлға', 'Legal name')}>{SM.nm(s.legal)}</Info>
            <Info k={L('БИН', 'БСН', 'BIN')}>{s.bin}</Info>
            <Info k={L('Телефон', 'Телефон', 'Phone')}><a href={`tel:${s.phone.replace(/[^+\d]/g, '')}`} className="text-brand hover:underline">{s.phone}</a></Info>
            <Info k={L('Заказ', 'Тапсырыс', 'Order')}>{SM.order(d.order) ? <Link to={`/admin/orders/${d.order}`} className="text-brand hover:underline">{d.order}</Link> : d.order}</Info>
          </Card>
        </div>
      </div>
      {paying && <PayDialog from={name} left={left} min={d.issued} ways={PAY_WAYS} onSave={(sum, date, how) => addInvoicePay(d, sum, date, how)} onClose={() => setPaying(false)} />}
    </div>
  )
}
