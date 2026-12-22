import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { toOf } from '../shop/orderPoint'
import { vehicle } from './role'

/* ---- route: delivered stops as they happened, then the shortest way through the rest ---- */
type Geo = [number, number]
const geoOf = (o: any): Geo => {
  const id = toOf(o).id // the order's delivery point
  if (SM.D.geo[id]) return SM.D.geo[id]
  const h = [...id].reduce((t, c) => t * 31 + c.charCodeAt(0), 7) // demo: a stable point in the city for other points
  return [43.21 + (h % 80) / 1000, 76.83 + (h % 113) / 1000]
}
/** Road distance in km: the straight line plus a third for streets. */
const kmBetween = (a: Geo, b: Geo) => 1.3 * Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 81)
const START = 9 * 60 + 45, PER_KM = 2.2, UNLOAD = 12 // leaves the warehouse at 09:45; minutes per km in the city; minutes at a stop

/** Shortest order of stops from a point: nearest first, then parts of the way are reversed while that makes it shorter. */
function shortest(from: Geo, orders: any[]): any[] {
  const rest = orders.slice()
  let way: any[] = [], at = from
  while (rest.length) {
    const near = rest.reduce((b, o) => (kmBetween(at, geoOf(o)) < kmBetween(at, geoOf(b)) ? o : b))
    rest.splice(rest.indexOf(near), 1); way.push(near); at = geoOf(near)
  }
  const len = (w: any[]) => w.reduce((r, o) => ({ km: r.km + kmBetween(r.at, geoOf(o)), at: geoOf(o) }), { km: 0, at: from }).km
  for (let better = true; better;) {
    better = false
    for (let i = 0; i < way.length - 1; i++) for (let j = i + 1; j < way.length; j++) {
      const w = [...way.slice(0, i), ...way.slice(i, j + 1).reverse(), ...way.slice(j + 1)]
      if (len(w) < len(way) - 0.01) { way = w; better = true }
    }
  }
  return way
}

/** A stop: its number, distance and drive time from the previous one, planned arrival «10:05». */
export type Stop = { o: any; n: number; km: number; min: number; eta: string }

export function stops(): Stop[] {
  const all = myOrders()
  const happened = Object.keys(SM.S.settle)
  const done = all.filter(o => o.status === 'delivered').sort((a, b) => happened.indexOf(a.id) - happened.indexOf(b.id))
  const left = all.filter(o => o.status !== 'delivered')
  const res: Stop[] = []
  let at: Geo = SM.D.geo.wh, t = START
  const go = (o: any) => {
    const g = geoOf(o), km = kmBetween(at, g), min = Math.max(2, Math.round(km * PER_KM))
    t += min
    const r = Math.ceil(t / 5) * 5
    res.push({ o, n: res.length + 1, km, min, eta: `${String(Math.floor(r / 60)).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}` })
    t += UNLOAD; at = g
  }
  done.forEach(go)
  shortest(at, left).forEach(go)
  return res
}
export const stopOf = (id: string) => stops().find(s => s.o.id === id)
export const kmText = (km: number) => `${km.toFixed(1).replace('.', L(',', ',', '.'))} ${L('км', 'км', 'km')}`

/** My orders. The courier sees them once the warehouse has sent the van. */
export const myOrders = (): any[] => SM.vehOrders(vehicle().id).filter((o: any) => ['shipping', 'delivered'].includes(o.status))

/** The cell in the van where the order lies. */
export const cellOf = (o: any): number => (SM.loadOf(o.id) || {}).cell ?? 0
export const isMine = (o: any): boolean => myOrders().some(x => x.id === o.id)

/** Cash, card and Kaspi QR are taken at the door; transfers and remote Kaspi payments are not. */
export const collects = (o: any): boolean => SM.ONDELIV.includes(o.pay)
/** What the courier has to take from the client. */
export const toCollect = (o: any): number => (collects(o) ? SM.toPay(o) : 0)
/** How it is paid, in the courier's words. */
export const payNote = (o: any): string => collects(o) ? SM.tx(SM.D.pays[o.pay])
  : o.pay === 'kaspi' ? L('Уже оплачено', 'Төленген', 'Already paid')
    : L('Оплата по счёту', 'Шот бойынша төлем', 'Paid by invoice')

export function courierStats() {
  const list = stops(), all = list.map(s => s.o)
  const left = all.filter(o => o.status === 'shipping')
  return {
    total: all.length, done: all.filter(o => o.status === 'delivered').length, next: list.find(s => s.o.status === 'shipping'),
    due: left.reduce((t, o) => t + toCollect(o), 0),
    got: (Object.values(SM.cashOf(SM.D.courierMe)) as number[]).reduce((t, n) => t + n, 0),
  }
}

/* ---- hand-over ---- */
export type Ret = { n: number; why: string }
/** Returns per product: one entry per reason. */
export type Draft = { ret: Record<string, Ret[]>; sig?: string }

/** Unfinished hand-overs, so leaving the screen by accident doesn't lose the marked returns. */
const drafts = new Map<string, Draft>()
export const draftOf = (id: string): Draft => drafts.get(id) ?? { ret: {} }
export const saveDraft = (id: string, d: Draft) => { drafts.set(id, d) }

export const countOf = (r: Ret[] = []) => r.reduce((t, x) => t + x.n, 0)
const counts = (d: Draft) => Object.fromEntries(Object.entries(d.ret).map(([pid, r]) => [pid, countOf(r)]))
export const returnSum = (o: any, d: Draft): number => SM.retSum(o, counts(d))
/** Nothing accepted: that is a refusal, not a delivery. */
export const returnAll = (o: any, d: Draft): boolean => o.items.every((i: any) => i.gift || countOf(d.ret[i.pid]) >= i.qty)

export function finishDelivery(o: any, d: Draft, how?: string) {
  SM.deliver(o.id, { ret: counts(d), how, sign: true })
  Object.assign(SM.S.settle[o.id], { back: d.ret, sig: d.sig,
    price: Object.fromEntries(o.items.filter((i: any) => !i.gift).map((i: any) => [i.pid, i.price])) })
  SM.save()
  drafts.delete(o.id)
}

/** An order line with what was returned from it (after delivery `i.qty` is what the client kept). */
export type Line = { i: any; ret?: Ret[] }
/** The order's lines: returned ones first, including products returned completely. */
export function orderLines(o: any): Line[] {
  const se = SM.S.settle[o.id]
  const ret: Record<string, number> = se?.retSum ? se.ret : {}
  const retOf = (pid: string): Ret[] => se.back?.[pid] ?? [{ n: ret[pid], why: se.why?.[pid] ?? '' }]
  const back: Line[] = Object.keys(ret).filter(pid => ret[pid]).map(pid => ({
    i: o.items.find((x: any) => x.pid === pid && !x.gift) ?? { pid, qty: 0, price: se.price?.[pid] ?? SM.prod(pid).offers[0].price },
    ret: retOf(pid),
  }))
  return [...back, ...o.items.filter((i: any) => i.gift || !ret[i.pid]).map((i: any) => ({ i }))]
}

/* ---- van ---- */
/** A returned product line that is physically in the van. */
export type Back = { o: any; pid: string; n: number; why: string }
/** Every return of the day. «Недовоз» never was in the van, so it isn't here. */
const allBack = (): Back[] => myOrders().filter(o => o.status === 'delivered')
  .flatMap((o: any) => orderLines(o).flatMap(l => (l.ret ?? []).filter(r => r.why !== 'short').map(r => ({ o, pid: l.i.pid, n: r.n, why: r.why }))))
export const backKey = (r: Back) => `${r.o.id}/${r.pid}/${r.why}`

/** Returns handed to the storekeeper; `ok` is the time they were accepted. */
type BackIn = { tm: string; keys: string[]; ok?: string }
const backIns = (): BackIn[] => SM.S.backs || []

/** Returns still in the van, those the storekeeper is checking, and those accepted. */
export function returnsState() {
  const all = allBack(), given = backIns()
  const find = (r: Back) => given.find(g => g.keys.includes(backKey(r)))
  return {
    inVan: all.filter(r => !find(r)), checking: all.filter(r => { const g = find(r); return g && !g.ok }),
    accepted: all.flatMap(r => { const ok = find(r)?.ok; return ok ? [{ ...r, ok }] : [] }),
    waiting: given.find(g => !g.ok), done: given.filter(g => g.ok),
  }
}
export function handInReturns() {
  const { inVan, waiting } = returnsState()
  if (!inVan.length || waiting) return
  SM.S.backs = [...backIns(), { tm: SM.now(), keys: inVan.map(backKey) }]
  SM.save()
}
/** The storekeeper's confirmation; in the real product it comes from the warehouse app. */
export function acceptReturns() {
  SM.S.backs = backIns().map(g => (g.ok ? g : { ...g, ok: SM.now() }))
  SM.save()
}

/** Weight in the van now: orders still to deliver plus returns not handed in. */
export const vanLoad = (): number => Math.round(myOrders().filter(o => o.status === 'shipping').reduce((t, o) => t + SM.kgOfOrder(o), 0)
  + returnsState().inVan.reduce((t, r) => t + r.n * SM.kgOf(r.pid), 0))

/** Every cell with its order; a cell reused after a delivery shows the order that is in it now. */
export function vanCells(): { n: number; o?: any }[] {
  const at: Record<number, any> = {}
  for (const o of myOrders()) { const c = cellOf(o); if (!at[c] || at[c].status === 'delivered') at[c] = o }
  return Array.from({ length: Math.max(vehicle().cells, ...Object.keys(at).map(Number)) }, (_, i) => ({ n: i + 1, o: at[i + 1] }))
}

/* ---- cash: what is handed to the cashier; `ok` is the time the cashier confirmed it ---- */
export type HandIn = { tm: string; sum: number; ok?: string }
const handIns = (): HandIn[] => SM.S.handins || []

export function cashShift() {
  const by: Record<string, number> = SM.cashOf(SM.D.courierMe)
  const list = Object.entries(SM.S.settle as Record<string, any>).filter(([, s]) => s.by === SM.D.courierMe && s.amount > 0).map(([id, se]) => ({ id, se })).reverse()
  const given = handIns()
  return {
    list, by, total: list.reduce((t, x) => t + x.se.amount, 0),
    hand: (by.now || 0) - given.reduce((t, h) => t + h.sum, 0),
    waiting: given.find(h => !h.ok), accepted: given.filter(h => h.ok),
  }
}
export function handInCash() {
  const { hand, waiting } = cashShift()
  if (hand <= 0 || waiting) return
  SM.S.handins = [...handIns(), { tm: SM.now(), sum: hand }]
  SM.save()
}
/** The cashier's confirmation; in the real product it comes from the admin panel. */
export function acceptCash() {
  SM.S.handins = handIns().map(h => (h.ok ? h : { ...h, ok: SM.now() }))
  SM.save()
}

/** A finished day: money by payment method and when the cashier accepted the cash. */
export type CashDay = { date: string; n: number; now: number; card: number; qr: number; ok: string }
/** Demo: the last 60 working days (no Sundays), newest first. */
export function pastDays(): CashDay[] {
  const res: CashDay[] = []
  for (let i = 1; res.length < 60; i++) {
    const date: string = SM.addDays(SM.TODAY, -i)
    if (new Date(date + 'T12:00:00').getDay() === 0) continue
    res.push({ date, n: 5 + (i * 7) % 5, now: 310000 + (i * 47310) % 420000, card: 120000 + (i * 83170) % 290000, qr: 90000 + (i * 61490) % 260000, ok: `1${7 + (i % 2)}:${String(10 + (i * 13) % 48)}` })
  }
  return res
}
