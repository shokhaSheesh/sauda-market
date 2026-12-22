import { SM } from './index'

/* Directories (справочники): option lists the admin will manage. Every dropdown reads them from here,
 * so the admin panel only has to edit these lists. */
export type DirItem = { id: string; n: { ru: string; kk: string; en: string } }
const same = (id: string, t = id): DirItem => ({ id, n: { ru: t, kk: t, en: t } })

const DIRECTORIES = {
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
}

/** Options of a directory in the current language: [id, label]. */
export const dirOptions = (key: keyof typeof DIRECTORIES): [string, string][] => DIRECTORIES[key].map(x => [x.id, SM.tx(x.n)])
