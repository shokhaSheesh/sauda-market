import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { lineKey, retIns, returnsState, type BackLine, type RetIn, type Where } from '../../agent/courierData'
import { MAIN } from '../../../sm/warehouses'
import { adminRole } from '../access'

/* Returns: the courier hands them in (courier app, «Машина»), the storekeeper counts them and decides where they go. */
export const WHERE = (): [Where, string][] => [
  ['shelf', L('На полку', 'Сөреге', 'Back on the shelf')], ['off', L('Списать', 'Есептен шығару', 'Write off')], ['fac', L('Вернуть заводу', 'Зауытқа қайтару', 'Back to the factory')]]
/** Damaged and expired goods aren't sold again; the storekeeper can change it. */
export const whereOf = (r: RetIn, l: BackLine): Where => r.where?.[lineKey(l)] ?? (['broken', 'expiry'].includes(l.why) ? 'off' : 'shelf')
export const gotOf = (r: RetIn, l: BackLine): number => r.got?.[lineKey(l)] ?? 0

export type RetState = 'wait' | 'van' | 'done'
export const RET: Record<RetState, { t: () => string; cls: string }> = {
  wait: { t: () => L('Ждёт проверки', 'Тексеруді күтуде', 'Waiting for the check'), cls: 'text-[#A35A00]' },
  van: { t: () => L('У доставщика', 'Курьерде', 'With the courier'), cls: 'text-[#0A7EA0]' },
  done: { t: () => L('Принят на склад', 'Қоймаға қабылданды', 'Accepted at the warehouse'), cls: 'text-[#16803C]' },
}
/** One row: a handed-in return, or what a courier still has in the van. */
export type RetRow = { key: string; r: RetIn; st: RetState }
/** Where the goods are handed in. */
export const whOfRet = (r: RetIn): string => r.wh ?? MAIN
export const vanRow = (cid: string): RetRow | null => {
  const inVan = returnsState(cid).inVan
  if (!inVan.length) return null
  const v = SM.vehicles().find((x: any) => x.courier === cid)
  return { key: `van-${cid}`, st: 'van', r: { id: '', by: cid, veh: v?.id ?? '', wh: v?.wh, date: SM.TODAY, tm: '', lines: inVan.map(b => ({ o: b.o.id, pid: b.pid, n: b.n, why: b.why })) } }
}
export const retRows = (): RetRow[] => {
  const given = retIns().map((r): RetRow => ({ key: r.id, r, st: r.ok ? 'done' : 'wait' })).sort((a, b) => b.r.id.localeCompare(a.r.id))
  return [...given.filter(x => x.st === 'wait'), ...SM.couriers().flatMap((c: any) => vanRow(c.id) ?? []), ...given.filter(x => x.st === 'done')]
}
export const retRow = (key: string): RetRow | undefined => (key.startsWith('van-') ? vanRow(key.slice(4)) ?? undefined : retRows().find(x => x.key === key))
export const packs = (r: RetIn): number => r.lines.reduce((t, l) => t + l.n, 0)
export const packsGot = (r: RetIn): number => r.lines.reduce((t, l) => t + gotOf(r, l), 0)

const edit = (id: string, f: (r: RetIn) => Partial<RetIn>) => {
  const r = retIns().find(x => x.id === id)
  if (r && !r.ok) { SM.S.retIn[id] = { ...r, ...f(r) }; SM.save() }
}
export const setGot = (id: string, l: BackLine, n: number) => edit(id, r => ({ got: { ...r.got, [lineKey(l)]: Math.max(0, Math.min(l.n, n)) } }))
export const setWhere = (id: string, l: BackLine, w: Where) => edit(id, r => ({ where: { ...r.where, [lineKey(l)]: w } }))
export const acceptReturn = (id: string) => edit(id, r => (packsGot(r) ? { ok: SM.now(), who: adminRole() } : {}))
/** One scan = one pack. */
export function scanReturn(id: string, code: string): { key?: string; err: string } {
  const r = retIns().find(x => x.id === id)!, p = SM.byCode(code)
  if (!p) return { err: `${code}: ${L('товар не найден', 'тауар табылмады', 'product not found')}` }
  const mine = r.lines.filter(l => l.pid === p.id), l = mine.find(x => gotOf(r, x) < x.n)
  if (!l) return { err: `${SM.pname(p)}: ${mine.length ? L('уже принято полностью', 'толық қабылданған', 'already received in full') : L('нет в этом возврате', 'бұл қайтаруда жоқ', 'not in this return')}` }
  setGot(id, l, gotOf(r, l) + 1)
  return { key: lineKey(l), err: '' }
}

/* ---- each returned product ---- */
export type ItemState = 'van' | 'wait' | Where | 'lost'
export const ITEM: Record<ItemState, { t: () => string; cls: string }> = {
  van: RET.van, wait: RET.wait,
  shelf: { t: () => L('Вернулся на склад', 'Қоймаға оралды', 'Back in stock'), cls: 'text-[#16803C]' },
  off: { t: () => L('Списан', 'Есептен шығарылды', 'Written off'), cls: 'text-muted' },
  fac: { t: () => L('Возвращён заводу', 'Зауытқа қайтарылды', 'Sent back to the factory'), cls: 'text-muted' },
  lost: { t: () => L('Не поступил на склад', 'Қоймаға түспеді', 'Never arrived'), cls: 'text-[#D92D20]' },
}
export type RetItem = { key: string; row: RetRow; l: BackLine; got: number; st: ItemState }
export const retItems = (): RetItem[] => retRows().flatMap(row => row.r.lines.map(l => {
  const got = gotOf(row.r, l)
  return { key: `${row.key}/${lineKey(l)}`, row, l, got, st: row.st !== 'done' ? row.st : got ? whereOf(row.r, l) : 'lost' }
}))
/** Where the returned packs of an order line are now. «Недовоз» never came back, so it has no state. */
export const itemOf = (o: string, pid: string, why: string): RetItem | undefined => retItems().find(x => lineKey(x.l) === lineKey({ o, pid, why, n: 0 }))
