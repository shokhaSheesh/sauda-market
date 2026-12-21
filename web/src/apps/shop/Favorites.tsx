import { useSM, L } from '../../sm/useSM'
import { EmptyState } from '../../ui/EmptyState'
import { TAB_H } from './order'
import { Button } from '../../ui/Button'
import { ProductCard } from './ProductCard'
import { ScreenHeader } from './ScreenHeader'
import { favIds } from './favs'
import { plural } from './FilterSheet'
import type { Open } from './Home'

/** /shop/favorites: liked products as a 2-column grid; empty state sends you to the catalogue. */
export function Favorites({ onBack, onOpen }: { onBack: () => void; onOpen: Open }) {
  const SM = useSM()
  const list = favIds().map(id => SM.prod(id))
  return (
    <div className="flex min-h-full flex-col bg-white pb-6">
      <ScreenHeader title={L('Избранное', 'Таңдаулылар', 'Favourites')} onBack={onBack} />
      {list.length > 0 ? (
        <>
          <span className="px-4 pb-3 pt-1 text-[14px] text-muted">{list.length} {plural(list.length)}</span>
          <div className="grid grid-cols-2 gap-3 px-4">
            {list.map(p => <ProductCard key={p.id} p={p} onOpen={() => onOpen('product', p.id)} />)}
          </div>
        </>
      ) : (
        <EmptyState bottom={TAB_H}
          title={L('Здесь пока пусто', 'Әзірге бос', 'Nothing here yet')}
          text={L('Нажимайте ♡ на товарах, чтобы быстро находить их и заказывать снова', 'Тауарларды тез табу үшін ♡ басыңыз', 'Tap ♡ on products to find and reorder them quickly')}
          actions={<Button onClick={() => onOpen('catalog')}>{L('Перейти в каталог', 'Каталогқа өту', 'Browse the catalogue')}</Button>} />
      )}
    </div>
  )
}
