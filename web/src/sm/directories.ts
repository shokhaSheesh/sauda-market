import './index'
import { SM } from './sm'

/* Directories (справочники): option lists the admin manages in /admin/directories. Every dropdown reads them from here.
 * The lists below are the starting ones; an edited list is kept in SM.S.dirs[key].
 * `off`: not offered any more, but old records still show its name. `gone`: a starting option that was deleted. */
type T3 = { ru: string; kk: string; en: string }
export type DirItem = { id: string; n: T3; measure?: string; /** training steps: a hint under the name */ d?: T3; off?: boolean; gone?: boolean }
const same = (id: string, t = id): DirItem => ({ id, n: { ru: t, kk: t, en: t } })

export const DIRECTORIES = {
  outletTypes: [
    { id: 'shop', n: { ru: 'Магазин', kk: 'Дүкен', en: 'Shop' } },
    { id: 'cafe', n: { ru: 'Кафе', kk: 'Кафе', en: 'Café' } },
    { id: 'rest', n: { ru: 'Ресторан', kk: 'Мейрамхана', en: 'Restaurant' } },
    { id: 'hotel', n: { ru: 'Отель', kk: 'Қонақүй', en: 'Hotel' } },
  ] as DirItem[],
  tills: [
    { id: 'none', n: { ru: 'Нет кассы', kk: 'Касса жоқ', en: 'No till' } },
    same('Webkassa'), same('ReKassa'), same('Kaspi POS'), same('iiko'), same('R-Keeper'), same('Poster'), same('1С:Розница'),
    { id: 'other', n: { ru: 'Другая', kk: 'Басқа', en: 'Other' } },
  ] as DirItem[],
  returnReasons: [
    { id: 'broken', n: { ru: 'Брак или повреждение', kk: 'Ақау немесе зақым', en: 'Damaged' } },
    { id: 'short', n: { ru: 'Недовоз', kk: 'Кем жеткізілді', en: 'Short delivery' } },
    { id: 'wrong', n: { ru: 'Не тот товар', kk: 'Басқа тауар', en: 'Wrong item' } },
    { id: 'expiry', n: { ru: 'Срок годности', kk: 'Жарамдылық мерзімі', en: 'Expiry date' } },
    { id: 'refused', n: { ru: 'Клиент передумал', kk: 'Клиент айнып қалды', en: 'Client changed their mind' } },
  ] as DirItem[],
  /** Why an order came back in the van. */
  failReasons: [
    { id: 'f-refused', n: { ru: 'Клиент отказался', kk: 'Клиент бас тартты', en: 'Client refused' } },
    { id: 'f-closed', n: { ru: 'Магазин закрыт', kk: 'Дүкен жабық', en: 'Shop is closed' } },
    { id: 'f-contact', n: { ru: 'Клиент не отвечает', kk: 'Клиент жауап бермейді', en: 'Client doesn’t answer' } },
    { id: 'f-late', n: { ru: 'Не успели', kk: 'Үлгермедік', en: 'Ran out of time' } },
  ] as DirItem[],
  cancelReasons: [
    { id: 'client', n: { ru: 'Клиент попросил', kk: 'Клиент сұрады', en: 'Client asked' } },
    { id: 'stock', n: { ru: 'Нет товара', kk: 'Тауар жоқ', en: 'Out of stock' } },
    { id: 'double', n: { ru: 'Повторный заказ', kk: 'Қайталанған тапсырыс', en: 'Duplicate order' } },
    { id: 'contact', n: { ru: 'Не удалось связаться', kk: 'Байланысу мүмкін болмады', en: 'Could not reach the client' } },
    { id: 'other', n: { ru: 'Другая причина', kk: 'Басқа себеп', en: 'Other reason' } },
  ] as DirItem[],
  writeOffReasons: [
    { id: 'broken', n: { ru: 'Брак или повреждение', kk: 'Ақау немесе зақым', en: 'Damaged' } },
    { id: 'expiry', n: { ru: 'Истёк срок годности', kk: 'Жарамдылық мерзімі өтті', en: 'Expired' } },
    { id: 'lost', n: { ru: 'Потеря', kk: 'Жоғалды', en: 'Lost' } },
  ] as DirItem[],
  /** Why the quantity in the system is corrected. */
  correctReasons: [
    { id: 'recv', n: { ru: 'Ошибка при приёмке', kk: 'Қабылдау кезіндегі қате', en: 'Receiving mistake' } },
    { id: 'pick', n: { ru: 'Ошибка при сборке', kk: 'Жинау кезіндегі қате', en: 'Picking mistake' } },
    { id: 'found', n: { ru: 'Товар нашёлся', kk: 'Тауар табылды', en: 'Goods were found' } },
    { id: 'other', n: { ru: 'Другая причина', kk: 'Басқа себеп', en: 'Other reason' } },
  ] as DirItem[],
  /** What variations of a product differ by. `measure` = the value is an amount (sm/catalog.ts, MEASURES). */
  attrs: [
    { id: 'taste', n: { ru: 'Вкус', kk: 'Дәмі', en: 'Flavour' } },
    { id: 'vol', n: { ru: 'Объём', kk: 'Көлемі', en: 'Volume' }, measure: 'vol' },
    { id: 'weight', n: { ru: 'Вес', kk: 'Салмағы', en: 'Weight' }, measure: 'weight' },
    { id: 'count', n: { ru: 'Количество', kk: 'Саны', en: 'Count' }, measure: 'count' },
    { id: 'fat', n: { ru: 'Жирность', kk: 'Майлылығы', en: 'Fat' } },
    { id: 'kind', n: { ru: 'Вид', kk: 'Түрі', en: 'Type' } },
    { id: 'form', n: { ru: 'Форма', kk: 'Формасы', en: 'Form' } },
    { id: 'aroma', n: { ru: 'Аромат', kk: 'Иісі', en: 'Scent' } },
    { id: 'color', n: { ru: 'Цвет', kk: 'Түсі', en: 'Colour' } },
  ] as DirItem[],
  /** Characteristics: facts about the whole product, shown in the client app. They don't make variations. */
  specs: [
    { id: 'compos', n: { ru: 'Состав', kk: 'Құрамы', en: 'Ingredients' } },
    { id: 'country', n: { ru: 'Страна производства', kk: 'Өндірілген елі', en: 'Country of origin' } },
    { id: 'fat', n: { ru: 'Жирность', kk: 'Майлылығы', en: 'Fat' } },
    { id: 'energy', n: { ru: 'Пищевая ценность', kk: 'Тағамдық құндылығы', en: 'Nutrition facts' } },
    { id: 'packing', n: { ru: 'Вид упаковки', kk: 'Қаптама түрі', en: 'Packaging' } },
  ] as DirItem[],
  /** What a pack of a product is called. */
  units: Object.entries(SM.D.units as Record<string, T3>).map(([id, n]) => ({ id, n })) as DirItem[],
  /** What the agent shows a client during a visit. */
  trainSteps: (SM.D.trainSteps as { id: string; t: T3; d: T3 }[]).map(({ id, t, d }) => ({ id, n: t, d })) as DirItem[],
  districts: [
    { id: 'alatau', n: { ru: 'Алатауский', kk: 'Алатау', en: 'Alatau' } },
    { id: 'almaly', n: { ru: 'Алмалинский', kk: 'Алмалы', en: 'Almaly' } },
    { id: 'auezov', n: { ru: 'Ауэзовский', kk: 'Әуезов', en: 'Auezov' } },
    { id: 'bostandyk', n: { ru: 'Бостандыкский', kk: 'Бостандық', en: 'Bostandyk' } },
    { id: 'zhetysu', n: { ru: 'Жетысуский', kk: 'Жетісу', en: 'Zhetysu' } },
    { id: 'medeu', n: { ru: 'Медеуский', kk: 'Медеу', en: 'Medeu' } },
    { id: 'nauryzbay', n: { ru: 'Наурызбайский', kk: 'Наурызбай', en: 'Nauryzbay' } },
    { id: 'turksib', n: { ru: 'Турксибский', kk: 'Түрксіб', en: 'Turksib' } },
    { id: 'suburb', n: { ru: 'Пригород', kk: 'Қала маңы', en: 'Suburbs' } },
  ] as DirItem[],
}

export type DirKey = keyof typeof DIRECTORIES
const raw = (key: DirKey): DirItem[] => {
  const mine: DirItem[] = SM.S.dirs[key] ?? []
  return [...DIRECTORIES[key].filter(b => !mine.some(x => x.id === b.id)), ...mine]
}
/** The whole list, the switched-off options too. */
export const dirList = (key: DirKey): DirItem[] => raw(key).filter(x => !x.gone)
const write = (key: DirKey, list: DirItem[]) => { SM.S.dirs[key] = list; SM.save() }

/** Adds an option (no id) or changes one. */
export function saveDirItem(key: DirKey, item: Omit<DirItem, 'id'> & { id?: string }): string {
  const id = item.id ?? 'x' + Date.now().toString(36), all = raw(key), next = { ...item, id }
  write(key, all.some(x => x.id === id) ? all.map(x => (x.id === id ? next : x)) : [...all, next])
  return id
}
export const addDirItem = (key: DirKey, n: T3): string => saveDirItem(key, { n })
export function dropDirItem(key: DirKey, id: string) {
  write(key, DIRECTORIES[key].some(b => b.id === id) ? raw(key).map(x => (x.id === id ? { ...x, gone: true } : x)) : raw(key).filter(x => x.id !== id))
}
export function moveDirItem(key: DirKey, id: string, step: 1 | -1) {
  const l = dirList(key), i = l.findIndex(x => x.id === id), j = i + step
  if (!l[j]) return
  ;[l[i], l[j]] = [l[j], l[i]]
  write(key, [...l, ...raw(key).filter(x => x.gone)])
}

export const dirItem = (key: DirKey, id: string): DirItem | undefined => raw(key).find(i => i.id === id)
const opts = (l: DirItem[]) => l.map((x): [string, string] => [x.id, SM.tx(x.n)])
/** Options to choose from, in the current language: [id, label]. `keep`: what is chosen now stays in the list even if it was switched off. */
export const dirOptions = (key: DirKey, keep: string | string[] = []): [string, string][] => opts(dirList(key).filter(x => !x.off || [keep].flat().includes(x.id)))
/** All options, for filters and lookups: old records may have a switched-off one. */
export const dirNames = (key: DirKey): [string, string][] => opts(dirList(key))
/** Label of one option, or '' if it isn't in the directory. */
export const dirLabel = (key: DirKey, id?: string): string => { const x = id ? dirItem(key, id) : undefined; return x ? SM.tx(x.n) : '' }

/* ---- training steps of a visit: fixed when it starts, so later changes don't touch it ---- */
SM.trainIds = (): string[] => dirList('trainSteps').filter(x => !x.off).map(x => x.id)
/** The steps of a visit; visits from before the list could be changed had the starting ones. */
export const visitSteps = (rec?: { list?: string[] }): DirItem[] => (rec?.list ?? DIRECTORIES.trainSteps.map(x => x.id)).map(id => dirItem('trainSteps', id)).filter(x => !!x)
SM.visitSteps = visitSteps

/** District named in an address («Алмалинский р-н, …»), or ''. */
export const areaInText = (addr = ''): string => [...dirList('districts'), ...DIRECTORIES.districts].find(d => addr.includes(d.n.ru))?.id ?? '' // a renamed district is still found by its old name
/** District of a shop: the agent picks it when adding a client; the demo shops have it in the data. */
export const districtOf = (shopId: string): string => { const s = SM.shop(shopId); return s?.area || SM.D.areaOf[shopId] || areaInText(s?.district) }
