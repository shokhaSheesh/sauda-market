import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import type { Notif } from '../shop/Notifications'
import { BONUS, bonusOf, dayVisits, pastMonths, visits } from './agentData'
import { ownerOf } from './clientData'
import { cashShift, returnsState, myOrders } from './courierData'
import { role } from './role'

type Item = Omit<Notif, 'u'> & { read?: boolean }
const readIds = (): string[] => SM.S.agRead || []
const shopName = (id: string): string => SM.nm(SM.shop(id).name)

/** Agent: what happened in this demo session (activations, orders), then the seeded rows. */
function agentItems(): Item[] {
  const live: Item[] = []
  for (const [shop, tm] of Object.entries(SM.S.onb as Record<string, string>))
    live.push({ id: 'onb-' + shop, day: 0, tm, to: `clients/${shop}`, t: L('Магазин активирован', 'Дүкен белсендірілді', 'Shop activated'), d: `${shopName(shop)} · +${SM.money(BONUS.onboard)}` })
  for (const r of visits()) {
    const v = SM.S.visits[r.id]
    if (v?.order && SM.S.onb[r.shop]) live.push({ id: 'first-' + v.order, day: 0, tm: v.steps.order, to: `clients/${r.shop}`, t: L('Первый заказ клиента', 'Клиенттің алғашқы тапсырысы', 'Client’s first order'), d: `${shopName(r.shop)} · +${SM.money(BONUS.first)}` })
  }
  for (const o of SM.S.orders as any[])
    if (o.src !== 'rep' && ownerOf(o.shop) === SM.D.agentMe) live.push({ id: 'ord-' + o.id, day: 0, tm: o.time ?? '', to: `clients/${o.shop}/orders`, t: L('Клиент сделал заказ', 'Клиент тапсырыс берді', 'A client placed an order'), d: `${shopName(o.shop)} · ${SM.money(o.total)}` })
  live.sort((a, b) => b.tm.localeCompare(a.tm))

  const tomorrow = SM.addDays(SM.TODAY, 1), last = pastMonths()[0], n = dayVisits(tomorrow).length
  const seeded: Item[] = [
    { id: 'a1', day: 0, tm: '08:30', to: 'visit/v5', t: L('Руководитель добавил визит', 'Басшы сапар қосты', 'Your manager added a visit'), d: `${shopName('s2')} · 15:30` },
    ...(n ? [{ id: 'a2', day: 0, tm: '08:00', to: `calendar?d=${tomorrow}`, t: L('Визиты на завтра', 'Ертеңгі сапарлар', 'Visits tomorrow'), d: L(`Запланировано: ${n}`, `Жоспарланған: ${n}`, `Planned: ${n}`) }] : []),
    { id: 'a3', day: 1, tm: '16:20', to: 'clients/s9', read: true, t: L('Магазин активирован', 'Дүкен белсендірілді', 'Shop activated'), d: `${shopName('s9')} · +${SM.money(BONUS.onboard)}` },
    { id: 'a4', day: 2, tm: SM.date('2026-12-01'), to: 'plan/history', read: true, t: L('Бонус за ноябрь', 'Қараша бонусы', 'November bonus'), d: SM.money(bonusOf(last)) },
    { id: 'a5', day: 2, tm: SM.date('2026-12-01'), to: 'plan', read: true, t: L('План на декабрь', 'Желтоқсан жоспары', 'December plan'), d: L(`Подключить магазинов: ${SM.agent().plan}`, `Қосылатын дүкен: ${SM.agent().plan}`, `Shops to activate: ${SM.agent().plan}`) },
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
