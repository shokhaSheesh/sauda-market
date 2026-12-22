import { useSM, L } from '../../sm/useSM'
import { promoProgress, promosFor, type Promo } from '../../sm/promos'
import { goalText, PROMO_ICON, promoItems, promoTerms } from '../../sm/promoText'
import { EmptyState } from '../../ui/EmptyState'
import { Icon } from '../../ui/Icon'
import { ProductCard } from './ProductCard'
import { ScreenHeader } from './ScreenHeader'
import type { Open } from './Home'

const until = (SM: any, pr: Promo) => `${L('до', '', 'until')} ${SM.date(pr.till)}${L('', ' дейін', '')}`.trim()

/** /shop/promos — what works for this shop now. */
export function Promos({ onBack, onOpen }: { onBack: () => void; onOpen: Open }) {
  useSM()
  const list = promosFor()
  return (
    <div className="flex min-h-full flex-col bg-canvas pb-8">
      <ScreenHeader title={L('Акции', 'Акциялар', 'Promotions')} onBack={onBack} />
      {!list.length && <EmptyState title={L('Сейчас акций нет', 'Қазір акция жоқ', 'No promotions right now')} />}
      <div className="flex flex-col gap-2 px-4 pt-3">{list.map(pr => <PromoRow key={pr.id} pr={pr} onOpen={() => onOpen(`promos/${pr.id}`)} />)}</div>
    </div>
  )
}

/** One promotion: what it gives, until when, and how much is left. `inCart`: packs in the cart that count for «N+1». */
export function PromoRow({ pr, inCart, onOpen }: { pr: Promo; inCart?: number; onOpen?: () => void }) {
  const SM = useSM()
  const goal = pr.target ?? 0, n = pr.type === 'volume' ? promoProgress(pr) : inCart, done = n != null && n >= goal
  const Box = onOpen ? 'button' : 'div'
  return (
    <Box {...(onOpen ? { type: 'button' as const, onClick: onOpen } : {})} className="block w-full rounded-2xl bg-white p-4 text-left">
      <span className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-050 text-brand"><Icon name={PROMO_ICON[pr.type]} size={20} /></span>
        <span className="min-w-0 flex-1">
          <b className="block text-[15px] font-semibold leading-5">{SM.tx(pr.n)}</b>
          <span className="mt-0.5 block text-[13px] leading-[18px] text-muted">{promoTerms(pr)} · {until(SM, pr)}</span>
        </span>
        {onOpen && <Icon name="chev-r" size={18} className="mt-2.5 text-muted" />}
      </span>
      {n != null && <>
        <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-canvas"><span className={`block h-full rounded-full ${done ? 'bg-[#1E9E4A]' : 'bg-brand'}`} style={{ width: `${Math.min(100, (100 * n) / goal)}%` }} /></span>
        <span className="mt-1.5 block text-[13px] text-muted">{pr.type === 'volume'
          ? `${goalText(pr, n)} ${L('из', '/', 'of')} ${goalText(pr, goal)}`
          : done ? L('Подарок приедет с этим заказом', 'Сыйлық осы тапсырыспен келеді', 'The gift comes with this order')
            : L(`В корзине ${n} из ${goal}`, `Себетте ${goal}-ден ${n}`, `${n} of ${goal} in your cart`)}</span>
      </>}
    </Box>
  )
}

/** /shop/promos/:id — terms and the products. */
export function PromoScreen({ pr, onBack, onOpen }: { pr: Promo; onBack: () => void; onOpen: Open }) {
  const SM = useSM()
  const items = promoItems(pr).filter(p => SM.inStock(p)), n = SM.cart.items().filter((i: any) => items.some(p => p.id === i.pid)).reduce((t: number, i: any) => t + i.qty, 0)
  return (
    <div className="flex min-h-full flex-col bg-canvas pb-8">
      <ScreenHeader title={L('Акция', 'Акция', 'Promotion')} onBack={onBack} />
      <div className="px-4 pt-3">
        <PromoRow pr={pr} inCart={pr.type === 'nplus1' ? n : undefined} />
        {SM.tx(pr.d) && <p className="px-1 pt-3 text-[14px] leading-5 text-ink/85">{SM.tx(pr.d)}</p>}
      </div>
      <div className="grid grid-cols-2 gap-3 px-4 pt-4">{items.map(p => <ProductCard key={p.id} p={p} onOpen={() => onOpen('product', p.id)} />)}</div>
    </div>
  )
}
