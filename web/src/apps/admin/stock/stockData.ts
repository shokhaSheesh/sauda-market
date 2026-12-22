import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { deliveredOn } from '../../shop/Orders'
import { adminRole, roleName, type AdminRole } from '../access'
import { arrived } from '../picking/pickData'
import { needOf, pickOf, stillInVan } from '../picking/pickState'
import { allPOs } from '../supply/supplyData'
import { lineKey, retIns, whyText } from '../../agent/courierData'
import { whereOf } from '../returns/returnData'

/* What lies in the warehouse. The balance is never stored: it is the sum of movements
 * (received deliveries, orders that left, write-offs, recounts). */
export type MoveKind = 'in' | 'out' | 'back' | 'off' | 'fac' | 'count' | 'cell'
export type Move = { pid: string; kind: MoveKind; qty: number; date: string; tm: string; ref?: string; to?: string; note?: string; by?: string }
/** Actions made on the stock pages, saved in SM.S.moves. */
type Saved = { pid: string; kind: 'off' | 'count' | 'cell'; qty: number; date: string; tm: string; by: AdminRole; why?: string; from?: string; to?: string }

export const KIND: Record<MoveKind, () => string> = {
  in: () => L('Приход', 'Кіріс', 'Received'),
  out: () => L('Отгрузка', 'Жөнелту', 'Shipped'),
  back: () => L('Возврат', 'Қайтару', 'Returned'),
  fac: () => L('Возврат заводу', 'Зауытқа қайтару', 'Back to the factory'),
  off: () => L('Списание', 'Есептен шығару', 'Written off'),
  count: () => L('Пересчёт', 'Қайта санау', 'Recount'),
  cell: () => L('Перемещение', 'Ауыстыру', 'Moved'),
}

/** Every movement, the newest first. Damaged packs aren't taken into stock. */
export function moves(only?: string): Move[] {
  const res: Move[] = []
  for (const m of SM.S.moves as Saved[]) if (!only || only === m.pid)
    res.push({ pid: m.pid, kind: m.kind, qty: m.qty, date: m.date, tm: m.tm, by: roleName(m.by), note: m.kind === 'cell' ? `${m.from} → ${m.to}` : dirLabel('writeOffReasons', m.why) })
  for (const p of allPOs()) if (p.recv?.done) for (const l of p.lines) {
    const qty = (p.recv.got[l.pid] ?? 0) - (p.recv.bad[l.pid] ?? 0)
    if (qty && (!only || only === l.pid)) res.push({ pid: l.pid, kind: 'in', qty, date: p.recvDate!, tm: p.recv.done, ref: p.id, to: `/admin/receiving/${p.id}`, by: roleName(p.recv.by) })
  }
  for (const o of SM.orders()) {
    const fail = o.status === 'cancelled' && SM.S.fails[o.id]?.next === 'cancel' ? SM.S.fails[o.id] : null // left, then was cancelled on the road
    if (!fail && !stillInVan(o) && !['shipping', 'delivered'].includes(o.status)) continue
    const out = needOf(fail || o), se = SM.settleOf(o.id)
    // after delivery the order keeps only what the client accepted; the van took the returned packs too
    if (se?.retSum) for (const [pid, n] of Object.entries(se.ret as Record<string, number>)) out[pid] = (out[pid] ?? 0) + n
    const tm = SM.hist(o.id).shipping ?? SM.loadOf(o.id)?.out ?? '', date = tm || o.status === 'shipping' ? SM.TODAY : deliveredOn(SM, o)
    for (const [pid, n] of Object.entries(out)) if (n && (!only || only === pid)) res.push({ pid, kind: 'out', qty: -n, date, tm, ref: o.id, to: `/admin/orders/${o.id}` })
  }
  // returns come back through the storekeeper's check; written off ones leave at once
  for (const r of retIns()) if (r.ok) for (const l of r.lines) {
    const n = r.got?.[lineKey(l)] ?? 0, where = whereOf(r, l)
    if (!n || (only && only !== l.pid)) continue
    const m = { pid: l.pid, date: r.date, tm: r.ok, ref: r.id, to: `/admin/returns/${r.id}`, note: whyText(l.why), by: roleName(r.who as AdminRole) }
    res.push({ ...m, kind: 'back', qty: n })
    if (where !== 'shelf') res.push({ ...m, kind: where, qty: -n })
  }
  return res.sort((a, b) => (b.date + b.tm).localeCompare(a.date + a.tm))
}

const balances = (): Record<string, number> => {
  const res: Record<string, number> = {}
  for (const m of moves()) res[m.pid] = (res[m.pid] ?? 0) + m.qty
  return res
}
/** Packs already put aside for orders that haven't left yet. */
function asideOf(pid: string): number {
  return SM.orders().filter((o: any) => o.status === 'picking' && !stillInVan(o)).reduce((t: number, o: any) => t + (pickOf(o.id)?.got[pid] ?? 0), 0)
}
export const onHand = (pid: string): number => moves(pid).reduce((t, m) => t + m.qty, 0)
/** What should be lying in the cell right now: on hand without the packs put aside. */
export const inCell = (pid: string): number => onHand(pid) - asideOf(pid)

/** `need`: for confirmed orders whose goods have come. `free` below zero means the orders lack goods. */
export type Stock = { p: any; cell: string; hand: number; need: number; free: number; exp: string }
export function stock(): Stock[] {
  const pos = allPOs(), hand = balances(), need: Record<string, number> = {}
  for (const o of SM.orders()) if (['erp', 'picking'].includes(o.status) && !stillInVan(o))
    for (const [pid, n] of Object.entries(o.status === 'picking' ? needOf(o) : arrived(o, pos))) need[pid] = (need[pid] ?? 0) + n
  return SM.D.products.map((p: any) => {
    const h = hand[p.id] ?? 0, n = need[p.id] ?? 0
    return { p, cell: SM.cellOf(p.id), hand: h, need: n, free: h - n, exp: h > 0 ? batches(p.id, h).find(b => b.exp)?.exp ?? '' : '' }
  }).sort((a: Stock, b: Stock) => a.cell.localeCompare(b.cell))
}

/** What is left of each delivery, counting that goods with the earliest best-before date leave first. */
export function batches(pid: string, hand = onHand(pid)): { po: string; exp: string; left: number }[] {
  const ins = allPOs().filter(p => p.recv?.done).map(p => ({ po: p.id, exp: p.recv!.exp[pid] ?? '', left: (p.recv!.got[pid] ?? 0) - (p.recv!.bad[pid] ?? 0) })).filter(b => b.left > 0)
    .sort((a, b) => (a.exp || '9').localeCompare(b.exp || '9') || a.po.localeCompare(b.po))
  let gone = ins.reduce((t, b) => t + b.left, 0) - hand
  return ins.map(b => { const n = Math.max(0, Math.min(b.left, gone)); gone -= n; return { ...b, left: b.left - n } }).filter(b => b.left > 0)
}

/* ---- actions ---- */
const add = (m: Omit<Saved, 'date' | 'tm' | 'by'>) => { SM.S.moves.unshift({ ...m, date: SM.TODAY, tm: SM.now(), by: adminRole() }); SM.save() }
export const writeOff = (pid: string, n: number, why: string) => { if (n > 0 && n <= inCell(pid)) add({ pid, kind: 'off', qty: -n, why }) }
export const recount = (pid: string, fact: number) => { const d = fact - inCell(pid); if (d) add({ pid, kind: 'count', qty: d }) }
export const moveTo = (pid: string, to: string) => {
  const from = SM.cellOf(pid)
  if (to === from || cellOwner(to)) return
  SM.S.cells[pid] = to
  add({ pid, kind: 'cell', qty: 0, from, to })
}

/* ---- cells: «A-03-1» = zone, rack, shelf ---- */
export const zones = (): [string, string][] => SM.D.wh.zones.map((z: any) => [z.id, `${z.id} · ${SM.tx(z.t)}`])
export const cellsOf = (zone: string): string[] => Array.from({ length: SM.D.wh.racks * SM.D.wh.shelves }, (_, k) =>
  `${zone}-${String(Math.floor(k / SM.D.wh.shelves) + 1).padStart(2, '0')}-${(k % SM.D.wh.shelves) + 1}`)
export const cellOwner = (cell: string): any => SM.D.products.find((p: any) => SM.cellOf(p.id) === cell)
