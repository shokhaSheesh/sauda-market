import { SM } from '../../sm'
import { L } from '../../sm/useSM'
import { dirLabel } from '../../sm/directories'
import { whById, whName } from '../../sm/warehouses'
import { ownerName } from '../agent/clientData'
import { orderLines, payNote, toCollect, whyText } from '../agent/courierData'
import { orderArea, streetOf, toOf, whOf } from '../shop/orderPoint'
import { who } from './access'
import { RUN, type Run } from './delivery/deliveryData'
import { gotOf, RET, WHERE, whereOf, whOfRet, type RetRow } from './returns/returnData'
import { payable, refundOf, vanOf } from './orders/orderData'
import { PICK, pickLines, pickState } from './picking/pickData'
import { pickOf } from './picking/pickState'
import type { Cor } from './stock/correctionData'
import { INV, invLines, whatText, type Inv } from './stock/inventoryData'
import { byName, diffOf, facOf, qtyOf, RECV, recvState, whOfPO, type Line, type PO } from './supply/supplyData'
import type { Doc } from './ui/Excel'
import { conf } from '../../sm/settings'
import { paidOf, type Invoice } from '../../sm/invoices'
import { monthTitle } from '../../ui/MonthCalendar'
import { INV as INVOICE, invState } from './clients/clientsData'
import { invoiceOrder, leftOf } from './finance/invoiceData'
import { facLeft, facPaid, pctOf, SETTLE, settleState, type Settle } from './finance/settleData'
import type { Val } from './ui/xlsx'

/* One document = one Excel file: its details on top, its products below. */
const product = (): [string, string] => [L('Товар', 'Тауар', 'Product'), L('Штрихкод', 'Штрихкод', 'Barcode')]
const nameOf = (pid: string): [string, string] => [SM.pname(pid), SM.prod(pid).barcode]
const unitOf = (pid: string): string => SM.unit(SM.prod(pid).unit)
const QTY = () => L('Количество', 'Саны', 'Quantity'), UNIT = () => L('Единица', 'Бірлігі', 'Unit'), STATUS = () => L('Статус', 'Күйі', 'Status')
const clientOf = (o: any): string => SM.nm(SM.shop(o.shop).name)
const sheet = () => L('Товары', 'Тауарлар', 'Items')
const WH = (id: string): [string, Val] => [L('Склад', 'Қойма', 'Warehouse'), whName(id)]
const where = (o: any): [string, Val][] => {
  const v = vanOf(o)
  return [
    [L('Клиент', 'Клиент', 'Client'), clientOf(o)],
    [L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), streetOf(toOf(o))],
    [L('Район', 'Аудан', 'District'), dirLabel('districts', orderArea(o))],
    [L('Комментарий', 'Түсініктеме', 'Note'), o.note], WH(whOf(o)),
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
export function supplyDoc(f: string, wh: string, date: string, lines: Line[], status: string, p?: PO): Doc {
  const name: string = SM.nm(facOf(f).name)
  return { name: p?.id ?? `${name} ${date}`, sheets: [{
    name: sheet(),
    info: [
      [L('Производитель', 'Өндіруші', 'Producer'), name], [L('Заказ', 'Тапсырыс', 'Order'), p?.id], [L('На дату', 'Күні', 'For'), date], [STATUS(), status], WH(wh), [L('Адрес склада', 'Қойма мекенжайы', 'Warehouse address'), whById(wh).addr],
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
      [L('Поставка', 'Жеткізілім', 'Delivery'), p.id], [L('Производитель', 'Өндіруші', 'Producer'), SM.nm(facOf(p.f).name)], WH(whOfPO(p)), [STATUS(), RECV[recvState(p)].t()],
      [L('Машина', 'Көлік', 'Truck'), p.truck], [L('Ожидается', 'Күтіледі', 'Expected'), p.eta],
      [L('Начата', 'Басталды', 'Started'), r && `${p.recvDate}T${r.start}`], [L('Завершена', 'Аяқталды', 'Finished'), r?.done && `${p.recvDate}T${r.done}`], [L('Принимает', 'Қабылдаушы', 'Received by'), r && byName(r.by)],
    ],
    head: [...product(), L('Ячейка', 'Ұяшық', 'Cell'), UNIT(), L('Заказано', 'Тапсырылды', 'Ordered'), ...(r ? [L('Принято', 'Қабылданды', 'Received'), L('Разница', 'Айырма', 'Difference'), L('Брак', 'Ақау', 'Damaged'), L('Годен до', 'Жарамды', 'Best before')] : [])],
    rows: p.lines.map(l => [...nameOf(l.pid), SM.cellOf(l.pid, whOfPO(p)), unitOf(l.pid), qtyOf(l), ...(r ? [r.got[l.pid] ?? 0, diffOf(p, l), r.bad[l.pid] ?? 0, r.exp[l.pid] ?? ''] : [])]),
  }] }
}

export function returnDoc({ r, st }: RetRow): Doc {
  const c = SM.couriers().find((x: any) => x.id === r.by), v = SM.vehicles().find((x: any) => x.id === r.veh), counted = st !== 'van', name: string = SM.nm(c?.name ?? '')
  return { name: `${L('Возврат', 'Қайтару', 'Return')} ${r.id || name}`, sheets: [{
    name: sheet(),
    info: [
      [L('Возврат', 'Қайтару', 'Return'), r.id], WH(whOfRet(r)), [STATUS(), RET[st].t()], [L('Доставщик', 'Курьер', 'Courier'), name], [L('Машина', 'Көлік', 'Van'), v?.plate],
      [L('Сдан', 'Тапсырылды', 'Handed in'), r.tm && `${r.date}T${r.tm}`], [L('Принят', 'Қабылданды', 'Accepted'), r.ok && `${r.date}T${r.ok}`], [L('Принял', 'Қабылдаған', 'Accepted by'), r.who && who(r.who)],
    ],
    head: [...product(), L('Заказ', 'Тапсырыс', 'Order'), L('Клиент', 'Клиент', 'Client'), L('Причина', 'Себебі', 'Reason'), UNIT(), L('Вернули', 'Қайтарылды', 'Returned'), ...(counted ? [L('Принято', 'Қабылданды', 'Received'), L('Куда', 'Қайда', 'Goes to')] : [])],
    rows: r.lines.map(l => [...nameOf(l.pid), l.o, clientOf(SM.order(l.o)), whyText(l.why), unitOf(l.pid), l.n, ...(counted ? [gotOf(r, l), WHERE().find(w => w[0] === whereOf(r, l))![1]] : [])]),
  }] }
}

/** Route sheet of a courier. */
export function routeDoc(r: Run): Doc {
  const line = (o: any): Val[] => [o.id, clientOf(o), SM.shop(o.shop).phone, streetOf(toOf(o)), dirLabel('districts', orderArea(o))]
  return { name: `${L('Маршрут', 'Маршрут', 'Route')} ${SM.nm(r.c.name)} ${SM.TODAY}`, sheets: [{
    name: L('Маршрут', 'Маршрут', 'Route'),
    info: [WH(whOf([...r.list, ...r.failed][0].o)), [L('Доставщик', 'Курьер', 'Courier'), SM.nm(r.c.name)], [L('Телефон', 'Телефон', 'Phone'), r.c.phone], [L('Машина', 'Көлік', 'Van'), r.van?.plate], [STATUS(), RUN[r.st].t()]],
    head: ['№', L('Заказ', 'Тапсырыс', 'Order'), L('Клиент', 'Клиент', 'Client'), L('Телефон', 'Телефон', 'Phone'), L('Адрес доставки', 'Жеткізу мекенжайы', 'Delivery address'), L('Район', 'Аудан', 'District'), L('План', 'Жоспар', 'Planned'), L('Факт', 'Нақты', 'Actual'),
      L('Оплата', 'Төлем', 'Payment'), L('Получить, ₸', 'Алу керек, ₸', 'To collect, ₸'), L('Получено, ₸', 'Алынды, ₸', 'Collected, ₸'), STATUS()],
    rows: [
      ...r.list.map(({ o, n, eta }): Val[] => { const se = SM.settleOf(o.id), done = o.status === 'delivered'; return [n, ...line(o), eta, done ? se?.tm : '', done && se?.amount ? SM.tx(SM.D.pays[se.how]) : payNote(o), done ? 0 : toCollect(o), done ? se?.amount ?? 0 : 0, SM.status(o.status)] }),
      ...r.failed.map(({ o, f }): Val[] => ['', ...line(o), '', f.tm, '', '', '', `${L('Не доставлен', 'Жеткізілмеді', 'Not delivered')}: ${dirLabel('failReasons', f.why)}`]),
    ],
  }] }
}

export function pickDoc(o: any): Doc {
  const st = pickState(o), p = st === 'work' || st === 'done' ? pickOf(o.id) : undefined
  return { name: `${L('Сборка', 'Жинау', 'Picking')} ${o.id}`, sheets: [{
    name: sheet(),
    info: [
      [L('Заказ', 'Тапсырыс', 'Order'), o.id], [STATUS(), st && PICK[st].t()], ...where(o),
      [L('Сборщик', 'Жинаушы', 'Picker'), p && who(p.by)], [L('Начата', 'Басталды', 'Started'), p && `${p.date}T${p.start}`], [L('Завершена', 'Аяқталды', 'Finished'), p?.done && `${p.date}T${p.done}`],
    ],
    head: [L('Ячейка', 'Ұяшық', 'Cell'), ...product(), UNIT(), L('Нужно', 'Керек', 'Needed'), L('Собрано', 'Жиналды', 'Picked')],
    rows: pickLines(o).map(l => [l.cell, ...nameOf(l.pid), unitOf(l.pid), l.need, p ? l.got : 0]),
  }] }
}

/** Count sheet: before counting it can be printed and filled in by hand. */
export function inventoryDoc(i: Inv): Doc {
  return { name: `${L('Инвентаризация', 'Түгендеу', 'Inventory')} ${i.id}`, sheets: [{
    name: sheet(),
    info: [
      [L('Инвентаризация', 'Түгендеу', 'Inventory'), i.id], WH(i.wh), [L('Что считают', 'Не саналады', 'What is counted'), whatText(i)], [STATUS(), INV(i).t],
      [L('Начата', 'Басталды', 'Started'), `${i.date}T${i.tm}`], [L('Завершена', 'Аяқталды', 'Finished'), i.done && `${i.done.date}T${i.done.tm}`], [L('Кто', 'Кім', 'By'), who(i.done?.by ?? i.by)],
    ],
    head: [L('Ячейка', 'Ұяшық', 'Cell'), ...product(), UNIT(), L('Должно быть', 'Болуы керек', 'Should be'), L('По факту', 'Іс жүзінде', 'Counted'), L('Разница', 'Айырма', 'Difference')],
    rows: invLines(i).map(l => [l.cell, ...nameOf(l.pid), unitOf(l.pid), l.sys, l.fact ?? '', l.fact == null ? '' : l.diff]),
  }] }
}

export function correctionDoc(c: Cor): Doc {
  return { name: `${L('Корректировка', 'Түзету', 'Correction')} ${c.id}`, sheets: [{
    name: sheet(),
    info: [
      [L('Корректировка', 'Түзету', 'Correction'), c.id], [L('Дата', 'Күні', 'Date'), `${c.date}T${c.tm}`], WH(c.wh), [L('Причина', 'Себебі', 'Reason'), dirLabel('correctReasons', c.why)],
      [L('Комментарий', 'Түсініктеме', 'Note'), c.note], [L('Кто', 'Кім', 'By'), who(c.by)],
    ],
    head: [...product(), UNIT(), L('Было', 'Болған', 'Was'), L('Стало', 'Болды', 'Now'), L('Изменение', 'Өзгеріс', 'Change')],
    rows: c.lines.map(l => [...nameOf(l.pid), unitOf(l.pid), l.was, l.now, l.now - l.was]),
  }] }
}

export function invoiceDoc(d: Invoice): Doc {
  const s = SM.shop(d.shop), c = conf()
  return { name: `${L('Счёт', 'Шот', 'Invoice')} ${d.order}`, sheets: [{
    name: sheet(),
    info: [
      [L('Заказ', 'Тапсырыс', 'Order'), d.order], [STATUS(), INVOICE[invState(d)].t()], [L('Выставлен', 'Шығарылды', 'Issued'), d.issued], [L('Оплатить до', 'Төлеу мерзімі', 'Due'), d.due],
      [L('Получатель', 'Алушы', 'Payee'), SM.nm(c.legal)], [L('БИН получателя', 'Алушы БСН', 'Payee’s BIN'), c.bin], [L('ИИК', 'ЖСК', 'IBAN'), c.iik], [L('Банк', 'Банк', 'Bank'), c.bank], [L('БИК', 'БСК', 'BIC'), c.bik],
      [L('Плательщик', 'Төлеуші', 'Payer'), SM.nm(s.legal)], [L('БИН плательщика', 'Төлеуші БСН', 'Payer’s BIN'), s.bin],
      [L('Сумма, ₸', 'Сомасы, ₸', 'Amount, ₸'), d.amount], [L('Оплачено, ₸', 'Төленді, ₸', 'Paid, ₸'), paidOf(d)], [L('Осталось, ₸', 'Қалды, ₸', 'Left, ₸'), leftOf(d)],
    ],
    head: [...product(), QTY(), UNIT(), L('Цена, ₸', 'Бағасы, ₸', 'Price, ₸'), L('Сумма, ₸', 'Сомасы, ₸', 'Total, ₸')],
    rows: (invoiceOrder(d)?.items ?? []).map((i: any) => [...nameOf(i.pid), i.qty, unitOf(i.pid), i.gift ? 0 : i.price, i.gift ? 0 : i.qty * i.price]),
  }] }
}

/** The month's act with a producer. */
export function settleDoc(s: Settle): Doc {
  const f = facOf(s.f), c = conf(), run = settleState(s) === 'run'
  return { name: `${L('Акт', 'Акт', 'Act')} ${SM.nm(f.name)} ${s.ym}`, sheets: [{
    name: sheet(),
    info: [
      [L('Производитель', 'Өндіруші', 'Producer'), SM.nm(f.legal || f.name)], [L('БИН', 'БСН', 'BIN'), f.bin], [L('Договор', 'Шарт', 'Contract'), f.contract], [L('Получатель', 'Алушы', 'Payee'), SM.nm(c.legal)], [L('БИН получателя', 'Алушы БСН', 'Payee’s BIN'), c.bin],
      [L('Месяц', 'Ай', 'Month'), monthTitle(s.ym)], [STATUS(), SETTLE[settleState(s)].t()], [L('Доставлено, ₸', 'Жеткізілді, ₸', 'Delivered, ₸'), s.sum], [L('Кешбек, ₸', 'Кешбэк, ₸', 'Cashback, ₸'), s.fee],
      [L('Оплачено, ₸', 'Төленді, ₸', 'Paid, ₸'), run ? '' : facPaid(s)], [L('Осталось, ₸', 'Қалды, ₸', 'Left, ₸'), run ? '' : facLeft(s)],
    ],
    head: [...product(), L('Упаковок', 'Қаптама', 'Packs'), L('Доставлено, ₸', 'Жеткізілді, ₸', 'Delivered, ₸'), '%', L('Кешбек, ₸', 'Кешбэк, ₸', 'Cashback, ₸')],
    rows: s.lines.map(l => [...nameOf(l.pid), l.qty, l.sum, pctOf(l.sum, l.fee), l.fee]),
  }] }
}
