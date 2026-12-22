import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { cashIns, cashShift, pastDays, type CashDay } from '../../agent/courierData'
import { adminRole } from '../access'
import { couriers, type Courier } from '../delivery/deliveryData'

export type CashState = 'wait' | 'hand' | 'ok' | 'none'
export const CASH: Record<CashState, { t: () => string; cls: string }> = {
  wait: { t: () => L('Ждёт приёма', 'Қабылдауды күтуде', 'Waiting to be accepted'), cls: 'text-[#A35A00]' },
  hand: { t: () => L('На руках', 'Қолында', 'On hand'), cls: 'text-brand' },
  ok: { t: () => L('Сдано', 'Тапсырылды', 'Handed in'), cls: 'text-[#16803C]' },
  none: { t: () => L('Наличных нет', 'Қолма-қол ақша жоқ', 'No cash'), cls: 'text-muted' },
}
export type CashRow = { c: Courier; k: ReturnType<typeof cashShift>; st: CashState }
export const cashOf = (c: Courier): CashRow => { const k = cashShift(c.id); return { c, k, st: k.waiting ? 'wait' : k.hand > 0 ? 'hand' : k.accepted.length ? 'ok' : 'none' } }
/** Couriers with money today; those waiting for the cashier first. */
export const cashRows = (): CashRow[] => couriers().map(cashOf).filter(r => r.k.total || r.k.given.length || !r.c.off).sort((a, b) => 'wait hand ok none'.indexOf(a.st) - 'wait hand ok none'.indexOf(b.st))

/** The cashier counted the money. A difference needs a comment; missing money stays with the courier. */
export function acceptCash(id: string, fact: number, note: string) {
  const h = cashIns().find(x => x.id === id)
  if (!h || h.ok || (fact !== h.sum && !note.trim())) return
  SM.S.cashIn[id] = { ...h, ok: SM.now(), fact, note: note.trim(), who: adminRole() }
  SM.save()
}
export type PastRow = CashDay & { c: Courier }
export const past = (): PastRow[] => couriers().flatMap(c => pastDays(c.id).map(d => ({ ...d, c }))).sort((a, b) => b.date.localeCompare(a.date))
