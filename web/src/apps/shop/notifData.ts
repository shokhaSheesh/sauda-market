import { SM } from '../../sm'
import { cbMoves } from './cbMoves'

const L = (ru: string, kk: string, en: string) => SM.L(ru, kk, en)

/** One notification row. `day`: 0 today, 1 yesterday, 2 earlier. `to`: /shop/<to> on tap. */
export type Notif = { id: string; t: string; d: string; tm: string; day: 0 | 1 | 2; to: string; u: boolean }

/** Screens that aren't ported yet send the user to the closest one that is. */
const route = (go?: string[]): string => {
  if (!go) return ''
  if (go[0] === 'promos') return go[1] ? `promos/${go[1]}` : 'promos'
  if (go[0] === 'order') return `orders/${go[1]}`
  return ({ reorder: 'catalog', factoring: 'debts' } as Record<string, string>)[go[0]] ?? go[0]
}

/** Demo notifications are unread until the user taps them or "read all"; read ids live in SM.S.nRead. */
const readIds = (): string[] => (SM.S.nRead ||= [])

/** Live notifications (from order flow, cashback, levels) on top of the demo feed. No distributor names. */
export const notifs = (): Notif[] => {
  const live: Notif[] = SM.notifs('shop').map((n: any) => ({ id: n.id, t: SM.tx(n.t), d: SM.tx(n.d), tm: n.tm, day: 0, to: route(n.go), u: !!n.u }))
  const cb = cbMoves(SM.D.me.shop).find(m => m.kind === 'order' && m.date < SM.addDays(SM.TODAY, -1)) // the last credit before yesterday
  const due = SM.debtsOf(SM.D.me.shop).filter((x: any) => SM.debtLeft(x) > 0).sort((x: any, y: any) => x.due.localeCompare(y.due))[0]
  const demo: Omit<Notif, 'u'>[] = [
    { id: 'd1', day: 0, tm: '10:20', to: 'ai',
      t: L('Пора дозаказать молоко Ақ Қар', 'Ақ Қар сүтін қайта алатын уақыт', 'Time to restock Ak Kar milk'),
      d: L('Обычно берёте раз в неделю — прошло 8 дней', 'Әдетте аптасына бір рет аласыз — 8 күн өтті', 'You usually order weekly — it\'s been 8 days') },
    { id: 'd2', day: 0, tm: '09:55', to: 'orders',
      t: L('Заказ в пути', 'Тапсырыс жолда', 'Order on the way'),
      d: L('Курьер привезёт сегодня', 'Курьер бүгін жеткізеді', 'The courier comes today') },
    ...(due ? [{ id: 'd3', day: 0 as const, tm: '09:00', to: 'debts',
      t: due.due < SM.TODAY ? L('Счёт просрочен', 'Шот мерзімі өтті', 'Invoice overdue') : L('Счёт к оплате', 'Төлеуге шот', 'Invoice to pay'),
      d: L(`${SM.money(SM.debtLeft(due))} до ${SM.date(due.due)}`, `${SM.money(SM.debtLeft(due))} · ${SM.date(due.due)} дейін`, `${SM.money(SM.debtLeft(due))} by ${SM.date(due.due)}`) }] : []),
    { id: 'd4', day: 0, tm: '08:30', to: 'promos/pr1', t: `${L('Новая акция', 'Жаңа акция', 'New promotion')}: ${SM.tx(SM.D.promos0[0].n)}`, d: `${L('до', '', 'until')} ${SM.date(SM.D.promos0[0].till)}`.trim() },
    { id: 'd5', day: 1, tm: '15:12', to: 'orders',
      t: L('Заказ доставлен', 'Тапсырыс жеткізілді', 'Order delivered'),
      d: L('Оцените товары', 'Тауарларды бағалаңыз', 'Rate the products') },
    ...(cb ? [{ id: 'd6', day: 2 as const, tm: SM.date(cb.date), to: 'loyalty',
      t: `${L('Кешбек', 'Кешбэк', 'Cashback')} +${SM.money(cb.amt)}`, d: `${L('за заказ', 'тапсырыс үшін', 'for order')} ${cb.ref}` }] : []),
    { id: 'd7', day: 0, tm: '08:30', to: 'promos/pr4', t: `${L('Новая акция', 'Жаңа акция', 'New promotion')}: ${SM.tx(SM.D.promos0[1].n)}`, d: `${L('до', '', 'until')} ${SM.date(SM.D.promos0[1].till)}`.trim() },
  ]
  // today's demo rows start unread, the older ones are already read
  const read = readIds()
  const order = [...demo].sort((a, b) => a.day - b.day)
  return [...live, ...order.map(n => ({ ...n, u: n.day === 0 && !read.includes(n.id) }))]
}

export const unreadCount = () => notifs().filter(n => n.u).length

export const markRead = (id: string) => {
  const live = SM.notifs('shop').find((n: any) => n.id === id)
  if (live) live.u = 0
  else if (!readIds().includes(id)) readIds().push(id)
  SM.save()
}

export const markAllRead = () => {
  SM.notifs('shop').forEach((n: any) => { n.u = 0 })
  SM.S.nRead = ['d1', 'd2', 'd3', 'd4', 'd7']
  SM.save()
}
