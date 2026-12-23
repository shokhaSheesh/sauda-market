import { SM } from '../../sm'
import { history } from '../../sm/history'

/* Product reviews. Only a shop that received the product can review it, so every review comes from a delivered order.
 * A new review waits for a check in /admin/reviews (SM.S.revMod keeps the decision); clients see and count the published ones. */
export type ReviewState = 'wait' | 'on' | 'off'
export type Review = { id: string; pid: string; sid: string; order: string; shop: string; city: string; rating: number; text: string; tags: string[]; date: string; mine?: boolean; st: ReviewState }
/** The client's own review, as it is saved. */
type Mine = { id: string; pid: string; sid?: string; order?: string; rating: number; text: string; tags: string[]; date: string }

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
/** Tags are kept by their Russian name and shown in the language of the app. */
export const reviewTags = (): [string, string][] => TAGS.map(t => [t.ru, SM.tx(t)])
const tagName = (t: string): string => { const x = TAGS.find(y => [y.ru, y.kk, y.en].includes(t)); return x ? SM.tx(x) : t }

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
const rnd = (seed: number) => () => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507) ^ Math.imul(seed ^ (seed >>> 13), 3266489909)) >>> 0) / 4294967296

/** Demo: who received the product before today, one order for each client. */
let got: Record<string, { sid: string; order: string; date: string }[]> | null = null
function buyers(pid: string) {
  if (!got) {
    got = {}
    const orders: any[] = SM.D.orders.filter((o: any) => o.status === 'delivered').concat(SM.D.shops.flatMap((s: any) => history(s.id)))
    for (const o of orders.sort((a, b) => b.date.localeCompare(a.date))) {
      if (o.shop === SM.D.me.shop || SM.addDays(o.date, 3) > SM.TODAY) continue
      for (const i of o.items) {
        const l = (got[i.pid] ||= [])
        if (!i.gift && !l.some(x => x.sid === o.shop)) l.push({ sid: o.shop, order: o.id, date: SM.addDays(o.date, 3) })
      }
    }
  }
  return got[pid] ?? []
}
const full = (x: Mine & { sid: string }, mine: boolean): Review => {
  const s = SM.shop(x.sid)
  return { ...x, order: x.order ?? '', shop: SM.nm(s.name), city: SM.nm(s.city), tags: x.tags.map(tagName), mine, st: SM.S.revMod[x.id]?.st ?? (mine ? 'wait' : 'on') }
}
function seeded(pid: string): Review[] {
  const r = rnd(hash(pid))
  return buyers(pid).slice(0, 7).map((b, i) => {
    const [rating, t] = TEXTS[Math.floor(r() * TEXTS.length)], tags = TAGS.filter(() => r() < 0.3).slice(0, 2).map(x => x.ru)
    return full({ id: `${pid}-r${i}`, pid, ...b, rating, text: SM.tx(t), tags }, false)
  })
}
const own = (): Review[] => (SM.S.reviews ?? []).map((x: Mine) => full({ ...x, sid: x.sid ?? SM.D.me.shop }, true))
const newest = (a: Review, b: Review) => b.date.localeCompare(a.date)
/** Every review, for the panel. */
export const allReviews = (): Review[] => [...own(), ...SM.D.products.flatMap((p: any) => seeded(p.id))].sort(newest)

/** What a client sees: published reviews and their own one, even while it waits. Only the published ones count in the rating. */
export function reviewsOf(p: any) {
  const all = [...own().filter(x => x.pid === p.id), ...seeded(p.id)], list = all.filter(x => x.st === 'on' || x.mine).sort(newest), on = list.filter(x => x.st === 'on')
  const dist = [5, 4, 3, 2, 1].map(n => on.filter(x => x.rating === n).length)
  const avg = on.reduce((t, x) => t + x.rating, 0) / (on.length || 1)
  return { list, dist, count: on.length, avg: Math.round(avg * 10) / 10 }
}

export function addReview(p: any, order: string, rating: number, text: string, tags: string[]) {
  SM.S.reviews ||= []
  SM.S.reviews.unshift({ id: 'my-' + Date.now(), pid: p.id, sid: SM.D.me.shop, order, rating, text, tags, date: SM.TODAY })
  SM.save()
}

/** The shop's own rating of a product (0 = not rated yet). */
export const myRating = (pid: string): number => (SM.S.reviews ?? []).find((x: Mine) => x.pid === pid)?.rating ?? 0
