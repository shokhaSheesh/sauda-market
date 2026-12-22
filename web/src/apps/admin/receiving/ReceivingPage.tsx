import { useRef, useState } from 'react'
import { Navigate, useParams } from 'react-router'
import { useSM, L } from '../../../sm/useSM'
import { whName } from '../../../sm/warehouses'
import { Dialog } from '../../../ui/Dialog'
import { Icon } from '../../../ui/Icon'
import { ProductThumb } from '../../../ui/ProductThumb'
import { toast } from '../../../ui/Toast'
import { unitN } from '../../shop/units'
import { canEdit } from '../access'
import { DateField } from '../ui/DateField'
import { ExcelBtn } from '../ui/Excel'
import { recvDoc } from '../exports'
import { Btn, Card, Info, PageHead, useBack } from '../ui/Page'
import { QtyInput, savedToast } from '../ui/QtyInput'
import { Scanner } from '../ui/Scanner'
import { TextField } from '../ui/TextField'
import { at, byName, confirmPO, diffOf, facOf, finishRecv, plate, poById, qtyOf, RECV, recvState, scan, setBad, setExp, setGot, signed, startRecv, whOfPO, type Line, type PO } from '../supply/supplyData'

const begin = (id: string) => { startRecv(id); toast(L('Приёмка начата', 'Қабылдау басталды', 'Receiving started')) }

/** /admin/receiving/:id — expected goods; after «Начать приёмку» each scan adds one pack, quantities can also be typed. */
export function ReceivingPage() {
  const SM = useSM()
  const { id = '' } = useParams()
  const back = useBack('/admin/receiving')
  const [last, setLast] = useState('')          // the product scanned last is highlighted
  const [badFor, setBadFor] = useState<Line | null>(null)
  const [finishing, setFinishing] = useState(false)
  const [asking, setAsking] = useState(false)
  const p = poById(id)
  if (!p) return <Navigate to="/admin/receiving" replace />
  const st = recvState(p), r = p.recv, work = st === 'work' && canEdit('receiving')
  const total = p.lines.reduce((t, l) => t + qtyOf(l), 0), got = p.lines.reduce((t, l) => t + (r?.got[l.pid] ?? 0), 0)

  const next = p.lines.find(l => diffOf(p, l) < 0)
  const read = (c: string): string => {
    const x = scan(p.id, c)
    setLast(x.pid ?? '')
    return x.ok ? '' : x.name ? `${x.name}: ${L('нет в этой поставке', 'бұл жеткізілімде жоқ', 'not in this delivery')}` : `${c}: ${L('товар не найден', 'тауар табылмады', 'product not found')}`
  }

  const th = 'px-2 pb-2 font-normal', td = 'px-2 py-3'
  return (
    <div className="flex flex-col gap-4 px-8 pb-10 pt-4">
      <PageHead pin onBack={back} title={`${L('Поставка', 'Жеткізілім', 'Delivery')} ${p.id}`} aside={<span className={`text-[15px] font-semibold ${RECV[st].cls}`}>{RECV[st].t()}</span>} sub={r ? `${SM.nm(facOf(p.f).name)} · ${L('принято', 'қабылданды', 'received')} ${SM.num(got)} ${L('из', '/', 'of')} ${SM.num(total)}` : SM.nm(facOf(p.f).name)}
        actions={<>
          <ExcelBtn doc={() => recvDoc(p)} />
          {st === 'wait' && canEdit('receiving') && <Btn look="primary" onClick={() => { if (p.truck) begin(p.id); else setAsking(true) }}>{L('Начать приёмку', 'Қабылдауды бастау', 'Start receiving')}</Btn>}
          {work && <Btn onClick={savedToast}>{L('Сохранить', 'Сақтау', 'Save')}</Btn>}
          {work && <Btn look="primary" disabled={!got} onClick={() => setFinishing(true)}>{L('Завершить приёмку', 'Қабылдауды аяқтау', 'Finish receiving')}</Btn>}
        </>} />
      <Card>
        <div className="flex gap-10 text-[14px]">
          {([[L('Склад', 'Қойма', 'Warehouse'), whName(whOfPO(p))], [L('Машина', 'Көлік', 'Truck'), p.truck ?? L('завод ещё не сообщил', 'зауыт әлі хабарламады', 'not known yet')], [L('Ожидается', 'Күтіледі', 'Expected'), p.eta ? at(p.eta) : '—'],
            ...(r ? [[L('Начата', 'Басталды', 'Started'), `${SM.date(p.recvDate)}, ${r.start}`]] : []), ...(r?.done ? [[L('Завершена', 'Аяқталды', 'Finished'), r.done]] : []),
            ...(r ? [[L('Принимает', 'Қабылдаушы', 'Received by'), byName(r.by)]] : [])] as [string, string][]).map(([k, v]) => <span key={k}><span className="block text-[13px] text-muted">{k}</span>{v}</span>)}
        </div>
      </Card>
      {work && <Scanner paused={!!badFor || finishing} demo={next && SM.prod(next.pid).barcode} onRead={read} />}
      <Card>
        <table className="w-full text-[14px]">
          <thead>
            <tr className="border-b border-line text-left text-[13px] text-muted">
              <th className={`${th} pl-0`} colSpan={2}>{L('Товар', 'Тауар', 'Product')}</th>
              <th className={th}>{L('Ячейка', 'Ұяшық', 'Cell')}</th>
              <th className={`${th} text-right`}>{L('Заказано', 'Тапсырылды', 'Ordered')}</th>
              {r && <><th className={`${th} text-right`}>{L('Принято', 'Қабылданды', 'Received')}</th><th className={`${th} text-right`}>{L('Разница', 'Айырма', 'Difference')}</th><th className={`${th} text-right`}>{L('Брак', 'Ақау', 'Damaged')}</th><th className={th}>{L('Годен до', 'Жарамды', 'Best before')}</th></>}
            </tr>
          </thead>
          <tbody>
            {p.lines.map(l => {
              const x = SM.prod(l.pid), n = r?.got[l.pid] ?? 0, bad = r?.bad[l.pid] ?? 0, d = diffOf(p, l)
              const text = !r ? '' : d === 0 ? (st === 'done' ? '0' : <Icon name="check" size={18} stroke={2.4} className="ml-auto text-[#16803C]" />) : signed(d)
              return (
                <tr key={l.pid} className={`border-b border-line transition-colors last:border-b-0 ${work && last === l.pid ? 'bg-brand-050' : ''}`}>
                  <td className="w-[68px] py-3"><ProductThumb p={x} /></td>
                  <td className={td}>{SM.pname(x)}<span className="block text-[13px] text-muted">{x.barcode}</span></td>
                  <td className={`${td} whitespace-nowrap`}>{SM.cellOf(l.pid, whOfPO(p)) || '—'}</td>
                  <td className={`${td} whitespace-nowrap text-right tabular-nums`}>{unitN(x.unit, qtyOf(l))}</td>
                  {r && <>
                    <td className={`${td} text-right tabular-nums`}>
                      {work ? (
                        <span className="inline-flex items-center gap-1">
                          {n === 0 && <button type="button" onClick={() => { setGot(p.id, l.pid, qtyOf(l)); savedToast() }} className="h-9 rounded-lg px-2 text-[13px] font-medium text-brand hover:bg-canvas">{L('Всё', 'Бәрі', 'All')}</button>}
                          <QtyInput value={n} onChange={v => setGot(p.id, l.pid, v)} label={`${L('Принято', 'Қабылданды', 'Received')}: ${SM.pname(x)}`} />
                        </span>
                      ) : n}
                    </td>
                    <td className={`${td} whitespace-nowrap text-right font-medium tabular-nums ${d > 0 || (d < 0 && st === 'done') ? 'text-[#D92D20]' : 'text-muted'}`}>{text}</td>
                    <td className={`${td} text-right tabular-nums`}>
                      {work ? <button type="button" disabled={!n} onClick={() => setBadFor(l)} className={`h-9 rounded-lg px-2 font-medium enabled:hover:bg-canvas disabled:cursor-default disabled:opacity-40 ${bad ? 'text-[#D92D20]' : 'text-brand'}`}>{bad || L('Указать', 'Көрсету', 'Add')}</button>
                        : <span className="inline-flex items-center gap-2">{r.photo[l.pid] && <img src={r.photo[l.pid]} alt={L('Фото брака', 'Ақау фотосы', 'Photo of the damage')} className="size-10 rounded-lg object-cover" />}<span className={bad ? 'font-medium text-[#D92D20]' : ''}>{bad}</span></span>}
                    </td>
                    <td className={td}>
                      {work ? <DateField name={`${L('Годен до', 'Жарамды', 'Best before')}: ${SM.pname(x)}`} value={r.exp[l.pid] ?? ''} min={SM.TODAY} onChange={v => { setExp(p.id, l.pid, v); savedToast() }} />
                        : r.exp[l.pid] ? <span className="whitespace-nowrap">{SM.date(r.exp[l.pid], true)}</span> : <span className="text-muted">—</span>}
                    </td>
                  </>}
                </tr>
              )
            })}
          </tbody>
        </table>
      </Card>
      {asking && <TruckDialog p={p} onClose={() => setAsking(false)} />}
      {badFor && <DamageDialog p={p} l={badFor} onClose={() => setBadFor(null)} />}
      {finishing && <FinishDialog p={p} onClose={() => setFinishing(false)} />}
    </div>
  )
}

/** The factory hasn't told the plate: the storekeeper writes it down from the truck at the gate. */
function TruckDialog({ p, onClose }: { p: PO; onClose: () => void }) {
  const [truck, setTruck] = useState('')
  const ok = truck.trim().length > 4
  const go = () => { if (ok) { confirmPO(p.id, truck.trim()); begin(p.id); onClose() } }
  return (
    <Dialog title={L('Какая машина приехала?', 'Қандай көлік келді?', 'Which truck has come?')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" disabled={!ok} onClick={go}>{L('Начать приёмку', 'Қабылдауды бастау', 'Start receiving')}</Btn></>}>
      <TextField autoFocus label={L('Номер машины', 'Көлік нөмірі', 'Truck plate')} value={truck} onChange={v => setTruck(plate(v))} onEnter={go} placeholder="000 AAA 02" />
    </Dialog>
  )
}

/** Smaller copy of the photo, so it fits the browser's storage. */
async function shrink(f: File): Promise<string> {
  const img = await createImageBitmap(f), k = Math.min(1, 480 / Math.max(img.width, img.height))
  const c = document.createElement('canvas')
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k)
  c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', .7)
}

function DamageDialog({ p, l, onClose }: { p: PO; l: Line; onClose: () => void }) {
  const SM = useSM()
  const max = p.recv!.got[l.pid] ?? 0, x = SM.prod(l.pid)
  const [n, setN] = useState(p.recv!.bad[l.pid] ?? 0)
  const [photo, setPhoto] = useState(p.recv!.photo[l.pid] ?? '')
  const file = useRef<HTMLInputElement>(null)
  const put = (v: number) => setN(Math.max(0, Math.min(max, v)))
  const pick = (f?: File) => { if (f) shrink(f).then(setPhoto, () => toast(L('Не удалось открыть фото', 'Фото ашылмады', 'Couldn’t open the photo'), 'error')) }
  const save = () => { setBad(p.id, l.pid, n, photo); onClose(); savedToast() }
  const step = 'grid size-10 place-items-center rounded-lg text-[20px] leading-none hover:bg-canvas disabled:cursor-default disabled:opacity-30'
  return (
    <Dialog title={L('Брак', 'Ақау', 'Damaged goods')} onClose={onClose} footer={<><Btn onClick={onClose}>{L('Отмена', 'Болдырмау', 'Cancel')}</Btn><Btn look="primary" onClick={save}>{L('Сохранить', 'Сақтау', 'Save')}</Btn></>}>
      <p className="text-[15px]">{SM.pname(x)}<span className="block text-[13px] text-muted">{L('Принято', 'Қабылданды', 'Received')} {unitN(x.unit, max)}</span></p>
      <div className="mt-4 flex w-fit items-center rounded-[10px] border border-line focus-within:border-brand">
        <button type="button" className={step} disabled={!n} onClick={() => put(n - 1)} aria-label={L('Меньше', 'Азайту', 'Less')}>−</button>
        <input autoFocus inputMode="numeric" value={n} onChange={e => put(Number(e.target.value.replace(/\D/g, '')))} onFocus={e => e.target.select()} aria-label={L('Количество', 'Саны', 'Quantity')} className="w-16 text-center font-semibold tabular-nums outline-none" />
        <button type="button" className={step} disabled={n >= max} onClick={() => put(n + 1)} aria-label={L('Больше', 'Көбейту', 'More')}><Icon name="plus" size={16} /></button>
      </div>
      <input ref={file} type="file" accept="image/*" hidden onChange={e => { pick(e.target.files?.[0]); e.target.value = '' }} />
      <div className="mt-4 flex items-center gap-3">
        {photo && <img src={photo} alt={L('Фото брака', 'Ақау фотосы', 'Photo of the damage')} className="size-20 rounded-xl object-cover" />}
        <Btn onClick={() => file.current?.click()}><Icon name="camera" size={17} />{photo ? L('Заменить фото', 'Фотоны ауыстыру', 'Replace photo') : L('Добавить фото', 'Фото қосу', 'Add photo')}</Btn>
      </div>
    </Dialog>
  )
}

function FinishDialog({ p, onClose }: { p: PO; onClose: () => void }) {
  const SM = useSM()
  const r = p.recv!, diff = p.lines.filter(l => diffOf(p, l) !== 0), bad = p.lines.filter(l => r.bad[l.pid]), noDate = p.lines.filter(l => r.got[l.pid] && !r.exp[l.pid]).length
  const finish = () => { finishRecv(p.id); onClose(); toast(L('Приёмка завершена', 'Қабылдау аяқталды', 'Receiving finished')) }
  return (
    <Dialog title={L('Завершить приёмку?', 'Қабылдауды аяқтау керек пе?', 'Finish receiving?')} onClose={onClose}
      footer={<><Btn onClick={onClose}>{L('Продолжить приёмку', 'Қабылдауды жалғастыру', 'Keep receiving')}</Btn><Btn look="primary" onClick={finish}>{L('Завершить', 'Аяқтау', 'Finish')}</Btn></>}>
      {!diff.length && !bad.length && <p className="text-[15px]">{L('Всё сошлось с заказом.', 'Бәрі тапсырысқа сәйкес.', 'Everything matches the order.')}</p>}
      {diff.length > 0 && <><b className="text-[14px] font-semibold">{L('Расхождения', 'Айырмашылықтар', 'Differences')}</b>{diff.map(l => <Info key={l.pid} k={SM.pname(l.pid)}><span className="font-medium text-[#D92D20]">{signed(diffOf(p, l))}</span></Info>)}</>}
      {bad.length > 0 && <><b className="mt-3 block text-[14px] font-semibold">{L('Брак', 'Ақау', 'Damaged goods')}</b>{bad.map(l => <Info key={l.pid} k={SM.pname(l.pid)}>{r.bad[l.pid]}</Info>)}</>}
      {noDate > 0 && <p className="mt-3 text-[14px] text-[#A35A00]">{L('Не указан срок годности, товаров:', 'Жарамдылық мерзімі көрсетілмеген тауарлар:', 'Items without a best-before date:')} {noDate}</p>}
    </Dialog>
  )
}
