import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { MAIN, openWhs } from '../../../sm/warehouses'
import { whOf } from '../../shop/orderPoint'
import { adminRole, roleName, type AdminRole } from '../access'

/* Client orders → producer orders → receiving. Nothing here is typed in by hand: quantities come from the clients' orders.
 * A producer gets one order a day for each warehouse, with totals per product; it never sees the shops. */

/** `paid` + `gift` packs of one product. Gifts come from the producer too, at no price. */
export type Line = { pid: string; paid: number; gift: number; price: number }
/** Which client orders the producer order covers: {orderId: {pid: [paid, gift]}}. */
type Alloc = Record<string, Record<string, [number, number]>>
export type Recv = {
  start: string; by: AdminRole; done?: string
  got: Record<string, number>; bad: Record<string, number>; exp: Record<string, string>; photo: Record<string, string>
}
export type PO = {
  /** Where the producer brings the goods. */
  wh?: string
  id: string; f: string; date: string; tm: string; by: AdminRole; lines: Line[]; alloc: Alloc
  /** From the producer's confirmation. */
  truck?: string; eta?: string
  recvDate?: string; recv?: Recv
}
export const qtyOf = (l: Line): number => l.paid + l.gift
export const sumOfLines = (ls: Line[]): number => ls.reduce((t, l) => t + l.paid * l.price, 0)

export const whOfPO = (p: PO): string => p.wh ?? MAIN
/** «PO-1216-1»; other warehouses add their number: «PO-1216-1-2». */
const poId = (f: string, date: string, wh = MAIN) => `PO-${date.slice(5).replace('-', '')}-${f.slice(1)}${wh === MAIN ? '' : '-' + wh.slice(1)}`
const cover = (orders: any[], f: string, prod: (id: string) => any = SM.prod): { lines: Line[]; alloc: Alloc } => {
  const lines: Record<string, Line> = {}, alloc: Alloc = {}
  for (const r of orders) {
    if (prod(r.pid).factory !== f) continue
    const l = (lines[r.pid] ||= { pid: r.pid, paid: 0, gift: 0, price: prod(r.pid).offers[0].price })
    const a = ((alloc[r.order] ||= {})[r.pid] ||= [0, 0])
    if (r.gift) { l.gift += r.qty; a[1] += r.qty } else { l.paid += r.qty; a[0] += r.qty }
  }
  return { lines: Object.values(lines), alloc }
}

/* ---- demo history: producer orders of past days, made from the demo orders of those days ---- */
const TRUCK: Record<string, string> = { d1: '455 ELM 02', d2: '731 AZN 02', d3: '612 DLA 02', d4: '290 SHN 02', d5: '087 TMK 02' }
const ETA: Record<string, string> = { d1: '02:30', d2: '03:50', d3: '04:20', d4: '05:10', d5: '01:40' }
const SEED: Record<string, PO> = (() => {
  const res: Record<string, PO> = {}, yesterday = SM.addDays(SM.TODAY, -1)
  const past = (SM.D.orders as any[]).filter(o => o.date < SM.TODAY && o.status !== 'cancelled')
  for (const date of new Set(past.map(o => o.date as string))) for (const { id: f, cutoff } of SM.D.factories.map((x: any) => SM.fac0(x.id))) {
    const rows = past.filter(o => o.date === date).flatMap(o => o.items.map((i: any) => ({ order: o.id, pid: i.pid, qty: i.qty, gift: !!i.gift })))
    const { lines, alloc } = cover(rows, f, SM.prod0)
    if (!lines.length) continue
    const next: string = SM.addDays(date, 1), id = poId(f, date), last = date === yesterday
    const po: PO = { id, f, date, tm: cutoff.slice(0, 2) - 1 + ':52', by: 'admin', lines, alloc }
    if (!(last && f === 'd4')) { po.truck = TRUCK[f]; po.eta = `${next}T${ETA[f]}` }   // d4 hasn't answered yet
    if (!last || f === 'd5') {
      const each = <T,>(v: (l: Line) => T) => Object.fromEntries(lines.map(l => [l.pid, v(l)]))
      po.recvDate = next
      po.recv = { start: ETA[f], done: ETA[f].slice(0, 3) + '58', by: 'store', got: each(qtyOf), bad: {}, photo: {}, exp: each(l => SM.addDays(next, SM.prod0(l.pid).shelf)) }
    }
    res[id] = po
  }
  return res
})()

/** Every sent producer order, the newest first. */
export const allPOs = (): PO[] => Object.values({ ...SEED, ...(SM.S.pos as Record<string, PO>) }).sort((a, b) => (b.date + b.tm + b.id).localeCompare(a.date + a.tm + a.id))
export const poById = (id: string): PO | undefined => SM.S.pos[id] ?? SEED[id]
const patch = (id: string, p: Partial<PO>) => { SM.S.pos[id] = { ...poById(id), ...p }; SM.save() }

/* ---- reservations: what clients ordered and no producer order covers yet ---- */
export type Reserve = { wh: string; order: string; shop: string; at: string; pid: string; f: string; qty: number; gift: boolean }
export function reserves(): Reserve[] {
  const pos = allPOs(), res: Reserve[] = []
  for (const o of SM.orders()) {
    if (!['new', 'erp'].includes(o.status)) continue
    for (const i of o.items) {
      const sent = pos.reduce((t, p) => t + (p.alloc[o.id]?.[i.pid]?.[i.gift ? 1 : 0] ?? 0), 0)
      if (i.qty > sent) res.push({ wh: whOf(o), order: o.id, shop: o.shop, at: `${o.date}T${o.time}`, pid: i.pid, f: SM.prod(i.pid).factory, qty: i.qty - sent, gift: !!i.gift })
    }
  }
  return res.sort((a, b) => b.at.localeCompare(a.at))
}

/** The order being collected for a producer. After today's order is sent, new reservations wait for tomorrow's. */
export type Draft = { wh: string; f: string; date: string; lines: Line[]; orders: number }
export function draftOf(f: string, wh: string, all = reserves()): Draft {
  const rows = all.filter(r => r.f === f && r.wh === wh)
  return { f, wh, date: poById(poId(f, SM.TODAY, wh)) ? SM.addDays(SM.TODAY, 1) : SM.TODAY, lines: cover(rows, f).lines, orders: new Set(rows.map(r => r.order)).size }
}
export const drafts = (): Draft[] => {
  const all = reserves()
  return SM.D.factories.flatMap((f: any) => openWhs().map(w => draftOf(f.id, w.id, all))).filter((d: Draft) => d.lines.length)
}

export function sendPO(f: string, wh: string): string | null {
  const id = poId(f, SM.TODAY, wh)
  const c = cover(reserves().filter(r => r.wh === wh), f)
  if (poById(id) || !c.lines.length) return null
  for (const o of Object.keys(c.alloc)) SM.S.orderWh[o] = wh // the goods come here, so the order stays with this warehouse
  patch(id, { id, f, wh, date: SM.TODAY, tm: SM.now(), by: adminRole(), ...c })
  return id
}
/** Truck plate as it is typed. */
export const plate = (v: string): string => v.toUpperCase().slice(0, 12)
export const confirmPO = (id: string, truck: string, eta?: string) => patch(id, { truck, ...(eta ? { eta } : {}) })

/* ---- texts ---- */
export const facOf = (f: string) => SM.fac(f)
export type PoState = 'draft' | 'sent' | 'ok' | 'done'
export const poState = (p: PO): PoState => (p.recv?.done ? 'done' : p.truck ? 'ok' : 'sent')
export const poStatus = (p: PO): { t: string; cls: string } =>
  p.recv?.done ? { t: L('Принят на склад', 'Қоймаға қабылданды', 'Received'), cls: 'text-[#16803C]' }
    : p.truck ? { t: L('Подтверждён', 'Расталды', 'Confirmed'), cls: 'text-[#0A7EA0]' }
      : { t: L('Отправлен', 'Жіберілді', 'Sent'), cls: 'text-brand' }
export const DRAFT = () => ({ t: L('Собирается', 'Жиналуда', 'Collecting'), cls: 'text-[#A35A00]' })
export const at = (iso: string): string => `${SM.date(iso.slice(0, 10))}, ${iso.slice(11)}`
export const byName = roleName

/** «до отсечки 2 ч 10 мин», or that it has passed. */
export function cutoffLeft(d: Draft): { t: string; late: boolean } {
  const cut: string = SM.fac(d.f).cutoff
  if (d.date > SM.TODAY) return { t: `${L('завтра до', 'ертең', 'tomorrow by')} ${cut}`, late: false }
  const min = (t: string) => +t.slice(0, 2) * 60 + +t.slice(3), left = min(cut) - min(SM.now())
  if (left <= 0) return { t: `${L('отсечка была в', 'қабылдау аяқталды', 'cutoff was at')} ${cut}`, late: true }
  const h = Math.floor(left / 60), m = left % 60
  return { t: `${L('осталось', 'қалды', 'left')} ${h ? `${h} ${L('ч', 'сағ', 'h')} ` : ''}${m} ${L('мин', 'мин', 'min')}`, late: false }
}

/* ---- receiving ---- */
export type RecvState = 'wait' | 'work' | 'done'
export const recvState = (p: PO): RecvState => (p.recv?.done ? 'done' : p.recv ? 'work' : 'wait')
export const RECV: Record<RecvState, { t: () => string; cls: string }> = {
  wait: { t: () => L('Ожидается', 'Күтілуде', 'Expected'), cls: 'text-brand' },
  work: { t: () => L('Идёт приёмка', 'Қабылдануда', 'Receiving'), cls: 'text-[#A35A00]' },
  done: { t: () => L('Принята', 'Қабылданды', 'Received'), cls: 'text-[#16803C]' },
}
export const startRecv = (id: string) => {
  if (!poById(id)?.recv) patch(id, { recvDate: SM.TODAY, recv: { start: SM.now(), by: adminRole(), got: {}, bad: {}, exp: {}, photo: {} } })
}
const editRecv = (id: string, f: (r: Recv) => Partial<Recv>) => {
  const r = poById(id)?.recv
  if (r && !r.done) patch(id, { recv: { ...r, ...f(r) } })
}
export const setGot = (id: string, pid: string, n: number) => editRecv(id, r => ({ got: { ...r.got, [pid]: n }, bad: { ...r.bad, [pid]: Math.min(r.bad[pid] ?? 0, n) } }))
export const setExp = (id: string, pid: string, d: string) => editRecv(id, r => ({ exp: { ...r.exp, [pid]: d } }))
export const setBad = (id: string, pid: string, n: number, photo: string) => editRecv(id, r => ({ bad: { ...r.bad, [pid]: n }, photo: { ...r.photo, [pid]: n ? photo : '' } }))
export const finishRecv = (id: string) => editRecv(id, () => ({ done: SM.now() }))

/** One scan = one more pack. Returns what was found by the barcode. */
export function scan(id: string, code: string): { pid?: string; name?: string; ok: boolean } {
  const po = poById(id)!, p = SM.byCode(code)
  if (!p) return { ok: false }
  if (!po.lines.some(l => l.pid === p.id)) return { ok: false, name: SM.pname(p) }
  setGot(id, p.id, (po.recv!.got[p.id] ?? 0) + 1)
  return { ok: true, pid: p.id, name: SM.pname(p) }
}
/** «не хватает 3», «лишних 2» */
export const diffText = (n: number): string => (n < 0 ? `${L('не хватает', 'жетіспейді', 'short by')} ${SM.num(-n)}` : `${L('лишних', 'артық', 'extra')} ${SM.num(n)}`)
/** Received minus ordered. */
export const diffOf = (p: PO, l: Line): number => (p.recv?.got[l.pid] ?? 0) - qtyOf(l)
export const signed = (n: number): string => (n > 0 ? `+${SM.num(n)}` : n < 0 ? `−${SM.num(-n)}` : '0')
