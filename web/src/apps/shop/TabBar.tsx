import type { ReactNode } from 'react'
import { useSM, L } from '../../sm/useSM'
import { TAB_H } from './order'

export type Tab = 'home' | 'catalog' | 'cart' | 'orders' | 'profile'

/** Tab icons drawn for the bar: same 1.8 stroke everywhere; the active tab gets a filled version. */
const ICONS: Record<Tab, (on: boolean) => ReactNode> = {
  home: on => on
    ? <><path d="M3.5 10.2 12 3.6l8.5 6.6V19a1.6 1.6 0 0 1-1.6 1.6H5.1A1.6 1.6 0 0 1 3.5 19z" fill="currentColor" /><rect x="9.6" y="14" width="4.8" height="6.6" rx="1.2" fill="#fff" /></>
    : <><path d="M3.5 10.2 12 3.6l8.5 6.6V19a1.6 1.6 0 0 1-1.6 1.6H5.1A1.6 1.6 0 0 1 3.5 19z" /><path d="M9.6 20.6v-5.4a1.2 1.2 0 0 1 1.2-1.2h2.4a1.2 1.2 0 0 1 1.2 1.2v5.4" /></>,
  catalog: on => [[3.5, 3.5], [13.5, 3.5], [3.5, 13.5], [13.5, 13.5]].map(([x, y]) =>
    <rect key={`${x}${y}`} x={x} y={y} width="7" height="7" rx="2.2" fill={on ? 'currentColor' : 'none'} />),
  cart: on => <>
    <path d="M2.8 4h2.4l2.2 10.3a1.6 1.6 0 0 0 1.6 1.3h8.3a1.6 1.6 0 0 0 1.5-1.2L20.6 8H6" />
    {on && <path d="M6 8h14.6l-1.8 6.4a1.6 1.6 0 0 1-1.5 1.2H9a1.6 1.6 0 0 1-1.6-1.3z" fill="currentColor" />}
    <circle cx="9.6" cy="19.6" r="1.5" fill="currentColor" /><circle cx="17" cy="19.6" r="1.5" fill="currentColor" />
  </>,
  orders: on => <>
    <path d="M6 3.4h12a1 1 0 0 1 1 1v16.2l-2.4-1.5-2.3 1.5-2.3-1.5-2.3 1.5-2.3-1.5L5 20.6V4.4a1 1 0 0 1 1-1z" fill={on ? 'currentColor' : 'none'} />
    <path d="M9 8.4h6M9 12h6M9 15.6h3.5" stroke={on ? '#fff' : 'currentColor'} />
  </>,
  profile: on => on
    ? <><circle cx="12" cy="8.3" r="4.1" fill="currentColor" /><path d="M4.2 20.2c.8-3.9 4-6.2 7.8-6.2s7 2.3 7.8 6.2a.8.8 0 0 1-.8.9H5a.8.8 0 0 1-.8-.9z" fill="currentColor" /></>
    : <><circle cx="12" cy="8.3" r="3.9" /><path d="M4.6 20.4c.8-3.7 3.8-5.9 7.4-5.9s6.6 2.2 7.4 5.9" /></>,
}

const TABS: { id: Tab; label: () => string }[] = [
  { id: 'home', label: () => L('Главная', 'Басты', 'Home') },
  { id: 'catalog', label: () => L('Каталог', 'Каталог', 'Catalogue') },
  { id: 'cart', label: () => L('Корзина', 'Себет', 'Cart') },
  { id: 'orders', label: () => L('Заказы', 'Тапсырыстар', 'Orders') },
  { id: 'profile', label: () => L('Профиль', 'Профиль', 'Profile') },
]

/** Bottom tab bar. Active = filled icon + brand colour + semibold label.
 *  Cart: badge = number of products (lines, not units). */
export function TabBar({ active, onPick }: { active: Tab; onPick: (t: Tab) => void }) {
  const SM = useSM()
  const lines = SM.cart.items().length
  return (
    <nav style={{ height: TAB_H }} className="sticky bottom-0 z-20 grid grid-cols-5 items-start border-t border-black/[.06] bg-white/95 px-1 pt-2 backdrop-blur-xl">
      {TABS.map(t => {
        const on = active === t.id
        const label = t.label()
        return (
          <button key={t.id} type="button" onClick={() => onPick(t.id)} aria-current={on ? 'page' : undefined} aria-label={t.label()}
            className={`relative flex flex-col items-center gap-[3px] transition-colors active:scale-95 ${on ? 'text-brand' : 'text-[#8A8D93] hover:text-ink'}`}>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {ICONS[t.id](on)}
            </svg>
            {t.id === 'cart' && lines > 0 && (
              <span className="absolute left-1/2 top-[-3px] ml-[5px] min-w-[19px] rounded-full bg-[#FF3B30] px-[5px] text-center text-[11px] font-bold leading-[19px] text-white ring-2 ring-white">{lines}</span>
            )}
            <span className={`max-w-full truncate text-[10.5px] leading-[13px] ${on ? 'font-semibold' : 'font-medium'}`}>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
