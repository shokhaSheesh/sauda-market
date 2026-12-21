import { SM } from '../../sm'

type T3 = { ru: string; kk: string; en: string }

/** Mock product descriptions (demo): one short paragraph per category, filled with brand + pack.
 *  In production this text comes from the manufacturer's product card. */
const BY_CAT: Record<string, (b: string, pack: string) => T3> = {
  drinks: (b, k) => ({
    ru: `Газированный напиток ${b} — один из самых продаваемых на полке. Поставляется блоками (${k}), удобно выставлять в холодильник у кассы. Подавать охлаждённым. Срок годности — 12 месяцев с даты производства, хранить в сухом месте без прямых солнечных лучей.`,
    kk: `${b} газдалған сусыны — сөредегі ең көп сатылатындардың бірі. Блокпен жеткізіледі (${k}), кассадағы тоңазытқышқа қоюға ыңғайлы. Салқындатып ұсыныңыз. Жарамдылық мерзімі — өндірілген күннен бастап 12 ай.`,
    en: `${b} soft drink, one of the best sellers on the shelf. Supplied in cases (${k}), easy to stock in the fridge by the till. Serve chilled. Shelf life is 12 months from production; store dry and out of direct sunlight.`,
  }),
  water: (b, k) => ({
    ru: `${b} — питьевая вода и соки для ежедневных продаж. Упаковка ${k}. Хранить при температуре от +5 до +25 °C, беречь от солнца. После вскрытия бутылки употребить в течение 3 дней.`,
    kk: `${b} — күнделікті сатуға арналған ауыз су мен шырындар. Қаптама ${k}. +5-тен +25 °C-ге дейін сақтаңыз, күннен қорғаңыз.`,
    en: `${b} drinking water and juices for everyday sales. Pack: ${k}. Store at +5 to +25 °C away from sunlight. Once opened, consume within 3 days.`,
  }),
  dairy: (b, k) => ({
    ru: `Молочная продукция ${b} из натурального молока казахстанских ферм. Упаковка ${k}. Привозим в рефрижераторе, храните при +2…+6 °C. Короткий срок годности — заказывайте под продажи 2–3 дней.`,
    kk: `${b} сүт өнімдері — қазақстандық фермалардың табиғи сүтінен. Қаптама ${k}. Рефрижератормен жеткіземіз, +2…+6 °C-те сақтаңыз.`,
    en: `${b} dairy made from natural milk from Kazakh farms. Pack: ${k}. Delivered in a refrigerated truck; keep at +2…+6 °C. Short shelf life, so order for 2–3 days of sales.`,
  }),
  snacks: (b, k) => ({
    ru: `${b} — снеки и сладости, которые берут импульсно у кассы. Упаковка ${k}. Хранить при температуре до +21 °C и влажности не выше 75%.`,
    kk: `${b} — кассада импульспен алынатын тіскебасарлар мен тәттілер. Қаптама ${k}. +21 °C-ге дейін сақтаңыз.`,
    en: `${b} snacks and sweets: impulse buys by the till. Pack: ${k}. Store below +21 °C and at humidity under 75%.`,
  }),
  tea: (b, k) => ({
    ru: `${b} — чай и кофе на каждый день. Упаковка ${k}. Хранить в сухом прохладном месте, плотно закрытым. Срок годности — 24 месяца.`,
    kk: `${b} — күнделікті шай мен кофе. Қаптама ${k}. Құрғақ салқын жерде, тығыз жабық күйде сақтаңыз.`,
    en: `${b} everyday tea and coffee. Pack: ${k}. Keep sealed in a cool, dry place. Shelf life is 24 months.`,
  }),
  grocery: (b, k) => ({
    ru: `Бакалея ${b}: базовый товар, который покупают каждый день. Упаковка ${k}. Хранить в сухом помещении при температуре до +25 °C.`,
    kk: `${b} бакалеясы: күн сайын сатып алынатын негізгі тауар. Қаптама ${k}. +25 °C-ге дейін құрғақ жерде сақтаңыз.`,
    en: `${b} grocery staple bought every day. Pack: ${k}. Store dry at up to +25 °C.`,
  }),
  chem: (b, k) => ({
    ru: `Бытовая химия ${b}. Упаковка ${k}. Хранить в недоступном для детей месте, отдельно от продуктов питания.`,
    kk: `${b} тұрмыстық химиясы. Қаптама ${k}. Балалардың қолы жетпейтін жерде, азық-түліктен бөлек сақтаңыз.`,
    en: `${b} household chemicals. Pack: ${k}. Keep out of reach of children and away from food.`,
  }),
  frozen: (b, k) => ({
    ru: `Замороженная продукция ${b} для кафе и ресторанов. Упаковка ${k}. Привозим в рефрижераторе, хранить при −18 °C и ниже, повторно не замораживать.`,
    kk: `Кафе мен мейрамханаларға арналған ${b} мұздатылған өнімі. Қаптама ${k}. −18 °C және одан төмен сақтаңыз.`,
    en: `${b} frozen food for cafés and restaurants. Pack: ${k}. Delivered refrigerated; store at −18 °C or below, do not refreeze.`,
  }),
}

export const describe = (p: any): string => {
  const f = BY_CAT[p.cat]
  return f ? SM.tx(f(SM.brand(p.brand).name, SM.tx(p.pack))) : ''
}
