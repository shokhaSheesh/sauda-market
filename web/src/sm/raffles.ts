import { SM } from './sm'
import type { T3 } from './catalog'
import { ptsLog as log } from './loyalty'

/* Prize draws for points (/admin/raffles, Sauda Club). Changes of the admin panel are kept in SM.S.raffles, tickets in SM.S.tickets. */
export type Win = { n: string; shop: string; given?: { by: string; date: string } }
export type Raffle = {
  id: string; t: T3; d: T3; img: string
  /** points for one ticket */
  cost: number
  prizes: number
  date: string
  video?: string
  draw?: { date: string; tm: string; by: string; wins: Win[] }
  cancel?: { date: string; by: string }
}
export type Ticket = { rid: string; n: string; shop: string; cost: number; date: string; tm: string }
/** Points a shop got for its delivered orders. */
const ptsLog = (shop: string): { date: string; pts: number }[] => log(shop)
export type RaffleState = 'live' | 'wait' | 'done' | 'off'

const t = (ru: string, kk: string, en: string): T3 => ({ ru, kk, en })
const RAFFLES0: Raffle[] = [
  { id: 'r1', img: '/banners/iphone.png', cost: 500, prizes: 3, date: '2026-12-31', t: t('iPhone 17 Pro 256 ГБ', 'iPhone 17 Pro 256 ГБ', 'iPhone 17 Pro 256 GB'), d: t('Главный приз новогоднего розыгрыша', 'Жаңа жылдық ұтыстың басты жүлдесі', 'New Year draw main prize') },
  { id: 'r2', img: '/banners/fridge.png', cost: 300, prizes: 5, date: '2027-01-15', t: t('Холодильник-витрина для магазина', 'Дүкенге арналған витрина-тоңазытқыш', 'Display fridge for your shop'), d: t('С доставкой и установкой', 'Жеткізу мен орнатуы бар', 'Delivered and installed') },
  { id: 'r3', img: '', cost: 150, prizes: 3, date: '2026-12-16', t: t('Сертификат 100 000 ₸ на закуп', 'Сатып алуға 100 000 ₸ сертификат', '₸100,000 purchase voucher'), d: t('Действует на любые товары каталога', 'Каталогтағы кез келген тауарға жарамды', 'Valid for any product in the catalogue') },
  { id: 'r0', img: '', cost: 100, prizes: 2, date: '2026-12-14', t: t('Сертификат 50 000 ₸ на закуп', 'Сатып алуға 50 000 ₸ сертификат', '₸50,000 purchase voucher'), d: t('Действует на любые товары каталога', 'Каталогтағы кез келген тауарға жарамды', 'Valid for any product in the catalogue') },
]

/** Demo tickets: other shops bought them with the points they had on that day. */
let seed: Ticket[] | null = null
function tickets0(): Ticket[] {
  if (seed) return seed
  const list: Ticket[] = [], ids: string[] = SM.D.shops.filter((s: any) => !s.lead).map((s: any) => s.id)
  const plan: [string, string][] = [['r0', '2026-12-10'], ['r0', '2026-12-12'], ['r3', '2026-12-13'], ['r1', '2026-12-14'], ['r2', '2026-12-15'], ['r3', '2026-12-15']]
  for (const [rid, date] of plan) {
    const cost = RAFFLES0.find(r => r.id === rid)!.cost
    ids.forEach((shop, i) => {
      if (shop === SM.D.me.shop && rid !== 'r0' && rid !== 'r3') return // our shop keeps points to buy tickets in the demo
      const had = ptsLog(shop).filter(x => x.date <= date).reduce((s, x) => s + x.pts, 0) - list.filter(x => x.shop === shop).reduce((s, x) => s + x.cost, 0)
      if (had >= cost) list.push({ rid, n: String(list.filter(x => x.rid === rid).length + 1).padStart(5, '0'), shop, cost, date, tm: `${10 + (i % 8)}:${String((i * 17) % 60).padStart(2, '0')}` })
    })
  }
  const r0 = list.filter(x => x.rid === 'r0'), first = r0.find(x => x.shop !== SM.D.me.shop), second = r0.filter(x => x.shop !== first?.shop && x.shop !== SM.D.me.shop).at(-1)
  const wins = [first, second].filter(x => !!x).map((x, i): Win => ({ n: x.n, shop: x.shop, ...(i ? {} : { given: { by: 'admin', date: '2026-12-15' } }) }))
  RAFFLES0.find(r => r.id === 'r0')!.draw = { date: '2026-12-14', tm: '18:00', by: 'admin', wins }
  return (seed = list)
}

export const raffles = (): Raffle[] => {
  tickets0()
  const over: Record<string, Raffle | null> = SM.S.raffles
  return RAFFLES0.map(r => (r.id in over ? over[r.id] : r)).concat(Object.keys(over).filter(id => !RAFFLES0.some(r => r.id === id)).map(id => over[id])).filter((r): r is Raffle => !!r)
}
export const raffle = (id: string): Raffle | undefined => raffles().find(r => r.id === id)
export const isDemoRaffle = (id: string): boolean => RAFFLES0.some(r => r.id === id)
/** Tickets are sold until the day of the draw. */
export const raffleState = (r: Raffle): RaffleState => (r.cancel ? 'off' : r.draw ? 'done' : r.date <= SM.TODAY ? 'wait' : 'live')
export const ticketsOf = (rid: string): Ticket[] => tickets0().concat(SM.S.tickets).filter(x => x.rid === rid)
export const winOf = (r: Raffle, n: string): Win | undefined => r.draw?.wins.find(w => w.n === n)

/** Points spent on tickets; a cancelled draw gives them back. */
SM.ptsSpent = (sid: string = SM.D.me.shop): number => {
  const back = raffles().filter(r => r.cancel).map(r => r.id)
  return tickets0().concat(SM.S.tickets).filter(x => x.shop === sid && !back.includes(x.rid)).reduce((s, x) => s + x.cost, 0)
}
SM.pts = (sid: string = SM.D.me.shop): number => ptsLog(sid).reduce((s, x) => s + x.pts, 0) - SM.ptsSpent(sid)

/** Buys a ticket for our shop. Returns its number, or null when the sale is closed or there are too few points. */
export function buyTicket(rid: string): string | null {
  const r = raffle(rid), shop: string = SM.D.me.shop
  if (!r || raffleState(r) !== 'live' || SM.pts(shop) < r.cost) return null
  const n = String(ticketsOf(rid).length + 1).padStart(5, '0')
  SM.S.tickets = [...SM.S.tickets, { rid, n, shop, cost: r.cost, date: SM.TODAY, tm: SM.now() }]
  SM.save()
  return n
}
