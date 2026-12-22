import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { dirLabel } from '../../sm/directories'
import { MAIN } from '../../sm/warehouses'
import { toOf, whOf } from '../shop/orderPoint'
import { vehicle } from './role'

/* ---- route: delivered stops as they happened, then the shortest way through the rest ---- */
type Geo = [number, number]
const geoOf = (o: any): Geo => geoAt(toOf(o).id) // the order's delivery point
const depot = (wh: string): Geo => (wh === MAIN ? SM.D.geo.wh : geoAt(wh))
function geoAt(id: string): Geo {
  if (SM.D.geo[id]) return SM.D.geo[id]
  const h = [...id].reduce((t, c) => t * 31 + c.charCodeAt(0), 7) // demo: a stable point in the city for other points
  return [43.21 + (h % 80) / 1000, 76.83 + (h % 113) / 1000]
}
/** Road distance in km: the straight line plus a third for streets. */
const kmBetween = (a: Geo, b: Geo) => 1.3 * Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 81)
const PER_KM = 2.2, UNLOAD = 12 // minutes per km in the city; minutes at a stop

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

const mine = () => SM.courierMe() as string
/** When the van left with the order. */
const outOf = (o: any): string => SM.loadOf(o.id)?.out ?? SM.hist(o.id).shipping ?? '09:45'

/** The courier's stops of the day (the signed-in courier by default). Every trip starts from the warehouse. */
export function stops(cid = mine()): Stop[] {
  const all = myOrders(cid), happened = Object.keys(SM.settles()), res: Stop[] = []
  for (const out of [...new Set(all.map(outOf))].sort()) {
    const trip = all.filter(o => outOf(o) === out)
    let at: Geo = depot(whOf(trip[0])), t = +out.slice(0, 2) * 60 + +out.slice(3)
    const go = (o: any) => {
      const g = geoOf(o), km = kmBetween(at, g), min = Math.max(2, Math.round(km * PER_KM))
      t += min
      const r = Math.ceil(t / 5) * 5
      res.push({ o, n: res.length + 1, km, min, eta: `${String(Math.floor(r / 60) % 24).padStart(2, '0')}:${String(r % 60).padStart(2, '0')}` })
      t += UNLOAD; at = g
    }
    trip.filter(o => o.status === 'delivered').sort((a, b) => happened.indexOf(a.id) - happened.indexOf(b.id)).forEach(go)
    shortest(at, trip.filter(o => o.status !== 'delivered')).forEach(go)
  }
  return res
}
export const stopOf = (id: string) => stops(SM.courierOf(SM.order(id)).id).find(s => s.o.id === id)
export const kmText = (km: number) => `${km.toFixed(1).replace('.', L(',', ',', '.'))} ${L('км', 'км', 'km')}`

/** The courier's orders of the day. They appear once the warehouse has sent the van. */
export const myOrders = (cid = mine()): any[] => SM.orders().filter((o: any) => ['shipping', 'delivered'].includes(o.status) && SM.loadOf(o.id) && SM.courierOf(o).id === cid)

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

export function courierStats(cid = mine()) {
  const list = stops(cid), all = list.map(s => s.o)
  const left = all.filter(o => o.status === 'shipping')
  return {
    total: all.length, done: all.filter(o => o.status === 'delivered').length, next: list.find(s => s.o.status === 'shipping'),
    due: left.reduce((t, o) => t + toCollect(o), 0),
    got: (Object.values(SM.cashOf(cid)) as number[]).reduce((t, n) => t + n, 0),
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
  const se = SM.settleOf(o.id)
  const ret: Record<string, number> = se?.retSum ? se.ret : {}
  const retOf = (pid: string): Ret[] => se.back?.[pid] ?? [{ n: ret[pid], why: se.why?.[pid] ?? '' }]
  const back: Line[] = Object.keys(ret).filter(pid => ret[pid]).map(pid => ({
    i: o.items.find((x: any) => x.pid === pid && !x.gift) ?? { pid, qty: 0, price: se.price?.[pid] ?? SM.prod(pid).offers[0].price },
    ret: retOf(pid),
  }))
  return [...back, ...o.items.filter((i: any) => i.gift || !ret[i.pid]).map((i: any) => ({ i }))]
}

/* ---- van ---- */
/** Everything is delivered, but the courier hasn't said that the van is back. */
export const mustReturn = (): boolean => { const v = vehicle(), t = SM.tripOf(v.id); return !!t && !t.back && !myOrders().some(o => o.status === 'shipping') }
export const vanBack = (veh: string) => { SM.S.trips[veh] = { ...SM.tripOf(veh), back: SM.now() }; SM.save() }

/** A returned product line that is physically in the van. */
export type Back = { o: any; pid: string; n: number; why: string }
/** Every return of the day: from delivered orders, and whole orders cancelled on the road. «Недовоз» never was in the van, so it isn't here. */
const allBack = (cid: string): Back[] => [
  ...myOrders(cid).filter(o => o.status === 'delivered')
    .flatMap((o: any) => orderLines(o).flatMap(l => (l.ret ?? []).filter(r => r.why !== 'short').map(r => ({ o, pid: l.i.pid, n: r.n, why: r.why })))),
  ...Object.entries(SM.S.fails as Record<string, any>).filter(([, f]) => f.next === 'cancel' && f.courier === cid).flatMap(([id, f]) => {
    const n: Record<string, number> = {}
    for (const i of f.items) n[i.pid] = (n[i.pid] ?? 0) + i.qty
    return Object.keys(n).map(pid => ({ o: SM.order(id), pid, n: n[pid], why: f.why }))
  }),
]
export const whyText = (why: string): string => dirLabel('returnReasons', why) || dirLabel('failReasons', why)
export type BackLine = { o: string; pid: string; n: number; why: string }
export const lineKey = (l: BackLine) => `${l.o}/${l.pid}/${l.why}`
export const backKey = (r: Back) => lineKey({ ...r, o: r.o.id })

/** Returns handed to the storekeeper. The warehouse fills in the rest: `got` = packs received, `where` = what happens to them, `ok` = time of acceptance. */
export type Where = 'shelf' | 'off' | 'fac'
export type RetIn = { wh?: string; id: string; by: string; veh: string; date: string; tm: string; lines: BackLine[]; got?: Record<string, number>; where?: Record<string, Where>; ok?: string; who?: string }
const listOf = <T,>(a: Record<string, T>, b: Record<string, T>): (T & { id: string })[] => Object.entries({ ...a, ...b }).map(([id, x]) => ({ ...x, id }))
/** «RT-1216-2» */
const nextId = (p: string, n: number) => `${p}-${SM.TODAY.slice(5).replace('-', '')}-${n + 1}`
export const retIns = (): RetIn[] => listOf(SM.D.retIn0, SM.S.retIn)

/** Returns still in the van, those the storekeeper is checking, and those accepted. */
export function returnsState(cid = mine()) {
  const given = retIns().filter(g => g.by === cid), known = new Set(given.flatMap(g => g.lines.map(lineKey)))
  const open = (g: RetIn) => g.lines.map(l => ({ ...l, o: SM.order(l.o) }))
  return {
    inVan: allBack(cid).filter(r => !known.has(backKey(r))), checking: given.filter(g => !g.ok).flatMap(open),
    accepted: given.flatMap(g => (g.ok ? open(g).map(r => ({ ...r, ok: g.ok!, got: g.got?.[backKey(r)] ?? 0 })) : [])),
    waiting: given.find(g => !g.ok), done: given.filter(g => g.ok),
  }
}
export function handInReturns() {
  const { inVan, waiting } = returnsState()
  if (!inVan.length || waiting) return
  SM.S.retIn[nextId('RT', retIns().length)] = { by: mine(), veh: vehicle().id, wh: vehicle().wh ?? whOf(inVan[0].o), date: SM.TODAY, tm: SM.now(), lines: inVan.map(r => ({ o: r.o.id, pid: r.pid, n: r.n, why: r.why })) }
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

/* ---- cash: what is handed to the cashier. `ok` is the time the cashier accepted it, `fact` the counted sum ---- */
export type HandIn = { id: string; by: string; date: string; tm: string; sum: number; ok?: string; fact?: number; note?: string; who?: string }
export const cashIns = (): HandIn[] => listOf(SM.D.cashIn0, SM.S.cashIn)

export function cashShift(cid = mine()) {
  const by: Record<string, number> = SM.cashOf(cid)
  const list = Object.entries(SM.settles() as Record<string, any>).filter(([, s]) => s.by === cid && s.amount > 0).map(([id, se]) => ({ id, se })).reverse()
  const given = cashIns().filter(h => h.by === cid)
  // money missing at the count stays with the courier
  const gone = given.reduce((t, h) => t + (h.ok ? Math.min(h.fact ?? h.sum, h.sum) : h.sum), 0)
  let sum = 0
  const first = [...list].reverse().find(x => x.se.how === 'now' && (sum += x.se.amount) > gone)
  return {
    list, by, total: list.reduce((t, x) => t + x.se.amount, 0), hand: (by.now || 0) - gone,
    /** The oldest cash payment the courier still holds. */
    since: (first?.se.tm ?? '') as string,
    given, waiting: given.find(h => !h.ok), accepted: given.filter(h => h.ok),
  }
}
export function handInCash() {
  const { hand, waiting } = cashShift()
  if (hand <= 0 || waiting) return
  SM.S.cashIn[nextId('CS', cashIns().length)] = { by: mine(), date: SM.TODAY, tm: SM.now(), sum: hand }
  SM.save()
}

/** A finished day: money by payment method and when the cashier accepted the cash. */
export type CashDay = { date: string; n: number; now: number; card: number; qr: number; ok: string }
/** Demo: the last 60 working days (no Sundays), newest first. */
export function pastDays(cid = mine()): CashDay[] {
  const res: CashDay[] = [], who = SM.D.couriers.findIndex((c: any) => c.id === cid)
  if (who < 0) return res // added in the admin panel: no past
  const k = Math.abs(who - 1) * 11 + (who > 1 ? 5 : 0)
  for (let i = 1; res.length < 60; i++) {
    const date: string = SM.addDays(SM.TODAY, -i)
    if (new Date(date + 'T12:00:00').getDay() === 0) continue
    res.push({ date, n: 5 + ((i + k) * 7) % 5, now: 310000 + ((i + k) * 47310) % 420000, card: 120000 + ((i + k) * 83170) % 290000, qr: 90000 + ((i + k) * 61490) % 260000, ok: `1${7 + (i % 2)}:${String(10 + ((i + k) * 13) % 48)}` })
  }
  return res
}
