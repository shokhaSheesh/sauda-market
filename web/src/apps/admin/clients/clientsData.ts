import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { districtOf, dirOptions } from '../../../sm/directories'
import { allOrdersOf } from '../../agent/orderHistory'
import { stageOf } from '../../agent/clientData'
import { setMyName, setMyPhone } from '../../shop/Account'
import { orderArea, pointsOf, setTo, streetOf, toOf } from '../../shop/orderPoint'
import { pointById, type StorePoint } from '../../shop/storePoint'
import { adminRole } from '../access'
import { digits } from '../delivery/deliveryData'

/* Clients come only from the agents' app; the panel edits them. Changes are kept in S.clients and SM.shop() applies them everywhere. */
export type Blocked = { why: string; date: string; tm: string; by: string }
export type Client = { id: string; name: string; legal: string; bin: string; type: string; pos: string | null; owner: string; phone: string; district: string; limit: number; since: string | null; blocked?: Blocked | null }
export const clients = (): Client[] => SM.shops()
export const clientById = (id: string): Client | undefined => SM.shop(id)

const patch = (id: string, p: Record<string, unknown>) => { SM.S.clients[id] = { ...SM.S.clients[id], ...p }; SM.save() }
const mine = (id: string) => id === SM.D.me.shop

/** Client's street address without the district. */
export const addrOf = (c: Client): string => streetOf({ addr: c.district } as StorePoint)
/** Till as a directory option; null means the client has none. */
export const tillOf = (c: Client): string => (!c.pos ? 'none' : dirOptions('tills').some(t => t[0] === c.pos) ? c.pos : 'other')
export const isLead = (c: Client): boolean => stageOf(c.id) === 'lead'
export const lastOrder = (id: string): string => allOrdersOf(id)[0]?.date ?? ''

export type Form = { name: string; legal: string; bin: string; type: string; till: string; owner: string; phone: string; area: string; addr: string; limit: string }
export const formOf = (c: Client): Form => ({
  name: SM.nm(c.name), legal: SM.nm(c.legal), bin: c.bin, type: c.type, till: tillOf(c), owner: SM.nm(c.owner), phone: c.phone, area: districtOf(c.id), addr: addrOf(c), limit: String(c.limit) })
/** A BIN and a phone (the sign-in) belong to one client. */
export const binTaken = (bin: string, id: string): boolean => clients().some(c => c.id !== id && c.bin === bin)
export const phoneTaken = (phone: string, id: string): boolean => clients().some(c => c.id !== id && digits(c.phone) === digits(phone))

export function saveClient(id: string, f: Form) {
  const c = clientById(id)!, was = formOf(c), p: Record<string, unknown> = {}
  // only what was really changed, so names keep their spelling in the other languages
  for (const k of ['name', 'legal', 'owner', 'phone'] as const) if (f[k].trim() !== was[k]) p[k] = f[k].trim()
  if (f.bin !== was.bin) p.bin = f.bin
  if (f.type !== was.type) p.type = f.type
  if (f.till !== was.till) p.pos = f.till === 'none' ? null : f.till === 'other' ? L('другая', 'басқа', 'other') : f.till
  if (f.limit !== was.limit) p.limit = Number(f.limit)
  if (f.addr.trim() !== was.addr || f.area !== was.area) {
    // orders that have left keep their address; the rest go to the new one
    const all = SM.orders().filter((o: any) => o.shop === id)
    for (const o of all) if (['shipping', 'delivered', 'cancelled'].includes(o.status)) setTo(o.id, toOf(o))
    const areas = new Map<string, string>(all.map((o: any) => [o.id, orderArea(o)]))
    Object.assign(p, { district: f.addr.trim(), area: f.area })
    patch(id, p)
    for (const o of all) if (o.status === 'picking' && orderArea(o) !== areas.get(o.id)) SM.S.load[o.id] = null // another district: another van
  }
  if (mine(id)) { // the owner's name and phone live in «Мои данные» of the client app
    if (p.owner) setMyName(p.owner as string)
    if (p.phone) setMyPhone(digits(p.phone as string))
  }
  patch(id, p)
}

export const setAgent = (id: string, agent: string) => patch(id, { agent })

export function setBlocked(id: string, why: string | null) {
  patch(id, { blocked: why == null ? null : { why: why.trim(), date: SM.TODAY, tm: SM.now(), by: adminRole() } })
  if (mine(id)) SM.notify('shop', { ic: 'store', go: ['cart'],
    t: SM.TL(() => why == null ? L('Заказы снова доступны', 'Тапсырыстар қайта қолжетімді', 'Orders are open again') : L('Заказы приостановлены', 'Тапсырыстар тоқтатылды', 'Orders are paused')),
    d: SM.TL(() => why == null ? L('Можно оформлять заказы', 'Тапсырыс беруге болады', 'You can place orders') : L('Свяжитесь с вашим агентом', 'Агентіңізге хабарласыңыз', 'Please contact your agent')) })
  SM.save()
}

/* ---- delivery points ---- */
export const clientPoints = (id: string): StorePoint[] => pointsOf(id)
/** Only our demo shop adds points itself, so only its points can wait for a check. */
export function approvePoint(pointId: string) {
  const p = pointById(pointId)
  if (!p?.pending) return
  p.pending = false
  SM.notify('shop', { ic: 'map', go: ['point'], t: SM.TL(() => L('Точка подтверждена', 'Нүкте расталды', 'Delivery point approved')), d: SM.TL(() => `${SM.tx(p)}, ${streetOf(p)}`) })
  SM.save()
}

/* ---- invoices ---- */
export type Invoice = { id: string; order: string; amount: number; issued: string; due: string }
export type InvState = 'late' | 'open' | 'paid'
export const INV: Record<InvState, { t: () => string; cls: string }> = {
  late: { t: () => L('Просрочен', 'Мерзімі өтті', 'Overdue'), cls: 'text-[#D92D20]' },
  open: { t: () => L('К оплате', 'Төлеуге', 'To pay'), cls: 'text-[#A35A00]' },
  paid: { t: () => L('Оплачен', 'Төленді', 'Paid'), cls: 'text-[#16803C]' },
}
export const invoices = (id: string): Invoice[] => [...SM.debtsOf(id)].sort((a: Invoice, b: Invoice) => b.issued.localeCompare(a.issued))
export const invState = (d: Invoice): InvState => (!SM.debtLeft(d) ? 'paid' : d.due < SM.TODAY ? 'late' : 'open')
