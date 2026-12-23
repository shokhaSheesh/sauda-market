import { useState } from 'react'
import { useSM, L } from '../../../sm/useSM'
import type { Payment } from '../../../sm/invoices'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import { who } from '../access'
import { Problem } from '../catalog/SkuFields'
import { DateField } from '../ui/DateField'
import { Btn, Card, Info } from '../ui/Page'
import { SelectField } from '../ui/SelectField'
import { TextField } from '../ui/TextField'

/** Money received for an invoice or a producer's month. A payment recorded in the panel by mistake can be removed. */
export function PaymentsCard({ list, onDrop }: { list: Payment[]; onDrop?: (id: string) => void }) {
  const SM = useSM()
  const [ask, setAsk] = useState<Payment | null>(null)
  const th = 'px-2 pb-2 font-normal first:pl-0 last:pr-0', td = 'px-2 py-3 first:pl-0 last:pr-0', none = <span className="text-muted">—</span>
  return (
    <Card title={L('Оплаты', 'Төлемдер', 'Payments')}>
      {!list.length ? <p className="py-6 text-[14px] text-muted">{L('Оплат ещё не было', 'Төлем әлі болған жоқ', 'No payments yet')}</p> : (
        <table className="w-full text-[14px]">
          <thead><tr className="border-b border-line text-left text-[13px] text-muted"><th className={th}>{L('Дата', 'Күні', 'Date')}</th><th className={th}>{L('Способ', 'Тәсілі', 'Method')}</th><th className={th}>{L('Записал', 'Жазған', 'Recorded by')}</th><th className={`${th} text-right`}>{L('Сумма', 'Сомасы', 'Amount')}</th>{onDrop && <th className={th} />}</tr></thead>
          <tbody>
            {list.map(p => (
              <tr key={p.id} className="border-b border-line align-top last:border-b-0">
                <td className={td}>{SM.date(p.date, true)}</td>
                <td className={td}>{p.how ? SM.tx(SM.D.pays[p.how]) : none}</td>
                <td className={td}>{p.by ? who(p.by) : none}</td>
                <td className={`${td} text-right font-semibold tabular-nums`}>{SM.money(p.sum + (p.cb ?? 0))}{!!p.cb && <span className="block text-[13px] font-normal text-muted">{L('кешбеком', 'кешбэкпен', 'cashback')} {SM.money(p.cb)}</span>}</td>
                {onDrop && <td className={`${td} text-right`}>{p.own && <button type="button" onClick={() => setAsk(p)} className="text-[13px] text-muted hover:text-[#D92D20]">{L('Удалить', 'Жою', 'Delete')}</button>}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {ask && onDrop && (
        <Dialog title={L('Удалить оплату?', 'Төлемді жою керек пе?', 'Delete the payment?')} onClose={() => setAsk(null)}
          footer={<><Btn onClick={() => setAsk(null)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="danger" onClick={() => { onDrop(ask.id); setAsk(null); toast(L('Оплата удалена', 'Төлем жойылды', 'Payment deleted')) }}>{L('Удалить', 'Жою', 'Delete')}</Btn></>}>
          <Info k={SM.date(ask.date, true)}><b className="font-semibold">{SM.money(ask.sum)}</b></Info>
          <p className="pt-1 text-[14px] text-muted">{L('Эта сумма снова станет долгом.', 'Бұл сома қайтадан қарызға айналады.', 'This amount becomes a debt again.')}</p>
        </Dialog>
      )}
    </Card>
  )
}

/** Records a payment: not more than what is left, not in the future. `ways`: payment methods to choose from. */
export function PayDialog({ from, left, min, ways, onSave, onClose }: { from: string; left: number; min: string; ways?: string[]; onSave: (sum: number, date: string, how: string) => void; onClose: () => void }) {
  const SM = useSM()
  const [sum, setSum] = useState(String(left)), [date, setDate] = useState<string>(SM.TODAY), [how, setHow] = useState(ways?.[0] ?? '')
  const n = Number(sum), over = n > left, ok = n > 0 && !over && !!date
  const save = () => { if (!ok) return; onSave(n, date, how); onClose(); toast(L('Оплата записана', 'Төлем жазылды', 'Payment recorded')) }
  return (
    <Dialog title={L('Записать оплату', 'Төлемді жазу', 'Record a payment')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!ok} onClick={save}>{L('Записать', 'Жазу', 'Record')}</Btn></>}>
      <Info k={L('От кого', 'Кімнен', 'From')}>{from}</Info>
      <Info k={L('Осталось', 'Қалды', 'Left')}><b className="font-semibold">{SM.money(left)}</b></Info>
      <div className="mt-2 flex flex-col gap-2.5">
        <TextField autoFocus numeric label={L('Сумма, ₸', 'Сомасы, ₸', 'Amount, ₸')} value={sum} onChange={setSum} onEnter={save} />
        <Problem>{over && L('Больше, чем осталось', 'Қалған сомадан көп', 'More than what is left')}</Problem>
        <DateField label={L('Дата', 'Күні', 'Date')} value={date} min={min} max={SM.TODAY} onChange={setDate} />
        {ways && <SelectField label={L('Способ', 'Тәсілі', 'Method')} value={how} options={ways.map((w): [string, string] => [w, SM.tx(SM.D.pays[w])])} onPick={setHow} />}
      </div>
    </Dialog>
  )
}
