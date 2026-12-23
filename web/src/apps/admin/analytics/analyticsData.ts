import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { districtOf } from '../../../sm/directories'
import { orderArea } from '../../shop/orderPoint'
import { allVisits, vState } from '../../agent/agentData'
import { allDelivered, dayOf } from '../finance/settleData'
import type { Bar } from '../overview/overviewData'
import { barsOf, type Period, type Span, type Unit } from '../overview/period'

/* Analytics. Everything is counted from the lines of delivered orders, by the day of delivery: the same sums as in «Обзор» and «Расчёты с заводами». Gifts are not sales. */
export type Line = { o: any; d: string; p: any; qty: number; sum: number; fee: number; agent: string; area: string }
export const allLines = (): Line[] => allDelivered().flatMap(o => {
  const d = dayOf(o), agent: string = SM.ownerOf(o.shop) ?? '', area = orderArea(o)
  return o.items.filter((i: any) => !i.gift).map((i: any): Line => ({ o, d, p: SM.prod(i.pid), qty: i.qty, sum: i.qty * i.price, fee: SM.feeOfLine(o, i), agent, area }))
})
export const within = (l: Line[], s: Span): Line[] => l.filter(x => x.d >= s.from && x.d <= s.to)

export type Sums = { sum: number; packs: number; orders: number; shops: number; fee: number }
export const sumsOf = (l: Line[]): Sums => ({
  sum: l.reduce((t, x) => t + x.sum, 0), packs: l.reduce((t, x) => t + x.qty, 0), fee: l.reduce((t, x) => t + x.fee, 0),
  orders: new Set(l.map(x => x.o.id)).size, shops: new Set(l.map(x => x.o.shop)).size,
})
export const avgOf = (s: Sums): number => (s.orders ? Math.round(s.sum / s.orders) : 0)

/** One row of any table: its sales in the period and in the one before (null = nothing to compare with). */
export type Row = Sums & { id: string; prev: number | null }
/** `ids`: rows shown even without sales. */
export function rowsBy(lines: Line[], p: Period, key: (l: Line) => string, ids: string[] = []): Row[] {
  const group = (l: Line[]) => { const m = new Map<string, Line[]>(); for (const x of l) { const k = key(x); m.set(k, [...(m.get(k) ?? []), x]) } return m }
  const now = group(within(lines, p)), was = p.prev && group(within(lines, p.prev))
  return [...new Set([...now.keys(), ...(was?.keys() ?? []), ...ids])]
    .map(id => ({ id, ...sumsOf(now.get(id) ?? []), prev: was && sumsOf(was.get(id) ?? []).sum }))
    .sort((a, b) => b.sum - a.sum)
}
/** Growth in percent, null when there is nothing to compare with. */
export const growth = (r: { sum: number; prev: number | null }): number | null => (r.prev ? Math.round((100 * (r.sum - r.prev)) / r.prev) : null)

/** Bars of the chart. A single day is shown with the days before it. */
export function chartOf(lines: Line[], p: Period, first: string): { unit: Unit; bars: Bar[]; rows: Row[] } {
  const { unit, keys } = barsOf(p, first), shown = p.by === 'day' ? lines : within(lines, p)
  const rows = keys.map((id): Row => ({ id, prev: null, ...sumsOf(shown.filter(x => x.d.startsWith(id))) }))
  return { unit, rows, bars: rows.map(r => ({ key: r.id, t: { sum: r.sum, orders: r.orders, shops: r.shops, avg: avgOf(r), income: r.fee } })) }
}

/* ---- clients ---- */
export const LOST = 30
export type Buyer = 'new' | 'again' | 'idle' | 'lost' | 'none'
export const BUYER: Record<Buyer, { t: () => string; cls: string }> = {
  new: { t: () => L('Новые', 'Жаңа', 'New'), cls: 'text-brand' },
  again: { t: () => L('Покупают', 'Сатып алады', 'Buying'), cls: 'text-[#16803C]' },
  idle: { t: () => L('Не купили за период', 'Осы кезеңде алмады', 'Didn’t buy in the period'), cls: 'text-muted' },
  lost: { t: () => L(`Не покупают ${LOST}+ дней`, `${LOST}+ күн алмайды`, `No purchases for ${LOST}+ days`), cls: 'text-[#D92D20]' },
  none: { t: () => L('Ещё не покупали', 'Әлі алған жоқ', 'Never bought'), cls: 'text-muted' },
}
export type ClientRow = Row & { st: Buyer; last: string; agent: string; area: string }
/** Connected clients. Lost = nothing for 30 days or more by the end of the period, even if they bought earlier in it; new = the first delivery ever is in the period (never for «Всё время»). */
export function clientRows(lines: Line[], p: Period): ClientRow[] {
  const days = new Map<string, string[]>()
  for (const x of lines) if (x.d <= p.to) days.set(x.o.shop, [...(days.get(x.o.shop) ?? []), x.d])
  const ids: string[] = SM.shops().filter((s: any) => !SM.isLead(s.id)).map((s: any) => s.id)
  return rowsBy(lines, p, l => l.o.shop, ids).map(r => {
    const d = (days.get(r.id) ?? []).sort(), last = d.at(-1) ?? ''
    const st: Buyer = !last ? 'none' : SM.daysBetween(last, p.to) >= LOST ? 'lost' : !r.orders ? 'idle' : p.by !== 'all' && d[0] >= p.from ? 'new' : 'again'
    return { ...r, st, last, agent: SM.ownerOf(r.id) ?? '', area: districtOf(r.id) }
  })
}

/* ---- agents ---- */
export type AgentRow = Row & { clients: number; fresh: number; visits: number }
/** Sales of the agent's present clients: when a client moves to another agent, their sales move too. */
export function agentRows(lines: Line[], p: Period, all: Line[]): AgentRow[] {
  const people = clientRows(all, p), visits = allVisits().filter(v => vState(v) === 'done' && v.date >= p.from && v.date <= p.to)
  return rowsBy(lines, p, l => l.agent, SM.agents().filter((a: any) => !a.off).map((a: any) => a.id)).map(r => {
    const mine = people.filter(c => c.agent === r.id)
    return { ...r, clients: mine.length, fresh: mine.filter(c => c.st === 'new').length, visits: visits.filter(v => v.agent === r.id).length }
  })
}
