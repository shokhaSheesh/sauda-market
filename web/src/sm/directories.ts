import { SM } from './index'

/* Directories (справочники): option lists the admin will manage. Every dropdown reads them from here,
 * so the admin panel only has to edit these lists. */
export type DirItem = { id: string; n: { ru: string; kk: string; en: string }; measure?: string }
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

type DirKey = keyof typeof DIRECTORIES
/** The list with the options added in the admin panel. */
export const dirList = (key: DirKey): DirItem[] => [...DIRECTORIES[key], ...(SM.S.dirs[key] ?? [])]
export function addDirItem(key: DirKey, n: DirItem['n']): string {
  const id = 'x' + Date.now().toString(36)
  SM.S.dirs[key] = [...(SM.S.dirs[key] ?? []), { id, n }]; SM.save()
  return id
}
export const dirItem = (key: DirKey, id: string): DirItem | undefined => dirList(key).find(i => i.id === id)
/** Options of a directory in the current language: [id, label]. */
export const dirOptions = (key: DirKey): [string, string][] => dirList(key).map(x => [x.id, SM.tx(x.n)])
/** Label of one option, or '' if it isn't in the directory. */
export const dirLabel = (key: DirKey, id?: string): string => { const x = dirList(key).find(i => i.id === id); return x ? SM.tx(x.n) : '' }
/** District named in an address («Алмалинский р-н, …»), or ''. */
export const areaInText = (addr = ''): string => DIRECTORIES.districts.find(d => addr.includes(d.n.ru))?.id ?? ''
/** District of a shop: the agent picks it when adding a client; the demo shops have it in the data. */
export const districtOf = (shopId: string): string => { const s = SM.shop(shopId); return s?.area || SM.D.areaOf[shopId] || areaInText(s?.district) }
