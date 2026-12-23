import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { whName } from '../../../sm/warehouses'
import { Dialog } from '../../../ui/Dialog'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { lineKey, whyText } from '../../agent/courierData'
import { unitN } from '../../shop/units'
import { canEdit, roleName, type AdminRole } from '../access'
import { returnDoc } from '../exports'
import { courierById } from '../delivery/deliveryData'
import { vanById } from '../delivery/loadData'
import { Choice } from '../ui/Choice'
import { ExcelBtn } from '../ui/Excel'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { QtyInput, savedToast } from '../ui/QtyInput'
import { Scanner } from '../ui/Scanner'
import { acceptReturn, gotOf, packs, packsGot, RET, retRow, scanReturn, setGot, setWhere, WHERE, whereOf, whOfRet } from './returnData'

/** /admin/returns/:id — the storekeeper counts what the courier brought back and decides where each product goes. */
export function ReturnPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const back = useBack('/admin/returns')
  const [last, setLast] = useState('')
  const [finishing, setFinishing] = useState(false)
  const x = retRow(id)
  if (!x) return <Navigate to="/admin/returns" replace />
  const { r, st } = x, work = st === 'wait' && canEdit('returns'), counted = st !== 'van'
  const c = courierById(r.by), lack = r.lines.filter(l => gotOf(r, l) < l.n), next = lack[0]
  const accept = () => { acceptReturn(r.id); setFinishing(false); toast(L('Возврат принят', 'Қайтару қабылданды', 'Return accepted')) }
  const th = 'px-2 pb-2 font-normal', td = 'px-2 py-3'
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={`${L('Возврат', 'Қайтару', 'Return')} ${r.id}`} aside={<span className={`text-[15px] font-semibold ${RET[st].cls}`}>{RET[st].t()}</span>}
        sub={counted ? `${L('Принято', 'Қабылданды', 'Received')} ${SM.num(packsGot(r))} ${L('из', '/', 'of')} ${SM.num(packs(r))}` : undefined}
        actions={<>
          <ExcelBtn doc={() => returnDoc(x)} />
          {work && <Btn onClick={savedToast}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
          {work && <Btn look="primary" disabled={!packsGot(r)} onClick={() => (lack.length ? setFinishing(true) : accept())}>{L('Принять возврат', 'Қайтаруды қабылдау', 'Accept the return')}</Btn>}
        </>} />
      {work && <Scanner paused={finishing} demo={next && SM.prod(next.pid).barcode} onRead={code => { const s = scanReturn(r.id, code); setLast(s.key ?? ''); return s.err }} />}
      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-4">
        <Card>
          <table className="w-full text-[14px]">
            <thead>
              <tr className="border-b border-line text-left text-[13px] text-muted">
                <th className={`${th} pl-0`} colSpan={2}>{L('Товар', 'Тауар', 'Product')}</th><th className={th}>{L('Заказ', 'Тапсырыс', 'Order')}</th><th className={th}>{L('Причина', 'Себебі', 'Reason')}</th>
                <th className={`${th} text-right`}>{L('Вернули', 'Қайтарылды', 'Returned')}</th>
                {counted && <><th className={`${th} text-right`}>{L('Принято', 'Қабылданды', 'Received')}</th><th className={th}>{L('Куда', 'Қайда', 'Goes to')}</th></>}
              </tr>
            </thead>
            <tbody>
              {r.lines.map(l => {
                const p = SM.prod(l.pid), k = lineKey(l), got = gotOf(r, l), where = whereOf(r, l)
                return (
                  <tr key={k} className={`border-b border-line transition-colors last:border-b-0 ${work && last === k ? 'bg-brand-050' : ''}`}>
                    <td className="w-[68px] py-3"><ProductThumb p={p} /></td>
                    <td className={td}>{SM.pname(p)}<span className="block text-[13px] text-muted">{p.barcode}</span></td>
                    <td className={td}><Link to={`/admin/orders/${l.o}`} className="whitespace-nowrap font-medium hover:text-brand">{l.o}</Link><span className="block text-[13px] text-muted">{SM.nm(SM.shop(SM.order(l.o).shop).name)}</span></td>
                    <td className={td}>{whyText(l.why)}</td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{unitN(p.unit, l.n)}</td>
                    {counted && <>
                      <td className={`${td} text-right tabular-nums`}>
                        {work ? (
                          <span className="inline-flex items-center gap-1">
                            {got < l.n && <button type="button" onClick={() => { setGot(r.id, l, l.n); savedToast() }} className="h-9 rounded-lg px-2 text-[13px] font-medium text-brand hover:bg-canvas">{L('Всё', 'Бәрі', 'All')}</button>}
                            <QtyInput value={got} onChange={n => setGot(r.id, l, n)} label={`${L('Принято', 'Қабылданды', 'Received')}: ${SM.pname(p)}`} />
                          </span>
                        ) : <span className={got < l.n ? 'font-medium text-[#D92D20]' : ''}>{got}</span>}
                      </td>
                      <td className={td}>{work ? <Choice label={`${L('Куда', 'Қайда', 'Goes to')}: ${SM.pname(p)}`} value={where} options={WHERE()} onPick={w => { setWhere(r.id, l, w); savedToast() }} /> : got > 0 && WHERE().find(w => w[0] === where)![1]}</td>
                    </>}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
        <Card>
          <Info k={L('Склад', 'Қойма', 'Warehouse')}>{whName(whOfRet(r))}</Info>
          <Info k={L('Доставщик', 'Курьер', 'Courier')}>{SM.nm(c?.name ?? '')}</Info>
          <Info k={L('Телефон', 'Телефон', 'Phone')}>{c && <a href={`tel:${c.phone.replace(/[^+\d]/g, '')}`} className="text-brand hover:underline">{c.phone}</a>}</Info>
          <Info k={L('Машина', 'Көлік', 'Van')}>{vanById(r.veh)?.plate}</Info>
          <Info k={L('Сдан', 'Тапсырылды', 'Handed in')}>{r.tm && `${SM.date(r.date)}, ${r.tm}`}</Info>
          <Info k={L('Принят', 'Қабылданды', 'Accepted')}>{r.ok && `${SM.date(r.date)}, ${r.ok}`}</Info>
          <Info k={L('Принял', 'Қабылдаған', 'Accepted by')}>{r.who && roleName(r.who as AdminRole)}</Info>
          {st === 'van' && <p className="py-1.5 text-[13px] text-muted">{L('Доставщик ещё не сдал этот товар на склад.', 'Курьер бұл тауарды қоймаға әлі тапсырған жоқ.', 'The courier hasn’t handed these goods in yet.')}</p>}
        </Card>
      </div>
      {finishing && (
        <Dialog title={L('Принято не всё', 'Бәрі қабылданбады', 'Some goods are missing')} onClose={() => setFinishing(false)}
          footer={<><Btn onClick={() => setFinishing(false)}>{L('Продолжить проверку', 'Тексеруді жалғастыру', 'Keep checking')}</Btn><Btn look="primary" onClick={accept}>{L('Принять', 'Қабылдау', 'Accept')}</Btn></>}>
          {lack.map(l => <Info key={lineKey(l)} k={SM.pname(l.pid)}><span className="font-medium text-[#D92D20]">−{unitN(SM.prod(l.pid).unit, l.n - gotOf(r, l))}</span></Info>)}
          <p className="mt-3 text-[14px] text-muted">{L('Доставщик увидит, чего не хватило.', 'Курьер не жетпегенін көреді.', 'The courier will see what is missing.')}</p>
        </Dialog>
      )}
    </div>
  )
}
