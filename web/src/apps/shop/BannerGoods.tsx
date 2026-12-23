import { useSM, L } from '../../sm/useSM'
import { bannerGoods, bannerNames, type Banner } from '../../sm/banners'
import { ProductCard } from './ProductCard'
import { ScreenHeader } from './ScreenHeader'
import type { Open } from './Home'

/** /shop/banner/:id — the products of a banner that opens several categories or products. */
export function BannerGoods({ b, onBack, onOpen }: { b: Banner; onBack: () => void; onOpen: Open }) {
  useSM()
  return (
    <div className="flex min-h-full flex-col bg-canvas pb-8">
      <ScreenHeader title={b.kind === 'cat' ? bannerNames(b).join(', ') : L('Товары', 'Тауарлар', 'Products')} onBack={onBack} />
      <div className="grid grid-cols-2 gap-3 px-4 pt-3">{bannerGoods(b).map(p => <ProductCard key={p.id} p={p} onOpen={() => onOpen('product', p.id)} />)}</div>
    </div>
  )
}
