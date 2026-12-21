import { SM } from '../../sm'

/** Recently viewed products (newest first, max 12), stored with the demo state. */
export const viewedIds = (): string[] => (SM.S.viewed || []).filter((id: string) => SM.prod(id))

export function markViewed(id: string) {
  const prev: string[] = SM.S.viewed || []
  if (prev[0] === id) return
  SM.S.viewed = [id, ...prev.filter(x => x !== id)].slice(0, 12)
  SM.persist()   // save without re-rendering the page that is opening
}

export function clearViewed() { SM.S.viewed = []; SM.save() }
