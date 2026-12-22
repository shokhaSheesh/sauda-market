import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import type { Notif } from '../shop/Notifications'
import { allVisits, bonusOf, dayVisits, moveOf, offOf, pastMonths, planOf, ratesOf, thisMonth, visits } from './agentData'
import { connectedById, ownerOf } from './clientData'
import { cashShift, returnsState, myOrders } from './courierData'
import { role } from './role'

type Item = Omit<Notif, 'u'> & { read?: boolean }
const readIds = (): string[] => SM.S.agRead || []
const shopName = (id: string): string => SM.nm(SM.shop(id).name)

/** Agent: what happened in this demo session (activations, orders), then the seeded rows. */
function agentItems(): Item[] {
  const live: Item[] = [], me: string = SM.agentMe(), rates = ratesOf(thisMonth())
  for (const [shop, tm] of Object.entries(SM.S.onb as Record<string, string>))
    if (connectedById(shop) === me) live.push({ id: 'onb-' + shop, day: 0, tm, to: `clients/${shop}`, t: L('Магазин активирован', 'Дүкен белсендірілді', 'Shop activated'), d: `${shopName(shop)} · +${SM.money(rates.onboard)}` })
  for (const r of visits()) {
    const v = SM.S.visits[r.id]
    if (v?.order && SM.S.onb[r.shop]) live.push({ id: 'first-' + v.order, day: 0, tm: v.steps.order, to: `clients/${r.shop}`, t: L('Первый заказ клиента', 'Клиенттің алғашқы тапсырысы', 'Client’s first order'), d: `${shopName(r.shop)} · +${SM.money(rates.first)}` })
  }
  for (const o of SM.S.orders as any[])
    if (o.src !== 'rep' && ownerOf(o.shop) === me) live.push({ id: 'ord-' + o.id, day: 0, tm: o.time ?? '', to: `clients/${o.shop}/orders`, t: L('Клиент сделал заказ', 'Клиент тапсырыс берді', 'A client placed an order'), d: `${shopName(o.shop)} · ${SM.money(o.total)}` })
  // what the office did with this agent's visits today
  for (const r of allVisits().filter(v => v.agent === me)) {
    const at = `${r.date === SM.TODAY ? L('сегодня', 'бүгін', 'today') : SM.date(r.date)}, ${r.time}`, d = `${shopName(r.shop)} · ${at}`, moved = moveOf(r), off = offOf(r)
    if (off?.by) live.push({ id: 'voff-' + r.id, day: 0, tm: off.tm!, to: `calendar?d=${r.date}`, t: L('Руководитель отменил визит', 'Басшы сапарды тоқтатты', 'Your manager cancelled a visit'), d })
    else if (moved?.by) live.push({ id: `vmove-${r.id}-${r.date}-${r.time}`, day: 0, tm: moved.tm!, to: `visit/${r.id}`, t: L('Руководитель перенёс визит', 'Басшы сапарды ауыстырды', 'Your manager moved a visit'), d })
    else if (r.by) live.push({ id: 'vadd-' + r.id, day: 0, tm: r.tm!, to: `visit/${r.id}`, t: L('Руководитель добавил визит', 'Басшы сапар қосты', 'Your manager added a visit'), d })
  }
  live.sort((a, b) => b.tm.localeCompare(a.tm))

  const yesterday = SM.shops().filter((x: any) => x.since === SM.addDays(SM.TODAY, -1) && connectedById(x.id) === me), v5 = visits().find(r => r.id === 'v5'), plan = planOf(thisMonth(), me)
  const tomorrow = SM.addDays(SM.TODAY, 1), last = pastMonths()[0], n = dayVisits(tomorrow).length
  const seeded: Item[] = [
    ...(v5 && !moveOf(v5) ? [{ id: 'a1', day: 0 as const, tm: '08:30', to: 'visit/v5', t: L('Руководитель добавил визит', 'Басшы сапар қосты', 'Your manager added a visit'), d: `${shopName(v5.shop)} · ${v5.time}` }] : []),
    ...(n ? [{ id: 'a2', day: 0, tm: '08:00', to: `calendar?d=${tomorrow}`, t: L('Визиты на завтра', 'Ертеңгі сапарлар', 'Visits tomorrow'), d: L(`Запланировано: ${n}`, `Жоспарланған: ${n}`, `Planned: ${n}`) }] : []),
    ...yesterday.map((x: any): Item => ({ id: 'on-' + x.id, day: 1, tm: '12:20', to: `clients/${x.id}`, read: true, t: L('Магазин активирован', 'Дүкен белсендірілді', 'Shop activated'), d: `${shopName(x.id)} · +${SM.money(rates.onboard)}` })),
    ...(last && bonusOf(last) ? [{ id: 'a4', day: 2 as const, tm: SM.date('2026-12-01'), to: 'plan/history', read: true, t: L('Бонус за ноябрь', 'Қараша бонусы', 'November bonus'), d: SM.money(bonusOf(last)) }] : []),
    ...(plan ? [{ id: 'a5', day: 2 as const, tm: SM.date('2026-12-01'), to: 'plan', read: true, t: L('План на декабрь', 'Желтоқсан жоспары', 'December plan'), d: L(`Подключить магазинов: ${plan}`, `Қосылатын дүкен: ${plan}`, `Shops to activate: ${plan}`) }] : []),
  ]
  return [...live, ...seeded]
}

/** Courier: orders the warehouse puts in the van. */
function courierItems(): Item[] {
  const me = SM.courierMe()
  const live: Item[] = Object.entries(SM.S.load as Record<string, { cell: number; tm: string } | null>)
    .flatMap(([id, l]) => (l && SM.order(id) ? [[id, l] as const] : []))
    .filter(([id]) => ['shipping', 'delivered'].includes(SM.order(id).status) && SM.courierOf(SM.order(id)).id === me)
    .map(([id, l]) => ({ id: 'load-' + id, day: 0, tm: SM.hist(id).shipping ?? l.tm, to: `courier/${id}`, t: L('Новый заказ в машине', 'Көлікте жаңа тапсырыс', 'New order in the van'), d: `${id} · ${L('ячейка', 'ұяшық', 'cell')} ${l.cell}` }))
  for (const h of cashShift().accepted) live.push({ id: 'cash-' + h.id, day: 0, tm: h.ok!, to: 'courier/cash', t: L('Кассир принял деньги', 'Кассир ақшаны қабылдады', 'The cashier accepted the cash'), d: SM.money(h.fact ?? h.sum) + ((h.fact ?? h.sum) < h.sum ? ` · ${L('не хватило', 'жетпеді', 'short by')} ${SM.money(h.sum - h.fact!)}` : '') })
  for (const g of returnsState().done) live.push({ id: 'back-' + g.id, day: 0, tm: g.ok!, to: 'courier/van', t: L('Склад принял возврат', 'Қойма қайтаруды қабылдады', 'The warehouse accepted the returns'), d: L(`Позиций: ${g.lines.length}`, `Позиция: ${g.lines.length}`, `Items: ${g.lines.length}`) })
  live.sort((a, b) => b.tm.localeCompare(a.tm))
  const morning = myOrders().filter(o => !SM.S.load[o.id]), n = morning.length
  return [...live, ...(n ? [
    { id: 'c1', day: 0, tm: SM.D.trips0[SM.D.load0[morning[0].id].veh].out, to: 'courier', t: L('Машина загружена', 'Көлік тиелді', 'The van is loaded'), d: L(`Заказов: ${n}`, `Тапсырыс: ${n}`, `Orders: ${n}`) },
  ] : [])]
}

export const staffNotifs = (): Notif[] => (role() === 'agent' ? agentItems() : courierItems()).map(({ read, ...n }) => ({ ...n, u: !read && !readIds().includes(n.id) }))
export const staffUnread = (): number => staffNotifs().filter(n => n.u).length
export const readStaff = (ids: string[]) => { SM.S.agRead = [...new Set([...readIds(), ...ids])]; SM.save() }
