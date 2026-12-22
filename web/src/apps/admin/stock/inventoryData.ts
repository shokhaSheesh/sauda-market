import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { adminRole, type AdminRole } from '../access'
import { addMove, inCell, inCells } from './stockData'

/* Inventory: the storekeeper counts what really lies in the cells of one warehouse.
 * Only cells are counted: packs already put aside for orders aren't in them. */
export type What = 'all' | 'cat' | 'brand'
/** `was` = what the system had at the moment of counting, so goods that move later don't spoil the difference. */
export type Count = { was: number; fact: number }
export type Inv = { id: string; wh: string; what: What; of: string[]; pids: string[]; date: string; tm: string; by: AdminRole; lines: Record<string, Count>; done?: { date: string; tm: string; by: AdminRole } }

export const invs = (): Inv[] => (Object.values(SM.S.invs) as Inv[]).sort((a, b) => (b.date + b.tm + b.id).localeCompare(a.date + a.tm + a.id))
export const invById = (id: string): Inv | undefined => SM.S.invs[id]
export const INV = (i: Inv) => (i.done ? { t: L('Завершена', 'Аяқталды', 'Finished'), cls: 'text-[#16803C]' } : { t: L('Идёт подсчёт', 'Саналуда', 'Counting'), cls: 'text-[#A35A00]' })
export const whatText = (i: { what: What; of: string[] }): string => i.what === 'all' ? L('Весь склад', 'Бүкіл қойма', 'The whole warehouse')
  : i.of.map(id => (i.what === 'cat' ? SM.tx(SM.cat(id)?.n) : SM.nm(SM.brand(id)?.name ?? ''))).filter(Boolean).join(', ')

export const pidsOf = (what: What, of: string[]): string[] => SM.D.products.filter((p: any) => what === 'all' || of.includes(what === 'cat' ? p.cat : p.brand)).map((p: any) => p.id)
/** An unfinished inventory that already counts one of the products: two at once would change the stock twice. */
export const countedIn = (wh: string, pids: string[]): Inv | undefined => invs().find(i => !i.done && i.wh === wh && i.pids.some(p => pids.includes(p)))

/** «INV-1216-1» */
export const docId = (p: string, list: Record<string, unknown>): string => {
  const day = `${p}-${SM.TODAY.slice(5).replace('-', '')}-`
  return day + (Math.max(0, ...Object.keys(list).filter(k => k.startsWith(day)).map(k => +k.slice(day.length))) + 1)
}
export function startInv(wh: string, what: What, of: string[]): string {
  const id = docId('INV', SM.S.invs)
  SM.S.invs[id] = { id, wh, what, of: what === 'all' ? [] : of, pids: pidsOf(what, of), date: SM.TODAY, tm: SM.now(), by: adminRole(), lines: {} } satisfies Inv
  SM.save()
  return id
}
const edit = (id: string, lines: (i: Inv) => Record<string, Count>) => { const i = invById(id); if (i && !i.done) { SM.S.invs[id] = { ...i, lines: lines(i) }; SM.save() } }
export const setFact = (id: string, pid: string, fact: number) => edit(id, i => ({ ...i.lines, [pid]: { was: inCell(pid, i.wh), fact } }))
export const clearFact = (id: string, pid: string) => edit(id, i => Object.fromEntries(Object.entries(i.lines).filter(([k]) => k !== pid)))
export const dropInv = (id: string) => { if (!invById(id)?.done) { delete SM.S.invs[id]; SM.save() } }

export type InvLine = { pid: string; cell: string; sys: number; fact?: number; diff: number }
/** In the order of cells, so the warehouse is walked once. */
export function invLines(i: Inv): InvLine[] {
  const now = i.done ? {} : inCells(i.wh)
  return i.pids.filter(pid => SM.prod(pid)).map(pid => {
    const c = i.lines[pid]
    return { pid, cell: SM.cellOf(pid, i.wh), sys: c?.was ?? now[pid] ?? 0, fact: c?.fact, diff: c ? c.fact - c.was : 0 }
  }).filter(l => !i.done || l.fact != null).sort((a, b) => (a.cell || '~').localeCompare(b.cell || '~'))
}
/** Packs missing and extra. */
export const totals = (i: Inv): [number, number] => Object.values(i.lines).reduce<[number, number]>(([m, p], c) => { const d = c.fact - c.was; return d < 0 ? [m + d, p] : [m, p + d] }, [0, 0])

/** The counted quantities become the stock; what wasn't counted stays as it was. */
export function finishInv(id: string) {
  const i = invById(id)
  if (!i || i.done || !Object.keys(i.lines).length) return
  for (const [pid, c] of Object.entries(i.lines)) {
    const d = Math.max(c.fact - c.was, -Math.max(0, inCell(pid, i.wh)))
    if (d) addMove({ wh: i.wh, pid, kind: 'inv', qty: d, ref: id })
  }
  SM.S.invs[id] = { ...i, done: { date: SM.TODAY, tm: SM.now(), by: adminRole() } }
  SM.save()
}
/** One scan = one pack. */
export function scanInv(id: string, code: string): { pid?: string; err: string } {
  const i = invById(id)!, p = SM.byCode(code)
  if (!p) return { err: `${code}: ${L('товар не найден', 'тауар табылмады', 'product not found')}` }
  if (!i.pids.includes(p.id)) return { err: `${SM.pname(p)}: ${L('не входит в эту инвентаризацию', 'бұл түгендеуге кірмейді', 'not part of this inventory')}` }
  setFact(id, p.id, (i.lines[p.id]?.fact ?? 0) + 1)
  return { pid: p.id, err: '' }
}
