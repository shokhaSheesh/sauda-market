import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirLabel } from '../../../sm/directories'
import { cellKey, MAIN, whById, whs } from '../../../sm/warehouses'
import { whOf } from '../../shop/orderPoint'
import { deliveredOn } from '../../shop/Orders'
import { adminRole, roleName, type AdminRole } from '../access'
import { arrived } from '../picking/pickData'
import { needOf, pickOf, stillInVan } from '../picking/pickState'
import { allPOs, whOfPO } from '../supply/supplyData'
import { lineKey, retIns, whyText } from '../../agent/courierData'
import { whereOf } from '../returns/returnData'

/* What lies in the warehouse. The balance is never stored: it is the sum of movements
 * (received deliveries, orders that left, write-offs, inventories, corrections). Every warehouse has its own. */
export type MoveKind = 'in' | 'out' | 'back' | 'off' | 'fac' | 'inv' | 'count' | 'cell'
export type Move = { wh: string; pid: string; kind: MoveKind; qty: number; date: string; tm: string; ref?: string; to?: string; note?: string; by?: string }
/** Actions made on the stock pages, saved in SM.S.moves. */
type Saved = { wh?: string; pid: string; kind: 'off' | 'inv' | 'count' | 'cell'; qty: number; date: string; tm: string; by: AdminRole; why?: string; from?: string; to?: string; ref?: string }

export const KIND: Record<MoveKind, () => string> = {
  in: () => L('Приход', 'Кіріс', 'Received'),
  out: () => L('Отгрузка', 'Жөнелту', 'Shipped'),
  back: () => L('Возврат', 'Қайтару', 'Returned'),
  fac: () => L('Возврат заводу', 'Зауытқа қайтару', 'Back to the factory'),
  off: () => L('Списание', 'Есептен шығару', 'Written off'),
  inv: () => L('Инвентаризация', 'Түгендеу', 'Inventory'),
  count: () => L('Корректировка', 'Түзету', 'Correction'),
  cell: () => L('Перемещение', 'Ауыстыру', 'Moved'),
}

/** The document of a saved movement. */
const docOf = (m: Saved) => (m.ref ? { ref: m.ref, to: `/admin/${m.kind === 'inv' ? 'inventory' : 'corrections'}/${m.ref}` } : {})
/** Every movement, the newest first. Damaged packs aren't taken into stock. `only`: one product; `at`: one warehouse. */
export function moves(only?: string, at?: string): Move[] {
  const res: Move[] = []
  for (const m of SM.S.moves as Saved[]) if (!only || only === m.pid)
    res.push({ wh: m.wh ?? MAIN, ...docOf(m), pid: m.pid, kind: m.kind, qty: m.qty, date: m.date, tm: m.tm, by: roleName(m.by), note: m.kind === 'cell' ? `${m.from} → ${m.to}` : dirLabel(m.kind === 'count' ? 'correctReasons' : 'writeOffReasons', m.why) })
  for (const p of allPOs()) if (p.recv?.done) for (const l of p.lines) {
    const qty = (p.recv.got[l.pid] ?? 0) - (p.recv.bad[l.pid] ?? 0)
    if (qty && (!only || only === l.pid)) res.push({ wh: whOfPO(p), pid: l.pid, kind: 'in', qty, date: p.recvDate!, tm: p.recv.done, ref: p.id, to: `/admin/receiving/${p.id}`, by: roleName(p.recv.by) })
  }
  for (const o of SM.orders()) {
    const fail = o.status === 'cancelled' && SM.S.fails[o.id]?.next === 'cancel' ? SM.S.fails[o.id] : null // left, then was cancelled on the road
    if (!fail && !stillInVan(o) && !['shipping', 'delivered'].includes(o.status)) continue
    const out = needOf(fail || o), se = SM.settleOf(o.id)
    // after delivery the order keeps only what the client accepted; the van took the returned packs too
    if (se?.retSum) for (const [pid, n] of Object.entries(se.ret as Record<string, number>)) out[pid] = (out[pid] ?? 0) + n
    const wh = whOf(o), tm = SM.hist(o.id).shipping ?? SM.loadOf(o.id)?.out ?? '', date = tm || o.status === 'shipping' ? SM.TODAY : deliveredOn(SM, o)
    for (const [pid, n] of Object.entries(out)) if (n && (!only || only === pid)) res.push({ wh, pid, kind: 'out', qty: -n, date, tm, ref: o.id, to: `/admin/orders/${o.id}` })
  }
  // returns come back through the storekeeper's check; written off ones leave at once
  for (const r of retIns()) if (r.ok) for (const l of r.lines) {
    const n = r.got?.[lineKey(l)] ?? 0, where = whereOf(r, l)
    if (!n || (only && only !== l.pid)) continue
    const m = { wh: r.wh ?? MAIN, pid: l.pid, date: r.date, tm: r.ok, ref: r.id, to: `/admin/returns/${r.id}`, note: whyText(l.why), by: roleName(r.who as AdminRole) }
    res.push({ ...m, kind: 'back', qty: n })
    if (where !== 'shelf') res.push({ ...m, kind: where, qty: -n })
  }
  return (at ? res.filter(m => m.wh === at) : res).sort((a, b) => (b.date + b.tm).localeCompare(a.date + a.tm))
}

const balances = (wh: string, all = moves()): Record<string, number> => {
  const res: Record<string, number> = {}
  for (const m of all) if (m.wh === wh) res[m.pid] = (res[m.pid] ?? 0) + m.qty
  return res
}
/** Packs already put aside for orders that haven't left yet. */
function asideOf(pid: string, wh: string): number {
  return SM.orders().filter((o: any) => o.status === 'picking' && !stillInVan(o) && whOf(o) === wh).reduce((t: number, o: any) => t + (pickOf(o.id)?.got[pid] ?? 0), 0)
}
export const onHand = (pid: string, wh: string): number => moves(pid, wh).reduce((t, m) => t + m.qty, 0)
/** What should be lying in the cell right now: on hand without the packs put aside. */
export const inCell = (pid: string, wh: string): number => onHand(pid, wh) - asideOf(pid, wh)
/** The same for every product at once. */
export function inCells(wh: string): Record<string, number> {
  const res = balances(wh)
  for (const o of SM.orders()) if (o.status === 'picking' && !stillInVan(o) && whOf(o) === wh)
    for (const [pid, n] of Object.entries(pickOf(o.id)?.got ?? {})) res[pid] = (res[pid] ?? 0) - n
  return res
}

/** `need`: for confirmed orders whose goods have come. `free` below zero means the orders lack goods. */
export type Stock = { wh: string; p: any; cell: string; hand: number; need: number; free: number; exp: string }
export function stock(at = ''): Stock[] {
  const all = moves()
  return whs().filter(w => (at ? w.id === at : !w.off)).flatMap(w => stockIn(w.id, all))
}
function stockIn(wh: string, all: Move[]): Stock[] {
  const pos = allPOs(), hand = balances(wh, all), need: Record<string, number> = {}
  for (const o of SM.orders()) if (['erp', 'picking'].includes(o.status) && !stillInVan(o) && whOf(o) === wh)
    for (const [pid, n] of Object.entries(o.status === 'picking' ? needOf(o) : arrived(o, pos))) need[pid] = (need[pid] ?? 0) + n
  return SM.D.products.map((p: any) => {
    const h = hand[p.id] ?? 0, n = need[p.id] ?? 0
    return { wh, p, cell: SM.cellOf(p.id, wh), hand: h, need: n, free: h - n, exp: h > 0 ? batches(p.id, wh, h).find(b => b.exp)?.exp ?? '' : '' }
  }).sort((a: Stock, b: Stock) => a.cell.localeCompare(b.cell))
}

/** What is left of each delivery, counting that goods with the earliest best-before date leave first. */
export function batches(pid: string, wh: string, hand = onHand(pid, wh)): { po: string; exp: string; left: number }[] {
  const ins = allPOs().filter(p => p.recv?.done && whOfPO(p) === wh).map(p => ({ po: p.id, exp: p.recv!.exp[pid] ?? '', left: (p.recv!.got[pid] ?? 0) - (p.recv!.bad[pid] ?? 0) })).filter(b => b.left > 0)
    .sort((a, b) => (a.exp || '9').localeCompare(b.exp || '9') || a.po.localeCompare(b.po))
  let gone = ins.reduce((t, b) => t + b.left, 0) - hand
  return ins.map(b => { const n = Math.max(0, Math.min(b.left, gone)); gone -= n; return { ...b, left: b.left - n } }).filter(b => b.left > 0)
}

/* ---- actions ---- */
export const addMove = (m: Omit<Saved, 'date' | 'tm' | 'by'> & { wh: string }) => { SM.S.moves.unshift({ ...m, date: SM.TODAY, tm: SM.now(), by: adminRole() }); SM.save() }
export const writeOff = (wh: string, pid: string, n: number, why: string) => { if (n > 0 && n <= inCell(pid, wh)) addMove({ wh, pid, kind: 'off', qty: -n, why }) }
export const moveTo = (wh: string, pid: string, to: string) => {
  const from = SM.cellOf(pid, wh) || '—'
  if (to === from || cellOwner(wh, to)) return
  SM.S.cells[cellKey(wh, pid)] = to
  addMove({ wh, pid, kind: 'cell', qty: 0, from, to })
}

/* ---- cells: «A-03-1» = zone, rack, shelf ---- */
export const zones = (): [string, string][] => SM.D.wh.zones.map((z: any) => [z.id, `${z.id} · ${SM.tx(z.t)}`])
export const cellsOf = (w: { racks: number; shelves: number }, zone: string): string[] => Array.from({ length: w.racks * w.shelves }, (_, k) =>
  `${zone}-${String(Math.floor(k / w.shelves) + 1).padStart(2, '0')}-${(k % w.shelves) + 1}`)
export const cellOwner = (wh: string, cell: string): any => SM.D.products.find((p: any) => SM.cellOf(p.id, wh) === cell)
/** Zone where a product should lie: chilled and frozen goods in the cold one, the rest by category. */
export const homeZone = (p: { store: string; cat: string }): string => (p.store === 'dry' ? SM.cat(p.cat).zone : 'B')
/** A free cell of the main warehouse, where a new product gets its first place. */
export const freeCell = (zone: string, taken: string[] = []): string => cellsOf(whById(MAIN), zone).find(c => !cellOwner(MAIN, c) && !taken.includes(c)) ?? ''
/** Gives products a place in another warehouse. */
export function giveCells(w: { id: string; racks: number; shelves: number }, list: { id: string; store: string; cat: string }[]) {
  const used = new Set(Object.entries(SM.S.cells as Record<string, string>).filter(([k]) => k.startsWith(w.id + '/')).map(([, c]) => c))
  for (const p of list) {
    const c = cellsOf(w, homeZone(p)).find(x => !used.has(x))
    if (c) { SM.S.cells[cellKey(w.id, p.id)] = c; used.add(c) }
  }
}
