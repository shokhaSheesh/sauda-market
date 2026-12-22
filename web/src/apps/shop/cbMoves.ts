import { SM } from '../../sm'
import { L } from '../../sm/useSM'

/** Cashback history of a shop, newest first: real wallet moves, then the demo ones that explain our shop's opening balance.
 *  Read by Sauda Club and by the client's page in the admin panel. */
export type CbMove = { k: string; ref: string; amt: number; date: string; tm?: string }
export const cbMoves = (shop: string): CbMove[] => [
  ...SM.cbHist(shop).map((x: { amt: number; tm: string }) => ({ k: SM.cbKind(x), ref: SM.cbRef(x), amt: x.amt, date: SM.TODAY, tm: x.tm })),
  ...(shop !== SM.D.me.shop ? [] : [
    { k: SM.cbKind({ kind: 'order' }), ref: 'SM-24826', amt: 1240, date: '2026-12-15' },
    { k: SM.cbKind({ kind: 'mission' }), ref: L('ИИ-заказ', 'ЖИ-тапсырыс', 'AI order'), amt: 500, date: '2026-12-09' },
    { k: SM.cbKind({ kind: 'spend' }), ref: 'SM-24813', amt: -2600, date: '2026-12-06' },
    { k: SM.cbKind({ kind: 'order' }), ref: 'SM-24813', amt: 980, date: '2026-12-08' },
  ]),
]
