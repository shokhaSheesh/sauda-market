import { SM } from './sm'

/* General settings (/admin/settings). The starting values are below, the changed ones in SM.S.conf. */
export type Conf = {
  minOrder: number
  /** Delivery takes from … to … days after the order. An order keeps the days it was placed with. */
  dayFrom: number; dayTo: number
  /** Payment methods that are switched off. */
  offPays: string[]
  support: string
  /** A visit counts within this many metres of the outlet. */
  gps: number
  /** A courier holding this much cash is asked to hand it in; 0 = no limit. */
  cashLimit: number
  legal: string; bin: string; bank: string; iik: string; bik: string
}
const sm = SM.D.dists[0]
const START: Conf = { minOrder: sm.minOrder, dayFrom: 2, dayTo: 3, offPays: [], support: sm.phone, gps: 100, cashLimit: 0, legal: sm.legal, bin: sm.bin, bank: '', iik: '', bik: '' }
export const conf = (): Conf => ({ ...START, ...SM.S.conf })
export const saveConf = (c: Conf) => { SM.S.conf = c; SM.save() }
// the ported code reads the minimum order from the seller's record
Object.defineProperty(sm, 'minOrder', { get: () => conf().minOrder })

/* ---- payment ---- */
/** In the order of the checkout: to the courier, now, later. */
export const PAYS = { deliv: ['now', 'card', 'qr'], now: ['kaspi'], later: ['transfer', 'factor'] } as const
export const payOn = (k: string): boolean => !conf().offPays.includes(k)
/** What an agent's order is paid with: the first method the courier accepts. */
export const courierPay = (): string => PAYS.deliv.find(payOn) ?? 'now'

/* ---- delivery time ---- */
type Days = [number, number]
SM.deliveryDays = (): Days => [conf().dayFrom, conf().dayTo]
/** «18–19 дек» for an order placed on `date`. Orders from before the setting: 2–3 days. */
SM.daysRange = (date: string, [a, b]: Days = [2, 3]): string => {
  const x = SM.date(SM.addDays(date, a)), y = SM.date(SM.addDays(date, b)), [dx, mx] = x.split(' '), [dy, my] = y.split(' ')
  return a === b ? x : mx === my ? `${dx}–${dy} ${my}` : `${x} – ${y}`
}
/** «2–3 дня» */
export function daysText(): string {
  const { dayFrom: a, dayTo: b } = conf(), n = a === b ? `${a}` : `${a}–${b}`, m = b % 10, few = b % 100 > 10 && b % 100 < 15
  return `${n} ${SM.L(m === 1 && !few ? 'день' : m > 1 && m < 5 && !few ? 'дня' : 'дней', 'күн', b === 1 ? 'day' : 'days')}`
}
