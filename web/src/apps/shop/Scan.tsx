import { useEffect, useRef, useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { ProductImg } from '../../ui/ProductImg'
import { beep } from '../../ui/beep'
import { allProducts } from './catalogData'
import { changeQty } from './cart'
import type { Open } from './Home'

/** Step 7b: barcode scanner. Like a POS scanner: point at a barcode, beep, the exact product pops up,
 *  add it and keep scanning. Demo: a product is "recognised" ~1.6 s after the camera is idle.
 *  Fallback: type the code by hand (real keyboard). */
export function Scan({ onClose, onOpen }: { onClose: () => void; onOpen: Open }) {
  const SM = useSM()
  const [torch, setTorch] = useState(false)
  const [hit, setHit] = useState<string | null>(null)       // product id shown in the result sheet
  const [manual, setManual] = useState(false)
  const [code, setCode] = useState('')
  const [miss, setMiss] = useState(false)
  const [added, setAdded] = useState<string[]>([])          // products added during this session
  const seq = useRef(0)

  // demo sequence: popular products first, then the rest
  const demo = useRef(allProducts().slice().sort((a, b) => (b.hit ? 1 : 0) - (a.hit ? 1 : 0)).map(p => p.id))

  const scanning = !hit && !manual
  useEffect(() => {
    if (!scanning) return
    const t = setTimeout(() => { beep(); setHit(demo.current[seq.current++ % demo.current.length]) }, 1600)
    return () => clearTimeout(t)
  }, [scanning])

  const findCode = (e: React.FormEvent) => {
    e.preventDefault()
    const p = SM.byCode(code)
    if (!p || !SM.inStock(p)) { setMiss(true); return }
    beep(); setManual(false); setCode(''); setMiss(false); setHit(p.id)
  }

  const p = hit ? SM.prod(hit) : null
  const of = p ? SM.bestOffer(p) : null
  const q = p ? SM.cart.qty(p.id, of.dist) : 0
  const add = () => { changeQty(p.id, of.dist, of.minQty, 'scan'); setAdded(a => (a.includes(p.id) ? a : [...a, p.id])) }

  const photo = SM.photo('shelf')
  const corner = `absolute size-9 border-[4px] transition-colors duration-200 ${hit ? 'border-[#34C759]' : 'border-white'}`

  return (
    <div className="relative flex min-h-full flex-col overflow-hidden bg-black text-white">
      {photo && <img src={photo} alt="" className={`absolute inset-0 size-full object-cover blur-[2px] ${torch ? 'brightness-[.8]' : 'brightness-[.45]'}`} />}

      {/* top bar */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-[58px]">
        <button type="button" onClick={onClose} aria-label={L('Закрыть', 'Жабу', 'Close')} className="grid size-10 place-items-center rounded-full bg-black/40 backdrop-blur">
          <Icon name="x" size={20} />
        </button>
        <b className="text-[17px] font-semibold">{L('Сканер', 'Сканер', 'Scanner')}</b>
        <button type="button" onClick={() => setTorch(t => !t)} aria-label={L('Фонарик', 'Шам', 'Flashlight')} aria-pressed={torch}
          className={`grid size-10 place-items-center rounded-full backdrop-blur ${torch ? 'bg-white text-black' : 'bg-black/40'}`}>
          <Icon name="zap" size={19} />
        </button>
      </div>

      {/* barcode frame with a laser line */}
      <div className="relative z-10 mx-auto mt-28 h-[150px] w-[290px]">
        <i className={`${corner} left-0 top-0 rounded-tl-2xl border-b-0 border-r-0`} />
        <i className={`${corner} right-0 top-0 rounded-tr-2xl border-b-0 border-l-0`} />
        <i className={`${corner} bottom-0 left-0 rounded-bl-2xl border-r-0 border-t-0`} />
        <i className={`${corner} bottom-0 right-0 rounded-br-2xl border-l-0 border-t-0`} />
        {scanning && <span className="absolute inset-x-5 top-1/2 h-0.5 animate-scan rounded-full bg-[#FF3B30] shadow-[0_0_12px_2px_rgba(255,59,48,.7)]" />}
      </div>
      <p className="relative z-10 mt-6 px-10 text-center text-[15px] font-medium text-white/90">
        {hit ? L('Штрихкод распознан', 'Штрихкод танылды', 'Barcode recognised') : L('Наведите камеру на штрихкод товара', 'Камераны тауар штрихкодына бағыттаңыз', 'Point the camera at a product barcode')}
      </p>

      {/* bottom: session summary + manual entry */}
      <div className="relative z-10 mt-auto flex flex-col items-center gap-3 px-4 pb-10">
        {added.length > 0 && (
          <button type="button" onClick={() => onOpen('cart')} className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-[14px] font-semibold text-ink shadow-lg">
            <Icon name="cart" size={17} className="text-brand" />
            {L(`Добавлено: ${added.length}`, `Қосылды: ${added.length}`, `Added: ${added.length}`)}
            <span className="text-muted">·</span><span className="text-brand">{L('В корзину', 'Себетке', 'Cart')}</span>
          </button>
        )}
        <button type="button" onClick={() => setManual(true)} className="flex items-center gap-2 rounded-full bg-white/15 px-5 py-3 text-sm font-semibold backdrop-blur">
          <Icon name="edit" size={16} />{L('Ввести код вручную', 'Кодты қолмен енгізу', 'Enter code manually')}
        </button>
      </div>

      {/* result sheet: the exact product */}
      {p && (
        <Panel onClose={() => setHit(null)}>
          <div className="flex gap-3">
            <button type="button" onClick={() => onOpen('product', p.id)} className="relative size-[88px] shrink-0 overflow-hidden rounded-2xl bg-canvas">
              <span className="absolute inset-2"><ProductImg p={p} className="mix-blend-multiply" /></span>
            </button>
            <div className="min-w-0 flex-1 pt-0.5">
              <b className="line-clamp-2 text-[16px] font-semibold leading-5">{SM.pname(p)}</b>
              <span className="mt-1 block text-[13px] text-muted">{SM.tx(p.pack)} · {SM.unit(p.unit)}</span>
              <span className="mt-1.5 block text-[18px] font-bold">{SM.money(of.price)}</span>
            </div>
          </div>
          <span className="mt-3 flex items-center gap-1.5 text-[12px] text-muted"><Icon name="barcode" size={14} />{p.barcode}</span>
          <div className="mt-4 flex gap-2">
            {q === 0
              ? <Button onClick={add}><Icon name="plus" size={18} stroke={2.2} />{L('В корзину', 'Себетке', 'Add to cart')}</Button>
              : <div className="flex h-[50px] flex-1 items-center justify-between rounded-[10px] bg-brand-050 px-1 text-brand">
                  <button type="button" onClick={() => changeQty(p.id, of.dist, -1)} aria-label={L('Меньше', 'Азайту', 'Less')} className="grid size-11 place-items-center"><Icon name="minus" size={18} stroke={2.2} /></button>
                  <b className="text-[16px] font-semibold">{q} {SM.unit(p.unit)}</b>
                  <button type="button" onClick={() => changeQty(p.id, of.dist, 1)} aria-label={L('Больше', 'Көбейту', 'More')} className="grid size-11 place-items-center"><Icon name="plus" size={18} stroke={2.2} /></button>
                </div>}
          </div>
          <Button variant="outline" className="mt-2" onClick={() => setHit(null)}>
            <Icon name="barcode" size={18} />{L('Сканировать следующий', 'Келесісін сканерлеу', 'Scan next')}
          </Button>
        </Panel>
      )}

      {/* manual code entry */}
      {manual && (
        <Panel onClose={() => { setManual(false); setMiss(false) }}>
          <form onSubmit={findCode}>
            <b className="block text-[17px] font-semibold">{L('Код товара', 'Тауар коды', 'Product code')}</b>
            <span className="mt-1 block text-[13px] text-muted">{L('Цифры под штрихкодом на упаковке', 'Қаптамадағы штрихкод астындағы сандар', 'The digits under the barcode on the pack')}</span>
            <input autoFocus inputMode="numeric" value={code} placeholder="4870001200015"
              onChange={e => { setCode(e.target.value.replace(/\D/g, '').slice(0, 14)); setMiss(false) }}
              className={`mt-3 h-12 w-full rounded-xl bg-canvas px-4 text-[17px] font-medium tracking-[1.5px] outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-[#B5B7BC] focus:ring-2 ${miss ? 'ring-2 ring-[#FF3B30]' : 'focus:ring-brand'}`} />
            <span className={`block h-6 pt-1.5 text-[13px] ${miss ? 'text-[#FF3B30]' : 'text-muted'}`}>
              {miss ? L('Товар с таким кодом не найден', 'Мұндай кодпен тауар табылмады', 'No product with this code') : L('8–14 цифр', '8–14 сан', '8–14 digits')}
            </span>
            <Button type="submit" className="mt-2" disabled={code.length < 8}>{L('Найти товар', 'Тауарды табу', 'Find product')}</Button>
          </form>
        </Panel>
      )}
    </div>
  )
}

/** White bottom panel over the camera (CTA at the bottom). */
function Panel({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end">
      <div className="absolute inset-0 animate-fade-in bg-black/30" onClick={onClose} />
      <div className="relative animate-sheet-up rounded-t-[22px] bg-white px-4 pb-8 pt-2 text-ink">
        <span className="mx-auto mb-3 block h-[5px] w-9 rounded-full bg-line" />
        {children}
      </div>
    </div>
  )
}
