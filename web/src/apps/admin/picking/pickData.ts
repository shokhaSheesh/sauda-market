import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { whOf } from '../../shop/orderPoint'
import { adminRole } from '../access'
import { applyQty, goods } from '../orders/orderData'
import { allPOs, type PO } from '../supply/supplyData'
import { inCell } from '../stock/stockData'
import { needOf, pickOf, type Pick } from './pickState'

export type PickState = 'wait' | 'ready' | 'work' | 'done'
export const PICK: Record<PickState, { t: () => string; cls: string }> = {
  ready: { t: () => L('Можно собирать', 'Жинауға болады', 'Ready to pick'), cls: 'text-brand' },
  work: { t: () => L('Собирается', 'Жиналуда', 'Picking'), cls: 'text-[#A35A00]' },
  done: { t: () => L('Собран', 'Жиналды', 'Picked'), cls: 'text-[#16803C]' },
  wait: { t: () => L('Ждёт поставку', 'Жеткізуді күтуде', 'Waiting for goods'), cls: 'text-muted' },
}
const sentIn = (p: PO, id: string, pid: string): number => { const a = p.alloc[id]?.[pid]; return a ? a[0] + a[1] : 0 }

/** Packs of the order that came with received deliveries, per product. */
export function arrived(o: any, pos: PO[] = allPOs()): Record<string, number> {
  const need = needOf(o)
  return Object.fromEntries(Object.keys(need).map(pid => [pid, Math.min(need[pid], pos.reduce((t, p) => t + (p.recv?.done ? sentIn(p, o.id, pid) : 0), 0))]))
}
/** null: the order isn't in the warehouse's work (not confirmed, already left or cancelled). */
export function pickState(o: any, pos: PO[] = allPOs()): PickState | null {
  if (o.status === 'picking') return pickOf(o.id)?.done ? 'done' : 'work'
  if (o.status !== 'erp') return null
  const need = needOf(o), here = arrived(o, pos)
  return Object.keys(need).every(pid => here[pid] >= need[pid]) ? 'ready' : 'wait'
}
/** What the order still waits for: the producer and its delivery, if the order to it is already sent. */
export function awaited(o: any): { f: string; po?: PO }[] {
  const pos = allPOs(), need = needOf(o), here = arrived(o, pos), res = new Map<string, PO | undefined>()
  for (const pid of Object.keys(need)) if (here[pid] < need[pid]) {
    const f = SM.prod(pid).factory
    res.set(f, pos.find(p => !p.recv?.done && sentIn(p, o.id, pid)) ?? res.get(f))
  }
  return [...res].map(([f, po]) => ({ f, po }))
}

/** Lines in the order of cells, so the storekeeper walks the warehouse once. */
export type PickLine = { pid: string; cell: string; need: number; got: number; max: number }
export function pickLines(o: any): PickLine[] {
  const need = needOf(o), got = pickOf(o.id)?.got ?? {}, wh = whOf(o)
  return Object.keys(need).map(pid => {
    const g = got[pid] ?? 0
    return { pid, cell: SM.cellOf(pid, wh), need: need[pid], got: g, max: Math.min(need[pid], g + Math.max(0, inCell(pid, wh))) }
  }).sort((a, b) => a.cell.localeCompare(b.cell))
}

const edit = (id: string, f: (p: Pick) => Partial<Pick>) => {
  const p = pickOf(id)
  if (p && !p.done && SM.order(id)?.status === 'picking') { SM.S.pick[id] = { ...p, ...f(p) }; SM.save() }
}
export function startPick(id: string) {
  const o = SM.order(id)
  if (!o || pickState(o) !== 'ready') return
  SM.S.orderWh[id] = whOf(o)
  SM.S.pick[id] = { date: SM.TODAY, start: SM.now(), by: adminRole(), got: {} }
  SM.setStatus(id, 'picking', adminRole())
}
export const setPicked = (id: string, pid: string, n: number) => {
  const l = pickLines(SM.order(id)).find(x => x.pid === pid)
  if (l) edit(id, p => ({ got: { ...p.got, [pid]: Math.max(0, Math.min(l.max, n)) } }))
}
/** One scan = one pack. Returns the scanned product, or the reason it doesn't count. */
export function scanPick(id: string, code: string): { pid?: string; err: string } {
  const x = SM.byCode(code)
  if (!x) return { err: `${code}: ${L('товар не найден', 'тауар табылмады', 'product not found')}` }
  const l = pickLines(SM.order(id)).find(k => k.pid === x.id), name = SM.pname(x)
  if (!l) return { err: `${name}: ${L('нет в этом заказе', 'бұл тапсырыста жоқ', 'not in this order')}` }
  if (l.got >= l.need) return { err: `${name}: ${L('уже собрано полностью', 'толық жиналған', 'already picked in full')}` }
  if (l.got >= l.max) return { err: `${name}: ${L('на складе больше нет', 'қоймада қалмады', 'no more in the warehouse')}` }
  setPicked(id, x.id, l.got + 1)
  return { pid: x.id, err: '' }
}
/** Missing packs leave the order: the client pays only for what is delivered. Gifts go first, paid packs last. */
export function finishPick(id: string) {
  const o = SM.order(id), lines = pickLines(o)
  if (!lines.some(l => l.got)) return
  edit(id, () => ({ done: SM.now() }))
  if (lines.some(l => l.got < l.need)) {
    const got = Object.fromEntries(lines.map(l => [l.pid, l.got]))
    applyQty(id, Object.fromEntries(goods(o).map((i: any) => [i.pid, Math.min(i.qty, got[i.pid])])), got)
  }
}

/** Prints a sticker for the packed order. */
export function printLabel(o: any, rows: string[]) {
  const safe = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)
  const f = document.createElement('iframe')
  f.style.cssText = 'position:fixed;width:0;height:0;border:0'
  f.srcdoc = `<!doctype html><title>${safe(o.id)}</title><style>@page{size:100mm 70mm;margin:5mm}body{margin:0;font:13pt/1.35 system-ui,sans-serif}h1{margin:0 0 2mm;font-size:26pt}p{margin:0 0 1mm}</style><h1>${safe(o.id)}</h1>${rows.filter(Boolean).map(r => `<p>${safe(r)}</p>`).join('')}`
  f.onload = () => { f.contentWindow!.onafterprint = () => f.remove(); f.contentWindow!.print() }
  document.body.append(f)
}
