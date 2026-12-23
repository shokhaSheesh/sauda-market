import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { cashShift, courierStats, myOrders, returnsState, stops, type Stop } from '../../agent/courierData'
import { meId } from '../access'
import { away, loaded, saveVan, vanOfCourier, vanState, type Van } from './loadData'

export type Courier = { id: string; name: string; phone: string; since: string; off?: boolean; boss?: string }
export const couriers = (): Courier[] => SM.couriers()
export const courierById = (id: string): Courier | undefined => couriers().find(c => c.id === id)

/* ---- not delivered ---- */
/** `again`: the order comes back and goes out with another van; `cancel`: the goods are handed in as a return. */
export type Next = 'again' | 'cancel'
export type Fail = { tm: string; why: string; next: Next; by: string; courier: string; veh: string; out: string; items: any[] }
export const failOf = (id: string): Fail | undefined => SM.S.fails[id]
export function failOrder(id: string, why: string, next: Next) {
  const o = SM.order(id), l = SM.loadOf(id)
  if (!o || !l || o.status !== 'shipping') return
  SM.S.fails[id] = { tm: SM.now(), why, next, by: meId(), courier: SM.courierOf(o).id, veh: l.veh, out: l.out ?? SM.tripOf(l.veh)?.out ?? '', items: o.items.map((i: any) => ({ ...i })) } satisfies Fail
  if (next === 'cancel') { SM.setStatus(id, 'cancelled', meId()); return }
  const live = SM.S.orders.find((x: any) => x.id === id)
  if (live) live.status = 'picking'; else SM.S.status[id] = 'picking'
  SM.S.load[id] = null
  if (SM.S.hist[id]) delete SM.S.hist[id].shipping
  if (o.shop === SM.D.me.shop) SM.notify('shop', { ic: 'truck', go: ['order', id],
    t: SM.TL(() => `${L('Доставка перенесена', 'Жеткізу ауыстырылды', 'Delivery postponed')} · ${id}`), d: SM.TL(() => L('Привезём в другой день', 'Басқа күні жеткіземіз', 'We will bring it another day')) })
  SM.save()
}

/* ---- the day of each courier ---- */
export type RunState = 'out' | 'back' | 'home'
export const RUN: Record<RunState, { t: () => string; cls: string }> = {
  out: { t: () => L('В пути', 'Жолда', 'On the way'), cls: 'text-[#0A7EA0]' },
  back: { t: () => L('Возвращается', 'Қайтып келеді', 'Coming back'), cls: 'text-[#A35A00]' },
  home: { t: () => L('На складе', 'Қоймада', 'At the warehouse'), cls: 'text-[#16803C]' },
}
export type Run = { c: Courier; van?: Van; st: RunState; list: Stop[]; failed: { o: any; f: Fail }[]; done: number; total: number; next?: Stop; due: number; got: number; returns: number }
export function runOf(c: Courier): Run {
  const s = courierStats(c.id), mine = new Set(myOrders(c.id).map(o => o.id)), van = vanOfCourier(c.id)
  const failed = Object.entries(SM.S.fails as Record<string, Fail>).filter(([id, f]) => f.courier === c.id && !mine.has(id)).map(([id, f]) => ({ o: SM.order(id), f }))
  const st = van ? vanState(van) : 'free', ret = returnsState(c.id)
  return { c, van, st: st === 'out' || st === 'back' ? st : 'home', list: stops(c.id), failed, done: s.done, total: s.total + failed.length, next: s.next, due: s.due, got: s.got,
    returns: [...ret.inVan, ...ret.checking, ...ret.accepted].reduce((t, r) => t + r.n, 0) }
}
/** Everyone who has been sent out today, those on the road first. */
export const runs = (): Run[] => couriers().map(runOf).filter(r => r.total).sort((a, b) => 'out back home'.indexOf(a.st) - 'out back home'.indexOf(b.st))

/* ---- courier accounts ---- */
export const digits = (p: string): string => p.replace(/\D/g, '').slice(-10)
/** «+7 701 552 14 08» as it is typed. */
export function phoneInput(v: string): string {
  let d = v.replace(/^\+7/, '').replace(/\D/g, '')
  if (d.length === 11 && /^[78]/.test(d)) d = d.slice(1)
  d = d.slice(0, 10)
  return d ? '+7 ' + [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8)].filter(Boolean).join(' ') : ''
}
/** The phone is the sign-in, so agents, couriers and office staff can't share one. */
export const phoneTaken = (phone: string, id?: string): boolean => [...couriers(), ...SM.agents(), ...SM.staff()].some((x: any) => x.id !== id && digits(x.phone ?? '') === digits(phone))
/** The van can't be taken from the courier now. */
export const vanLocked = (v?: Van): boolean => !!v && (away(v) || loaded(v).length > 0)
/** Why the account can't be turned off, or ''. */
export function whyKeep(id: string): string {
  if (vanLocked(vanOfCourier(id))) return L('машина загружена или в пути', 'көлік тиелген немесе жолда', 'the van is loaded or on the way')
  const cash = cashShift(id), ret = returnsState(id)
  if (cash.hand > 0 || cash.waiting) return L('не сданы наличные', 'қолма-қол ақша тапсырылмаған', 'cash isn’t handed in')
  return ret.inVan.length || ret.waiting ? L('не сданы возвраты', 'қайтарулар тапсырылмаған', 'returns aren’t handed in') : ''
}
export function saveCourier(c: Omit<Courier, 'id'> & { id?: string }, vanId: string): string {
  const id = c.id ?? 'c' + Date.now(), old = vanOfCourier(id), veh = c.off ? '' : vanId
  SM.S.couriers[id] = { ...c, id }
  if (old && old.id !== veh) saveVan({ ...old, courier: '' })
  const v = SM.vehicles().find((x: Van) => x.id === veh)
  if (v && v.courier !== id) saveVan({ ...v, courier: id })
  SM.save()
  return id
}
