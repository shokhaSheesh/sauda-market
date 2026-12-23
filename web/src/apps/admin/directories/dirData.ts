import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { dirList, districtOf, dropDirItem, saveDirItem, visitSteps, type DirItem, type DirKey } from '../../../sm/directories'
import { openWhs, whOfArea, whs } from '../../../sm/warehouses'
import { allVisits, recOf } from '../../agent/agentData'
import { orderArea } from '../../shop/orderPoint'
import { allPoints, areaOf } from '../../shop/storePoint'
import { clients, tillOf } from '../clients/clientsData'
import { failOf } from '../delivery/deliveryData'
import { vans } from '../delivery/loadData'
import { retItems } from '../returns/returnData'
import { cors } from '../stock/correctionData'

/** Directories in the order of the list: name, where the options are chosen, what «used» counts. */
export const DIRS: { key: DirKey; t: () => string; where: () => string; of: () => string }[] = [
  { key: 'outletTypes', t: () => L('Типы точек', 'Нүкте түрлері', 'Outlet types'), where: () => L('Агент при подключении, карточка клиента', 'Агент қосқанда, клиент картасы', 'Agent’s sign-up form, client page'), of: () => L('Клиенты', 'Клиенттер', 'Clients') },
  { key: 'tills', t: () => L('Кассы', 'Кассалар', 'Tills'), where: () => L('Агент при подключении, карточка клиента', 'Агент қосқанда, клиент картасы', 'Agent’s sign-up form, client page'), of: () => L('Клиенты', 'Клиенттер', 'Clients') },
  { key: 'districts', t: () => L('Районы', 'Аудандар', 'Districts'), where: () => L('Адреса, агенты, машины, склады', 'Мекенжайлар, агенттер, көліктер, қоймалар', 'Addresses, agents, vans, warehouses'), of: () => L('Записи', 'Жазбалар', 'Records') },
  { key: 'units', t: () => L('Единицы товара', 'Тауар бірліктері', 'Product units'), where: () => L('Карточка товара', 'Тауар картасы', 'Product page'), of: () => L('Товары', 'Тауарлар', 'Products') },
  { key: 'attrs', t: () => L('Параметры вариантов', 'Нұсқа параметрлері', 'Variation parameters'), where: () => L('Карточка товара, шаг «Варианты»', 'Тауар картасы, «Нұсқалар» қадамы', 'Product page, “Variations” step'), of: () => L('Товары', 'Тауарлар', 'Products') },
  { key: 'specs', t: () => L('Характеристики', 'Сипаттамалар', 'Characteristics'), where: () => L('Карточка товара, шаг «Характеристики»', 'Тауар картасы, «Сипаттамалар» қадамы', 'Product page, “Characteristics” step'), of: () => L('Товары', 'Тауарлар', 'Products') },
  { key: 'trainSteps', t: () => L('Шаги обучения', 'Оқыту қадамдары', 'Training steps'), where: () => L('Визит агента', 'Агент сапары', 'Agent’s visit'), of: () => L('Визиты', 'Сапарлар', 'Visits') },
  { key: 'cancelReasons', t: () => L('Причины отмены', 'Жою себептері', 'Cancel reasons'), where: () => L('Отмена заказа в панели', 'Панельде тапсырысты жою', 'Cancelling an order in the panel'), of: () => L('Заказы', 'Тапсырыстар', 'Orders') },
  { key: 'returnReasons', t: () => L('Причины возврата', 'Қайтару себептері', 'Return reasons'), where: () => L('Доставщик при передаче заказа', 'Курьер тапсырысты бергенде', 'Courier, at the handover'), of: () => L('Возвраты', 'Қайтарулар', 'Returns') },
  { key: 'failReasons', t: () => L('Причины недоставки', 'Жеткізілмеу себептері', 'Failed delivery reasons'), where: () => L('Доставка, «Не доставлен»', 'Жеткізу, «Жеткізілмеді»', 'Delivery, “Not delivered”'), of: () => L('Заказы', 'Тапсырыстар', 'Orders') },
  { key: 'writeOffReasons', t: () => L('Причины списания', 'Есептен шығару себептері', 'Write-off reasons'), where: () => L('Списание в остатках', 'Қалдықтардан шығару', 'Writing off from stock'), of: () => L('Списания', 'Шығарулар', 'Write-offs') },
  { key: 'correctReasons', t: () => L('Причины корректировки', 'Түзету себептері', 'Correction reasons'), where: () => L('Корректировка', 'Түзету', 'Corrections'), of: () => L('Корректировки', 'Түзетулер', 'Corrections') },
]

const cardsWith = (test: (p: any) => boolean): number => new Set((SM.D.products as any[]).filter(test).map(p => p.gid || p.id)).size
/** How many records use an option. */
export function usedIn(key: DirKey): (id: string) => number {
  switch (key) {
    case 'outletTypes': { const l = clients(); return id => l.filter(c => c.type === id).length }
    case 'tills': { const l = clients(); return id => l.filter(c => tillOf(c) === id).length }
    case 'districts': {
      const l: string[] = [...clients().map(c => districtOf(c.id)), ...allPoints().map(areaOf), ...SM.agents().flatMap((a: any) => a.areas), ...vans().flatMap(v => v.areas), ...SM.orders().map((o: any) => orderArea(o))]
      return id => l.filter(a => a === id).length
    }
    case 'units': return id => cardsWith(p => p.unit === id)
    case 'attrs': return id => (SM.D.cards as any[]).filter(c => c.axes.some((a: any) => a.id === id)).length
    case 'specs': return id => cardsWith(p => (p.specs ?? []).some((s: any) => s.id === id))
    case 'trainSteps': { const l = allVisits().map(recOf).filter(r => !!r); return id => l.filter(r => visitSteps(r).some(s => s.id === id)).length }
    case 'cancelReasons': return id => Object.values(SM.S.cancelWhy).filter(w => w === id).length
    case 'returnReasons': {
      const l = new Map<string, string>()
      for (const [o, s] of Object.entries(SM.settles() as Record<string, any>)) for (const [pid, back] of Object.entries((s.back ?? {}) as Record<string, any[]>)) for (const b of back) l.set(`${o}/${pid}/${b.why}`, b.why)
      for (const { l: b } of retItems()) l.set(`${b.o}/${b.pid}/${b.why}`, b.why)
      return id => [...l.values()].filter(w => w === id).length
    }
    case 'failReasons': {
      const l = new Map<string, string>(retItems().map(x => [x.l.o, x.l.why]))
      for (const o of Object.keys(SM.S.fails)) l.set(o, failOf(o)!.why)
      return id => [...l.values()].filter(w => w === id).length
    }
    case 'writeOffReasons': return id => SM.S.moves.filter((m: any) => m.kind === 'off' && m.why === id).length
    case 'correctReasons': return id => cors().filter(c => c.why === id).length
  }
}

/** The programs work with these options, so they always stay. */
const LOCKED: Partial<Record<DirKey, string[]>> = { tills: ['none', 'other'] }
export const isLocked = (key: DirKey, id?: string): boolean => !!id && !!LOCKED[key]?.includes(id)
export const lastOn = (key: DirKey, id?: string): boolean => !dirList(key).some(x => !x.off && x.id !== id)
/** What the option does besides its name. */
export const hintOf = (key: DirKey, id?: string): string =>
  key === 'trainSteps' && (id === 'install' || id === 'login') ? L('Отмечается само, когда клиент подключился по QR.', 'Клиент QR арқылы қосылғанда өзі белгіленеді.', 'Ticked by itself when the client connects by QR.')
    : key === 'returnReasons' && id === 'short' ? L('Такой товар не приезжал, поэтому склад не ждёт его обратно.', 'Мұндай тауар келмеген, сондықтан қойма оны қайтаруды күтпейді.', 'These goods never arrived, so the warehouse doesn’t expect them back.')
    : key === 'returnReasons' && (id === 'broken' || id === 'expiry') ? L('При приёмке возврата склад по умолчанию списывает.', 'Қайтаруды қабылдағанда қойма әдепкіде есептен шығарады.', 'Written off by default when the warehouse accepts the return.') : ''

/** A district always belongs to one warehouse. */
export const whOfDistrict = (id?: string): string => (id ? whOfArea(id) : openWhs().length === 1 ? openWhs()[0].id : '')
export function saveOption(key: DirKey, item: Omit<DirItem, 'id'> & { id?: string }, wh?: string): string {
  const id = saveDirItem(key, item)
  if (key === 'districts' && wh) giveDistrict(id, wh)
  return id
}
function giveDistrict(id: string, wh?: string) {
  for (const w of whs()) {
    const has = w.areas.includes(id)
    if (has !== (w.id === wh)) SM.S.whs[w.id] = { ...w, areas: has ? w.areas.filter(a => a !== id) : [...w.areas, id] }
  }
  SM.save()
}
export function dropOption(key: DirKey, id: string) {
  if (key === 'districts') giveDistrict(id)
  dropDirItem(key, id)
}
