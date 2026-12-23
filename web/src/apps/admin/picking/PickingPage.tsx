import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { whName } from '../../../sm/warehouses'
import { orderArea, streetOf, toOf, whOf } from '../../shop/orderPoint'
import { unitN } from '../../shop/units'
import { canEdit, roleName } from '../access'
import { vanOf } from '../orders/orderData'
import { at, facOf } from '../supply/supplyData'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { ExcelBtn } from '../ui/Excel'
import { pickDoc } from '../exports'
import { QtyInput, savedToast } from '../ui/QtyInput'
import { Scanner } from '../ui/Scanner'
import { awaited, finishPick, PICK, pickLines, pickState, printLabel, scanPick, setPicked, startPick } from './pickData'
import { pickOf } from './pickState'

/** /admin/picking/:id — what to take from which cell; each scan puts one pack aside. */
export function PickingPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const back = useBack('/admin/picking')
  const [last, setLast] = useState('')
  const [finishing, setFinishing] = useState(false)
  const o = SM.order(id), st = o ? pickState(o) : null
  if (!st) return <Navigate to="/admin/picking" replace />
  const lines = pickLines(o), p = st === 'work' || st === 'done' ? pickOf(id) : undefined, edit = canEdit('picking'), work = st === 'work' && edit
  const need = lines.reduce((t, l) => t + l.need, 0), got = lines.reduce((t, l) => t + l.got, 0), lack = lines.filter(l => l.got < l.need)
  const van = vanOf(o)
  const to = toOf(o), client: string = SM.nm(SM.shop(o.shop).name), next = lines.find(l => l.got < l.max)
  const done = () => { finishPick(id); setFinishing(false); toast(L('Заказ собран', 'Тапсырыс жиналды', 'Order picked')) }
  const print = () => printLabel(o, [client, streetOf(to), dirLabel('districts', orderArea(o)), `${L('Мест', 'Орын', 'Packs')}: ${got}`])
  const th = 'px-2 pb-2 font-normal', td = 'px-2 py-3'
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={`${L('Сборка', 'Жинау', 'Picking')} ${id}`} aside={<span className={`text-[15px] font-semibold ${PICK[st].cls}`}>{PICK[st].t()}</span>}
        sub={p ? `${L('Собрано', 'Жиналды', 'Picked')} ${SM.num(got)} ${L('из', '/', 'of')} ${SM.num(need)}` : client}
        actions={<>
          <ExcelBtn doc={() => pickDoc(o)} />
          {edit && <>
          {st === 'ready' && <Btn look="primary" onClick={() => { startPick(id); toast(L('Сборка начата', 'Жинау басталды', 'Picking started')) }}>{L('Начать сборку', 'Жинауды бастау', 'Start picking')}</Btn>}
          {work && <Btn onClick={savedToast}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
          {work && <Btn look="primary" disabled={!got} onClick={() => (lack.length ? setFinishing(true) : done())}>{L('Завершить сборку', 'Жинауды аяқтау', 'Finish picking')}</Btn>}
          {st === 'done' && <Btn onClick={print}>{L('Печать этикетки', 'Жапсырманы басу', 'Print label')}</Btn>}
          </>}
        </>} />
      {work && <Scanner paused={finishing} demo={next && SM.prod(next.pid).barcode} onRead={c => { const r = scanPick(id, c); setLast(r.pid ?? ''); return r.err }} />}
      <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-4">
        <Card>
          <table className="w-full text-[14px]">
            <thead>
              <tr className="border-b border-line text-left text-[13px] text-muted">
                <th className={`${th} pl-0`}>{L('Ячейка', 'Ұяшық', 'Cell')}</th><th className={th} colSpan={2}>{L('Товар', 'Тауар', 'Product')}</th>
                <th className={`${th} text-right`}>{L('Нужно', 'Керек', 'Needed')}</th>
                {p && <><th className={`${th} text-right`}>{L('Собрано', 'Жиналды', 'Picked')}</th><th className={`${th} text-right`}>{L('Осталось', 'Қалды', 'Left')}</th></>}
              </tr>
            </thead>
            <tbody>
              {lines.map(l => {
                const x = SM.prod(l.pid), left = l.need - l.got
                return (
                  <tr key={l.pid} className={`border-b border-line transition-colors last:border-b-0 ${work && last === l.pid ? 'bg-brand-050' : ''}`}>
                    <td className="whitespace-nowrap py-3 pr-3 text-[16px] font-bold">{l.cell || '—'}</td>
                    <td className="w-[68px] py-3"><ProductThumb p={x} /></td>
                    <td className={td}>{SM.pname(x)}<span className="block text-[13px] text-muted">{x.barcode}</span>{work && l.max < l.need && <span className="block text-[13px] text-[#D92D20]">{L('на складе не хватает', 'қоймада жетіспейді', 'short in the warehouse by')} {l.need - l.max}</span>}</td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{unitN(x.unit, l.need)}</td>
                    {p && <>
                      <td className={`${td} text-right tabular-nums`}>
                        {work ? (
                          <span className="inline-flex items-center gap-1">
                            {l.got < l.max && <button type="button" onClick={() => { setPicked(id, l.pid, l.max); savedToast() }} className="h-9 rounded-lg px-2 text-[13px] font-medium text-brand hover:bg-canvas">{L('Всё', 'Бәрі', 'All')}</button>}
                            <QtyInput value={l.got} onChange={v => setPicked(id, l.pid, v)} label={`${L('Собрано', 'Жиналды', 'Picked')}: ${SM.pname(x)}`} />
                          </span>
                        ) : l.got}
                      </td>
                      <td className={`${td} text-right tabular-nums text-muted`}>{left || <Icon name="check" size={18} stroke={2.4} className="ml-auto text-[#16803C]" />}</td>
                    </>}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
        <div className="flex flex-col gap-4">
          {st === 'wait' && (
            <Card title={L('Ждём товар', 'Тауар күтілуде', 'Waiting for goods')}>
              {awaited(o).map(({ f, po }) => (
                <div key={f} className="border-b border-line py-2.5 text-[14px] last:border-b-0">
                  <Link to={po ? `/admin/receiving/${po.id}` : `/admin/supply/new/${f}`} className="font-medium hover:text-brand">{SM.nm(facOf(f).name)}</Link>
                  <span className="block text-[13px] text-muted">{po?.eta ? at(po.eta) : po ? L('завод ещё не подтвердил', 'зауыт әлі растамады', 'not confirmed by the factory yet') : L('заказ на завод ещё не отправлен', 'зауытқа тапсырыс жіберілмеген', 'factory order not sent yet')}</span>
                </div>
              ))}
            </Card>
          )}
          <Card title={client}>
            <Info k={L('Заказ', 'Тапсырыс', 'Order')}><Link to={`/admin/orders/${id}`} className="text-brand hover:underline">{id}</Link></Info>
            <Info k={L('Склад', 'Қойма', 'Warehouse')}>{whName(whOf(o))}</Info>
            <Info k={L('Адрес', 'Мекенжай', 'Address')}>{streetOf(to)}</Info>
            <Info k={L('Район', 'Аудан', 'District')}>{dirLabel('districts', orderArea(o))}</Info>
            <Info k={L('Комментарий', 'Түсініктеме', 'Note')}>{o.note}</Info>
            {p && <Info k={L('Сборщик', 'Жинаушы', 'Picker')}>{roleName(p.by)}</Info>}
            {p && <Info k={L('Начата', 'Басталды', 'Started')}>{SM.date(p.date)}, {p.start}</Info>}
            {van && <Info k={L('Машина', 'Көлік', 'Van')}>{van.plate}, {L('ячейка', 'ұяшық', 'cell')} {van.cell}</Info>}
            {p?.done && <Info k={L('Завершена', 'Аяқталды', 'Finished')}>{SM.date(p.date)}, {p.done}</Info>}
          </Card>
        </div>
      </div>
      {finishing && (
        <Dialog title={L('Собрано не всё', 'Бәрі жиналмады', 'Some goods are missing')} onClose={() => setFinishing(false)}
          footer={<><Btn onClick={() => setFinishing(false)}>{L('Продолжить сборку', 'Жинауды жалғастыру', 'Keep picking')}</Btn><Btn look="primary" onClick={done}>{L('Завершить', 'Аяқтау', 'Finish')}</Btn></>}>
          {lack.map(l => <Info key={l.pid} k={SM.pname(l.pid)}><span className="font-medium text-[#D92D20]">−{unitN(SM.prod(l.pid).unit, l.need - l.got)}</span></Info>)}
          <p className="mt-3 text-[14px] text-muted">{L('Этих товаров не будет в заказе. Сумма уменьшится, клиент получит уведомление.', 'Бұл тауарлар тапсырыста болмайды. Сома азаяды, клиентке хабарлама келеді.', 'These goods will be removed from the order. The total goes down and the client is notified.')}</p>
        </Dialog>
      )}
    </div>
  )
}
