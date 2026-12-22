import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { ProductImg } from '../../ui/ProductImg'
import { changeQty } from './cart'
import { HitBadge } from './HitBadge'
import { isFav, toggleFav } from './favs'
import { photosOf } from './Gallery'

/** Product card (shared by home rows and catalogue grids).
 *
 *  Strict vertical rhythm so cards in a row always line up:
 *    photo  — fixed square, image absolutely positioned (a tall photo can never stretch the card)
 *    price  — one line
 *    name   — always exactly 2 lines tall
 *    pack   — one line
 *    button — pushed to the bottom with mt-auto
 */
export function ProductCard({ p, onOpen, className = '' }: { p: any; onOpen: () => void; className?: string }) {
  const SM = useSM()
  const of = SM.bestOffer(p); const q = SM.cart.qty(p.id, of.dist)
  const off = of.old ? Math.round(100 - (100 * of.price) / of.old) : 0

  return (
    <div className={`relative flex flex-col rounded-2xl bg-white p-2 ring-1 ring-line transition-shadow hover:shadow-[0_4px_16px_rgba(0,0,0,.06)] ${className}`}>
      {/* photo: swipe left/right when the product has several photos; tap opens the product */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F6F7F9]">
        <CardPhotos p={p} onOpen={onOpen} />
        {(off > 0 || p.hit) && (
          <span className="pointer-events-none absolute left-1.5 top-1.5 flex gap-1">
            {off > 0 && <span className="rounded-md bg-[#FF3B30] px-1.5 py-0.5 text-[11px] font-bold leading-4 text-white">−{off}%</span>}
            {p.hit && <HitBadge />}
          </span>
        )}
      </div>
      <button type="button" onClick={() => toggleFav(p.id)} aria-pressed={isFav(p.id)} aria-label={L('В избранное', 'Таңдаулыға', 'Favourite')}
        className={`absolute right-3.5 top-3.5 grid size-8 place-items-center rounded-full bg-white/90 shadow-[0_1px_6px_rgba(0,0,0,.08)] transition-transform active:scale-90 ${isFav(p.id) ? 'text-[#FF2D55]' : 'text-[#9A9CA3] hover:text-ink'}`}>
        <svg width="17" height="17" viewBox="0 0 24 24" fill={isFav(p.id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><path d="M12 20.3c-.3 0-.6-.1-.8-.3C7.4 16.8 3.5 13.5 3.5 9.3 3.5 6.6 5.6 4.5 8.2 4.5c1.6 0 3 .8 3.8 2 .8-1.2 2.2-2 3.8-2 2.6 0 4.7 2.1 4.7 4.8 0 4.2-3.9 7.5-7.7 10.7-.2.2-.5.3-.8.3Z" /></svg>
      </button>

      {/* text */}
      <button type="button" onClick={onOpen} className="mt-2.5 px-1 text-left">
        <span className="flex h-6 items-baseline gap-1.5">
          <b className="text-[17px] font-bold tracking-[-0.2px]">{SM.money(of.price)}</b>
          {of.old && <s className="text-xs text-muted">{SM.money(of.old)}</s>}
        </span>
        <span className="mt-1 line-clamp-2 h-10 text-[13.5px] leading-5 text-ink">{SM.pname(p)}</span>
        <span className="mt-1 block h-4 truncate text-xs leading-4 text-muted">{SM.tx(p.pack)} · {SM.unit(p.unit)}</span>
      </button>

      {/* add / stepper — always at the bottom */}
      <div className="mt-auto pt-3">
        {q === 0 && !SM.inStock(p) ? (
          <span className="flex h-9 items-center justify-center text-[13px] text-muted">{L('Нет в наличии', 'Қолда жоқ', 'Out of stock')}</span>
        ) : q === 0 ? (
          <button type="button" onClick={() => changeQty(p.id, of.dist, of.minQty)}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-[10px] bg-brand-050 text-[13.5px] font-semibold text-brand transition-colors hover:bg-[#E0EAFF]">
            <Icon name="plus" size={16} stroke={2.2} />{L('В корзину', 'Себетке', 'Add')}
          </button>
        ) : (
          <div className="flex h-9 items-center justify-between rounded-[10px] bg-brand text-white">
            <button type="button" onClick={() => changeQty(p.id, of.dist, -1)} aria-label={L('Меньше', 'Азайту', 'Less')} className="grid h-9 w-9 place-items-center"><Icon name="minus" size={16} stroke={2.2} /></button>
            <b className="text-[13.5px] font-semibold">{q} {SM.unit(p.unit)}</b>
            <button type="button" onClick={() => changeQty(p.id, of.dist, 1)} aria-label={L('Больше', 'Көбейту', 'More')} className="grid h-9 w-9 place-items-center"><Icon name="plus" size={16} stroke={2.2} /></button>
          </div>
        )}
      </div>
    </div>
  )
}

/** Card photo strip: scroll-snap (touch swipe / trackpad), dots appear only with 2+ photos.
 *  Capped at 5 photos so the dots stay short. */
function CardPhotos({ p, onOpen }: { p: any; onOpen: () => void }) {
  const SM = useSM()
  const srcs = photosOf(p).slice(0, 5)
  const [i, setI] = useState(0)
  if (srcs.length < 2) return (
    <button type="button" onClick={onOpen} aria-label={SM.pname(p)} className="absolute inset-0">
      <span className="absolute inset-3"><ProductImg p={p} className="mix-blend-multiply" /></span>
    </button>
  )
  return (
    <>
      <div onScroll={e => { const el = e.currentTarget; setI(Math.round(el.scrollLeft / el.clientWidth)) }}
        className="absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {srcs.map((src, k) => (
          <button key={src} type="button" onClick={onOpen} aria-label={`${SM.pname(p)} · ${k + 1}/${srcs.length}`}
            className="relative h-full w-full shrink-0 snap-center snap-always">
            <img src={src} alt="" loading="lazy" draggable={false} className="absolute inset-3 size-[calc(100%-1.5rem)] object-contain mix-blend-multiply" />
          </button>
        ))}
      </div>
      <span className="pointer-events-none absolute inset-x-0 bottom-1.5 flex justify-center gap-1">
        {srcs.map((_, k) => <span key={k} className={`h-1 rounded-full transition-all ${k === i ? 'w-3 bg-ink/70' : 'w-1 bg-ink/20'}`} />)}
      </span>
    </>
  )
}
