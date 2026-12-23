import { useEffect, useRef, useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { dirOptions } from '../../sm/directories'
import { Button } from '../../ui/Button'
import { Icon } from '../../ui/Icon'
import { NumInput } from '../../ui/NumInput'
import { ProductThumb } from '../../ui/ProductThumb'
import { Qr } from '../../ui/Brand'
import { Select } from '../../ui/Select'
import { Sheet } from '../../ui/Sheet'
import { beep } from '../../ui/beep'
import { ScreenHeader } from '../shop/ScreenHeader'
import { unitN } from '../shop/units'
import { collects, countOf, draftOf, finishDelivery, isMine, returnAll, returnSum, saveDraft, type Draft, type Ret } from './courierData'
import { ItemSearch, NotFound, ReturnBox, SEARCH_FROM, useItemSearch } from './DeliveryItems'
import { payOn } from '../../sm/settings'
import { support } from './role'

type Step = 'goods' | 'sign' | 'pay'

/** /agent/courier/:id/handover: goods check with returns → client's signature → payment (only when it is taken at the door). */
export function Handover({ id, onBack, onDone }: { id: string; onBack: () => void; onDone: () => void }) {
  const SM = useSM()
  const o = SM.order(id)
  const [d, setD] = useState<Draft>(() => draftOf(id))
  const [step, setStep] = useState<Step>('goods')
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => { top.current?.scrollIntoView() }, [step])

  if (!o || !isMine(o) || o.status !== 'shipping') return (
    <div className="flex flex-col bg-canvas">
      <ScreenHeader title={L('Передача заказа', 'Тапсырысты беру', 'Hand-over')} onBack={onBack} />
      <p className="px-8 pt-16 text-center text-sm text-muted">{L('Этот заказ уже передан или его нет в машине', 'Бұл тапсырыс берілген немесе көлікте жоқ', 'This order is already handed over or not in the van')}</p>
    </div>
  )

  const update = (n: Draft) => { setD(n); saveDraft(id, n) }
  const back = returnSum(o, d)
  const due = Math.max(0, SM.toPay(o) - back)
  const steps: Step[] = collects(o) && due > 0 ? ['goods', 'sign', 'pay'] : ['goods', 'sign']
  const at = steps.indexOf(step)
  const names: Record<Step, string> = { goods: L('Проверка товара', 'Тауарды тексеру', 'Goods check'), sign: L('Подпись клиента', 'Клиенттің қолы', 'Client’s signature'), pay: L('Оплата', 'Төлем', 'Payment') }
  const finish = (how?: string) => { finishDelivery(o, d, how); beep(); onDone() }

  return (
    <div className="flex flex-col bg-canvas">
      <div ref={top} />
      <ScreenHeader title={names[step]} onBack={() => (at > 0 ? setStep(steps[at - 1]) : onBack())}
        right={<span className="pr-2 text-[13px] text-muted">{at + 1}/{steps.length}</span>} />
      {step === 'goods' && <Goods o={o} d={d} back={back} onChange={ret => update({ ret, sig: undefined })} onNext={() => setStep('sign')} />}
      {step === 'sign' && <Sign o={o} d={d} back={back} last={steps.length === 2} onSign={sig => update({ ...d, sig })} onNext={() => (steps.length === 2 ? finish() : setStep('pay'))} />}
      {step === 'pay' && <Pay o={o} due={due} back={back} onFinish={finish} />}
    </div>
  )
}

const Pinned = ({ children }: { children: React.ReactNode }) => <div className="sticky bottom-0 bg-canvas/95 px-4 pb-7 pt-3 backdrop-blur">{children}</div>

/* ---- 1. goods ---- */
function Goods({ o, d, back, onChange, onNext }: { o: any; d: Draft; back: number; onChange: (r: Draft['ret']) => void; onNext: () => void }) {
  const SM = useSM()
  const reasons = dirOptions('returnReasons').length
  // which return is open in the sheet: the product and its line (at = its number of lines when adding)
  const [edit, setEdit] = useState<{ i: any; at: number } | null>(null)
  const refused = returnAll(o, d)
  const { q, setQ, found } = useItemSearch(o.items.map((i: any) => ({ i, ret: i.gift ? undefined : d.ret[i.pid] })))
  const save = (pid: string, r: Ret | null) => {
    const list = [...(d.ret[pid] ?? [])]
    if (r) list[edit!.at] = r; else list.splice(edit!.at, 1)
    const ret = { ...d.ret, [pid]: list }
    if (!list.length) delete ret[pid]
    onChange(ret); setEdit(null)
  }
  return (
    <>
      <div className="flex-1 pb-6">
        {o.items.length >= SEARCH_FROM && <ItemSearch value={q} onChange={setQ} />}
        {!found.length && <NotFound />}
        <div className="mx-4 mt-3 divide-y divide-line rounded-2xl bg-white px-4">
          {found.map(({ i, ret }) => {
            const p = SM.prod(i.pid)
            return (
              <div key={i.pid + (i.gift ? 'g' : '')}>
              <div className="flex items-center gap-3 py-3">
                <ProductThumb p={p} />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-[14px] leading-snug">{SM.pname(p)}</span>
                  <b className="block text-[14px] font-semibold">{unitN(p.unit, i.qty)}{i.gift && <span className="font-normal text-[#16A34A]"> · {L('подарок', 'сыйлық', 'gift')}</span>}</b>
                </span>
                {!i.gift && !ret && <button type="button" onClick={() => setEdit({ i, at: 0 })} className="h-9 shrink-0 rounded-lg px-2 text-[14px] font-medium text-brand hover:bg-canvas">{L('Возврат', 'Қайтару', 'Return')}</button>}
              </div>
              {ret && <ReturnBox i={i} ret={ret} onEdit={at => setEdit({ i, at })} onAdd={countOf(ret) < i.qty && ret.length < reasons ? () => setEdit({ i, at: ret.length }) : undefined} />}
              </div>
            )
          })}
        </div>
        {back > 0 && !refused && <div className="mx-4 mt-3 flex justify-between rounded-2xl bg-white px-4 py-3.5 text-[15px]"><span className="text-muted">{L('Клиент принимает на', 'Клиент қабылдайды', 'The client accepts')}</span><b className="font-semibold">{SM.money(o.total - back)}</b></div>}
        {refused && (
          <div className="mx-4 mt-3 rounded-2xl bg-white p-4 text-[14px]">
            {L('Клиент отказался от всего заказа. Позвоните в поддержку.', 'Клиент бүкіл тапсырыстан бас тартты. Қолдауға қоңырау шалыңыз.', 'The client refused the whole order. Call support.')}
            <a href={`tel:${support().replace(/[^+\d]/g, '')}`} className="mt-1.5 flex items-center gap-1.5 font-medium text-brand"><Icon name="phone" size={16} />{support()}</a>
          </div>
        )}
      </div>
      <Pinned><Button disabled={refused} onClick={onNext}>{back ? L('Продолжить', 'Жалғастыру', 'Continue') : L('Всё на месте', 'Бәрі орнында', 'Everything is here')}</Button></Pinned>
      {edit && <ReturnSheet item={edit.i} cur={d.ret[edit.i.pid]?.[edit.at]} others={(d.ret[edit.i.pid] ?? []).filter((_, k) => k !== edit.at)} onSave={r => save(edit.i.pid, r)} onClose={() => setEdit(null)} />}
    </>
  )
}

function ReturnSheet({ item, cur, others, onSave, onClose }: { item: any; cur?: Ret; others: Ret[]; onSave: (r: Ret | null) => void; onClose: () => void }) {
  const SM = useSM()
  const p = SM.prod(item.pid)
  const [n, setN] = useState(cur?.n ?? 1)
  const [why, setWhy] = useState(cur?.why ?? '')
  const max = item.qty - countOf(others) // the rest is already returned for other reasons
  const options = dirOptions('returnReasons', cur?.why).filter(([id]) => !others.some(r => r.why === id))
  const set = (v: number) => setN(Math.min(max, Math.max(0, v || 0)))
  const step = 'grid size-12 place-items-center rounded-xl bg-canvas hover:bg-line disabled:opacity-40'
  return (
    <Sheet title={L('Возврат', 'Қайтару', 'Return')} onClose={onClose}
      footer={<>
        <Button disabled={!n || !why} onClick={() => onSave({ n, why })}>{L('Сохранить', 'Сақтау', 'Save')}</Button>
        {cur && <button type="button" onClick={() => onSave(null)} className="mt-1 h-10 w-full text-[15px] font-medium text-[#DC2626]">{L('Убрать возврат', 'Қайтаруды алып тастау', 'Remove the return')}</button>}
      </>}>
      <p className="text-[15px] leading-snug">{SM.pname(p)}</p>
      <div className="my-4 flex items-center justify-center gap-3">
        <button type="button" aria-label="−" disabled={n <= 1} onClick={() => set(n - 1)} className={step}><Icon name="minus" size={20} /></button>
        <input inputMode="numeric" aria-label={L('Количество', 'Саны', 'Quantity')} value={n || ''} onChange={e => set(Number(e.target.value.replace(/\D/g, '')))}
          className="h-12 w-24 rounded-xl border border-line text-center text-[20px] font-semibold tabular-nums outline-none focus:border-brand" />
        <button type="button" aria-label="+" disabled={n >= max} onClick={() => set(n + 1)} className={step}><Icon name="plus" size={20} /></button>
      </div>
      <p className="-mt-2 mb-4 text-center text-[13px] text-muted">{others.length ? L('осталось', 'қалды', 'left') : L('в заказе', 'тапсырыста', 'ordered')} {unitN(p.unit, max)}</p>
      <Select label={L('Причина', 'Себебі', 'Reason')} value={why} options={options} onPick={setWhy} />
    </Sheet>
  )
}

/* ---- 2. signature ---- */
function Sign({ o, d, back, last, onSign, onNext }: { o: any; d: Draft; back: number; last: boolean; onSign: (sig?: string) => void; onNext: () => void }) {
  const SM = useSM()
  const cv = useRef<HTMLCanvasElement>(null)
  const pen = useRef<{ x: number; y: number } | null>(null)
  const drawn = useRef(d.sig ? 999 : 0)
  // coming back to this step shows the signature already given
  useEffect(() => {
    if (!d.sig) return
    const img = new Image()
    img.onload = () => cv.current?.getContext('2d')?.drawImage(img, 0, 0)
    img.src = d.sig
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const pos = (e: React.PointerEvent) => {
    const c = cv.current!, b = c.getBoundingClientRect()
    return { x: (e.clientX - b.left) * c.width / b.width, y: (e.clientY - b.top) * c.height / b.height }
  }
  const move = (e: React.PointerEvent) => {
    if (!pen.current) return
    const g = cv.current!.getContext('2d')!, a = pen.current, p = pos(e)
    g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1A1B1F'
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(p.x, p.y); g.stroke()
    drawn.current += Math.hypot(p.x - a.x, p.y - a.y)
    pen.current = { ...p }
  }
  const end = () => {
    if (!pen.current) return
    pen.current = null
    if (drawn.current > 120) onSign(cv.current!.toDataURL('image/png')) // a dot or a stray touch is not a signature
  }
  const clear = () => { cv.current!.getContext('2d')!.clearRect(0, 0, 600, 400); drawn.current = 0; onSign(undefined) }
  const sh = SM.shop(o.shop)
  return (
    <>
      <div className="flex-1 pb-6">
        <div className="mx-4 mt-3 divide-y divide-line rounded-2xl bg-white px-4 py-1 text-[14px]">
          {([[L('Клиент', 'Клиент', 'Client'), SM.nm(sh.name)], [L('Накладная', 'Жүкқұжат', 'Waybill'), o.erpNo || o.id],
            [L('Принято на сумму', 'Қабылданған сома', 'Accepted total'), SM.money(o.total - back)],
            ...(back ? [[L('Возврат', 'Қайтару', 'Return'), SM.money(back)]] : [])] as [string, string][]).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 py-2.5"><span className="shrink-0 text-muted">{k}</span><b className="truncate font-medium">{v}</b></div>
          ))}
        </div>
        <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
          <div className="mb-2 flex h-6 items-center justify-between text-[14px]">
            <span className="text-muted">{L('Распишитесь пальцем', 'Саусақпен қол қойыңыз', 'Sign with your finger')}</span>
            {d.sig && <button type="button" onClick={clear} className="font-medium text-brand">{L('Очистить', 'Тазалау', 'Clear')}</button>}
          </div>
          <canvas ref={cv} width={600} height={400} aria-label={L('Поле для подписи', 'Қол қою өрісі', 'Signature field')}
            className="block aspect-[3/2] w-full cursor-crosshair touch-none rounded-xl border border-line"
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); pen.current = { ...pos(e) } }}
            onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
        </div>
      </div>
      <Pinned><Button disabled={!d.sig} onClick={onNext}>{last ? L('Завершить доставку', 'Жеткізуді аяқтау', 'Complete the delivery') : L('К оплате', 'Төлемге', 'To payment')}</Button></Pinned>
    </>
  )
}

/* ---- 3. payment ---- */
const PAY_ICON: Record<string, string> = { now: 'cash', card: 'card', qr: 'qr' }

function Pay({ o, due, back, onFinish }: { o: any; due: number; back: number; onFinish: (how: string) => void }) {
  const SM = useSM()
  const [how, setHow] = useState<string>(o.pay)
  const [given, setGiven] = useState('')
  const [qrPaid, setQrPaid] = useState(false)
  // demo: the Kaspi payment arrives a few seconds after the QR is shown
  useEffect(() => {
    setQrPaid(false)
    if (how !== 'qr') return
    const t = window.setTimeout(() => { setQrPaid(true); beep() }, 5000)
    return () => clearTimeout(t)
  }, [how])
  const change = given ? Number(given) - due : 0
  const ok = how === 'qr' ? qrPaid : how === 'now' ? change >= 0 : true
  return (
    <>
      <div className="flex-1 pb-6">
        <div className="px-4 pb-1 pt-5 text-center">
          <span className="block text-[14px] text-muted">{L('К оплате', 'Төлеуге', 'To pay')}</span>
          <b className="block text-[32px] font-bold leading-tight tracking-[-0.8px]">{SM.money(due)}</b>
          {back > 0 && <span className="text-[13px] text-muted">{L('с учётом возврата', 'қайтаруды ескергенде', 'after the return')} −{SM.money(back)}</span>}
        </div>
        <div role="radiogroup" className="mx-4 mt-3 divide-y divide-line rounded-2xl bg-white px-4">
          {(SM.ONDELIV as string[]).filter(k => payOn(k) || k === o.pay).map(k => (
            <button key={k} type="button" role="radio" aria-checked={how === k} onClick={() => setHow(k)} className="flex h-[54px] w-full items-center gap-3 text-left text-[15px] font-medium">
              <Icon name={PAY_ICON[k]} size={20} className="text-muted" />
              <span className="flex-1">{SM.tx(SM.D.pays[k])}</span>
              <span className={`size-[22px] rounded-full border-2 ${how === k ? 'border-[7px] border-brand' : 'border-line'}`} />
            </button>
          ))}
        </div>
        {how === 'now' && (
          <div className="mx-4 mt-3 rounded-2xl bg-white p-4">
            <label className="block rounded-xl border border-line px-3.5 py-2.5 focus-within:border-brand">
              <small className="block text-xs text-muted">{L('Сколько дал клиент', 'Клиент қанша берді', 'Cash given')}</small>
              <NumInput value={given} placeholder={SM.num(due)} onChange={setGiven}
                className="w-full bg-transparent text-[17px] font-medium outline-none placeholder:text-[#C4C6CC]" />
            </label>
            {change !== 0 && (
              <div className="mt-3 flex justify-between text-[15px]">
                <span className="text-muted">{change > 0 ? L('Сдача', 'Қайтарым', 'Change') : L('Не хватает', 'Жетпейді', 'Short by')}</span>
                <b className={`font-semibold ${change < 0 ? 'text-[#DC2626]' : ''}`}>{SM.money(Math.abs(change))}</b>
              </div>
            )}
          </div>
        )}
        {how === 'qr' && (
          <div className="mx-4 mt-3 flex flex-col items-center rounded-2xl bg-white p-4">
            <span className={`size-[190px] transition-opacity ${qrPaid ? 'opacity-20' : ''}`}><Qr seed={`kaspi-${o.id}-${due}`} size={190} /></span>
            <span className={`mt-3 text-[14px] font-medium ${qrPaid ? 'text-[#16A34A]' : 'text-muted'}`}>{qrPaid ? L('Оплата получена', 'Төлем алынды', 'Payment received') : L('Ждём оплату…', 'Төлемді күтудеміз…', 'Waiting for the payment…')}</span>
          </div>
        )}
        {how === 'card' && <p className="px-4 pt-3 text-center text-[13px] text-muted">{L('Проведите оплату на терминале', 'Төлемді терминалда өткізіңіз', 'Take the payment on the terminal')}</p>}
      </div>
      <Pinned><Button disabled={!ok} onClick={() => onFinish(how)}>{how === 'qr' ? L('Завершить доставку', 'Жеткізуді аяқтау', 'Complete the delivery') : L('Деньги получены', 'Ақша алынды', 'Payment taken')}</Button></Pinned>
    </>
  )
}
