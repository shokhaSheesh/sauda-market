import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { dirLabel } from '../../sm/directories'
import { ownerName } from '../agent/clientData'
import { orderLines } from '../agent/courierData'
import { orderArea, streetOf, toOf } from '../shop/orderPoint'
import { roleName } from './access'
import { payable, refundOf, vanOf } from './orders/orderData'
import { PICK, pickLines, pickState } from './picking/pickData'
import { pickOf } from './picking/pickState'
import { byName, diffOf, facOf, qtyOf, RECV, recvState, type Line, type PO } from './supply/supplyData'
import type { Doc } from './ui/Excel'
import type { Val } from './ui/xlsx'

/* One document = one Excel file: its details on top, its products below. */
const product = (): [string, string] => [L('Товар', 'Тауар', 'Product'), L('Штрихкод', 'Штрихкод', 'Barcode')]
const nameOf = (pid: string): [string, string] => [SM.pname(pid), SM.prod(pid).barcode]
const unitOf = (pid: string): string => SM.unit(SM.prod(pid).unit)
const QTY = () => L('Количество', 'Саны', 'Quantity'), UNIT = () => L('Единица', 'Бірлігі', 'Unit'), STATUS = () => L('Статус', 'Күйі', 'Status')
const clientOf = (o: any): string => SM.nm(SM.shop(o.shop).name)
const sheet = () => L('Товары', 'Тауарлар', 'Items')
const where = (o: any): [string, Val][] => {
  const v = vanOf(o)
  return [
    [L('Клиент', 'Клиент', 'Client'), clientOf(o)],
    [L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), streetOf(toOf(o))],
    [L('Район', 'Аудан', 'District'), dirLabel('districts', orderArea(o))],
    [L('Комментарий', 'Түсініктеме', 'Note'), o.note],
    [L('Машина', 'Көлік', 'Van'), v?.plate], [L('Ячейка в машине', 'Көліктегі ұяшық', 'Cell in the van'), v?.cell],
  ]
}

export function orderDoc(o: any): Doc {
  const s = SM.shop(o.shop), lines = orderLines(o), back = lines.some(l => l.ret), bonus = (o.bonus || 0) + (o.cb || 0)
  return { name: o.id, sheets: [{
    name: sheet(),
    info: [
      [L('Заказ', 'Тапсырыс', 'Order'), o.id], [L('Оформлен', 'Рәсімделді', 'Placed'), `${o.date}T${o.time}`], [STATUS(), SM.status(o.status)],
      ...where(o), [L('БИН', 'БСН', 'BIN'), s.bin], [L('Телефон', 'Телефон', 'Phone'), s.phone], [L('Агент', 'Агент', 'Agent'), ownerName(o.shop)],
      [L('Источник', 'Дереккөз', 'Source'), SM.tx(SM.D.sources[o.src])], [L('Оплата', 'Төлем', 'Payment'), SM.tx(SM.D.pays[o.pay])],
      ...(bonus ? [[L('Товары, ₸', 'Тауарлар, ₸', 'Goods, ₸'), o.total], [L('Оплачено кешбеком, ₸', 'Кешбэкпен төленді, ₸', 'Paid with cashback, ₸'), bonus]] as [string, Val][] : []),
      [L('К оплате, ₸', 'Төлеуге, ₸', 'To pay, ₸'), payable(o)], [L('Вернуть клиенту, ₸', 'Клиентке қайтару, ₸', 'Refund due, ₸'), refundOf(o) || ''],
    ],
    head: [...product(), L('Производитель', 'Өндіруші', 'Producer'), QTY(), UNIT(), L('Цена, ₸', 'Бағасы, ₸', 'Price, ₸'), L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), L('Подарок', 'Сыйлық', 'Gift'), ...(back ? [L('Возврат', 'Қайтару', 'Returned')] : [])],
    rows: lines.map(({ i, ret }) => [...nameOf(i.pid), SM.nm(facOf(SM.prod(i.pid).factory).name), i.qty, unitOf(i.pid), i.gift ? 0 : i.price, i.gift ? 0 : i.qty * i.price, i.gift ? L('да', 'иә', 'yes') : '', ...(back ? [ret?.reduce((t, r) => t + r.n, 0) ?? ''] : [])]),
  }] }
}

/** What the factory gets: products and totals, no clients. `p` is absent until the order is sent. */
export function supplyDoc(f: string, date: string, lines: Line[], status: string, p?: PO): Doc {
  const name: string = SM.nm(facOf(f).name)
  return { name: p?.id ?? `${name} ${date}`, sheets: [{
    name: sheet(),
    info: [
      [L('Производитель', 'Өндіруші', 'Producer'), name], [L('Заказ', 'Тапсырыс', 'Order'), p?.id], [L('На дату', 'Күні', 'For'), date], [STATUS(), status],
      [L('Отправлен', 'Жіберілді', 'Sent'), p && `${p.date}T${p.tm}`], [L('Машина', 'Көлік', 'Truck'), p?.truck], [L('Ожидается', 'Күтіледі', 'Expected'), p?.eta],
      [L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸'), lines.reduce((t, l) => t + l.paid * l.price, 0)],
    ],
    head: [...product(), QTY(), UNIT(), L('В подарок', 'Сыйлыққа', 'Gifts'), L('Цена, ₸', 'Бағасы, ₸', 'Price, ₸'), L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸')],
    rows: lines.map(l => [...nameOf(l.pid), qtyOf(l), unitOf(l.pid), l.gift, l.price, l.paid * l.price]),
  }] }
}

export function recvDoc(p: PO): Doc {
  const r = p.recv
  return { name: `${L('Приёмка', 'Қабылдау', 'Receiving')} ${p.id}`, sheets: [{
    name: sheet(),
    info: [
      [L('Поставка', 'Жеткізілім', 'Delivery'), p.id], [L('Производитель', 'Өндіруші', 'Producer'), SM.nm(facOf(p.f).name)], [STATUS(), RECV[recvState(p)].t()],
      [L('Машина', 'Көлік', 'Truck'), p.truck], [L('Ожидается', 'Күтіледі', 'Expected'), p.eta],
      [L('Начата', 'Басталды', 'Started'), r && `${p.recvDate}T${r.start}`], [L('Завершена', 'Аяқталды', 'Finished'), r?.done && `${p.recvDate}T${r.done}`], [L('Принимает', 'Қабылдаушы', 'Received by'), r && byName(r.by)],
    ],
    head: [...product(), L('Ячейка', 'Ұяшық', 'Cell'), UNIT(), L('Заказано', 'Тапсырылды', 'Ordered'), ...(r ? [L('Принято', 'Қабылданды', 'Received'), L('Разница', 'Айырма', 'Difference'), L('Брак', 'Ақау', 'Damaged'), L('Годен до', 'Жарамды', 'Best before')] : [])],
    rows: p.lines.map(l => [...nameOf(l.pid), SM.cellOf(l.pid), unitOf(l.pid), qtyOf(l), ...(r ? [r.got[l.pid] ?? 0, diffOf(p, l), r.bad[l.pid] ?? 0, r.exp[l.pid] ?? ''] : [])]),
  }] }
}

export function pickDoc(o: any): Doc {
  const st = pickState(o), p = st === 'work' || st === 'done' ? pickOf(o.id) : undefined
  return { name: `${L('Сборка', 'Жинау', 'Picking')} ${o.id}`, sheets: [{
    name: sheet(),
    info: [
      [L('Заказ', 'Тапсырыс', 'Order'), o.id], [STATUS(), st && PICK[st].t()], ...where(o),
      [L('Сборщик', 'Жинаушы', 'Picker'), p && roleName(p.by)], [L('Начата', 'Басталды', 'Started'), p && `${p.date}T${p.start}`], [L('Завершена', 'Аяқталды', 'Finished'), p?.done && `${p.date}T${p.done}`],
    ],
    head: [L('Ячейка', 'Ұяшық', 'Cell'), ...product(), UNIT(), L('Нужно', 'Керек', 'Needed'), L('Собрано', 'Жиналды', 'Picked')],
    rows: pickLines(o).map(l => [l.cell, ...nameOf(l.pid), unitOf(l.pid), l.need, p ? l.got : 0]),
  }] }
}
