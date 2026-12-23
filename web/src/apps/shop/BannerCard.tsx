import { SM } from '../../sm'
import { BANNER_H, BANNER_W, bannerNames, type Banner } from '../../sm/banners'

/** One banner of the home page: the picture for the client's language. */
export function BannerCard({ b, onClick }: { b: Banner; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} style={{ aspectRatio: BANNER_W / BANNER_H }} className="block w-full overflow-hidden rounded-[20px] bg-canvas">
      <img src={SM.photo(SM.tx(b.img)) ?? ''} alt={bannerNames(b).join(', ')} draggable={false} className="size-full object-cover" />
    </button>
  )
}
