import { useState } from 'react'
import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { Button } from '../../ui/Button'
import { Sheet } from '../../ui/Sheet'
import { ProductImg } from '../../ui/ProductImg'
import { ScreenHeader } from './ScreenHeader'
import { EmptyState } from '../../ui/EmptyState'
import { changeQty, shortText } from './cart'
import { unitN } from './units'
import { SELLER, TAB_H, cartSummary, linesWord } from './order'
import type { Open } from './Home'

/** /shop/cart — just the lines and a summary (Товары → Кешбек → Доставка → Итого).
 *  «Оформить» sits at the bottom, right above the tab bar; disabled until the minimum order is reached. */
export function Cart({ onOpen, onCheckout }: { onOpen: Open; onCheckout: () => void }) {
  const SM = useSM()
  const c = cartSummary()
  const [clear, setClear] = useState(false)

  if (!c.items.length) return <Empty onOpen={onOpen} />

  const cb = SM.cartEarn(c.items)

  return (
    <div className="flex min-h-full flex-col bg-canvas">
      <ScreenHeader title={L('Корзина', 'Себет', 'Cart')}
        right={<button type="button" onClick={() => setClear(true)} aria-label={L('Очистить', 'Тазалау', 'Clear')} className="grid size-[38px] place-items-center rounded-full text-muted hover:bg-canvas hover:text-ink"><Icon name="trash" size={19} /></button>} />

      {/* lines */}
      <section className="mx-4 mt-3 rounded-2xl bg-white px-4">
        {c.items.map(i => <Line key={i.pid} pid={i.pid} qty={i.qty} onOpen={onOpen} />)}
      </section>

      {/* summary */}
      <section className="mx-4 mt-3 rounded-2xl bg-white p-4 text-[14px]">
        <Row k={`${L('Товары', 'Тауарлар', 'Items')} · ${c.items.length}`} v={SM.money(c.total)} />
        <Row k={L('Кешбек', 'Кешбэк', 'Cashback')} v={<span className="text-[#1E9E4A]">+{SM.money(cb)}</span>} />
        <Row k={L('Доставка', 'Жеткізу', 'Delivery')} v={<span className="text-[#1E9E4A]">{L('Бесплатно', 'Тегін', 'Free')}</span>} />
        <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
          <b className="text-[16px] font-semibold">{L('Итого', 'Барлығы', 'Total')}</b>
          <b className="text-[18px] font-bold">{SM.money(c.total)}</b>
        </div>
      </section>
      <div className="h-4" />

      {/* CTA right above the tab bar; the minimum order (meeting: ~$500–600) lives only here */}
      <div className="sticky z-10 mt-auto border-t border-line bg-white/95 px-4 pb-3 pt-3 backdrop-blur" style={{ bottom: TAB_H }}>
        {c.lack > 0 && <p className="pb-2 text-center text-[12.5px] text-muted">{L(`Минимальный заказ ${SM.money(c.min)}`, `Ең аз тапсырыс ${SM.money(c.min)}`, `Minimum order ${SM.money(c.min)}`)}</p>}
        <Button onClick={onCheckout} disabled={c.lack > 0 || c.short}>
          {c.short ? L('Измените недоступные товары', 'Қолжетімсіз тауарларды өзгертіңіз', 'Change the unavailable items') : c.lack > 0
            ? L(`Добавьте ещё на ${SM.money(c.lack)}`, `Тағы ${SM.money(c.lack)} қосыңыз`, `Add ${SM.money(c.lack)} more`)
            : <>{L('Оформить заказ', 'Тапсырыс беру', 'Checkout')}<span className="font-normal opacity-80">·</span>{SM.money(c.total)}</>}
        </Button>
      </div>

      {clear && (
        <Sheet title={L('Очистить корзину?', 'Себетті тазалау керек пе?', 'Clear the cart?')} onClose={() => setClear(false)}
          footer={<div className="flex gap-2">
            <Button variant="outline" onClick={() => setClear(false)}>{L('Отмена', 'Болдырмау', 'Cancel')}</Button>
            <Button className="!bg-[#FF3B30] hover:!bg-[#E0352B]" onClick={() => { SM.cart.clear(); setClear(false) }}>{L('Очистить', 'Тазалау', 'Clear')}</Button>
          </div>}>
          <p className="pb-2 text-center text-[14px] text-muted">{L(`Удалим ${c.items.length} ${linesWord(c.items.length)} на ${SM.money(c.total)}`, `${c.items.length} позиция жойылады, ${SM.money(c.total)}`, `${c.items.length} ${linesWord(c.items.length)} for ${SM.money(c.total)} will be removed`)}</p>
        </Sheet>
      )}
    </div>
  )
}

function Line({ pid, qty, onOpen }: { pid: string; qty: number; onOpen: Open }) {
  const SM = useSM()
  const p = SM.prod(pid); const o = SM.offer(p, SELLER), short = shortText(pid, qty)
  return (
    <div className="flex gap-3 border-b border-line py-3 last:border-b-0">
      <button type="button" onClick={() => onOpen('product', p.id)} className="relative size-[72px] shrink-0 overflow-hidden rounded-xl bg-[#F6F7F9]">
        <span className="absolute inset-1.5"><ProductImg p={p} className="mix-blend-multiply" /></span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col">
        <button type="button" onClick={() => onOpen('product', p.id)} className="line-clamp-2 text-left text-[14px] leading-[19px]">{SM.pname(p)}</button>
        <span className="mt-0.5 text-[12px] text-muted">{o.old && <><s>{SM.money(o.old)}</s> </>}{SM.money(o.price)} / {SM.unit(p.unit)} · {L('мин.', 'ең аз', 'min.')} {unitN(p.unit, o.minQty)}</span>
        {short && <span role="alert" className="mt-0.5 text-[12.5px] font-medium text-[#D92D20]">{short}</span>}
        <div className="mt-auto flex items-center justify-between pt-2">
          <b className="text-[15px] font-bold">{SM.money(o.price * qty)}</b>
          <div className="flex h-8 items-center rounded-full bg-canvas">
            <button type="button" onClick={() => changeQty(p.id, SELLER, -1)} aria-label={L('Меньше', 'Азайту', 'Less')} className="grid size-8 place-items-center text-ink">
              <Icon name={qty <= o.minQty ? 'trash' : 'minus'} size={qty <= o.minQty ? 15 : 16} stroke={2} />
            </button>
            <span className="min-w-[56px] text-center text-[13px] font-semibold">{unitN(p.unit, qty)}</span>
            <button type="button" onClick={() => changeQty(p.id, SELLER, 1)} aria-label={L('Больше', 'Көбейту', 'More')} className="grid size-8 place-items-center text-ink"><Icon name="plus" size={16} stroke={2} /></button>
          </div>
        </div>
      </div>
    </div>
  )
}

function Empty({ onOpen }: { onOpen: Open }) {
  return (
    <div className="flex min-h-full flex-col bg-white">
      <ScreenHeader title={L('Корзина', 'Себет', 'Cart')} />
      <EmptyState bottom={TAB_H}
        title={L('Корзина пуста', 'Себет бос', 'Your cart is empty')}
        text={L('Добавьте товары из каталога или попросите ИИ собрать заказ', 'Каталогтан тауар қосыңыз немесе ЖИ-ден тапсырыс жинауды сұраңыз', 'Add from the catalogue or ask AI to build an order')}
        actions={<>
          <Button onClick={() => onOpen('catalog')}>{L('Перейти в каталог', 'Каталогқа өту', 'Browse the catalogue')}</Button>
          <Button variant="outline" onClick={() => onOpen('ai')}><Icon name="sparkle" size={18} />{L('Собрать заказ с ИИ', 'ЖИ-мен тапсырыс жинау', 'Build an order with AI')}</Button>
        </>} />
    </div>
  )
}

export function Row({ k, v }: { k: React.ReactNode; v: React.ReactNode }) {
  return <div className="flex items-center justify-between py-1.5"><span className="text-muted">{k}</span><span className="font-medium">{v}</span></div>
}

export const Coin = () => (
  <svg width="15" height="15" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#FFC53D" /><circle cx="12" cy="12" r="7" fill="none" stroke="#D48806" strokeWidth="1.6" /><path d="M12 8.5v7M9.8 10.2h4.4" stroke="#D48806" strokeWidth="1.6" strokeLinecap="round" /></svg>
)
