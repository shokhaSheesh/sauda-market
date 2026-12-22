import { SM } from '../../sm'
import { areaInText, districtOf } from '../../sm/directories'

/** Store points (delivery addresses) of the signed-in shop.
 *  On first use the demo points (SM.D.me.points) are copied into SM.S.points, so they can be edited and deleted.
 *  A new point, or a changed address, waits for the agent's check (`pending`). */
export type StorePoint = { id: string; ru: string; kk: string; en: string; addr: string; area?: string; note?: string; pending?: boolean }

/** District of a point; points saved before the field existed take it from the demo data, the address or the shop. */
export const areaOf = (p: StorePoint): string =>
  p.area || SM.D.me.points.find((x: StorePoint) => x.id === p.id)?.area || areaInText(p.addr) || districtOf(SM.D.me.shop)

const list = (): StorePoint[] =>
  (SM.S.points ||= [...SM.D.me.points.map((p: StorePoint) => ({ ...p })), ...(SM.S.myPoints || [])])   // myPoints: points added before edit/delete existed

export const allPoints = (): StorePoint[] => list()
export const pointById = (id: string) => list().find(p => p.id === id)
const verified = () => list().filter(p => !p.pending)

/** The point orders go to by default (Home header, checkout). Pending points can't be chosen yet. */
export const curPoint = (): StorePoint =>
  verified().find(p => p.id === SM.S.point) ?? verified()[0] ?? list()[0] ?? { id: '-', ru: '—', kk: '—', en: '—', addr: '' }

export const setPoint = (id: string) => { SM.S.point = id; SM.save() }

export const addPoint = (name: string, area: string, addr: string, note: string) => {
  list().push({ id: 'np' + Date.now(), ru: name, kk: name, en: name, area, addr, note, pending: true })
  SM.save()
}

/** Name or courier note change applies at once; a new address goes back to the agent for a check. */
export const editPoint = (id: string, name: string, area: string, addr: string, note: string) => {
  const p = pointById(id); if (!p) return
  const moved = p.addr !== addr || areaOf(p) !== area
  Object.assign(p, { ru: name, kk: name, en: name, area, addr, note, pending: p.pending || moved })
  SM.save()
  return moved
}

/** The last checked point can't be deleted: orders need somewhere to go. */
export const canDelete = (id: string) => !(verified().length === 1 && verified()[0].id === id)

export const deletePoint = (id: string) => {
  SM.S.points = list().filter(p => p.id !== id)
  SM.save()
}
