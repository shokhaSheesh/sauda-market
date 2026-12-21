import { useState, type ReactNode } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button, BackButton } from '../../ui/Button'
import { toast } from '../../ui/Toast'
import { ProductCard } from './ProductCard'
import { allProducts } from './catalogData'
import { changeQty } from './cart'
import { unitN } from './units'
import { describe } from './describe'
import { variantsOf } from './variants'
import { useNavigate } from 'react-router'
import type { Open } from './Home'
import { HitBadge } from './HitBadge'
import { Gallery } from './Gallery'
import { isFav, toggleFav as toggleFavId } from './favs'
import { reviewsOf } from './reviewData'
import { ReviewsSection, reviewsWord } from './ProductReviews'

/** Step 8 · phase 1: product page.
 *  Order: photo → name, rating, price → variations → 3 key facts → promo → description → specs → reviews → similar (grid).
 *  Payment options live in checkout, not here. Buy bar pinned to the bottom. */
export function Product({ id, onBack, onOpen }: { id: string; onBack: () => void; onOpen: Open }) {
  const SM = useSM()
  const [more, setMore] = useState(false)
  const [allSpecs, setAllSpecs] = useState(false)
  const nav = useNavigate()
  const p = SM.prod(id)
  if (!p) return (
    <div className="flex min-h-full flex-col items-center justify-center gap-3 text-muted">
      <Icon name="box" size={36} />{L('Товар не найден', 'Тауар табылмады', 'Product not found')}
      <button type="button" onClick={onBack} className="text-sm font-semibold text-brand">{L('Назад', 'Артқа', 'Back')}</button>
    </div>
  )

  const of = SM.bestOffer(p), b = SM.brand(p.brand), unit = SM.unit(p.unit)
  const q = SM.cart.qty(p.id, of.dist)
  const off = of.old ? Math.round(100 - (100 * of.price) / of.old) : 0
  const lv = SM.level(), bonus = Math.round((of.price * lv.earn) / 100)
  const promo = SM.promosAll().find((pr: any) => pr.pids?.includes(p.id))
  const variants = variantsOf(p.id)
  const family = new Set(variants.flatMap(a => a.options.map(o => o.pid)))
  // similar: same category, same brand first; variations of this item are shown above, not here
  const similar = allProducts().filter(x => x.cat === p.cat && x.id !== p.id && !family.has(x.id))
    .sort((a, c) => (c.brand === p.brand ? 1 : 0) - (a.brand === p.brand ? 1 : 0))
  const text = describe(p)

  const fav = isFav(p.id)
  const toggleFav = () => toggleFavId(p.id)
  const rv = reviewsOf(p)
  const share = async () => {
    const url = location.href, title = SM.pname(p)
    try {
      if (navigator.share) await navigator.share({ title, url })
      else { await navigator.clipboard.writeText(url); toast(L('Ссылка скопирована', 'Сілтеме көшірілді', 'Link copied')) }
    } catch { /* share sheet closed */ }
  }

  const specs: [string, string][] = [
    [L('Бренд', 'Бренд', 'Brand'), b.name],
    [L('Упаковка', 'Қаптама', 'Pack'), SM.tx(p.pack)],
    [L('Штук в упаковке', 'Қаптамадағы дана', 'Pieces per pack'), String(p.per)],
    [L('Категория', 'Санат', 'Category'), SM.tx(SM.cat(p.cat))],
    [L('Штрихкод', 'Штрихкод', 'Barcode'), p.barcode],
    ...(p.chill ? [[L('Хранение', 'Сақтау', 'Storage'), L('от +2 до +6 °C', '+2…+6 °C', '+2 to +6 °C')] as [string, string]] : []),
    ...(p.frozen ? [[L('Хранение', 'Сақтау', 'Storage'), L('не выше −18 °C', '−18 °C-ден жоғары емес', '−18 °C or colder')] as [string, string]] : []),
  ]

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      {/* photo + floating actions */}
      <div className="relative bg-white pt-[50px]">
        <div className="absolute inset-x-0 top-[54px] z-10 flex items-center justify-between px-3">
          <span className="rounded-full bg-white shadow-[0_2px_10px_rgba(0,0,0,.08)]"><BackButton onClick={onBack} /></span>
          <span className="flex gap-2">
            <RoundBtn label={L('Поделиться', 'Бөлісу', 'Share')} onClick={share}><ShareIcon /></RoundBtn>
            <RoundBtn label={L('В избранное', 'Таңдаулыға', 'Favourite')} onClick={toggleFav} pressed={fav}><HeartIcon on={fav} /></RoundBtn>
          </span>
        </div>
        <Gallery p={p} badges={(off > 0 || p.hit) && <>
          {off > 0 && <span className="rounded-md bg-[#FF3B30] px-2 py-0.5 text-[12px] font-bold text-white">−{off}%</span>}
          {p.hit && <HitBadge />}
        </>} />
      </div>

      {/* name, rating, price */}
      <section className="rounded-b-[22px] bg-white px-4 pb-4 pt-2">
        <h1 className="text-[20px] font-semibold leading-[26px] tracking-[-0.2px]">{SM.pname(p)}</h1>
        <button type="button" onClick={() => document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth' })}
          className="mt-1.5 flex items-center gap-1 text-[13px] text-muted hover:text-ink">
          <Star /><b className="font-semibold text-ink">{SM.num(rv.avg, 1)}</b>· {SM.num(rv.count)} {reviewsWord(rv.count)}
          <Icon name="chev-r" size={14} />
        </button>
        <div className="mt-3 flex items-baseline gap-2">
          <b className="text-[26px] font-bold tracking-[-0.4px]">{SM.money(of.price)}</b>
          <span className="text-[15px] text-muted">/ {unit}</span>
          {of.old && <s className="text-[15px] text-muted">{SM.money(of.old)}</s>}
        </div>
        <span className="block text-[13px] text-muted">{SM.money(Math.round(of.price / p.per))} {L('за штуку', 'данасы', 'per piece')} · {SM.tx(p.pack)}</span>
        <span className="mt-2 inline-flex items-center gap-1.5 text-[13px]">
          <Coin /><b className="font-semibold text-[#B7791F]">+{SM.money(bonus)}</b>
          <span className="text-muted">{L('бонусами', 'бонуспен', 'in bonus')} · {SM.tx(lv.n)} {SM.pct(lv.earn)}</span>
        </span>
      </section>

      {/* variations: each option is its own product; switching keeps the place in history (replace) */}
      {variants.length > 0 && (
        <section className="mt-2 space-y-4 rounded-[22px] bg-white p-4">
          {variants.map(ax => (
            <div key={ax.id}>
              <span className="block pb-2 text-[14px] text-muted">{ax.name}: <b className="font-semibold text-ink">{ax.current}</b></span>
              <div className="flex flex-wrap gap-2">
                {ax.options.map(o => {
                  const on = o.value === ax.current
                  return (
                    <button key={o.value} type="button" disabled={on} aria-pressed={on}
                      onClick={() => nav(`/shop/product/${o.pid}`, { replace: true })}
                      className={`h-10 rounded-full border px-4 text-[14px] font-medium transition-colors ${on ? 'border-ink bg-ink text-white' : 'border-line bg-white text-ink hover:border-[#C9CCD2]'} ${!on && !o.exact ? 'text-muted' : ''}`}>
                      {o.value}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 3 key facts */}
      <section className="mt-2 grid grid-cols-3 divide-x divide-line rounded-[22px] bg-white py-4">
        <Fact icon={<TruckIcon />} v={L('2–3 дня', '2–3 күн', '2–3 days')} k={L('доставка', 'жеткізу', 'delivery')} />
        <Fact icon={<StackIcon />} v={`${L('от', '', 'from')} ${unitN(p.unit, of.minQty)}`.trim()} k={L('мин. заказ', 'ең аз тапсырыс', 'min. order')} />
        <Fact icon={<CheckBoxIcon />} v={unitN(p.unit, SM.stk(p.id))} k={L('в наличии', 'қоймада', 'in stock')} />
      </section>

      {/* promo: counted inside one order */}
      {promo && <PromoCard promo={promo} />}

      {/* description */}
      {text && (
        <section className="mt-2 rounded-[22px] bg-white px-4 pb-4 pt-4">
          <h3 className="text-[17px] font-semibold">{L('Описание', 'Сипаттама', 'Description')}</h3>
          <p className={`pt-2 text-[14px] leading-[21px] text-ink/85 ${more ? '' : 'line-clamp-3'}`}>{text}</p>
          <button type="button" onClick={() => setMore(m => !m)} className="pt-1 text-[14px] font-medium text-brand">
            {more ? L('Свернуть', 'Жасыру', 'Show less') : L('Читать полностью', 'Толығырақ', 'Read more')}
          </button>
        </section>
      )}

      {/* specifications */}
      <section className="mt-2 rounded-[22px] bg-white px-4 pb-2 pt-4">
        <h3 className="pb-1 text-[17px] font-semibold">{L('Характеристики', 'Сипаттамалар', 'Specifications')}</h3>
        {(allSpecs ? specs : specs.slice(0, 4)).map(([k, v], i) => (
          <div key={k} className={`flex items-baseline justify-between gap-4 py-2.5 text-[14px] ${i ? 'border-t border-line' : ''}`}>
            <span className="text-muted">{k}</span><span className="text-right font-medium">{v}</span>
          </div>
        ))}
        {specs.length > 4 && (
          <button type="button" onClick={() => setAllSpecs(x => !x)} className="flex w-full items-center justify-center gap-1 border-t border-line py-3 text-[14px] font-medium text-brand">
            {allSpecs ? L('Свернуть', 'Жасыру', 'Show less') : L('Все характеристики', 'Барлық сипаттамалар', 'All specifications')}
            <Icon name="chev-r" size={14} className={allSpecs ? '-rotate-90' : 'rotate-90'} />
          </button>
        )}
      </section>

      <ReviewsSection p={p} onAll={() => onOpen('reviews', p.id)} />

      {/* similar: vertical 2-column grid at the very bottom (there can be many) */}
      {similar.length > 0 && (
        <section className="pb-6 pt-6">
          <h3 className="px-4 pb-3 text-[17px] font-semibold">{L('Похожие товары', 'Ұқсас тауарлар', 'Similar products')}</h3>
          <div className="grid grid-cols-2 gap-3 px-4">
            {similar.map(x => <ProductCard key={x.id} p={x} onOpen={() => onOpen('product', x.id)} className="bg-white" />)}
          </div>
        </section>
      )}

      {/* buy bar, pinned to the bottom */}
      <div className="sticky bottom-0 z-20 mt-auto flex items-center gap-3 border-t border-line bg-white/95 px-4 pb-7 pt-3 backdrop-blur">
        <span className="min-w-0">
          <b className="block text-[18px] font-bold leading-6">{SM.money(of.price)}<span className="text-[13px] font-normal text-muted"> / {unit}</span></b>
          <span className="block text-[12px] text-[#B7791F]">+{SM.money(bonus)} {L('бонусами', 'бонуспен', 'in bonus')}</span>
        </span>
        <div className="ml-auto w-[190px] shrink-0">
          {q === 0
            ? <Button onClick={() => changeQty(p.id, of.dist, of.minQty)}><Icon name="cart" size={18} />{L('В корзину', 'Себетке', 'Add to cart')}</Button>
            : <div className="flex h-[50px] items-center justify-between rounded-[10px] bg-brand-050 px-1 text-brand">
                <button type="button" onClick={() => changeQty(p.id, of.dist, -1)} aria-label={L('Меньше', 'Азайту', 'Less')} className="grid size-11 place-items-center"><Icon name="minus" size={18} stroke={2.2} /></button>
                <b className="text-[16px] font-semibold">{q} {unit}</b>
                <button type="button" onClick={() => changeQty(p.id, of.dist, 1)} aria-label={L('Больше', 'Көбейту', 'More')} className="grid size-11 place-items-center"><Icon name="plus" size={18} stroke={2.2} /></button>
              </div>}
        </div>
      </div>
    </div>
  )
}

/** Promo card. "N+1" promos count units of the promo products in the current cart (one order),
 *  with a one-tap "add the rest" action. Other promo types just show their terms. */
function PromoCard({ promo }: { promo: any }) {
  const SM = useSM()
  const perOrder = promo.type === 'nplus1'
  const inCart = perOrder ? promo.pids.reduce((t: number, id: string) => t + SM.cart.qty(id, SM.bestOffer(id).dist), 0) : 0
  const left = Math.max(0, promo.target - inCart), done = perOrder && left === 0
  return (
    <section className="mt-2 rounded-[22px] bg-white p-4">
      <div className="flex items-start gap-3">
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${done ? 'bg-[#E8F8EE] text-[#1E9E4A]' : 'bg-[#FFF1E6] text-[#E8590C]'}`}><Icon name={done ? 'check' : 'gift'} size={20} /></span>
        <span className="min-w-0 flex-1">
          <b className="block text-[15px] font-semibold leading-5">{SM.tx(promo.t)}</b>
          <span className="mt-0.5 block text-[13px] leading-[18px] text-muted">
            {!perOrder ? SM.tx(promo.d)
              : done ? L('Подарочный блок приедет с этим заказом', 'Сыйлық блок осы тапсырыспен келеді', 'The free case comes with this order')
              : L(`В корзине ${inCart} из ${promo.target} — добавьте ещё ${left}`, `Себетте ${promo.target}-ден ${inCart} — тағы ${left} қосыңыз`, `${inCart} of ${promo.target} in your cart, add ${left} more`)}
          </span>
        </span>
      </div>
      {perOrder && (
        <div className="mt-3 flex gap-1">
          {Array.from({ length: promo.target }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < inCart ? (done ? 'bg-[#1E9E4A]' : 'bg-[#E8590C]') : 'bg-canvas'}`} />
          ))}
        </div>
      )}
    </section>
  )
}

function Fact({ icon, v, k }: { icon: ReactNode; v: string; k: string }) {
  return (
    <div className="flex flex-col px-4">
      <span className="grid size-9 place-items-center rounded-xl bg-brand-050 text-brand">{icon}</span>
      <b className="mt-2.5 text-[15px] font-semibold leading-5">{v}</b>
      <span className="text-[12px] leading-4 text-muted">{k}</span>
    </div>
  )
}

function RoundBtn({ label, onClick, pressed, children }: { label: string; onClick: () => void; pressed?: boolean; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} aria-pressed={pressed}
      className="grid size-[38px] place-items-center rounded-full bg-white text-ink shadow-[0_2px_10px_rgba(0,0,0,.08)] transition-transform active:scale-90">
      {children}
    </button>
  )
}


const Star = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#FFB800"><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" /></svg>
)
const Coin = () => (
  <svg width="16" height="16" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#FFD66B" /><circle cx="12" cy="12" r="6.5" fill="none" stroke="#E0A526" strokeWidth="1.6" /><path d="M10.2 9.2h2.6a1.6 1.6 0 0 1 0 3.2h-2.6v-3.2Zm0 3.2V15" stroke="#B7791F" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
)
const HeartIcon = ({ on }: { on: boolean }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" className={on ? 'text-[#FF2D55]' : ''} fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
    <path d="M12 20.3c-.3 0-.6-.1-.8-.3C7.4 16.8 3.5 13.5 3.5 9.3 3.5 6.6 5.6 4.5 8.2 4.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.6 0 4.7 2.1 4.7 4.8 0 4.2-3.9 7.5-7.7 10.7-.2.2-.5.3-.8.3Z" />
  </svg>
)
const ShareIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3.5v11M8 7.5l4-4 4 4" /><path d="M7 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1" />
  </svg>
)
const TruckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2.5 6.5h11v9h-11z" /><path d="M13.5 9.5h4l3 3.2v2.8h-7" /><circle cx="6.5" cy="17" r="1.8" fill="white" /><circle cx="17" cy="17" r="1.8" fill="white" />
  </svg>
)
const StackIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <rect x="3.5" y="13" width="7.5" height="7" rx="1.2" /><rect x="13" y="13" width="7.5" height="7" rx="1.2" /><rect x="8.2" y="4" width="7.5" height="7" rx="1.2" />
  </svg>
)
const CheckBoxIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 8 12 3.5 20.5 8v8L12 20.5 3.5 16z" /><path d="m8.5 12 2.4 2.4 4.6-4.8" />
  </svg>
)
