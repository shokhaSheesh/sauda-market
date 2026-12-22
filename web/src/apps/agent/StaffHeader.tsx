import { useSM, L } from '../../sm/useSM'
import { Icon } from '../../ui/Icon'
import { initials, me, type Role } from './role'
import { staffUnread } from './staffNotifs'

/** Top of both home screens: who, notifications (red dot = unread), three numbers. */
export function StaffHeader({ role, sub, kpis, onProfile, onBell }: { role: Role; sub: string; kpis: [string, string][]; onProfile: () => void; onBell: () => void }) {
  useSM()
  const p = me(role)
  const unread = staffUnread()
  return (
    <div className="rounded-b-[22px] bg-white pb-4 pt-[54px]">
      <div className="flex items-center gap-3 px-4 pt-2">
        <button type="button" onClick={onProfile} aria-label={L('Профиль', 'Профиль', 'Profile')}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-brand/10 text-[14px] font-bold text-brand">{initials(p.name)}</button>
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[17px] font-semibold">{p.name}</b>
          <span className="block truncate text-[13px] text-muted">{sub}</span>
        </div>
        <button type="button" onClick={onBell} aria-label={`${L('Уведомления', 'Хабарламалар', 'Notifications')}${unread ? ` · ${unread}` : ''}`}
          className="relative grid size-10 place-items-center rounded-full hover:bg-canvas">
          <Icon name="bell" size={22} />
          {unread > 0 && <span className="absolute right-2 top-2 size-2 rounded-full bg-[#FF3B30] ring-2 ring-white" />}
        </button>
      </div>
      <div className="mx-4 mt-4 grid grid-cols-3 divide-x divide-line rounded-2xl bg-canvas py-3">
        {kpis.map(([v, label]) => (
          <div key={label} className="px-2 text-center">
            <b className="block text-[19px] font-bold leading-tight tracking-[-0.3px]">{v}</b>
            <span className="mt-0.5 block text-[12px] leading-tight text-muted">{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
