import { L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { TAB_H } from '../shop/order'
import type { Role } from './role'

type TabDef = { path: string; icon: string; label: () => string }

/** Tabs per role. Courier's prototype «Приёмка» tab is dropped: it duplicated «Начать приёмку» on Deliveries. */
export const AGENT_TABS: Record<Role, TabDef[]> = {
  agent: [
    { path: '/agent', icon: 'route', label: () => L('Маршрут', 'Маршрут', 'Route') },
    { path: '/agent/clients', icon: 'users', label: () => L('Клиенты', 'Клиенттер', 'Clients') },
    { path: '/agent/new', icon: 'store', label: () => L('Новая точка', 'Жаңа нүкте', 'New outlet') },
    { path: '/agent/plan', icon: 'chart', label: () => L('План', 'Жоспар', 'Plan') },
    { path: '/agent/profile', icon: 'user', label: () => L('Профиль', 'Профиль', 'Profile') },
  ],
  courier: [
    { path: '/agent/courier', icon: 'truck', label: () => L('Доставки', 'Жеткізу', 'Deliveries') },
    { path: '/agent/courier/van', icon: 'cells', label: () => L('Машина', 'Көлік', 'Van') },
    { path: '/agent/courier/cash', icon: 'cash', label: () => L('Касса', 'Касса', 'Cash') },
    { path: '/agent/profile', icon: 'user', label: () => L('Профиль', 'Профиль', 'Profile') },
  ],
}

/** Bottom tab bar of the agent/courier app. Active = brand colour, bolder stroke, semibold label (same look as the shop bar). */
export function AgentTabBar({ role, active, onPick }: { role: Role; active: string; onPick: (path: string) => void }) {
  const tabs = AGENT_TABS[role]
  return (
    <nav style={{ height: TAB_H, gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      className="sticky bottom-0 z-20 grid items-start border-t border-black/[.06] bg-white/95 px-1 pt-2 backdrop-blur-xl">
      {tabs.map(t => {
        const on = active === t.path
        return (
          <button key={t.path} type="button" onClick={() => onPick(t.path)} aria-current={on ? 'page' : undefined}
            className={`flex flex-col items-center gap-[3px] transition-colors active:scale-95 ${on ? 'text-brand' : 'text-[#8A8D93] hover:text-ink'}`}>
            <Icon name={t.icon} size={26} stroke={on ? 2.2 : 1.8} />
            <span className={`max-w-full truncate text-[10.5px] leading-[13px] ${on ? 'font-semibold' : 'font-medium'}`}>{t.label()}</span>
          </button>
        )
      })}
    </nav>
  )
}
