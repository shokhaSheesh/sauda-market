import { SM } from '../../sm'

/** Product reviews (demo). Seeded mock reviews from other shops + the user's own (SM.S.reviews).
 *  B2B: only shops that bought the product can review it, so every review is a verified purchase. */
export type Review = { id: string; pid: string; shop: string; city: string; rating: number; text: string; tags: string[]; date: string; mine?: boolean }

type T3 = { ru: string; kk: string; en: string }
const TEXTS: [number, T3][] = [
  [5, { ru: 'Берут каждый день, уходит за 2–3 дня. Привезли вовремя, всё целое.', kk: 'Күн сайын алады, 2–3 күнде өтеді. Уақытында жеткізді, бәрі бүтін.', en: 'Sells every day, gone in 2–3 days. Arrived on time, nothing damaged.' }],
  [5, { ru: 'Цена ниже, чем у прежнего поставщика. Заказываем второй месяц.', kk: 'Бұрынғы жеткізушіден арзан. Екінші ай тапсырыс береміз.', en: 'Cheaper than our previous supplier. Second month ordering.' }],
  [5, { ru: 'Свежий товар, сроки годности длинные. Курьер помог занести.', kk: 'Жаңа тауар, жарамдылық мерзімі ұзақ. Курьер кіргізуге көмектесті.', en: 'Fresh stock with long shelf life. The courier helped carry it in.' }],
  [4, { ru: 'Всё хорошо, но один раз привезли на день позже. Предупредили заранее.', kk: 'Бәрі жақсы, бірақ бір рет бір күн кеш әкелді. Алдын ала ескертті.', en: 'All good, though once it came a day late. They warned us in advance.' }],
  [5, { ru: 'Хит у нас в магазине, держим всегда в холодильнике у кассы.', kk: 'Біздің дүкендегі хит, әрқашан кассадағы тоңазытқышта.', en: 'A hit in our shop, always in the fridge by the till.' }],
  [4, { ru: 'Хороший товар. Хотелось бы минимальный заказ поменьше.', kk: 'Жақсы тауар. Ең аз тапсырыс азырақ болса екен.', en: 'Good product. Wish the minimum order were smaller.' }],
  [5, { ru: 'Удобно, что бонусы сразу начисляются. Упаковка без вмятин.', kk: 'Бонустар бірден түсетіні ыңғайлы. Қаптама мыжылмаған.', en: 'Handy that bonuses come straight away. Packaging undamaged.' }],
  [3, { ru: 'Товар нормальный, но в прошлый раз в блоке была помятая бутылка. Заменили.', kk: 'Тауар қалыпты, бірақ өткенде блокта мыжылған бөтелке болды. Ауыстырды.', en: 'Product is fine, but last time one bottle in the case was dented. They replaced it.' }],
]
const TAGS: T3[] = [
  { ru: 'Свежий товар', kk: 'Жаңа тауар', en: 'Fresh stock' }, { ru: 'Быстрая доставка', kk: 'Жылдам жеткізу', en: 'Fast delivery' },
  { ru: 'Хорошо продаётся', kk: 'Жақсы сатылады', en: 'Sells well' }, { ru: 'Целая упаковка', kk: 'Бүтін қаптама', en: 'Intact packaging' },
  { ru: 'Выгодная цена', kk: 'Тиімді баға', en: 'Good price' },
]
export const reviewTags = () => TAGS.map(t => SM.tx(t))

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
const rnd = (seed: number) => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) ^ Math.imul(seed ^ (seed >>> 13), 3266489909)) >>> 0) / 4294967296

/** Demo reviews belong to the demo products; a product added in the admin starts with none. */
function seeded(p: any): Review[] {
  if (!SM.isDemo('products', p.id)) return []
  const r = rnd(hash(p.id)), shops = SM.D.shops.filter((s: any) => !s.lead && s.id !== 's1' && s.since < '2026-10-15')
  const n = 4 + Math.floor(r() * 4), out: Review[] = []
  for (let i = 0; i < n; i++) {
    const [rating, t] = TEXTS[Math.floor(r() * TEXTS.length)], s = shops[Math.floor(r() * shops.length)]
    const d = new Date('2026-12-20'); d.setDate(d.getDate() - Math.floor(r() * 60) - i * 3)
    const tags = TAGS.filter(() => r() < 0.3).slice(0, 2).map(x => SM.tx(x))
    out.push({ id: `${p.id}-r${i}`, pid: p.id, shop: s.name, city: s.city, rating, text: SM.tx(t), tags, date: d.toISOString().slice(0, 10) })
  }
  return out
}

export function reviewsOf(p: any) {
  const mine: Review[] = (SM.S.reviews || []).filter((x: Review) => x.pid === p.id)
  const list = [...mine, ...seeded(p)].sort((a, b) => b.date.localeCompare(a.date))
  // the summary covers more reviews than the sample we show: scale a seeded distribution
  const r = rnd(hash(p.id + 'd')), total = SM.isDemo('products', p.id) ? 24 + Math.floor(r() * 140) : 0
  const share = [0.62 + r() * 0.2, 0.16 + r() * 0.1, 0.05, 0.02, 0.01]
  const sum = share.reduce((a, b) => a + b, 0)
  const dist = share.map(x => Math.round((x / sum) * total))   // [5★, 4★, 3★, 2★, 1★]
  mine.forEach(m => { dist[5 - m.rating]++ })
  const count = dist.reduce((a, b) => a + b, 0)
  const avg = dist.reduce((t, n, i) => t + n * (5 - i), 0) / (count || 1)
  return { list, dist, count, avg: Math.round(avg * 10) / 10, mine: mine.length > 0 }
}

export function addReview(p: any, rating: number, text: string, tags: string[]) {
  const me = SM.shop('s1') || { name: 'Мой магазин', city: 'Алматы' }
  SM.S.reviews ||= []
  SM.S.reviews.unshift({ id: 'my-' + Date.now(), pid: p.id, shop: me.name, city: me.city, rating, text, tags, date: new Date().toISOString().slice(0, 10), mine: true })
  SM.save()
}

/** The shop's own rating of a product (0 = not rated yet). */
export const myRating = (pid: string): number => ((SM.S.reviews || []).find((x: Review) => x.pid === pid) || { rating: 0 }).rating
