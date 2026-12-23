import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dayTitle, monthTitle } from '../../../ui/MonthCalendar'
import { addYm } from '../finance/settleData'

/* The period of «Обзор»: a day, a month, a year, all time or chosen dates. Kept in the address: ?by=day&at=2026-12-16, ?by=custom&from=…&to=… */
export type By = 'day' | 'month' | 'year' | 'all' | 'custom'
export const BYS: { id: By; t: () => string }[] = [
  { id: 'day', t: () => L('День', 'Күн', 'Day') },
  { id: 'month', t: () => L('Месяц', 'Ай', 'Month') },
  { id: 'year', t: () => L('Год', 'Жыл', 'Year') },
  { id: 'all', t: () => L('Всё время', 'Барлық уақыт', 'All time') },
  { id: 'custom', t: () => L('Период', 'Кезең', 'Period') },
]
export type Span = { from: string; to: string }
/** `at`: the chosen day, month or year. `prev`: what it is compared with. */
export type Period = Span & { by: By; at: string; title: string; prev: Span | null }

const pad = (n: number) => String(n).padStart(2, '0')
export const monthEnd = (ym: string): string => SM.addDays(addYm(ym, 1) + '-01', -1)
const cut = (iso: string): string => (iso > SM.TODAY ? SM.TODAY : iso)
/** The same day in another month, or its last day. */
const dayIn = (ym: string, day: string): string => { const e = monthEnd(ym); return e.slice(8) < day ? e : `${ym}-${day}` }

/** «1–16 ноя», «28 ноя – 4 дек»; the year is added when it isn't this one. */
export function spanText({ from, to }: Span): string {
  const year = from.slice(0, 4) !== SM.TODAY.slice(0, 4) || to.slice(0, 4) !== SM.TODAY.slice(0, 4)
  if (from === to) return SM.date(from, year)
  if (from.slice(0, 7) !== to.slice(0, 7)) return `${SM.date(from, year && from.slice(0, 4) !== to.slice(0, 4))} – ${SM.date(to, year)}`
  const a = +from.slice(8), b = +to.slice(8)
  return L(`${a}–${SM.date(to, year)}`, `${a}–${SM.date(to, year)}`, `${SM.date(from)}–${b}${year ? ` ${to.slice(0, 4)}` : ''}`)
}

const OK: Record<string, RegExp> = { day: /^\d{4}-\d\d-\d\d$/, month: /^\d{4}-\d\d$/, year: /^\d{4}$/ }
/** Reads the period from the address; nothing chosen = the current month, a unit without a value = the current one. `first`: the first delivery. */
export function periodOf(get: (k: string) => string, first: string): Period {
  const p = read(get, first)
  // days before the first delivery are nothing to compare with
  return p.prev && p.prev.from < first ? { ...p, prev: null } : p
}
function read(get: (k: string) => string, first: string): Period {
  const by = BYS.find(b => b.id === get('by'))?.id ?? 'month', today: string = SM.TODAY
  if (by === 'all') return { by, at: '', from: first, to: today, title: L('Всё время', 'Барлық уақыт', 'All time'), prev: null }
  if (by === 'custom') {
    const good = OK.day.test(get('from')) && OK.day.test(get('to')) && get('from') <= get('to')
    const from = good ? cut(get('from')) : SM.addDays(today, -6), to = good ? cut(get('to')) : today, n = SM.daysBetween(from, to)
    return { by, at: '', from, to, title: spanText({ from, to }), prev: { from: SM.addDays(from, -n - 1), to: SM.addDays(from, -1) } }
  }
  const now = { day: today, month: today.slice(0, 7), year: today.slice(0, 4) }[by], at = OK[by].test(get('at')) && get('at') <= now && get('at') >= first.slice(0, now.length) ? get('at') : now
  if (by === 'day') { const y = SM.addDays(at, -1); return { by, at, from: at, to: at, title: SM.date(at, true), prev: { from: y, to: y } } }
  if (by === 'month') {
    const p = addYm(at, -1), to = at === now ? today : monthEnd(at)
    return { by, at, from: `${at}-01`, to, title: monthTitle(at), prev: { from: `${p}-01`, to: at === now ? dayIn(p, today.slice(8)) : monthEnd(p) } }
  }
  const p = String(+at - 1)
  return { by, at, from: `${at}-01-01`, to: at === now ? today : `${at}-12-31`, title: at, prev: { from: `${p}-01-01`, to: at === now ? dayIn(`${p}-${today.slice(5, 7)}`, today.slice(8)) : `${p}-12-31` } }
}

/** The day, month or year next to the chosen one; '' = there is nothing there. */
export function stepAt(p: Period, n: number, first: string): string {
  const len = { day: 10, month: 7, year: 4, all: 0, custom: 0 }[p.by]
  if (!len) return ''
  const at: string = p.by === 'day' ? SM.addDays(p.at, n) : p.by === 'month' ? addYm(p.at, n) : String(+p.at + n)
  return at < first.slice(0, len) || at > SM.TODAY.slice(0, len) ? '' : at
}

/** Bars of the chart: 'day' | 'month' | 'year'. A single day is shown with the six days before it. */
export type Unit = 'day' | 'month' | 'year'
export const barTitle = (unit: Unit, key: string): string => (unit === 'day' ? dayTitle(key) : unit === 'month' ? monthTitle(key) : key)
export function barsOf(p: Period, first: string): { unit: Unit; keys: string[] } {
  const from = p.by === 'day' ? SM.addDays(p.at, -6) : p.by === 'year' && p.from < first ? first.slice(0, 7) + '-01' : p.from
  const days = SM.daysBetween(from, p.to) + 1
  if (p.by !== 'all' && p.by !== 'year' && days <= 31) return { unit: 'day', keys: Array.from({ length: days }, (_, i) => SM.addDays(from, i)) }
  const a = from.slice(0, 7), b = p.to.slice(0, 7), n = (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + +b.slice(5) - +a.slice(5) + 1
  if (n <= 24) return { unit: 'month', keys: Array.from({ length: n }, (_, i) => addYm(a, i)) }
  return { unit: 'year', keys: Array.from({ length: +b.slice(0, 4) - +a.slice(0, 4) + 1 }, (_, i) => String(+a.slice(0, 4) + i)) }
}
export const monthsOf = (year: string): string[] => Array.from({ length: 12 }, (_, i) => `${year}-${pad(i + 1)}`)
