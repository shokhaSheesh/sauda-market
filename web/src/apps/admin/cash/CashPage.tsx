import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { Dialog } from '../../../ui/Dialog'
import { toast } from '../../../ui/Toast'
import type { HandIn } from '../../agent/courierData'
import { canEdit, roleName, type AdminRole } from '../access'
import { courierById } from '../delivery/deliveryData'
import { vanOfCourier } from '../delivery/loadData'
import { ExcelBtn, listSheet } from '../ui/Excel'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { TextField } from '../ui/TextField'
import { acceptCash, CASH, cashOf } from './cashData'

/** /admin/cash/:id — a courier's payments today and the cash handed to the cashier. */
export function CashPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const back = useBack('/admin/cash')
  const [taking, setTaking] = useState<HandIn | null>(null)
  const c = courierById(id)
  if (!c) return <Navigate to="/admin/cash" replace />
  const { k, st } = cashOf(c), name: string = SM.nm(c.name), given = [...k.given].reverse()
  const client = (oid: string): string => SM.nm(SM.shop(SM.order(oid).shop).name), diff = (h: HandIn) => (h.fact ?? h.sum) - h.sum
  const th = 'px-2 pb-2 font-normal', td = 'px-2 py-3', head = 'border-b border-line text-left text-[13px] text-muted', tr = 'border-b border-line align-top last:border-b-0', none = <span className="text-muted">—</span>
  const doc = () => ({ name: `${L('Касса', 'Касса', 'Cash')} ${name} ${SM.TODAY}`, sheets: [
    listSheet(L('Оплаты', 'Төлемдер', 'Payments'), k.list, [[L('Время', 'Уақыты', 'Time'), x => `${SM.TODAY}T${x.se.tm}`], [L('Заказ', 'Тапсырыс', 'Order'), x => x.id], [L('Клиент', 'Клиент', 'Client'), x => client(x.id)], [L('Способ', 'Тәсілі', 'Method'), x => SM.tx(SM.D.pays[x.se.how])], [L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), x => x.se.amount]]),
    listSheet(L('Сдача кассиру', 'Кассирге тапсыру', 'Handed in'), given, [[L('Сдал', 'Тапсырды', 'Handed in'), h => `${h.date}T${h.tm}`], [L('Сумма, ₸', 'Сомасы, ₸', 'Amount, ₸'), h => h.sum], [L('Пересчитано, ₸', 'Саналды, ₸', 'Counted, ₸'), h => h.fact], [L('Разница, ₸', 'Айырма, ₸', 'Difference, ₸'), h => h.ok ? diff(h) : ''],
      [L('Комментарий', 'Түсініктеме', 'Note'), h => h.note], [L('Принято', 'Қабылданды', 'Accepted'), h => h.ok && `${h.date}T${h.ok}`], [L('Принял', 'Қабылдаған', 'Accepted by'), h => h.who && roleName(h.who as AdminRole)]])] })
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={name} aside={<span className={`text-[15px] font-semibold ${CASH[st].cls}`}>{CASH[st].t()}</span>} sub={vanOfCourier(id)?.plate}
        actions={<>
          <ExcelBtn disabled={!k.list.length && !given.length} doc={doc} />
          {k.waiting && canEdit('cash') && <Btn look="primary" onClick={() => setTaking(k.waiting!)}>{L('Принять деньги', 'Ақшаны қабылдау', 'Accept the money')}</Btn>}
        </>} />
      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-4">
        <div className="flex flex-col gap-4">
          <Card title={L('Сдача кассиру', 'Кассирге тапсыру', 'Handed to the cashier')}>
            {!given.length ? <p className="py-6 text-[14px] text-muted">{L('Сегодня ещё ничего не сдано', 'Бүгін әлі ештеңе тапсырылмаған', 'Nothing handed in today')}</p> : (
              <table className="w-full text-[14px]">
                <thead><tr className={head}><th className={`${th} pl-0`}>{L('Сдал', 'Тапсырды', 'Handed in')}</th><th className={`${th} text-right`}>{L('Сумма', 'Сомасы', 'Amount')}</th><th className={`${th} text-right`}>{L('Пересчитано', 'Саналды', 'Counted')}</th><th className={`${th} text-right`}>{L('Разница', 'Айырма', 'Difference')}</th><th className={th}>{L('Принял', 'Қабылдаған', 'Accepted by')}</th></tr></thead>
                <tbody>
                  {given.map(h => (
                    <tr key={h.id} className={tr}>
                      <td className="py-3 pr-2">{SM.date(h.date)}, {h.tm}</td><td className={`${td} text-right font-semibold tabular-nums`}>{SM.money(h.sum)}</td>
                      <td className={`${td} text-right tabular-nums`}>{h.ok ? SM.money(h.fact ?? h.sum) : none}</td>
                      <td className={`${td} text-right tabular-nums`}>{!h.ok ? none : diff(h) ? <span className="font-medium text-[#D92D20]">{diff(h) < 0 ? '−' : '+'}{SM.money(Math.abs(diff(h)))}</span> : L('нет', 'жоқ', 'none')}{h.note && <span className="block text-[13px] text-muted">{h.note}</span>}</td>
                      <td className={td}>{h.ok ? <>{roleName((h.who ?? 'cashier') as AdminRole)}<span className="block text-[13px] text-muted">{h.ok}</span></> : <span className={CASH.wait.cls}>{CASH.wait.t()}</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
          <Card title={`${L('Оплаты сегодня', 'Бүгінгі төлемдер', 'Payments today')} · ${k.list.length}`}>
            {!k.list.length ? <p className="py-6 text-[14px] text-muted">{L('Оплат ещё не было', 'Төлем әлі болған жоқ', 'No payments yet')}</p> : (
              <table className="w-full text-[14px]">
                <thead><tr className={head}><th className={`${th} pl-0`}>{L('Время', 'Уақыты', 'Time')}</th><th className={th}>{L('Заказ', 'Тапсырыс', 'Order')}</th><th className={th}>{L('Способ', 'Тәсілі', 'Method')}</th><th className={`${th} text-right`}>{L('Сумма', 'Сомасы', 'Total')}</th></tr></thead>
                <tbody>
                  {k.list.map(({ id: oid, se }) => (
                    <tr key={oid} className={tr}>
                      <td className="py-3 pr-2 tabular-nums">{se.tm}</td><td className={td}><Link to={`/admin/orders/${oid}`} className="font-semibold hover:text-brand">{oid}</Link><span className="block text-[13px] text-muted">{client(oid)}</span></td>
                      <td className={td}>{SM.tx(SM.D.pays[se.how])}</td><td className={`${td} text-right font-semibold tabular-nums`}>{SM.money(se.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
        <Card>
          <Info k={L('Телефон', 'Телефон', 'Phone')}><a href={`tel:${c.phone.replace(/[^+\d]/g, '')}`} className="text-brand hover:underline">{c.phone}</a></Info>
          <Info k={L('Наличные на руках', 'Қолдағы ақша', 'Cash on hand')}><b className="font-semibold">{SM.money(k.hand)}</b></Info>
          {(['now', 'card', 'qr'] as const).map(h => <Info key={h} k={SM.tx(SM.D.pays[h])}>{SM.money(k.by[h] ?? 0)}</Info>)}
          <Info k={L('Всего сегодня', 'Бүгін барлығы', 'Total today')}>{SM.money(k.total)}</Info>
          <Link to={`/admin/cash/history?courier=${id}`} className="mt-3 inline-block text-[14px] font-medium text-brand hover:underline">{L('Прошлые дни', 'Өткен күндер', 'Past days')}</Link>
        </Card>
      </div>
      {taking && <AcceptDialog h={taking} name={name} onClose={() => setTaking(null)} />}
    </div>
  )
}

function AcceptDialog({ h, name, onClose }: { h: HandIn; name: string; onClose: () => void }) {
  const SM = useSM()
  const [fact, setFact] = useState(''), [note, setNote] = useState('')
  const d = Number(fact) - h.sum, ok = !!fact && (!d || !!note.trim())
  const save = () => { if (!ok) return; acceptCash(h.id, Number(fact), d ? note : ''); onClose(); toast(L('Деньги приняты', 'Ақша қабылданды', 'Money accepted')) }
  return (
    <Dialog title={L('Принять деньги', 'Ақшаны қабылдау', 'Accept the money')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!ok} onClick={save}>{L('Принять', 'Қабылдау', 'Accept')}</Btn></>}>
      <Info k={L('Доставщик', 'Курьер', 'Courier')}>{name}</Info>
      <Info k={L('Сдаёт', 'Тапсырады', 'Hands in')}><b className="font-semibold">{SM.money(h.sum)}</b></Info>
      <div className="mt-2 flex flex-col gap-2.5">
        <TextField autoFocus numeric label={L('Пересчитано, ₸', 'Саналды, ₸', 'Counted, ₸')} value={fact} onChange={setFact} onEnter={save} />
        {!!fact && d !== 0 && <>
          <p className="px-1 text-[14px] font-medium text-[#D92D20]">{d < 0 ? L('Не хватает', 'Жетпейді', 'Short by') : L('Лишние', 'Артық', 'Extra')} {SM.money(Math.abs(d))}</p>
          <TextField label={L('Комментарий', 'Түсініктеме', 'Note')} value={note} onChange={setNote} onEnter={save} />
          {d < 0 && <p className="px-1 text-[13px] text-muted">{L('Недостающая сумма останется за доставщиком.', 'Жетпеген сома курьерде қалады.', 'The missing amount stays with the courier.')}</p>}
        </>}
      </div>
    </Dialog>
  )
}
