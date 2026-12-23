import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Button } from '../../ui/Button'
import { Sheet } from '../../ui/Sheet'
import { EmptyState } from '../../ui/EmptyState'
import { toast } from '../../ui/Toast'
import { ScreenHeader } from './ScreenHeader'
import { conf } from '../../sm/settings'
import { paidOn } from '../../sm/invoices'

/** «счёт / счёта / счетов» */
export const invoicesWord = (n: number) => L(
  n % 10 === 1 && n % 100 !== 11 ? 'счёт' : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? 'счёта' : 'счетов',
  'шот', n === 1 ? 'invoice' : 'invoices')

/** /shop/debts — what the shop owes Sauda: total, deferral limit, open invoices (overdue first), paid ones.
 *  Pay one invoice or all of them via Kaspi; cashback can cover a part of a payment (SM.CB.cap). */
export function Debts({ onBack, onOrder }: { onBack: () => void; onOrder: (id: string) => void }) {
  const SM = useSM()
  const all = SM.debtsOf(SM.D.me.shop)
  const open = all.filter((d: any) => SM.debtLeft(d) > 0).sort((a: any, b: any) => a.due.localeCompare(b.due))
  const paid = all.filter((d: any) => SM.debtLeft(d) === 0).sort((a: any, b: any) => paidOn(b).localeCompare(paidOn(a)))
  const total = open.reduce((t: number, d: any) => t + SM.debtLeft(d), 0)
  const overdue = open.filter((d: any) => d.due < SM.TODAY)
  const overSum = overdue.reduce((t: number, d: any) => t + SM.debtLeft(d), 0)
  const lim = SM.shop(SM.D.me.shop).limit as number
  const used = SM.limitUsed(SM.D.me.shop) as number
  const [pay, setPay] = useState<any[] | null>(null)

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <ScreenHeader title={L('Долги', 'Қарыздар', 'Debts')} onBack={onBack} />

      {open.length === 0 && paid.length === 0 ? (
        <EmptyState className="bg-white" title={L('Долгов нет', 'Қарыз жоқ', 'No debts')} text={L('Здесь появятся счета с отсрочкой оплаты', 'Мұнда кейінге қалдырылған шоттар шығады', 'Invoices with deferred payment appear here')} />
      ) : <>
        {/* total + deferral limit */}
        <section className="mx-4 mt-3 rounded-2xl bg-white p-4">
          <span className="block text-[13px] text-muted">{L('К оплате', 'Төлеуге', 'To pay')}</span>
          <b className="block text-[28px] font-bold tracking-[-0.5px]">{SM.money(total)}</b>
          {overSum > 0 && <span className="mt-0.5 block text-[13px] font-medium text-[#D92D20]">{L('Просрочено', 'Мерзімі өтті', 'Overdue')} {SM.money(overSum)}</span>}
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-canvas">
            <div className={`h-full rounded-full ${used / lim > .8 ? 'bg-[#FF9500]' : 'bg-brand'}`} style={{ width: `${Math.min(100, (100 * used) / lim)}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-[12.5px] text-muted">
            <span>{L('Лимит отсрочки', 'Кейінге қалдыру лимиті', 'Deferral limit')} {SM.money(lim)}</span>
            <span>{L('свободно', 'бос', 'free')} {SM.money(Math.max(0, lim - used))}</span>
          </div>
        </section>

        {open.length > 0 && <>
          <h3 className="px-5 pb-2 pt-5 text-[17px] font-semibold">{L('Счета к оплате', 'Төлеуге шоттар', 'Open invoices')} · {open.length}</h3>
          <section className="mx-4 rounded-2xl bg-white px-4">
            {open.map((d: any) => <DebtRow key={d.id} d={d} onPay={() => setPay([d])} onOrder={() => onOrder(d.order)} />)}
          </section>
        </>}

        {paid.length > 0 && <>
          <h3 className="px-5 pb-2 pt-5 text-[17px] font-semibold">{L('Оплачено', 'Төленді', 'Paid')}</h3>
          <section className="mx-4 rounded-2xl bg-white px-4">
            {paid.map((d: any) => <DebtRow key={d.id} d={d} onOrder={() => onOrder(d.order)} />)}
          </section>
        </>}
        {open.length > 0 && conf().iik && <>
          <h3 className="px-5 pb-2 pt-5 text-[17px] font-semibold">{L('Реквизиты для перевода', 'Аударым деректемелері', 'Bank details')}</h3>
          <section className="mx-4 divide-y divide-line rounded-2xl bg-white px-4">
            {([[L('Получатель', 'Алушы', 'Payee'), SM.nm(conf().legal)], [L('БИН', 'БСН', 'BIN'), conf().bin], [L('ИИК', 'ЖСК', 'IBAN'), conf().iik], [L('Банк', 'Банк', 'Bank'), conf().bank], [L('БИК', 'БСК', 'BIC'), conf().bik]] as [string, string][]).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-3 text-[14px]"><span className="shrink-0 text-muted">{k}</span><b className="min-w-0 break-all text-right font-medium">{v}</b></div>
            ))}
          </section>
        </>}
        <div className="h-4" />

        {open.length > 0 && (
          <div className="sticky bottom-0 z-10 mt-auto border-t border-line bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
            <Button onClick={() => setPay(open)}>
              {open.length > 1 ? L('Оплатить всё', 'Барлығын төлеу', 'Pay all') : L('Оплатить', 'Төлеу', 'Pay')}<span className="font-normal opacity-80">·</span>{SM.money(total)}
            </Button>
          </div>
        )}
      </>}

      {pay && <PaySheet debts={pay} onClose={() => setPay(null)} />}
    </div>
  )
}

function DebtRow({ d, onPay, onOrder }: { d: any; onPay?: () => void; onOrder: () => void }) {
  const SM = useSM()
  const left = SM.debtLeft(d), done = left === 0
  const days = SM.daysBetween(SM.TODAY, d.due)
  const [txt, color] = done ? [`${L('Оплачено', 'Төленді', 'Paid')}${paidOn(d) ? ' ' + SM.date(paidOn(d)) : ''}`, '#1E9E4A']
    : days < 0 ? [L(`Просрочено ${-days} дн.`, `${-days} күн кешікті`, `${-days} d overdue`), '#D92D20']
    : days === 0 ? [L('Оплатить сегодня', 'Бүгін төлеу', 'Due today'), '#D97706']
    : [`${L('до', 'дейін', 'by')} ${SM.date(d.due)}`, days <= 3 ? '#D97706' : '#8A8D93']
  return (
    <button type="button" onClick={onPay || onOrder} disabled={!onPay && !SM.order(d.order)}
      className="flex w-full items-center gap-3 border-b border-line py-3.5 text-left last:border-b-0 disabled:cursor-default">
      <span className="size-2.5 shrink-0 rounded-full" style={{ background: color }} />
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[15px] font-medium">{L('Заказ', 'Тапсырыс', 'Order')} {d.order}</b>
        <span className="block text-[13px] font-medium" style={{ color }}>{txt}</span>
        {!done && left < d.amount && <span className="block text-[13px] text-muted">{L('Оплачено', 'Төленді', 'Paid')} {SM.money(d.amount - left)} {L('из', '/', 'of')} {SM.money(d.amount)}</span>}
      </span>
      <b className={`whitespace-nowrap text-[15px] font-semibold ${done ? 'text-muted' : ''}`}>{SM.money(done ? d.amount : left)}</b>
      {onPay && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A5A7AD" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 5 7 7-7 7" /></svg>}
    </button>
  )
}

/** Kaspi payment for one or several invoices. Cashback covers up to SM.CB.cap %, applied invoice by invoice. */
function PaySheet({ debts, onClose }: { debts: any[]; onClose: () => void }) {
  const SM = useSM()
  const [useCb, setUseCb] = useState(true)
  const sum = debts.reduce((t, d) => t + SM.debtLeft(d), 0)
  const cb = useCb ? SM.cbMax(sum) : 0
  const go = () => {
    let rest = cb
    debts.forEach(d => { const part = Math.min(rest, Math.floor(SM.debtLeft(d) * SM.CB.cap / 100)); rest -= part; SM.payDebt(d.id, 'kaspi', part) })
    toast(L('Оплачено в Kaspi — счёт закрыт', 'Kaspi-де төленді — шот жабылды', 'Paid in Kaspi, invoice closed'))
    onClose()
  }
  return (
    <Sheet title={debts.length > 1 ? L(`Оплата ${debts.length} ${invoicesWord(debts.length)}`, `${debts.length} шотты төлеу`, `Pay ${debts.length} invoices`) : `${L('Заказ', 'Тапсырыс', 'Order')} ${debts[0].order}`} onClose={onClose}
      footer={<Button onClick={go}>{L('Оплатить в Kaspi', 'Kaspi-де төлеу', 'Pay in Kaspi')}<span className="font-normal opacity-80">·</span>{SM.money(sum - cb)}</Button>}>
      <div className="pb-2 text-center">
        <b className="block text-[34px] font-bold tracking-[-0.8px]">{SM.money(sum - cb)}</b>
        {cb > 0 && <span className="block text-[13px] text-muted">{SM.money(sum)} − {L('кешбек', 'кешбэк', 'cashback')} <span className="text-[#1E9E4A]">{SM.money(cb)}</span></span>}
      </div>
      {SM.cbBal() > 0 && (
        <label className="mt-3 flex cursor-pointer items-center gap-3 rounded-2xl bg-canvas px-4 py-3">
          <span className="min-w-0 flex-1">
            <b className="block text-[15px] font-medium">{L('Списать кешбек', 'Кешбэкті жұмсау', 'Use cashback')}</b>
            <span className="block text-[12.5px] text-muted">{L('доступно', 'қолжетімді', 'available')} {SM.money(SM.cbBal())}</span>
          </span>
          <button type="button" role="switch" aria-checked={useCb} onClick={e => { e.preventDefault(); setUseCb(!useCb) }}
            className={`relative h-[28px] w-[46px] shrink-0 rounded-full transition-colors ${useCb ? 'bg-[#34C759]' : 'bg-line'}`}>
            <span className={`absolute top-0.5 size-6 rounded-full bg-white shadow transition-[left] ${useCb ? 'left-[20px]' : 'left-0.5'}`} />
          </button>
        </label>
      )}
      <div className="mt-2 flex items-center gap-3 rounded-2xl border border-line px-4 py-3">
        <span className="grid size-10 place-items-center rounded-xl bg-canvas text-[10.5px] font-extrabold text-[#F14635]">Kaspi</span>
        <span className="min-w-0 flex-1">
          <b className="block text-[15px] font-medium">Kaspi</b>
        </span>
      </div>
      <div className="h-3" />
    </Sheet>
  )
}
