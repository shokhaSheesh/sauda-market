import { SM } from '../../sm'

/** Cashback history of a shop, newest first: every credit and payment behind its balance.
 *  Read by Sauda Club and by the admin panel. */
export type CbMove = { id: string; shop: string; kind: 'order' | 'spend' | 'back' | 'mission'; k: string; ref: string; amt: number; date: string; tm?: string }
export const cbMoves = (shop: string): CbMove[] => SM.cbHist(shop).map((x: any) => ({ ...x, k: SM.cbKind(x), ref: SM.cbRef(x) }))
