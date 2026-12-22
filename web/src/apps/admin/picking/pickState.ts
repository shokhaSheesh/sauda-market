import { SM } from '../../../sm'
import type { AdminRole } from '../access'

/** Picking of one order: packs put aside per product (paid and gift packs together). */
export type Pick = { date: string; start: string; by: AdminRole; got: Record<string, number>; done?: string }

/** Packs of each product the order needs. */
export function needOf(o: any): Record<string, number> {
  const res: Record<string, number> = {}
  for (const i of o.items) res[i.pid] = (res[i.pid] ?? 0) + i.qty
  return res
}

/* demo: orders that were in «Собирается» from the start. The newest one is half done, the rest wait for a van. */
const SEED: Record<string, Pick> = Object.fromEntries((SM.D.orders as any[]).filter(o => o.status === 'picking').map((o, k) => {
  const at = (m: number) => `07:${String(m).padStart(2, '0')}`, need = needOf(o)
  const got = k ? need : Object.fromEntries(Object.entries(need).slice(0, 1))
  return [o.id, { date: SM.TODAY, start: at(50 - k * 6), by: 'store', got, ...(k ? { done: at(55 - k * 6) } : {}) } as Pick]
}))
export const pickOf = (id: string): Pick | undefined => SM.S.pick[id] ?? SEED[id]
