import { SM } from '../../../sm'
import { L } from '../../../sm/useSM'
import { bannerNames, banners, bannerStat, type Banner, type BannerState, type BannerTo } from '../../../sm/banners'
import { raffles, raffleState } from '../../../sm/raffles'
import { allPromos, stateOf } from '../promos/promoData'

export const BANNER_STATE: Record<BannerState, { t: () => string; cls: string }> = {
  on: { t: () => L('Показывается', 'Көрсетілуде', 'Showing'), cls: 'text-[#16803C]' },
  soon: { t: () => L('Запланирован', 'Жоспарланған', 'Planned'), cls: 'text-brand' },
  gone: { t: () => L('Не показывается', 'Көрсетілмейді', 'Not showing'), cls: 'text-[#B45309]' },
  off: { t: () => L('Выключен', 'Өшірулі', 'Switched off'), cls: 'text-muted' },
  done: { t: () => L('Завершён', 'Аяқталды', 'Ended'), cls: 'text-muted' },
}
export const KINDS: BannerTo[] = ['promo', 'raffle', 'cat', 'item']
export const kindName = (k: BannerTo): string => ({ promo: L('Акция', 'Акция', 'Promotion'), raffle: L('Розыгрыш', 'Ұтыс', 'Prize draw'), cat: L('Категории', 'Санаттар', 'Categories'), item: L('Товары', 'Тауарлар', 'Products') })[k]
/** Why a banner that is on isn't seen. */
export const goneText = (k: BannerTo): string => ({ promo: L('Акция не действует', 'Акция қолданыста емес', 'The promotion isn’t running'), raffle: L('Билеты уже не продаются', 'Билеттер енді сатылмайды', 'Tickets are no longer sold'), cat: L('В категориях нет товаров', 'Санаттарда тауар жоқ', 'No products in the categories'), item: L('Товаров нет в наличии', 'Тауарлар қолда жоқ', 'The products are out of stock') })[k]
/** What it opens, in words; products with their barcodes. */
export const targetList = (b: Banner): string[] => (b.kind === 'item' ? b.to.map(id => SM.prod(id)).filter(Boolean).map((p: any) => `${SM.pname(p)} · ${p.barcode}`) : bannerNames(b))
/** Promotions or draws a banner can open now, plus the one it opens already. */
export const targets = (k: BannerTo, cur?: string): [string, string][] => (k === 'promo'
  ? allPromos().filter(p => ['on', 'soon'].includes(stateOf(p)) || p.id === cur).map((p): [string, string] => [p.id, SM.tx(p.n)])
  : raffles().filter(r => raffleState(r) === 'live' || r.id === cur).map((r): [string, string] => [r.id, SM.tx(r.t)]))

/** Taps for every 100 views */
export const ctr = (b: Banner): string => { const { v, c } = bannerStat(b.id); return v ? SM.pct((100 * c) / v) : '' }
export const blank = (): Banner => ({ id: '', img: { ru: '', kk: '', en: '' }, kind: 'promo', to: [], from: SM.TODAY, till: '' })

/** A new banner comes first. */
export function saveBanner(b: Banner): string {
  const id = b.id || 'bn' + Date.now().toString(36), rec = { ...b, id }, l = banners()
  SM.S.bannerList = b.id ? l.map(x => (x.id === id ? rec : x)) : [rec, ...l]
  SM.save()
  return id
}
export function moveBanner(id: string, by: 1 | -1) {
  const l = [...banners()], i = l.findIndex(x => x.id === id), j = i + by
  if (j < 0 || j >= l.length) return
  ;[l[i], l[j]] = [l[j], l[i]]
  SM.S.bannerList = l; SM.save()
}
export const dropBanner = (id: string) => { SM.S.bannerList = banners().filter(x => x.id !== id); delete SM.S.adStat[id]; SM.save() }
