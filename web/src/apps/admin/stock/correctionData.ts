import { SM } from '../../../sm'
import { adminRole, type AdminRole } from '../access'
import { countedIn, docId } from './inventoryData'
import { addMove, inCell } from './stockData'

/* Correction: the quantity in the system was wrong, somebody sets the right one and says why. */
export type CorLine = { pid: string; was: number; now: number }
export type Cor = { id: string; wh: string; date: string; tm: string; by: AdminRole; why: string; note: string; lines: CorLine[] }
export const cors = (): Cor[] => (Object.values(SM.S.cors) as Cor[]).sort((a, b) => (b.date + b.tm + b.id).localeCompare(a.date + a.tm + a.id))
export const corById = (id: string): Cor | undefined => SM.S.cors[id]
export const corTotals = (c: Cor): [number, number] => c.lines.reduce<[number, number]>(([m, p], l) => { const d = l.now - l.was; return d < 0 ? [m + d, p] : [m, p + d] }, [0, 0])

/** Products whose quantity doesn't change are left out. */
export function saveCor(wh: string, why: string, note: string, rows: { pid: string; now: number }[]): string | null {
  const lines = rows.map(r => ({ ...r, was: inCell(r.pid, wh) })).filter(l => l.now !== l.was)
  if (!lines.length || !why || countedIn(wh, lines.map(l => l.pid))) return null
  const id = docId('COR', SM.S.cors)
  for (const l of lines) addMove({ wh, pid: l.pid, kind: 'count', qty: l.now - l.was, why, ref: id })
  SM.S.cors[id] = { id, wh, date: SM.TODAY, tm: SM.now(), by: adminRole(), why, note, lines } satisfies Cor
  SM.save()
  return id
}
