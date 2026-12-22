import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { ProductImg } from '../../ui/ProductImg'
import { catProduct, liveCats } from './catalogData'
import type { Open } from './Home'

/** Catalogue tab: centred title, search, 3-column category tiles (ref: Alif Shop). */
export function Catalog({ onOpen }: { onOpen: Open }) {
  const SM = useSM()
  return (
    <div className="min-h-full bg-white pb-6 pt-[50px]">
      <h1 className="flex h-11 items-center justify-center text-[17px] font-semibold">{L('Каталог', 'Каталог', 'Catalogue')}</h1>

      <div className="px-4 pt-1">
        <div className="flex h-11 items-center gap-2 rounded-xl bg-canvas pl-3 pr-1 text-muted">
          <button onClick={() => onOpen('search')} className="flex flex-1 items-center gap-2 text-left text-[15px]">
            <Icon name="search" size={18} />{L('Поиск товаров', 'Тауарларды іздеу', 'Search products')}
          </button>
          <button onClick={() => onOpen('scan')} aria-label={L('Сканер штрихкодов', 'Штрихкод сканері', 'Barcode scanner')}
            className="grid size-9 place-items-center rounded-lg text-ink hover:bg-white">
            <Icon name="barcode" size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 px-3 pt-4">
        {liveCats().map((c: any) => {
          const p = catProduct(c.id)
          return (
            <button key={c.id} onClick={() => onOpen('category', c.id)}
              className="flex aspect-[0.92] flex-col items-center rounded-2xl bg-canvas px-1.5 pb-2.5 pt-3 transition-[background-color,transform] hover:bg-[#E9EBEE] active:scale-[0.97]">
              <span className="relative w-[72%] flex-1">
                {c.photo ? <img src={SM.photo(c.photo) ?? ''} alt="" className="absolute inset-0 size-full object-contain" /> : p && <span className="absolute inset-0"><ProductImg p={p} className="drop-shadow-[0_6px_8px_rgba(0,0,0,0.12)]" /></span>}
              </span>
              <span className="mt-2 flex h-8 items-center text-center text-[12.5px] font-medium leading-[15px] text-ink">{SM.tx(c)}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
