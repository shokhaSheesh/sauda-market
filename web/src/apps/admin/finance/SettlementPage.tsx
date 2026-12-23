import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { monthTitle } from '../../../ui/MonthCalendar'
import { ProductThumb } from '../../../ui/ProductThumb'
import { can, canSee } from '../access'
import { settleDoc } from '../exports'
import { ExcelBtn } from '../ui/Excel'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { Table, type Column } from '../ui/Table'
import { PayDialog, PaymentsCard } from './Payments'
import { addFacPay, addYm, dropFacPay, facLeft, facPaid, facPaysOf, pctOf, SETTLE, settles, settleState, type SettleLine } from './settleData'

/** /admin/settlements/:id — one producer's month: products, cashback, payments. */
export function SettlementPage() {
  const SM = useSM()
  const { id } = useParams(), s = settles().find(x => x.id === id), back = useBack('/admin/settlements')
  const [paying, setPaying] = useState(false)
  if (!s) return <Navigate to="/admin/settlements" replace />
  const f = SM.fac(s.f), name: string = SM.nm(f.name), st = settleState(s), left = facLeft(s)
  const columns: Column<SettleLine>[] = [
    { id: 'p', title: L('Товар', 'Тауар', 'Product'), sort: l => SM.pname(l.pid), cell: l => { const p = SM.prod(l.pid); return <span className="flex items-center gap-3"><ProductThumb p={p} /><span><b className="block font-medium">{SM.pname(p)}</b><span className="text-[13px] text-muted">{p.barcode}</span></span></span> } },
    { id: 'qty', title: L('Упаковок', 'Қаптама', 'Packs'), right: true, sort: l => l.qty, cell: l => SM.num(l.qty) },
    { id: 'sum', title: L('Доставлено на', 'Жеткізілді', 'Delivered'), right: true, sort: l => l.sum, cell: l => SM.money(l.sum) },
    { id: 'pct', title: '%', right: true, sort: l => pctOf(l.sum, l.fee), cell: l => SM.pct(pctOf(l.sum, l.fee), 1) },
    { id: 'fee', title: L('Кешбек', 'Кешбэк', 'Cashback'), right: true, sort: l => l.fee, cell: l => <b className="font-semibold">{SM.money(l.fee)}</b> },
  ]
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={name} aside={<span className={`whitespace-nowrap text-[15px] font-semibold ${SETTLE[st].cls}`}>{SETTLE[st].t()}</span>} sub={monthTitle(s.ym)}
        actions={<>
          <ExcelBtn doc={() => settleDoc(s)} />
          {can('settlements', 'create') && st !== 'run' && left > 0 && <Btn look="primary" onClick={() => setPaying(true)}>{L('Записать оплату', 'Төлемді жазу', 'Record a payment')}</Btn>}
        </>} />
      <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-4">
        <div className="flex flex-col gap-4">
          <Table rows={s.lines} columns={columns} rowKey={l => l.pid} empty="" />
          {st !== 'run' && <PaymentsCard list={facPaysOf(s)} onDrop={can('settlements', 'delete') ? dropFacPay : undefined} />}
        </div>
        <Card>
          <Info k={L('Доставлено на', 'Жеткізілді', 'Delivered')}>{SM.money(s.sum)}</Info>
          <Info k={L('Кешбек', 'Кешбэк', 'Cashback')}><b className="font-semibold">{SM.money(s.fee)}</b></Info>
          <Info k={L('Оплачено', 'Төленді', 'Paid')}>{st !== 'run' && SM.money(facPaid(s))}</Info>
          <Info k={L('Осталось', 'Қалды', 'Left')}>{st !== 'run' && SM.money(left)}</Info>
          <Info k={L('Юрлицо', 'Заңды тұлға', 'Legal name')}>{f.legal && SM.nm(f.legal)}</Info>
          <Info k={L('БИН', 'БСН', 'BIN')}>{f.bin}</Info>
          <Info k={L('Договор', 'Шарт', 'Contract')}>{f.contract}</Info>
          {st === 'run' && <p className="pt-2 text-[13px] text-muted">{L('Сумма окончательная после конца месяца.', 'Сома ай аяқталған соң түпкілікті болады.', 'The amount is final once the month ends.')}</p>}
          {canSee('producers') && <Link to={`/admin/producers/${s.f}`} className="mt-2 inline-block text-[14px] font-medium text-brand hover:underline">{L('Проценты производителя', 'Өндіруші пайыздары', 'The producer’s percents')}</Link>}
        </Card>
      </div>
      {paying && <PayDialog from={name} left={left} min={`${addYm(s.ym, 1)}-01`} onSave={(sum, date) => addFacPay(s, sum, date)} onClose={() => setPaying(false)} />}
    </div>
  )
}
