import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { isDemoRaffle, raffle, raffles, raffleState, ticketsOf, type Raffle, type RaffleState, type Ticket, type Win } from '../../../sm/raffles'
import { meId } from '../access'

export const RAFFLE_STATE: Record<RaffleState, { t: () => string; cls: string }> = {
  live: { t: () => L('Идёт', 'Жүріп жатыр', 'Running'), cls: 'text-[#16803C]' },
  wait: { t: () => L('Пора разыграть', 'Ойнататын уақыт', 'Ready to draw'), cls: 'text-[#B45309]' },
  done: { t: () => L('Завершён', 'Аяқталды', 'Ended'), cls: 'text-muted' },
  off: { t: () => L('Отменён', 'Тоқтатылды', 'Cancelled'), cls: 'text-muted' },
}
const RANK: Record<RaffleState, number> = { wait: 0, live: 1, done: 2, off: 3 }
export const sorted = (): Raffle[] => raffles().sort((a, b) => { const x = raffleState(a), y = raffleState(b); return RANK[x] - RANK[y] || (x === 'live' || x === 'wait' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)) })
export const shopsIn = (l: Ticket[]): string[] => [...new Set(l.map(t => t.shop))]
export const blank = (): Raffle => ({ id: '', t: { ru: '', kk: '', en: '' }, d: { ru: '', kk: '', en: '' }, img: '', cost: 0, prizes: 1, date: '' })

const put = (r: Raffle) => { SM.S.raffles = { ...SM.S.raffles, [r.id]: r } }
const ME = (): string => SM.D.me.shop
const tell = (r: Raffle, ic: string, t: () => string, d: () => string) => SM.notify('shop', { ic, go: [`loyalty?raffle=${r.id}`], t: SM.TL(t), d: SM.TL(d) })

export function saveRaffle(r: Raffle): string {
  const id = r.id || 'r' + Date.now().toString(36), rec = { ...r, id }
  put(rec)
  if (!r.id) tell(rec, 'gift', () => `${L('Новый розыгрыш', 'Жаңа ұтыс', 'New prize draw')}: ${SM.tx(rec.t)}`, () => `${L('Билет', 'Билет', 'Ticket')} ${SM.num(rec.cost)} ${L('баллов', 'ұпай', 'points')} · ${L('итоги', 'қорытынды', 'draw')} ${SM.date(rec.date)}`)
  SM.save()
  return id
}

/** A fair random whole number from 0 to n − 1. */
function random(n: number): number {
  const a = new Uint32Array(1), top = Math.floor(2 ** 32 / n) * n
  do crypto.getRandomValues(a); while (a[0] >= top)
  return a[0] % n
}
/** Every ticket has the same chance; a client wins one prize at most. */
export function pickWinners(list: Ticket[], prizes: number): Win[] {
  const left = [...list], wins: Win[] = []
  while (left.length && wins.length < prizes) {
    const [t] = left.splice(random(left.length), 1)
    if (!wins.some(w => w.shop === t.shop)) wins.push({ n: t.n, shop: t.shop })
  }
  return wins
}
export function drawRaffle(id: string) {
  const r = raffle(id)!, list = ticketsOf(id)
  if (raffleState(r) !== 'wait' || !list.length) return
  const rec: Raffle = { ...r, draw: { date: SM.TODAY, tm: SM.now(), by: meId(), wins: pickWinners(list, r.prizes) } }
  put(rec)
  const won = rec.draw!.wins.find(w => w.shop === ME())
  if (won) tell(rec, 'gift', () => `${L('Вы выиграли', 'Сіз ұттыңыз', 'You won')}: ${SM.tx(r.t)}!`, () => `${L('Билет', 'Билет', 'Ticket')} №${won.n}`)
  else if (list.some(t => t.shop === ME())) tell(rec, 'ticket', () => `${L('Итоги розыгрыша', 'Ұтыс қорытындысы', 'Draw results')}: ${SM.tx(r.t)}`, () => L('Посмотрите выигрышные билеты', 'Ұтқан билеттерді қараңыз', 'See the winning tickets'))
  SM.save()
}
/** Points go back by themselves: tickets of a cancelled draw aren't counted as spent. */
export function cancelRaffle(id: string) {
  const r = raffle(id)!, mine = ticketsOf(id).filter(t => t.shop === ME())
  put({ ...r, cancel: { date: SM.TODAY, by: meId() } })
  if (mine.length) SM.notify('shop', { ic: 'ticket', go: ['loyalty'], t: SM.TL(() => `${L('Розыгрыш отменён', 'Ұтыс тоқтатылды', 'Draw cancelled')}: ${SM.tx(r.t)}`), d: SM.TL(() => `${L('Вернули', 'Қайтардық', 'Returned')} ${SM.num(mine.reduce((s, t) => s + t.cost, 0))} ${L('баллов', 'ұпай', 'points')}`) })
  SM.save()
}
export function dropRaffle(id: string) {
  const all = { ...SM.S.raffles }
  if (isDemoRaffle(id)) all[id] = null; else delete all[id]
  SM.S.raffles = all; SM.save()
}
export function givePrize(id: string, n: string) {
  const r = raffle(id)!
  put({ ...r, draw: { ...r.draw!, wins: r.draw!.wins.map(w => (w.n === n ? { ...w, given: { by: meId(), date: SM.TODAY } } : w)) } })
  SM.save()
}
export const saveVideo = (id: string, video: string) => { put({ ...raffle(id)!, video: video || undefined }); SM.save() }
