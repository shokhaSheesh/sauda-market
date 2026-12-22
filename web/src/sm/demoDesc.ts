type T3 = { ru: string; kk: string; en: string }

/** Demo product descriptions: one paragraph per category. In the admin panel every product has its own text. */
export const DEMO_DESC: Record<string, (b: string) => T3> = {
  drinks: b => ({
    ru: `Газированный напиток ${b} — один из самых продаваемых на полке. Удобно выставлять в холодильник у кассы. Подавать охлаждённым. Хранить в сухом месте без прямых солнечных лучей.`,
    kk: `${b} газдалған сусыны — сөредегі ең көп сатылатындардың бірі. Кассадағы тоңазытқышқа қоюға ыңғайлы. Салқындатып ұсыныңыз.`,
    en: `${b} soft drink, one of the best sellers on the shelf. Easy to stock in the fridge by the till. Serve chilled. Store dry and out of direct sunlight.`,
  }),
  water: b => ({
    ru: `${b} — питьевая вода и соки для ежедневных продаж. Хранить при температуре от +5 до +25 °C, беречь от солнца. После вскрытия бутылки употребить в течение 3 дней.`,
    kk: `${b} — күнделікті сатуға арналған ауыз су мен шырындар. +5-тен +25 °C-ге дейін сақтаңыз, күннен қорғаңыз.`,
    en: `${b} drinking water and juices for everyday sales. Store at +5 to +25 °C away from sunlight. Once opened, consume within 3 days.`,
  }),
  dairy: b => ({
    ru: `Молочная продукция ${b} из натурального молока казахстанских ферм. Привозим в рефрижераторе, храните при +2…+6 °C. Короткий срок годности — заказывайте под продажи 2–3 дней.`,
    kk: `${b} сүт өнімдері — қазақстандық фермалардың табиғи сүтінен. Рефрижератормен жеткіземіз, +2…+6 °C-те сақтаңыз.`,
    en: `${b} dairy made from natural milk from Kazakh farms. Delivered in a refrigerated truck; keep at +2…+6 °C. Short shelf life, so order for 2–3 days of sales.`,
  }),
  snacks: b => ({
    ru: `${b} — снеки и сладости, которые берут импульсно у кассы. Хранить при температуре до +21 °C и влажности не выше 75%.`,
    kk: `${b} — кассада импульспен алынатын тіскебасарлар мен тәттілер. +21 °C-ге дейін сақтаңыз.`,
    en: `${b} snacks and sweets: impulse buys by the till. Store below +21 °C and at humidity under 75%.`,
  }),
  tea: b => ({
    ru: `${b} — чай и кофе на каждый день. Хранить в сухом прохладном месте, плотно закрытым.`,
    kk: `${b} — күнделікті шай мен кофе. Құрғақ салқын жерде, тығыз жабық күйде сақтаңыз.`,
    en: `${b} everyday tea and coffee. Keep sealed in a cool, dry place.`,
  }),
  grocery: b => ({
    ru: `Бакалея ${b}: базовый товар, который покупают каждый день. Хранить в сухом помещении при температуре до +25 °C.`,
    kk: `${b} бакалеясы: күн сайын сатып алынатын негізгі тауар. +25 °C-ге дейін құрғақ жерде сақтаңыз.`,
    en: `${b} grocery staple bought every day. Store dry at up to +25 °C.`,
  }),
  chem: b => ({
    ru: `Бытовая химия ${b}. Хранить в недоступном для детей месте, отдельно от продуктов питания.`,
    kk: `${b} тұрмыстық химиясы. Балалардың қолы жетпейтін жерде, азық-түліктен бөлек сақтаңыз.`,
    en: `${b} household chemicals. Keep out of reach of children and away from food.`,
  }),
  frozen: b => ({
    ru: `Замороженная продукция ${b} для кафе и ресторанов. Привозим в рефрижераторе, хранить при −18 °C и ниже, повторно не замораживать.`,
    kk: `Кафе мен мейрамханаларға арналған ${b} мұздатылған өнімі. −18 °C және одан төмен сақтаңыз.`,
    en: `${b} frozen food for cafés and restaurants. Delivered refrigerated; store at −18 °C or below, do not refreeze.`,
  }),
}

